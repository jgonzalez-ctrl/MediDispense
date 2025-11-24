-- Migration: Restore Billing Balances to Correct Formula
-- Purpose: Revert balance calculation to: Allowance - Total Debt (remaining credit)
-- Formula: Balance = Allowance - (Copay + Deductible + Coinsurance)
-- Date: November 24, 2025

BEGIN;

-- Recalculate all balances with CORRECT logic
-- Balance = Allowance - Total Debt (remaining credit)
-- Positive = patient has credit left
-- Negative = patient owes money (debt exceeds allowance)
UPDATE cash_pay
SET balance = (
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
  COUNT(*) FILTER (WHERE balance < 0) as negative_balances_owes,
  COUNT(*) FILTER (WHERE balance = 0) as zero_balances,
  COUNT(*) FILTER (WHERE balance > 0) as positive_balances_credit,
  ROUND(AVG(balance), 2) as avg_balance,
  MIN(balance) as min_balance,
  MAX(balance) as max_balance
FROM cash_pay;

-- Show top 5 patients who owe the most (negative balance)
SELECT 
  patient_id,
  ROUND(copay, 2) as copay,
  ROUND(deductible, 2) as deductible, 
  ROUND(coinsurance, 2) as coinsurance,
  ROUND(allowance, 2) as allowance,
  ROUND(balance, 2) as balance_credit,
  ROUND(copay + COALESCE(deductible, 0) + COALESCE(coinsurance, 0) - allowance, 2) as patient_owes
FROM cash_pay
WHERE balance < 0
ORDER BY balance ASC
LIMIT 5;

-- Show top 5 patients with most credit remaining (positive balance)
SELECT 
  patient_id,
  ROUND(copay, 2) as copay,
  ROUND(deductible, 2) as deductible, 
  ROUND(coinsurance, 2) as coinsurance,
  ROUND(allowance, 2) as allowance,
  ROUND(balance, 2) as balance_credit
FROM cash_pay
WHERE balance > 0
ORDER BY balance DESC
LIMIT 5;

COMMIT;

-- Expected results:
-- - Many negative balances (patients who owe money)
-- - Some positive balances (patients with credit remaining)
-- - Balance represents: Allowance - Total Debt
