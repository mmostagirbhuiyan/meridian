import { PlanResult } from "../types";
import { YearlyResult } from "../components/ResultsTable";
import { REITCalculatorSummary } from "../logic/reitCalculator";
import { runMonteCarlo } from "./monteCarlo";
import { riskVolatility, RiskLevel } from "./riskProfiles";

export interface AggregateSummary extends REITCalculatorSummary {
  rangeLow?: number;
  rangeHigh?: number;
  initialInvestment: number;
}

export interface AggregateResult {
  results: YearlyResult[];
  summary: AggregateSummary;
}

export function aggregatePlanResults(
  planResults: PlanResult[],
): AggregateResult {
  const years = Math.max(...planResults.map((p) => p.result.results.length));

  const contributions: number[] = Array.from({ length: years }, () => 0);
  let totalInitial = 0;

  const p10: number[] = Array.from({ length: years }, () => 0);
  const p50: number[] = Array.from({ length: years }, () => 0);
  const p90: number[] = Array.from({ length: years }, () => 0);

  for (const { plan, result } of planResults) {
    const fd: any = plan.formData;
    const initial =
      plan.calculatorType === "reit"
        ? (fd.initialCash ?? 0)
        : (fd.initialBalance ?? 0);
    totalInitial += initial;

    let planContribs: number[];
    if (plan.calculatorType === "reit") {
      planContribs = Array.from({ length: years }, () => 0);
    } else {
      planContribs = Array.from({ length: years }, (_, idx) => {
        const c =
          idx < result.results.length ? result.results[idx].annualCashFlow : 0;
        contributions[idx] += c;
        return c;
      });
    }

    const er =
      fd.annualReturnRate ??
      fd.annualGrowthRate ??
      fd.appreciationRate ??
      result.summary.annualizedReturn ??
      0;
    const vol = fd.riskProfile
      ? riskVolatility[fd.riskProfile as RiskLevel]
      : 12;

    if (
      plan.calculatorType !== "reit" &&
      (initial > 0 || planContribs.some((c) => c !== 0)) &&
      er > 0
    ) {
      const mc = runMonteCarlo({
        initialBalance: initial,
        contributions: planContribs,
        expectedReturn: er,
        volatility: vol,
      });
      for (let i = 0; i < years; i++) {
        p10[i] += mc.p10[i];
        p50[i] += mc.p50[i];
        p90[i] += mc.p90[i];
      }
    } else {
      for (let i = 0; i < years; i++) {
        const val =
          result.results[Math.min(i, result.results.length - 1)].netEquity;
        p10[i] += val;
        p50[i] += val;
        p90[i] += val;
      }
    }
  }

  const results: YearlyResult[] = [];
  let investedSoFar = totalInitial;
  for (let i = 0; i < years; i++) {
    investedSoFar += contributions[i];
    const net = p50[i];
    const roi =
      investedSoFar > 0 ? ((net - investedSoFar) / investedSoFar) * 100 : 0;
    results.push({
      year: i + 1,
      propertyCount: 0,
      action: "",
      totalValue: net,
      totalDebt: 0,
      netEquity: net,
      annualCashFlow: contributions[i],
      cashBalance: 0,
      totalDebtService: 0,
      roi,
    });
  }

  const final = {
    netEquity: p50[years - 1],
  } as YearlyResult;

  const cashExtracted = planResults.reduce(
    (sum, p) => sum + (p.result.summary.cashExtracted || 0),
    0,
  );
  const totalContributions = contributions.reduce((a, b) => a + b, 0);
  const totalInvested = totalInitial + totalContributions;

  const summary: AggregateSummary = {
    propertyCount: 0,
    portfolioValue: final.netEquity,
    netEquity: final.netEquity,
    totalDebt: 0,
    roi:
      totalInvested > 0
        ? ((final.netEquity - totalInvested) / totalInvested) * 100
        : 0,
    cashExtracted,
    annualizedReturn:
      totalInitial > 0
        ? (Math.pow(final.netEquity / totalInitial, 1 / years) - 1) * 100
        : 0,
    equityMultiple: totalInvested > 0 ? final.netEquity / totalInvested : 0,
    years,
    rangeLow: p10[years - 1],
    rangeHigh: p90[years - 1],
    initialInvestment: totalInitial,
  };

  return { results, summary };
}
