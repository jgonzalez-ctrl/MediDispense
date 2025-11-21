import { db } from "../server/db";
import { cashPay } from "../shared/schema";
import * as fs from "fs";
import * as path from "path";

/**
 * Script to export cash_pay table data to SQL INSERT statements
 * Usage: tsx scripts/export-cash-pay-to-sql.ts
 * 
 * This generates a SQL file that can be executed in production to insert
 * all billing records from development.
 */

async function exportCashPayToSQL() {
  try {
    console.log("📊 Fetching cash_pay records from development database...");
    
    const records = await db.select().from(cashPay);
    
    console.log(`✅ Found ${records.length} records`);
    
    if (records.length === 0) {
      console.log("⚠️  No records to export");
      return;
    }
    
    // Generate SQL INSERT statements
    const sqlStatements: string[] = [
      "-- Cash Pay Data Export",
      "-- Generated: " + new Date().toISOString(),
      "-- Total records: " + records.length,
      "",
      "BEGIN;",
      "",
    ];
    
    for (const record of records) {
      const columns: string[] = [];
      const values: string[] = [];
      
      // Helper function to format values for SQL
      const formatValue = (value: any): string => {
        if (value === null || value === undefined) {
          return "NULL";
        }
        if (typeof value === "string") {
          // Escape single quotes
          return "'" + value.replace(/'/g, "''") + "'";
        }
        if (typeof value === "boolean") {
          return value ? "TRUE" : "FALSE";
        }
        if (value instanceof Date) {
          return "'" + value.toISOString() + "'";
        }
        // Numbers and decimals
        return String(value);
      };
      
      // Build column and value lists
      for (const [key, value] of Object.entries(record)) {
        // Convert camelCase to snake_case for column names
        const columnName = key.replace(/([A-Z])/g, "_$1").toLowerCase();
        columns.push(columnName);
        values.push(formatValue(value));
      }
      
      // Generate INSERT statement with ON CONFLICT
      const insertSQL = `INSERT INTO cash_pay (${columns.join(", ")})
VALUES (${values.join(", ")})
ON CONFLICT (id) DO UPDATE SET
  appointment_date = EXCLUDED.appointment_date,
  patient_id = EXCLUDED.patient_id,
  patient_first_name = EXCLUDED.patient_first_name,
  patient_last_name = EXCLUDED.patient_last_name,
  appointment_type = EXCLUDED.appointment_type,
  provider = EXCLUDED.provider,
  insurance = EXCLUDED.insurance,
  copay = EXCLUDED.copay,
  deductible = EXCLUDED.deductible,
  coinsurance = EXCLUDED.coinsurance,
  allowance = EXCLUDED.allowance,
  balance = EXCLUDED.balance,
  visit_count = EXCLUDED.visit_count,
  month_year = EXCLUDED.month_year,
  initials = EXCLUDED.initials,
  notes = EXCLUDED.notes,
  status = EXCLUDED.status,
  claim_number = EXCLUDED.claim_number,
  claim_status = EXCLUDED.claim_status,
  eob_received = EXCLUDED.eob_received,
  amount = EXCLUDED.amount,
  transaction_type = EXCLUDED.transaction_type,
  type_duplicated = EXCLUDED.type_duplicated,
  amount_duplicated = EXCLUDED.amount_duplicated,
  payment_total = EXCLUDED.payment_total,
  payment_count = EXCLUDED.payment_count,
  clover_charge_id = EXCLUDED.clover_charge_id,
  clover_payment_status = EXCLUDED.clover_payment_status,
  clover_refund_id = EXCLUDED.clover_refund_id,
  clover_refund_amount = EXCLUDED.clover_refund_amount,
  clover_refunded_at = EXCLUDED.clover_refunded_at,
  needs_refund = EXCLUDED.needs_refund,
  needs_collection = EXCLUDED.needs_collection,
  missing_claim = EXCLUDED.missing_claim,
  amount_difference = EXCLUDED.amount_difference,
  processed_by = EXCLUDED.processed_by,
  updated_at = EXCLUDED.updated_at,
  snowflake_synced_at = EXCLUDED.snowflake_synced_at;`;
      
      sqlStatements.push(insertSQL);
      sqlStatements.push("");
    }
    
    sqlStatements.push("COMMIT;");
    sqlStatements.push("");
    sqlStatements.push(`-- End of export (${records.length} records)`);
    
    // Write to file
    const outputPath = path.join(process.cwd(), "cash_pay_export.sql");
    fs.writeFileSync(outputPath, sqlStatements.join("\n"), "utf-8");
    
    console.log(`\n✅ Export complete!`);
    console.log(`📁 File saved to: ${outputPath}`);
    console.log(`\n📋 Next steps:`);
    console.log(`   1. Review the SQL file: cash_pay_export.sql`);
    console.log(`   2. Open the Database panel in Replit`);
    console.log(`   3. Switch to Production environment`);
    console.log(`   4. Run the SQL file in production`);
    console.log(`\n⚠️  IMPORTANT: Review the file before running in production!`);
    
  } catch (error) {
    console.error("❌ Error exporting data:", error);
    throw error;
  }
}

// Run the export
exportCashPayToSQL()
  .then(() => {
    console.log("\n✅ Script completed successfully");
    process.exit(0);
  })
  .catch((error) => {
    console.error("\n❌ Script failed:", error);
    process.exit(1);
  });
