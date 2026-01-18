/**
 * Scenario Analysis
 * Run bull/bear/base case projections side-by-side
 */

export interface ScenarioInputs {
  initialBalance: number;
  annualContribution: number;
  baseReturn: number; // Expected return in base case (decimal)
  years: number;
  inflationRate?: number;
}

export interface ScenarioResult {
  name: string;
  returnRate: number;
  finalValue: number;
  totalContributions: number;
  totalGrowth: number;
  realValue: number; // Inflation-adjusted
  cagr: number;
  yearByYear: { year: number; value: number; realValue: number }[];
}

export interface ScenarioAnalysisResults {
  bull: ScenarioResult;
  base: ScenarioResult;
  bear: ScenarioResult;
  stagflation: ScenarioResult;
  comparison: {
    bullVsBase: number; // percentage difference
    bearVsBase: number;
    spread: number; // bull - bear
  };
}

export function runScenarioAnalysis(inputs: ScenarioInputs): ScenarioAnalysisResults {
  const { initialBalance, annualContribution, baseReturn, years, inflationRate = 0.03 } = inputs;

  // Define scenario parameters
  const scenarios = {
    bull: {
      name: 'Bull Market',
      returnRate: baseReturn + 0.04, // +4% above base
      inflationRate: 0.025 // Lower inflation in bull markets
    },
    base: {
      name: 'Base Case',
      returnRate: baseReturn,
      inflationRate
    },
    bear: {
      name: 'Bear Market',
      returnRate: Math.max(0.01, baseReturn - 0.04), // -4% below base, min 1%
      inflationRate: 0.02 // Often lower inflation in recessions
    },
    stagflation: {
      name: 'Stagflation',
      returnRate: Math.max(0.01, baseReturn - 0.03), // Low returns
      inflationRate: 0.05 // High inflation
    }
  };

  const runScenario = (
    name: string,
    returnRate: number,
    scenarioInflation: number
  ): ScenarioResult => {
    const yearByYear: { year: number; value: number; realValue: number }[] = [];
    let balance = initialBalance;
    let totalContributions = initialBalance;
    let cumulativeInflation = 1;

    for (let year = 0; year <= years; year++) {
      cumulativeInflation = Math.pow(1 + scenarioInflation, year);
      yearByYear.push({
        year,
        value: balance,
        realValue: balance / cumulativeInflation
      });

      if (year < years) {
        balance = balance * (1 + returnRate) + annualContribution;
        totalContributions += annualContribution;
      }
    }

    const finalValue = balance;
    const totalGrowth = finalValue - totalContributions;
    const realValue = finalValue / Math.pow(1 + scenarioInflation, years);
    const cagr = Math.pow(finalValue / initialBalance, 1 / years) - 1;

    return {
      name,
      returnRate,
      finalValue,
      totalContributions,
      totalGrowth,
      realValue,
      cagr,
      yearByYear
    };
  };

  const bull = runScenario(scenarios.bull.name, scenarios.bull.returnRate, scenarios.bull.inflationRate);
  const base = runScenario(scenarios.base.name, scenarios.base.returnRate, scenarios.base.inflationRate);
  const bear = runScenario(scenarios.bear.name, scenarios.bear.returnRate, scenarios.bear.inflationRate);
  const stagflation = runScenario(scenarios.stagflation.name, scenarios.stagflation.returnRate, scenarios.stagflation.inflationRate);

  // Calculate comparisons
  const bullVsBase = ((bull.finalValue - base.finalValue) / base.finalValue) * 100;
  const bearVsBase = ((bear.finalValue - base.finalValue) / base.finalValue) * 100;
  const spread = bull.finalValue - bear.finalValue;

  return {
    bull,
    base,
    bear,
    stagflation,
    comparison: {
      bullVsBase,
      bearVsBase,
      spread
    }
  };
}

/**
 * Stress test specific events
 */
export interface StressTestResult {
  event: string;
  description: string;
  impactPercentage: number;
  portfolioAfter: number;
  recoveryYears: number;
}

export function runStressTests(
  portfolioValue: number,
  expectedReturn: number
): StressTestResult[] {
  const stressEvents = [
    { event: '2008 Financial Crisis', description: 'Similar to 2008 market crash', drop: 0.50, recoveryRate: 0.12 },
    { event: '2020 COVID Crash', description: 'Quick 35% drop with fast recovery', drop: 0.35, recoveryRate: 0.25 },
    { event: 'Dot-com Bubble', description: 'Extended bear market (2000-2002)', drop: 0.45, recoveryRate: 0.08 },
    { event: 'Black Monday', description: 'Single-day 22% crash', drop: 0.22, recoveryRate: 0.15 },
    { event: 'Lost Decade', description: 'Japan-style stagnation', drop: 0.20, recoveryRate: 0.02 }
  ];

  return stressEvents.map(event => {
    const portfolioAfter = portfolioValue * (1 - event.drop);
    const recoveryTarget = portfolioValue;
    const recoveryYears = Math.ceil(
      Math.log(recoveryTarget / portfolioAfter) / Math.log(1 + event.recoveryRate)
    );

    return {
      event: event.event,
      description: event.description,
      impactPercentage: -event.drop * 100,
      portfolioAfter,
      recoveryYears
    };
  });
}

/**
 * Sensitivity analysis - how changes in inputs affect outcomes
 */
export interface SensitivityResult {
  parameter: string;
  baseValue: number;
  variations: { value: number; outcome: number; percentChange: number }[];
}

export function runSensitivityAnalysis(
  initialBalance: number,
  annualContribution: number,
  expectedReturn: number,
  years: number
): SensitivityResult[] {
  const calculateOutcome = (
    init: number,
    contrib: number,
    ret: number,
    yrs: number
  ): number => {
    let balance = init;
    for (let y = 0; y < yrs; y++) {
      balance = balance * (1 + ret) + contrib;
    }
    return balance;
  };

  const baseOutcome = calculateOutcome(
    initialBalance,
    annualContribution,
    expectedReturn,
    years
  );

  // Return rate sensitivity
  const returnVariations = [-0.03, -0.02, -0.01, 0, 0.01, 0.02, 0.03].map(delta => {
    const newReturn = expectedReturn + delta;
    const outcome = calculateOutcome(initialBalance, annualContribution, newReturn, years);
    return {
      value: newReturn * 100,
      outcome,
      percentChange: ((outcome - baseOutcome) / baseOutcome) * 100
    };
  });

  // Contribution sensitivity
  const contribVariations = [-0.5, -0.25, 0, 0.25, 0.5, 0.75, 1.0].map(multiplier => {
    const newContrib = annualContribution * (1 + multiplier);
    const outcome = calculateOutcome(initialBalance, newContrib, expectedReturn, years);
    return {
      value: newContrib,
      outcome,
      percentChange: ((outcome - baseOutcome) / baseOutcome) * 100
    };
  });

  // Time horizon sensitivity
  const yearsVariations = [-10, -5, 0, 5, 10, 15, 20].map(delta => {
    const newYears = Math.max(1, years + delta);
    const outcome = calculateOutcome(initialBalance, annualContribution, expectedReturn, newYears);
    return {
      value: newYears,
      outcome,
      percentChange: ((outcome - baseOutcome) / baseOutcome) * 100
    };
  });

  return [
    {
      parameter: 'Expected Return (%)',
      baseValue: expectedReturn * 100,
      variations: returnVariations
    },
    {
      parameter: 'Annual Contribution ($)',
      baseValue: annualContribution,
      variations: contribVariations
    },
    {
      parameter: 'Time Horizon (Years)',
      baseValue: years,
      variations: yearsVariations
    }
  ];
}
