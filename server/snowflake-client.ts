import snowflake from 'snowflake-sdk';
import { ORDER_STATUS } from '../shared/schema';

// Specific medication keywords for vaccine-related orders from doctors
const KEYWORDS = ["Apretude", "Cabenuva", "Yeztugo", "Sunlenca"];

// SQL query to get last administered medication dates (Apretude/Cabenuva only, BLISS CARES PROGRAM patients)
// Includes BOTH administrations with orders AND orphaned administrations (no order but dosageForm='mL')
const SQL_LAST_ADMINISTERED = `
WITH blisscare_patients AS (
  -- Only BLISS CARES PROGRAM patients (using INSURANCEPACKAGE table)
  SELECT DISTINCT pi.patientid
  FROM PATIENTINSURANCE pi
  JOIN INSURANCEPACKAGE ip ON ip.insurancepackageid = pi.insurancepackageid
  WHERE pi.cancellationdate IS NULL
    AND ip.name = 'BLISS CARES PROGRAM'
),
orders AS (
  -- Orders created (no pharmacy, with refills)
  SELECT
    pm.patientid,
    pm.createddatetime                           AS med_createddatetime,
    pm.createdby                                 AS med_createdby,
    pm.prescriber                                AS order_prescriber,
    pm.medicationname                            AS order_medication_name,
    CASE
      WHEN pm.medicationname ILIKE '%Apretude%' THEN 'Apretude'
      WHEN pm.medicationname ILIKE '%Cabenuva%' THEN 'Cabenuva'
    END                                          AS med_group
  FROM patientmedication pm
  INNER JOIN blisscare_patients bp ON pm.patientid = bp.patientid
  WHERE pm.numberofrefillsprescribed IS NOT NULL
    AND pm.pharmacyname IS NULL
    AND (
      pm.medicationname ILIKE '%Apretude%' OR
      pm.medicationname ILIKE '%Cabenuva%'
    )
    AND pm.createddatetime >= DATEADD(year, -2, CURRENT_TIMESTAMP())
),
administered AS (
  -- Administered medications (dosageForm = 'mL')
  SELECT
    pm.patientid,
    pm.createddatetime                           AS admin_createddatetime,
    pm.prescriber                                AS admin_prescriber,
    pm.medicationname                            AS admin_medication_name,
    pm.createdby                                 AS admin_createdby,
    CASE
      WHEN pm.medicationname ILIKE '%Apretude%' THEN 'Apretude'
      WHEN pm.medicationname ILIKE '%Cabenuva%' THEN 'Cabenuva'
    END                                          AS med_group
  FROM patientmedication pm
  INNER JOIN blisscare_patients bp ON pm.patientid = bp.patientid
  WHERE pm.dosageform = 'mL'
    AND (
      pm.medicationname ILIKE '%Apretude%' OR
      pm.medicationname ILIKE '%Cabenuva%'
    )
    AND pm.createddatetime >= DATEADD(year, -2, CURRENT_TIMESTAMP())
),
-- Matched: Administrations WITH associated orders (select most recent order before each administration)
matched_with_order AS (
  SELECT
    o.patientid,
    o.med_group,
    o.order_medication_name,
    o.med_createddatetime,
    o.med_createdby,
    o.order_prescriber,
    a.admin_createddatetime,
    DATEDIFF('day', o.med_createddatetime, a.admin_createddatetime) AS days_to_admin,
    ROW_NUMBER() OVER (
      PARTITION BY a.patientid, a.med_group, a.admin_createddatetime
      ORDER BY o.med_createddatetime DESC
    ) AS order_rn
  FROM orders o
  INNER JOIN administered a
    ON a.patientid = o.patientid
   AND a.med_group = o.med_group
   AND a.admin_createddatetime >= o.med_createddatetime
),
matched_filtered AS (
  SELECT 
    patientid, med_group, order_medication_name, med_createddatetime,
    med_createdby, order_prescriber, admin_createddatetime, days_to_admin
  FROM matched_with_order
  WHERE order_rn = 1
),
-- Orphaned: Administrations WITHOUT associated orders
orphaned_admin AS (
  SELECT
    a.patientid,
    a.med_group,
    a.admin_medication_name              AS order_medication_name,
    a.admin_createddatetime              AS med_createddatetime,
    a.admin_createdby                    AS med_createdby,
    a.admin_prescriber                   AS order_prescriber,
    a.admin_createddatetime,
    0                                    AS days_to_admin
  FROM administered a
  WHERE NOT EXISTS (
    SELECT 1 FROM orders o
    WHERE o.patientid = a.patientid
      AND o.med_group = a.med_group
      AND a.admin_createddatetime >= o.med_createddatetime
  )
),
-- Combine both matched and orphaned administrations
all_administrations AS (
  SELECT * FROM matched_filtered
  UNION ALL
  SELECT * FROM orphaned_admin
),
-- Get most recent administration per patient/medication
last_admin_per_patient AS (
  SELECT
    *,
    ROW_NUMBER() OVER (
      PARTITION BY patientid, med_group
      ORDER BY admin_createddatetime DESC
    ) AS rn
  FROM all_administrations
)
SELECT
  patientid                                  AS patient_id,
  med_group                                  AS medication_group,
  order_medication_name,
  med_createddatetime,
  med_createdby,
  order_prescriber,
  admin_createddatetime,
  days_to_admin
FROM last_admin_per_patient
WHERE rn = 1
ORDER BY med_group, admin_createddatetime DESC
`;

// SQL query for patient medication administration history (last 12 months) - for dispense warnings
// Returns most recent administration for each patient for injectable medications
const SQL_PATIENT_RECENT_ADMINISTRATIONS = `
SELECT
  pm.patientid                  AS patient_id,
  pm.createdby                  AS created_by,
  pm.prescriber                 AS prescriber,
  pm.medicationname             AS medication_name,
  pm.administeredexpirationdate AS administered_expiration_date,
  pm.createddatetime            AS created_datetime
FROM patientmedication pm
WHERE (
  pm.medicationname ILIKE '%Apretude%' OR
  pm.medicationname ILIKE '%Cabenuva%' OR
  pm.medicationname ILIKE '%Yeztugo%'  OR
  pm.medicationname ILIKE '%Sunlenca%'
)
AND pm.ADMINISTEREDYN IS NOT NULL
AND pm.createddatetime >= DATEADD(month, -12, CURRENT_TIMESTAMP())
AND pm.patientid = ?
ORDER BY pm.createddatetime DESC
`;

// SQL query for pending orders from doctors
const SQL_PENDING = `
WITH meds AS (
  SELECT
    pm.patientid,
    pm.createddatetime,
    pm.createdby,
    pm.prescriber,
    pm.medicationname,
    pm.administeredexpirationdate,
    pm.numberofrefillsprescribed
  FROM patientmedication pm
  WHERE pm.numberofrefillsprescribed IS NOT NULL
    AND (${KEYWORDS.map(k => `pm.medicationname ILIKE '%${k}%'`).join(' OR ')})
    AND pm.PHARMACYNAME IS NULL
),
meds_one AS (
  SELECT
    m.*,
    ROW_NUMBER() OVER (
      PARTITION BY m.patientid
      ORDER BY m.createddatetime DESC
    ) AS rn
  FROM meds m
),
appts_raw AS (
  SELECT
    a.appointmentid,
    a.patientid,
    a.schedulingproviderid AS providerid,
    DATE(a.appointmentdate) AS visit_date,
    a.appointmentdate
  FROM appointment a
  WHERE a.appointmentcancelleddatetime IS NULL
),
appts_dedup AS (
  SELECT *
  FROM (
    SELECT
      ap.*,
      ROW_NUMBER() OVER (
        PARTITION BY ap.patientid, ap.visit_date, ap.providerid
        ORDER BY ap.appointmentdate DESC, ap.appointmentid DESC
      ) AS rn
    FROM appts_raw ap
  )
  WHERE rn = 1
),
appts_latest AS (
  SELECT *
  FROM (
    SELECT
      d.*,
      ROW_NUMBER() OVER (
        PARTITION BY d.patientid
        ORDER BY d.appointmentdate DESC, d.appointmentid DESC
      ) AS rn2
    FROM appts_dedup d
  )
  WHERE rn2 = 1
),
ins AS (
  SELECT
    x.patientid,
    MAX(CASE WHEN x.rn = 1 THEN u.name END) AS insurance_primary,
    MAX(CASE WHEN x.rn = 2 THEN u.name END) AS insurance_secondary
  FROM (
    SELECT
      pi.patientid,
      pi.insurancepackageid,
      ROW_NUMBER() OVER (
        PARTITION BY pi.patientid
        ORDER BY pi.insurancepackageid
      ) AS rn
    FROM PATIENTINSURANCE pi
    WHERE pi.cancellationdate IS NULL
  ) x
  LEFT JOIN INSURANCEPACKAGE u
    ON u.insurancepackageid = x.insurancepackageid
  GROUP BY x.patientid
)
SELECT
  p.patientid AS id,
  p.lastname,
  p.firstname,
  p.dob,
  p.sex,
  p.address,
  m.createddatetime        AS med_createddatetime,
  m.createdby              AS med_createdby,
  m.prescriber,
  m.medicationname,
  m.administeredexpirationdate,
  m.numberofrefillsprescribed,
  ins.insurance_primary,
  ins.insurance_secondary,
  l.visit_date             AS last_visit_date,
  s.billedname             AS last_visit_billedname,
  l.appointmentid          AS last_appointmentid
FROM meds_one m
JOIN PATIENT p
  ON p.patientid = m.patientid
LEFT JOIN ins
  ON ins.patientid = m.patientid
LEFT JOIN appts_latest l
  ON l.patientid = m.patientid
LEFT JOIN provider s
  ON s.providerid = l.providerid
WHERE m.rn = 1
ORDER BY m.createddatetime DESC
`;

// SQL query for in-process orders from doctors
const SQL_IN_PROCESS = `
SELECT
pm.patientid AS patient_id,
pm.createdby AS created_by,
pm.prescriber AS prescriber,
pm.medicationname AS medication_name,
pm.administeredexpirationdate AS administered_expiration_date,
pm.createddatetime AS created_datetime,
pm.numberofrefillsprescribed AS numberofrefillsprescribed
FROM patientmedication pm
WHERE pm.dosageform = 'mL'
AND (${KEYWORDS.map(k => `pm.medicationname ILIKE '%${k}%'`).join(' OR ')})
AND pm.createddatetime >= DATEADD(month, -3, CURRENT_TIMESTAMP())
QUALIFY ROW_NUMBER() OVER (
PARTITION BY pm.patientid
ORDER BY pm.createddatetime DESC
) = 1
ORDER BY pm.createddatetime DESC
`;

// SQL query to check patient medication history in last 3 months
const SQL_PATIENT_MEDICATION_HISTORY = `
SELECT
  pm.patientid                  AS patient_id,
  pm.createdby                  AS created_by,
  pm.prescriber                 AS prescriber,
  pm.medicationname             AS medication_name,
  pm.administeredexpirationdate AS administered_expiration_date,
  pm.createddatetime            AS created_datetime
FROM patientmedication pm
WHERE pm.dosageform = 'mL'
   AND (${KEYWORDS.map(k => `pm.medicationname ILIKE '%${k}%'`).join(' OR ')})
   AND pm.createddatetime >= DATEADD(month, -3, CURRENT_TIMESTAMP())
   AND pm.patientid = ?
QUALIFY ROW_NUMBER() OVER (
  PARTITION BY pm.patientid
  ORDER BY pm.createddatetime DESC
) = 1
ORDER BY pm.createddatetime DESC
`;

// SQL query to identify patients with B20 diagnosis (HIV with symptomatic disease)
const SQL_B20_DIAGNOSIS = `
SELECT 
    p.patientid AS id,
    p.lastname,
    p.firstname,
    p.dob,
    MAX(a.appointmentdate) AS last_appointment
FROM 
    PATIENT p
JOIN 
    appointment a ON p.patientid = a.patientid
JOIN 
    (
        SELECT DISTINCT p.patientid
        FROM PATIENT p
        JOIN CLINICALENCOUNTER x ON p.patientid = x.patientid
        JOIN PATIENTPROBLEM y ON x.chartid = y.chartid
        WHERE 
            y.DIAGNOSISCODE = 'B20'
            AND y.status = 'CHRONIC'
            AND y.deactivatedby IS NULL
    ) AS patients_b20 ON p.patientid = patients_b20.patientid
WHERE 
    a.appointmentcancelleddatetime IS NULL
GROUP BY 
    p.patientid, p.lastname, p.firstname, p.dob
ORDER BY 
    last_appointment ASC
`;

