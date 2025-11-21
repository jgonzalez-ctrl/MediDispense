-- Billing Data Import
-- Generated from: attached_assets/listado august _1763755264506.csv
-- Total records: 276

BEGIN;

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-01'::timestamp,
    '7417',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $60 co-pay',
    'pending',
    'Reviewed 11-9 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-01'::timestamp,
    '7495',
    'FOLLOW UP',
    'WENDY',
    'UHC',
    NULL,
    NULL,
    NULL,
    150,
    -150,
    1,
    '2025-08',
    'RC',
    'EOB rcvd no pt responsibility/refunded $20 BC',
    'pending',
    'Reviewed 11-9 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-01'::timestamp,
    '5247',
    'FOLLOW UP',
    'WENDY',
    'UHC',
    115.38,
    NULL,
    NULL,
    150,
    -34.62,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $115.38',
    'pending',
    'Reviewed 11-9 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-01'::timestamp,
    '3655',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    72.74,
    NULL,
    NULL,
    150,
    -77.26,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $72.74 co-pay/refunded $27.26  & $11.52 BC',
    'pending',
    'Reviewed 11-9 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-01'::timestamp,
    '8369',
    'FOLLOW UP',
    'MERLYN',
    'UMR',
    NULL,
    NULL,
    NULL,
    150,
    -150,
    1,
    '2025-08',
    'RC',
    'EOB rcvd no pt responsibility/refunded $35 & $20 BC',
    'pending',
    'Reviewed 11-9 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-01'::timestamp,
    '4584',
    'FOLLOW UP',
    'MERLYN',
    'BCBS',
    70,
    NULL,
    NULL,
    150,
    -80,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $70 co-pay',
    'pending',
    'Reviewed 11-9 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-01'::timestamp,
    '10288',
    'FOLLOW UP',
    'MERLYN',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $60 co-pay',
    'pending',
    'Reviewed 11-9 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-01'::timestamp,
    '5247',
    'MENTAL HEALTH',
    'SEAN',
    'UHC',
    30,
    NULL,
    NULL,
    90,
    -60,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $30 co-pay',
    'pending',
    'Reviewed 11-9 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-01'::timestamp,
    '3027',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    45,
    NULL,
    NULL,
    150,
    -105,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $45 co-pay',
    'pending',
    'Reviewed 11-9 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-01'::timestamp,
    '10030',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    75,
    NULL,
    NULL,
    150,
    -75,
    1,
    '2025-08',
    'RC',
    NULL,
    'pending',
    'Reviewed 11-9 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-01'::timestamp,
    '1034',
    'SICK VISIT',
    'WENDY',
    'BCBS',
    20,
    NULL,
    NULL,
    150,
    -130,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $20 co-pay',
    'pending',
    'Reviewed 8-24 JM'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-01'::timestamp,
    '2246',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    25,
    NULL,
    NULL,
    150,
    -125,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $25 co-pay',
    'pending',
    'Reviewed 11-9 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-01'::timestamp,
    '4452',
    'FOLLOW UP',
    'MERLYN',
    'BCBS',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $50 co-pay',
    'pending',
    'Reviewed 11-9 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-01'::timestamp,
    '1558',
    'FOLLOW UP',
    'MERLYN',
    'BCBS',
    25,
    NULL,
    NULL,
    150,
    -125,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $95.31 deduct/$25 credit BC/plz collect $70.31 BC Collected on 11-15-25 DL',
    'pending',
    'Reviewed 9-9 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-01'::timestamp,
    '13305',
    'FOLLOW UP',
    'MERLYN',
    'UHC',
    NULL,
    NULL,
    NULL,
    150,
    -150,
    1,
    '2025-08',
    'RC',
    'EOB rcvd no pt responsibility',
    'pending',
    'Reviewed 11-9 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-04'::timestamp,
    '2400',
    'FOLLOW UP',
    'DR ORTIZ',
    'BCBS',
    20,
    NULL,
    NULL,
    150,
    -130,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $20 co-pay/ Refunded $44.26 BC',
    'pending',
    'Reviewed 11-9 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-04'::timestamp,
    '10706',
    'FOLLOW UP',
    'DR ORTIZ',
    'BCBS',
    5,
    NULL,
    NULL,
    150,
    -145,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $5 co-pay/refunded $4 BC',
    'pending',
    'Reviewed 11-9 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-04'::timestamp,
    '2465',
    'FOLLOW UP',
    'DR ORTIZ',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $60 co-pay',
    'pending',
    'Reviewed 11-9 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-04'::timestamp,
    '7448',
    'FOLLOW UP',
    'DR ORTIZ',
    'UHC',
    80,
    NULL,
    NULL,
    150,
    -70,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $80 co-pay',
    'pending',
    'Reviewed 11-9 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-04'::timestamp,
    '5161',
    'FOLLOW UP',
    'DR ORTIZ',
    'UHC',
    20,
    NULL,
    NULL,
    150,
    -130,
    1,
    '2025-08',
    'RC',
    'EOB rcvd no pt responsibility/Refunded $20 BC',
    'pending',
    'Reviewed 11-9 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-04'::timestamp,
    '11054',
    'FOLLOW UP',
    'MERLYN',
    'BCBS',
    NULL,
    NULL,
    14.55,
    150,
    -135.45,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $14.55 co-ins Collected 11-15-25 DL',
    'pending',
    'Reviewed 11-9 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-04'::timestamp,
    '11360',
    'FOLLOW UP',
    'MERLYN',
    'UHC',
    NULL,
    NULL,
    NULL,
    150,
    -150,
    1,
    '2025-08',
    'RC',
    'EOB rvcd no pt respon. Refunded $50 co-pay',
    'pending',
    'Reviewed 8-25 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-04'::timestamp,
    '5135',
    'FOLLOW UP',
    'MERLYN',
    'UMR',
    NULL,
    NULL,
    24.67,
    150,
    -125.33,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $24.67 co-ins/Collect BC',
    'pending',
    'Reviewed 11-9 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-04'::timestamp,
    '11306',
    'MENTAL HEALTH',
    'VICKY',
    'BCBS',
    1,
    NULL,
    NULL,
    150,
    -149,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $1 co-pay',
    'pending',
    'Reviewed 8-18 JM'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-04'::timestamp,
    '2339',
    'FOLLOW UP',
    'DR ORTIZ',
    'BCBS',
    10,
    NULL,
    NULL,
    150,
    -140,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $10 co-pay/Refunded $10 BC',
    'pending',
    'Reviewed 11-9 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-04'::timestamp,
    '3826',
    'FOLLOW UP',
    'MERLYN',
    'BCBS',
    10,
    NULL,
    NULL,
    150,
    -140,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $10 co-pay',
    'pending',
    'Reviewed 11-9 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-05'::timestamp,
    '5306',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $60 co-pay',
    'pending',
    'Reviewed 11-9 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-05'::timestamp,
    '663',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $50 co-pay',
    'pending',
    'Reviewed 11-9 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-05'::timestamp,
    '2867',
    'SICK VISIT',
    'MERLYN',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-08',
    'RC',
    NULL,
    'pending',
    '109578'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-05'::timestamp,
    '3343',
    'FOLLOW UP',
    'DR ORTIZ',
    'BCBS',
    25,
    NULL,
    NULL,
    150,
    -125,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $25 co-pay',
    'pending',
    'Reviewed 11-9 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-05'::timestamp,
    '7389',
    'FOLLOW UP',
    'DR ORTIZ',
    'BCBS',
    70,
    NULL,
    NULL,
    150,
    -80,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $70 co-pay',
    'pending',
    'Reviewed 8-20 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-05'::timestamp,
    '1097',
    'FOLLOW UP',
    'DR ORTIZ',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $60 co-pay',
    'pending',
    'Reviewed 8-14 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-05'::timestamp,
    '703',
    'FOLLOW UP',
    'MERLYN',
    'UHC',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-08',
    'RC',
    'needs to sign/EOB rcvd no patient respon/Refund $60 BC',
    'pending',
    'Reviewed 11-9 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-05'::timestamp,
    '2077',
    'FOLLOW UP',
    'MERLYN',
    'BCBS',
    72.74,
    NULL,
    NULL,
    150,
    -77.26,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $72.74 co-pay/refunded $77.26 BC',
    'pending',
    'Reviewed 11-9 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-05'::timestamp,
    '1452',
    'FOLLOW UP',
    'MERLYN',
    'BCBS',
    75,
    NULL,
    NULL,
    150,
    -75,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $61.22 co-pay/refunded $13.78',
    'pending',
    'Reviewed 11-9 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-05'::timestamp,
    '12343',
    'MENTAL HEALTH',
    'SEAN',
    'BCBS',
    15,
    NULL,
    NULL,
    150,
    -135,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $15 co-pay',
    'pending',
    'Reviewed 9-2 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-05'::timestamp,
    '2484',
    'MENTAL HEALTH',
    'SEAN',
    'BCBS',
    10,
    NULL,
    NULL,
    150,
    -140,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $10 co-pay',
    'pending',
    'Reviewed 11-9 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-05'::timestamp,
    '3230',
    'MENTAL HEALTH',
    'VICKY',
    'OPTUM',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $50 co-pay',
    'pending',
    'Reviewed 11-9 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-05'::timestamp,
    '3533',
    'MENTAL HEALTH',
    'VICKY',
    'OPTUM',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $50 co-pay',
    'pending',
    'Reviewed 11-9 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-05'::timestamp,
    '2837',
    'MENTAL HEALTH',
    'VICKY',
    'BCBS',
    1,
    NULL,
    NULL,
    150,
    -149,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $1 co-pay',
    'pending',
    'Reviewed 11-9 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-05'::timestamp,
    '12932',
    'FOLLOW UP',
    'MERLYN',
    'BCBS',
    5,
    NULL,
    NULL,
    150,
    -145,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $5 co-pay',
    'pending',
    'Reviewed 11-9 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-06'::timestamp,
    '2420',
    'FOLLOW UP',
    'ERIC',
    'UMR',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-08',
    'RC',
    'EOB rcvd no pt responsibility/refunded $80 BC',
    'pending',
    'Reviewed 11-9 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-06'::timestamp,
    '12635',
    'MENTAL HEALTH',
    'SEAN',
    'AETNA',
    45,
    NULL,
    NULL,
    150,
    -105,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $45 co-pay',
    'pending',
    'Reviewed 11-9 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-06'::timestamp,
    '12301',
    'MENTAL HEALTH',
    'SEAN',
    'OPTUM',
    25,
    NULL,
    NULL,
    150,
    -125,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $25 co-pay/Pt paid/Refund BC $25',
    'pending',
    'Reviewed 11-9 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-06'::timestamp,
    '11970',
    'FOLLOW UP',
    'MERLYN',
    'AETNA',
    30,
    4.86,
    NULL,
    150,
    -115.14,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $30 co-pay & $4.86 deduct/refund $15.14',
    'pending',
    'Reviewed 11-9 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-06'::timestamp,
    '10898',
    'FOLLOW UP',
    'MERLYN',
    'MVP Health Care of NY',
    NULL,
    NULL,
    17.79,
    150,
    -132.21,
    1,
    '2025-08',
    'RC',
    NULL,
    'pending',
    '#N/A'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-06'::timestamp,
    '3037',
    'FOLLOW UP',
    'MERLYN',
    'BCBS',
    5,
    NULL,
    NULL,
    150,
    -145,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $5 co-pay',
    'pending',
    'Reviewed 11-9 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-06'::timestamp,
    '4818',
    'FOLLOW UP',
    'MERLYN',
    'BCBS',
    NULL,
    91.44,
    NULL,
    150,
    -58.56,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $91.44 deductible/collect BC 11-15-25',
    'pending',
    'Reviewed 11-9 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-06'::timestamp,
    '13537',
    'FOLLOW UP',
    'MERLYN',
    'BCBS',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-08',
    'RC',
    NULL,
    'pending',
    '109865'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-07'::timestamp,
    '13216',
    'FOLLOW UP',
    'MERLYN',
    'AETNA',
    NULL,
    84.43,
    NULL,
    150,
    -65.57,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $84.43 deductible',
    'pending',
    'Reviewed 11-9 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-07'::timestamp,
    '13434',
    'SICK VISIT',
    'ERIC',
    'BCBS',
    25,
    NULL,
    NULL,
    150,
    -125,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $25 co-pay',
    'pending',
    'Reviewed 11-9 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-07'::timestamp,
    '790',
    'FOLLOW UP',
    'ERIC',
    'AETNA',
    5,
    NULL,
    NULL,
    150,
    -145,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $5 co-pay/Refund $75 BC 11-15-25 DL',
    'pending',
    'Reviewed 11-9 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-07'::timestamp,
    '2485',
    'SICK VISIT',
    'ERIC',
    'BCBS',
    20,
    NULL,
    NULL,
    150,
    -130,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $20 co-pay',
    'pending',
    'Reviewed 9-2 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-07'::timestamp,
    '2484',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    20,
    NULL,
    NULL,
    140,
    -120,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $20 co-pay',
    'pending',
    'Reviewed 11-13 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-07'::timestamp,
    '626',
    'FOLLOW UP',
    'ERIC',
    'UMR',
    20,
    NULL,
    NULL,
    150,
    -130,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $20 co-pay',
    'pending',
    'Reviewed 11-13 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-07'::timestamp,
    '11425',
    'FOLLOW UP',
    'MERLYN',
    'BCBS',
    35,
    NULL,
    NULL,
    150,
    -115,
    1,
    '2025-08',
    'RC',
    'Refunded $35 Bliss Cares',
    'pending',
    '109871'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-07'::timestamp,
    '9851',
    'FOLLOW UP',
    'MERLYN',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-08',
    'RC',
    'EOB rcvd no pt responsibility/refunded BC $60',
    'pending',
    'Reviewed 11-14 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-07'::timestamp,
    '4117',
    'MENTAL HEALTH',
    'SEAN',
    'CIGNA',
    20,
    NULL,
    NULL,
    150,
    -130,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $20 co-pay',
    'pending',
    'Reviewed 11-13 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-07'::timestamp,
    '8719',
    'MENTAL HEALTH',
    'SEAN',
    'UMR',
    NULL,
    NULL,
    22.06,
    150,
    -127.94,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $22.06 co-ins/Collect BC 11-15-25 DL',
    'pending',
    'Reviewed 11-13 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-07'::timestamp,
    '10164',
    'MENTAL HEALTH',
    'VICKY',
    'AETNA',
    20,
    NULL,
    NULL,
    150,
    -130,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $20 co-pay',
    'pending',
    'Reviewed 9-4 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-07'::timestamp,
    '12194',
    'MENTAL HEALTH',
    'VICKY',
    'OPTUM',
    5,
    NULL,
    NULL,
    150,
    -145,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $5 co-pay',
    'pending',
    'Reviewed 11-13 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-07'::timestamp,
    '11584',
    'MENTAL HEALTH',
    'VICKY',
    'AETNA',
    30,
    NULL,
    NULL,
    150,
    -120,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $30 co-pay',
    'pending',
    'Reviewed 11-13 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-07'::timestamp,
    '8068',
    'MENTAL HEALTH',
    'VICKY',
    'UHC',
    20,
    NULL,
    NULL,
    150,
    -130,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $20 co-pay',
    'pending',
    'Reviewed 8-21 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-07'::timestamp,
    '4732',
    'MENTAL HEALTH',
    'VICKY',
    'BCBS',
    NULL,
    50,
    NULL,
    150,
    -100,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $50 deductible/collect BC 11-15-25 DL',
    'pending',
    'Reviewed 11-14 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-08'::timestamp,
    '1114',
    'FOLLOW UP',
    'ERIC',
    'AETNA',
    NULL,
    NULL,
    20,
    150,
    -130,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $8.44 co-ins/collect BC 11-15-25 DL',
    'pending',
    'Reviewed 11-14 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-08'::timestamp,
    '10672',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    NULL,
    96.64,
    NULL,
    150,
    -53.36,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $98.44 deductible /collect BC 11-15-25',
    'pending',
    'Reviewed 11-14 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-08'::timestamp,
    '11123',
    'SICK VISIT',
    'MERLYN',
    'UMR',
    NULL,
    NULL,
    NULL,
    150,
    -150,
    1,
    '2025-08',
    'RC',
    'EOB rcvd no pt responsibility',
    'pending',
    'Reviewed 11-14 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-08'::timestamp,
    '7757',
    'FOLLOW UP',
    'MERLYN',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $60 co-pay',
    'pending',
    'Reviewed 11-14 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-08'::timestamp,
    '8904',
    'FOLLOW UP',
    'MERLYN',
    'BCBS',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $40 co-pay',
    'pending',
    'Reviewed 11-14 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-08'::timestamp,
    '1384',
    'FOLLOW UP',
    'MERLYN',
    'BCBS',
    29.52,
    NULL,
    NULL,
    150,
    -120.48,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $29.52 co-pay/refunded $10.48 BC',
    'pending',
    'Reviewed 11-14 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-08'::timestamp,
    '11331',
    'MENTAL HEALTH',
    'VICKY',
    'CIGNA',
    NULL,
    NULL,
    68,
    150,
    -82,
    1,
    '2025-08',
    'RC',
    NULL,
    'pending',
    '109826'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-08'::timestamp,
    '5336',
    'MENTAL HEALTH',
    'VICKY',
    'BCBS',
    25,
    NULL,
    NULL,
    150,
    -125,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $25 co-pay',
    'pending',
    'Reviewed 11-14 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-08'::timestamp,
    '1557',
    'MENTAL HEALTH',
    'VICKY',
    'BCBS',
    30,
    NULL,
    NULL,
    150,
    -120,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $30 co-pay',
    'pending',
    'Reviewed 11-14 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-11'::timestamp,
    '5356',
    'SICK VISIT',
    'ERIC',
    'BCBS',
    NULL,
    NULL,
    5.37,
    150,
    -144.63,
    1,
    '2025-08',
    'RC',
    'EOB rcvd  $5.37 co-ins/refund $34.63 BC',
    'pending',
    'Reviewed 9-4 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-11'::timestamp,
    '10596',
    'FOLLOW UP',
    'WENDY',
    'UMR',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $50 co-pay/Refund $50',
    'pending',
    'Reviewed 11-14 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-11'::timestamp,
    '2762',
    'FOLLOW UP',
    'MERLYN',
    'UHC',
    NULL,
    NULL,
    22.83,
    150,
    -127.17,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $22.83 co-ins',
    'pending',
    'Reviewed 11-14 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-11'::timestamp,
    '1282',
    'FOLLOW UP',
    'DR ORTIZ',
    'UHC',
    NULL,
    NULL,
    23.11,
    150,
    -126.89,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $23.11 co-ins',
    'pending',
    'Reviewed 11-14 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-11'::timestamp,
    '4687',
    'FOLLOW UP',
    'DR ORTIZ',
    'BCBS',
    70,
    NULL,
    NULL,
    150,
    -80,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $70 co-pay',
    'pending',
    'Reviewed 11-14 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-11'::timestamp,
    '2508',
    'FOLLOW UP',
    'MERLYN',
    'UHC',
    35,
    NULL,
    NULL,
    150,
    -115,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $35 co-pay',
    'pending',
    'Reviewed 11-14 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-11'::timestamp,
    '8985',
    'FOLLOW UP',
    'MERLYN',
    'BCBS',
    88.48,
    NULL,
    NULL,
    150,
    -61.52,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $88.48 co-pay',
    'pending',
    'Reviewed 11-14 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-11'::timestamp,
    '7467',
    'FOLLOW UP',
    'MERLYN',
    'Humana',
    10,
    NULL,
    NULL,
    150,
    -140,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $10 co-pay',
    'pending',
    'Reviewed 11-14 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-11'::timestamp,
    '10277',
    'MENTAL HEALTH',
    'VICKY',
    'OPTUM',
    30,
    NULL,
    NULL,
    150,
    -120,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $30 co-pay',
    'pending',
    'Reviewed 11-14 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-11'::timestamp,
    '13568',
    'MENTAL HEALTH',
    'VICKY',
    'OPTUM',
    5,
    NULL,
    NULL,
    150,
    -145,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $5 co-pay',
    'pending',
    'Reviewed 11-14 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-11'::timestamp,
    '12599',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $40 co-pay',
    'pending',
    'Reviewed 11-14 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-11'::timestamp,
    '8545',
    'FOLLOW UP',
    'WENDY',
    'UHC',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-08',
    'RC',
    'EOB rcvd no pt responsibility',
    'pending',
    'Reviewed 11-14 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-11'::timestamp,
    '5870',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    45,
    NULL,
    NULL,
    150,
    -105,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $45 co-pay',
    'pending',
    'Reviewed 11-14 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-11'::timestamp,
    '10877',
    'FOLLOW UP',
    'MERLYN',
    'UMR',
    NULL,
    NULL,
    21.84,
    150,
    -128.16,
    1,
    '2025-08',
    'RC',
    NULL,
    'pending',
    '#N/A'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-11'::timestamp,
    '10560',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    NULL,
    111.23,
    NULL,
    150,
    -38.77,
    1,
    '2025-08',
    'RC',
    'EOB  rcvd $111.23/Collect BC 11-15-25 DL',
    'pending',
    'Reviewed 11-14 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-12'::timestamp,
    '691',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    72.74,
    NULL,
    NULL,
    150,
    -77.26,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $72.74 co-pay/refund $27.26',
    'pending',
    'Reviewed 11-14 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-12'::timestamp,
    '7448',
    'FOLLOW UP',
    'ERIC',
    'UHC',
    80,
    NULL,
    NULL,
    70,
    10,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $80 co-pay',
    'pending',
    'Reviewed 11-14 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-12'::timestamp,
    '11098',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    70,
    NULL,
    NULL,
    150,
    -80,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $70 co-pay',
    'pending',
    'Reviewed 11-14 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-12'::timestamp,
    '2160',
    'FOLLOW UP',
    'WENDY',
    'UMR',
    NULL,
    109.18,
    NULL,
    150,
    -40.82,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $109.18 deductible',
    'pending',
    'Reviewed 11-14 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-12'::timestamp,
    '13604',
    'FOLLOW UP',
    'WENDY',
    'UHC',
    NULL,
    NULL,
    1.23,
    150,
    -148.77,
    1,
    '2025-08',
    'RC',
    'EOB rvd $1.23 co-ins',
    'pending',
    'Reviewed 11-14 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-12'::timestamp,
    '1326',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $60 co-pay',
    'pending',
    'Reviewed 11-14 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-12'::timestamp,
    '1111',
    'FOLLOW UP',
    'DR ORTIZ',
    'BCBS',
    75,
    NULL,
    NULL,
    150,
    -75,
    1,
    '2025-08',
    'RC',
    'needs to sign',
    'pending',
    '110063'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-12'::timestamp,
    '10648',
    'FOLLOW UP',
    'DR ORTIZ',
    'BCBS',
    45,
    NULL,
    NULL,
    150,
    -105,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $45 co-pay',
    'pending',
    'Reviewed 11-14 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-12'::timestamp,
    '12605',
    'FOLLOW UP',
    'DR ORTIZ',
    'UHC',
    15,
    NULL,
    NULL,
    150,
    -135,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $15 co-pay/refund $65 BC + $65',
    'pending',
    'Reviewed 11-14 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-12'::timestamp,
    '814',
    'FOLLOW UP',
    'DR ORTIZ',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-08',
    'RC',
    'EOB $60 co-pay',
    'pending',
    'Reviewed 11-14 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-12'::timestamp,
    '4339',
    'FOLLOW UP',
    'DR ORTIZ',
    'BCBS',
    5,
    NULL,
    NULL,
    150,
    -145,
    1,
    '2025-08',
    'RC',
    'EOB $5 co-pay',
    'pending',
    'Reviewed 11-14 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-12'::timestamp,
    '9351',
    'FOLLOW UP',
    'MERLYN',
    'BCBS',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $40 co-pay',
    'pending',
    'Reviewed 8-27 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-12'::timestamp,
    '1743',
    'FOLLOW UP',
    'MERLYN',
    'BCBS',
    NULL,
    91.44,
    NULL,
    150,
    -58.56,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $91.44 deductible',
    'pending',
    'Reviewed 11-14 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-12'::timestamp,
    '10936',
    'FOLLOW UP',
    'MERLYN',
    'BCBS',
    NULL,
    NULL,
    27.68,
    150,
    -122.32,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $27.68 coins',
    'pending',
    'Reviewed 11-14 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-12'::timestamp,
    '12505',
    'FOLLOW UP',
    'MERLYN',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-08',
    'RC',
    'needs to sign',
    'pending',
    '110136'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-12'::timestamp,
    '9351',
    'MENTAL HEALTH',
    'SEAN',
    'BCBS',
    40,
    NULL,
    NULL,
    110,
    -70,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $40 co-pay/Collect BC 11-15-25 DL',
    'pending',
    'Reviewed 11-14 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-12'::timestamp,
    '12125',
    'MENTAL HEALTH',
    'SEAN',
    'OPTUM',
    NULL,
    110.3,
    NULL,
    150,
    -39.7,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $110.30 deduct/Pt paid',
    'pending',
    'reviewed 9-3 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-12'::timestamp,
    '2485',
    'MENTAL HEALTH',
    'SEAN',
    'BCBS',
    20,
    NULL,
    NULL,
    130,
    -110,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $20 co-pay',
    'pending',
    'reviewed 9-2 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-12'::timestamp,
    '13176',
    'MENTAL HEALTH',
    'VICKY',
    'BCBS',
    NULL,
    NULL,
    12,
    150,
    -138,
    1,
    '2025-08',
    'RC',
    'EOB $12 co-ins',
    'pending',
    'Reviewed 11-14 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-12'::timestamp,
    '8598',
    'MENTAL HEALTH',
    'VICKY',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-08',
    'RC',
    'EOB $60 co-pay',
    'pending',
    'Reviewed 11-14 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-13'::timestamp,
    '3676',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    NULL,
    NULL,
    18.64,
    150,
    -131.36,
    1,
    '2025-08',
    'RC',
    'EOB $18.64 co-ins',
    'pending',
    'Reviewed 11-14 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-13'::timestamp,
    '8475',
    'SICK VISIT',
    'ERIC',
    'BCBS',
    22.38,
    74.26,
    NULL,
    150,
    -53.36,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $96.64 co-pay & co-ins/Collect BC 11-15-25',
    'pending',
    'Reviewed MV 9-5'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-13'::timestamp,
    '2025',
    'FOLLOW UP',
    'ERIC',
    'AETNA',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-08',
    'RC',
    'Collected on 08/14/2025',
    'pending',
    '110086'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-13'::timestamp,
    '5323',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    5,
    NULL,
    NULL,
    150,
    -145,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $5 co-pay',
    'pending',
    'Reviewed 11-19 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-13'::timestamp,
    '11151',
    'PROCEDURE',
    'WENDY',
    'BCBS',
    5,
    NULL,
    NULL,
    150,
    -145,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $5 co-pay',
    'pending',
    'Reviewed 11-19 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-13'::timestamp,
    '13211',
    'FOLLOW UP',
    'WENDY',
    'UHC',
    80,
    NULL,
    NULL,
    150,
    -70,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $4.94 deductible/refund $75.06 to BC',
    'pending',
    'Reviewed 11-19 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-13'::timestamp,
    '12457',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $60 co-pay',
    'pending',
    'Reviewed 11-19 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-13'::timestamp,
    '12480',
    'FOLLOW UP',
    'WENDY',
    'AETNA',
    80,
    NULL,
    NULL,
    150,
    -70,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $80 co-pay',
    'pending',
    'reviewed 9-2 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-13'::timestamp,
    '3883',
    'FOLLOW UP',
    'WENDY',
    'UHC',
    35,
    NULL,
    NULL,
    150,
    -115,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $80 co-pay/collected $35 bc/collect $45 BC',
    'pending',
    'Reviewed 11-19 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-13'::timestamp,
    '1812',
    'SICK VISIT',
    'WENDY',
    'AETNA',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $50',
    'pending',
    'Reviewed 11-19 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-13'::timestamp,
    '13542',
    'FOLLOW UP',
    'MERLYN',
    'BCBS',
    40,
    NULL,
    8.36,
    150,
    -101.64,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $48.36/collect $8.36 BC',
    'pending',
    'Reviewed 11-19 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-13'::timestamp,
    '9654',
    'FOLLOW UP',
    'MERLYN',
    'BCBS',
    5,
    NULL,
    NULL,
    150,
    -145,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $5 co-pay',
    'pending',
    'Reviewed 11-19 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-13'::timestamp,
    '10151',
    'FOLLOW UP',
    'MERLYN',
    'BCBS',
    20,
    NULL,
    NULL,
    150,
    -130,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $20 co-pay',
    'pending',
    'Reviewed 11-19 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-13'::timestamp,
    '3907',
    'MENTAL HEALTH',
    'SEAN',
    'CIGNA',
    NULL,
    68,
    NULL,
    150,
    -82,
    1,
    '2025-08',
    'RC',
    NULL,
    'pending',
    '109951'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-13'::timestamp,
    '1177',
    'MENTAL HEALTH',
    'VICKY',
    'CIGNA',
    30,
    NULL,
    NULL,
    150,
    -120,
    1,
    '2025-08',
    'RC',
    'Needs to sign',
    'pending',
    '109965'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-13'::timestamp,
    '2895',
    'MENTAL HEALTH',
    'VICKY',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $60 co-pay',
    'pending',
    'Reviewed 11-19 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-13'::timestamp,
    '9737',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $50 co-pay',
    'pending',
    'Reviewed 11-19 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-13'::timestamp,
    '13651',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    10,
    NULL,
    NULL,
    150,
    -140,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $10 co-pay/refund $30 BC',
    'pending',
    'Reviewed 11-19 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-14'::timestamp,
    '10672',
    'MENTAL HEALTH',
    'VICKY',
    'BCBS',
    NULL,
    60,
    NULL,
    53.36,
    6.64,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $60 deductible/ Collect BC',
    'pending',
    'Reviewed 11-19 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-14'::timestamp,
    '8535',
    'SICK VISIT',
    'WENDY',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $60 co-pay',
    'pending',
    'Reviewed 11-19 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-14'::timestamp,
    '13590',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    70,
    NULL,
    NULL,
    150,
    -80,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $70 co-pay',
    'pending',
    'Reviewed 11-19 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-14'::timestamp,
    '11690',
    'FOLLOW UP',
    'WENDY',
    'AETNA',
    80,
    NULL,
    NULL,
    150,
    -70,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $80 co-pay',
    'pending',
    'Reviewed 11-19 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-14'::timestamp,
    '10460',
    'FOLLOW UP',
    'WENDY',
    'AETNA',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $40 co-pay',
    'pending',
    'Reviewed 11-19 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-14'::timestamp,
    '5566',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    25,
    NULL,
    NULL,
    150,
    -125,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $25 co-pay',
    'pending',
    'Reviewed 11-19 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-14'::timestamp,
    '802',
    'FOLLOW UP',
    'DR ORTIZ',
    'HUMANA',
    5,
    NULL,
    NULL,
    150,
    -145,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $5 co-pay',
    'pending',
    'Reviewed 11-19 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-14'::timestamp,
    '2484',
    'FOLLOW UP',
    'DR ORTIZ',
    'BCBS',
    20,
    NULL,
    NULL,
    120,
    -100,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $20 co-pay',
    'pending',
    'Reviewed 11-9 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-14'::timestamp,
    '8248',
    'FOLLOW UP',
    'MERLYN',
    'AETNA MERITAIN',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $40 co-pay',
    'pending',
    'Reviewed 11-19 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-14'::timestamp,
    '3037',
    'FOLLOW UP',
    'MERLYN',
    'BCBS',
    5,
    NULL,
    NULL,
    145,
    -140,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $5 co-pay',
    'pending',
    'Reviewed 11-9 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-14'::timestamp,
    '4716',
    'FOLLOW UP',
    'MERLYN',
    'UMR',
    70,
    NULL,
    NULL,
    150,
    -80,
    1,
    '2025-08',
    'RC',
    'EOB rcvd no pt responsibility/refund $70 BC',
    'pending',
    'Reviewed 11-19 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-14'::timestamp,
    '7386',
    'MENTAL HEALTH',
    'SEAN',
    'CIGNA',
    25,
    NULL,
    NULL,
    150,
    -125,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $25 co-pay',
    'pending',
    'Reviewed 11-19 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-14'::timestamp,
    '10605',
    'MENTAL HEALTH',
    'VICKY',
    'UMR',
    NULL,
    110.3,
    NULL,
    150,
    -39.7,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $110.30/BC plz collect $60 BC',
    'pending',
    'Reviewed MV 11-19 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-14'::timestamp,
    '7950',
    'MENTAL HEALTH',
    'VICKY',
    'CIGNA',
    NULL,
    68,
    NULL,
    150,
    -82,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $68/Collect BC',
    'pending',
    'Reviewed MV 11-19 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-15'::timestamp,
    '9116',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-08',
    'RC',
    'EOB rcvd  $50 co-pay',
    'pending',
    'Reviewed MV 11-19 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-15'::timestamp,
    '9999',
    'FOLLOW UP',
    'ERIC',
    'UHC',
    75,
    NULL,
    NULL,
    150,
    -75,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $75 co-pay',
    'pending',
    'Reviewed MV 11-19 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-15'::timestamp,
    '7881',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    5,
    NULL,
    NULL,
    150,
    -145,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $5 co-pay',
    'pending',
    'Reviewed 11-19 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-15'::timestamp,
    '13647',
    'FOLLOW UP',
    'ERIC',
    'UHC',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $50 co-pay',
    'pending',
    'Reviewed 11-19 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-15'::timestamp,
    '1237',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    NULL,
    NULL,
    18.64,
    150,
    -131.36,
    1,
    '2025-08',
    'Rc',
    'EOB rcvd $18.64 co-ins/Pt paid',
    'pending',
    'Reviewed 11-19 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-15'::timestamp,
    '6923',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    75,
    NULL,
    NULL,
    150,
    -75,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $75 co-pay',
    'pending',
    'Reviewed 11-19 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-15'::timestamp,
    '10970',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    NULL,
    NULL,
    18.28,
    150,
    -131.72,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $18.28 co-ins',
    'pending',
    'Reviewed 11-19 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-15'::timestamp,
    '944',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    47.68,
    NULL,
    NULL,
    150,
    -102.32,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $47.68 co-pay',
    'pending',
    'Reviewed 9-4 JM'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-15'::timestamp,
    '5247',
    'FOLLOW UP',
    'WENDY',
    'UHC',
    109.18,
    NULL,
    NULL,
    60,
    49.18,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $109.18 co-pay/collected $60 BC',
    'pending',
    'Reviewed 11-9 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-15'::timestamp,
    '1577',
    'FOLLOW UP',
    'MERLYN',
    'BCBS',
    70,
    NULL,
    NULL,
    150,
    -80,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $70 co-pay',
    'pending',
    'Reviewed 11-20 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-15'::timestamp,
    '2041',
    'MENTAL HEALTH',
    'VICKY',
    'AETNA',
    35,
    NULL,
    NULL,
    150,
    -115,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $35 co-pay',
    'pending',
    'Reviewed 11-20 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-18'::timestamp,
    '12343',
    'MENTAL HEALTH',
    'SEAN',
    'BCBS',
    15,
    NULL,
    NULL,
    82.1,
    -67.1,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $15 co-pay',
    'pending',
    'Reviewed MV 9-2'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-18'::timestamp,
    '1005',
    'MENTAL HEALTH',
    'SEAN',
    'AETNA',
    20,
    NULL,
    NULL,
    150,
    -130,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $20 co-pay',
    'pending',
    '110099'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-18'::timestamp,
    '3579',
    'FOLLOW UP',
    'ERIC',
    'UHC',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-08',
    'RC',
    NULL,
    'pending',
    'Review claim w/JM'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-18'::timestamp,
    '9392',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    20,
    NULL,
    NULL,
    150,
    -130,
    1,
    '2025-08',
    'RC',
    'Collected on 08/22/2025',
    'pending',
    '110320'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-18'::timestamp,
    '4732',
    'SICK VISIT',
    'ERIC',
    'BCBS',
    NULL,
    55.02,
    NULL,
    90,
    -34.98,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $55.02',
    'pending',
    'Reviewed MV 9-4'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-18'::timestamp,
    '1236',
    'SICK VISIT',
    'ERIC',
    'AETNA',
    NULL,
    NULL,
    20,
    150,
    -130,
    1,
    '2025-08',
    'RC',
    NULL,
    'pending',
    '110318'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-18'::timestamp,
    '12445',
    'FOLLOW UP',
    'WENDY',
    'UHC',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-08',
    'RC',
    'Collected on 08/22/2025',
    'pending',
    '110373'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-18'::timestamp,
    '4169',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    20,
    NULL,
    NULL,
    150,
    -130,
    1,
    '2025-08',
    'RC',
    'Collected on 08/22/2025',
    'pending',
    '110366'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-18'::timestamp,
    '696',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-08',
    'RC',
    'Collected on 08/22/2025',
    'pending',
    '110369'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-18'::timestamp,
    '3565',
    'FOLLOW UP',
    'DR ORTIZ',
    'BCBS',
    70,
    NULL,
    NULL,
    150,
    -80,
    1,
    '2025-08',
    'RC',
    'Collected on 08/22/2025',
    'pending',
    '110389'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-18'::timestamp,
    '1053',
    'FOLLOW UP',
    'DR ORTIZ',
    'BCBS',
    25,
    NULL,
    NULL,
    150,
    -125,
    1,
    '2025-08',
    'RC',
    'Collected on 08/22/2025',
    'pending',
    '110391'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-18'::timestamp,
    '3806',
    'FOLLOW UP',
    'DR ORTIZ',
    'UHC',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-08',
    'RC',
    'Collected on 08/22/2025',
    'pending',
    '110390'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-18'::timestamp,
    '3746',
    'FOLLOW UP',
    'DR ORTIZ',
    'UMR',
    NULL,
    NULL,
    40,
    150,
    -110,
    1,
    '2025-08',
    'RC',
    'Needs to sign',
    'pending',
    '110400'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-18'::timestamp,
    '11758',
    'FOLLOW UP',
    'MERLYN',
    'AETNA',
    NULL,
    77.44,
    NULL,
    150,
    -72.56,
    1,
    '2025-08',
    'RC',
    NULL,
    'pending',
    '110430'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-18'::timestamp,
    '3279',
    'FOLLOW UP',
    'MERLYN',
    'AETNA',
    25,
    NULL,
    NULL,
    150,
    -125,
    1,
    '2025-08',
    'RC',
    'Collected on 08/22/2025',
    'pending',
    '110431'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-18'::timestamp,
    '3404',
    'FOLLOW UP',
    'MERLYN',
    'BCBS',
    10,
    NULL,
    NULL,
    150,
    -140,
    1,
    '2025-08',
    'RC',
    'Collected on 08/22/2025',
    'pending',
    '110422'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-18'::timestamp,
    '9581',
    'FOLLOW UP',
    'MERLYN',
    'BCBS',
    25,
    NULL,
    NULL,
    150,
    -125,
    1,
    '2025-08',
    'RC',
    'Collected on 08/22/2025',
    'pending',
    '110429'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-18'::timestamp,
    '2383',
    'MENTAL HEALTH',
    'VICKY',
    'BCBS',
    30,
    NULL,
    NULL,
    150,
    -120,
    1,
    '2025-08',
    'RC',
    'Collected on 08/22/2025',
    'pending',
    '110164'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-18'::timestamp,
    '9791',
    'MENTAL HEALTH',
    'VICKY',
    'CIGNA',
    20,
    NULL,
    NULL,
    150,
    -130,
    1,
    '2025-08',
    'RC',
    'Collected on 08/22/2025',
    'pending',
    '110169'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-19'::timestamp,
    '1014',
    'FOLLOW UP',
    'ERIC',
    'UHC',
    100,
    NULL,
    NULL,
    150,
    -50,
    1,
    '2025-08',
    'RC',
    'Collected on 08/22/2025',
    'pending',
    '110669'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-19'::timestamp,
    '10504',
    'FOLLOW UP',
    'ERIC',
    'UHC',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-08',
    'RC',
    'Collected on 08/22/2025',
    'pending',
    '110666'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-19'::timestamp,
    '3637',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-08',
    'RC',
    'Collected on 08/22/2025',
    'pending',
    '110668'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-19'::timestamp,
    '3761',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    NULL,
    NULL,
    40,
    150,
    -110,
    1,
    '2025-08',
    'RC',
    NULL,
    'pending',
    '110277'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-19'::timestamp,
    '5374',
    'SICK VISIT',
    'WENDY',
    'BCBS',
    10,
    NULL,
    NULL,
    150,
    -140,
    1,
    '2025-08',
    'RC',
    'Collected on 08/22/2025',
    'pending',
    '110687'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-19'::timestamp,
    '1097',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    60,
    NULL,
    NULL,
    90,
    -30,
    1,
    '2025-08',
    'RC',
    'Collected on 08/22/2025',
    'pending',
    '110691'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-19'::timestamp,
    '7874',
    'PROCEDURE',
    'WENDY',
    'UHC',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-08',
    'RC',
    'Collected on 08/22/2025',
    'pending',
    '110693'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-19'::timestamp,
    '13588',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    100,
    NULL,
    NULL,
    150,
    -50,
    1,
    '2025-08',
    'RC',
    'Collected on 08/22/2025',
    'pending',
    '110684'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-19'::timestamp,
    '3197',
    'FOLLOW UP',
    'WENDY',
    'AETNA',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-08',
    'RC',
    'Collected on 08/22/2025',
    'pending',
    '110696'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-19'::timestamp,
    '11264',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    30,
    NULL,
    NULL,
    150,
    -120,
    1,
    '2025-08',
    'RC',
    NULL,
    'pending',
    '110686'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-19'::timestamp,
    '1114',
    'PROCEDURE',
    'WENDY',
    'AETNA',
    NULL,
    NULL,
    20,
    130,
    -110,
    1,
    '2025-08',
    'RC',
    NULL,
    'pending',
    '110694'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-19'::timestamp,
    '12386',
    'FOLLOW UP',
    'WENDY',
    'UHC',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-08',
    'RC',
    'Collected on 09/22/2025',
    'pending',
    '110692'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-19'::timestamp,
    '10948',
    'FOLLOW UP',
    'DR ORTIZ',
    'UHC',
    10,
    NULL,
    NULL,
    150,
    -140,
    1,
    '2025-08',
    'RC',
    'Collected on 09/22/2025',
    'pending',
    '110635'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-19'::timestamp,
    '2274',
    'FOLLOW UP',
    'DR ORTIZ',
    'BCBS',
    70,
    NULL,
    NULL,
    150,
    -80,
    1,
    '2025-08',
    'RC',
    'Collected on 09/22/2025',
    'pending',
    '110269'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-19'::timestamp,
    '1422',
    'FOLLOW UP',
    'DR ORTIZ',
    'BCBS',
    5,
    NULL,
    NULL,
    150,
    -145,
    1,
    '2025-08',
    'RC',
    'Collected on 09/22/2025',
    'pending',
    '110274'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-19'::timestamp,
    '11040',
    'FOLLOW UP',
    'MERLYN',
    'AETNA',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-08',
    'RC',
    'Collected on 09/22/2025',
    'pending',
    '#N/A'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-19'::timestamp,
    '10936',
    'FOLLOW UP',
    'MERLYN',
    'BCBS',
    NULL,
    NULL,
    15.48,
    134.52,
    -119.04,
    1,
    '2025-08',
    'RC',
    NULL,
    'pending',
    '110475'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-19'::timestamp,
    '2591',
    'MENTAL HEALTH',
    'VICKY',
    'OPTUM',
    NULL,
    110.3,
    NULL,
    150,
    -39.7,
    1,
    '2025-08',
    'RC',
    'needs to sign',
    'pending',
    '110175'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-19'::timestamp,
    '8072',
    'MENTAL HEALTH',
    'VICKY',
    'BCBS',
    1,
    NULL,
    NULL,
    149,
    -148,
    1,
    '2025-08',
    'RC',
    'Collected on 09/22/2025',
    'pending',
    '110173'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-19'::timestamp,
    '9020',
    'MENTAL HEALTH',
    'VICKY',
    'AETNA',
    20,
    NULL,
    NULL,
    150,
    -130,
    1,
    '2025-08',
    'RC',
    'Collected on 09/22/2025',
    'pending',
    '110170'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-19'::timestamp,
    '9669',
    'MENTAL HEALTH',
    'VICKY',
    'OPTUM',
    30,
    NULL,
    NULL,
    150,
    -120,
    1,
    '2025-08',
    'RC',
    'Collected on 09/22/2025',
    'pending',
    '110171'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-20'::timestamp,
    '790',
    'FOLLOW UP',
    'ERIC',
    'AETNA',
    80,
    NULL,
    NULL,
    70,
    10,
    1,
    '2025-08',
    'RC',
    'Pt paid $10',
    'pending',
    '110279'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-20'::timestamp,
    '8530',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-08',
    'RC',
    'Collected on 09/22/2025',
    'pending',
    '110278'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-20'::timestamp,
    '10152',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-08',
    'RC',
    NULL,
    'pending',
    '#N/A'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-20'::timestamp,
    '9001',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    25,
    NULL,
    NULL,
    150,
    -125,
    1,
    '2025-08',
    'RC',
    'needs to sign',
    'pending',
    '110671'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-20'::timestamp,
    '5422',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    10,
    NULL,
    NULL,
    150,
    -140,
    1,
    '2025-08',
    'RC',
    'Collected on 09/22/2025',
    'pending',
    '110705'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-20'::timestamp,
    '726',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    85,
    NULL,
    NULL,
    150,
    -65,
    1,
    '2025-08',
    'RC',
    'Collected on 09/22/2025',
    'pending',
    '110700'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-20'::timestamp,
    '9608',
    'FOLLOW UP',
    'MERLYN',
    'BCBS',
    5,
    NULL,
    NULL,
    150,
    -145,
    1,
    '2025-08',
    'RC',
    'Collected on 10/01/2025',
    'pending',
    '110479'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-20'::timestamp,
    '990',
    'SICK VISIT',
    'MERLYN',
    'BCBS',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-08',
    'RC',
    'Collected on 10/01/2025',
    'pending',
    '110477'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-20'::timestamp,
    '4732',
    'MENTAL HEALTH',
    'VICKY',
    'BCBS',
    60,
    NULL,
    NULL,
    40,
    25.02,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $60 deductible/Pt respon $25.02',
    'pending',
    'Reviewed MV 9-4'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-21'::timestamp,
    '13434',
    'SICK VISIT',
    'ERIC',
    'BCBS',
    25,
    NULL,
    NULL,
    125,
    -100,
    1,
    '2025-08',
    'RC',
    'Collected on 09/22/2025',
    'pending',
    '110187'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-21'::timestamp,
    '7781',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    5,
    NULL,
    NULL,
    150,
    -145,
    1,
    '2025-08',
    'RC',
    'Collected on 09/22/2025',
    'pending',
    '110682'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-21'::timestamp,
    '8773',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    100,
    NULL,
    NULL,
    150,
    -50,
    1,
    '2025-08',
    'RC',
    'Collected on 09/22/2025',
    'pending',
    '110679'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-21'::timestamp,
    '4339',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    5,
    NULL,
    NULL,
    145,
    -140,
    1,
    '2025-08',
    'RC',
    'Collected on 09/22/2025',
    'pending',
    '110678'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-21'::timestamp,
    '8951',
    'FOLLOW UP',
    'ERIC',
    'AETNA MERITAIN',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-08',
    'RC',
    'Collected on 09/22/2025',
    'pending',
    '#N/A'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-21'::timestamp,
    '9946',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    80,
    NULL,
    NULL,
    150,
    -70,
    1,
    '2025-08',
    'RC',
    'Collected on 09/22/2025',
    'pending',
    '110675'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-21'::timestamp,
    '1360',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-08',
    'RC',
    'Collected on 09/22/2025',
    'pending',
    '110720'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-21'::timestamp,
    '2832',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    75,
    NULL,
    NULL,
    150,
    -75,
    1,
    '2025-08',
    'RC',
    'Needs to sign',
    'pending',
    '110198'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-21'::timestamp,
    '4849',
    'FOLLOW UP',
    'MERLYN',
    'BCBS',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-08',
    'RC',
    'Collected on 10/01/2025',
    'pending',
    '#N/A'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-21'::timestamp,
    '9679',
    'FOLLOW UP',
    'MERLYN',
    'AETNA',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-08',
    'RC',
    'Collected on 10/01/2025',
    'pending',
    '110491'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-21'::timestamp,
    '11580',
    'FOLLOW UP',
    'MERLYN',
    'BCBS',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-08',
    'RC',
    'Collected on 10/01/2025',
    'pending',
    '#N/A'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-21'::timestamp,
    '13510',
    'FOLLOW UP',
    'MERLYN',
    'BCBS',
    35,
    NULL,
    NULL,
    150,
    -115,
    1,
    '2025-08',
    'RC',
    'Collected on 10/01/2025',
    'pending',
    '110494'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-21'::timestamp,
    '4117',
    'MENTAL HEALTH',
    'SEAN',
    'CIGNA',
    20,
    NULL,
    NULL,
    130,
    -110,
    1,
    '2025-08',
    'RC',
    'Collected on 09/22/2025',
    'pending',
    '110332'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-22'::timestamp,
    '8009',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    25,
    NULL,
    NULL,
    150,
    -125,
    1,
    '2025-08',
    'RC',
    NULL,
    'pending',
    '**'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-22'::timestamp,
    '11019',
    'FOLLOW UP',
    'ERIC',
    'AETNA MERITAIN',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-08',
    'RC',
    'Collected on 09/22/2025',
    'pending',
    '110739'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-22'::timestamp,
    '4928',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    80,
    NULL,
    NULL,
    150,
    -70,
    1,
    '2025-08',
    'RC',
    'Needs to sign',
    'pending',
    '110732'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-22'::timestamp,
    '6899',
    'FOLLOW UP',
    'MERLYN',
    'UHC',
    35,
    NULL,
    NULL,
    150,
    -115,
    1,
    '2025-08',
    'RC',
    'Collected on 10/01/2025',
    'pending',
    '110504'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-25'::timestamp,
    '9457',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-08',
    'RC',
    'Collected on 09/22/2025',
    'pending',
    '#N/A'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-25'::timestamp,
    '10074',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    12,
    NULL,
    NULL,
    150,
    -138,
    1,
    '2025-08',
    'RC',
    'Collected on 09/22/2025',
    'pending',
    '110755'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-25'::timestamp,
    '5387',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    55,
    NULL,
    NULL,
    150,
    -95,
    1,
    '2025-08',
    'RC',
    'Collected on 09/22/2025',
    'pending',
    '110753'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-26'::timestamp,
    '944',
    'FOLLOW UP',
    'DR ORTIZ',
    'BCBS',
    100,
    NULL,
    NULL,
    50,
    50,
    1,
    '2025-08',
    'RC',
    'patient paid $50',
    'pending',
    '111039'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-25'::timestamp,
    '1303',
    'FOLLOW UP',
    'DR ORTIZ',
    'BCBS',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-08',
    'RC',
    'Collected on 09/22/2025',
    'pending',
    '110782'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-25'::timestamp,
    '4424',
    'FOLLOW UP',
    'DR ORTIZ',
    'BCBS',
    10,
    NULL,
    NULL,
    150,
    -140,
    1,
    '2025-08',
    'RC',
    'Collected on 09/22/2025',
    'pending',
    '110785'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-25'::timestamp,
    '1005',
    'FOLLOW UP',
    'DR ORTIZ',
    'AETNA',
    40,
    NULL,
    NULL,
    130,
    -90,
    1,
    '2025-08',
    'RC',
    'Collected on 09/22/2025',
    'pending',
    '110775'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-25'::timestamp,
    '10572',
    'FOLLOW UP',
    'DR ORTIZ',
    'BCBS',
    5,
    NULL,
    NULL,
    150,
    -145,
    1,
    '2025-08',
    'RC',
    'Collected on 09/22/2025',
    'pending',
    '110777'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-25'::timestamp,
    '11571',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    5,
    NULL,
    NULL,
    150,
    -145,
    1,
    '2025-08',
    'RC',
    'Collected on 09/22/2025',
    'pending',
    '110539'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-25'::timestamp,
    '7353',
    'FOLLOW UP',
    'ERIC',
    'UHC',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-08',
    'RC',
    'Collected on 09/22/2025',
    'pending',
    '110745'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-25'::timestamp,
    '13077',
    'FOLLOW UP',
    'MERLYN',
    'BCBS',
    70,
    NULL,
    NULL,
    150,
    -80,
    1,
    '2025-08',
    'RC',
    'Collected on 10/01/2025',
    'pending',
    '110509'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-25'::timestamp,
    '11360',
    'SICK VISIT',
    'MERLYN',
    'UHC',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $50 co-pay/Collect BC',
    'pending',
    'Reviewed 11-9 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-25'::timestamp,
    '8164',
    'FOLLOW UP',
    'MERLYN',
    'UMR',
    70,
    NULL,
    NULL,
    150,
    -80,
    1,
    '2025-08',
    'RC',
    'Collected on 10/01/2025',
    'pending',
    '#N/A'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-25'::timestamp,
    '2337',
    'FOLLOW UP',
    'MERLYN',
    'UHC',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-08',
    'RC',
    'Collected on 10/01/2025',
    'pending',
    '110505'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-25'::timestamp,
    '10919',
    'MENTAL HEALTH',
    'SEAN',
    'AETNA',
    30,
    NULL,
    NULL,
    150,
    -120,
    1,
    '2025-08',
    'RC',
    'Collected on 09/22/2025',
    'pending',
    '110651'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-26'::timestamp,
    '11794',
    'FOLLOW UP',
    'ERIC',
    'AETNA',
    80,
    NULL,
    NULL,
    150,
    -70,
    1,
    '2025-08',
    'RC',
    'Pt paid this copay',
    'pending',
    '110823'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-26'::timestamp,
    '12337',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    70,
    NULL,
    NULL,
    150,
    -80,
    1,
    '2025-08',
    'RC',
    'Collected on 09/22/2025',
    'pending',
    '110838'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-26'::timestamp,
    '10915',
    'FOLLOW UP',
    'WENDY',
    'HUMANA',
    10,
    NULL,
    NULL,
    150,
    -140,
    1,
    '2025-08',
    'RC',
    'Collected on 09/22/2025',
    'pending',
    '110831'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-26'::timestamp,
    '10468',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    25,
    NULL,
    NULL,
    150,
    -125,
    1,
    '2025-08',
    'RC',
    'Collected on 09/22/2025',
    'pending',
    '110829'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-26'::timestamp,
    '2536',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    85,
    NULL,
    NULL,
    150,
    -65,
    1,
    '2025-08',
    'RC',
    'Collected on 09/22/2025',
    'pending',
    '#N/A'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-26'::timestamp,
    '11449',
    'FOLLOW UP',
    'DR ORTIZ',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-08',
    'RC',
    'Collected on 09/22/2025',
    'pending',
    '110800'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-26'::timestamp,
    '4936',
    'FOLLOW UP',
    'DR ORTIZ',
    'UHC',
    150,
    NULL,
    NULL,
    150,
    -150,
    1,
    '2025-08',
    'RC',
    'Collected on 09/22/2025',
    'pending',
    '110801'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-26'::timestamp,
    '9351',
    'MENTAL HEALTH',
    'SEAN',
    'BCBS',
    40,
    NULL,
    NULL,
    70,
    -30,
    1,
    '2025-08',
    'RC',
    'Collected on 09/22/2025',
    'pending',
    '110658'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-27'::timestamp,
    '1795',
    'FOLLOW UP',
    'ERIC',
    'AETNA MERITAIN',
    35,
    NULL,
    NULL,
    150,
    -115,
    1,
    '2025-08',
    'RC',
    'Collected on 09/22/2025',
    'pending',
    '110841'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-27'::timestamp,
    '8248',
    'FOLLOW UP',
    'ERIC',
    'AETNA MERITAIN',
    40,
    NULL,
    NULL,
    110,
    -70,
    1,
    '2025-08',
    'RC',
    'Collected on 09/22/2025',
    'pending',
    '110827'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-27'::timestamp,
    '9060',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    20,
    NULL,
    NULL,
    150,
    -130,
    1,
    '2025-08',
    'RC',
    'Collected on 09/22/2025',
    'pending',
    '110849'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-27'::timestamp,
    '9848',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    5,
    NULL,
    NULL,
    150,
    -145,
    1,
    '2025-08',
    'RC',
    'Collected on 09/22/2025',
    'pending',
    '110848'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-27'::timestamp,
    '10814',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    70,
    NULL,
    NULL,
    150,
    -80,
    1,
    '2025-08',
    'RC',
    'Collected on 09/22/2025',
    'pending',
    '110893'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-27'::timestamp,
    '13211',
    'FOLLOW UP',
    'WENDY',
    'UHC',
    80,
    34.12,
    NULL,
    70,
    44.12,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $114.12/BC paid $70 pt paid  $34.12',
    'pending',
    'Reviewed 11-19 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-27'::timestamp,
    '7729',
    'FOLLOW UP',
    'LUZ',
    'BCBS',
    70,
    NULL,
    NULL,
    150,
    -80,
    1,
    '2025-08',
    'RC',
    'Collected on 10/01/2025',
    'pending',
    '111165'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-27'::timestamp,
    '7386',
    'MENTAL HEALTH',
    'SEAN',
    'CIGNA',
    25,
    NULL,
    NULL,
    125,
    -100,
    1,
    '2025-08',
    'RC',
    'Collected on 09/22/2025',
    'pending',
    '110661'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-27'::timestamp,
    '12301',
    'MENTAL HEALTH',
    'SEAN',
    'OPTUM',
    25,
    NULL,
    NULL,
    125,
    -100,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $25 co-pay',
    'pending',
    'Reviewed 11-9 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-28'::timestamp,
    '7796',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    70,
    NULL,
    NULL,
    150,
    -80,
    1,
    '2025-08',
    'RC',
    'Collected on 09/22/2025',
    'pending',
    '110895'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-28'::timestamp,
    '10979',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-08',
    'RC',
    'Collected on 09/22/2025',
    'pending',
    '110896'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-28'::timestamp,
    '9457',
    'PROCEDURE',
    'WENDY',
    'BCBS',
    50,
    NULL,
    NULL,
    100,
    -50,
    1,
    '2025-08',
    'RC',
    'Collected on 10/01/2025',
    'pending',
    '110902'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-28'::timestamp,
    '9207',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    12,
    NULL,
    NULL,
    150,
    -138,
    1,
    '2025-08',
    'RC',
    'Collected on 09/22/2025',
    'pending',
    '110906'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-28'::timestamp,
    '11408',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    70,
    NULL,
    NULL,
    150,
    -80,
    1,
    '2025-08',
    'RC',
    'Collected on 09/22/2025',
    'pending',
    '110905'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-28'::timestamp,
    '8086',
    'FOLLOW UP',
    'WENDY',
    'UHC',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-08',
    'RC',
    'Collected on 09/22/2025',
    'pending',
    '110897'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-28'::timestamp,
    '8702',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    100,
    NULL,
    NULL,
    150,
    -50,
    1,
    '2025-08',
    'RC',
    'Collected on 09/22/2025',
    'pending',
    '110851'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-28'::timestamp,
    '10320',
    'FOLLOW UP',
    'ERIC',
    'UHC',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-08',
    'RC',
    'Collected on 09/22/2025',
    'pending',
    '110617'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-28'::timestamp,
    '2013',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    100,
    NULL,
    NULL,
    150,
    -50,
    1,
    '2025-08',
    'RC',
    'Collected on 09/22/2025',
    'pending',
    '110844'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-28'::timestamp,
    '5650',
    'FOLLOW UP',
    'DR ORTIZ',
    'AETNA',
    20,
    NULL,
    NULL,
    150,
    -130,
    1,
    '2025-08',
    'RC',
    'Collected on 09/22/2025',
    'pending',
    '#N/A'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-28'::timestamp,
    '12605',
    'FOLLOW UP',
    'DR ORTIZ',
    'UHC',
    80,
    NULL,
    NULL,
    70,
    10,
    1,
    '2025-08',
    'RC',
    'Pt paid $10 balance //Collected $70 on 10/01/2025',
    'pending',
    '110812'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-28'::timestamp,
    '2263',
    'FOLLOW UP',
    'LUZ',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-08',
    'RC',
    'Collected on 10/01/2025',
    'pending',
    '110814'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-28'::timestamp,
    '2484',
    'MENTAL HEALTH',
    'SEAN',
    'BCBS',
    10,
    NULL,
    NULL,
    100,
    -90,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $10 co-pay',
    'pending',
    'Reviewed 11-9 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-28'::timestamp,
    '2485',
    'MENTAL HEALTH',
    'SEAN',
    'BCBS',
    10,
    NULL,
    NULL,
    120,
    -110,
    1,
    '2025-08',
    'RC',
    'Collected on 10/01/2025',
    'pending',
    '110663'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-29'::timestamp,
    '3312',
    'FOLLOW UP',
    'ERIC',
    'UMR',
    45,
    NULL,
    NULL,
    150,
    -105,
    1,
    '2025-08',
    'RC',
    'needs to sign',
    'pending',
    '110877'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-29'::timestamp,
    '4866',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-08',
    'RC',
    'Collected on 10/01/2025',
    'pending',
    '110915'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-29'::timestamp,
    '10418',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-08',
    'RC',
    'Collected on 10/01/2025',
    'pending',
    '110869'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-29'::timestamp,
    '9855',
    'FOLLOW UP',
    'WENDY',
    'AETNA',
    25,
    NULL,
    NULL,
    150,
    -125,
    1,
    '2025-08',
    'RC',
    'Collected on 10/01/2025',
    'pending',
    '110922'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-29'::timestamp,
    '12329',
    'FOLLOW UP',
    'WENDY',
    'UHC',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-08',
    'RC',
    'Collected on 10/01/2025',
    'pending',
    '#N/A'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-29'::timestamp,
    '2863',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-08',
    'RC',
    'Collected on 10/01/2025',
    'pending',
    '110927'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-29'::timestamp,
    '1761',
    'FOLLOW UP',
    'WENDY',
    'UHC',
    75,
    NULL,
    NULL,
    150,
    -75,
    1,
    '2025-08',
    'RC',
    'Collected on 10/01/2025',
    'pending',
    '110918'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-29'::timestamp,
    '3437',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    100,
    NULL,
    NULL,
    150,
    -50,
    1,
    '2025-08',
    'RC',
    'Collected on 10/01/2025',
    'pending',
    '110909'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-29'::timestamp,
    '2074',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    100,
    NULL,
    NULL,
    150,
    -50,
    1,
    '2025-08',
    'RC',
    'Collected on 10/01/2025',
    'pending',
    '110910'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-29'::timestamp,
    '2246',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    25,
    NULL,
    NULL,
    125,
    -100,
    1,
    '2025-08',
    'RC',
    'EOB rcvd $25 co-pay',
    'pending',
    'Reviewed 11-9 MV'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-29'::timestamp,
    '9782',
    'MENTAL HEALTH',
    'SEAN',
    'BCBS',
    25,
    NULL,
    NULL,
    150,
    -125,
    1,
    '2025-08',
    'RC',
    'Collected on 10/01/2025',
    'pending',
    '110749'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-29'::timestamp,
    '944',
    'MENTAL HEALTH',
    'SEAN',
    'BCBS',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-08',
    'RC',
    'Pending',
    'pending',
    '#N/A'
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-08-29'::timestamp,
    '10605',
    'FOLLOW UP',
    'WENDY',
    'UMR',
    NULL,
    109.18,
    NULL,
    150,
    -40.82,
    1,
    '2025-08',
    'MV',
    'EOB rcvd $109.18/Collect BC/$19.18 Pt balance',
    'pending',
    'Reviewed 11-19 MV'
);

COMMIT;
