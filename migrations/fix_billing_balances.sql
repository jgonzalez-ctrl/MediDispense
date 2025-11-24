-- Migration: Fix Billing Balances
-- Purpose: Recalculate all cash_pay balances to ensure they are never negative
-- Formula: Balance = MAX(0, Total Debt - Allowance)
-- Date: November 24, 2025

BEGIN;

-- Step 1: Recalculate all balances with correct logic
-- Balance should never be negative - if allowance covers all debt, balance is 0
UPDATE cash_pay
SET balance = GREATEST(0, 
    COALESCE(copay, 0) + 
    COALESCE(deductible, 0) + 
    COALESCE(coinsurance, 0) - 
    COALESCE(allowance, 150)
  ),
  updated_at = NOW();

-- Step 2: Display summary of changes
SELECT 
  '✅ MIGRATION COMPLETED' as status,
  COUNT(*) as total_records,
  COUNT(*) FILTER (WHERE balance < 0) as negative_balances,
  COUNT(*) FILTER (WHERE balance = 0) as zero_balances,
  COUNT(*) FILTER (WHERE balance > 0) as positive_balances,
  ROUND(AVG(balance), 2) as avg_balance,
  MIN(balance) as min_balance,
  MAX(balance) as max_balance
FROM cash_pay;

-- Step 3: Show top 5 patients with highest balance
SELECT 
  patient_id,
  ROUND(copay, 2) as copay,
  ROUND(deductible, 2) as deductible, 
  ROUND(coinsurance, 2) as coinsurance,
  ROUND(allowance, 2) as allowance,
  ROUND(balance, 2) as balance,
  ROUND(copay + COALESCE(deductible, 0) + COALESCE(coinsurance, 0), 2) as total_debt
FROM cash_pay
WHERE balance > 0
ORDER BY balance DESC
LIMIT 5;

COMMIT;

-- Expected results:
-- - 0 negative balances
-- - Most balances should be $0 (allowance covers the debt)
-- - Only patients with debt > $150 will have positive balance
