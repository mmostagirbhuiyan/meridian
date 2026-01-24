/**
 * FIRE (Financial Independence, Retire Early) Calculator
 * Calculates time to financial independence using actual calculator projections
 */

// Simplified projection type - what we need from YearlyResult
export interface YearlyProjection {
  year: number;
  netEquity: number;
}

export interface FIREInputs {
  // The actual year-by-year projections from the calculator
  yearlyProjections: YearlyProjection[];

  // User-provided FIRE parameters
  annualExpenses: number;
  currentAge: number;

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

  // Current portfolio value (from projections)
  currentPortfolioValue: number;

  // Derived expected return from projections
  impliedAnnualReturn: number;

  // Range estimates
  bestCaseYears?: number;
  worstCaseYears?: number;

  // Trajectory (from actual projections)
  projectedPath: { year: number; value: number; age: number }[];
}

/**
 * Calculate the implied annual growth rate from projections
 * Uses CAGR formula: (endValue/startValue)^(1/years) - 1
 */
function calculateImpliedReturn(projections: YearlyProjection[]): number {
  if (projections.length < 2) return 0.07; // Default fallback

  const startValue = projections[0].netEquity;
  const endValue = projections[projections.length - 1].netEquity;
  const years = projections.length - 1;

  if (startValue <= 0 || endValue <= 0 || years <= 0) return 0.07;

  // For projections with contributions, we need to estimate the return differently
  // We'll use year-over-year growth rates and average them
  let totalGrowthRate = 0;
  let validYears = 0;

  for (let i = 1; i < projections.length; i++) {
    const prevValue = projections[i - 1].netEquity;
    const currValue = projections[i].netEquity;

    if (prevValue > 0) {
      // This captures growth + contributions, but it's the best we can do
      // without knowing exact contribution amounts
      const yearGrowth = (currValue - prevValue) / prevValue;
      // Cap extreme values
      if (yearGrowth > -0.5 && yearGrowth < 2) {
        totalGrowthRate += yearGrowth;
        validYears++;
      }
    }
  }

  if (validYears === 0) return 0.07;

  const avgGrowthRate = totalGrowthRate / validYears;
  // Clamp to reasonable range
  return Math.max(0.01, Math.min(0.25, avgGrowthRate));
}

/**
 * Find the year when portfolio first reaches or exceeds a target value
 * Returns the year number, or Infinity if never reached within projections
 */
function findYearToTarget(
  projections: YearlyProjection[],
  target: number,
  impliedReturn: number
): number {
  // Check if already at target
  if (projections.length > 0 && projections[0].netEquity >= target) {
    return 0;
  }

  // Search through projections
  for (let i = 1; i < projections.length; i++) {
    if (projections[i].netEquity >= target) {
      return projections[i].year;
    }
  }

  // Target not reached within projection period
  // Extrapolate using the implied return rate
  if (projections.length === 0) return Infinity;

  const lastProjection = projections[projections.length - 1];
  const lastValue = lastProjection.netEquity;
  const lastYear = lastProjection.year;

  if (lastValue <= 0) return Infinity;

  // Calculate how many more years needed at implied return rate
  // FV = PV * (1 + r)^n => n = ln(FV/PV) / ln(1 + r)
  const additionalYears = Math.log(target / lastValue) / Math.log(1 + impliedReturn);

  if (!isFinite(additionalYears) || additionalYears < 0) {
    // Already past target or calculation error
    return lastYear;
  }

  if (additionalYears > 100) {
    return Infinity;
  }

  return lastYear + Math.ceil(additionalYears);
}

export function calculateFIRE(inputs: FIREInputs): FIREResults {
  const {
    yearlyProjections,
    annualExpenses,
    currentAge,
    targetRetirementAge = 65,
    withdrawalRate4pct = 0.04,
    withdrawalRate3pct = 0.03,
    withdrawalRate35pct = 0.035,
    leanFIREExpenseRatio = 0.7,
  } = inputs;

  // Get current portfolio value from first projection (year 0 or year 1)
  const currentPortfolioValue = yearlyProjections.length > 0
    ? yearlyProjections[0].netEquity
    : 0;

  // Calculate implied return from the projections
  const impliedAnnualReturn = calculateImpliedReturn(yearlyProjections);

  // FIRE numbers based on withdrawal rates (dynamic calculation)
  const fireNumber25x = annualExpenses / withdrawalRate4pct;
  const fireNumber33x = annualExpenses / withdrawalRate3pct;
  const leanFIRENumber = (annualExpenses * leanFIREExpenseRatio) / withdrawalRate4pct;

  // Coast FIRE: How much needed now to hit FIRE at target retirement age with no more contributions
  const yearsToRetirement = Math.max(0, targetRetirementAge - currentAge);
  const coastFIRENumber = yearsToRetirement > 0
    ? fireNumber25x / Math.pow(1 + impliedAnnualReturn, yearsToRetirement)
    : fireNumber25x;
  const isCoastFIREReached = currentPortfolioValue >= coastFIRENumber;

  // Find years to reach each target using actual projections
  const yearsToFIRE25x = findYearToTarget(yearlyProjections, fireNumber25x, impliedAnnualReturn);
  const yearsToFIRE33x = findYearToTarget(yearlyProjections, fireNumber33x, impliedAnnualReturn);
  const yearsToLeanFIRE = findYearToTarget(yearlyProjections, leanFIRENumber, impliedAnnualReturn);
  const yearsToCoastFIRE = findYearToTarget(yearlyProjections, coastFIRENumber, impliedAnnualReturn);

  // Best/worst case estimates using volatility adjustments
  const volatility = 0.15;
  const bestCaseReturn = impliedAnnualReturn + volatility * 0.5;
  const worstCaseReturn = Math.max(0.01, impliedAnnualReturn - volatility * 0.5);

  // For best/worst case, extrapolate from current position
  const bestCaseYears = currentPortfolioValue >= fireNumber25x ? 0 :
    Math.ceil(Math.log(fireNumber25x / currentPortfolioValue) / Math.log(1 + bestCaseReturn));
  const worstCaseYears = currentPortfolioValue >= fireNumber25x ? 0 :
    Math.ceil(Math.log(fireNumber25x / currentPortfolioValue) / Math.log(1 + worstCaseReturn));

  // Income projections at FIRE (using 25x target with dynamic withdrawal rates)
  const monthlyIncome4pct = fireNumber25x * withdrawalRate4pct / 12;
  const monthlyIncome3pct = fireNumber25x * withdrawalRate3pct / 12;
  const monthlyIncome35pct = fireNumber25x * withdrawalRate35pct / 12;

  // Progress percentages
  const progressTo25x = Math.min(100, (currentPortfolioValue / fireNumber25x) * 100);
  const progressTo33x = Math.min(100, (currentPortfolioValue / fireNumber33x) * 100);

  // Build projected path from actual projections
  const projectedPath = yearlyProjections.map(p => ({
    year: p.year,
    value: p.netEquity,
    age: currentAge + p.year
  }));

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
    currentPortfolioValue,
    impliedAnnualReturn,
    bestCaseYears: isFinite(bestCaseYears) && bestCaseYears < 100 ? bestCaseYears : undefined,
    worstCaseYears: isFinite(worstCaseYears) && worstCaseYears < 100 ? worstCaseYears : undefined,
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
