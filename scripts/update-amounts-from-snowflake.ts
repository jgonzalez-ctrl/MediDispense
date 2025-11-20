import snowflake from 'snowflake-sdk';
import { db } from '../server/db';
import { cashPay } from '../shared/schema';
import { eq } from 'drizzle-orm';

// Snowflake configuration
const connection = snowflake.createConnection({
  account: process.env.SNOWFLAKE_ACCOUNT!,
  username: process.env.SNOWFLAKE_USER!,
  password: process.env.SNOWFLAKE_PASSWORD!,
  database: process.env.SNOWFLAKE_DATABASE!,
  schema: process.env.SNOWFLAKE_SCHEMA!,
  warehouse: process.env.SNOWFLAKE_WAREHOUSE!,
  role: process.env.SNOWFLAKE_ROLE,
});

// Query to get claim amounts - using copay amount only (patient responsibility)
const QUERY = `
SELECT
  c.claimid,
  MAX(CASE 
    WHEN t.amount >= 0 AND (t.transactionreason = 'COPAY' OR t.transactionreason IS NULL) 
    THEN t.amount 
    ELSE NULL 
  END) as copay_amount
FROM claim c
JOIN transaction t ON t.claimid = c.claimid
WHERE c.patientid = '5247'
  AND DATE(c.claimservicedate) = '2025-08-01'
  AND t.transactiontype = 'TRANSFEROUT'
GROUP BY c.claimid
ORDER BY c.claimid;
`;

async function updateAmountsFromSnowflake() {
  return new Promise<void>((resolve, reject) => {
    connection.connect((err, conn) => {
      if (err) {
        console.error('❌ Unable to connect to Snowflake:', err.message);
        return reject(err);
      }

      console.log('✅ Connected to Snowflake');
      console.log('🔍 Getting claim amounts...\n');

      conn.execute({
        sqlText: QUERY,
        complete: async (err, stmt, rows) => {
          if (err) {
            console.error('❌ Failed to execute query:', err.message);
            connection.destroy((err) => {
              if (err) console.error('Error closing connection:', err.message);
            });
            return reject(err);
          }

          console.log(`Found ${rows?.length || 0} claims in Snowflake:\n`);
          
          if (rows && rows.length > 0) {
            for (const row: any of rows) {
              const claimId = String(row.CLAIMID);
              const copayAmount = row.COPAY_AMOUNT;
              
              if (copayAmount === null || copayAmount === undefined) {
                console.log(`Claim ${claimId}: No copay amount found, skipping`);
                continue;
              }
              
              const amount = parseFloat(copayAmount).toFixed(2);
              console.log(`Claim ${claimId}: $${amount} (copay)`);
              
              // Update database - set amount field to copay value
              await db
                .update(cashPay)
                .set({ amount })
                .where(eq(cashPay.claimNumber, claimId));
              
              console.log(`  ✅ Updated records with claim ${claimId}`);
            }
            
            console.log('\n✅ All amounts updated successfully');
          }

          connection.destroy((err) => {
            if (err) console.error('Error closing connection:', err.message);
            resolve();
          });
        },
      });
    });
  });
}

updateAmountsFromSnowflake()
  .then(() => {
    console.log('\n✅ Script completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Script failed:', error);
    process.exit(1);
  });
