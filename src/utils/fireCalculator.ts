/**
 * FIRE (Financial Independence, Retire Early) Calculator
 * Calculates time to financial independence based on various withdrawal strategies
 */

export interface FIREInputs {
  currentPortfolioValue: number;
  annualContribution: number;
  expectedReturn: number; // as decimal (0.07 for 7%)
  annualExpenses: number;
  currentAge: number;
  volatility?: number; // for range calculations

  // Optional customizable parameters with smart defaults
  targetRetirementAge?: number; // default: 65
  withdrawalRate4pct?: number; // default: 0.04 (4%)
  withdrawalRate3pct?: number; // default: 0.03 (3%)
  withdrawalRate35pct?: number; // default: 0.035 (3.5%)
  leanFIREExpenseRatio?: number; // default: 0.7 (70% of expenses)
  inflationRate?: number; // default: 0.03 (3%)
}

export interface FIREResults {
  // Core metrics
  fireNumber25x: number; // 4% rule
  fireNumber33x: number; // 3% rule
  yearsToFIRE25x: number;
  yearsToFIRE33x: number;
  fireAge25x: number;
  fireAge33x: number;

  // Coast FIRE
  coastFIRENumber: number;
  isCoastFIREReached: boolean;
  yearsToCoastFIRE: number;

  // Barista/Lean FIRE
  leanFIRENumber: number; // 70% of expenses
  yearsToLeanFIRE: number;

  // Income projections at FIRE
  monthlyIncome4pct: number;
  monthlyIncome3pct: number;
  monthlyIncome35pct: number;

  // Progress
  progressTo25x: number; // percentage
  progressTo33x: number;

  // Range estimates (if volatility provided)
  bestCaseYears?: number;
  worstCaseYears?: number;

  // Trajectory
  projectedPath: { year: number; value: number; age: number }[];
}

export function calculateFIRE(inputs: FIREInputs): FIREResults {
  const {
    currentPortfolioValue,
    annualContribution,
    expectedReturn,
    annualExpenses,
    currentAge,
    volatility = 0.15,
    targetRetirementAge = 65,
    withdrawalRate4pct = 0.04,
    withdrawalRate3pct = 0.03,
    withdrawalRate35pct = 0.035,
    leanFIREExpenseRatio = 0.7,
    inflationRate = 0.03
  } = inputs;

  // FIRE numbers based on withdrawal rates (dynamic calculation)
  const fireNumber25x = annualExpenses / withdrawalRate4pct; // 4% withdrawal (or custom)
  const fireNumber33x = annualExpenses / withdrawalRate3pct; // 3% withdrawal (or custom)
  const leanFIRENumber = (annualExpenses * leanFIREExpenseRatio) / withdrawalRate4pct; // Lean FIRE with custom expense ratio

  // Coast FIRE: How much needed now to hit FIRE at target retirement age with no more contributions
  const yearsToRetirement = Math.max(0, targetRetirementAge - currentAge);
  const coastFIRENumber = fireNumber25x / Math.pow(1 + expectedReturn, yearsToRetirement);
  const isCoastFIREReached = currentPortfolioValue >= coastFIRENumber;

  // Calculate years to reach each target
  const yearsToTarget = (target: number): number => {
    if (currentPortfolioValue >= target) return 0;

    let balance = currentPortfolioValue;
    let years = 0;
    const maxYears = 100;

    while (balance < target && years < maxYears) {
      balance = balance * (1 + expectedReturn) + annualContribution;
      years++;
    }

    return years >= maxYears ? Infinity : years;
  };

  const yearsToFIRE25x = yearsToTarget(fireNumber25x);
  const yearsToFIRE33x = yearsToTarget(fireNumber33x);
  const yearsToLeanFIRE = yearsToTarget(leanFIRENumber);
  const yearsToCoastFIRE = yearsToTarget(coastFIRENumber);

  // Best/worst case with volatility
  const bestCaseReturn = expectedReturn + volatility * 0.5;
  const worstCaseReturn = Math.max(0.01, expectedReturn - volatility * 0.5);

  const yearsToTargetWithReturn = (target: number, rate: number): number => {
    if (currentPortfolioValue >= target) return 0;
    let balance = currentPortfolioValue;
    let years = 0;
    while (balance < target && years < 100) {
      balance = balance * (1 + rate) + annualContribution;
      years++;
    }
    return years >= 100 ? Infinity : years;
  };

  const bestCaseYears = yearsToTargetWithReturn(fireNumber25x, bestCaseReturn);
  const worstCaseYears = yearsToTargetWithReturn(fireNumber25x, worstCaseReturn);

  // Income projections at FIRE (using 25x target with dynamic withdrawal rates)
  const monthlyIncome4pct = fireNumber25x * withdrawalRate4pct / 12;
  const monthlyIncome3pct = fireNumber25x * withdrawalRate3pct / 12;
  const monthlyIncome35pct = fireNumber25x * withdrawalRate35pct / 12;

  // Progress percentages
  const progressTo25x = Math.min(100, (currentPortfolioValue / fireNumber25x) * 100);
  const progressTo33x = Math.min(100, (currentPortfolioValue / fireNumber33x) * 100);

  // Generate projection path
  const projectionYears = Math.min(Math.ceil(yearsToFIRE33x * 1.2), 50);
  const projectedPath: { year: number; value: number; age: number }[] = [];
  let balance = currentPortfolioValue;

  for (let year = 0; year <= projectionYears; year++) {
    projectedPath.push({
      year,
      value: balance,
      age: currentAge + year
    });
    balance = balance * (1 + expectedReturn) + annualContribution;
  }

  return {
    fireNumber25x,
    fireNumber33x,
    yearsToFIRE25x,
    yearsToFIRE33x,
    fireAge25x: currentAge + yearsToFIRE25x,
    fireAge33x: currentAge + yearsToFIRE33x,
    coastFIRENumber,
    isCoastFIREReached,
    yearsToCoastFIRE,
    leanFIRENumber,
    yearsToLeanFIRE,
    monthlyIncome4pct,
    monthlyIncome3pct,
    monthlyIncome35pct,
    progressTo25x,
    progressTo33x,
    bestCaseYears,
    worstCaseYears,
    projectedPath
  };
}

/**
 * Calculate safe withdrawal amount based on portfolio and strategy
 */
export function calculateSafeWithdrawal(
  portfolioValue: number,
  withdrawalRate: number, // as decimal
  inflationRate: number = 0.03 // default 3%, but can be customized
): { annual: number; monthly: number; inflationAdjusted: number } {
  const annual = portfolioValue * withdrawalRate;
  const monthly = annual / 12;
  const inflationAdjusted = annual * (1 - inflationRate);

  return { annual, monthly, inflationAdjusted };
}
