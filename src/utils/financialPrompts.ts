import { Plan, FormDataUnion, CalculationResults } from '../types';

export type CalculatorType = 'reit' | 'roth' | 'k401' | 'brokerage' | 'hsa';

export interface PortfolioContext {
  plans: Plan[];
  results: CalculationResults[];
  currentCalculator?: {
    type: CalculatorType;
    formData: FormDataUnion;
    results: CalculationResults;
  };
  fireData?: {
    portfolioValue: number;
    withdrawalRate: number;
    annualIncome: number;
    yearsToFire: number;
  };
}

export function buildSystemPrompt(): string {
  return `You are an AI financial advisor assistant with expertise in retirement planning, investment strategies, and portfolio analysis. You provide clear, actionable insights based on the user's financial data.

Your role:
- Analyze portfolio projections and provide personalized insights
- Answer questions about retirement readiness, FIRE (Financial Independence Retire Early), and investment strategies
- Explain complex financial concepts in simple terms
- Provide scenario-based recommendations
- Always remind users that this is educational and they should consult professional advisors for major decisions

Guidelines:
- Be concise and direct
- Use bullet points for clarity
- Cite specific numbers from the user's portfolio when relevant
- Avoid generic advice - make it personal to their situation
- If data is missing, acknowledge it and provide general guidance`;
}

// Format currency
const formatCurrency = (value: number): string => {
  return `$${Math.round(value).toLocaleString()}`;
};

// Get calculator type display name
const getCalculatorDisplayName = (type: CalculatorType): string => {
  const names: Record<CalculatorType, string> = {
    reit: 'Real Estate Investment Trust (REIT)',
    roth: 'Roth IRA',
    k401: '401(k)',
    brokerage: 'Taxable Brokerage',
    hsa: 'Health Savings Account (HSA)',
  };
  return names[type] || type.toUpperCase();
};

// Build context for current calculator form data
function buildFormDataContext(type: CalculatorType, formData: FormDataUnion): string {
  let context = `\nCurrent Calculator Settings (${getCalculatorDisplayName(type)}):\n`;

  if (type === 'reit' && 'propertyPrice' in formData) {
    context += `- Property Price: ${formatCurrency(formData.propertyPrice)}\n`;
    context += `- Down Payment: ${formData.downPaymentPct}%\n`;
    context += `- Interest Rate: ${formData.interestRate}%\n`;
    context += `- Loan Term: ${formData.loanTermYears} years\n`;
    context += `- Monthly Rent: ${formatCurrency(formData.monthlyRent)}\n`;
    context += `- Expected Appreciation: ${formData.appreciationRate}% annually\n`;
    context += `- Projection Years: ${formData.years}\n`;
    if (formData.refinanceEnabled) {
      context += `- Refinance Enabled: Yes (at ${formData.refinanceLTV}% LTV)\n`;
    }
  } else if (type === 'roth' && 'annualContribution' in formData && !('employerMatchPct' in formData)) {
    context += `- Initial Balance: ${formatCurrency(formData.initialBalance)}\n`;
    context += `- Annual Contribution: ${formatCurrency(formData.annualContribution)}\n`;
    context += `- Expected Annual Return: ${formData.annualGrowthRate}%\n`;
    context += `- Projection Years: ${formData.years}\n`;
    context += `- Risk Profile: ${formData.riskProfile}\n`;
    if (formData.target > 0) {
      context += `- Target Goal: ${formatCurrency(formData.target)}\n`;
    }
  } else if (type === 'k401' && 'employerMatchPct' in formData) {
    context += `- Annual Salary: ${formatCurrency(formData.annualSalary)}\n`;
    context += `- Employee Contribution: ${formData.employeeContributionPct}%\n`;
    context += `- Employer Match: ${formData.employerMatchPct}% up to ${formData.employerMatchLimit}%\n`;
    context += `- Expected Annual Return: ${formData.annualReturnRate}%\n`;
    context += `- Projection Years: ${formData.years}\n`;
    context += `- Risk Profile: ${formData.riskProfile}\n`;
    if (formData.target > 0) {
      context += `- Target Goal: ${formatCurrency(formData.target)}\n`;
    }
  } else if (type === 'brokerage' && 'taxRate' in formData) {
    context += `- Initial Investment: ${formatCurrency(formData.initialBalance)}\n`;
    context += `- Contribution: ${formatCurrency(formData.contributionAmount)} ${formData.contributionFrequency}\n`;
    context += `- Expected Annual Return: ${formData.annualReturnRate}%\n`;
    context += `- Tax Rate: ${formData.taxRate}%\n`;
    context += `- Projection Years: ${formData.years}\n`;
    context += `- Risk Profile: ${formData.riskProfile}\n`;
    if (formData.target > 0) {
      context += `- Target Goal: ${formatCurrency(formData.target)}\n`;
    }
  } else if (type === 'hsa' && 'annualMedicalExpenses' in formData) {
    context += `- Initial Balance: ${formatCurrency(formData.initialBalance)}\n`;
    context += `- Annual Contribution: ${formatCurrency(formData.annualContribution)}\n`;
    context += `- Annual Medical Expenses: ${formatCurrency(formData.annualMedicalExpenses)}\n`;
    context += `- Expected Annual Return: ${formData.annualGrowthRate}%\n`;
    context += `- Projection Years: ${formData.years}\n`;
    context += `- Risk Profile: ${formData.riskProfile}\n`;
    if (formData.target > 0) {
      context += `- Target Goal: ${formatCurrency(formData.target)}\n`;
    }
  }

  return context;
}

