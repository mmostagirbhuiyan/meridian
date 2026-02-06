import React from 'react';
import {
  CalculationResults,
  Plan,
  PlanResult,
  FormDataUnion,
} from '../types';
import { AggregateResult } from '../utils/aggregatePlans';

export type CalculatorType = 'reit' | 'roth' | 'k401' | 'brokerage' | 'hsa';
export type AnalysisTab = 'chart' | 'table' | 'fire' | 'risk' | 'scenarios' | 'goals' | 'ai';
export type ChartViewMode = '2d' | '3d';

export interface CalculatorMeta {
  title: string;
  subtitle: string;
  description: string;
  icon: React.ElementType;
}

export interface ContentSlots {
  // Pre-built React nodes
  header: React.ReactNode;
  backgroundEffects: React.ReactNode;
  calculatorTypeSelector: React.ReactNode;
  calculatorTypeSelectorMobile: React.ReactNode;
  calculatorForm: React.ReactNode;
  summaryCards: React.ReactNode;
  analysisHub: React.ReactNode;
  resultsHeader: React.ReactNode;
  emptyState: React.ReactNode;
  comparisonSection: React.ReactNode;
  aggregateSection: React.ReactNode;
  footer: React.ReactNode;
  disclaimers: React.ReactNode;
  mobileHero: React.ReactNode;
  desktopHero: React.ReactNode;
  planSidebar: React.ReactNode;
  printReports: React.ReactNode;
  toasts: React.ReactNode;
  modals: React.ReactNode;

  // State accessors for variants that need to conditionally render
  calculatorType: CalculatorType;
  analysisTab: AnalysisTab;
  chartViewMode: ChartViewMode;
  results: CalculationResults | null;
  comparePlans: PlanResult[] | null;
  aggregateResult: AggregateResult | null;
  savedPlans: Plan[];
  isLoading: boolean;
  calcCount: number;

  // Setters for variants that need custom tab/type switching
  setCalculatorType: (type: CalculatorType) => void;
  setAnalysisTab: (tab: AnalysisTab) => void;
  setChartViewMode: (mode: ChartViewMode) => void;
  setShowPlans: (show: boolean) => void;

  // Handlers for variants that wire up custom buttons
  handleCalculate: (formData: FormDataUnion, calcType?: CalculatorType) => Promise<void>;
  handleSavePlan: () => void;
  handleDownloadPDF: () => Promise<void>;
  handleShareLink: () => void;
  shareCopied: boolean;

  // Calculator metadata for variant-specific rendering
  calculatorMeta: Record<CalculatorType, CalculatorMeta>;
  currentYears: number;

  // Refs
  resultsRef: React.RefObject<HTMLDivElement | null>;
  comparisonRef: React.RefObject<HTMLDivElement | null>;

  // Form data for variants that need direct access
  formData: FormDataUnion;

  // Render helpers for building custom analysis views
  renderAnalysisContent: (tab: AnalysisTab) => React.ReactNode;
}