// SQL query for Billing Module - Cash Pay Patients
// Uses UNION to combine appointments AND claims without appointments
const SQL_BILLING_CASH_PAY = `
WITH appt AS (
  SELECT
    *
  FROM (
    SELECT
      a.APPOINTMENTID,
      a.PATIENTID,
      a.APPOINTMENTTYPEID,
      a.SCHEDULINGPROVIDER,
      a.SCHEDULINGPROVIDERID,
      a.APPOINTMENTDATE,
      a.APPOINTMENTSTARTTIME,
      a.STARTCHECKINDATETIME,
      ROW_NUMBER() OVER (
        PARTITION BY a.PATIENTID, DATE(a.APPOINTMENTDATE)
        ORDER BY a.APPOINTMENTSTARTTIME
      ) AS rn
    FROM APPOINTMENT a
    WHERE a.SCHEDULINGPROVIDER IN (
        'efoster24','wnunez1','~LAB','Luz_Acosta','ORTIZ_R','~NURSE_VISITS','Jean_Torres_Davila','mrestrepo10','SEAN_MARCHE'
      )
      AND a.APPOINTMENTDATE >= DATE_FROM_PARTS(YEAR(CURRENT_DATE), 8, 1)
      AND a.APPOINTMENTDATE <  DATE_FROM_PARTS(YEAR(CURRENT_DATE) + 1, 12, 1)
      AND a.PATIENTID IS NOT NULL
  )
  WHERE rn = 1
),

ins_ranked AS (
  SELECT
    pi.patientid,
    pi.insurancepackageid,
    pi.issuedate,
    pi.expirationdate,
    ROW_NUMBER() OVER (
      PARTITION BY pi.patientid
      ORDER BY COALESCE(pi.eligibilityservicedate, TO_DATE('1900-01-01')) DESC,
               pi.insurancepackageid
    ) AS rn
  FROM PATIENTINSURANCE pi
  WHERE pi.cancellationdate IS NULL
    AND pi.insurancepackageid <> '-100'
),

ins_named AS (
  SELECT
    ir.patientid,
    ir.rn,
    ip.NAME AS insurance_name,
    ir.issuedate,
    ir.expirationdate
  FROM ins_ranked ir
  LEFT JOIN INSURANCEPACKAGE ip
    ON ip.insurancepackageid = ir.insurancepackageid
),

patient_chartalert AS (
  SELECT
    patientid,
    note,
    createddatetime
  FROM (
    SELECT
      p.patientid,
      ca.note,
      ca.createddatetime,
      ROW_NUMBER() OVER (
        PARTITION BY p.patientid
        ORDER BY ca.createddatetime DESC
      ) AS rn
    FROM PATIENT p
    JOIN CLINICALENCOUNTER ce
      ON ce.patientid = p.patientid
    JOIN CHARTALERT ca
      ON ca.chartid = ce.chartid
  )
  WHERE rn = 1
),

-- All claims with TRANSFEROUT transactions (copay/deductible/coinsurance)
claims_with_transfers AS (
  SELECT
    c.patientid,
    c.claimservicedate,
    c.claimid AS claimid_representative,
    MAX(CASE WHEN t.amount >= 0 AND t.transactiontype = 'TRANSFEROUT' THEN t.amount END) AS amount_positive,
    MIN(CASE WHEN t.amount <  0 AND t.transactiontype = 'TRANSFEROUT' THEN t.amount END) AS amount_negative,
    MAX(CASE WHEN t.amount >= 0 AND t.transactiontype = 'TRANSFEROUT' THEN t.transactiontype   END) AS type_positive,
    MAX(CASE WHEN t.amount >= 0 AND t.transactiontype = 'TRANSFEROUT' THEN t.transactionreason END) AS reason_positive,
    MAX(CASE WHEN t.amount <  0 AND t.transactiontype = 'TRANSFEROUT' THEN t.transactiontype   END) AS type_negative,
    MAX(CASE WHEN t.amount <  0 AND t.transactiontype = 'TRANSFEROUT' THEN t.transactionreason END) AS reason_negative,
    SUM(CASE WHEN t.transactiontype = 'PAYMENT' AND t.transactionmethod ILIKE '%MC/VISA%' THEN t.amount ELSE 0 END) AS payment_total,
    COUNT(CASE WHEN t.transactiontype = 'PAYMENT' AND t.transactionmethod ILIKE '%MC/VISA%' THEN 1 END) AS payment_count,
    SUM(CASE 
      WHEN t.transactiontype = 'TRANSFEROUT' 
        AND (
          UPPER(TRIM(REPLACE(REPLACE(t.transactionreason, ' ', ''), '-', ''))) LIKE '%COPAY%'
          OR UPPER(TRIM(t.transactionreason)) = 'COPAY'
        )
      THEN ABS(t.amount) 
      ELSE 0 
    END) AS copay_total,
    SUM(CASE 
      WHEN t.transactiontype = 'TRANSFEROUT' 
        AND (
          UPPER(TRIM(REPLACE(REPLACE(t.transactionreason, ' ', ''), '-', ''))) LIKE '%DEDUCTIBLE%'
          OR UPPER(TRIM(t.transactionreason)) = 'DEDUCTIBLE'
        )
      THEN ABS(t.amount) 
      ELSE 0 
    END) AS deductible_total,
    SUM(CASE 
      WHEN t.transactiontype = 'TRANSFEROUT' 
        AND (
          UPPER(TRIM(REPLACE(REPLACE(t.transactionreason, ' ', ''), '-', ''))) LIKE '%COINSURANCE%'
          OR UPPER(TRIM(REPLACE(REPLACE(t.transactionreason, ' ', ''), '-', ''))) LIKE '%COINS%'
          OR UPPER(TRIM(t.transactionreason)) IN ('CO INSURANCE', 'CO-INSURANCE', 'COINSURANCE')
        )
      THEN ABS(t.amount) 
      ELSE 0 
    END) AS coinsurance_total
  FROM claim c
  JOIN transaction t
    ON t.claimid = c.claimid
  WHERE c.claimservicedate >= DATE_FROM_PARTS(YEAR(CURRENT_DATE), 8, 1)
    AND c.claimservicedate <  DATE_FROM_PARTS(YEAR(CURRENT_DATE) + 1, 12, 1)
    AND (
      (t.transactiontype = 'PAYMENT' AND t.transactionmethod ILIKE '%MC/VISA%')
      OR t.transactiontype = 'TRANSFEROUT'
    )
  GROUP BY
    c.patientid,
    c.claimservicedate,
    c.claimid
),

-- All claims in date range (to catch claims without TRANSFEROUT transactions)
all_claims AS (
  SELECT DISTINCT
    c.patientid,
    c.claimservicedate,
    c.claimid
  FROM claim c
  WHERE c.claimservicedate >= DATE_FROM_PARTS(YEAR(CURRENT_DATE), 8, 1)
    AND c.claimservicedate <  DATE_FROM_PARTS(YEAR(CURRENT_DATE) + 1, 12, 1)
),

-- Combined: appointments with their claims
appt_results AS (
  SELECT
    ap.APPOINTMENTDATE                      AS "DATE",
    ap.PATIENTID                            AS "PATIENT_ID",
    atp.APPOINTMENTTYPENAME                 AS "APPT_TYPE",
    COALESCE(pr.schedulingname,
             ap.SCHEDULINGPROVIDER)         AS "PROVIDER",
    in1.insurance_name                      AS "INSURANCE",
    cwt.copay_total                         AS "COPAY",
    cwt.deductible_total                    AS "DEDUCTIBLE",
    cwt.coinsurance_total                   AS "COINSURANCE",
    NULL                                    AS "ALLOWANCE",
    NULL                                    AS "BALANCE",
    NULL                                    AS "INITIALS",
    pca.note                                AS "NOTES",
    NULL                                    AS "STATUS",
    COALESCE(cwt.claimid_representative, ac.claimid) AS "CLAIM_NUMBER",
    NULL                                    AS "STATUS_CLAIM",
    NULL                                    AS "EOB_RECEIVED",
    CASE
      WHEN cwt.amount_positive IS NOT NULL THEN cwt.amount_positive
      ELSE cwt.amount_negative
    END                                     AS "AMOUNT",
    COALESCE(cwt.type_positive, cwt.type_negative)       AS "TRANSACTION_TYPE",
    COALESCE(cwt.reason_positive, cwt.reason_negative)   AS "TYPE_DUPLICATED",
    CASE
      WHEN cwt.amount_positive IS NOT NULL
       AND cwt.amount_negative IS NOT NULL
      THEN cwt.amount_negative
      ELSE NULL
    END                                     AS "AMOUNT_DUPLICATED",
    cwt.payment_total                       AS "PAYMENT_TOTAL",
    cwt.payment_count                       AS "PAYMENT_COUNT",
    p.FIRSTNAME                             AS "FIRST_NAME",
    p.LASTNAME                              AS "LAST_NAME",
    CASE WHEN cwt.claimid_representative IS NOT NULL THEN TRUE ELSE FALSE END AS "HAS_TRANSACTION"
  FROM appt ap
  LEFT JOIN PATIENT p
    ON p.PATIENTID = ap.PATIENTID
  LEFT JOIN APPOINTMENTTYPE atp
    ON atp.APPOINTMENTTYPEID = ap.APPOINTMENTTYPEID
  LEFT JOIN provider pr
    ON pr.providerid = ap.SCHEDULINGPROVIDERID
  LEFT JOIN ins_named in1
    ON in1.patientid = ap.PATIENTID
   AND in1.rn = 1
  LEFT JOIN patient_chartalert pca
    ON pca.patientid = ap.PATIENTID
  LEFT JOIN all_claims ac
    ON ac.PATIENTID        = ap.PATIENTID
   AND ac.CLAIMSERVICEDATE = DATE(ap.APPOINTMENTDATE)
  LEFT JOIN claims_with_transfers cwt
    ON cwt.patientid        = ap.PATIENTID
   AND cwt.claimservicedate = DATE(ap.APPOINTMENTDATE)
),

-- Claims that have NO matching appointment (orphan claims with TRANSFEROUT)
orphan_claims_with_transfers AS (
  SELECT
    cwt.claimservicedate                    AS "DATE",
    cwt.patientid                           AS "PATIENT_ID",
    NULL                                    AS "APPT_TYPE",
    NULL                                    AS "PROVIDER",
    in1.insurance_name                      AS "INSURANCE",
    cwt.copay_total                         AS "COPAY",
    cwt.deductible_total                    AS "DEDUCTIBLE",
    cwt.coinsurance_total                   AS "COINSURANCE",
    NULL                                    AS "ALLOWANCE",
    NULL                                    AS "BALANCE",
    NULL                                    AS "INITIALS",
    pca.note                                AS "NOTES",
    NULL                                    AS "STATUS",
    cwt.claimid_representative              AS "CLAIM_NUMBER",
    NULL                                    AS "STATUS_CLAIM",
    NULL                                    AS "EOB_RECEIVED",
    CASE
      WHEN cwt.amount_positive IS NOT NULL THEN cwt.amount_positive
      ELSE cwt.amount_negative
    END                                     AS "AMOUNT",
    COALESCE(cwt.type_positive, cwt.type_negative)       AS "TRANSACTION_TYPE",
    COALESCE(cwt.reason_positive, cwt.reason_negative)   AS "TYPE_DUPLICATED",
    CASE
      WHEN cwt.amount_positive IS NOT NULL
       AND cwt.amount_negative IS NOT NULL
      THEN cwt.amount_negative
      ELSE NULL
    END                                     AS "AMOUNT_DUPLICATED",
    cwt.payment_total                       AS "PAYMENT_TOTAL",
    cwt.payment_count                       AS "PAYMENT_COUNT",
    p.FIRSTNAME                             AS "FIRST_NAME",
    p.LASTNAME                              AS "LAST_NAME",
    TRUE                                    AS "HAS_TRANSACTION"
  FROM claims_with_transfers cwt
  LEFT JOIN PATIENT p
    ON p.PATIENTID = cwt.patientid
  LEFT JOIN ins_named in1
    ON in1.patientid = cwt.patientid
   AND in1.rn = 1
  LEFT JOIN patient_chartalert pca
    ON pca.patientid = cwt.patientid
  WHERE NOT EXISTS (
    SELECT 1 FROM appt ap 
    WHERE ap.PATIENTID = cwt.patientid 
      AND DATE(ap.APPOINTMENTDATE) = cwt.claimservicedate
  )
),

-- Claims that have NO matching appointment AND NO TRANSFEROUT transactions (just the claim exists)
orphan_claims_no_transfers AS (
  SELECT
    ac.claimservicedate                     AS "DATE",
    ac.patientid                            AS "PATIENT_ID",
    NULL                                    AS "APPT_TYPE",
    NULL                                    AS "PROVIDER",
    in1.insurance_name                      AS "INSURANCE",
    NULL                                    AS "COPAY",
    NULL                                    AS "DEDUCTIBLE",
    NULL                                    AS "COINSURANCE",
    NULL                                    AS "ALLOWANCE",
    NULL                                    AS "BALANCE",
    NULL                                    AS "INITIALS",
    pca.note                                AS "NOTES",
    NULL                                    AS "STATUS",
    ac.claimid                              AS "CLAIM_NUMBER",
    NULL                                    AS "STATUS_CLAIM",
    NULL                                    AS "EOB_RECEIVED",
    NULL                                    AS "AMOUNT",
    NULL                                    AS "TRANSACTION_TYPE",
    NULL                                    AS "TYPE_DUPLICATED",
    NULL                                    AS "AMOUNT_DUPLICATED",
    NULL                                    AS "PAYMENT_TOTAL",
    NULL                                    AS "PAYMENT_COUNT",
    p.FIRSTNAME                             AS "FIRST_NAME",
    p.LASTNAME                              AS "LAST_NAME",
    FALSE                                   AS "HAS_TRANSACTION"
  FROM all_claims ac
  LEFT JOIN PATIENT p
    ON p.PATIENTID = ac.patientid
  LEFT JOIN ins_named in1
    ON in1.patientid = ac.patientid
   AND in1.rn = 1
  LEFT JOIN patient_chartalert pca
    ON pca.patientid = ac.patientid
  WHERE NOT EXISTS (
    SELECT 1 FROM appt ap 
    WHERE ap.PATIENTID = ac.patientid 
      AND DATE(ap.APPOINTMENTDATE) = ac.claimservicedate
  )
  AND NOT EXISTS (
    SELECT 1 FROM claims_with_transfers cwt 
    WHERE cwt.patientid = ac.patientid 
      AND cwt.claimservicedate = ac.claimservicedate
  )
)

-- UNION: appointments + orphan claims with transfers + orphan claims without transfers
-- Include all records with financial data OR orphan claims without transactions (for notification)
, all_results AS (
  SELECT * FROM appt_results
  UNION ALL
  SELECT * FROM orphan_claims_with_transfers
  UNION ALL
  SELECT * FROM orphan_claims_no_transfers
)
SELECT * FROM all_results
WHERE COALESCE("COPAY", 0) + COALESCE("DEDUCTIBLE", 0) + COALESCE("COINSURANCE", 0) > 0
   OR COALESCE(ABS("AMOUNT"), 0) > 0
   OR "HAS_TRANSACTION" = FALSE
ORDER BY "DATE" DESC, "PATIENT_ID"
`;

