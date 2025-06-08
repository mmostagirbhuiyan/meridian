import { PlanResult } from '../types';
import { YearlyResult } from '../components/ResultsTable';
import { REITCalculatorSummary } from '../logic/reitCalculator';
import { runMonteCarlo } from './monteCarlo';
import { riskVolatility, RiskLevel } from './riskProfiles';

export interface AggregateSummary extends REITCalculatorSummary {
  rangeLow?: number;
  rangeHigh?: number;
  initialInvestment: number;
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
  let totalMedian = 0;
  let totalLow = 0;
  let totalHigh = 0;

  for (const { plan, result } of planResults) {
    const fd: any = plan.formData;
    const initial =
      plan.calculatorType === 'reit'
        ? fd.initialCash ?? 0
        : fd.initialBalance ?? 0;
    totalInitial += initial;

    const planContribs: number[] = Array.from({ length: years }, (_, idx) => {
      const c = idx < result.results.length ? result.results[idx].annualCashFlow : 0;
      contributions[idx] += c;
      return c;
    });

    const er =
      fd.annualReturnRate ??
      fd.annualGrowthRate ??
      fd.appreciationRate ??
      result.summary.annualizedReturn ??
      0;
    const vol = fd.riskProfile ? riskVolatility[fd.riskProfile as RiskLevel] : 12;

    if ((initial > 0 || planContribs.some(c => c !== 0)) && er > 0) {
      const mc = runMonteCarlo({
        initialBalance: initial,
        contributions: planContribs,
        expectedReturn: er,
        volatility: vol,
      });
      totalMedian += mc.p50[mc.p50.length - 1];
      totalLow += mc.p10[mc.p10.length - 1];
      totalHigh += mc.p90[mc.p90.length - 1];
    } else {
      const val = result.results[Math.min(years, result.results.length) - 1].netEquity;
      totalMedian += val;
      totalLow += val;
      totalHigh += val;
    }
  }

  const totalContributions = contributions.reduce((a, b) => a + b, 0);
  const totalInvested = totalInitial + totalContributions;

  const summary: AggregateSummary = {
    propertyCount: final.propertyCount,
    portfolioValue: totalMedian,
    netEquity: totalMedian,
    totalDebt: final.totalDebt,
    roi:
      totalInvested > 0 ? ((totalMedian - totalInvested) / totalInvested) * 100 : 0,
    cashExtracted,
    annualizedReturn:
      totalInitial > 0
        ? (Math.pow(totalMedian / totalInitial, 1 / years) - 1) * 100
        : 0,
    equityMultiple: totalInvested > 0 ? totalMedian / totalInvested : 0,
    years,
    rangeLow: totalLow,
    rangeHigh: totalHigh,
    initialInvestment: totalInitial,
  };

  return { results, summary };
}
