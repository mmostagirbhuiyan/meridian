import { describe, it, expect } from 'vitest';
import { aggregatePlanResults } from '../src/utils/aggregatePlans';
import { Plan, PlanResult } from '../src/types';
import { YearlyResult } from '../src/components/ResultsTable';
import { calculateRothIRA } from '../src/logic/rothCalculator';

const baseYear = (year: number, value: number): YearlyResult => ({
  year,
  propertyCount: 0,
  action: '',
  totalValue: value,
  totalDebt: 0,
  netEquity: value,
  annualCashFlow: 0,
  cashBalance: 0,
  totalDebtService: 0,
  roi: 0,
});

describe('aggregatePlanResults', () => {
  it('sums plan values', () => {
    const planA: Plan = { name: 'A', calculatorType: 'roth', formData: {} };
    const planB: Plan = { name: 'B', calculatorType: 'roth', formData: {} };
    const resA = {
      results: [baseYear(1, 100), baseYear(2, 200)],
      summary: {
        propertyCount: 0,
        portfolioValue: 200,
        netEquity: 200,
        totalDebt: 0,
        roi: 0,
        cashExtracted: 0,
        annualizedReturn: 0,
        equityMultiple: 0,
        years: 2,
      },
    };
    const resB = {
      results: [baseYear(1, 50), baseYear(2, 120)],
      summary: {
        propertyCount: 0,
        portfolioValue: 120,
        netEquity: 120,
        totalDebt: 0,
        roi: 0,
        cashExtracted: 0,
        annualizedReturn: 0,
        equityMultiple: 0,
        years: 2,
      },
    };
    const aggregate = aggregatePlanResults([
      { plan: planA, result: resA },
      { plan: planB, result: resB },
    ]);
    expect(aggregate.results[0].netEquity).toBeCloseTo(150);
    expect(aggregate.results[1].netEquity).toBeCloseTo(320);
    expect(aggregate.summary.netEquity).toBeCloseTo(320);
    expect(aggregate.summary.initialInvestment).toBe(0);
  });

  it('includes Monte Carlo range when data available', () => {
    const form = {
      initialBalance: 1000,
      annualContribution: 100,
      annualGrowthRate: 5,
      years: 2,
      riskProfile: 'medium',
    };
    const plan: Plan = { name: 'C', calculatorType: 'roth', formData: form };
    const res = calculateRothIRA(form);
    const aggregate = aggregatePlanResults([{ plan, result: res }]);
    expect(aggregate.summary.rangeLow).not.toBeUndefined();
    expect(aggregate.summary.rangeHigh).not.toBeUndefined();
    expect(aggregate.summary.initialInvestment).toBe(form.initialBalance);
  });
});