// SQL query for Care Manager - Patient Data with appointments, insurance, and medication
const SQL_PATIENTS = `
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
      'efoster24','wnunez1','~LAB','Luz_Acosta','ORTIZ_R','~NURSE_VISITS','Jean_Torres_Davila','mrestrepo10','SEAN_MARCHE'
    )
    AND a.APPOINTMENTDATE >= DATE_TRUNC('YEAR', CURRENT_DATE)
    AND a.APPOINTMENTDATE <  DATEADD('YEAR', 2, DATE_TRUNC('YEAR', CURRENT_DATE))
),

ins_ranked AS (
  SELECT
    pi.patientid,
    pi.insurancepackageid,
    pi.issuedate,
    pi.expirationdate,
    ROW_NUMBER() OVER (
      PARTITION BY pi.patientid
      ORDER BY COALESCE(pi.eligibilityservicedate, TO_DATE('1900-01-01')) DESC,
               pi.insurancepackageid
    ) AS rn
  FROM PATIENTINSURANCE pi
  WHERE pi.cancellationdate IS NULL
    AND pi.insurancepackageid <> '-100'
),

ins_named AS (
  SELECT
    ir.patientid,
    ir.rn,
    ip.NAME AS insurance_name,
    ir.issuedate,
    ir.expirationdate
  FROM ins_ranked ir
  LEFT JOIN INSURANCEPACKAGE ip
    ON ip.insurancepackageid = ir.insurancepackageid
),

future_appts AS (
  SELECT *
  FROM (
    SELECT
      ap.PATIENTID,
      DATE(ap.APPOINTMENTDATE) AS next_visit_date,
      ap.SCHEDULINGPROVIDER     AS next_visit_provider,
      atp.APPOINTMENTTYPENAME   AS next_visit_type,
      ROW_NUMBER() OVER (
        PARTITION BY ap.PATIENTID
        ORDER BY ap.APPOINTMENTDATE, ap.APPOINTMENTSTARTTIME
      ) AS rn
    FROM appt ap
    LEFT JOIN APPOINTMENTTYPE atp
      ON atp.APPOINTMENTTYPEID = ap.APPOINTMENTTYPEID
    WHERE DATE(ap.APPOINTMENTDATE) >= CURRENT_DATE()
  )
  WHERE rn = 1
),

past_appts AS (
  SELECT *
  FROM (
    SELECT
      ap.PATIENTID,
      DATE(ap.APPOINTMENTDATE) AS last_visit_date,
      ap.SCHEDULINGPROVIDER    AS last_visit_provider,
      atp.APPOINTMENTTYPENAME  AS last_visit_type,
      ROW_NUMBER() OVER (
        PARTITION BY ap.PATIENTID
        ORDER BY ap.APPOINTMENTDATE DESC, ap.APPOINTMENTSTARTTIME DESC
      ) AS rn
    FROM appt ap
    LEFT JOIN APPOINTMENTTYPE atp
      ON atp.APPOINTMENTTYPEID = ap.APPOINTMENTTYPEID
    WHERE DATE(ap.APPOINTMENTDATE) < CURRENT_DATE()
  )
  WHERE rn = 1
),

patients AS (
  SELECT
    p.patientid AS id,
    p.lastname,
    p.firstname,
    p.dob,
    p.sex,
    p.address,
    p.mobilephone,
    p.email
  FROM PATIENT p
),

patient_diag AS (
  SELECT
    p.patientid,
    CASE
      WHEN MAX(CASE WHEN y.diagnosiscode = 'B20'  THEN 1 ELSE 0 END) = 1 THEN 'B20'
      WHEN MAX(CASE WHEN y.diagnosiscode = 'Z206' THEN 1 ELSE 0 END) = 1 THEN 'PrEP'
      ELSE 'OTHER'
    END AS diagnosis_type
  FROM PATIENT p
  JOIN CLINICALENCOUNTER x
    ON p.patientid = x.patientid
  JOIN PATIENTPROBLEM y
    ON x.chartid = y.chartid
  WHERE 
      y.status = 'CHRONIC'
      AND y.deactivatedby IS NULL
      AND x.specialty != 'Care Management'
  GROUP BY
    p.patientid
),

meds AS (
  SELECT
    pm.patientid,
    pm.createdby                  AS created_by,
    pm.prescriber                 AS prescriber,
    pm.medicationname             AS medication_name,
    pm.administeredexpirationdate AS administered_expiration_date,
    pm.createddatetime            AS created_datetime,
    ROW_NUMBER() OVER (
      PARTITION BY pm.patientid
      ORDER BY pm.createddatetime DESC
    ) AS rn
  FROM patientmedication pm
  WHERE (
      pm.medicationname ILIKE '%Apretude%' OR
      pm.medicationname ILIKE '%Cabenuva%' OR
      pm.medicationname ILIKE '%Yeztugo%'  OR
      pm.medicationname ILIKE '%Sunlenca%'
    )
    AND pm.createddatetime >= DATEADD(month, -6, CURRENT_TIMESTAMP())
),

meds_one AS (
  SELECT *
  FROM meds
  WHERE rn = 1
),

patient_chartalert AS (
  SELECT
    patientid,
    note,
    createddatetime
  FROM (
    SELECT
      p.patientid,
      ca.note,
      ca.createddatetime,
      ROW_NUMBER() OVER (
        PARTITION BY p.patientid
        ORDER BY ca.createddatetime DESC
      ) AS rn
    FROM PATIENT p
    JOIN CLINICALENCOUNTER ce
      ON ce.patientid = p.patientid
    JOIN CHARTALERT ca
      ON ca.chartid = ce.chartid
  )
  WHERE rn = 1
)

SELECT
  pts.id,
  pts.lastname,
  pts.firstname,
  pts.dob,
  pts.sex AS gender,
  pts.address,
  pts.mobilephone,
  pts.email,

  COALESCE(pd.diagnosis_type, 'OTHER') AS diagnosis_type,

  MAX(CASE WHEN in1.rn = 1 THEN in1.insurance_name END)       AS insurance_primary,
  MAX(CASE WHEN in1.rn = 1 THEN in1.issuedate END)            AS insurance_primary_issuedate,
  MAX(CASE WHEN in1.rn = 1 THEN in1.expirationdate END)       AS insurance_primary_expirationdate,

  MAX(CASE WHEN in2.rn = 2 THEN in2.insurance_name END)       AS insurance_secondary,
  MAX(CASE WHEN in2.rn = 2 THEN in2.issuedate END)            AS insurance_secondary_issuedate,
  MAX(CASE WHEN in2.rn = 2 THEN in2.expirationdate END)       AS insurance_secondary_expirationdate,

  pa.last_visit_date,
  pa.last_visit_type,
  pa.last_visit_provider,

  fa.next_visit_date,
  fa.next_visit_type,
  fa.next_visit_provider,

  CASE
    WHEN pa.last_visit_date IS NOT NULL AND fa.next_visit_date IS NOT NULL
      THEN ROUND(
             DATEDIFF('day', pa.last_visit_date, fa.next_visit_date) / 30.4375,
             2
           )
  END AS months_between_visits,

  CASE
    WHEN pa.last_visit_date IS NOT NULL AND fa.next_visit_date IS NOT NULL
      THEN DATEADD(
             'day',
             DATEDIFF('day', pa.last_visit_date, fa.next_visit_date) / 2,
             pa.last_visit_date
           )
  END AS target_date_between_visits,

  m.created_datetime             AS last_med_created_datetime,
  m.medication_name              AS last_med_name,
  m.prescriber                   AS last_med_prescriber,
  m.created_by                   AS last_med_created_by,
  m.administered_expiration_date AS last_med_administered_expiration_date,

  pca.note                       AS last_chartalert_note,
  pca.createddatetime            AS last_chartalert_created_datetime

FROM patients pts
LEFT JOIN ins_named in1
  ON in1.patientid = pts.id AND in1.rn = 1
LEFT JOIN ins_named in2
  ON in2.patientid = pts.id AND in2.rn = 2
LEFT JOIN future_appts fa
  ON fa.PATIENTID = pts.id
LEFT JOIN past_appts pa
  ON pa.PATIENTID = pts.id
LEFT JOIN patient_diag pd
  ON pd.patientid = pts.id
LEFT JOIN meds_one m
  ON m.patientid = pts.id
LEFT JOIN patient_chartalert pca
  ON pca.patientid = pts.id
GROUP BY
  pts.id, pts.lastname, pts.firstname, pts.dob, pts.sex, pts.address,
  pts.mobilephone, pts.email,
  pd.diagnosis_type,
  pa.last_visit_date, pa.last_visit_type, pa.last_visit_provider,
  fa.next_visit_date, fa.next_visit_type, fa.next_visit_provider,
  m.created_datetime, m.medication_name, m.prescriber, m.created_by, m.administered_expiration_date,
  pca.note, pca.createddatetime
ORDER BY
  fa.next_visit_date NULLS LAST,
  pts.lastname,
  pts.firstname
`;

export class SnowflakeClient {
  private connection: snowflake.Connection | null = null;
  private connectingPromise: Promise<snowflake.Connection> | null = null;

  constructor() {
    // Connection will be established when needed
  }

  private async getConnection(): Promise<snowflake.Connection> {
    if (this.connection) {
      return this.connection;
    }

    // If already connecting, wait for that promise
    if (this.connectingPromise) {
      return this.connectingPromise;
    }

    // Start new connection
    this.connectingPromise = new Promise((resolve, reject) => {
      const conn = snowflake.createConnection({
        account: process.env.SNOWFLAKE_ACCOUNT || 'ui72109',
        username: process.env.SNOWFLAKE_USER,
        password: process.env.SNOWFLAKE_PASSWORD,
        database: process.env.SNOWFLAKE_DATABASE,
        schema: process.env.SNOWFLAKE_SCHEMA,
        warehouse: process.env.SNOWFLAKE_WAREHOUSE,
        role: process.env.SNOWFLAKE_ROLE,
      });

      conn.connect((err, connection) => {
        if (err) {
          console.error('Failed to connect to Snowflake:', err);
          this.connectingPromise = null; // Reset for retry
          reject(err);
        } else {
          console.log('Successfully connected to Snowflake');
          this.connection = connection; // Only set after successful connect
          this.connectingPromise = null;
          resolve(connection);
        }
      });
    });

    return this.connectingPromise;
  }

