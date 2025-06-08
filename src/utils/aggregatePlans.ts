import { PlanResult } from '../types';
import { YearlyResult } from '../components/ResultsTable';
import { REITCalculatorSummary } from '../logic/reitCalculator';

export interface AggregateResult {
  results: YearlyResult[];
  summary: REITCalculatorSummary;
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
  const roi =
    cashExtracted > 0
      ? ((final.netEquity - cashExtracted) / cashExtracted) * 100
      : 0;
  const annualizedReturn =
    cashExtracted > 0
      ? (Math.pow(final.netEquity / cashExtracted, 1 / years) - 1) * 100
      : 0;
  const equityMultiple = cashExtracted > 0 ? final.netEquity / cashExtracted : 0;

  const summary: REITCalculatorSummary = {
    propertyCount: final.propertyCount,
    portfolioValue: final.totalValue,
    netEquity: final.netEquity,
    totalDebt: final.totalDebt,
    roi,
    cashExtracted,
    annualizedReturn,
    equityMultiple,
    years,
  };

  return { results, summary };
}