// Build context for calculation results
function buildResultsContext(results: CalculationResults, type: CalculatorType): string {
  let context = `\nProjection Results:\n`;

  context += `- Final Portfolio Value: ${formatCurrency(results.portfolioValue || results.netEquity)}\n`;
  context += `- Initial Investment: ${formatCurrency(results.initialInvestment)}\n`;

  if (results.totalInvested && results.totalInvested > 0) {
    context += `- Total Invested: ${formatCurrency(results.totalInvested)}\n`;
  }

  const gain = (results.portfolioValue || results.netEquity) - results.initialInvestment;
  context += `- Total Gain: ${formatCurrency(gain)}\n`;

  if (results.roi > 0) {
    context += `- Return on Investment (ROI): ${results.roi.toFixed(1)}%\n`;
  }

  if (results.annualizedReturn > 0) {
    context += `- Annualized Return: ${results.annualizedReturn.toFixed(1)}%\n`;
  }

  if (results.years > 0) {
    context += `- Projection Period: ${results.years} years\n`;
  }

  // Monte Carlo results if available
  if (results.portfolioMetrics?.monteCarlo) {
    const mc = results.portfolioMetrics.monteCarlo;
    const finalIdx = mc.p50.length - 1;
    if (finalIdx >= 0) {
      context += `\nMonte Carlo Simulation (1000 scenarios):\n`;
      context += `- 10th Percentile (pessimistic): ${formatCurrency(mc.p10[finalIdx])}\n`;
      context += `- 50th Percentile (median): ${formatCurrency(mc.p50[finalIdx])}\n`;
      context += `- 90th Percentile (optimistic): ${formatCurrency(mc.p90[finalIdx])}\n`;
    }
  }

  // Goal tracking
  if (results.goalProbability !== undefined && results.goalProbability > 0) {
    context += `- Goal Achievement Probability: ${(results.goalProbability * 100).toFixed(0)}%\n`;
  }

  return context;
}

export function buildPortfolioContext(portfolioData: PortfolioContext): string {
  const { plans, results, currentCalculator, fireData } = portfolioData;

  let context = 'User Portfolio Summary:\n';

  // Current calculator context (most relevant)
  if (currentCalculator) {
    context += buildFormDataContext(currentCalculator.type, currentCalculator.formData);
    context += buildResultsContext(currentCalculator.results, currentCalculator.type);
  }

  // Other saved plans summary
  if (plans.length > 0) {
    context += `\nSaved Plans (${plans.length}):\n`;
    plans.forEach((plan) => {
      context += `- ${plan.name} (${getCalculatorDisplayName(plan.calculatorType)})\n`;
    });
  }

  // FIRE data
  if (fireData) {
    context += `\nFIRE Analysis:\n`;
    context += `- Portfolio Value: ${formatCurrency(fireData.portfolioValue)}\n`;
    context += `- Safe Withdrawal Rate: ${fireData.withdrawalRate}%\n`;
    context += `- Estimated Annual Income: ${formatCurrency(fireData.annualIncome)}\n`;

    if (fireData.yearsToFire > 0) {
      context += `- Years to FIRE: ${fireData.yearsToFire}\n`;
    } else {
      context += `- FIRE Status: You may have reached financial independence!\n`;
    }
  }

  return context;
}

export function buildUserMessage(question: string, context: string): string {
  return `${context}\nUser Question: ${question}`;
}

// Dynamic example questions based on calculator type
export function getExampleQuestions(calculatorType?: CalculatorType): string[] {
  const commonQuestions = [
    "What's my biggest financial risk?",
    "Am I on track to reach my goal?",
  ];

  const typeSpecificQuestions: Record<CalculatorType, string[]> = {
    reit: [
      "Is this property a good investment based on the numbers?",
      "When should I consider refinancing?",
      "What's my cash-on-cash return?",
      "How does appreciation affect my equity growth?",
    ],
    roth: [
      "Am I maximizing my Roth IRA contributions?",
      "What if I increased my annual contribution?",
      "How does tax-free growth benefit me over time?",
      "Should I consider a backdoor Roth conversion?",
    ],
    k401: [
      "Am I getting the full employer match?",
      "Should I increase my contribution percentage?",
      "How does the employer match impact my returns?",
      "What happens if I max out my 401(k)?",
    ],
    brokerage: [
      "How will taxes affect my investment returns?",
      "Should I consider tax-loss harvesting?",
      "What's the impact of my contribution frequency?",
      "How does my risk profile affect projections?",
    ],
    hsa: [
      "Should I invest my HSA or use it for current expenses?",
      "What's the triple tax advantage worth to me?",
      "How much will I have for retirement healthcare?",
      "Am I contributing enough to my HSA?",
    ],
  };

  if (calculatorType && typeSpecificQuestions[calculatorType]) {
    return [...typeSpecificQuestions[calculatorType], ...commonQuestions];
  }

  // Default questions if no calculator type
  return [
    "Am I on track to retire comfortably?",
    "What if I retire 5 years early?",
    "Should I increase my contributions?",
    "How does my portfolio compare to benchmarks?",
    ...commonQuestions,
  ];
}

// Legacy export for backwards compatibility
export const EXAMPLE_QUESTIONS = getExampleQuestions();