  private async executeQuery(query: string, timeoutMs: number = 45000): Promise<any[]> {
    const connection = await this.getConnection();

    const queryPromise = new Promise<any[]>((resolve, reject) => {
      connection.execute({
        sqlText: query,
        complete: (err, stmt, rows) => {
          if (err) {
            console.error('Snowflake query error:', err);
            reject(err);
          } else {
            resolve(rows || []);
          }
        }
      });
    });

    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => {
        reject(new Error(`Snowflake query timed out after ${timeoutMs / 1000} seconds`));
      }, timeoutMs);
    });

    return Promise.race([queryPromise, timeoutPromise]);
  }

  // Fetch pending orders from doctors (pharmacyname IS NULL)
  async fetchPendingOrders(): Promise<any[]> {
    try {
      const rows = await this.executeQuery(SQL_PENDING);
      console.log(`Fetched ${rows.length} pending orders from Snowflake`);
      return rows;
    } catch (error) {
      console.error('Error fetching pending orders:', error);
      throw error;
    }
  }

  // Fetch in-process orders from doctors  
  async fetchInProcessOrders(): Promise<any[]> {
    try {
      const rows = await this.executeQuery(SQL_IN_PROCESS);
      console.log(`Fetched ${rows.length} in-process orders from Snowflake`);
      return rows;
    } catch (error) {
      console.error('Error fetching in-process orders:', error);
      throw error;
    }
  }

  // Fetch patients with B20 diagnosis (HIV with symptomatic disease)
  async fetchPatientsWithB20Diagnosis(): Promise<Array<{
    patientId: string;
    lastName: string;
    firstName: string;
    dob: Date | null;
    lastAppointment: Date | null;
  }>> {
    try {
      const rows = await this.executeQuery(SQL_B20_DIAGNOSIS);
      console.log(`Fetched ${rows.length} patients with B20 diagnosis from Snowflake`);
      
      return rows.map((row: any) => ({
        patientId: String(row.ID || row.id),
        lastName: String(row.LASTNAME || row.lastname || ''),
        firstName: String(row.FIRSTNAME || row.firstname || ''),
        dob: row.DOB || row.dob ? new Date(row.DOB || row.dob) : null,
        lastAppointment: row.LAST_APPOINTMENT || row.last_appointment ? new Date(row.LAST_APPOINTMENT || row.last_appointment) : null
      }));
    } catch (error) {
      console.error('Error fetching patients with B20 diagnosis:', error);
      throw error;
    }
  }

  // Fetch patient medication history in last 3 months
  async fetchPatientMedicationHistory(patientId: string): Promise<any[]> {
    try {
      const connection = await this.getConnection();
      
      return new Promise((resolve, reject) => {
        connection.execute({
          sqlText: SQL_PATIENT_MEDICATION_HISTORY,
          binds: [patientId],
          complete: (err, stmt, rows) => {
            if (err) {
              console.error('Error fetching patient medication history:', err);
              reject(err);
            } else {
              console.log(`Fetched ${rows?.length || 0} medication history records for patient ${patientId}`);
              resolve(rows || []);
            }
          }
        });
      });
    } catch (error) {
      console.error('Error fetching patient medication history:', error);
      throw error;
    }
  }

  // Fetch patient recent administrations (last 12 months) for injectable medications
  // Used to show warnings when dispensing to patients who already received the medication
  async fetchPatientRecentAdministrations(patientId: string): Promise<Array<{
    patientId: string;
    createdBy: string | null;
    prescriber: string | null;
    medicationName: string;
    administeredExpirationDate: string | null;
    createdDatetime: string;
  }>> {
    try {
      const connection = await this.getConnection();
      
      return new Promise((resolve, reject) => {
        connection.execute({
          sqlText: SQL_PATIENT_RECENT_ADMINISTRATIONS,
          binds: [patientId],
          complete: (err, stmt, rows) => {
            if (err) {
              console.error('Error fetching patient recent administrations:', err);
              reject(err);
            } else {
              console.log(`Fetched ${rows?.length || 0} recent administration records for patient ${patientId}`);
              
              const mappedRows = (rows || []).map((row: any) => ({
                patientId: String(row.PATIENT_ID || row.patient_id || ''),
                createdBy: row.CREATED_BY || row.created_by || null,
                prescriber: row.PRESCRIBER || row.prescriber || null,
                medicationName: String(row.MEDICATION_NAME || row.medication_name || ''),
                administeredExpirationDate: row.ADMINISTERED_EXPIRATION_DATE || row.administered_expiration_date 
                  ? new Date(row.ADMINISTERED_EXPIRATION_DATE || row.administered_expiration_date).toISOString()
                  : null,
                createdDatetime: row.CREATED_DATETIME || row.created_datetime 
                  ? new Date(row.CREATED_DATETIME || row.created_datetime).toISOString()
                  : new Date().toISOString(),
              }));
              
              resolve(mappedRows);
            }
          }
        });
      });
    } catch (error) {
      console.error('Error fetching patient recent administrations:', error);
      throw error;
    }
  }

  // Helper to get field value handling case variations from Snowflake
  // Treats placeholder strings ("NULL", "N/A", etc.) as actual NULL values
  private getField(row: any, ...fieldNames: string[]): any {
    const PLACEHOLDER_VALUES = new Set(['NULL', 'N/A', 'UNKNOWN', 'NONE', '']);
    
    for (const name of fieldNames) {
      if (row[name] !== undefined && row[name] !== null) {
        const value = row[name];
        if (typeof value === 'string') {
          const trimmed = value.trim();
          // Treat empty string or placeholder values as NULL
          if (!trimmed || PLACEHOLDER_VALUES.has(trimmed.toUpperCase())) {
            return null;
          }
          return trimmed;
        }
        return value;
      }
    }
    return null;
  }

  // Transform Snowflake patient row to InsertSnowflakePatient type
  // Returns null if required fields are missing
  private mapSnowflakePatientRow(row: any): any | null {
    const safeDate = (value: any): Date | null => {
      if (!value) return null;
      try {
        const date = new Date(value);
        return isNaN(date.getTime()) ? null : date;
      } catch {
        return null;
      }
    };

    const safeNumber = (value: any): number | null => {
      if (value === null || value === undefined) return null;
      const num = Number(value);
      return isNaN(num) ? null : num;
    };

    // Extract required fields
    const id = this.getField(row, 'id', 'ID');
    const lastName = this.getField(row, 'lastname', 'LASTNAME', 'lastName');
    const firstName = this.getField(row, 'firstname', 'FIRSTNAME', 'firstName');

    // Reject rows missing required identifiers
    if (!id || !lastName || !firstName) {
      console.warn('Skipping Snowflake patient row with missing required fields:', {
        id: id || 'MISSING',
        lastName: lastName || 'MISSING',
        firstName: firstName || 'MISSING'
      });
      return null;
    }

    return {
      id,
      lastName,
      firstName,
      dob: safeDate(this.getField(row, 'dob', 'DOB')),
      gender: this.getField(row, 'gender', 'GENDER', 'sex', 'SEX') || null,
      address: this.getField(row, 'address', 'ADDRESS') || null,
      mobilePhone: this.getField(row, 'mobilephone', 'MOBILEPHONE', 'mobilePhone') || null,
      email: this.getField(row, 'email', 'EMAIL') || null,
      diagnosisType: this.getField(row, 'diagnosis_type', 'DIAGNOSIS_TYPE', 'diagnosisType') || 'OTHER',
      insurancePrimary: this.getField(row, 'insurance_primary', 'INSURANCE_PRIMARY', 'insurancePrimary') || null,
      insurancePrimaryIssuedate: safeDate(this.getField(row, 'insurance_primary_issuedate', 'INSURANCE_PRIMARY_ISSUEDATE', 'insurancePrimaryIssuedate')),
      insurancePrimaryExpirationdate: safeDate(this.getField(row, 'insurance_primary_expirationdate', 'INSURANCE_PRIMARY_EXPIRATIONDATE', 'insurancePrimaryExpirationdate')),
      insuranceSecondary: this.getField(row, 'insurance_secondary', 'INSURANCE_SECONDARY', 'insuranceSecondary') || null,
      insuranceSecondaryIssuedate: safeDate(this.getField(row, 'insurance_secondary_issuedate', 'INSURANCE_SECONDARY_ISSUEDATE', 'insuranceSecondaryIssuedate')),
      insuranceSecondaryExpirationdate: safeDate(this.getField(row, 'insurance_secondary_expirationdate', 'INSURANCE_SECONDARY_EXPIRATIONDATE', 'insuranceSecondaryExpirationdate')),
      lastVisitDate: safeDate(this.getField(row, 'last_visit_date', 'LAST_VISIT_DATE', 'lastVisitDate')),
      lastVisitType: this.getField(row, 'last_visit_type', 'LAST_VISIT_TYPE', 'lastVisitType') || null,
      lastVisitProvider: this.getField(row, 'last_visit_provider', 'LAST_VISIT_PROVIDER', 'lastVisitProvider') || null,
      nextVisitDate: safeDate(this.getField(row, 'next_visit_date', 'NEXT_VISIT_DATE', 'nextVisitDate')),
      nextVisitType: this.getField(row, 'next_visit_type', 'NEXT_VISIT_TYPE', 'nextVisitType') || null,
      nextVisitProvider: this.getField(row, 'next_visit_provider', 'NEXT_VISIT_PROVIDER', 'nextVisitProvider') || null,
      lastAdministered: safeDate(this.getField(row, 'last_med_created_datetime', 'LAST_MED_CREATED_DATETIME', 'lastMedCreatedDatetime')),
      monthsBetweenVisits: safeNumber(this.getField(row, 'months_between_visits', 'MONTHS_BETWEEN_VISITS', 'monthsBetweenVisits')),
      targetDateBetweenVisits: safeDate(this.getField(row, 'target_date_between_visits', 'TARGET_DATE_BETWEEN_VISITS', 'targetDateBetweenVisits')),
      lastMedName: this.getField(row, 'last_med_name', 'LAST_MED_NAME', 'lastMedName') || null,
      lastMedPrescriber: this.getField(row, 'last_med_prescriber', 'LAST_MED_PRESCRIBER', 'lastMedPrescriber') || null,
      lastMedCreatedBy: this.getField(row, 'last_med_created_by', 'LAST_MED_CREATED_BY', 'lastMedCreatedBy') || null,
      lastMedAdministeredExpirationDate: safeDate(this.getField(row, 'last_med_administered_expiration_date', 'LAST_MED_ADMINISTERED_EXPIRATION_DATE', 'lastMedAdministeredExpirationDate')),
      lastChartalertNote: this.getField(row, 'last_chartalert_note', 'LAST_CHARTALERT_NOTE', 'lastChartalertNote') || null,
      lastChartalertCreatedDateTime: safeDate(this.getField(row, 'last_chartalert_created_datetime', 'LAST_CHARTALERT_CREATED_DATETIME', 'lastChartalertCreatedDateTime')),
    };
  }

  // Fetch all patients for Care Manager dashboard
  // Returns patients and skipped count for observability
  async fetchPatients(): Promise<{ patients: any[]; skippedCount: number }> {
    try {
      const rows = await this.executeQuery(SQL_PATIENTS);
      console.log(`Fetched ${rows.length} raw patient records from Snowflake for Care Manager`);
      
      const mapped = rows
        .map(row => this.mapSnowflakePatientRow(row))
        .filter((patient): patient is any => patient !== null);
      
      const skippedCount = rows.length - mapped.length;
      if (skippedCount > 0) {
        console.warn(`Skipped ${skippedCount} patients with missing required fields (id, lastName, or firstName)`);
      }
      
      console.log(`Validated ${mapped.length} patients for sync (${skippedCount} skipped)`);
      
      return {
        patients: mapped,
        skippedCount
      };
    } catch (error) {
      console.error('Error fetching patients for Care Manager:', error);
      throw error;
    }
  }

  // Transform Snowflake data to our local Order schema
  transformToLocalOrder(snowflakeRow: any, status: string = ORDER_STATUS.PENDING): any {
    // Support both legacy and new field names from new query
    const patientId = snowflakeRow.ID || snowflakeRow.PATIENT_ID || snowflakeRow.PATIENTID || snowflakeRow.patient_id || snowflakeRow.id || 'unknown';
    const createdDate = snowflakeRow.MED_CREATEDDATETIME || snowflakeRow.CREATED_DATETIME || snowflakeRow.CREATEDDATETIME || snowflakeRow.created_datetime || snowflakeRow.med_createddatetime;
    const medicationName = snowflakeRow.MEDICATIONNAME || snowflakeRow.MEDICATION_NAME || snowflakeRow.medication_name || snowflakeRow.medicationname || 'unknown';
    const prescriber = snowflakeRow.PRESCRIBER || snowflakeRow.prescriber || 'External Provider';
    const createdBy = snowflakeRow.MED_CREATEDBY || snowflakeRow.CREATED_BY || snowflakeRow.CREATEDBY || snowflakeRow.created_by || snowflakeRow.med_createdby || '';
    const expirationDate = snowflakeRow.ADMINISTEREDEXPIRATIONDATE || 
                          snowflakeRow.ADMINISTERED_EXPIRATION_DATE || 
                          snowflakeRow.administered_expiration_date ||
                          snowflakeRow.administeredexpirationdate;
    const refillCount = snowflakeRow.NUMBEROFREFILLSPRESCRIBED || 
                       snowflakeRow.numberofrefillsprescribed || 
                       1;
    
    // New fields from updated query
    const lastName = snowflakeRow.LASTNAME || snowflakeRow.lastname || '';
    const firstName = snowflakeRow.FIRSTNAME || snowflakeRow.firstname || '';
    const dob = snowflakeRow.DOB || snowflakeRow.dob;
    const sex = snowflakeRow.SEX || snowflakeRow.sex || '';
    const address = snowflakeRow.ADDRESS || snowflakeRow.address || '';
    const insurancePrimary = snowflakeRow.INSURANCE_PRIMARY || snowflakeRow.insurance_primary || 'BLISS CARES PROGRAM';
    const insuranceSecondary = snowflakeRow.INSURANCE_SECONDARY || snowflakeRow.insurance_secondary || '';
    const lastVisitDate = snowflakeRow.LAST_VISIT_DATE || snowflakeRow.last_visit_date;
    const lastVisitBilledName = snowflakeRow.LAST_VISIT_BILLEDNAME || snowflakeRow.last_visit_billedname || '';
    const lastAppointmentId = snowflakeRow.LAST_APPOINTMENTID || snowflakeRow.last_appointmentid || '';
    
    // Create more unique deterministic ID by combining multiple fields
    const timestamp = createdDate ? new Date(createdDate).getTime() : 0;
    
    // If we have missing critical data, create a hash-based ID for uniqueness
    if (!patientId || patientId === 'unknown' || !createdDate) {
      // Use all available fields to create a unique hash-based ID
      const hashSource = `${patientId}|${medicationName}|${createdDate}|${prescriber}|${createdBy}|${expirationDate}|${JSON.stringify(snowflakeRow)}`;
      
      // Simple hash function for unique ID (not cryptographic, just for uniqueness)
      let hash = 0;
      for (let i = 0; i < hashSource.length; i++) {
        const char = hashSource.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash; // Convert to 32-bit integer
      }
      const uniqueId = `sf-hash-${Math.abs(hash)}-${timestamp}`;
      
      console.warn(`Generated hash-based ID for incomplete data: ${uniqueId}`, {
        hasPatientId: !!patientId && patientId !== 'unknown',
        hasMedicationName: !!medicationName && medicationName !== 'unknown', 
        hasCreatedDate: !!createdDate,
        hasPrescriber: !!prescriber,
        hasCreatedBy: !!createdBy
      });
      
      return {
        id: uniqueId,
        patientId: String(patientId),
        lastName: lastName,
        firstName: firstName,
        dob: dob ? new Date(dob) : null,
        sex: sex,
        address: address,
        vaccineName: medicationName,
        ndc: null,
        quantity: 1,
        refills: Math.max(1, parseInt(refillCount) || 1),
        status: status,
        prescriber: prescriber,
        medCreatedBy: createdBy,
        orderDate: createdDate ? new Date(createdDate) : new Date(0),
        dueDate: expirationDate ? new Date(expirationDate) : null,
        notes: `External order from Snowflake - Medication: ${medicationName}`,
        insurancePrimary: insurancePrimary,
        insuranceSecondary: insuranceSecondary,
        lastVisitDate: lastVisitDate ? new Date(lastVisitDate) : null,
        lastVisitBilledName: lastVisitBilledName,
        lastAppointmentId: lastAppointmentId,
        isExternal: true
      };
    }
    
    // Create stable deterministic ID using only core immutable fields
    // This prevents duplicates when secondary data (insurance, appointments) changes
    const safePatientId = String(patientId).replace(/[^a-zA-Z0-9]/g, '_');
    const safeMedicationId = String(medicationName).substring(0, 30).replace(/[^a-zA-Z0-9]/g, '_');
    const safeCreatedBy = String(createdBy).replace(/[^a-zA-Z0-9]/g, '_');
    const safePrescriber = String(prescriber).substring(0, 15).replace(/[^a-zA-Z0-9]/g, '_');
    
    // Create hash ONLY from core immutable fields to ensure stable ID across syncs
    // Do NOT include insurance, appointments, or other changeable data
    const coreFields = `${patientId}|${medicationName}|${createdDate}|${createdBy}|${prescriber}`;
    let stableHash = 0;
    for (let i = 0; i < coreFields.length; i++) {
      const char = coreFields.charCodeAt(i);
      stableHash = ((stableHash << 5) - stableHash) + char;
      stableHash = stableHash & stableHash; // Convert to 32-bit integer
    }
    
    const deterministicId = `sf-${safePatientId}-${safeMedicationId}-${safeCreatedBy}-${Math.abs(stableHash)}-${timestamp}`;
    
    return {
      id: deterministicId,
      patientId: String(patientId),
      lastName: lastName,
      firstName: firstName,
      dob: dob ? new Date(dob) : null,
      sex: sex,
      address: address,
      vaccineName: medicationName,
      ndc: null,
      quantity: 1,
      refills: Math.max(1, parseInt(refillCount) || 1),
      status: status,
      prescriber: prescriber,
      medCreatedBy: createdBy,
      orderDate: createdDate ? new Date(createdDate) : new Date(0),
      dueDate: expirationDate ? new Date(expirationDate) : null,
      notes: `External order from Snowflake - Medication: ${medicationName}`,
      insurancePrimary: insurancePrimary,
      insuranceSecondary: insuranceSecondary,
      lastVisitDate: lastVisitDate ? new Date(lastVisitDate) : null,
      lastVisitBilledName: lastVisitBilledName,
      lastAppointmentId: lastAppointmentId,
      isExternal: true
    };
  }

  // Extract NDC code from medication name (simple pattern matching)
  private extractNDC(medicationName: string): string {
    // Try to extract NDC pattern from medication name
    const ndcPattern = /\d{5}-\d{3,4}-\d{2}/;
    const match = medicationName?.match(ndcPattern);
    
    if (match) {
      return match[0];
    }

    // Generate placeholder NDC for known medications
    const medicationMap: { [key: string]: string } = {
      'Apretude': '49281-0401-88',
      'Cabenuva': '49281-0402-88', 
      'Yeztugo': '49281-0403-88',
      'Sunlenca': '49281-0404-88'
    };

    for (const [med, ndc] of Object.entries(medicationMap)) {
      if (medicationName?.toLowerCase().includes(med.toLowerCase())) {
        return ndc;
      }
    }

    // Fallback NDC
    return '00000-000-00';
  }

  // Get patient medication history from last 3 months
  async getPatientMedicationHistory(patientId: string): Promise<Array<{
    patientId: string;
    createdBy: string;
    prescriber: string;
    medicationName: string;
    administeredExpirationDate: Date | null;
    createdDateTime: Date;
  }> | null> {
    try {
      console.log(`Fetching medication history for patient: ${patientId}`);
      const connection = await this.getConnection();
      
      return new Promise((resolve, reject) => {
        connection.execute({
          sqlText: SQL_PATIENT_MEDICATION_HISTORY,
          binds: [patientId],
          complete: (err, stmt, rows) => {
            if (err) {
              console.error('Error fetching patient medication history:', err);
              reject(err);
              return;
            }

            if (!rows || rows.length === 0) {
              console.log(`No medication history found for patient: ${patientId}`);
              resolve(null);
              return;
            }

            console.log(`Found ${rows.length} medication records for patient: ${patientId}`);
            
            const medicationHistory = rows.map((row: any) => ({
              patientId: String(row.PATIENT_ID),
              createdBy: String(row.CREATED_BY),
              prescriber: String(row.PRESCRIBER),
              medicationName: String(row.MEDICATION_NAME),
              administeredExpirationDate: row.ADMINISTERED_EXPIRATION_DATE ? new Date(row.ADMINISTERED_EXPIRATION_DATE) : null,
              createdDateTime: new Date(row.CREATED_DATETIME)
            }));

            resolve(medicationHistory);
          }
        });
      });
    } catch (error) {
      console.error('Error in getPatientMedicationHistory:', error);
      return null;
    }
  }

  // Sync all external orders
  async syncExternalOrders(): Promise<{ pending: any[], inProcess: any[] }> {
    try {
      const [pendingRows, inProcessRows] = await Promise.all([
        this.fetchPendingOrders(),
        this.fetchInProcessOrders()
      ]);

      const pendingOrders = pendingRows.map(row => this.transformToLocalOrder(row, ORDER_STATUS.PENDING));
      const inProcessOrders = inProcessRows.map(row => this.transformToLocalOrder(row, ORDER_STATUS.IN_PROCESS));

      // Deduplicate orders by ID to prevent React key warnings
      const allOrders = [...pendingOrders, ...inProcessOrders];
      const deduplicatedMap = new Map();
      allOrders.forEach(order => {
        if (!deduplicatedMap.has(order.id)) {
          deduplicatedMap.set(order.id, order);
        }
      });

      // Split back into pending and in-process after deduplication
      const deduplicatedOrders = Array.from(deduplicatedMap.values());
      const finalPending = deduplicatedOrders.filter(order => order.status === ORDER_STATUS.PENDING);
      const finalInProcess = deduplicatedOrders.filter(order => order.status === ORDER_STATUS.IN_PROCESS);

      return {
        pending: finalPending,
        inProcess: finalInProcess
      };
    } catch (error) {
      console.error('Error syncing external orders:', error);
      throw error;
    }
  }

  // Get last administered medication dates for patients
  async getLastAdministeredOrders(): Promise<Map<string, Array<{
    patientId: string;
    medicationGroup: string;
    orderMedicationName: string;
    medCreatedDateTime: Date;
    medCreatedBy: string;
    orderPrescriber: string;
    adminCreatedDateTime: Date;
    daysToAdmin: number;
  }>>> {
    try {
      console.log('Fetching last administered medication dates from Snowflake (BLISS CARES PROGRAM only)');
      const connection = await this.getConnection();

      return new Promise((resolve, reject) => {
        connection.execute({
          sqlText: SQL_LAST_ADMINISTERED,
          complete: (err, stmt, rows) => {
            if (err) {
              console.error('Error fetching last administered dates:', err);
              reject(err);
              return;
            }

            if (!rows || rows.length === 0) {
              console.log('No last administered records found');
              resolve(new Map());
              return;
            }

            console.log(`Found ${rows.length} last administered records (BLISS CARES PROGRAM)`);

            // Group by patient ID with date validation
            const administeredMap = new Map<string, Array<any>>();

            rows.forEach((row: any) => {
              const patientId = String(row.PATIENT_ID);
              
              // Validate dates before creating Date objects
              const medCreatedDate = row.MED_CREATEDDATETIME ? new Date(row.MED_CREATEDDATETIME) : null;
              const adminCreatedDate = row.ADMIN_CREATEDDATETIME ? new Date(row.ADMIN_CREATEDDATETIME) : null;
              
              // Skip records with invalid dates
              if (!medCreatedDate || isNaN(medCreatedDate.getTime()) || 
                  !adminCreatedDate || isNaN(adminCreatedDate.getTime())) {
                console.warn(`Skipping record for patient ${patientId}: invalid dates`);
                return;
              }

              const record = {
                patientId,
                medicationGroup: String(row.MEDICATION_GROUP || ''),
                orderMedicationName: String(row.ORDER_MEDICATION_NAME || ''),
                medCreatedDateTime: medCreatedDate,
                medCreatedBy: String(row.MED_CREATEDBY || ''),
                orderPrescriber: String(row.ORDER_PRESCRIBER || ''),
                adminCreatedDateTime: adminCreatedDate,
                daysToAdmin: Number(row.DAYS_TO_ADMIN || 0)
              };

              if (!administeredMap.has(patientId)) {
                administeredMap.set(patientId, []);
              }
              administeredMap.get(patientId)!.push(record);
            });

            resolve(administeredMap);
          }
        });
      });
    } catch (error) {
      console.error('Error in getLastAdministeredOrders:', error);
      throw error; // Propagate error instead of silently returning empty Map
    }
  }

  // Helper function to normalize date strings for JavaScript parsing
  private normalizeDateString(dateValue: any): string {
    if (!dateValue) return '';
    
    // If it's a Date object, convert to ISO string first
    if (dateValue instanceof Date) {
      // Create local date components to avoid timezone issues
      const year = dateValue.getFullYear();
      const month = String(dateValue.getMonth() + 1).padStart(2, '0');
      const day = String(dateValue.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}T12:00:00`;
    }
    
    const dateStr = String(dateValue);
    
    // If it's already ISO format with time, return as-is
    if (dateStr.includes('T')) return dateStr;
    
    // If it's a date-only string (YYYY-MM-DD), add noon time to prevent timezone offset
    if (dateStr.match(/^\d{4}-\d{2}-\d{2}$/)) {
      return dateStr + 'T12:00:00';
    }
    
    // If it's a JavaScript date string format (e.g., "Fri Oct 31 2025"), parse and convert
    if (dateStr.match(/^[A-Z][a-z]{2}\s[A-Z][a-z]{2}\s\d{1,2}\s\d{4}/)) {
      const parsedDate = new Date(dateStr);
      if (!isNaN(parsedDate.getTime())) {
        const year = parsedDate.getFullYear();
        const month = String(parsedDate.getMonth() + 1).padStart(2, '0');
        const day = String(parsedDate.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}T12:00:00`;
      }
    }
    
    return dateStr;
  }

  // Fetch billing cash-pay patient data
  async fetchBillingCashPayData(): Promise<Array<{
    appointmentDate: string;
    patientId: string;
    firstName: string;
    lastName: string;
    appointmentType: string | null;
    provider: string | null;
    insurance: string | null;
    copay: number | null;
    deductible: number | null;
    coinsurance: number | null;
    notes: string | null;
    claimNumber: string | null;
    eobReceived: string | null;
    amount: number | null;
    transactionType: string | null;
    typeDuplicated: string | null;
    amountDuplicated: number | null;
    paymentTotal: number | null;
    paymentCount: number | null;
    hasTransaction: boolean;
  }>> {
    try {
      console.log('Fetching billing cash-pay patient data from Snowflake');
      const rows = await this.executeQuery(SQL_BILLING_CASH_PAY);
      console.log(`Fetched ${rows.length} billing records from Snowflake`);
      
      // Debug logging for specific patients
      const debugPatients = ['10524', '3794', '10288'];
      const debugRecords = rows.filter((row: any) => 
        debugPatients.includes(String(row.PATIENT_ID))
      );
      if (debugRecords.length > 0) {
        console.log(`[DEBUG] Found ${debugRecords.length} records for debug patients:`, 
          JSON.stringify(debugRecords, null, 2)
        );
      } else {
        console.log(`[DEBUG] No records found from Snowflake for patients: ${debugPatients.join(', ')}`);
        console.log(`[DEBUG] Sample of first 5 patient IDs from Snowflake:`, 
          rows.slice(0, 5).map((r: any) => `${r.PATIENT_ID} (${r.DATE})`)
        );
      }
      
      // Count records without transactions for logging
      const noTransactionCount = rows.filter((row: any) => row.HAS_TRANSACTION === false).length;
      if (noTransactionCount > 0) {
        console.log(`[BILLING SYNC] Found ${noTransactionCount} claims without TRANSFEROUT transactions`);
      }
      
      return rows.map((row: any) => ({
        appointmentDate: this.normalizeDateString(row.DATE),
        patientId: String(row.PATIENT_ID || ''),
        firstName: String(row.FIRST_NAME || ''),
        lastName: String(row.LAST_NAME || ''),
        appointmentType: row.APPT_TYPE ? String(row.APPT_TYPE) : null,
        provider: row.PROVIDER ? String(row.PROVIDER) : null,
        insurance: row.INSURANCE ? String(row.INSURANCE) : null,
        copay: row.COPAY ? Number(row.COPAY) : null,
        deductible: row.DEDUCTIBLE ? Number(row.DEDUCTIBLE) : null,
        coinsurance: row.COINSURANCE ? Number(row.COINSURANCE) : null,
        notes: row.NOTES ? String(row.NOTES) : null,
        claimNumber: row.CLAIM_NUMBER ? String(row.CLAIM_NUMBER) : null,
        eobReceived: row.EOB_RECEIVED ? this.normalizeDateString(row.EOB_RECEIVED) : null,
        amount: row.AMOUNT ? Number(row.AMOUNT) : null,
        transactionType: row.TRANSACTION_TYPE ? String(row.TRANSACTION_TYPE) : null,
        typeDuplicated: row.TYPE_DUPLICATED ? String(row.TYPE_DUPLICATED) : null,
        amountDuplicated: row.AMOUNT_DUPLICATED ? Number(row.AMOUNT_DUPLICATED) : null,
        paymentTotal: row.PAYMENT_TOTAL ? Number(row.PAYMENT_TOTAL) : null,
        paymentCount: row.PAYMENT_COUNT ? Number(row.PAYMENT_COUNT) : null,
        hasTransaction: row.HAS_TRANSACTION === true,
      }));
    } catch (error) {
      console.error('Error fetching billing cash-pay data:', error);
      throw error;
    }
  }

  async getFrontDeskTasks(): Promise<any[]> {
    const SQL_FRONT_DESK_TASKS = `
WITH appt AS (
  SELECT
    *
  FROM (
    SELECT
      a.APPOINTMENTID,
      a.PATIENTID,
      a.APPOINTMENTTYPEID,
      a.SCHEDULINGPROVIDER,
      a.SCHEDULINGPROVIDERID,
      a.APPOINTMENTDATE,
      a.APPOINTMENTSTARTTIME,
      a.STARTCHECKINDATETIME,
      a.APPOINTMENTCHECKINDATETIME,
      ROW_NUMBER() OVER (
        PARTITION BY a.PATIENTID, DATE(a.APPOINTMENTDATE)
        ORDER BY a.APPOINTMENTSTARTTIME
      ) AS rn
    FROM APPOINTMENT a
    WHERE a.SCHEDULINGPROVIDER IN (
        'efoster24','wnunez1','~LAB','Luz_Acosta','ORTIZ_R','~NURSE_VISITS','Jean_Torres_Davila','mrestrepo10','SEAN_MARCHE'
      )
      -- Últimos 30 días + próximos 7 días
      AND a.APPOINTMENTDATE >= DATEADD(day, -30, CURRENT_DATE)
      AND a.APPOINTMENTDATE < DATEADD(day, 7, CURRENT_DATE)
      AND a.PATIENTID IS NOT NULL
  )
  WHERE rn = 1
),

ins_ranked AS (
  SELECT
    pi.patientid,
    pi.insurancepackageid,
    pi.issuedate,
    pi.expirationdate,
    ROW_NUMBER() OVER (
      PARTITION BY pi.patientid
      ORDER BY COALESCE(pi.eligibilityservicedate, TO_DATE('1900-01-01')) DESC,
               pi.insurancepackageid
    ) AS rn
  FROM PATIENTINSURANCE pi
  WHERE pi.cancellationdate IS NULL
    AND pi.insurancepackageid <> '-100'
),

ins_named AS (
  SELECT
    ir.patientid,
    ir.rn,
    ip.NAME AS insurance_name,
    ir.issuedate,
    ir.expirationdate
  FROM ins_ranked ir
  LEFT JOIN INSURANCEPACKAGE ip
    ON ip.insurancepackageid = ir.insurancepackageid
),

patient_chartalert AS (
  SELECT
    patientid,
    note,
    createddatetime
  FROM (
    SELECT
      p.patientid,
      ca.note,
      ca.createddatetime,
      ROW_NUMBER() OVER (
        PARTITION BY p.patientid
        ORDER BY ca.createddatetime DESC
      ) AS rn
    FROM PATIENT p
    JOIN CLINICALENCOUNTER ce
      ON ce.patientid = p.patientid
    JOIN CHARTALERT ca
      ON ca.chartid = ce.chartid
  )
  WHERE rn = 1
),

claims_by_appt AS (
  SELECT
    c.patientid,
    c.claimservicedate,
    c.claimid
  FROM claim c
  WHERE c.claimservicedate >= DATE_FROM_PARTS(YEAR(CURRENT_DATE), 8, 1)
    AND c.claimservicedate <  DATE_FROM_PARTS(YEAR(CURRENT_DATE) + 1, 12, 1)
  GROUP BY
    c.patientid,
    c.claimservicedate,
    c.claimid
),

transfers_by_appt AS (
  SELECT
    c.patientid,
    c.claimservicedate,
    MIN(c.claimid) AS claimid_representative,
    MAX(CASE WHEN t.amount >= 0 THEN t.amount END) AS amount_positive,
    MIN(CASE WHEN t.amount <  0 THEN t.amount END) AS amount_negative,
    MAX(CASE WHEN t.amount >= 0 THEN t.transactiontype   END) AS type_positive,
    MAX(CASE WHEN t.amount >= 0 THEN t.transactionreason END) AS reason_positive,
    MAX(CASE WHEN t.amount <  0 THEN t.transactiontype   END) AS type_negative,
    MAX(CASE WHEN t.amount <  0 THEN t.transactionreason END) AS reason_negative
  FROM claim c
  JOIN transaction t
    ON t.claimid = c.claimid
  WHERE
    (
      t.transactiontype = 'PAYMENT'
      AND t.transactionmethod ILIKE '%MC/VISA%'
    )
    OR t.transactiontype = 'TRANSFEROUT'
  GROUP BY
    c.patientid,
    c.claimservicedate
)

SELECT
  ap.APPOINTMENTDATE                      AS "DATE",
  ap.APPOINTMENTCHECKINDATETIME           AS "CHECK_IN_DATETIME",
  ap.PATIENTID                            AS "PATIENT_ID",
  p.FIRSTNAME                             AS "FIRST_NAME",
  p.LASTNAME                              AS "LAST_NAME",
  atp.APPOINTMENTTYPENAME                 AS "APPT_TYPE",
  COALESCE(pr.schedulingname, ap.SCHEDULINGPROVIDER) AS "PROVIDER",
  in1.insurance_name                      AS "INSURANCE",
  p.patientsigeffectivedate               AS "SIG_EFFECTIVE_DATE",
  p.patientsigexpirationdate              AS "SIG_EXPIRATION_DATE",
  NULL                                    AS "COPAY",
  NULL                                    AS "DEDUCTIBLE",
  NULL                                    AS "COINSURANCE",
  NULL                                    AS "ALLOWANCE",
  NULL                                    AS "BALANCE",
  NULL                                    AS "INITIALS",
  pca.note                                AS "NOTES",
  NULL                                    AS "STATUS",
  COALESCE(ta.claimid_representative, ca.CLAIMID) AS "CLAIM_NUMBER",
  NULL                                    AS "STATUS_CLAIM",
  CASE
    WHEN ta.amount_positive IS NOT NULL THEN ta.amount_positive
    ELSE ta.amount_negative
  END                                     AS "AMOUNT",
  COALESCE(ta.type_positive, ta.type_negative)       AS "TRANSACTION_TYPE",
  COALESCE(ta.reason_positive, ta.reason_negative)   AS "TYPE_DUPLICATED",
  CASE
    WHEN ta.amount_positive IS NOT NULL
     AND ta.amount_negative IS NOT NULL
    THEN ta.amount_negative
    ELSE NULL
  END                                     AS "AMOUNT_DUPLICATED"
FROM appt ap
LEFT JOIN APPOINTMENTTYPE atp
  ON atp.APPOINTMENTTYPEID = ap.APPOINTMENTTYPEID
LEFT JOIN provider pr
  ON pr.providerid = ap.SCHEDULINGPROVIDERID
LEFT JOIN ins_named in1
  ON in1.patientid = ap.PATIENTID
 AND in1.rn = 1
LEFT JOIN patient_chartalert pca
  ON pca.patientid = ap.PATIENTID
LEFT JOIN PATIENT p
  ON p.patientid = ap.PATIENTID
LEFT JOIN claims_by_appt ca
  ON ca.PATIENTID        = ap.PATIENTID
 AND ca.CLAIMSERVICEDATE = DATE(ap.APPOINTMENTDATE)
LEFT JOIN transfers_by_appt ta
  ON ta.patientid        = ap.PATIENTID
 AND ta.claimservicedate = DATE(ap.APPOINTMENTDATE)
WHERE
  (
    COALESCE(ta.reason_positive, ta.reason_negative, '') NOT ILIKE '%ACH%'
    OR ta.claimid_representative IS NULL
  )
ORDER BY
  ap.APPOINTMENTDATE,
  COALESCE(pr.schedulingname, ap.SCHEDULINGPROVIDER),
  ap.PATIENTID`;

    try {
      console.log('Fetching Front Desk tasks from Snowflake');
      const rows = await this.executeQuery(SQL_FRONT_DESK_TASKS);
      console.log(`Fetched ${rows.length} front desk tasks from Snowflake`);
      
      const tasks = rows.map((row: any) => ({
        appointmentDate: this.normalizeDateString(row.DATE),
        appointmentCheckInDateTime: row.CHECK_IN_DATETIME ? this.normalizeDateString(row.CHECK_IN_DATETIME) : null,
        patientId: String(row.PATIENT_ID || ''),
        firstName: String(row.FIRST_NAME || ''),
        lastName: String(row.LAST_NAME || ''),
        appointmentType: row.APPT_TYPE ? String(row.APPT_TYPE) : null,
        provider: row.PROVIDER ? String(row.PROVIDER) : null,
        insurance: row.INSURANCE ? String(row.INSURANCE) : null,
        sigEffectiveDate: row.SIG_EFFECTIVE_DATE ? this.normalizeDateString(row.SIG_EFFECTIVE_DATE) : null,
        sigExpirationDate: row.SIG_EXPIRATION_DATE ? this.normalizeDateString(row.SIG_EXPIRATION_DATE) : null,
        copay: row.COPAY ? Number(row.COPAY) : null,
        deductible: row.DEDUCTIBLE ? Number(row.DEDUCTIBLE) : null,
        coinsurance: row.COINSURANCE ? Number(row.COINSURANCE) : null,
        allowance: row.ALLOWANCE ? Number(row.ALLOWANCE) : null,
        balance: row.BALANCE ? Number(row.BALANCE) : null,
        initials: row.INITIALS ? String(row.INITIALS) : null,
        notes: row.NOTES ? String(row.NOTES) : null,
        status: row.STATUS ? String(row.STATUS) : null,
        claimNumber: row.CLAIM_NUMBER ? String(row.CLAIM_NUMBER) : null,
        statusClaim: row.STATUS_CLAIM ? String(row.STATUS_CLAIM) : null,
        amount: row.AMOUNT ? Number(row.AMOUNT) : null,
        transactionType: row.TRANSACTION_TYPE ? String(row.TRANSACTION_TYPE) : null,
        typeDuplicated: row.TYPE_DUPLICATED ? String(row.TYPE_DUPLICATED) : null,
        amountDuplicated: row.AMOUNT_DUPLICATED ? Number(row.AMOUNT_DUPLICATED) : null,
      }));

      // Enrich with local database information (insuranceVerified, orderId)
      const { db } = await import('./db');
      const { orders } = await import('@shared/schema');
      const { eq, and, sql, isNotNull } = await import('drizzle-orm');

      const enrichedTasks = await Promise.all(tasks.map(async (task: any) => {
        // Try to find a matching order by patientId and appointmentDate
        // Safely extract date part and create proper comparison
        const taskDatePart = task.appointmentDate.split('T')[0]; // YYYY-MM-DD
        
        const matchingOrders = await db
          .select({
            id: orders.id,
            insuranceVerified: orders.insuranceVerified,
            taskCompleted: orders.taskCompleted,
          })
          .from(orders)
          .where(
            and(
              eq(orders.patientId, task.patientId),
              isNotNull(orders.appointmentDate),
              sql`DATE(${orders.appointmentDate}) = ${taskDatePart}::date`
            )
          )
          .limit(1);

        if (matchingOrders.length > 0) {
          return {
            ...task,
            orderId: matchingOrders[0].id,
            insuranceVerified: matchingOrders[0].insuranceVerified || false,
            taskCompleted: matchingOrders[0].taskCompleted || false,
          };
        } else {
          // No matching order - create a temporary ID
          return {
            ...task,
            orderId: `temp-${task.patientId}-${task.appointmentDate.replace(/[^0-9]/g, '')}`,
            insuranceVerified: false,
            taskCompleted: false,
          };
        }
      }));

      // Filter out completed tasks
      const activeTasks = enrichedTasks.filter((task: any) => !task.taskCompleted);

      return activeTasks;
    } catch (error) {
      console.error('Error fetching front desk tasks:', error);
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    if (this.connection) {
      return new Promise((resolve) => {
        this.connection!.destroy((err) => {
          if (err) {
            console.error('Error disconnecting from Snowflake:', err);
          } else {
            console.log('Disconnected from Snowflake');
          }
          this.connection = null;
          resolve();
        });
      });
    }
  }

  // Debug method to test specific parts of billing query for a patient
  // This executes the EXACT same query as SQL_BILLING_CASH_PAY but filtered by patient
  async debugBillingQueryParts(patientId: string): Promise<any> {
    const query = `
WITH appt AS (
  SELECT
    *
  FROM (
    SELECT
      a.APPOINTMENTID,
      a.PATIENTID,
      a.APPOINTMENTTYPEID,
      a.SCHEDULINGPROVIDER,
      a.SCHEDULINGPROVIDERID,
      a.APPOINTMENTDATE,
      a.APPOINTMENTSTARTTIME,
      a.STARTCHECKINDATETIME,
      ROW_NUMBER() OVER (
        PARTITION BY a.PATIENTID, DATE(a.APPOINTMENTDATE)
        ORDER BY a.APPOINTMENTSTARTTIME
      ) AS rn
    FROM APPOINTMENT a
    WHERE a.SCHEDULINGPROVIDER IN (
        'efoster24','wnunez1','~LAB','Luz_Acosta','ORTIZ_R','~NURSE_VISITS','Jean_Torres_Davila','mrestrepo10','SEAN_MARCHE'
      )
      AND a.APPOINTMENTDATE >= DATE_FROM_PARTS(YEAR(CURRENT_DATE), 8, 1)
      AND a.APPOINTMENTDATE <  DATE_FROM_PARTS(YEAR(CURRENT_DATE) + 1, 12, 1)
      AND a.PATIENTID IS NOT NULL
  )
  WHERE rn = 1
),

ins_ranked AS (
  SELECT
    pi.patientid,
    pi.insurancepackageid,
    pi.issuedate,
    pi.expirationdate,
    ROW_NUMBER() OVER (
      PARTITION BY pi.patientid
      ORDER BY COALESCE(pi.eligibilityservicedate, TO_DATE('1900-01-01')) DESC,
               pi.insurancepackageid
    ) AS rn
  FROM PATIENTINSURANCE pi
  WHERE pi.cancellationdate IS NULL
    AND pi.insurancepackageid <> '-100'
),

ins_named AS (
  SELECT
    ir.patientid,
    ir.rn,
    ip.NAME AS insurance_name,
    ir.issuedate,
    ir.expirationdate
  FROM ins_ranked ir
  LEFT JOIN INSURANCEPACKAGE ip
    ON ip.insurancepackageid = ir.insurancepackageid
),

patient_chartalert AS (
  SELECT
    patientid,
    note,
    createddatetime
  FROM (
    SELECT
      p.patientid,
      ca.note,
      ca.createddatetime,
      ROW_NUMBER() OVER (
        PARTITION BY p.patientid
        ORDER BY ca.createddatetime DESC
      ) AS rn
    FROM PATIENT p
    JOIN CLINICALENCOUNTER ce
      ON ce.patientid = p.patientid
    JOIN CHARTALERT ca
      ON ca.chartid = ce.chartid
  )
  WHERE rn = 1
),

-- All claims with TRANSFEROUT transactions (copay/deductible/coinsurance)
claims_with_transfers AS (
  SELECT
    c.patientid,
    c.claimservicedate,
    c.claimid AS claimid_representative,
    MAX(CASE WHEN t.amount >= 0 AND t.transactiontype = 'TRANSFEROUT' THEN t.amount END) AS amount_positive,
    MIN(CASE WHEN t.amount <  0 AND t.transactiontype = 'TRANSFEROUT' THEN t.amount END) AS amount_negative,
    MAX(CASE WHEN t.amount >= 0 AND t.transactiontype = 'TRANSFEROUT' THEN t.transactiontype   END) AS type_positive,
    MAX(CASE WHEN t.amount >= 0 AND t.transactiontype = 'TRANSFEROUT' THEN t.transactionreason END) AS reason_positive,
    MAX(CASE WHEN t.amount <  0 AND t.transactiontype = 'TRANSFEROUT' THEN t.transactiontype   END) AS type_negative,
    MAX(CASE WHEN t.amount <  0 AND t.transactiontype = 'TRANSFEROUT' THEN t.transactionreason END) AS reason_negative,
    SUM(CASE WHEN t.transactiontype = 'PAYMENT' AND t.transactionmethod ILIKE '%MC/VISA%' THEN t.amount ELSE 0 END) AS payment_total,
    COUNT(CASE WHEN t.transactiontype = 'PAYMENT' AND t.transactionmethod ILIKE '%MC/VISA%' THEN 1 END) AS payment_count,
    SUM(CASE 
      WHEN t.transactiontype = 'TRANSFEROUT' 
        AND (
          UPPER(TRIM(REPLACE(REPLACE(t.transactionreason, ' ', ''), '-', ''))) LIKE '%COPAY%'
          OR UPPER(TRIM(t.transactionreason)) = 'COPAY'
        )
      THEN ABS(t.amount) 
      ELSE 0 
    END) AS copay_total,
    SUM(CASE 
      WHEN t.transactiontype = 'TRANSFEROUT' 
        AND (
          UPPER(TRIM(REPLACE(REPLACE(t.transactionreason, ' ', ''), '-', ''))) LIKE '%DEDUCTIBLE%'
          OR UPPER(TRIM(t.transactionreason)) = 'DEDUCTIBLE'
        )
      THEN ABS(t.amount) 
      ELSE 0 
    END) AS deductible_total,
    SUM(CASE 
      WHEN t.transactiontype = 'TRANSFEROUT' 
        AND (
          UPPER(TRIM(REPLACE(REPLACE(t.transactionreason, ' ', ''), '-', ''))) LIKE '%COINSURANCE%'
          OR UPPER(TRIM(REPLACE(REPLACE(t.transactionreason, ' ', ''), '-', ''))) LIKE '%COINS%'
          OR UPPER(TRIM(t.transactionreason)) IN ('CO INSURANCE', 'CO-INSURANCE', 'COINSURANCE')
        )
      THEN ABS(t.amount) 
      ELSE 0 
    END) AS coinsurance_total
  FROM claim c
  JOIN transaction t
    ON t.claimid = c.claimid
  WHERE c.claimservicedate >= DATE_FROM_PARTS(YEAR(CURRENT_DATE), 8, 1)
    AND c.claimservicedate <  DATE_FROM_PARTS(YEAR(CURRENT_DATE) + 1, 12, 1)
    AND (
      (t.transactiontype = 'PAYMENT' AND t.transactionmethod ILIKE '%MC/VISA%')
      OR t.transactiontype = 'TRANSFEROUT'
    )
  GROUP BY
    c.patientid,
    c.claimservicedate,
    c.claimid
),

-- All claims in date range (to catch claims without TRANSFEROUT transactions)
all_claims AS (
  SELECT DISTINCT
    c.patientid,
    c.claimservicedate,
    c.claimid
  FROM claim c
  WHERE c.claimservicedate >= DATE_FROM_PARTS(YEAR(CURRENT_DATE), 8, 1)
    AND c.claimservicedate <  DATE_FROM_PARTS(YEAR(CURRENT_DATE) + 1, 12, 1)
),

-- Combined: appointments with their claims
appt_results AS (
  SELECT
    ap.APPOINTMENTDATE                      AS "DATE",
    ap.PATIENTID                            AS "PATIENT_ID",
    atp.APPOINTMENTTYPENAME                 AS "APPT_TYPE",
    COALESCE(pr.schedulingname,
             ap.SCHEDULINGPROVIDER)         AS "PROVIDER",
    in1.insurance_name                      AS "INSURANCE",
    cwt.copay_total                         AS "COPAY",
    cwt.deductible_total                    AS "DEDUCTIBLE",
    cwt.coinsurance_total                   AS "COINSURANCE",
    NULL                                    AS "ALLOWANCE",
    NULL                                    AS "BALANCE",
    NULL                                    AS "INITIALS",
    pca.note                                AS "NOTES",
    NULL                                    AS "STATUS",
    COALESCE(cwt.claimid_representative, ac.claimid) AS "CLAIM_NUMBER",
    NULL                                    AS "STATUS_CLAIM",
    NULL                                    AS "EOB_RECEIVED",
    CASE
      WHEN cwt.amount_positive IS NOT NULL THEN cwt.amount_positive
      ELSE cwt.amount_negative
    END                                     AS "AMOUNT",
    COALESCE(cwt.type_positive, cwt.type_negative)       AS "TRANSACTION_TYPE",
    COALESCE(cwt.reason_positive, cwt.reason_negative)   AS "TYPE_DUPLICATED",
    CASE
      WHEN cwt.amount_positive IS NOT NULL
       AND cwt.amount_negative IS NOT NULL
      THEN cwt.amount_negative
      ELSE NULL
    END                                     AS "AMOUNT_DUPLICATED",
    cwt.payment_total                       AS "PAYMENT_TOTAL",
    cwt.payment_count                       AS "PAYMENT_COUNT",
    p.FIRSTNAME                             AS "FIRST_NAME",
    p.LASTNAME                              AS "LAST_NAME",
    CASE WHEN cwt.claimid_representative IS NOT NULL THEN TRUE ELSE FALSE END AS "HAS_TRANSACTION"
  FROM appt ap
  LEFT JOIN PATIENT p
    ON p.PATIENTID = ap.PATIENTID
  LEFT JOIN APPOINTMENTTYPE atp
    ON atp.APPOINTMENTTYPEID = ap.APPOINTMENTTYPEID
  LEFT JOIN provider pr
    ON pr.providerid = ap.SCHEDULINGPROVIDERID
  LEFT JOIN ins_named in1
    ON in1.patientid = ap.PATIENTID
   AND in1.rn = 1
  LEFT JOIN patient_chartalert pca
    ON pca.patientid = ap.PATIENTID
  LEFT JOIN all_claims ac
    ON ac.PATIENTID        = ap.PATIENTID
   AND ac.CLAIMSERVICEDATE = DATE(ap.APPOINTMENTDATE)
  LEFT JOIN claims_with_transfers cwt
    ON cwt.patientid        = ap.PATIENTID
   AND cwt.claimservicedate = DATE(ap.APPOINTMENTDATE)
),

-- Claims that have NO matching appointment (orphan claims with TRANSFEROUT)
orphan_claims_with_transfers AS (
  SELECT
    cwt.claimservicedate                    AS "DATE",
    cwt.patientid                           AS "PATIENT_ID",
    NULL                                    AS "APPT_TYPE",
    NULL                                    AS "PROVIDER",
    in1.insurance_name                      AS "INSURANCE",
    cwt.copay_total                         AS "COPAY",
    cwt.deductible_total                    AS "DEDUCTIBLE",
    cwt.coinsurance_total                   AS "COINSURANCE",
    NULL                                    AS "ALLOWANCE",
    NULL                                    AS "BALANCE",
    NULL                                    AS "INITIALS",
    pca.note                                AS "NOTES",
    NULL                                    AS "STATUS",
    cwt.claimid_representative              AS "CLAIM_NUMBER",
    NULL                                    AS "STATUS_CLAIM",
    NULL                                    AS "EOB_RECEIVED",
    CASE
      WHEN cwt.amount_positive IS NOT NULL THEN cwt.amount_positive
      ELSE cwt.amount_negative
    END                                     AS "AMOUNT",
    COALESCE(cwt.type_positive, cwt.type_negative)       AS "TRANSACTION_TYPE",
    COALESCE(cwt.reason_positive, cwt.reason_negative)   AS "TYPE_DUPLICATED",
    CASE
      WHEN cwt.amount_positive IS NOT NULL
       AND cwt.amount_negative IS NOT NULL
      THEN cwt.amount_negative
      ELSE NULL
    END                                     AS "AMOUNT_DUPLICATED",
    cwt.payment_total                       AS "PAYMENT_TOTAL",
    cwt.payment_count                       AS "PAYMENT_COUNT",
    p.FIRSTNAME                             AS "FIRST_NAME",
    p.LASTNAME                              AS "LAST_NAME",
    TRUE                                    AS "HAS_TRANSACTION"
  FROM claims_with_transfers cwt
  LEFT JOIN PATIENT p
    ON p.PATIENTID = cwt.patientid
  LEFT JOIN ins_named in1
    ON in1.patientid = cwt.patientid
   AND in1.rn = 1
  LEFT JOIN patient_chartalert pca
    ON pca.patientid = cwt.patientid
  WHERE NOT EXISTS (
    SELECT 1 FROM appt ap 
    WHERE ap.PATIENTID = cwt.patientid 
      AND DATE(ap.APPOINTMENTDATE) = cwt.claimservicedate
  )
),

-- Claims that have NO matching appointment AND NO TRANSFEROUT transactions (just the claim exists)
orphan_claims_no_transfers AS (
  SELECT
    ac.claimservicedate                     AS "DATE",
    ac.patientid                            AS "PATIENT_ID",
    NULL                                    AS "APPT_TYPE",
    NULL                                    AS "PROVIDER",
    in1.insurance_name                      AS "INSURANCE",
    NULL                                    AS "COPAY",
    NULL                                    AS "DEDUCTIBLE",
    NULL                                    AS "COINSURANCE",
    NULL                                    AS "ALLOWANCE",
    NULL                                    AS "BALANCE",
    NULL                                    AS "INITIALS",
    pca.note                                AS "NOTES",
    NULL                                    AS "STATUS",
    ac.claimid                              AS "CLAIM_NUMBER",
    NULL                                    AS "STATUS_CLAIM",
    NULL                                    AS "EOB_RECEIVED",
    NULL                                    AS "AMOUNT",
    NULL                                    AS "TRANSACTION_TYPE",
    NULL                                    AS "TYPE_DUPLICATED",
    NULL                                    AS "AMOUNT_DUPLICATED",
    NULL                                    AS "PAYMENT_TOTAL",
    NULL                                    AS "PAYMENT_COUNT",
    p.FIRSTNAME                             AS "FIRST_NAME",
    p.LASTNAME                              AS "LAST_NAME",
    FALSE                                   AS "HAS_TRANSACTION"
  FROM all_claims ac
  LEFT JOIN PATIENT p
    ON p.PATIENTID = ac.patientid
  LEFT JOIN ins_named in1
    ON in1.patientid = ac.patientid
   AND in1.rn = 1
  LEFT JOIN patient_chartalert pca
    ON pca.patientid = ac.patientid
  WHERE NOT EXISTS (
    SELECT 1 FROM appt ap 
    WHERE ap.PATIENTID = ac.patientid 
      AND DATE(ap.APPOINTMENTDATE) = ac.claimservicedate
  )
  AND NOT EXISTS (
    SELECT 1 FROM claims_with_transfers cwt 
    WHERE cwt.patientid = ac.patientid 
      AND cwt.claimservicedate = ac.claimservicedate
  )
)

-- UNION: appointments + orphan claims with transfers + orphan claims without transfers
-- Include all records with financial data OR orphan claims without transactions (for notification)
, all_results AS (
  SELECT * FROM appt_results
  UNION ALL
  SELECT * FROM orphan_claims_with_transfers
  UNION ALL
  SELECT * FROM orphan_claims_no_transfers
)
SELECT * FROM all_results
WHERE ("PATIENT_ID" = '${patientId}' OR CAST("PATIENT_ID" AS VARCHAR) = '${patientId}')
  AND (
    COALESCE("COPAY", 0) + COALESCE("DEDUCTIBLE", 0) + COALESCE("COINSURANCE", 0) > 0
    OR COALESCE(ABS("AMOUNT"), 0) > 0
    OR "HAS_TRANSACTION" = FALSE
  )
ORDER BY "DATE" DESC, "PATIENT_ID"
    `;

    try {
      console.log(`[DEBUG] Testing billing query parts for patient ${patientId}`);
      const rows = await this.executeQuery(query);
      console.log(`[DEBUG] Found ${rows.length} records for patient ${patientId}`);
      return rows;
    } catch (error) {
      console.error(`[DEBUG] Error testing billing query parts for patient ${patientId}:`, error);
      throw error;
    }
  }

  // Debug method to check all claims for a specific patient in Snowflake
  async debugPatientClaims(patientId: string): Promise<any> {
    const query = `
    WITH patient_claims AS (
      SELECT 
        c.CLAIMID,
        c.PATIENTID,
        c.CLAIMSERVICEDATE
      FROM CLAIM c
      WHERE c.PATIENTID = '${patientId}'
        AND c.CLAIMSERVICEDATE >= DATE_FROM_PARTS(2025, 1, 1)
    ),
    patient_transfers AS (
      SELECT 
        t.CLAIMID,
        t.TRANSACTIONTYPE,
        t.AMOUNT,
        t.TRANSACTIONREASON
      FROM TRANSACTION t
      WHERE t.CLAIMID IN (SELECT CLAIMID FROM patient_claims)
        AND t.TRANSACTIONTYPE = 'TRANSFEROUT'
    ),
    patient_appointments AS (
      SELECT 
        a.APPOINTMENTID,
        a.PATIENTID,
        a.APPOINTMENTDATE,
        a.SCHEDULINGPROVIDER,
        CASE WHEN a.SCHEDULINGPROVIDER IN (
          'efoster24','wnunez1','~LAB','Luz_Acosta','ORTIZ_R','~NURSE_VISITS','Jean_Torres_Davila','mrestrepo10','SEAN_MARCHE'
        ) THEN 'YES' ELSE 'NO' END AS IN_PROVIDER_LIST
      FROM APPOINTMENT a
      WHERE a.PATIENTID = '${patientId}'
        AND a.APPOINTMENTDATE >= DATE_FROM_PARTS(2025, 1, 1)
    )
    SELECT 
      'claim' as SOURCE,
      pc.CLAIMID as ID,
      pc.CLAIMSERVICEDATE as SERVICE_DATE,
      pt.TRANSACTIONTYPE as INFO1,
      pt.AMOUNT as AMOUNT,
      pt.TRANSACTIONREASON as INFO2
    FROM patient_claims pc
    LEFT JOIN patient_transfers pt ON pc.CLAIMID = pt.CLAIMID
    UNION ALL
    SELECT 
      'appointment' as SOURCE,
      CAST(pa.APPOINTMENTID AS VARCHAR) as ID,
      pa.APPOINTMENTDATE as SERVICE_DATE,
      pa.SCHEDULINGPROVIDER as INFO1,
      NULL as AMOUNT,
      pa.IN_PROVIDER_LIST as INFO2
    FROM patient_appointments pa
    ORDER BY SERVICE_DATE DESC
    `;

    try {
      console.log(`[DEBUG] Querying Snowflake for patient ${patientId} claims and appointments`);
      const rows = await this.executeQuery(query);
      console.log(`[DEBUG] Found ${rows.length} records for patient ${patientId}`);
      return rows;
    } catch (error) {
      console.error(`[DEBUG] Error querying patient ${patientId}:`, error);
      throw error;
    }
  }

  // Fetch all claims for a patient in a specific month
  async fetchPatientMonthClaims(patientId: string, year: number, month: number): Promise<Array<{
    claimId: string;
    claimServiceDate: string;
    copay: number | null;
    deductible: number | null;
    coinsurance: number | null;
    amount: number | null;
    transactionType: string | null;
    transactionReason: string | null;
  }>> {
    // Sanitize inputs to prevent SQL injection
    const safePatientId = String(patientId).replace(/[^a-zA-Z0-9_-]/g, '');
    const safeYear = Math.abs(Math.floor(Number(year)));
    const safeMonth = Math.max(1, Math.min(12, Math.abs(Math.floor(Number(month)))));

    const query = `
    WITH patient_claims AS (
      SELECT 
        c.CLAIMID,
        c.PATIENTID,
        c.CLAIMSERVICEDATE
      FROM CLAIM c
      WHERE (c.PATIENTID = '${safePatientId}' OR CAST(c.PATIENTID AS VARCHAR) = '${safePatientId}')
        AND YEAR(c.CLAIMSERVICEDATE) = ${safeYear}
        AND MONTH(c.CLAIMSERVICEDATE) = ${safeMonth}
    ),
    claim_transfers AS (
      SELECT
        pc.CLAIMID,
        pc.CLAIMSERVICEDATE,
        MAX(CASE WHEN t.amount >= 0 AND t.transactiontype = 'TRANSFEROUT' THEN t.amount END) AS amount_positive,
        MIN(CASE WHEN t.amount < 0 AND t.transactiontype = 'TRANSFEROUT' THEN t.amount END) AS amount_negative,
        MAX(t.transactiontype) as transaction_type,
        MAX(t.transactionreason) as transaction_reason,
        SUM(CASE 
          WHEN t.transactiontype = 'TRANSFEROUT' 
            AND (
              UPPER(TRIM(REPLACE(REPLACE(t.transactionreason, ' ', ''), '-', ''))) LIKE '%COPAY%'
              OR UPPER(TRIM(t.transactionreason)) = 'COPAY'
            )
          THEN ABS(t.amount) 
          ELSE 0 
        END) AS copay_total,
        SUM(CASE 
          WHEN t.transactiontype = 'TRANSFEROUT' 
            AND (
              UPPER(TRIM(REPLACE(REPLACE(t.transactionreason, ' ', ''), '-', ''))) LIKE '%DEDUCTIBLE%'
              OR UPPER(TRIM(t.transactionreason)) = 'DEDUCTIBLE'
            )
          THEN ABS(t.amount) 
          ELSE 0 
        END) AS deductible_total,
        SUM(CASE 
          WHEN t.transactiontype = 'TRANSFEROUT' 
            AND (
              UPPER(TRIM(REPLACE(REPLACE(t.transactionreason, ' ', ''), '-', ''))) LIKE '%COINSURANCE%'
              OR UPPER(TRIM(REPLACE(REPLACE(t.transactionreason, ' ', ''), '-', ''))) LIKE '%COINS%'
              OR UPPER(TRIM(t.transactionreason)) IN ('CO INSURANCE', 'CO-INSURANCE', 'COINSURANCE')
            )
          THEN ABS(t.amount) 
          ELSE 0 
        END) AS coinsurance_total
      FROM patient_claims pc
      LEFT JOIN transaction t ON t.claimid = pc.CLAIMID
      WHERE t.transactiontype = 'TRANSFEROUT'
      GROUP BY pc.CLAIMID, pc.CLAIMSERVICEDATE
    )
    SELECT 
      pc.CLAIMID as "CLAIM_ID",
      pc.CLAIMSERVICEDATE as "CLAIM_SERVICE_DATE",
      ct.copay_total as "COPAY",
      ct.deductible_total as "DEDUCTIBLE",
      ct.coinsurance_total as "COINSURANCE",
      CASE
        WHEN ct.amount_positive IS NOT NULL THEN ct.amount_positive
        ELSE ct.amount_negative
      END as "AMOUNT",
      ct.transaction_type as "TRANSACTION_TYPE",
      ct.transaction_reason as "TRANSACTION_REASON"
    FROM patient_claims pc
    LEFT JOIN claim_transfers ct ON ct.CLAIMID = pc.CLAIMID
    ORDER BY pc.CLAIMSERVICEDATE DESC
    `;

    try {
      console.log(`[BILLING] Fetching claims for patient ${patientId} for ${year}-${month}`);
      const rows = await this.executeQuery(query);
      console.log(`[BILLING] Found ${rows.length} claims for patient ${patientId} in ${year}-${month}`);
      
      return rows.map((row: any) => ({
        claimId: String(row.CLAIM_ID || ''),
        claimServiceDate: this.normalizeDateString(row.CLAIM_SERVICE_DATE),
        copay: row.COPAY ? Number(row.COPAY) : null,
        deductible: row.DEDUCTIBLE ? Number(row.DEDUCTIBLE) : null,
        coinsurance: row.COINSURANCE ? Number(row.COINSURANCE) : null,
        amount: row.AMOUNT ? Number(row.AMOUNT) : null,
        transactionType: row.TRANSACTION_TYPE ? String(row.TRANSACTION_TYPE) : null,
        transactionReason: row.TRANSACTION_REASON ? String(row.TRANSACTION_REASON) : null,
      }));
    } catch (error) {
      console.error(`[BILLING] Error fetching claims for patient ${patientId}:`, error);
      throw error;
    }
  }
  // Fetch scheduled appointments from Snowflake for patients with orders
  // This returns appointments for the current week and next months
  async getScheduledAppointments(): Promise<Array<{
    patientId: string;
    appointmentDate: string;
    appointmentType: string | null;
    provider: string | null;
    checkInDateTime: string | null;
    appointmentStatus: string | null;
  }>> {
    const query = `
    WITH appt AS (
      SELECT *
      FROM (
        SELECT
          a.APPOINTMENTID,
          a.PATIENTID,
          a.APPOINTMENTTYPEID,
          a.SCHEDULINGPROVIDER,
          a.SCHEDULINGPROVIDERID,
          a.APPOINTMENTDATE,
          a.APPOINTMENTSTARTTIME,
          a.STARTCHECKINDATETIME,
          a.APPOINTMENTCHECKINDATETIME,
          a.APPOINTMENTSTATUS,
          ROW_NUMBER() OVER (
            PARTITION BY a.PATIENTID, DATE(a.APPOINTMENTDATE)
            ORDER BY a.APPOINTMENTSTARTTIME
          ) AS rn
        FROM APPOINTMENT a
        WHERE a.SCHEDULINGPROVIDER IN (
          'efoster24','wnunez1','~LAB','Luz_Acosta','ORTIZ_R',
          '~NURSE_VISITS','Jean_Torres_Davila','SEAN_MARCHE','mrestrepo10'
        )
        -- All appointments from start of current week through end of next month
        AND DATE(a.APPOINTMENTDATE) >= DATE_TRUNC('WEEK', CURRENT_DATE)
        AND DATE(a.APPOINTMENTDATE) <= LAST_DAY(DATEADD('MONTH', 1, CURRENT_DATE))
        AND a.PATIENTID IS NOT NULL
        AND a.APPOINTMENTCANCELLEDDATETIME IS NULL
      )
      WHERE rn = 1
    )
    SELECT
      ap.PATIENTID                                       AS "PATIENT_ID",
      ap.APPOINTMENTDATE                                 AS "APPOINTMENT_DATE",
      atp.APPOINTMENTTYPENAME                            AS "APPOINTMENT_TYPE",
      COALESCE(pr.schedulingname, ap.SCHEDULINGPROVIDER) AS "PROVIDER",
      ap.APPOINTMENTCHECKINDATETIME                      AS "CHECK_IN_DATETIME",
      ap.APPOINTMENTSTATUS                               AS "APPOINTMENT_STATUS"
    FROM appt ap
    LEFT JOIN APPOINTMENTTYPE atp
      ON atp.APPOINTMENTTYPEID = ap.APPOINTMENTTYPEID
    LEFT JOIN provider pr
      ON pr.providerid = ap.SCHEDULINGPROVIDERID
    ORDER BY
      ap.APPOINTMENTDATE ASC,
      ap.PATIENTID
    `;

    try {
      console.log('[APPOINTMENTS] Fetching scheduled appointments from Snowflake');
      const rows = await this.executeQuery(query);
      console.log(`[APPOINTMENTS] Found ${rows.length} scheduled appointments`);

      return rows.map((row: any) => ({
        patientId: String(row.PATIENT_ID || ''),
        appointmentDate: this.normalizeDateString(row.APPOINTMENT_DATE),
        appointmentType: row.APPOINTMENT_TYPE ? String(row.APPOINTMENT_TYPE) : null,
        provider: row.PROVIDER ? String(row.PROVIDER) : null,
        checkInDateTime: row.CHECK_IN_DATETIME ? this.normalizeDateString(row.CHECK_IN_DATETIME) : null,
        appointmentStatus: row.APPOINTMENT_STATUS ? String(row.APPOINTMENT_STATUS) : null,
      }));
    } catch (error) {
      console.error('[APPOINTMENTS] Error fetching scheduled appointments:', error);
      throw error;
    }
  }
}

export const snowflakeClient = new SnowflakeClient();