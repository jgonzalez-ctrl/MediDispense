-- Billing Data Import
-- Generated from: attached_assets/listado_1763755264505.csv
-- Total records: 282

BEGIN;

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-02'::timestamp,
    '7977',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-09',
    'RC',
    'Collected on 09/03/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-02'::timestamp,
    '13668',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    75,
    NULL,
    NULL,
    150,
    -75,
    1,
    '2025-09',
    'RC',
    'Collected on 09/03/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-02'::timestamp,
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
    '2025-09',
    'RC',
    'Collected on 09/03/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-02'::timestamp,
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
    '2025-09',
    'RC',
    'Collected on 09/03/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-02'::timestamp,
    '3794',
    'MENTAL HEALTH',
    'SEAN',
    'BCBS',
    85,
    NULL,
    NULL,
    150,
    -65,
    1,
    '2025-09',
    'RC',
    'Collected on 09/03/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-03'::timestamp,
    '11970',
    'FOLLOW UP',
    'ERIC',
    'AETNA',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-09',
    'RC',
    'Gravie insurance',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-03'::timestamp,
    '7702',
    'FOLLOW UP',
    'ERIC',
    'UHC',
    75,
    NULL,
    NULL,
    150,
    -75,
    1,
    '2025-09',
    'RC',
    NULL,
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-03'::timestamp,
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
    '2025-09',
    'RC',
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-03'::timestamp,
    '9162',
    'FOLLOW UP',
    'WENDY',
    'AETNA',
    30,
    NULL,
    NULL,
    150,
    -120,
    1,
    '2025-09',
    'RC',
    NULL,
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-03'::timestamp,
    '11902',
    'SICK VISIT',
    'WENDY',
    'BCBS',
    NULL,
    72.74,
    NULL,
    150,
    -77.26,
    1,
    '2025-09',
    'RC',
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-03'::timestamp,
    '13688',
    'FOLLOW UP',
    'LUZ',
    'BCBS',
    30,
    NULL,
    NULL,
    150,
    -120,
    1,
    '2025-09',
    'RC',
    NULL,
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-03'::timestamp,
    '12605',
    'MENTAL HEALTH',
    'SEAN',
    'UHC',
    15,
    NULL,
    NULL,
    150,
    -135,
    1,
    '2025-09',
    'RC',
    NULL,
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-03'::timestamp,
    '8090',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-09',
    'RC',
    NULL,
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-04'::timestamp,
    '1392',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    NULL,
    82.51,
    NULL,
    150,
    -67.49,
    1,
    '2025-09',
    'RC',
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-04'::timestamp,
    '9372',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    NULL,
    24.87,
    NULL,
    150,
    -125.13,
    1,
    '2025-09',
    'RC',
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-04'::timestamp,
    '8905',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    75,
    NULL,
    NULL,
    150,
    -75,
    1,
    '2025-09',
    'RC',
    NULL,
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-04'::timestamp,
    '13668',
    'MENTAL HEALTH',
    'SEAN',
    'BCBS',
    75,
    NULL,
    NULL,
    150,
    -75,
    1,
    '2025-09',
    'RC',
    'Collected on 10/01/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-04'::timestamp,
    '8939',
    'FOLLOW UP',
    'WENDY',
    'UHC',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-09',
    'RC',
    NULL,
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-04'::timestamp,
    '10318',
    'FOLLOW UP',
    'WENDY',
    'UHC',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-09',
    'RC',
    NULL,
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-04'::timestamp,
    '4421',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    35,
    NULL,
    NULL,
    150,
    -115,
    1,
    '2025-09',
    'RC',
    NULL,
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-04'::timestamp,
    '3196',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    70,
    NULL,
    NULL,
    150,
    -80,
    1,
    '2025-09',
    'RC',
    NULL,
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-04'::timestamp,
    '8072',
    'MENTAL HEALTH',
    'VICKY',
    'BCBS',
    1,
    NULL,
    NULL,
    150,
    -149,
    1,
    '2025-09',
    'RC',
    NULL,
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-04'::timestamp,
    '4732',
    'SICK VISIT',
    'ERIC',
    'BCBS',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-09',
    'RC',
    NULL,
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-04'::timestamp,
    '12165',
    'SICK VISIT',
    'WENDY',
    'BCBS',
    70,
    NULL,
    NULL,
    150,
    -80,
    1,
    '2025-09',
    'RC',
    NULL,
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-04'::timestamp,
    '13601',
    'FOLLOW UP',
    'WENDY',
    'UHC',
    100,
    NULL,
    NULL,
    150,
    -50,
    1,
    '2025-09',
    'RC',
    NULL,
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-04'::timestamp,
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
    '2025-09',
    'RC',
    NULL,
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-04'::timestamp,
    '12408',
    'MENTAL HEALTH',
    'VICKY',
    'BCBS',
    1,
    NULL,
    NULL,
    150,
    -149,
    1,
    '2025-09',
    'RC',
    NULL,
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-04'::timestamp,
    '12679',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-09',
    'RC',
    NULL,
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-04'::timestamp,
    '1819',
    'FOLLOW UP',
    'ERIC',
    'UMR',
    NULL,
    NULL,
    40,
    150,
    -110,
    1,
    '2025-09',
    'RC',
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-05'::timestamp,
    '3346',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-09',
    'RC',
    'Collected on 10/01/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-05'::timestamp,
    '12480',
    NULL,
    'VICKY',
    'AETNA',
    25,
    NULL,
    NULL,
    150,
    -125,
    1,
    '2025-09',
    'RC',
    'Collected on 10/01/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-08'::timestamp,
    '605',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    10,
    NULL,
    NULL,
    150,
    -140,
    1,
    '2025-09',
    'RC',
    'Collected on 10/01/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-08'::timestamp,
    '8075',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    100,
    NULL,
    NULL,
    150,
    -50,
    1,
    '2025-09',
    'RC',
    'Collected on 10/01/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-08'::timestamp,
    '4450',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    75,
    NULL,
    NULL,
    150,
    -75,
    1,
    '2025-09',
    'RC',
    'Collected on 10/01/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-08'::timestamp,
    '3714',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    100,
    NULL,
    NULL,
    150,
    -50,
    1,
    '2025-09',
    'RC',
    'Collected on 10/01/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-08'::timestamp,
    '9644',
    'FOLLOW UP',
    'ERIC',
    'UHC',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-09',
    'RC',
    'Collected on 10/01/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-08'::timestamp,
    '8985',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    100,
    NULL,
    NULL,
    150,
    -50,
    1,
    '2025-09',
    'RC',
    'Collected on 10/01/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-08'::timestamp,
    '3404',
    'SICK VISIT',
    'WENDY',
    'BCBS',
    10,
    NULL,
    NULL,
    150,
    -140,
    1,
    '2025-09',
    'RC',
    'Collected on 10/01/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-08'::timestamp,
    '12946',
    'FOLLOW UP',
    'WENDY',
    'AETNA',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-09',
    'RC',
    'Collected on 10/08/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-08'::timestamp,
    '4686',
    'SICK VISIT',
    'DR ORTIZ',
    'UMR',
    65,
    NULL,
    NULL,
    150,
    -85,
    1,
    '2025-09',
    'RC',
    'Needs to sign',
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-08'::timestamp,
    '11264',
    'FOLLOW UP',
    'DR ORTIZ',
    'BCBS',
    30,
    NULL,
    NULL,
    150,
    -120,
    1,
    '2025-09',
    'RC',
    'Collected on 10/08/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-08'::timestamp,
    '9351',
    'MENTAL HEALTH',
    'SEAN',
    'BCBS',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-09',
    'RC',
    'Collected on 10/08/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-08'::timestamp,
    '1056',
    'MENTAL HEALTH',
    'SEAN',
    'CIGNA',
    20,
    NULL,
    NULL,
    150,
    -130,
    1,
    '2025-09',
    'RC',
    'Collected on 10/08/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-08'::timestamp,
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
    '2025-09',
    'RC',
    'Collected on 10/08/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-08'::timestamp,
    '7891',
    'MENTAL HEALTH',
    'VICKY',
    'BCBS',
    1,
    NULL,
    NULL,
    150,
    -149,
    1,
    '2025-09',
    'RC',
    'Collected on 10/08/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-08'::timestamp,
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
    '2025-09',
    'RC',
    'Collected on 10/08/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-09'::timestamp,
    '1618',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    100,
    NULL,
    NULL,
    150,
    -50,
    1,
    '2025-09',
    'RC',
    'Collected on 10/08/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-09'::timestamp,
    '9354',
    'FOLLOW UP',
    'ERIC',
    'AETNA',
    NULL,
    NULL,
    50,
    150,
    -100,
    1,
    '2025-09',
    'RC',
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-09'::timestamp,
    '3401',
    'FOLLOW UP',
    'ERIC',
    'AETNA',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-09',
    'RC',
    'Collected on 10/08/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-09'::timestamp,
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
    '2025-09',
    'RC',
    'Collected on 10/08/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-09'::timestamp,
    '4351',
    'FOLLOW UP',
    'DR ORTIZ',
    'HUMANA',
    10,
    NULL,
    NULL,
    150,
    -140,
    1,
    '2025-09',
    'RC',
    'Collected on 10/08/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-09'::timestamp,
    '12343',
    'MENTAL HEALTH',
    'SEAN',
    'BCBS',
    15,
    NULL,
    NULL,
    135,
    -120,
    1,
    '2025-09',
    'RC',
    'Waiting  for Mili',
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-09'::timestamp,
    '9654',
    'MENTAL HEALTH',
    'SEAN',
    'BCBS',
    1,
    NULL,
    NULL,
    150,
    -149,
    1,
    '2025-09',
    'RC',
    'Collected on 10/08/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-09'::timestamp,
    '10318',
    'MENTAL HEALTH',
    'VICKY',
    'UHC',
    40,
    NULL,
    NULL,
    110,
    -70,
    1,
    '2025-09',
    'RC',
    'Collected on 10/08/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-09'::timestamp,
    '12581',
    'MENTAL HEALTH',
    'VICKY',
    'BCBS',
    30,
    NULL,
    NULL,
    150,
    -120,
    1,
    '2025-09',
    'RC',
    'Collected on 10/08/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-09'::timestamp,
    '3401',
    'MENTAL HEALTH',
    'VICKY',
    'AETNA',
    50,
    NULL,
    NULL,
    100,
    -50,
    1,
    '2025-09',
    'RC',
    'Collected on 10/08/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-10'::timestamp,
    '13435',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-09',
    'RC',
    'Collected on 10/08/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-10'::timestamp,
    '5430',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    45,
    NULL,
    NULL,
    150,
    -105,
    1,
    '2025-09',
    'RC',
    'Collected on 10/08/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-10'::timestamp,
    '2177',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-09',
    'RC',
    'Collected on 10/08/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-10'::timestamp,
    '10524',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    5,
    NULL,
    NULL,
    150,
    -145,
    1,
    '2025-09',
    'RC',
    'Collected on 10/09/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-10'::timestamp,
    '9678',
    'FOLLOW UP',
    'WENDY',
    'UHC',
    125,
    NULL,
    NULL,
    150,
    -25,
    1,
    '2025-09',
    'RC',
    'Collected on 10/09/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-10'::timestamp,
    '13542',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-09',
    'RC',
    'Collected on 10/08/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-10'::timestamp,
    '11935',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-09',
    'RC',
    'Collected on 10/09/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-10'::timestamp,
    '13461',
    'FOLLOW UP',
    'WENDY',
    'AETNA',
    80,
    NULL,
    NULL,
    150,
    -70,
    1,
    '2025-09',
    'RC',
    'Needs to sign',
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-10'::timestamp,
    '13295',
    'FOLLOW UP',
    'DR ORTIZ',
    'AETNA',
    80,
    NULL,
    NULL,
    150,
    -70,
    1,
    '2025-09',
    'RC',
    'Pt paid',
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-10'::timestamp,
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
    '2025-09',
    'RC',
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-11'::timestamp,
    '5263',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-09',
    'RC',
    'Collected on 10/09/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-11'::timestamp,
    '10848',
    'FOLLOW UP',
    'ERIC',
    'UMR',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-09',
    'RC',
    'Collected on 10/09/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-11'::timestamp,
    '5224',
    'SICK VISIT',
    'ERIC',
    'BCBS',
    100,
    NULL,
    NULL,
    150,
    -50,
    1,
    '2025-09',
    'RC',
    'Collected on 10/09/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-11'::timestamp,
    '2698',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-09',
    'RC',
    'Collected on 10/09/2025',
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-11'::timestamp,
    '2606',
    'SICK VISIT',
    'ERIC',
    'AETNA',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-09',
    'RC',
    'Collected on 10/09/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-11'::timestamp,
    '1864',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-09',
    'RC',
    'Needs to sign',
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-11'::timestamp,
    '1922',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-09',
    'RC',
    'Collected on 10/09/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-11'::timestamp,
    '9216',
    'FOLLOW UP',
    'WENDY',
    'AETNA',
    30,
    NULL,
    NULL,
    150,
    -120,
    1,
    '2025-09',
    'RC',
    'Collected on 10/09/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-11'::timestamp,
    '9095',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    65,
    NULL,
    NULL,
    150,
    -85,
    1,
    '2025-09',
    'RC',
    'Needs to sign',
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-11'::timestamp,
    '3637',
    'FOLLOW UP',
    'DR ORTIZ',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-09',
    'RC',
    'Collected on 10/09/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-11'::timestamp,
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
    '2025-09',
    'RC',
    'Collected on 10/09/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-11'::timestamp,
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
    '2025-09',
    'RC',
    'Collected on 10/09/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-11'::timestamp,
    '9612',
    'MENTAL HEALTH',
    'VICKY',
    'BCBS',
    5,
    NULL,
    NULL,
    150,
    -145,
    1,
    '2025-09',
    'RC',
    'Collected on 10/09/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-11'::timestamp,
    '7393',
    'MENTAL HEALTH',
    'VICKY',
    'AETNA',
    NULL,
    102.94,
    NULL,
    150,
    -47.06,
    1,
    '2025-09',
    'RC',
    'EOB rcvd $102.94 deductible',
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-11'::timestamp,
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
    '2025-09',
    'RC',
    'Collected on 10/09/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-12'::timestamp,
    '673',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-09',
    'RC',
    'Collected on 10/09/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-12'::timestamp,
    '5265',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-09',
    'RC',
    'Collected on 10/09/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-12'::timestamp,
    '1453',
    'SICK VISIT',
    'ERIC',
    'BCBS',
    20,
    NULL,
    NULL,
    150,
    -130,
    1,
    '2025-09',
    'RC',
    'Collected on 10/09/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-12'::timestamp,
    '8534',
    'FOLLOW UP',
    'WENDY',
    'AETNA',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-09',
    'RC',
    'Collected on 10/09/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-12'::timestamp,
    '12799',
    'FOLLOW UP',
    'WENDY',
    'AETNA MERITIAN',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-09',
    'RC',
    'Collected on 10/09/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-12'::timestamp,
    '4922',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    5,
    NULL,
    NULL,
    150,
    -145,
    1,
    '2025-09',
    'RC',
    'Collected on 10/09/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-12'::timestamp,
    '5336',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    25,
    NULL,
    NULL,
    150,
    -125,
    1,
    '2025-09',
    'RC',
    'Collected on 10/09/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-12'::timestamp,
    '5564',
    'FOLLOW UP',
    'LUZ',
    'BCBS',
    70,
    NULL,
    NULL,
    150,
    -80,
    1,
    '2025-09',
    'RC',
    'Collected on 10/09/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-12'::timestamp,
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
    '2025-09',
    'RC',
    'Collected on 10/09/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-12'::timestamp,
    '8086',
    'MENTAL HEALTH',
    'VICKY',
    'UHC',
    20,
    NULL,
    NULL,
    150,
    -130,
    1,
    '2025-09',
    'RC',
    'Collected on 10/09/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-15'::timestamp,
    '5876',
    'SICK VISIT',
    'LUZ',
    'BCBS',
    20,
    NULL,
    NULL,
    150,
    -130,
    1,
    '2025-09',
    'RC',
    'Collected on 10/09/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-15'::timestamp,
    '13754',
    'FOLLOW UP',
    'LUZ',
    'BCBS',
    10,
    NULL,
    NULL,
    150,
    -140,
    1,
    '2025-09',
    'RC',
    'Collected on 10/09/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-15'::timestamp,
    '13660',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    25,
    NULL,
    NULL,
    125,
    -100,
    1,
    '2025-09',
    'RC',
    'Collected on 10/09/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-15'::timestamp,
    '1000',
    'FOLLOW UP',
    'ERIC',
    'HUMANA',
    65,
    NULL,
    NULL,
    150,
    -85,
    1,
    '2025-09',
    'RC',
    'Collected on 10/09/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-15'::timestamp,
    '3702',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    10,
    NULL,
    NULL,
    150,
    -140,
    1,
    '2025-09',
    'RC',
    'Collected on 10/09/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-15'::timestamp,
    '8719',
    'FOLLOW UP',
    'ERIC',
    'UMR',
    NULL,
    NULL,
    40,
    150,
    -110,
    1,
    '2025-09',
    'RC',
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-15'::timestamp,
    '7525',
    'FOLLOW UP',
    'WENDY',
    'AETNA',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-09',
    'RC',
    'Collected on 10/09/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-15'::timestamp,
    '8284',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    70,
    NULL,
    NULL,
    150,
    -80,
    1,
    '2025-09',
    'RC',
    'Collected on 10/09/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-15'::timestamp,
    '7727',
    'FOLLOW UP',
    'DR ORTIZ',
    'UMR',
    NULL,
    NULL,
    27.5,
    150,
    -122.5,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-15'::timestamp,
    '8665',
    'FOLLOW UP',
    'DR ORTIZ',
    'BCBS',
    NULL,
    64.7,
    NULL,
    150,
    -85.3,
    1,
    '2025-09',
    'RC',
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-15'::timestamp,
    '5424',
    'MENTAL HEALTH',
    'VICKY',
    'BCBS',
    5,
    NULL,
    NULL,
    150,
    -145,
    1,
    '2025-09',
    'RC',
    'Collected on 10/09/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-15'::timestamp,
    '937',
    'MENTAL HEALTH',
    'VICKY',
    'UHC',
    NULL,
    110.3,
    NULL,
    150,
    -39.7,
    1,
    '2025-09',
    'RC',
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-15'::timestamp,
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
    '2025-09',
    'RC',
    'Collected on 10/09/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-16'::timestamp,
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
    '2025-09',
    'RC',
    'Collected on 10/09/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-16'::timestamp,
    '4732',
    'MENTAL HEALTH',
    'VICKY',
    'BCBS',
    NULL,
    60,
    NULL,
    100,
    -40,
    1,
    '2025-09',
    'RC',
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-16'::timestamp,
    '13763',
    'FOLLOW UP',
    'LUZ',
    'BCBS',
    20,
    NULL,
    NULL,
    150,
    -130,
    1,
    '2025-09',
    'RC',
    'Collected on 10/09/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-16'::timestamp,
    '10557',
    'SICK VISIT',
    'LUZ',
    'BCBS',
    35,
    NULL,
    NULL,
    150,
    -115,
    1,
    '2025-09',
    'RC',
    'Collected on 10/09/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-16'::timestamp,
    '5385',
    'FOLLOW UP',
    'ERIC',
    'HUMANA',
    5,
    NULL,
    NULL,
    150,
    -145,
    1,
    '2025-09',
    'RC',
    'Collected on 10/09/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-16'::timestamp,
    '8882',
    'FOLLOW UP',
    'ERIC',
    'AETNA',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-09',
    'RC',
    'Collected on 10/13/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-16'::timestamp,
    '7835',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    35,
    NULL,
    NULL,
    150,
    -115,
    1,
    '2025-09',
    'RC',
    'Collected on 10/15/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-16'::timestamp,
    '2370',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    100,
    NULL,
    NULL,
    150,
    -50,
    1,
    '2025-09',
    'RC',
    'Collected on 10/15/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-16'::timestamp,
    '3413',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-09',
    'RC',
    'Collected on 10/15/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-16'::timestamp,
    '1685',
    'SICK VISIT',
    'WENDY',
    'UMR',
    NULL,
    109.68,
    NULL,
    150,
    -40.32,
    1,
    '2025-09',
    'RC',
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-16'::timestamp,
    '10222',
    'FOLLOW UP',
    'WENDY',
    'UHC',
    NULL,
    NULL,
    40,
    150,
    -110,
    1,
    '2025-09',
    'RC',
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-16'::timestamp,
    '1607',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-09',
    'RC',
    'Collected on 10/15/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-16'::timestamp,
    '11616',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    NULL,
    61.22,
    NULL,
    150,
    -88.78,
    1,
    '2025-09',
    'RC',
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-16'::timestamp,
    '1303',
    'FOLLOW UP',
    'DR ORTIZ',
    'AETNA',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-09',
    'RC',
    'Collected on 10/16/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-16'::timestamp,
    '999',
    'FOLLOW UP',
    'DR ORTIZ',
    'BCBS',
    NULL,
    NULL,
    20,
    150,
    -130,
    1,
    '2025-09',
    'RC',
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-16'::timestamp,
    '1626',
    'FOLLOW UP',
    'DR ORTIZ',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-09',
    'RC',
    'Collected on 10/16/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-16'::timestamp,
    '615',
    'FOLLOW UP',
    'DR ORTIZ',
    'BCBS',
    NULL,
    NULL,
    40,
    150,
    -110,
    1,
    '2025-09',
    'RC',
    'Needs to sign',
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-16'::timestamp,
    '3016',
    'FOLLOW UP',
    'DR ORTIZ',
    'BCBS',
    5,
    NULL,
    NULL,
    150,
    -145,
    1,
    '2025-09',
    'RC',
    'Collected on 10/16/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-16'::timestamp,
    '12047',
    'FOLLOW UP',
    'DR ORTIZ',
    'BCBS',
    20,
    NULL,
    NULL,
    150,
    -130,
    1,
    '2025-09',
    'RC',
    'Collected on 10/16/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-16'::timestamp,
    '4348',
    'FOLLOW UP',
    'DR ORTIZ',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-09',
    'RC',
    'Collected on 10/16/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-17'::timestamp,
    '13048',
    'FOLLOW UP',
    'ERIC',
    'UHC',
    30,
    NULL,
    NULL,
    150,
    -120,
    1,
    '2025-09',
    'RC',
    'Collected on 10/16/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-17'::timestamp,
    '2177',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    60,
    NULL,
    NULL,
    90,
    -30,
    1,
    '2025-09',
    'RC',
    'Collected on 10/16/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-17'::timestamp,
    '13176',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    NULL,
    NULL,
    40,
    150,
    -110,
    1,
    '2025-09',
    'RC',
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-17'::timestamp,
    '4732',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    NULL,
    NULL,
    55.02,
    40,
    15.02,
    1,
    '2025-09',
    'RC',
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-17'::timestamp,
    '8991',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-09',
    'RC',
    'Collected on 10/17/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-17'::timestamp,
    '2216',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-09',
    'RC',
    'Collected on 10/17/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-17'::timestamp,
    '11824',
    'FOLLOW UP',
    'ERIC',
    'UHC',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-09',
    'RC',
    'Collected on 10/17/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-17'::timestamp,
    '7843',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    12,
    NULL,
    NULL,
    150,
    -138,
    1,
    '2025-09',
    'RC',
    'Collected on 10/17/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-17'::timestamp,
    '11979',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    NULL,
    NULL,
    40,
    150,
    -110,
    1,
    '2025-09',
    'RC',
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-17'::timestamp,
    '10970',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    NULL,
    NULL,
    40,
    150,
    -110,
    1,
    '2025-09',
    'RC',
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-17'::timestamp,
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
    '2025-09',
    'RC',
    'Collected on 10/17/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-17'::timestamp,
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
    '2025-09',
    'RC',
    'Collected on 10/17/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-17'::timestamp,
    '10875',
    'MENTAL HEALTH',
    'VICKY',
    'BCBS',
    10,
    NULL,
    NULL,
    150,
    -140,
    1,
    '2025-09',
    'RC',
    'Collected on 10/17/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-18'::timestamp,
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
    '2025-09',
    'RC',
    'Collected on 10/17/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-18'::timestamp,
    '9681',
    'FOLLOW UP',
    'ERIC',
    'UHC',
    35,
    NULL,
    NULL,
    150,
    -115,
    1,
    '2025-09',
    'RC',
    'Collected on 10/17/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-18'::timestamp,
    '719',
    'FOLLOW UP',
    'ERIC',
    'HUMANA',
    10,
    NULL,
    NULL,
    150,
    -140,
    1,
    '2025-09',
    'RC',
    'Collected on 10/17/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-18'::timestamp,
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
    '2025-09',
    'RC',
    'Collected on 10/17/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-18'::timestamp,
    '13756',
    'PROCEDURE',
    'WENDY',
    'UMR',
    70,
    NULL,
    NULL,
    150,
    -80,
    1,
    '2025-09',
    'RC',
    'Collected on 10/17/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-18'::timestamp,
    '12262',
    'FOLLOW UP',
    'WENDY',
    'UHC',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-09',
    'RC',
    'Collected on 10/17/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-18'::timestamp,
    '1274',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    20,
    NULL,
    NULL,
    150,
    -130,
    1,
    '2025-09',
    'RC',
    'Collected on 10/17/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-18'::timestamp,
    '3968',
    'FOLLOW UP',
    'WENDY',
    'UHC',
    80,
    NULL,
    NULL,
    150,
    -70,
    1,
    '2025-09',
    'RC',
    'Collected on 10/17/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-18'::timestamp,
    '11387',
    'FOLLOW UP',
    'WENDY',
    'UHC',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-09',
    'RC',
    'Collected on 10/17/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-18'::timestamp,
    '1141',
    'FOLLOW UP',
    'DR ORTIZ',
    'BCBS',
    20,
    NULL,
    NULL,
    150,
    -130,
    1,
    '2025-09',
    'RC',
    'Collected on 10/17/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-18'::timestamp,
    '3836',
    'FOLLOW UP',
    'DR ORTIZ',
    'BCBS',
    20,
    NULL,
    NULL,
    150,
    -130,
    1,
    '2025-09',
    'RC',
    'Collected on 10/17/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-18'::timestamp,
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
    '2025-09',
    'RC',
    'Collected on 10/17/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-19'::timestamp,
    '4339',
    'SICK VISIT',
    'LUZ',
    'BCBS',
    5,
    NULL,
    NULL,
    150,
    -145,
    1,
    '2025-09',
    'RC',
    'Collected on 10/17/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-19'::timestamp,
    '12530',
    'FOLLOW UP',
    'LUZ',
    'BCBS',
    NULL,
    96.64,
    NULL,
    150,
    -53.36,
    1,
    '2025-09',
    'RC',
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-19'::timestamp,
    '12994',
    'FOLLOW UP',
    'ERIC',
    'AETNA MERITAIN',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-09',
    'RC',
    'Collected on 10/21/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-19'::timestamp,
    '10218',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-09',
    'RC',
    'Collected on 10/21/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-19'::timestamp,
    '3052',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    75,
    NULL,
    NULL,
    150,
    -75,
    1,
    '2025-09',
    'RC',
    'Collected on 10/21/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-19'::timestamp,
    '7758',
    'FOLLOW UP',
    'WENDY',
    'AETNA MERITAIN',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-09',
    'RC',
    'Collected on 10/21/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-19'::timestamp,
    '4100',
    'FOLLOW UP',
    'WENDY',
    'AETNA',
    NULL,
    NULL,
    60,
    150,
    -90,
    1,
    '2025-09',
    'RC',
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-19'::timestamp,
    '8086',
    'FOLLOW UP',
    'WENDY',
    'UHC',
    40,
    NULL,
    NULL,
    130,
    -90,
    1,
    '2025-09',
    'RC',
    'Collected on 10/21/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-19'::timestamp,
    '12431',
    'FOLLOW UP',
    'WENDY',
    'AETNA',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-09',
    'RC',
    'Collected on 10/21/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-19'::timestamp,
    '12428',
    'FOLLOW UP',
    'LUZ',
    'AETNA',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-09',
    'RC',
    'Collected on 10/21/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-19'::timestamp,
    '13601',
    'FOLLOW UP',
    'LUZ',
    'UHC',
    100,
    NULL,
    NULL,
    50,
    50,
    1,
    '2025-09',
    'RC',
    'Pt owes a $50 balance',
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-22'::timestamp,
    '13735',
    'SICK VISIT',
    'LUZ',
    'UHC',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-09',
    'RC',
    'Collected on 10/21/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-22'::timestamp,
    '9782',
    'FOLLOW UP',
    'LUZ',
    'BCBS',
    25,
    NULL,
    NULL,
    125,
    -100,
    1,
    '2025-09',
    'RC',
    'Collected on 10/21/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-22'::timestamp,
    '10494',
    'SICK VISIT',
    'LUZ',
    'BCBS',
    20,
    NULL,
    NULL,
    150,
    -130,
    1,
    '2025-09',
    'RC',
    'Collected on 10/21/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-22'::timestamp,
    '13754',
    'SICK VISIT',
    'LUZ',
    'BCBS',
    10,
    NULL,
    NULL,
    140,
    -130,
    1,
    '2025-09',
    'RC',
    'Collected on 10/21/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-22'::timestamp,
    '2606',
    'FOLLOW UP',
    'ERIC',
    'AETNA',
    40,
    NULL,
    NULL,
    110,
    -70,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-22'::timestamp,
    '13000',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    25,
    NULL,
    NULL,
    150,
    -125,
    1,
    '2025-09',
    'RC',
    'Needs to sign//sent consent on 10/22/2025',
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-22'::timestamp,
    '1045',
    'FOLLOW UP',
    'WENDY',
    'UMR',
    25,
    NULL,
    NULL,
    150,
    -125,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-22'::timestamp,
    '10524',
    'SICK VISIT',
    'ERIC',
    'BCBS',
    5,
    NULL,
    NULL,
    145,
    -140,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-22'::timestamp,
    '3661',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    5,
    NULL,
    NULL,
    150,
    -145,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-22'::timestamp,
    '3794',
    'SICK VISIT',
    'ERIC',
    'BCBS',
    100,
    NULL,
    NULL,
    65,
    35,
    1,
    '2025-09',
    'RC',
    'Pt owes $35 balance',
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-22'::timestamp,
    '2867',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-22'::timestamp,
    '4128',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    NULL,
    91.44,
    NULL,
    150,
    -58.56,
    1,
    '2025-09',
    'RC',
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-22'::timestamp,
    '4852',
    'FOLLOW UP',
    'WENDY',
    'UHC',
    NULL,
    NULL,
    40,
    150,
    -110,
    1,
    '2025-09',
    'RC',
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-22'::timestamp,
    '1755',
    'FOLLOW UP',
    'WENDY',
    'UHC',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-22'::timestamp,
    '8074',
    'FOLLOW UP',
    'DR ORTIZ',
    'BCBS',
    NULL,
    NULL,
    100,
    150,
    -50,
    1,
    '2025-09',
    'RC',
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-22'::timestamp,
    '12646',
    'FOLLOW UP',
    'DR ORTIZ',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-22'::timestamp,
    '7489',
    'FOLLOW UP',
    'DR ORTIZ',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-22'::timestamp,
    '3507',
    'FOLLOW UP',
    'DR ORTIZ',
    'UMR',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-22'::timestamp,
    '7891',
    'MENTAL HEALTH',
    'VICKY',
    'BCBS',
    1,
    NULL,
    NULL,
    149,
    -148,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-22'::timestamp,
    '2041',
    'MENTAL HEALTH',
    'VICKY',
    'AETNA',
    35,
    NULL,
    NULL,
    115,
    -80,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-22'::timestamp,
    '2288',
    'MENTAL HEALTH',
    'VICKY',
    'BCBS',
    5,
    NULL,
    NULL,
    150,
    -145,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-23'::timestamp,
    '6655',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-23'::timestamp,
    '2543',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-23'::timestamp,
    '10461',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    70,
    NULL,
    NULL,
    150,
    -80,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-23'::timestamp,
    '12587',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    100,
    NULL,
    NULL,
    150,
    -50,
    1,
    '2025-09',
    'RC',
    'collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-23'::timestamp,
    '1391',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    80,
    NULL,
    NULL,
    150,
    -70,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-23'::timestamp,
    '3613',
    'FOLLOW UP',
    'ERIC',
    'UHC',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-23'::timestamp,
    '1926',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    NULL,
    NULL,
    40,
    150,
    -110,
    1,
    '2025-09',
    'RC',
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-23'::timestamp,
    '13751',
    'FOLLOW UP',
    'WENDY',
    'AETNA',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-09',
    'RC',
    'needs to sign/Consent sent on 10/22/2025',
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-23'::timestamp,
    '12770',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    70,
    NULL,
    NULL,
    150,
    -80,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-23'::timestamp,
    '11808',
    'FOLLOW UP',
    'WENDY',
    'UMR',
    70,
    NULL,
    NULL,
    150,
    -80,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-23'::timestamp,
    '10980',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    NULL,
    91.44,
    NULL,
    150,
    -58.56,
    1,
    '2025-09',
    'RC',
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-23'::timestamp,
    '8334',
    'FOLLOW UP',
    'WENDY',
    'UHC',
    NULL,
    NULL,
    20,
    150,
    -130,
    1,
    '2025-09',
    'RC',
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-23'::timestamp,
    '1888',
    'FOLLOW UP',
    'DR ORTIZ',
    'UHC',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-23'::timestamp,
    '889',
    'FOLLOW UP',
    'DR ORTIZ',
    'BCBS',
    5,
    NULL,
    NULL,
    150,
    -145,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-23'::timestamp,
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
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-23'::timestamp,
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
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-23'::timestamp,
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
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-23'::timestamp,
    '1444',
    'MENTAL HEALTH',
    'VICKY',
    'BCBS',
    5,
    NULL,
    NULL,
    150,
    -145,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-23'::timestamp,
    '6381',
    'FOLLOW UP',
    'LUZ',
    'BCBS',
    10,
    NULL,
    NULL,
    150,
    -140,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-23'::timestamp,
    '13088',
    'FOLLOW UP',
    'LUZ',
    'SISCO',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-09',
    'RC',
    'needs to sign',
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-24'::timestamp,
    '8985',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    100,
    NULL,
    NULL,
    50,
    50,
    1,
    '2025-09',
    'RC',
    'Pt paid $50',
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-24'::timestamp,
    '2345',
    'FOLLOW UP',
    'LUZ',
    'BCBS',
    NULL,
    NULL,
    60,
    150,
    -90,
    1,
    '2025-09',
    'RC',
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-24'::timestamp,
    '605',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    10,
    NULL,
    NULL,
    140,
    -130,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-24'::timestamp,
    '11628',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-24'::timestamp,
    '11847',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-24'::timestamp,
    '3206',
    'SICK VISIT',
    'WENDY',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-24'::timestamp,
    '13253',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-24'::timestamp,
    '1034',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    20,
    NULL,
    NULL,
    150,
    -130,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-24'::timestamp,
    '2177',
    'MENTAL HEALTH',
    'VICKY',
    'BCBS',
    60,
    NULL,
    NULL,
    30,
    30,
    1,
    '2025-09',
    'RC',
    'Pt owes $30 from this visit.',
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-25'::timestamp,
    '2049',
    'FOLLOW UP',
    'LUZ',
    'BCBS',
    5,
    NULL,
    NULL,
    150,
    -145,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-25'::timestamp,
    '8951',
    'FOLLOW UP',
    'LUZ',
    'AETNA MERITAIN',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-25'::timestamp,
    '12162',
    'FOLLOW UP',
    'LUZ',
    'AETNA',
    80,
    NULL,
    NULL,
    150,
    -70,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-25'::timestamp,
    '3586',
    'FOLLOW UP',
    'ERIC',
    'UHC',
    NULL,
    NULL,
    20,
    150,
    -130,
    1,
    '2025-09',
    'RC',
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-25'::timestamp,
    '1089',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-09',
    'RC',
    'Needs to sign',
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-25'::timestamp,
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
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-25'::timestamp,
    '9950',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-25'::timestamp,
    '2979',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    65,
    NULL,
    NULL,
    150,
    -85,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-25'::timestamp,
    '9855',
    'SICK VISIT',
    'WENDY',
    'AETNA',
    25,
    NULL,
    NULL,
    150,
    -125,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-25'::timestamp,
    '9173',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    5,
    NULL,
    NULL,
    150,
    -145,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-25'::timestamp,
    '7579',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    5,
    NULL,
    NULL,
    150,
    -145,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-25'::timestamp,
    '4922',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    5,
    NULL,
    NULL,
    145,
    -140,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-25'::timestamp,
    '8535',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-09',
    'RC',
    'Needs to sign/Sent on 10/22/2025',
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-25'::timestamp,
    '12315',
    'FOLLOW UP',
    'WENDY',
    'UHC',
    75,
    NULL,
    NULL,
    150,
    -75,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-25'::timestamp,
    '10124',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-25'::timestamp,
    '959',
    'FOLLOW UP',
    'DR ORTIZ',
    'UHC',
    NULL,
    NULL,
    50,
    150,
    -100,
    1,
    '2025-09',
    'RC',
    'Needs to sign',
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-25'::timestamp,
    '8535',
    'MENTAL HEALTH',
    'VICKY',
    'BCBS',
    60,
    NULL,
    NULL,
    90,
    -30,
    1,
    '2025-09',
    'RC',
    'Needs to sign',
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-26'::timestamp,
    '12428',
    'FOLLOW UP',
    'LUZ',
    'AETNA',
    50,
    NULL,
    NULL,
    100,
    -50,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-26'::timestamp,
    '3749',
    'FOLLOW UP',
    'LUZ',
    'BCBS',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-26'::timestamp,
    '9828',
    'FOLLOW UP',
    'LUZ',
    'AETNA',
    30,
    NULL,
    NULL,
    150,
    -120,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-26'::timestamp,
    '12530',
    'FOLLOW UP',
    'LUZ',
    'BCBS',
    NULL,
    96.94,
    NULL,
    53.36,
    43.58,
    1,
    '2025-09',
    'RC',
    'Waiting for EOB is back',
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-26'::timestamp,
    '10029',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    NULL,
    96.64,
    NULL,
    150,
    -53.36,
    1,
    '2025-09',
    'RC',
    'needs to sign',
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-26'::timestamp,
    '8551',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    NULL,
    NULL,
    40,
    150,
    -110,
    1,
    '2025-09',
    'RC',
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-26'::timestamp,
    '7297',
    'FOLLOW UP',
    'ERIC',
    'UHC',
    NULL,
    109.18,
    NULL,
    150,
    -40.82,
    1,
    '2025-09',
    'RC',
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-26'::timestamp,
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
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-26'::timestamp,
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
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-26'::timestamp,
    '13021',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    NULL,
    NULL,
    40,
    150,
    -110,
    1,
    '2025-09',
    'RC',
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-26'::timestamp,
    '5374',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    10,
    NULL,
    NULL,
    150,
    -140,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-26'::timestamp,
    '12408',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    5,
    NULL,
    NULL,
    149,
    -144,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-26'::timestamp,
    '11902',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    NULL,
    72.74,
    NULL,
    77.26,
    -4.52,
    1,
    '2025-09',
    'RC',
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-26'::timestamp,
    '1038',
    'SICK VISIT',
    'WENDY',
    'BCBS',
    100,
    NULL,
    NULL,
    150,
    -50,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-26'::timestamp,
    '9127',
    'FOLLOW UP',
    'WENDY',
    'AETNA',
    NULL,
    57.17,
    NULL,
    150,
    -92.83,
    1,
    '2025-09',
    'RC',
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-26'::timestamp,
    '8072',
    'MENTAL HEALTH',
    'VICKY',
    'BCBS',
    1,
    NULL,
    NULL,
    148,
    -147,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-26'::timestamp,
    '13176',
    'MENTAL HEALTH',
    'VICKY',
    'BCBS',
    NULL,
    NULL,
    45.26,
    110,
    -64.74,
    1,
    '2025-09',
    'RC',
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-29'::timestamp,
    '10850',
    'SICK VISIT',
    'LUZ',
    'BCBS',
    35,
    NULL,
    NULL,
    150,
    -115,
    1,
    '2025-09',
    'RC',
    'needs to sign',
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-29'::timestamp,
    '937',
    'FOLLOW UP',
    'ERIC',
    'UHC',
    NULL,
    109.18,
    NULL,
    39.7,
    69.48,
    1,
    '2025-09',
    'RC',
    'Pt paid $69.48',
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-29'::timestamp,
    '3285',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    100,
    NULL,
    NULL,
    150,
    -50,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-29'::timestamp,
    '5265',
    'SICK VISIT',
    'ERIC',
    'BCBS',
    40,
    NULL,
    NULL,
    110,
    -70,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-29'::timestamp,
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
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-29'::timestamp,
    '1963',
    'FOLLOW UP',
    'ERIC',
    'UHC',
    45,
    NULL,
    NULL,
    150,
    -105,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-29'::timestamp,
    '1480',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    5,
    NULL,
    NULL,
    150,
    -145,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-29'::timestamp,
    '5181',
    'FOLLOW UP',
    'ERIC',
    'UHC',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-29'::timestamp,
    '9862',
    'FOLLOW UP',
    'ERIC',
    'UHC',
    70,
    NULL,
    NULL,
    150,
    -80,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-29'::timestamp,
    '11833',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    25,
    NULL,
    NULL,
    150,
    -125,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-29'::timestamp,
    '11361',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-29'::timestamp,
    '2896',
    'FOLLOW UP',
    'WENDY',
    'CIGNA',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-29'::timestamp,
    '3281',
    'FOLLOW UP',
    'WENDY',
    'CIGNA',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-29'::timestamp,
    '3231',
    'PROCEDURE',
    'WENDY',
    'BCBS',
    155,
    NULL,
    NULL,
    150,
    5,
    1,
    '2025-09',
    'RC',
    'Pt paid $5',
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-29'::timestamp,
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
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-29'::timestamp,
    '654',
    'FOLLOW UP',
    'DR ORTIZ',
    'CIGNA',
    35,
    NULL,
    NULL,
    150,
    -115,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-29'::timestamp,
    '4095',
    'FOLLOW UP',
    'DR ORTIZ',
    'BCBS',
    100,
    NULL,
    NULL,
    150,
    -50,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-29'::timestamp,
    '768',
    'FOLLOW UP',
    'DR ORTIZ',
    'BCBS',
    70,
    NULL,
    NULL,
    150,
    -80,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-29'::timestamp,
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
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-29'::timestamp,
    '12605',
    'MENTAL HEALTH',
    'SEAN',
    'OPTUM',
    15,
    NULL,
    NULL,
    135,
    -120,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-29'::timestamp,
    '1056',
    'MENTAL HEALTH',
    'SEAN',
    'CIGNA',
    20,
    NULL,
    NULL,
    130,
    -110,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-29'::timestamp,
    '10318',
    'MENTAL HEALTH',
    'VICKY',
    'UHC',
    40,
    NULL,
    NULL,
    70,
    -30,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-29'::timestamp,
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
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-30'::timestamp,
    '13784',
    'FOLLOW UP',
    'LUZ',
    'BCBS',
    NULL,
    NULL,
    40,
    150,
    -110,
    1,
    '2025-09',
    'RC',
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-30'::timestamp,
    '10349',
    'FOLLOW UP',
    'LUZ',
    'UHC',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-30'::timestamp,
    '9424',
    'FOLLOW UP',
    'LUZ',
    'BCBS',
    5,
    NULL,
    NULL,
    150,
    -145,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-30'::timestamp,
    '3722',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    85,
    NULL,
    NULL,
    150,
    -65,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-30'::timestamp,
    '13105',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    25,
    NULL,
    NULL,
    150,
    -125,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-30'::timestamp,
    '7759',
    'FOLLOW UP',
    'WENDY',
    'UMR',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-30'::timestamp,
    '13167',
    'FOLLOW UP',
    'WENDY',
    'CIGNA',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-30'::timestamp,
    '1579',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-30'::timestamp,
    '3250',
    'FOLLOW UP',
    'WENDY',
    'UMR',
    45,
    NULL,
    NULL,
    150,
    -105,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-30'::timestamp,
    '1374',
    'FOLLOW UP',
    'WENDY',
    'UHC',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-30'::timestamp,
    '1724',
    'FOLLOW UP',
    'DR ORTIZ',
    'CIGNA',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-30'::timestamp,
    '2262',
    'FOLLOW UP',
    'DR ORTIZ',
    'BCBS',
    NULL,
    NULL,
    100,
    150,
    -50,
    1,
    '2025-09',
    'RC',
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-30'::timestamp,
    '11306',
    'FOLLOW UP',
    'DR ORTIZ',
    'BCBS',
    5,
    NULL,
    NULL,
    149,
    -144,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-30'::timestamp,
    '1995',
    'FOLLOW UP',
    'DR ORTIZ',
    'BCBS',
    45,
    NULL,
    NULL,
    150,
    -105,
    1,
    '2025-09',
    'RC',
    'Collected on 10/22/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-09-30'::timestamp,
    '8719',
    'MENTAL HEALTH',
    'SEAN',
    'UMR',
    NULL,
    NULL,
    22.06,
    110,
    -87.94,
    1,
    '2025-09',
    'RC',
    NULL,
    'pending',
    NULL
);

COMMIT;
