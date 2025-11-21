#!/usr/bin/env python3
"""
Script to convert CSV billing data to SQL INSERT statements for production import
"""

import csv
import re
from datetime import datetime
from decimal import Decimal
import sys

def parse_money(value):
    """Parse money string like '$40.00' or '($110.00)' to decimal"""
    if not value or value.strip() in ['', '-', 'N/A']:
        return None
    
    # Remove $, commas, and spaces
    cleaned = value.replace('$', '').replace(',', '').replace(' ', '')
    
    # Handle negative values in parentheses
    if cleaned.startswith('(') and cleaned.endswith(')'):
        cleaned = '-' + cleaned[1:-1]
    
    try:
        return Decimal(cleaned)
    except:
        return None

def parse_date(date_str):
    """Parse date from M/D/YYYY format"""
    if not date_str or date_str.strip() == '':
        return None
    
    try:
        # Handle M/D/YYYY format
        dt = datetime.strptime(date_str.strip(), '%m/%d/%Y')
        return dt.strftime('%Y-%m-%d')
    except:
        return None

def generate_month_year(date_str):
    """Generate YYYY-MM format from date"""
    if not date_str:
        return None
    try:
        dt = datetime.strptime(date_str, '%Y-%m-%d')
        return dt.strftime('%Y-%m')
    except:
        return None

def escape_sql_string(value):
    """Escape single quotes for SQL"""
    if value is None:
        return 'NULL'
    return "'" + str(value).replace("'", "''") + "'"

def process_csv_file(filename, output_file):
    """Process a CSV file and generate SQL INSERT statements"""
    
    inserts = []
    line_num = 0
    
    with open(filename, 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        
        for row in reader:
            line_num += 1
            
            # Skip header rows or empty rows
            if row.get('DATE', '').strip() in ['', 'DATE', 'BLISS CARES PROGRAM LOG']:
                continue
            
            # Parse date
            appointment_date = parse_date(row.get('DATE', ''))
            if not appointment_date:
                print(f"Warning: Skipping row {line_num} - invalid date: {row.get('DATE')}")
                continue
            
            month_year = generate_month_year(appointment_date)
            
            # Extract patient info
            patient_id = row.get('PATIENT ID', '').strip()
            if not patient_id:
                print(f"Warning: Skipping row {line_num} - missing patient ID")
                continue
            
            # Extract payment amounts
            copay = parse_money(row.get('COPAY', ''))
            deductible = parse_money(row.get('DEDUCTIBLE', ''))
            coinsurance = parse_money(row.get('COINSURANCE', ''))
            allowance = parse_money(row.get('ALLOWANCE', '')) or Decimal('150.00')
            balance = parse_money(row.get('BALANCE', '')) or Decimal('-150.00')
            
            # Other fields
            appt_type = row.get('APPT TYPE', '').strip() or None
            provider = row.get('PROVIDER', '').strip() or None
            insurance = row.get('INSURANCE', '').strip() or None
            initials = row.get('INITIALS', '').strip() or None
            notes = row.get('NOTES', '').strip() or None
            status = row.get('STATUS', '').strip().lower() or 'pending'
            
            # Map status to valid enum values
            status_map = {
                'collected': 'collected',
                'to collect': 'pending',
                'pending': 'pending',
                'refunded': 'refunded',
                'disputed': 'disputed'
            }
            status = status_map.get(status, 'pending')
            
            # Claim info (if exists in CSV)
            claim_number = row.get('Fee Schedule Claim #', '').strip() or row.get('CLAIM', '').strip() or None
            claim_status = row.get('STATUS', '').strip() if 'Fee Schedule Claim #' in row else None
            
            # Build INSERT statement
            sql = f"""INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '{appointment_date}'::timestamp,
    {escape_sql_string(patient_id)},
    {escape_sql_string(appt_type)},
    {escape_sql_string(provider)},
    {escape_sql_string(insurance)},
    {copay if copay else 'NULL'},
    {deductible if deductible else 'NULL'},
    {coinsurance if coinsurance else 'NULL'},
    {allowance},
    {balance},
    1,
    {escape_sql_string(month_year)},
    {escape_sql_string(initials)},
    {escape_sql_string(notes)},
    {escape_sql_string(status)},
    {escape_sql_string(claim_number)}
);"""
            
            inserts.append(sql)
    
    # Write to output file
    with open(output_file, 'w', encoding='utf-8') as f:
        f.write("-- Billing Data Import\n")
        f.write("-- Generated from: " + filename + "\n")
        f.write("-- Total records: " + str(len(inserts)) + "\n\n")
        f.write("BEGIN;\n\n")
        f.write('\n\n'.join(inserts))
        f.write("\n\nCOMMIT;\n")
    
    print(f"✓ Processed {filename}: {len(inserts)} records → {output_file}")
    return len(inserts)

if __name__ == '__main__':
    total_records = 0
    
    # Process each file
    files = [
        ('attached_assets/listado august _1763755264506.csv', 'billing_import_august.sql'),
        ('attached_assets/listado_1763755264505.csv', 'billing_import_september.sql'),
        ('attached_assets/listado octubre_1763755264506.csv', 'billing_import_october.sql'),
    ]
    
    for input_file, output_file in files:
        try:
            count = process_csv_file(input_file, output_file)
            total_records += count
        except FileNotFoundError:
            print(f"Error: File not found: {input_file}")
        except Exception as e:
            print(f"Error processing {input_file}: {e}")
    
    print(f"\n✓ Total: {total_records} records generated")
    print("\nTo import to production:")
    print("1. Review the generated SQL files (billing_import_*.sql)")
    print("2. Connect to your production database")
    print("3. Execute: psql $PRODUCTION_DATABASE_URL < billing_import_august.sql")
    print("4. Execute: psql $PRODUCTION_DATABASE_URL < billing_import_september.sql")
    print("5. Execute: psql $PRODUCTION_DATABASE_URL < billing_import_october.sql")
