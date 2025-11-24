import snowflake from 'snowflake-sdk';

const connection = snowflake.createConnection({
  account: process.env.SNOWFLAKE_ACCOUNT!,
  username: process.env.SNOWFLAKE_USER!,
  password: process.env.SNOWFLAKE_PASSWORD!,
  database: process.env.SNOWFLAKE_DATABASE!,
  schema: process.env.SNOWFLAKE_SCHEMA!,
  warehouse: process.env.SNOWFLAKE_WAREHOUSE!,
  role: process.env.SNOWFLAKE_ROLE!,
});

connection.connect((err, conn) => {
  if (err) {
    console.error('Unable to connect to Snowflake:', err);
    process.exit(1);
  }

  console.log('Connected to Snowflake');

  const query = `
WITH appt AS (
  SELECT
    a.APPOINTMENTID,
    a.PATIENTID,
    a.APPOINTMENTTYPEID,
    a.SCHEDULINGPROVIDER,
    a.SCHEDULINGPROVIDERID,
    a.APPOINTMENTDATE,
    a.APPOINTMENTSTARTTIME,
    a.STARTCHECKINDATETIME
  FROM APPOINTMENT a
  WHERE a.SCHEDULINGPROVIDER IN (
      'efoster24','wnunez1','~LAB','Luz_Acosta','ORTIZ_R','~NURSE_VISITS','Jean_Torres_Davila'
    )
    AND a.APPOINTMENTDATE >= DATE_FROM_PARTS(YEAR(CURRENT_DATE), 8, 1)
    AND a.APPOINTMENTDATE <  DATE_FROM_PARTS(YEAR(CURRENT_DATE), 11, 1)
),

claims_by_appt AS (
  SELECT
    c.patientid,
    c.claimservicedate,
    c.claimid
  FROM claim c
  WHERE c.claimservicedate >= DATE_FROM_PARTS(YEAR(CURRENT_DATE), 8, 1)
    AND c.claimservicedate <  DATE_FROM_PARTS(YEAR(CURRENT_DATE), 11, 1)
  GROUP BY
    c.patientid,
    c.claimservicedate,
    c.claimid
)

SELECT
  a.APPOINTMENTDATE,
  a.PATIENTID,
  a.SCHEDULINGPROVIDER,
  c.claimservicedate,
  c.claimid
FROM APPOINTMENT a
LEFT JOIN CLAIM c
  ON c.patientid = a.PATIENTID
 AND ABS(DATEDIFF('day', c.claimservicedate, DATE(a.APPOINTMENTDATE))) <= 1
WHERE a.PATIENTID = '3794'
  AND a.APPOINTMENTDATE >= DATE_FROM_PARTS(YEAR(CURRENT_DATE), 8, 1)
  AND a.APPOINTMENTDATE <  DATE_FROM_PARTS(YEAR(CURRENT_DATE), 11, 1)
ORDER BY a.APPOINTMENTDATE;
`;

  conn.execute({
    sqlText: query,
    complete: (err, stmt, rows) => {
      if (err) {
        console.error('Failed to execute query:', err);
        process.exit(1);
      }

      console.log('Query results for patient 3794:');
      console.log(JSON.stringify(rows, null, 2));
      
      connection.destroy(() => {
        console.log('Disconnected from Snowflake');
        process.exit(0);
      });
    }
  });
});
