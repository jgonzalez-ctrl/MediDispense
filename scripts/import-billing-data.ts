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
  return 'pending';
}

async function importBillingData() {
  console.log('📊 Starting billing data import...\n');

  // Read CSV file
  const csvContent = readFileSync('attached_assets/listado_1763586713083.csv', 'utf-8');
  
  // Parse CSV
  const records = parse(csvContent, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  });

  console.log(`Found ${records.length} records in CSV\n`);

  let updated = 0;
  let notFound = 0;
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
            updatedAt: new Date(),
          })
          .where(eq(cashPay.id, exactMatch.id));

        updated++;
        console.log(`✅ Updated patient ${patientId} (${dateStr})`);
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
          createdAt: new Date(),
          updatedAt: new Date(),
        });
        
        updated++;
        console.log(`✅ Created patient ${patientId} (${dateStr}) for ${monthYear}`);
      }
    } catch (error) {
      errors++;
      console.error(`❌ Error processing row:`, error);
    }
  }

  console.log(`\n📊 Import Summary:`);
  console.log(`   ✅ Updated: ${updated}`);
  console.log(`   ❌ Not found: ${notFound}`);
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
