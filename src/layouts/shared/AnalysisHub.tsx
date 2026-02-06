import React, { Suspense, lazy } from 'react';
import { TrendingUp, BarChart3, Flame, Shield, Target, GitBranch, Bot, Loader2 } from 'lucide-react';
import Toggle3DView from '../../components/3d/Toggle3DView';
import PortfolioChart from '../../components/PortfolioChart';
import ResultsTable from '../../components/ResultsTable';
import { CalculationResults, Plan, FormDataUnion } from '../../types';
import { riskVolatility, RiskLevel } from '../../utils/riskProfiles';
import type { AnalysisTab, ChartViewMode, CalculatorType } from '../types';

const FIREDashboard = lazy(() => import('../../components/FIREDashboard'));
const RiskDashboard = lazy(() => import('../../components/RiskDashboard'));
const ScenarioAnalysis = lazy(() => import('../../components/ScenarioAnalysis'));
const GoalTracker = lazy(() => import('../../components/GoalTracker'));
const AIAdvisor = lazy(() => import('../../components/AIAdvisor'));
const PortfolioScene = lazy(() => import('../../components/3d/PortfolioScene'));
const GrowthMountain = lazy(() => import('../../components/3d/GrowthMountain'));

interface AnalysisHubProps {
  results: CalculationResults;
  calculatorType: CalculatorType;
  analysisTab: AnalysisTab;
  setAnalysisTab: (tab: AnalysisTab) => void;
  chartViewMode: ChartViewMode;
  setChartViewMode: (mode: ChartViewMode) => void;
  savedPlans: Plan[];
  formData: FormDataUnion;
  currentYears: number;
  mode?: 'tabbed' | 'stacked';
}

const tabs = [
  { key: 'chart' as const, label: 'Growth', icon: TrendingUp },
  { key: 'table' as const, label: 'Data', icon: BarChart3 },
  { key: 'fire' as const, label: 'FIRE', icon: Flame },
  { key: 'risk' as const, label: 'Risk', icon: Shield },
  { key: 'scenarios' as const, label: 'Scenarios', icon: GitBranch },
  { key: 'goals' as const, label: 'Goals', icon: Target },
  { key: 'ai' as const, label: 'AI Advisor', icon: Bot },
];

function getExpectedReturn(calculatorType: CalculatorType, formData: FormDataUnion): number {
  if (calculatorType === 'reit') return (formData as any).appreciationRate;
  if (calculatorType === 'roth') return (formData as any).annualGrowthRate;
  if (calculatorType === 'k401') return (formData as any).annualReturnRate;
  if (calculatorType === 'brokerage') return (formData as any).annualReturnRate;
  return (formData as any).annualGrowthRate;
}

function getVolatility(calculatorType: CalculatorType, formData: FormDataUnion): number {
  if (calculatorType === 'reit') return riskVolatility['medium'];
  return riskVolatility[((formData as any).riskProfile || 'medium') as RiskLevel];
}

function getAnnualContribution(calculatorType: CalculatorType, formData: FormDataUnion): number {
  if (calculatorType === 'reit') return 0;
  if (calculatorType === 'roth') return (formData as any).annualContribution;
  if (calculatorType === 'k401') return ((formData as any).annualSalary * (formData as any).employeeContributionPct / 100);
  if (calculatorType === 'brokerage') return (formData as any).contributionAmount;
  return (formData as any).annualContribution;
}

