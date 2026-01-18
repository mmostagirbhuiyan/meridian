import { YearlyResult } from '../components/ResultsTable';
import { REITCalculatorSummary } from './reitCalculator';

export interface BrokerageInputs {
  initialBalance: number;
  contributionAmount: number;
  contributionFrequency: 'annual' | 'monthly';
  annualReturnRate: number; // percent
  taxRate: number; // percent
  years: number;
  stopContributionsYear?: number;
}

export function calculateBrokerage(inputs: BrokerageInputs): { results: YearlyResult[]; summary: REITCalculatorSummary } {
  const { initialBalance, contributionAmount, contributionFrequency, annualReturnRate, taxRate, years, stopContributionsYear } = inputs;
  let balance = initialBalance;
  let totalContributions = 0;
  const results: YearlyResult[] = [];

  if (contributionFrequency === 'monthly') {
    const monthlyReturn = Math.pow(1 + annualReturnRate / 100, 1 / 12) - 1;
    let yearlyContribution = 0;
    for (let month = 1; month <= years * 12; month++) {
      const currentYear = Math.ceil(month / 12);
      const contribution = !stopContributionsYear || currentYear <= stopContributionsYear ? contributionAmount : 0;
      balance = (balance + contribution) * (1 + monthlyReturn);
      totalContributions += contribution;
      yearlyContribution += contribution;
      if (month % 12 === 0) {
        const year = month / 12;
        const invested = initialBalance + totalContributions;
        const roi = invested > 0 ? ((balance - invested) / invested) * 100 : 0;
        results.push({
          year,
          propertyCount: 0,
          action: '',
          totalValue: balance,
          totalDebt: 0,
          netEquity: balance,
          annualCashFlow: yearlyContribution,
          cashBalance: initialBalance + totalContributions,
          totalDebtService: 0,
          roi,
        });
        yearlyContribution = 0;
      }
    }
  } else {
    for (let year = 1; year <= years; year++) {
      const contribution = !stopContributionsYear || year <= stopContributionsYear ? contributionAmount : 0;
      balance = (balance + contribution) * (1 + annualReturnRate / 100);
      totalContributions += contribution;
      const invested = initialBalance + totalContributions;
      const roi = invested > 0 ? ((balance - invested) / invested) * 100 : 0;
      results.push({
        year,
        propertyCount: 0,
        action: '',
        totalValue: balance,
        totalDebt: 0,
        netEquity: balance,
        annualCashFlow: contribution,
        cashBalance: initialBalance + totalContributions,
        totalDebtService: 0,
        roi,
      });
    }
  }

  const final = results[results.length - 1];
  const totalInvested = initialBalance + totalContributions;
  // Capital gains tax only applies to gains, not the principal/contributions
  const gains = Math.max(0, balance - totalInvested);
  const afterTax = totalInvested + gains * (1 - taxRate / 100);
  const roi = totalInvested > 0 ? ((afterTax - totalInvested) / totalInvested) * 100 : 0;
  // Use totalInvested as base to handle cases where initialBalance is 0
  const annualizedReturn = totalInvested > 0 ? (Math.pow(afterTax / totalInvested, 1 / years) - 1) * 100 : 0;
  const summary: REITCalculatorSummary = {
    propertyCount: 0,
    portfolioValue: afterTax,
    netEquity: afterTax,
    totalDebt: 0,
    roi,
    cashExtracted: totalContributions,
    annualizedReturn,
    equityMultiple: totalInvested > 0 ? afterTax / totalInvested : 0,
    years,
  };

  return { results, summary };
}
