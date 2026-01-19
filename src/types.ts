import { YearlyResult } from './components/ResultsTable';

// Form Data Types
export interface REITFormData {
  downPayment: number;
  mortgageRate: number;
  appreciationRate: number;
  initialCash: number;
  refiLTV: number;
  closingCosts: number;
  refiCosts: number;
  incomeTaxRate: number;
  yieldMode: 'itemized' | 'net';
  grossRentalYield: number;
  propertyTaxRate: number;
  maintenanceRate: number;
  insuranceRate: number;
  managementFeeRate: number;
  vacancyRate: number;
  netRentalYield: number;
  years: number;
}

export interface RothIRAFormData {
  initialBalance: number;
  annualContribution: number;
  annualGrowthRate: number;
  fundTicker: string;
  years: number;
  riskProfile: 'low' | 'medium' | 'high' | 'aggressive';
  target: number;
}

export interface K401FormData {
  initialBalance: number;
  annualSalary: number;
  employeeContributionPct: number;
  employerMatchPct: number;
  annualSalaryGrowthRate: number;
  annualReturnRate: number;
  fundTicker: string;
  taxRate: number;
  years: number;
  riskProfile: 'low' | 'medium' | 'high' | 'aggressive';
  target: number;
}

export interface BrokerageFormData {
  initialBalance: number;
  contributionAmount: number;
  contributionFrequency: 'annual' | 'monthly';
  annualReturnRate: number;
  fundTicker: string;
  taxRate: number;
  years: number;
  stopContributions: boolean;
  stopContributionsYear?: number;
  riskProfile: 'low' | 'medium' | 'high' | 'aggressive';
  target: number;
}

export interface HSAFormData {
  initialBalance: number;
  annualContribution: number;
  annualMedicalExpenses: number;
  annualGrowthRate: number;
  fundTicker: string;
  years: number;
  riskProfile: 'low' | 'medium' | 'high' | 'aggressive';
  target: number;
}

// Result Types
export interface CalculatorSummary {
  propertyCount: number;
  portfolioValue: number;
  netEquity: number;
  totalDebt: number;
  roi: number;
  cashExtracted: number;
  annualizedReturn: number;
  equityMultiple: number;
  years: number;
}

export interface CalculatorResult {
  results: YearlyResult[];
  summary: CalculatorSummary;
}

// Plan Types with Discriminated Unions
export type Plan =
  | {
      name: string;
      calculatorType: 'reit';
      formData: REITFormData;
    }
  | {
      name: string;
      calculatorType: 'roth';
      formData: RothIRAFormData;
    }
  | {
      name: string;
      calculatorType: 'k401';
      formData: K401FormData;
    }
  | {
      name: string;
      calculatorType: 'brokerage';
      formData: BrokerageFormData;
    }
  | {
      name: string;
      calculatorType: 'hsa';
      formData: HSAFormData;
    };

export interface PlanResult {
  plan: Plan;
  result: CalculatorResult;
}

// Monte Carlo and Portfolio Metrics
export interface MonteCarloData {
  labels: string[];
  p10: number[];
  p50: number[];
  p90: number[];
  finalValues: number[];
}

export interface PortfolioMetrics {
  portfolioComposition: {
    labels: string[];
    values: number[];
  };
  annualCashFlow: {
    labels: string[];
    values: number[];
  };
  equityGrowth: {
    labels: string[];
    values: number[];
  };
  monteCarlo?: MonteCarloData;
}

// Extended Results with Portfolio Metrics
export interface CalculationResults extends CalculatorSummary {
  initialInvestment: number;
  portfolioMetrics: PortfolioMetrics;
  detailedAnalysis: YearlyResult[];
  totalInvested?: number;
  rangeLow?: number;
  rangeHigh?: number;
  goalProbability?: number;
  fireNumbers?: {
    yearsToFire?: number;
    [key: string]: any;
  };
}

// Aggregate Result
export interface AggregateResult {
  summary: CalculationResults;
  results: YearlyResult[];
}

// Union type for all form data types
export type FormDataUnion = REITFormData | RothIRAFormData | K401FormData | BrokerageFormData | HSAFormData;
