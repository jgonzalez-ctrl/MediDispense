import { parse } from 'csv-parse/sync';
import { readFileSync } from 'fs';
import { db } from './db';
import { cashPay } from '../shared/schema';

function parseMoneyValue(value: string | null | undefined): number | null {
  if (!value || value.trim() === '') return null;
  
  // Remove $ signs, spaces, parentheses, and commas
  const cleaned = value
    .replace(/\$/g, '')
    .replace(/,/g, '')
    .replace(/\s/g, '')
    .replace(/[()]/g, '');
  
  const num = parseFloat(cleaned);
  return isNaN(num) ? null : num;
}

function parseDate(dateStr: string): Date {
  // Parse MM/DD/YYYY format as local date
  const parts = dateStr.split('/');
  if (parts.length !== 3) {
    throw new Error(`Invalid date format: ${dateStr}`);
  }
  
  const month = parseInt(parts[0], 10);
  const day = parseInt(parts[1], 10);
  const year = parseInt(parts[2], 10);
  
  // Create date at noon local time to avoid timezone issues
  return new Date(year, month - 1, day, 12, 0, 0);
}

function getMonthYear(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

function mapStatus(status: string | undefined): 'pending' | 'collected' | 'pending_to_billing_process' {
  if (!status) return 'pending';
  
  const normalized = status.trim().toUpperCase();
  if (normalized === 'COLLECTED') return 'collected';
  if (normalized === 'TO COLLECT' || normalized === 'PENDING') return 'pending';
  
  return 'pending_to_billing_process';
}

async function importBillingData() {
  console.log('Starting billing data import...');
  
  const files = [
    { path: '../attached_assets/listado august _1763736834915.csv', month: 'August' },
    { path: '../attached_assets/listado_1763736896327.csv', month: 'September' },
    { path: '../attached_assets/listado octubre_1763736864969.csv', month: 'October' },
  ];
  
  let totalImported = 0;
  
  for (const file of files) {
    console.log(`\nProcessing ${file.month}...`);
    
    try {
      const csvContent = readFileSync(file.path, 'utf-8');
      const records = parse(csvContent, {
        columns: true,
        skip_empty_lines: true,
        trim: true,
      });
      
      console.log(`Found ${records.length} records in ${file.month}`);
      
      for (const record of records) {
        // Skip header rows or invalid data
        if (!record['DATE'] || record['DATE'].toUpperCase().includes('DATE')) {
          continue;
        }
        
        if (!record['PATIENT ID'] || !record['DATE']) {
          console.log(`Skipping invalid record: missing patient ID or date`);
          continue;
        }
        
        try {
          const appointmentDate = parseDate(record['DATE']);
          const monthYear = getMonthYear(appointmentDate);
          
          // Parse payment amounts
          const copay = parseMoneyValue(record['COPAY']);
          const deductible = parseMoneyValue(record['DEDUCTIBLE']);
          const coinsurance = parseMoneyValue(record['COINSURANCE']);
          
          // Parse allowance and balance
          const allowance = parseMoneyValue(record['ALLOWANCE']) || 150.00;
          const balance = parseMoneyValue(record['BALANCE']) || -150.00;
          
          // Parse claim data
          const amount = parseMoneyValue(record['Amount']);
          const amountDuplicated = parseMoneyValue(record['Amount duplicated']);
          
          // Determine status
          const status = mapStatus(record['STATUS']);
          
          // Insert into database
          await db.insert(cashPay).values({
            appointmentDate,
            patientId: record['PATIENT ID'].trim(),
            appointmentType: record['APPT TYPE']?.trim() || null,
            provider: record['PROVIDER']?.trim() || null,
            insurance: record['INSURANCE']?.trim() || null,
            copay: copay?.toString() || null,
            deductible: deductible?.toString() || null,
            coinsurance: coinsurance?.toString() || null,
            allowance: allowance.toString(),
            balance: balance.toString(),
            monthYear,
            initials: record['INITIALS']?.trim() || null,
            notes: record['NOTES']?.trim() || null,
            status,
            claimNumber: record['CLAIM']?.trim() || null,
            claimStatus: record['Fee Schedule Claim #']?.trim() || null,
            amount: amount?.toString() || null,
            transactionType: record['Type']?.trim() || null,
            typeDuplicated: record['Type duplicated']?.trim() || null,
            amountDuplicated: amountDuplicated?.toString() || null,
          });
          
          totalImported++;
        } catch (error) {
          console.error(`Error processing record for patient ${record['PATIENT ID']}:`, error);
        }
      }
      
      console.log(`${file.month}: Imported successfully`);
    } catch (error) {
      console.error(`Error processing ${file.month}:`, error);
    }
  }
  
  console.log(`\n✓ Import complete! Total records imported: ${totalImported}`);
}

// Run the import
importBillingData()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Import failed:', error);
    process.exit(1);
  });