export function renderAnalysisTabContent(
  tab: AnalysisTab,
  props: AnalysisHubProps,
): React.ReactNode {
  const { results, calculatorType, chartViewMode, setChartViewMode, savedPlans, formData, currentYears } = props;

  switch (tab) {
    case 'chart':
      return (
        <div>
          <div className="flex justify-end mb-3">
            <Toggle3DView mode={chartViewMode} onChange={setChartViewMode} />
          </div>
          {chartViewMode === '2d' ? (
            <div className="h-[320px]">
              <PortfolioChart data={results.portfolioMetrics} calculatorType={calculatorType} />
            </div>
          ) : (
            <Suspense fallback={
              <div className="h-[400px] rounded-lg overflow-hidden bg-[var(--bg-elevated)] flex items-center justify-center">
                <div className="text-center">
                  <Loader2 className="w-8 h-8 text-[var(--accent-primary)] animate-spin mx-auto mb-3" />
                  <p className="text-sm text-[var(--ink-tertiary)]">Loading 3D visualization...</p>
                </div>
              </div>
            }>
              <div className="h-[400px] rounded-lg overflow-hidden">
                <PortfolioScene>
                  <GrowthMountain
                    data={{
                      labels: results.portfolioMetrics?.monteCarlo?.labels || results.portfolioMetrics?.equityGrowth?.labels || [],
                      values: results.portfolioMetrics?.monteCarlo?.p50 || results.portfolioMetrics?.equityGrowth?.values || [],
                    }}
                  />
                </PortfolioScene>
              </div>
            </Suspense>
          )}
        </div>
      );

    case 'table':
      return (
        <div className="max-h-[400px] overflow-auto">
          <ResultsTable results={results.detailedAnalysis} calculatorType={calculatorType} />
        </div>
      );

    case 'fire':
      return (
        <Suspense fallback={
          <div className="max-h-[450px] flex items-center justify-center py-12">
            <Loader2 className="w-6 h-6 text-[var(--accent-primary)] animate-spin" />
          </div>
        }>
          <div className="max-h-[450px] overflow-auto">
            <FIREDashboard
              yearlyProjections={results.detailedAnalysis.map(r => ({
                year: r.year,
                netEquity: r.netEquity
              }))}
            />
          </div>
        </Suspense>
      );

    case 'risk':
      return (
        <Suspense fallback={
          <div className="max-h-[450px] flex items-center justify-center py-12">
            <Loader2 className="w-6 h-6 text-[var(--accent-primary)] animate-spin" />
          </div>
        }>
          <div className="max-h-[450px] overflow-auto">
            <RiskDashboard
              portfolioValue={results.portfolioValue || results.netEquity}
              expectedReturn={getExpectedReturn(calculatorType, formData)}
              volatility={getVolatility(calculatorType, formData)}
              years={currentYears}
            />
          </div>
        </Suspense>
      );

    case 'scenarios':
      return (
        <Suspense fallback={
          <div className="max-h-[450px] flex items-center justify-center py-12">
            <Loader2 className="w-6 h-6 text-[var(--accent-primary)] animate-spin" />
          </div>
        }>
          <div className="max-h-[450px] overflow-auto">
            <ScenarioAnalysis
              initialBalance={results.initialInvestment}
              annualContribution={getAnnualContribution(calculatorType, formData)}
              expectedReturn={getExpectedReturn(calculatorType, formData)}
              years={currentYears}
            />
          </div>
        </Suspense>
      );

    case 'goals':
      return (
        <Suspense fallback={
          <div className="max-h-[450px] flex items-center justify-center py-12">
            <Loader2 className="w-6 h-6 text-[var(--accent-primary)] animate-spin" />
          </div>
        }>
          <div className="max-h-[450px] overflow-auto">
            <GoalTracker
              portfolioValue={results.portfolioValue || results.netEquity}
              annualContribution={getAnnualContribution(calculatorType, formData)}
              expectedReturn={getExpectedReturn(calculatorType, formData)}
            />
          </div>
        </Suspense>
      );

    case 'ai':
      return (
        <Suspense fallback={
          <div className="glass-panel rounded-xl overflow-hidden">
            <div className="px-6 py-5 border-b border-[var(--border-subtle)] flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-default)] flex items-center justify-center">
                <Bot className="w-5 h-5 text-[var(--ink-tertiary)]" />
              </div>
              <div>
                <h3 className="text-section text-[var(--ink-primary)]">AI Financial Advisor</h3>
                <p className="text-caption text-[var(--ink-tertiary)]">Loading...</p>
              </div>
            </div>
            <div className="p-8 flex justify-center">
              <Loader2 className="w-8 h-8 text-[var(--accent-primary)] animate-spin" />
            </div>
          </div>
        }>
          <AIAdvisor
            calculatorType={calculatorType}
            portfolioData={{
              plans: savedPlans,
              results: [results],
              currentCalculator: {
                type: calculatorType,
                formData: formData,
                results: results,
              },
              fireData: results.fireNumbers ? {
                portfolioValue: results.portfolioValue || results.netEquity,
                withdrawalRate: 4,
                annualIncome: (results.portfolioValue || results.netEquity) * 0.04,
                yearsToFire: results.fireNumbers.yearsToFire || 0,
              } : undefined,
            }}
          />
        </Suspense>
      );

    default:
      return null;
  }
}

const AnalysisHub: React.FC<AnalysisHubProps> = (props) => {
  const { analysisTab, setAnalysisTab, mode = 'tabbed' } = props;

  if (mode === 'stacked') {
    return (
      <div className="space-y-6">
        {tabs.map(({ key, label, icon: Icon }) => (
          <div key={key} className="glass-panel rounded-2xl overflow-hidden">
            <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex items-center gap-2">
              <Icon className="w-4 h-4 text-[var(--accent-primary)]" />
              <span className="text-sm font-semibold text-[var(--ink-primary)]">{label}</span>
            </div>
            <div className="p-4">
              {renderAnalysisTabContent(key, props)}
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="glass-panel rounded-2xl overflow-hidden">
      <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex items-center justify-between">
        <span className="text-sm font-semibold text-[var(--ink-primary)] tracking-tight">Analysis Hub</span>
        <div className="flex gap-1 overflow-x-auto scrollbar-hide">
          {tabs.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setAnalysisTab(key)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all duration-300 whitespace-nowrap ${
                analysisTab === key
                  ? 'text-white shadow-lg'
                  : 'text-[var(--ink-tertiary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--ink-secondary)]'
              }`}
              style={analysisTab === key ? {
                background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
                boxShadow: '0 4px 16px rgba(91, 141, 239, 0.3)',
              } : {}}
            >
              <Icon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="p-4">
        {renderAnalysisTabContent(analysisTab, props)}
      </div>
    </div>
  );
};

export default AnalysisHub;
