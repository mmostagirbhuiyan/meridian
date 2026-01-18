export interface HSAInputs {
  initialBalance: number;
  annualContribution: number;
  annualMedicalExpenses: number;
  annualGrowthRate: number; // percent
  years: number;
}

import { YearlyResult } from '../components/ResultsTable';
import { REITCalculatorSummary } from './reitCalculator';

export function calculateHSA(inputs: HSAInputs): { results: YearlyResult[]; summary: REITCalculatorSummary } {
  const { initialBalance, annualContribution, annualMedicalExpenses, annualGrowthRate, years } = inputs;
  let balance = initialBalance;
  let totalContributions = 0;
  let totalWithdrawals = 0;
  const results: YearlyResult[] = [];
  for (let year = 1; year <= years; year++) {
    // Add contribution first
    const availableFunds = balance + annualContribution;
    // Only withdraw what's available (can't go negative)
    const actualWithdrawal = Math.min(annualMedicalExpenses, Math.max(0, availableFunds));
    balance = (availableFunds - actualWithdrawal) * (1 + annualGrowthRate / 100);
    totalContributions += annualContribution;
    totalWithdrawals += actualWithdrawal;
    const invested = initialBalance + totalContributions;
    const roi = invested > 0 ? ((balance + totalWithdrawals - invested) / invested) * 100 : 0;
    results.push({
      year,
      propertyCount: 0,
      action: '',
      totalValue: balance,
      totalDebt: 0,
      netEquity: balance,
      annualCashFlow: annualContribution - annualMedicalExpenses,
      cashBalance: initialBalance + totalContributions - totalWithdrawals,
      totalDebtService: 0,
      roi,
    });
  }
  const final = results[results.length - 1];
  const totalInvested = initialBalance + totalContributions;
  const roiFinal = totalInvested > 0 ? ((final.netEquity + totalWithdrawals - totalInvested) / totalInvested) * 100 : 0;
  // Use totalInvested as base, including withdrawals as realized value
  const totalValue = final.netEquity + totalWithdrawals;
  const annualizedReturn = totalInvested > 0 ? (Math.pow(totalValue / totalInvested, 1 / years) - 1) * 100 : 0;
  const summary: REITCalculatorSummary = {
    propertyCount: 0,
    portfolioValue: final.netEquity,
    netEquity: final.netEquity,
    totalDebt: 0,
    roi: roiFinal,
    cashExtracted: totalContributions,
    annualizedReturn,
    equityMultiple: totalInvested > 0 ? (final.netEquity + totalWithdrawals) / totalInvested : 0,
    years,
  };
  return { results, summary };
}


