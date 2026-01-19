import { Plan } from '../types';

export interface PortfolioContext {
  plans: Plan[];
  results: any[];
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

export function buildPortfolioContext(portfolioData: PortfolioContext): string {
  const { plans, results, fireData } = portfolioData;

  let context = 'User Portfolio Summary:\n\n';

  // Plans summary
  if (plans.length > 0) {
    context += `Active Plans (${plans.length}):\n`;
    plans.forEach((plan, idx) => {
      const result = results[idx];
      if (result) {
        context += `- ${plan.name} (${plan.calculatorType.toUpperCase()})\n`;
        context += `  Final Value: $${Math.round(result.summary?.netEquity || 0).toLocaleString()}\n`;
        context += `  Total Invested: $${Math.round(result.summary?.cashExtracted || 0).toLocaleString()}\n`;

        if (result.summary?.roi) {
          context += `  ROI: ${result.summary.roi.toFixed(1)}%\n`;
        }

        if (result.summary?.annualizedReturn) {
          context += `  Annualized Return: ${result.summary.annualizedReturn.toFixed(1)}%\n`;
        }
      }
    });
    context += '\n';
  }

  // Aggregate portfolio value
  const totalValue = results.reduce((sum, r) => sum + (r.summary?.netEquity || 0), 0);
  const totalInvested = results.reduce((sum, r) => sum + (r.summary?.cashExtracted || 0), 0);

  if (totalValue > 0) {
    context += `Total Portfolio Value: $${Math.round(totalValue).toLocaleString()}\n`;
    context += `Total Invested: $${Math.round(totalInvested).toLocaleString()}\n`;
    context += `Overall Gain: $${Math.round(totalValue - totalInvested).toLocaleString()}\n\n`;
  }

  // FIRE data
  if (fireData) {
    context += `FIRE Analysis:\n`;
    context += `- Portfolio Value: $${Math.round(fireData.portfolioValue).toLocaleString()}\n`;
    context += `- Safe Withdrawal Rate: ${fireData.withdrawalRate}%\n`;
    context += `- Estimated Annual Income: $${Math.round(fireData.annualIncome).toLocaleString()}\n`;

    if (fireData.yearsToFire > 0) {
      context += `- Years to FIRE: ${fireData.yearsToFire}\n`;
    } else {
      context += `- FIRE Status: You may have reached financial independence!\n`;
    }
    context += '\n';
  }

  return context;
}

export function buildUserMessage(question: string, context: string): string {
  return `${context}\nUser Question: ${question}`;
}

export const EXAMPLE_QUESTIONS = [
  "Am I on track to retire comfortably?",
  "What if I retire 5 years early?",
  "Should I increase my contributions?",
  "How does my portfolio compare to retirement benchmarks?",
  "What's my biggest financial risk?",
  "How can I optimize my tax strategy?",
];
