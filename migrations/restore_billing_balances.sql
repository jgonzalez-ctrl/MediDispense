-- Migration: Restore Billing Balances to Correct Formula
-- Purpose: Balance = MAX(0, Allowance - Received) - credit remaining from allowance
-- Patient Due = MAX(0, Received - Allowance) - what patient owes
-- Date: November 24, 2025

BEGIN;

-- Recalculate all balances with CORRECT logic
-- Balance = MAX(0, Allowance - Received)
-- Never negative - represents credit remaining from allowance
UPDATE cash_pay
SET balance = GREATEST(
    0,
    COALESCE(allowance, 150) - (
      COALESCE(copay, 0) + 
      COALESCE(deductible, 0) + 
      COALESCE(coinsurance, 0)
    )
  ),
  updated_at = NOW();

-- Display summary of results
SELECT 
  '✅ BALANCE RESTORATION COMPLETED' as status,
  COUNT(*) as total_records,
  COUNT(*) FILTER (WHERE balance = 0) as zero_balance_records,
  COUNT(*) FILTER (WHERE balance > 0) as positive_balance_records,
  ROUND(AVG(balance), 2) as avg_balance,
  MIN(balance) as min_balance,
  MAX(balance) as max_balance
FROM cash_pay;

-- Show patients who owe money (Patient Due > 0)
-- Patient Due = Received - Allowance (when Received > Allowance)
SELECT 
  patient_id,
  ROUND(copay, 2) as copay,
  ROUND(deductible, 2) as deductible, 
  ROUND(coinsurance, 2) as coinsurance,
  ROUND(copay + COALESCE(deductible, 0) + COALESCE(coinsurance, 0), 2) as received,
  ROUND(allowance, 2) as allowance,
  ROUND(balance, 2) as balance_credit,
  ROUND(
    GREATEST(0, copay + COALESCE(deductible, 0) + COALESCE(coinsurance, 0) - allowance), 
    2
  ) as patient_due
FROM cash_pay
WHERE (copay + COALESCE(deductible, 0) + COALESCE(coinsurance, 0)) > allowance
ORDER BY (copay + COALESCE(deductible, 0) + COALESCE(coinsurance, 0) - allowance) DESC
LIMIT 10;

-- Show patients with credit remaining (Balance > 0)
SELECT 
  patient_id,
  ROUND(copay, 2) as copay,
  ROUND(deductible, 2) as deductible, 
  ROUND(coinsurance, 2) as coinsurance,
  ROUND(copay + COALESCE(deductible, 0) + COALESCE(coinsurance, 0), 2) as received,
  ROUND(allowance, 2) as allowance,
  ROUND(balance, 2) as balance_credit
FROM cash_pay
WHERE balance > 0
ORDER BY balance DESC
LIMIT 10;

COMMIT;

-- Expected results:
-- - Balance is always >= 0 (credit remaining from allowance)
-- - Patient Due calculated as MAX(0, Received - Allowance)
