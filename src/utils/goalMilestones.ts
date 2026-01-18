/**
 * Goal Milestones Tracker
 * Track progress toward specific financial goals with probability estimates
 */

export interface Goal {
  id: string;
  name: string;
  targetAmount: number;
  targetDate?: Date;
  priority: 'high' | 'medium' | 'low';
  category: 'retirement' | 'house' | 'education' | 'emergency' | 'custom';
}

export interface GoalProgress {
  goal: Goal;
  currentAmount: number;
  percentComplete: number;
  amountRemaining: number;
  projectedCompletionDate: Date | null;
  yearsToGoal: number;
  monthlyContributionNeeded: number;
  probabilityOfSuccess: number; // Based on Monte Carlo
  onTrack: boolean;
  status: 'achieved' | 'on-track' | 'at-risk' | 'behind';
}

export interface MilestoneEvent {
  amount: number;
  label: string;
  percentOfGoal: number;
  projectedDate: Date | null;
  achieved: boolean;
}

export function calculateGoalProgress(
  goal: Goal,
  currentPortfolioValue: number,
  annualContribution: number,
  expectedReturn: number,
  volatility: number = 0.15,
  simulations: number = 1000
): GoalProgress {
  const currentAmount = currentPortfolioValue;
  const percentComplete = Math.min(100, (currentAmount / goal.targetAmount) * 100);
  const amountRemaining = Math.max(0, goal.targetAmount - currentAmount);

  // Calculate years to goal
  let yearsToGoal = 0;
  if (currentAmount < goal.targetAmount) {
    let balance = currentAmount;
    while (balance < goal.targetAmount && yearsToGoal < 100) {
      balance = balance * (1 + expectedReturn) + annualContribution;
      yearsToGoal++;
    }
    if (yearsToGoal >= 100) yearsToGoal = Infinity;
  }

  // Projected completion date
  const projectedCompletionDate = yearsToGoal !== Infinity && yearsToGoal > 0
    ? new Date(Date.now() + yearsToGoal * 365.25 * 24 * 60 * 60 * 1000)
    : yearsToGoal === 0 ? new Date() : null;

  // Monthly contribution needed to hit target
  let monthlyContributionNeeded = 0;
  if (goal.targetDate && amountRemaining > 0) {
    const monthsRemaining = Math.max(1,
      (goal.targetDate.getTime() - Date.now()) / (30.44 * 24 * 60 * 60 * 1000)
    );
    const monthlyReturn = Math.pow(1 + expectedReturn, 1/12) - 1;
    // PMT formula approximation
    const futureValueOfCurrent = currentAmount * Math.pow(1 + monthlyReturn, monthsRemaining);
    const amountNeededFromContributions = goal.targetAmount - futureValueOfCurrent;
    if (amountNeededFromContributions > 0) {
      monthlyContributionNeeded = amountNeededFromContributions * monthlyReturn /
        (Math.pow(1 + monthlyReturn, monthsRemaining) - 1);
    }
  }

  // Monte Carlo probability of success
  const probabilityOfSuccess = runGoalMonteCarlo(
    currentAmount,
    annualContribution,
    expectedReturn,
    volatility,
    goal.targetAmount,
    goal.targetDate ? Math.ceil((goal.targetDate.getTime() - Date.now()) / (365.25 * 24 * 60 * 60 * 1000)) : yearsToGoal,
    simulations
  );

  // Determine status
  let status: 'achieved' | 'on-track' | 'at-risk' | 'behind';
  let onTrack = false;

  if (percentComplete >= 100) {
    status = 'achieved';
    onTrack = true;
  } else if (probabilityOfSuccess >= 75) {
    status = 'on-track';
    onTrack = true;
  } else if (probabilityOfSuccess >= 50) {
    status = 'at-risk';
    onTrack = false;
  } else {
    status = 'behind';
    onTrack = false;
  }

  return {
    goal,
    currentAmount,
    percentComplete,
    amountRemaining,
    projectedCompletionDate,
    yearsToGoal,
    monthlyContributionNeeded: Math.max(0, monthlyContributionNeeded),
    probabilityOfSuccess,
    onTrack,
    status
  };
}

function runGoalMonteCarlo(
  initialBalance: number,
  annualContribution: number,
  expectedReturn: number,
  volatility: number,
  targetAmount: number,
  years: number,
  simulations: number
): number {
  if (years <= 0 || initialBalance >= targetAmount) return 100;

  let successCount = 0;

  for (let sim = 0; sim < simulations; sim++) {
    let balance = initialBalance;

    for (let year = 0; year < years; year++) {
      // Box-Muller for normal distribution
      const u1 = Math.random();
      const u2 = Math.random();
      const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
      const annualReturn = expectedReturn + volatility * z;

      balance = balance * (1 + annualReturn) + annualContribution;
    }

    if (balance >= targetAmount) {
      successCount++;
    }
  }

  return (successCount / simulations) * 100;
}

/**
 * Generate milestone markers for a goal
 */
export function generateMilestones(
  goal: Goal,
  currentAmount: number,
  annualContribution: number,
  expectedReturn: number
): MilestoneEvent[] {
  const milestonePercentages = [25, 50, 75, 90, 100];
  const milestones: MilestoneEvent[] = [];

  for (const pct of milestonePercentages) {
    const milestoneAmount = goal.targetAmount * (pct / 100);
    const achieved = currentAmount >= milestoneAmount;

    // Calculate when this milestone will be reached
    let yearsToMilestone = 0;
    if (!achieved) {
      let balance = currentAmount;
      while (balance < milestoneAmount && yearsToMilestone < 100) {
        balance = balance * (1 + expectedReturn) + annualContribution;
        yearsToMilestone++;
      }
    }

    const projectedDate = achieved
      ? new Date() // Already achieved
      : yearsToMilestone < 100
        ? new Date(Date.now() + yearsToMilestone * 365.25 * 24 * 60 * 60 * 1000)
        : null;

    milestones.push({
      amount: milestoneAmount,
      label: `${pct}% - $${formatCompact(milestoneAmount)}`,
      percentOfGoal: pct,
      projectedDate,
      achieved
    });
  }

  return milestones;
}

function formatCompact(value: number): string {
  if (value >= 1000000) return (value / 1000000).toFixed(1) + 'M';
  if (value >= 1000) return (value / 1000).toFixed(0) + 'K';
  return value.toFixed(0);
}

/**
 * Predefined common financial goals
 */
export const commonGoals: Omit<Goal, 'id'>[] = [
  {
    name: 'Emergency Fund',
    targetAmount: 25000,
    priority: 'high',
    category: 'emergency'
  },
  {
    name: 'House Down Payment',
    targetAmount: 100000,
    priority: 'high',
    category: 'house'
  },
  {
    name: 'Retirement (25x Expenses)',
    targetAmount: 1500000,
    priority: 'high',
    category: 'retirement'
  },
  {
    name: 'College Fund',
    targetAmount: 200000,
    priority: 'medium',
    category: 'education'
  },
  {
    name: 'Financial Independence',
    targetAmount: 2000000,
    priority: 'high',
    category: 'retirement'
  }
];
