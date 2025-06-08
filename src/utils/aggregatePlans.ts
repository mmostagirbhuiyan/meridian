import { PlanResult } from '../types';
import { YearlyResult } from '../components/ResultsTable';
import { REITCalculatorSummary } from '../logic/reitCalculator';
import { runMonteCarlo } from './monteCarlo';
import { riskVolatility, RiskLevel } from './riskProfiles';

export interface AggregateSummary extends REITCalculatorSummary {
  rangeLow?: number;
  rangeHigh?: number;
}

export interface AggregateResult {
  results: YearlyResult[];
  summary: AggregateSummary;
}

export function aggregatePlanResults(planResults: PlanResult[]): AggregateResult {
  const maxYears = Math.max(...planResults.map(p => p.result.results.length));
  const results: YearlyResult[] = [];

  for (let i = 0; i < maxYears; i++) {
    const agg: YearlyResult = {
      year: i + 1,
      propertyCount: 0,
      action: '',
      totalValue: 0,
      totalDebt: 0,
      netEquity: 0,
      annualCashFlow: 0,
      cashBalance: 0,
      totalDebtService: 0,
      roi: 0,
    };
    for (const { result } of planResults) {
      const r = result.results[Math.min(i, result.results.length - 1)];
      agg.propertyCount += r.propertyCount;
      agg.totalValue += r.totalValue;
      agg.totalDebt += r.totalDebt;
      agg.netEquity += r.netEquity;
      agg.annualCashFlow += r.annualCashFlow;
      agg.cashBalance += r.cashBalance;
      agg.totalDebtService += r.totalDebtService;
    }
    results.push(agg);
  }

  const final = results[results.length - 1];
  const cashExtracted = planResults.reduce(
    (sum, p) => sum + (p.result.summary.cashExtracted || 0),
    0
  );
  const years = maxYears;

  const contributions: number[] = Array.from({ length: years }, () => 0);
  let totalInitial = 0;
  let totalReturn = 0;
  let totalVol = 0;
  let count = 0;

  for (const { plan, result } of planResults) {
    const fd: any = plan.formData;
    const initial =
      plan.calculatorType === 'reit'
        ? fd.initialCash ?? 0
        : fd.initialBalance ?? 0;
    totalInitial += initial;
    result.results.forEach((r, idx) => {
      if (idx < years) contributions[idx] += r.annualCashFlow;
    });
    let er =
      fd.annualReturnRate ??
      fd.annualGrowthRate ??
      fd.appreciationRate ??
      result.summary.annualizedReturn ??
      0;
    totalReturn += er;
    if (fd.riskProfile) {
      totalVol += riskVolatility[fd.riskProfile as RiskLevel];
      count++;
    }
  }

  const expectedReturn = totalReturn / planResults.length;
  const volatility = count > 0 ? totalVol / count : 12;
  let mc: ReturnType<typeof runMonteCarlo> | null = null;
  if (
    (totalInitial > 0 || contributions.some(c => c !== 0)) &&
    expectedReturn > 0
  ) {
    mc = runMonteCarlo({
      initialBalance: totalInitial,
      contributions,
      expectedReturn,
      volatility,
    });
  }

  const finalMedian = mc ? mc.p50[mc.p50.length - 1] : final.netEquity;
  const totalContributions = contributions.reduce((a, b) => a + b, 0);
  const totalInvested = totalInitial + totalContributions;

  const summary: AggregateSummary = {
    propertyCount: final.propertyCount,
    portfolioValue: finalMedian,
    netEquity: finalMedian,
    totalDebt: final.totalDebt,
    roi:
      totalInvested > 0 ? ((finalMedian - totalInvested) / totalInvested) * 100 : 0,
    cashExtracted,
    annualizedReturn:
      totalInitial > 0
        ? (Math.pow(finalMedian / totalInitial, 1 / years) - 1) * 100
        : 0,
    equityMultiple: totalInvested > 0 ? finalMedian / totalInvested : 0,
    years,
    ...(mc
      ? {
          rangeLow: mc.p10[mc.p10.length - 1],
          rangeHigh: mc.p90[mc.p90.length - 1],
        }
      : {}),
  };

  return { results, summary };
}
