-- Billing Data Import
-- Generated from: attached_assets/listado octubre_1763755264506.csv
-- Total records: 315

BEGIN;

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-01'::timestamp,
    '5135',
    'FOLLOW UP',
    'LUZ',
    'UMR',
    NULL,
    NULL,
    40,
    150,
    -110,
    1,
    '2025-10',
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
    '2025-10-01'::timestamp,
    '11471',
    'FOLLOW UP',
    'LUZ',
    'AETNA',
    80,
    NULL,
    NULL,
    150,
    -70,
    1,
    '2025-10',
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
    '2025-10-01'::timestamp,
    '10809',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-10',
    'RC',
    'Collected on 10/28/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-01'::timestamp,
    '1392',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    NULL,
    91.44,
    NULL,
    150,
    -58.56,
    1,
    '2025-10',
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
    '2025-10-01'::timestamp,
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
    '2025-10',
    'RC',
    'Collected on 10/28/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-01'::timestamp,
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
    '2025-10',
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
    '2025-10-01'::timestamp,
    '13781',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-10',
    'RC',
    'Collected on 10/28/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-01'::timestamp,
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
    '2025-10',
    'RC',
    'Collected on 10/28/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-01'::timestamp,
    '12301',
    'MENTAL HEALTH',
    'SEAN',
    'UHC',
    25,
    NULL,
    NULL,
    150,
    -125,
    1,
    '2025-10',
    'RC',
    'Collected on 10/28/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-01'::timestamp,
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
    '2025-10',
    'RC',
    'Collected on 10/28/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-01'::timestamp,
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
    '2025-10',
    'RC',
    'Collected on 10/28/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-02'::timestamp,
    '4656',
    'FOLLOW UP',
    'LUZ',
    'BCBS',
    25,
    NULL,
    NULL,
    150,
    -125,
    1,
    '2025-10',
    'RC',
    'Collected on 10/28/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-02'::timestamp,
    '904',
    'FOLLOW UP',
    'LUZ',
    'AETNA',
    NULL,
    NULL,
    16.89,
    150,
    -133.11,
    1,
    '2025-10',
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
    '2025-10-02'::timestamp,
    '12428',
    'PROCEDURE',
    'DR ORTIZ',
    'AETNA',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-10',
    'RC',
    'Collected on 10/28/2025',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-02'::timestamp,
    '12851',
    'FOLLOW UP',
    'LUZ',
    'CIGNA',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-10',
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
    '2025-10-02'::timestamp,
    '8090',
    'FOLLOW UP',
    'LUZ',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-10',
    'DL',
    'Collected on 11-11-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-02'::timestamp,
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
    '2025-10',
    'DL',
    'Collected on 11-11-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-02'::timestamp,
    '10538',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    20,
    NULL,
    NULL,
    150,
    -130,
    1,
    '2025-10',
    'DL',
    'Collected on 11-11-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-02'::timestamp,
    '7897',
    'SICK VISIT',
    'ERIC',
    'BCBS',
    25,
    NULL,
    NULL,
    150,
    -125,
    1,
    '2025-10',
    'DL',
    'Collected on 11-11-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-02'::timestamp,
    '4080',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    25,
    NULL,
    NULL,
    150,
    -125,
    1,
    '2025-10',
    'DL',
    'Collected on 11-11-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-02'::timestamp,
    '9863',
    'FOLLOW UP',
    'ERIC',
    'UHC',
    70,
    NULL,
    NULL,
    150,
    -80,
    1,
    '2025-10',
    'DL',
    'Collected on 11-11-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-02'::timestamp,
    '5660',
    'FOLLOW UP',
    'ERIC',
    'UMR',
    45,
    NULL,
    NULL,
    150,
    -105,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-02'::timestamp,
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
    '2025-10',
    'DL',
    'Collected on 11-11-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-02'::timestamp,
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
    '2025-10',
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
    '2025-10-02'::timestamp,
    '5538',
    'MENTAL HEALTH',
    'VICKY',
    'CIGNA',
    20,
    NULL,
    NULL,
    150,
    -130,
    1,
    '2025-10',
    'DL',
    'Collected on 11-11-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-03'::timestamp,
    '13673',
    'FOLLOW UP',
    'LUZ',
    'BCBS',
    12,
    NULL,
    NULL,
    150,
    -138,
    1,
    '2025-10',
    'DL',
    'Collected on 11-11-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-03'::timestamp,
    '13774',
    'FOLLOW UP',
    'LUZ',
    'BCBS',
    5,
    NULL,
    NULL,
    150,
    -145,
    1,
    '2025-10',
    'DL',
    'Collected on 11-11-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-03'::timestamp,
    '10852',
    'FOLLOW UP',
    'LUZ',
    'BCBS',
    75,
    NULL,
    NULL,
    150,
    -75,
    1,
    '2025-10',
    'DL',
    'Collected on 11-11-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-03'::timestamp,
    '3025',
    'FOLLOW UP',
    'LUZ',
    'CIGNA',
    65,
    NULL,
    NULL,
    150,
    -85,
    1,
    '2025-10',
    'DL',
    'Collected on 11-11-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-03'::timestamp,
    '9828',
    'SICK VISIT',
    'LUZ',
    'AETNA',
    30,
    NULL,
    NULL,
    150,
    -120,
    1,
    '2025-10',
    'DL',
    'Collected on 11-11-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-03'::timestamp,
    '13087',
    'FOLLOW UP',
    'ERIC',
    'CIGNA',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-10',
    'DL',
    'Collected on 11-11-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-03'::timestamp,
    '8708',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    NULL,
    60.7,
    NULL,
    150,
    -89.3,
    1,
    '2025-10',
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
    '2025-10-03'::timestamp,
    '10568',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-10',
    'DL',
    'Collected on 11-11-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-03'::timestamp,
    '4817',
    'FOLLOW UP',
    'ERIC',
    'CIGNA',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-10',
    'DL',
    'Collected on 11-11-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-03'::timestamp,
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
    '2025-10',
    'DL',
    'Collected on 11-11-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-03'::timestamp,
    '10562',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    85,
    NULL,
    NULL,
    150,
    -65,
    1,
    '2025-10',
    'DL',
    'Collected on 11-11-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-03'::timestamp,
    '9302',
    'FOLLOW UP',
    'WENDY',
    'CIGNA',
    NULL,
    88.94,
    NULL,
    150,
    -61.06,
    1,
    '2025-10',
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
    '2025-10-03'::timestamp,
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
    '2025-10',
    'DL',
    'Collected on 11-12-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-03'::timestamp,
    '11264',
    'PROCEDURE',
    'WENDY',
    'BCBS',
    30,
    NULL,
    NULL,
    150,
    -120,
    1,
    '2025-10',
    'DL',
    'Collected on 11-13-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-03'::timestamp,
    '1898',
    'FOLLOW UP',
    'WENDY',
    'UHC',
    75,
    NULL,
    NULL,
    150,
    -75,
    1,
    '2025-10',
    'RC',
    'Collected on 11-12-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-03'::timestamp,
    '7927',
    'FOLLOW UP',
    'WENDY',
    'UHC',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-10',
    'DL',
    'Collected on 11-12-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-03'::timestamp,
    '8317',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    12,
    NULL,
    NULL,
    150,
    -138,
    1,
    '2025-10',
    'DL',
    'Collected on 11-12-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-03'::timestamp,
    '10310',
    'FOLLOW UP',
    'WENDY',
    'CIGNA',
    NULL,
    NULL,
    20,
    150,
    -130,
    1,
    '2025-10',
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
    '2025-10-03'::timestamp,
    '7758',
    'MENTAL HEALTH',
    'SEAN',
    'AETNA',
    30,
    NULL,
    NULL,
    100,
    -70,
    1,
    '2025-10',
    'DL',
    'Collected on 11-12-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-03'::timestamp,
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
    '2025-10',
    'DL',
    'Collected on 11-12-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-06'::timestamp,
    '9457',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-10',
    'DL',
    'Collected on 11-12-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-06'::timestamp,
    '619',
    'FOLLOW UP',
    'ERIC',
    'UMR',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-10',
    'DL',
    'Collected on 11-12-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-06'::timestamp,
    '1891',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-10',
    'DL',
    'Collected on 11-12-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-06'::timestamp,
    '935',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    70,
    NULL,
    NULL,
    150,
    -80,
    1,
    '2025-10',
    'DL',
    'Collected on 11-12-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-06'::timestamp,
    '10828',
    'FOLLOW UP',
    'ERIC',
    'CIGNA',
    75,
    NULL,
    NULL,
    150,
    -75,
    1,
    '2025-10',
    'DL',
    'Collected on 11-12-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-06'::timestamp,
    '9110',
    'FOLLOW UP',
    'ERIC',
    'UHC',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-10',
    'DL',
    'Collected on 11-12-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-06'::timestamp,
    '9854',
    'FOLLOW UP',
    'WENDY',
    'CIGNA',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-10',
    'DL',
    'Collected on 11-13-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-06'::timestamp,
    '3736',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    20,
    NULL,
    NULL,
    150,
    -130,
    1,
    '2025-10',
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
    '2025-10-06'::timestamp,
    '13289',
    'FOLLOW UP',
    'WENDY',
    'CIGNA',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-10',
    'DL',
    'Collected on 11-12-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-06'::timestamp,
    '4070',
    'FOLLOW UP',
    'WENDY',
    'HUMANA',
    45,
    NULL,
    NULL,
    150,
    -105,
    1,
    '2025-10',
    'DL',
    'Collected on 11-12-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-06'::timestamp,
    '12438',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    15,
    NULL,
    NULL,
    150,
    -135,
    1,
    '2025-10',
    'DL',
    'Collected on 11-12-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-06'::timestamp,
    '2219',
    'FOLLOW UP',
    'WENDY',
    'UHC',
    30,
    NULL,
    NULL,
    150,
    -120,
    1,
    '2025-10',
    'DL',
    'Collected on 11-12-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-06'::timestamp,
    '8467',
    'FOLLOW UP',
    'DR ORTIZ',
    'HUMANA',
    10,
    NULL,
    NULL,
    150,
    -140,
    1,
    '2025-10',
    'DL',
    'Collected on 11-12-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-06'::timestamp,
    '2535',
    'FOLLOW UP',
    'DR ORTIZ',
    'UHC',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-10',
    'DL',
    'Collected on 11-12-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-06'::timestamp,
    '3881',
    'FOLLOW UP',
    'DR ORTIZ',
    'BCBS',
    5,
    NULL,
    NULL,
    150,
    -145,
    1,
    '2025-10',
    'DL',
    'Collected on 11-12-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-06'::timestamp,
    '856',
    'FOLLOW UP',
    'DR ORTIZ',
    'UMR',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-10',
    'DL',
    'Collected on 11-12-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-06'::timestamp,
    '3159',
    'MENTAL HEALTH',
    'SEAN',
    'CIGNA',
    NULL,
    70,
    NULL,
    150,
    -80,
    1,
    '2025-10',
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
    '2025-10-06'::timestamp,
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
    '2025-10',
    'DL',
    'Collected on 11-12-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-06'::timestamp,
    '13231',
    'MENTAL HEALTH',
    'VICKY',
    'OPTUM',
    20,
    NULL,
    NULL,
    150,
    -130,
    1,
    '2025-10',
    'DL',
    'Collected on 11-12-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-06'::timestamp,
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
    '2025-10',
    'DL',
    'Collected on 11-12-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-07'::timestamp,
    '5356',
    'FOLLOW UP',
    'LUZ',
    'BCBS',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-10',
    'DL',
    'Collected on 11-12-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-07'::timestamp,
    '11158',
    'FOLLOW UP',
    'ERIC',
    'AETNA',
    30,
    NULL,
    NULL,
    150,
    -120,
    1,
    '2025-10',
    'DL',
    'Collected on 11-12-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-07'::timestamp,
    '4117',
    'FOLLOW UP',
    'ERIC',
    'CIGNA',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-10',
    'DL',
    'Collected on 11-12-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-07'::timestamp,
    '10557',
    'SICK VISIT',
    'WENDY',
    'BCBS',
    35,
    NULL,
    NULL,
    150,
    -115,
    1,
    '2025-10',
    'DL',
    'Collected on 11-12-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-07'::timestamp,
    '10155',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    12,
    NULL,
    NULL,
    150,
    -138,
    1,
    '2025-10',
    'DL',
    'Collected on 11-12-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-07'::timestamp,
    '4722',
    'FOLLOW UP',
    'WENDY',
    'CIGNA',
    80,
    NULL,
    NULL,
    150,
    -70,
    1,
    '2025-10',
    'DL',
    'Collected on 11-12-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-07'::timestamp,
    '8598',
    'FOLLOW UP',
    'DR ORTIZ',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-10',
    'DL',
    'Collected on 11-12-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-07'::timestamp,
    '7727',
    'FOLLOW UP',
    'DR ORTIZ',
    'UMR',
    NULL,
    NULL,
    40,
    150,
    -110,
    1,
    '2025-10',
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
    '2025-10-07'::timestamp,
    '4732',
    'MENTAL HEALTH',
    'VICKY',
    'BCBS',
    NULL,
    NULL,
    12,
    150,
    -138,
    1,
    '2025-10',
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
    '2025-10-08'::timestamp,
    '9985',
    'SICK VISIT',
    'LUZ',
    'CIGNA',
    NULL,
    88.94,
    NULL,
    150,
    -61.06,
    1,
    '2025-10',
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
    '2025-10-08'::timestamp,
    '11977',
    'FOLLOW UP',
    'WENDY',
    'UMR',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-10',
    'DL',
    'Collected on 11-12-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-08'::timestamp,
    '2878',
    'FOLLOW UP',
    'WENDY',
    'AETNA',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-10',
    'DL',
    'Collected on 11-12-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-08'::timestamp,
    '11584',
    'FOLLOW UP',
    'WENDY',
    'AETNA',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-10',
    'DL',
    'Collected on 11-13-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-08'::timestamp,
    '12534',
    'FOLLOW UP',
    'WENDY',
    'UHC',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-10',
    'DL',
    'Collected on 11-13-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-08'::timestamp,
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
    '2025-10',
    'DL',
    'Collected on 11-13-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-08'::timestamp,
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
    '2025-10',
    'DL',
    'Collected on 11-13-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-09'::timestamp,
    '1038',
    'SICK VISIT',
    'LUZ',
    'BCBS',
    100,
    NULL,
    NULL,
    150,
    -50,
    1,
    '2025-10',
    'DL',
    'EOB rcvd $100 co-pay to collect / Collected on 11-13-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-09'::timestamp,
    '13753',
    'FOLLOW UP',
    'ERIC',
    'CIGNA',
    NULL,
    88.94,
    NULL,
    150,
    -61.06,
    1,
    '2025-10',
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
    '2025-10-09'::timestamp,
    '3169',
    'FOLLOW UP',
    'ERIC',
    'UMR',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-10',
    'DL',
    'Collected on 11-13-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-09'::timestamp,
    '11485',
    'FOLLOW UP',
    'ERIC',
    'UHC',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-10',
    'DL',
    'Collected on 11-13-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-09'::timestamp,
    '894',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-10',
    'DL',
    'Collected on 11-13-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-09'::timestamp,
    '3615',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-10',
    'DL',
    'Collected on 11-13-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-09'::timestamp,
    '13749',
    'FOLLOW UP',
    'WENDY',
    'CIGNA',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-10',
    'DL',
    'Collected on 11-13-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-09'::timestamp,
    '2094',
    'FOLLOW UP',
    'DR ORTIZ',
    'CIGNA',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-10',
    'DL',
    'Collected on 11-13-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-09'::timestamp,
    '1564',
    'FOLLOW UP',
    'DR ORTIZ',
    'CIGNA',
    25,
    NULL,
    NULL,
    150,
    -125,
    1,
    '2025-10',
    'DL',
    'Collected on 11-13-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-09'::timestamp,
    '3749',
    'MENTAL HEALTH',
    'SEAN',
    'BCBS',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-10',
    'DL',
    'Collected on 11-13-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-09'::timestamp,
    '11079',
    'MENTAL HEALTH',
    'SEAN',
    'OPTUM',
    5,
    NULL,
    NULL,
    150,
    -145,
    1,
    '2025-10',
    'DL',
    'Collected on 11-13-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-09'::timestamp,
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
    '2025-10',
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
    '2025-10-09'::timestamp,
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
    '2025-10',
    'DL',
    'Collected on 11-13-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-10'::timestamp,
    '11834',
    'FOLLOW UP',
    'LUZ',
    'UHC',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-10',
    'DL',
    'Collected on 11-13-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-10'::timestamp,
    '8481',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-10',
    'DL',
    'Collected on 11-13-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-10'::timestamp,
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
    '2025-10',
    'DL',
    'Collected on 11-13-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-10'::timestamp,
    '10419',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    NULL,
    5.37,
    NULL,
    150,
    -144.63,
    1,
    '2025-10',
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
    '2025-10-10'::timestamp,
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
    '2025-10',
    'DL',
    'Collected on 11-13-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-10'::timestamp,
    '1766',
    'FOLLOW UP',
    'WENDY',
    'AETNA',
    75,
    NULL,
    NULL,
    150,
    -75,
    1,
    '2025-10',
    'DL',
    'Collected on 11-13-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-10'::timestamp,
    '598',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-10'::timestamp,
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
    '2025-10',
    'DL',
    'Collected on 11-13-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-13'::timestamp,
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
    '2025-10',
    'DL',
    'Collected on 11-13-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-13'::timestamp,
    '990',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-10',
    'DL',
    'Collected on 11-13-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-13'::timestamp,
    '9457',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    50,
    NULL,
    NULL,
    100,
    -50,
    1,
    '2025-10',
    'DL',
    'Collected on 11-13-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-13'::timestamp,
    '2041',
    'FOLLOW UP',
    'ERIC',
    'AETNA',
    25,
    NULL,
    NULL,
    150,
    -125,
    1,
    '2025-10',
    'DL',
    'Collected on 11-13-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-13'::timestamp,
    '9110',
    'FOLLOW UP',
    'ERIC',
    'UHC',
    40,
    NULL,
    NULL,
    110,
    -70,
    1,
    '2025-10',
    'DL',
    'Collected on 11-13-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-13'::timestamp,
    '11184',
    'FOLLOW UP',
    'WENDY',
    'CIGNA',
    NULL,
    88.94,
    NULL,
    150,
    -61.06,
    1,
    '2025-10',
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
    '2025-10-13'::timestamp,
    '5488',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    75,
    NULL,
    NULL,
    150,
    -75,
    1,
    '2025-10',
    'DL',
    'Collected on 11-13-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-13'::timestamp,
    '8044',
    'FOLLOW UP',
    'WENDY',
    'UHC',
    80,
    NULL,
    NULL,
    150,
    -70,
    1,
    '2025-10',
    'DL',
    'Collected on 11-13-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-13'::timestamp,
    '2383',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-10',
    'DL',
    'Collected on 11-13-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-13'::timestamp,
    '606',
    'FOLLOW UP',
    'DR ORTIZ',
    'UHC',
    30,
    NULL,
    NULL,
    150,
    -120,
    1,
    '2025-10',
    'DL',
    'Collected on 11-13-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-13'::timestamp,
    '7592',
    'FOLLOW UP',
    'DR ORTIZ',
    'UHC',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-10',
    'DL',
    'Collected on 11-13-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-13'::timestamp,
    '7758',
    'MENTAL HEALTH',
    'SEAN',
    'AETNA MERITAIN',
    35,
    NULL,
    NULL,
    70,
    -35,
    1,
    '2025-10',
    'DL',
    'Collected on 11-13-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-13'::timestamp,
    '13289',
    'MENTAL HEALTH',
    'SEAN',
    'CIGNA',
    20,
    NULL,
    NULL,
    110,
    -90,
    1,
    '2025-10',
    'DL',
    'Collected on 11-13-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-13'::timestamp,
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
    '2025-10',
    'DL',
    'Collected on 11-13-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-14'::timestamp,
    '13830',
    'FOLLOW UP',
    'LUZ',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-10',
    'DL',
    'Collected on 11-14-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-14'::timestamp,
    '3159',
    'FOLLOW UP',
    'ERIC',
    'CIGNA',
    NULL,
    88.94,
    NULL,
    80,
    8.94,
    1,
    '2025-10',
    'RC',
    'PT owes $8.94',
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-14'::timestamp,
    '5426',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-10',
    'DL',
    'Collected on 11-14-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-14'::timestamp,
    '1648',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    5,
    NULL,
    NULL,
    150,
    -145,
    1,
    '2025-10',
    'DL',
    'Collected on 11-14-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-14'::timestamp,
    '5660',
    'FOLLOW UP',
    'ERIC',
    'UMR',
    45,
    NULL,
    NULL,
    105,
    -60,
    1,
    '2025-10',
    'DL',
    'Collected on 11-14-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-14'::timestamp,
    '4641',
    'FOLLOW UP',
    'WENDY',
    'CIGNA',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-10',
    'DL',
    'Collected on 11-14-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-14'::timestamp,
    '8648',
    'SICK VISIT',
    'WENDY',
    'BCBS',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-10',
    'DL',
    'Collected on 11-14-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-14'::timestamp,
    '7387',
    'SICK VISIT',
    'WENDY',
    'CIGNA',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-10',
    'DL',
    'Collected on 11-14-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-14'::timestamp,
    '3027',
    'SICK VISIT',
    'WENDY',
    'BCBS',
    45,
    NULL,
    NULL,
    150,
    -105,
    1,
    '2025-10',
    'DL',
    'Collected on 11-14-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-14'::timestamp,
    '3768',
    'FOLLOW UP',
    'DR ORTIZ',
    'HUMANA',
    20,
    NULL,
    NULL,
    150,
    -130,
    1,
    '2025-10',
    'DL',
    'Collected on 11-14-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-14'::timestamp,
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
    '2025-10',
    'DL',
    'Collected on 11-14-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-14'::timestamp,
    '3401',
    'MENTAL HEALTH',
    'VICKY',
    'AETNA',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-10',
    'DL',
    'Collected on 11-14-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-15'::timestamp,
    '8160',
    'SICK VISIT',
    'LUZ',
    'CIGNA',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-10',
    'DL',
    'Collected on 11-14-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-15'::timestamp,
    '13779',
    'FOLLOW UP',
    'LUZ',
    'BCBS',
    70,
    NULL,
    NULL,
    150,
    -80,
    1,
    '2025-10',
    'DL',
    'Collected on 11-14-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-15'::timestamp,
    '8125',
    'FOLLOW UP',
    'LUZ',
    'BCBS',
    25,
    NULL,
    NULL,
    150,
    -125,
    1,
    '2025-10',
    'DL',
    'Collected on 11-14-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-15'::timestamp,
    '2628',
    'FOLLOW UP',
    'ERIC',
    'UHC',
    45,
    NULL,
    NULL,
    150,
    -105,
    1,
    '2025-10',
    'DL',
    'Collected on 11-14-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-15'::timestamp,
    '7907',
    'FOLLOW UP',
    'ERIC',
    'CIGNA',
    55,
    NULL,
    NULL,
    150,
    -95,
    1,
    '2025-10',
    'DL',
    'Collected on 11-14-25',
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-15'::timestamp,
    '8063',
    'FOLLOW UP',
    'WENDY',
    'UHC',
    NULL,
    NULL,
    40,
    150,
    -110,
    1,
    '2025-10',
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
    '2025-10-15'::timestamp,
    '13434',
    'FOLLOW UP',
    'WENDY',
    'UHC',
    30,
    NULL,
    NULL,
    150,
    -120,
    1,
    '2025-10',
    'DL',
    'Collected on 11-14-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-15'::timestamp,
    '3981',
    'MENTAL HEALTH',
    'VICKY',
    'CIGNA',
    NULL,
    NULL,
    45.26,
    150,
    -104.74,
    1,
    '2025-10',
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
    '2025-10-16'::timestamp,
    '13087',
    'FOLLOW UP',
    'ERIC',
    'CIGNA',
    40,
    NULL,
    NULL,
    110,
    -70,
    1,
    '2025-10',
    'DL',
    'Collected on 11-14-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-16'::timestamp,
    '1796',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-10',
    'DL',
    'Collected on 11-14-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-16'::timestamp,
    '13845',
    'FOLLOW UP',
    'ERIC',
    'CIGNA',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-10',
    'DL',
    'Collected on 11-14-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-16'::timestamp,
    '1220',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    70,
    NULL,
    NULL,
    150,
    -80,
    1,
    '2025-10',
    'DL',
    'Collected on 11-14-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-16'::timestamp,
    '9863',
    'FOLLOW UP',
    'ERIC',
    'UHC',
    70,
    NULL,
    NULL,
    80,
    -10,
    1,
    '2025-10',
    'DL',
    'Collected on 11-14-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-16'::timestamp,
    '676',
    'FOLLOW UP',
    'WENDY',
    'HUMANA',
    30,
    NULL,
    NULL,
    150,
    -120,
    1,
    '2025-10',
    'DL',
    'Collected on 11-14-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-16'::timestamp,
    '7231',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    75,
    NULL,
    NULL,
    150,
    -75,
    1,
    '2025-10',
    'DL',
    'Collected on 11-14-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-16'::timestamp,
    '1151',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    75,
    NULL,
    NULL,
    150,
    -75,
    1,
    '2025-10',
    'DL',
    'Collected on 11-14-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-16'::timestamp,
    '1582',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    20,
    NULL,
    NULL,
    150,
    -130,
    1,
    '2025-10',
    'DL',
    'Collected on 11-14-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-16'::timestamp,
    '1097',
    'PROCEDURE',
    'DR ORTIZ',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-10',
    'DL',
    'Collected on 11-14-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-16'::timestamp,
    '3343',
    'SICK VISIT',
    'DR ORTIZ',
    'UHC',
    30,
    NULL,
    NULL,
    150,
    -120,
    1,
    '2025-10',
    'DL',
    'Collected on 11-14-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-16'::timestamp,
    '4117',
    'MENTAL HEALTH',
    'SEAN',
    'CIGNA',
    20,
    NULL,
    NULL,
    110,
    -90,
    1,
    '2025-10',
    'DL',
    'Collected on 11-14-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-16'::timestamp,
    '9035',
    'MENTAL HEALTH',
    'SEAN',
    'UHC',
    NULL,
    NULL,
    45.26,
    150,
    -104.74,
    1,
    '2025-10',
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
    '2025-10-16'::timestamp,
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
    '2025-10',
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
    '2025-10-17'::timestamp,
    '11864',
    'FOLLOW UP',
    'LUZ',
    'BCBS',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-17'::timestamp,
    '13290',
    'SICK VISIT',
    'LUZ',
    'BCBS',
    75,
    NULL,
    NULL,
    150,
    -75,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-17'::timestamp,
    '7891',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    5,
    NULL,
    NULL,
    150,
    -145,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-17'::timestamp,
    '5489',
    'FOLLOW UP',
    'ERIC',
    'CIGNA',
    NULL,
    NULL,
    40,
    150,
    -110,
    1,
    '2025-10',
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
    '2025-10-17'::timestamp,
    '2485',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    20,
    NULL,
    NULL,
    150,
    -130,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-17'::timestamp,
    '1666',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-17'::timestamp,
    '3873',
    'SICK VISIT',
    'ERIC',
    'AETNA',
    80,
    NULL,
    NULL,
    150,
    -70,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-17'::timestamp,
    '13830',
    'SICK VISIT',
    'ERIC',
    'BCBS',
    60,
    NULL,
    NULL,
    90,
    -30,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-17'::timestamp,
    '10875',
    'SICK VISIT',
    'ERIC',
    'BCBS',
    20,
    NULL,
    NULL,
    150,
    -130,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-17'::timestamp,
    '7309',
    'FOLLOW UP',
    'WENDY',
    'UHC',
    75,
    NULL,
    NULL,
    150,
    -75,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-17'::timestamp,
    '1574',
    'FOLLOW UP',
    'WENDY',
    'AETNA',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-17'::timestamp,
    '8401',
    'FOLLOW UP',
    'WENDY',
    'AETNA',
    NULL,
    77.44,
    NULL,
    150,
    -72.56,
    1,
    '2025-10',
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
    '2025-10-17'::timestamp,
    '3637',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-17'::timestamp,
    '4140',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-17'::timestamp,
    '7038',
    'FOLLOW UP',
    'WENDY',
    'CIGNA',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-17'::timestamp,
    '3664',
    'FOLLOW UP',
    'WENDY',
    'AETNA',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-17'::timestamp,
    '1036',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    45,
    NULL,
    NULL,
    150,
    -105,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-17'::timestamp,
    '13434',
    'FOLLOW UP',
    'WENDY',
    'UHC',
    30,
    NULL,
    NULL,
    120,
    -90,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-17'::timestamp,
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
    '2025-10',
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
    '2025-10-17'::timestamp,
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
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-17'::timestamp,
    '10875',
    'MENTAL HEALTH',
    'VICKY',
    'BCBS',
    10,
    NULL,
    NULL,
    130,
    -120,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-20'::timestamp,
    '12663',
    'FOLLOW UP',
    'LUZ',
    'CIGNA',
    NULL,
    88.94,
    NULL,
    150,
    -61.06,
    1,
    '2025-10',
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
    '2025-10-20'::timestamp,
    '13261',
    'FOLLOW UP',
    'LUZ',
    'CIGNA',
    NULL,
    88.94,
    NULL,
    150,
    -61.06,
    1,
    '2025-10',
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
    '2025-10-20'::timestamp,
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
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-20'::timestamp,
    '9805',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    5,
    NULL,
    NULL,
    150,
    -145,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-20'::timestamp,
    '7706',
    'FOLLOW UP',
    'ERIC',
    'UHC',
    10,
    NULL,
    NULL,
    150,
    -140,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-20'::timestamp,
    '9291',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-20'::timestamp,
    '11167',
    'FOLLOW UP',
    'ERIC',
    'CIGNA',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-20'::timestamp,
    '7347',
    'FOLLOW UP',
    'WENDY',
    'CIGNA',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-20'::timestamp,
    '5424',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    15,
    NULL,
    NULL,
    150,
    -135,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-20'::timestamp,
    '2371',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    5,
    NULL,
    NULL,
    150,
    -145,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-20'::timestamp,
    '7697',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    12,
    NULL,
    NULL,
    150,
    -138,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-20'::timestamp,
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
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-20'::timestamp,
    '2288',
    'FOLLOW UP',
    'DR ORTIZ',
    'BCBS',
    70,
    NULL,
    NULL,
    150,
    -80,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-20'::timestamp,
    '5317',
    'FOLLOW UP',
    'DR ORTIZ',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-20'::timestamp,
    '9020',
    'FOLLOW UP',
    'DR ORTIZ',
    'AETNA',
    40,
    NULL,
    NULL,
    130,
    -90,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-20'::timestamp,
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
    '2025-10',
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
    '2025-10-20'::timestamp,
    '2591',
    'MENTAL HEALTH',
    'VICKY',
    'OPTUM',
    30,
    NULL,
    NULL,
    150,
    -120,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-20'::timestamp,
    '7891',
    'MENTAL HEALTH',
    'VICKY',
    'BCBS',
    1,
    NULL,
    NULL,
    145,
    -144,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-20'::timestamp,
    '2288',
    'MENTAL HEALTH',
    'VICKY',
    'BCBS',
    5,
    NULL,
    NULL,
    80,
    -75,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-21'::timestamp,
    '807',
    'FOLLOW UP',
    'ERIC',
    'HUMANA',
    10,
    NULL,
    NULL,
    150,
    -140,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-21'::timestamp,
    '9035',
    'FOLLOW UP',
    'ERIC',
    'UHC',
    NULL,
    NULL,
    40,
    104.74,
    -64.74,
    1,
    '2025-10',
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
    '2025-10-21'::timestamp,
    '10474',
    'FOLLOW UP',
    'ERIC',
    'AETNA',
    80,
    NULL,
    NULL,
    150,
    -70,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-21'::timestamp,
    '3104',
    'FOLLOW UP',
    'ERIC',
    'UMR',
    70,
    NULL,
    NULL,
    150,
    -80,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-21'::timestamp,
    '854',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-21'::timestamp,
    '7722',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    100,
    NULL,
    NULL,
    150,
    -50,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-21'::timestamp,
    '13125',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    20,
    NULL,
    NULL,
    150,
    -130,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-21'::timestamp,
    '13168',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    75,
    NULL,
    NULL,
    150,
    -75,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-21'::timestamp,
    '2087',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    20,
    NULL,
    NULL,
    150,
    -130,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-21'::timestamp,
    '13355',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    NULL,
    NULL,
    60,
    150,
    -90,
    1,
    '2025-10',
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
    '2025-10-21'::timestamp,
    '630',
    'FOLLOW UP',
    'DR ORTIZ',
    'BCBS',
    20,
    NULL,
    NULL,
    150,
    -130,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-21'::timestamp,
    '9612',
    'FOLLOW UP',
    'DR ORTIZ',
    'BCBS',
    70,
    NULL,
    NULL,
    150,
    -80,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-21'::timestamp,
    '11079',
    'MENTAL HEALTH',
    'SEAN',
    'OPTUM',
    5,
    NULL,
    NULL,
    145,
    -140,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-21'::timestamp,
    '12679',
    'MENTAL HEALTH',
    'VICKY',
    'BCBS',
    35,
    NULL,
    NULL,
    150,
    -115,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-21'::timestamp,
    '2041',
    'MENTAL HEALTH',
    'VICKY',
    'AETNA',
    35,
    NULL,
    NULL,
    125,
    -90,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-21'::timestamp,
    '13176',
    'MENTAL HEALTH',
    'VICKY',
    'BCBS',
    NULL,
    NULL,
    45.26,
    150,
    -104.74,
    1,
    '2025-10',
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
    '2025-10-21'::timestamp,
    '1977',
    'MENTAL HEALTH',
    'VICKY',
    'BCBS',
    75,
    NULL,
    NULL,
    150,
    -75,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-22'::timestamp,
    '1034',
    'FOLLOW UP',
    'LUZ',
    'BCBS',
    20,
    NULL,
    NULL,
    150,
    -130,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-22'::timestamp,
    '10936',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    NULL,
    NULL,
    40,
    150,
    -110,
    1,
    '2025-10',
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
    '2025-10-22'::timestamp,
    '9497',
    'FOLLOW UP',
    'ERIC',
    'AETNA',
    NULL,
    84.43,
    NULL,
    150,
    -65.57,
    1,
    '2025-10',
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
    '2025-10-22'::timestamp,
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
    '2025-10',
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
    '2025-10-22'::timestamp,
    '9989',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    5,
    NULL,
    NULL,
    150,
    -145,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-22'::timestamp,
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
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-22'::timestamp,
    '3206',
    'MENTAL HEALTH',
    'VICKY',
    'BCBS',
    30,
    NULL,
    NULL,
    150,
    -120,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-22'::timestamp,
    '10672',
    'MENTAL HEALTH',
    'VICKY',
    'BCBS',
    NULL,
    60,
    NULL,
    150,
    -90,
    1,
    '2025-10',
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
    '2025-10-23'::timestamp,
    '13083',
    'FOLLOW UP',
    'LUZ',
    'AETNA',
    80,
    NULL,
    NULL,
    150,
    -70,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-23'::timestamp,
    '1310',
    'SICK VISIT',
    'LUZ',
    'UMR',
    30,
    NULL,
    NULL,
    150,
    -120,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-23'::timestamp,
    '1171',
    'FOLLOW UP',
    'ERIC',
    'CIGNA',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-23'::timestamp,
    '3015',
    'FOLLOW UP',
    'ERIC',
    'CIGNA',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-10',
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
    '2025-10-23'::timestamp,
    '9080',
    'FOLLOW UP',
    'ERIC',
    'UMR',
    NULL,
    NULL,
    40,
    150,
    -110,
    1,
    '2025-10',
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
    '2025-10-23'::timestamp,
    '4700',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-23'::timestamp,
    '13751',
    'SICK VISIT',
    'WENDY',
    'AETNA',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-23'::timestamp,
    '9816',
    'FOLLOW UP',
    'WENDY',
    'CIGNA',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-23'::timestamp,
    '10129',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    NULL,
    NULL,
    40,
    150,
    -110,
    1,
    '2025-10',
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
    '2025-10-23'::timestamp,
    '2876',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    NULL,
    91.44,
    NULL,
    150,
    -58.56,
    1,
    '2025-10',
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
    '2025-10-23'::timestamp,
    '3876',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    10,
    NULL,
    NULL,
    150,
    -140,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-23'::timestamp,
    '3021',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    100,
    NULL,
    NULL,
    150,
    -50,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-23'::timestamp,
    '13820',
    'FOLLOW UP',
    'WENDY',
    'UHC',
    NULL,
    NULL,
    20,
    150,
    -130,
    1,
    '2025-10',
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
    '2025-10-23'::timestamp,
    '11070',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    70,
    NULL,
    NULL,
    150,
    -80,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-23'::timestamp,
    '5651',
    'FOLLOW UP',
    'WENDY',
    'UHC',
    30,
    NULL,
    NULL,
    150,
    -120,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-23'::timestamp,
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
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-23'::timestamp,
    '4432',
    'MENTAL HEALTH',
    'VICKY',
    'CIGNA',
    NULL,
    70,
    NULL,
    150,
    -80,
    1,
    '2025-10',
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
    '2025-10-23'::timestamp,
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
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-24'::timestamp,
    '10970',
    'SICK VISIT',
    'LUZ',
    'BCBS',
    NULL,
    NULL,
    40,
    150,
    -110,
    1,
    '2025-10',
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
    '2025-10-24'::timestamp,
    '12329',
    'SICK VISIT',
    'LUZ',
    'UHC',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-24'::timestamp,
    '820',
    'FOLLOW UP',
    'ERIC',
    'UHC',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-24'::timestamp,
    '954',
    'FOLLOW UP',
    'ERIC',
    'CIGNA',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-24'::timestamp,
    '1796',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    40,
    NULL,
    NULL,
    110,
    -70,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-24'::timestamp,
    '3187',
    'FOLLOW UP',
    'ERIC',
    'AETNA',
    25,
    NULL,
    NULL,
    150,
    -125,
    1,
    '2025-10',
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
    '2025-10-24'::timestamp,
    '9056',
    'FOLLOW UP',
    'ERIC',
    'AETNA',
    80,
    NULL,
    NULL,
    150,
    -70,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-24'::timestamp,
    '3154',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    NULL,
    NULL,
    40,
    150,
    -110,
    1,
    '2025-10',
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
    '2025-10-24'::timestamp,
    '970',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    90,
    NULL,
    NULL,
    150,
    -60,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-24'::timestamp,
    '10875',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    20,
    NULL,
    NULL,
    120,
    -100,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-24'::timestamp,
    '13516',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    75,
    NULL,
    NULL,
    150,
    -75,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-24'::timestamp,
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
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-24'::timestamp,
    '723',
    'FOLLOW UP',
    'DR ORTIZ',
    'BCBS',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-24'::timestamp,
    '5659',
    'FOLLOW UP',
    'DR ORTIZ',
    'CIGNA',
    30,
    NULL,
    NULL,
    150,
    -120,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-24'::timestamp,
    '11331',
    'MENTAL HEALTH',
    'VICKY',
    'CIGNA',
    NULL,
    68,
    NULL,
    150,
    -82,
    1,
    '2025-10',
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
    '2025-10-24'::timestamp,
    '5659',
    'MENTAL HEALTH',
    'VICKY',
    'CIGNA',
    15,
    NULL,
    NULL,
    120,
    -105,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-27'::timestamp,
    '1038',
    'SICK VISIT',
    'LUZ',
    'BCBS',
    100,
    NULL,
    NULL,
    50,
    50,
    1,
    '2025-10',
    'DL',
    'Pt must pay $50//Exceed BC; Collected $50 using the RAMP card on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-27'::timestamp,
    '10975',
    'FOLLOW UP',
    'LUZ',
    'UHC',
    30,
    NULL,
    NULL,
    150,
    -120,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-27'::timestamp,
    '3275',
    'FOLLOW UP',
    'ERIC',
    'UMR',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-27'::timestamp,
    '9194',
    'FOLLOW UP',
    'ERIC',
    'UHC',
    70,
    NULL,
    NULL,
    150,
    -80,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-27'::timestamp,
    '1400',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    70,
    NULL,
    NULL,
    150,
    -80,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-27'::timestamp,
    '2895',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-27'::timestamp,
    '13311',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-27'::timestamp,
    '1066',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-27'::timestamp,
    '4722',
    'FOLLOW UP',
    'WENDY',
    'CIGNA',
    80,
    NULL,
    NULL,
    70,
    10,
    1,
    '2025-10',
    'DL',
    'Pt must pay $10/ Exceeded Cares allowance.. Collected $70 using the RAMP card on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-27'::timestamp,
    '10797',
    'FOLLOW UP',
    'WENDY',
    'WELLCARE',
    15,
    NULL,
    NULL,
    150,
    -135,
    1,
    '2025-10',
    'RC',
    'needs to sign/ sent 10/29/2025',
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-27'::timestamp,
    '10336',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-27'::timestamp,
    '9029',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    100,
    NULL,
    NULL,
    150,
    -50,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-27'::timestamp,
    '6103',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    70,
    NULL,
    NULL,
    150,
    -80,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-27'::timestamp,
    '6104',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    70,
    NULL,
    NULL,
    150,
    -80,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-27'::timestamp,
    '5215',
    'FOLLOW UP',
    'DR ORTIZ',
    'BCBS',
    5,
    NULL,
    NULL,
    150,
    -145,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-27'::timestamp,
    '2535',
    'MENTAL HEALTH',
    'SEAN',
    'OPTUM',
    20,
    NULL,
    NULL,
    100,
    -80,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-27'::timestamp,
    '9782',
    'MENTAL HEALTH',
    'SEAN',
    'BCBS',
    25,
    NULL,
    NULL,
    125,
    -100,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-27'::timestamp,
    '10318',
    'MENTAL HEALTH',
    'VICKY',
    'OPTUM',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-28'::timestamp,
    '971',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    NULL,
    NULL,
    40,
    150,
    -110,
    1,
    '2025-10',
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
    '2025-10-28'::timestamp,
    '13216',
    'FOLLOW UP',
    'ERIC',
    'AETNA',
    NULL,
    84.43,
    NULL,
    150,
    -65.57,
    1,
    '2025-10',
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
    '2025-10-28'::timestamp,
    '5882',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-28'::timestamp,
    '13438',
    'FOLLOW UP',
    'WENDY',
    'UHC',
    75,
    NULL,
    NULL,
    150,
    -75,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-28'::timestamp,
    '966',
    'FOLLOW UP',
    'DR ORTIZ',
    'CIGNA',
    70,
    NULL,
    NULL,
    150,
    -80,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-28'::timestamp,
    '7969',
    'FOLLOW UP',
    'DR ORTIZ',
    'UHC',
    NULL,
    114.12,
    NULL,
    150,
    -35.88,
    1,
    '2025-10',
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
    '2025-10-28'::timestamp,
    '11079',
    'MENTAL HEALTH',
    'SEAN',
    'OSCAR',
    5,
    NULL,
    NULL,
    140,
    -135,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-28'::timestamp,
    '12635',
    'MENTAL HEALTH',
    'SEAN',
    'AETNA',
    45,
    NULL,
    NULL,
    105,
    -60,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-28'::timestamp,
    '9791',
    'MENTAL HEALTH',
    'VICKY',
    'CIGNA',
    20,
    NULL,
    NULL,
    130,
    -110,
    1,
    '2025-10',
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
    '2025-10-29'::timestamp,
    '1226',
    'FOLLOW UP',
    'ERIC',
    'UHC',
    80,
    NULL,
    NULL,
    150,
    -70,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-29'::timestamp,
    '3206',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    60,
    NULL,
    NULL,
    120,
    -60,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-29'::timestamp,
    '1462',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    20,
    NULL,
    NULL,
    150,
    -130,
    1,
    '2025-10',
    'RC',
    'NEEDS TO SIGN',
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-29'::timestamp,
    '13532',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-29'::timestamp,
    '778',
    'FOLLOW UP',
    'WENDY',
    'wellcare',
    15,
    NULL,
    NULL,
    150,
    -135,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-29'::timestamp,
    '12165',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    70,
    NULL,
    NULL,
    150,
    -80,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-29'::timestamp,
    '13668',
    'MENTAL HEALTH',
    'SEAN',
    'BCBS',
    75,
    NULL,
    NULL,
    75,
    -150,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-29'::timestamp,
    '2591',
    'MENTAL HEALTH',
    'SEAN',
    'UHC',
    30,
    NULL,
    NULL,
    120,
    -90,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-29'::timestamp,
    '2895',
    'MENTAL HEALTH',
    'VICKY',
    'BCBS',
    60,
    NULL,
    NULL,
    90,
    -30,
    1,
    '2025-10',
    'DL',
    'Collected on 11-15-25',
    'collected',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-29'::timestamp,
    '4732',
    'MENTAL HEALTH',
    'VICKY',
    'BCBS',
    NULL,
    NULL,
    12,
    138,
    -126,
    1,
    '2025-10',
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
    '2025-10-30'::timestamp,
    '4279',
    'SICK VISIT',
    'LUZ',
    'BCBS',
    NULL,
    NULL,
    40,
    150,
    -110,
    1,
    '2025-10',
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
    '2025-10-30'::timestamp,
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
    '2025-10',
    'MV',
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-30'::timestamp,
    '13877',
    'FOLLOW UP',
    'LUZ',
    'BCBS',
    75,
    NULL,
    NULL,
    150,
    -75,
    1,
    '2025-10',
    NULL,
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-30'::timestamp,
    '12413',
    'FOLLOW UP',
    'LUZ',
    'CIGNA',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-10',
    NULL,
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-30'::timestamp,
    '12301',
    'FOLLOW UP',
    'ERIC',
    'UHC',
    35,
    NULL,
    NULL,
    150,
    -115,
    1,
    '2025-10',
    NULL,
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-30'::timestamp,
    '7696',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    20,
    NULL,
    NULL,
    150,
    -130,
    1,
    '2025-10',
    NULL,
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-30'::timestamp,
    '1618',
    'SICK VISIT',
    'ERIC',
    'BCBS',
    100,
    NULL,
    NULL,
    150,
    -50,
    1,
    '2025-10',
    NULL,
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-30'::timestamp,
    '3615',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-10',
    NULL,
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-30'::timestamp,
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
    '2025-10',
    NULL,
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-30'::timestamp,
    '5247',
    'FOLLOW UP',
    'WENDY',
    'UHC',
    60,
    NULL,
    NULL,
    150,
    -90,
    1,
    '2025-10',
    NULL,
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-30'::timestamp,
    '5063',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    75,
    NULL,
    NULL,
    150,
    -75,
    1,
    '2025-10',
    NULL,
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-30'::timestamp,
    '13434',
    'FOLLOW UP',
    'WENDY',
    'UHC',
    30,
    NULL,
    NULL,
    150,
    -120,
    1,
    '2025-10',
    NULL,
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-30'::timestamp,
    '12581',
    'FOLLOW UP',
    'DR ORTIZ',
    'BCBS',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-10',
    NULL,
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-30'::timestamp,
    '3768',
    'FOLLOW UP',
    'DR ORTIZ',
    'HUMANA',
    20,
    NULL,
    NULL,
    150,
    -130,
    1,
    '2025-10',
    NULL,
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-30'::timestamp,
    '9634',
    'FOLLOW UP',
    'DR ORTIZ',
    'UHC',
    25,
    NULL,
    NULL,
    150,
    -125,
    1,
    '2025-10',
    NULL,
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-30'::timestamp,
    '11386',
    'FOLLOW UP',
    'DR ORTIZ',
    'BCBS',
    NULL,
    96.64,
    NULL,
    150,
    -53.36,
    1,
    '2025-10',
    NULL,
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-30'::timestamp,
    '3749',
    'MENTAL HEALTH',
    'SEAN',
    'BCBS',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-10',
    NULL,
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-30'::timestamp,
    '3159',
    'MENTAL HEALTH',
    'SEAN',
    'CIGNA',
    NULL,
    68,
    NULL,
    150,
    -82,
    1,
    '2025-10',
    NULL,
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-30'::timestamp,
    '10831',
    'MENTAL HEALTH',
    'VICKY',
    'OPTUM',
    5,
    NULL,
    NULL,
    150,
    -145,
    1,
    '2025-10',
    NULL,
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-31'::timestamp,
    '5598',
    'FOLLOW UP',
    'ERIC',
    'CIGNA',
    NULL,
    88.94,
    NULL,
    150,
    -61.06,
    1,
    '2025-10',
    NULL,
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-31'::timestamp,
    '8610',
    'FOLLOW UP',
    'ERIC',
    'AETNA',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-10',
    NULL,
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-31'::timestamp,
    '13836',
    'FOLLOW UP',
    'ERIC',
    'AETNA',
    NULL,
    NULL,
    20,
    150,
    -130,
    1,
    '2025-10',
    NULL,
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-31'::timestamp,
    '8904',
    'FOLLOW UP',
    'ERIC',
    'BCBS',
    40,
    NULL,
    NULL,
    150,
    -110,
    1,
    '2025-10',
    NULL,
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-31'::timestamp,
    '10022',
    'FOLLOW UP',
    'WENDY',
    'AETNA',
    25,
    NULL,
    NULL,
    150,
    -125,
    1,
    '2025-10',
    NULL,
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-31'::timestamp,
    '13562',
    'FOLLOW UP',
    'WENDY',
    'CIGNA',
    50,
    NULL,
    NULL,
    150,
    -100,
    1,
    '2025-10',
    NULL,
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-31'::timestamp,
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
    '2025-10',
    NULL,
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-31'::timestamp,
    '3245',
    'FOLLOW UP',
    'WENDY',
    'BCBS',
    5,
    NULL,
    NULL,
    150,
    -145,
    1,
    '2025-10',
    NULL,
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-31'::timestamp,
    '9035',
    'MENTAL HEALTH',
    'SEAN',
    'OPTUM',
    NULL,
    NULL,
    45.26,
    150,
    -104.74,
    1,
    '2025-10',
    NULL,
    NULL,
    'pending',
    NULL
);

INSERT INTO cash_pay (
    appointment_date, patient_id, appointment_type, provider, insurance,
    copay, deductible, coinsurance, allowance, balance,
    visit_count, month_year, initials, notes, status, claim_number
) VALUES (
    '2025-10-31'::timestamp,
    '6923',
    'MENTAL HEALTH',
    'VICKY',
    'BCBS',
    35,
    NULL,
    NULL,
    150,
    -115,
    1,
    '2025-10',
    NULL,
    NULL,
    'pending',
    NULL
);

COMMIT;
