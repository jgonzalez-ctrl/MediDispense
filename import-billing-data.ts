/**
 * Script to convert CSV billing data to SQL INSERT statements for production import
 */

import { readFileSync, writeFileSync } from 'fs';

interface CsvRow {
  DATE: string;
  'PATIENT ID': string;
  'APPT TYPE': string;
  PROVIDER: string;
  INSURANCE: string;
  COPAY: string;
  DEDUCTIBLE: string;
  COINSURANCE: string;
  ALLOWANCE: string;
  BALANCE: string;
  INITIALS: string;
  NOTES: string;
  STATUS: string;
  'Fee Schedule Claim #'?: string;
  CLAIM?: string;
}

function parseMoney(value: string | undefined): number | null {
  if (!value || value.trim() === '' || value === '-' || value === 'N/A' || value === '#N/A') {
    return null;
  }
  
  let cleaned = value.replace(/\$/g, '').replace(/,/g, '').replace(/\s/g, '');
  
  if (cleaned.startsWith('(') && cleaned.endsWith(')')) {
    cleaned = '-' + cleaned.substring(1, cleaned.length - 1);
  }
  
  const num = parseFloat(cleaned);
  return isNaN(num) ? null : num;
}

function parseDate(dateStr: string): string | null {
  if (!dateStr || dateStr.trim() === '') {
    return null;
  }
  
  try {
    const parts = dateStr.trim().split('/');
    if (parts.length !== 3) return null;
    
    const month = parts[0].padStart(2, '0');
    const day = parts[1].padStart(2, '0');
    const year = parts[2];
    
    return `${year}-${month}-${day}`;
  } catch {
    return null;
  }
}

function generateMonthYear(dateStr: string): string | null {
  if (!dateStr) return null;
  const parts = dateStr.split('-');
  return `${parts[0]}-${parts[1]}`;
}

function escapeSqlString(value: string | null | undefined): string {
  if (value === null || value === undefined || value === '') {
    return 'NULL';
  }
  return "'" + value.replace(/'/g, "''") + "'";
}

function parseCsv(content: string): CsvRow[] {
  const lines = content.split('\n').filter(line => line.trim());
  if (lines.length === 0) return [];
  
  // Find the header line (starts with "DATE")
  let headerIndex = 0;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].trim().startsWith('DATE,')) {
      headerIndex = i;
      break;
    }
  }
  
  const headers = lines[headerIndex].split(',').map(h => h.trim());
  const rows: CsvRow[] = [];
  
  for (let i = headerIndex + 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) continue;
    
    const values: string[] = [];
    let currentValue = '';
    let inQuotes = false;
    
    for (let j = 0; j < line.length; j++) {
      const char = line[j];
      
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        values.push(currentValue.trim());
        currentValue = '';
      } else {
        currentValue += char;
      }
    }
    values.push(currentValue.trim());
    
    const row: any = {};
    headers.forEach((header, idx) => {
      row[header] = values[idx] || '';
    });
    
    rows.push(row as CsvRow);
  }
  
  return rows;
}

function processCsvFile(filename: string, outputFile: string): number {
  console.log(`Processing ${filename}...`);
  
  const content = readFileSync(filename, 'utf-8');
  const rows = parseCsv(content);
  
  const inserts: string[] = [];
  let lineNum = 0;
  
  for (const row of rows) {
    lineNum++;
    
    if (!row.DATE || row.DATE === 'DATE' || row.DATE === 'BLISS CARES PROGRAM LOG') {
      continue;
    }
    
    const appointmentDate = parseDate(row.DATE);
    if (!appointmentDate) {
      console.log(`Warning: Skipping row ${lineNum} - invalid date: ${row.DATE}`);
      continue;
    }
    
    const monthYear = generateMonthYear(appointmentDate);
    
    const patientId = row['PATIENT ID']?.trim();
    if (!patientId) {
      console.log(`Warning: Skipping row ${lineNum} - missing patient ID`);
      continue;
    }
    
    const copay = parseMoney(row.COPAY);
    const deductible = parseMoney(row.DEDUCTIBLE);
    const coinsurance = parseMoney(row.COINSURANCE);
    const allowance = parseMoney(row.ALLOWANCE) || 150.00;
    const balance = parseMoney(row.BALANCE) || -150.00;
    
    const apptType = row['APPT TYPE']?.trim() || null;
    const provider = row.PROVIDER?.trim() || null;
    const insurance = row.INSURANCE?.trim() || null;
    const initials = row.INITIALS?.trim() || null;
    const notes = row.NOTES?.trim() || null;
    let status = row.STATUS?.trim().toLowerCase() || 'pending';
    
    const statusMap: Record<string, string> = {
      'collected': 'collected',
      'to collect': 'pending',
      'pending': 'pending',
      'refunded': 'refunded',
      'disputed': 'disputed'
    };
    status = statusMap[status] || 'pending';
    
    const claimNumber = row['Fee Schedule Claim #']?.trim() || row.CLAIM?.trim() || null;
    
    const sql = `INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '${appointmentDate}'::timestamp,
    ${escapeSqlString(patientId)},
    ${escapeSqlString(apptType)},
    ${escapeSqlString(provider)},
    ${escapeSqlString(insurance)},
    ${copay !== null ? copay : 'NULL'},
    ${deductible !== null ? deductible : 'NULL'},
    ${coinsurance !== null ? coinsurance : 'NULL'},
    ${allowance},
    ${balance},
    1,
    ${escapeSqlString(monthYear)},
    ${escapeSqlString(initials)},
    ${escapeSqlString(notes)},
    ${escapeSqlString(status)},
    ${escapeSqlString(claimNumber)}
);`;
    
    inserts.push(sql);
  }
  
  const output = `-- Billing Data Import
-- Generated from: ${filename}
-- Total records: ${inserts.length}

BEGIN;

${inserts.join('\n\n')}

COMMIT;
`;
  
  writeFileSync(outputFile, output, 'utf-8');
  console.log(`✓ Processed ${filename}: ${inserts.length} records → ${outputFile}`);
  
  return inserts.length;
}

function main() {
  let totalRecords = 0;
  
  const files: [string, string][] = [
    ['attached_assets/listado august _1763755264506.csv', 'billing_import_august.sql'],
    ['attached_assets/listado_1763755264505.csv', 'billing_import_september.sql'],
    ['attached_assets/listado octubre_1763755264506.csv', 'billing_import_october.sql'],
  ];
  
  for (const [inputFile, outputFile] of files) {
    try {
      const count = processCsvFile(inputFile, outputFile);
      totalRecords += count;
    } catch (error) {
      console.error(`Error processing ${inputFile}:`, error);
    }
  }
  
  console.log(`\n✓ Total: ${totalRecords} records generated`);
  console.log('\nTo import to production:');
  console.log('1. Review the generated SQL files (billing_import_*.sql)');
  console.log('2. Connect to your production database');
  console.log('3. Execute: psql $PRODUCTION_DATABASE_URL < billing_import_august.sql');
  console.log('4. Execute: psql $PRODUCTION_DATABASE_URL < billing_import_september.sql');
  console.log('5. Execute: psql $PRODUCTION_DATABASE_URL < billing_import_october.sql');
}

main();
