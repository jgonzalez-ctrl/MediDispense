import { parse } from 'csv-parse/sync';
import { readFileSync } from 'fs';
import { db } from '../server/db';
import { cashPay } from '../shared/schema';
import { eq, and } from 'drizzle-orm';

// Parse money string to decimal
function parseMoney(value: string | undefined): string | null {
  if (!value || value.trim() === '') return null;
  const cleaned = value.replace(/[$,]/g, '').trim();
  if (cleaned === '' || isNaN(parseFloat(cleaned))) return null;
  return parseFloat(cleaned).toFixed(2);
}

// Parse date from M/D/YY format to YYYY-MM-DD
function parseDate(dateStr: string): Date {
  const [month, day, year] = dateStr.split('/');
  const fullYear = parseInt(year) + 2000; // Convert 25 to 2025
  return new Date(fullYear, parseInt(month) - 1, parseInt(day));
}

// Map status from CSV to database enum
function mapStatus(status: string): 'pending' | 'collected' | 'pending_to_billing_process' {
  const statusLower = status.toLowerCase().trim();
  if (statusLower === 'collected') return 'collected';
  if (statusLower === 'to collect') return 'pending';
  if (statusLower === 'pending to billing process' || statusLower === 'pending_to_billing_process') {
    return 'pending_to_billing_process';
  }
  console.log(`⚠️  Unknown status "${status}", defaulting to pending`);
  return 'pending';
}

async function importBillingData() {
  console.log('📊 Starting billing data import...\n');

  // Read CSV file
  const csvFilePath = process.argv[2] || 'attached_assets/listado_1763586713083.csv';
  console.log(`Reading CSV from: ${csvFilePath}\n`);
  const csvContent = readFileSync(csvFilePath, 'utf-8');
  
  // Parse CSV - skip first line if it's a header like "BLISS CARES PROGRAM LOG"
  const lines = csvContent.split('\n');
  const actualStart = lines.findIndex(line => line.includes('DATE,PATIENT ID'));
  const csvData = lines.slice(actualStart).join('\n');
  
  // Parse CSV with custom header handling for duplicate column names
  const records = parse(csvData, {
    columns: (header) => {
      // Rename duplicate columns to unique names
      return header.map((col: string, index: number) => {
        if (index === 17) return 'PaymentType'; // Column 18 (0-indexed)
        if (col === 'STATUS' && index === 14) return 'STATUS2';
        if (col === 'INITIALS' && index === 15) return 'INITIALS2';
        return col || `Column${index}`;
      });
    },
    skip_empty_lines: true,
    trim: true,
  });

  console.log(`Found ${records.length} records in CSV\n`);

  let updated = 0;
  let created = 0;
  let errors = 0;

  for (const row of records) {
    try {
      const patientId = row['PATIENT ID']?.trim();
      const dateStr = row['DATE']?.trim();
      
      if (!patientId || !dateStr) {
        console.log(`⚠️  Skipping row with missing patient ID or date`);
        continue;
      }

      const appointmentDate = parseDate(dateStr);
      const copay = parseMoney(row['COPAY']);
      const deductible = parseMoney(row['DEDUCTIBLE']);
      const coinsurance = parseMoney(row['COINSURANCE']);
      const allowance = parseMoney(row['ALLOWANCE']) || '150.00';
      const initials = row['INITIALS']?.trim() || null;
      const notes = row['NOTES']?.trim() || null;
      const status = mapStatus(row['STATUS'] || 'pending');
      
      // Claim and payment type fields (from Snowflake sync)
      const claimNumber = row['CLAIM']?.trim() || null; // Column CLAIM has the claim number
      const typeDuplicated = row['PaymentType']?.trim() || null; // Column 18 has payment type
      
      // Amount field - use the payment amount based on type
      let amount = null;
      if (copay && parseFloat(copay) > 0) amount = copay;
      else if (deductible && parseFloat(deductible) > 0) amount = deductible;
      else if (coinsurance && parseFloat(coinsurance) > 0) amount = coinsurance;

      // Calculate balance
      const totalDebt = 
        parseFloat(copay || '0') + 
        parseFloat(deductible || '0') + 
        parseFloat(coinsurance || '0');
      const balance = (totalDebt - parseFloat(allowance)).toFixed(2);

      // Determine month_year from appointment date
      const monthYear = `${appointmentDate.getFullYear()}-${String(appointmentDate.getMonth() + 1).padStart(2, '0')}`;

      // Find record in database by patient ID and date
      const existingRecords = await db
        .select()
        .from(cashPay)
        .where(
          and(
            eq(cashPay.patientId, patientId),
            eq(cashPay.monthYear, monthYear)
          )
        );

      // Find exact match by date
      const exactMatch = existingRecords.find(r => {
        const dbDate = new Date(r.appointmentDate);
        return dbDate.toDateString() === appointmentDate.toDateString();
      });

      if (exactMatch) {
        // Update existing record
        await db
          .update(cashPay)
          .set({
            copay,
            deductible,
            coinsurance,
            allowance,
            balance,
            initials,
            notes,
            status: status as any,
            claimNumber,
            typeDuplicated,
            amount,
            updatedAt: new Date(),
          })
          .where(eq(cashPay.id, exactMatch.id));

        updated++;
        if (updated % 50 === 0) console.log(`✅ Updated ${updated} records so far...`);
      } else {
        // Create new record
        await db.insert(cashPay).values({
          appointmentDate,
          patientId,
          patientFirstName: null,
          patientLastName: null,
          appointmentType: row['APPT TYPE']?.trim() || null,
          provider: row['PROVIDER']?.trim() || null,
          insurance: row['INSURANCE']?.trim() || null,
          copay,
          deductible,
          coinsurance,
          allowance,
          balance,
          visitCount: 1,
          monthYear,
          initials,
          notes,
          status: status as any,
          claimNumber,
          typeDuplicated,
          amount,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
        
        created++;
        if (created % 50 === 0) console.log(`✅ Created ${created} records so far...`);
      }
    } catch (error) {
      errors++;
      console.error(`❌ Error processing row:`, error);
    }
  }

  console.log(`\n📊 Import Summary:`);
  console.log(`   ✅ Updated: ${updated}`);
  console.log(`   ✅ Created: ${created}`);
  console.log(`   ⚠️  Errors: ${errors}`);
  console.log(`   📝 Total processed: ${records.length}`);
}

// Run import
importBillingData()
  .then(() => {
    console.log('\n✅ Import completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Import failed:', error);
    process.exit(1);
  });
