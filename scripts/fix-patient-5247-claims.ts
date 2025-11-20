import snowflake from 'snowflake-sdk';
import { db } from '../server/db';
import { cashPay } from '../shared/schema';
import { eq, and } from 'drizzle-orm';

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

// Query to get claims for patient 5247 on 8/1/2025 with appointment details
const QUERY = `
WITH appt_details AS (
  SELECT
    a.APPOINTMENTID,
    a.PATIENTID,
    a.APPOINTMENTDATE,
    a.APPOINTMENTSTARTTIME,
    atp.APPOINTMENTTYPENAME,
    COALESCE(pr.schedulingname, a.SCHEDULINGPROVIDER) AS PROVIDER
  FROM APPOINTMENT a
  LEFT JOIN APPOINTMENTTYPE atp ON atp.APPOINTMENTTYPEID = a.APPOINTMENTTYPEID
  LEFT JOIN provider pr ON pr.providerid = a.SCHEDULINGPROVIDERID
  WHERE a.PATIENTID = '5247'
    AND DATE(a.APPOINTMENTDATE) = '2025-08-01'
),
claim_transfers AS (
  SELECT
    c.patientid,
    c.claimid,
    c.claimservicedate,
    t.amount,
    t.transactiontype,
    t.transactionreason
  FROM claim c
  JOIN transaction t ON t.claimid = c.claimid
  WHERE c.patientid = '5247'
    AND DATE(c.claimservicedate) = '2025-08-01'
    AND t.transactiontype = 'TRANSFEROUT'
)
SELECT
  ad.APPOINTMENTID,
  ad.PATIENTID,
  ad.APPOINTMENTDATE,
  ad.APPOINTMENTTYPENAME,
  ad.PROVIDER,
  ct.claimid,
  ct.amount,
  ct.transactionreason
FROM appt_details ad
LEFT JOIN claim_transfers ct
  ON ct.patientid = ad.PATIENTID
  AND DATE(ct.claimservicedate) = DATE(ad.APPOINTMENTDATE)
ORDER BY ad.APPOINTMENTSTARTTIME, ct.claimid;
`;

async function fixPatient5247Claims() {
  return new Promise<void>((resolve, reject) => {
    connection.connect((err, conn) => {
      if (err) {
        console.error('❌ Unable to connect to Snowflake:', err.message);
        return reject(err);
      }

      console.log('✅ Connected to Snowflake');
      console.log('🔍 Searching for patient 5247 claims on 8/1/2025...\n');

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

          console.log(`Found ${rows?.length || 0} records in Snowflake:\n`);
          
          if (rows && rows.length > 0) {
            rows.forEach((row: any) => {
              console.log({
                appointmentType: row.APPOINTMENTTYPENAME,
                provider: row.PROVIDER,
                claimId: row.CLAIMID,
                amount: row.AMOUNT,
                transactionReason: row.TRANSACTIONREASON
              });
            });

            // Now update the database based on what we found
            console.log('\n📝 Analysis:');
            console.log('If there are multiple claims, we need to match them to the correct appointments.');
            console.log('Current database records:');
            
            const dbRecords = await db
              .select()
              .from(cashPay)
              .where(
                and(
                  eq(cashPay.patientId, '5247'),
                  eq(cashPay.monthYear, '2025-08')
                )
              );

            dbRecords.forEach(rec => {
              console.log({
                id: rec.id,
                date: rec.appointmentDate,
                apptType: rec.appointmentType,
                provider: rec.provider,
                currentClaim: rec.claimNumber
              });
            });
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

fixPatient5247Claims()
  .then(() => {
    console.log('\n✅ Script completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Script failed:', error);
    process.exit(1);
  });
