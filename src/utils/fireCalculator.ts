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
    volatility = 0.15
  } = inputs;

  // FIRE numbers based on withdrawal rates
  const fireNumber25x = annualExpenses * 25; // 4% withdrawal
  const fireNumber33x = annualExpenses * 33.33; // 3% withdrawal
  const leanFIRENumber = annualExpenses * 0.7 * 25; // 70% expenses at 4%

  // Coast FIRE: How much needed now to hit FIRE at 65 with no more contributions
  const yearsTo65 = Math.max(0, 65 - currentAge);
  const coastFIRENumber = fireNumber25x / Math.pow(1 + expectedReturn, yearsTo65);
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

  // Income projections at FIRE (using 25x target)
  const monthlyIncome4pct = fireNumber25x * 0.04 / 12;
  const monthlyIncome3pct = fireNumber25x * 0.03 / 12;
  const monthlyIncome35pct = fireNumber25x * 0.035 / 12;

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
  inflationRate: number = 0.03
): { annual: number; monthly: number; inflationAdjusted: number } {
  const annual = portfolioValue * withdrawalRate;
  const monthly = annual / 12;
  const inflationAdjusted = annual * (1 - inflationRate);

  return { annual, monthly, inflationAdjusted };
}
