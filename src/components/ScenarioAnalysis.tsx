import React, { useMemo, useState } from 'react';
import { GitBranch, TrendingUp, TrendingDown, Minus, AlertTriangle, ChevronDown, ChevronUp } from 'lucide-react';
import { runScenarioAnalysis, runStressTests, ScenarioAnalysisResults, StressTestResult } from '../utils/scenarioAnalysis';
import { Line } from 'react-chartjs-2';

interface ScenarioAnalysisProps {
  initialBalance: number;
  annualContribution: number;
  expectedReturn: number; // percentage
  years: number;
}

const ScenarioAnalysis: React.FC<ScenarioAnalysisProps> = ({
  initialBalance,
  annualContribution,
  expectedReturn,
  years
}) => {
  const [showStressTests, setShowStressTests] = useState(false);

  const scenarios = useMemo(() => {
    return runScenarioAnalysis({
      initialBalance,
      annualContribution,
      baseReturn: expectedReturn / 100,
      years
    });
  }, [initialBalance, annualContribution, expectedReturn, years]);

  const stressTests = useMemo(() => {
    return runStressTests(scenarios.base.finalValue, expectedReturn / 100);
  }, [scenarios.base.finalValue, expectedReturn]);

  const formatCurrency = (v: number) => {
    if (v >= 1000000) return `$${(v / 1000000).toFixed(2)}M`;
    if (v >= 1000) return `$${(v / 1000).toFixed(0)}K`;
    return `$${v.toFixed(0)}`;
  };

  const formatPercent = (v: number) => `${v >= 0 ? '+' : ''}${v.toFixed(1)}%`;

  // Monochromatic chart colors - using opacity and saturation variations
  const chartData = useMemo(() => ({
    labels: scenarios.base.yearByYear.map(d => `Y${d.year}`),
    datasets: [
      {
        label: 'Bull Market',
        data: scenarios.bull.yearByYear.map(d => d.value),
        borderColor: 'rgba(255, 255, 255, 0.8)',
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        fill: false,
        tension: 0.4,
        borderWidth: 2,
        pointRadius: 0
      },
      {
        label: 'Base Case',
        data: scenarios.base.yearByYear.map(d => d.value),
        borderColor: '#4F8FEA', // Accent color for primary projection
        backgroundColor: 'rgba(79, 143, 234, 0.1)',
        fill: false,
        tension: 0.4,
        borderWidth: 2.5,
        pointRadius: 0
      },
      {
        label: 'Bear Market',
        data: scenarios.bear.yearByYear.map(d => d.value),
        borderColor: 'rgba(255, 255, 255, 0.4)',
        backgroundColor: 'rgba(255, 255, 255, 0.02)',
        fill: false,
        tension: 0.4,
        borderWidth: 2,
        pointRadius: 0
      },
      {
        label: 'Stagflation',
        data: scenarios.stagflation.yearByYear.map(d => d.value),
        borderColor: 'rgba(255, 255, 255, 0.25)',
        backgroundColor: 'rgba(255, 255, 255, 0.01)',
        fill: false,
        tension: 0.4,
        borderWidth: 1.5,
        pointRadius: 0,
        borderDash: [5, 5]
      }
    ]
  }), [scenarios]);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          color: '#A8B1BE',
          font: { size: 11 },
          usePointStyle: true
        }
      },
      tooltip: {
        backgroundColor: 'rgba(10, 13, 18, 0.95)',
        titleColor: '#F0F2F5',
        bodyColor: '#A8B1BE',
        borderColor: 'rgba(255, 255, 255, 0.08)',
        borderWidth: 1,
        padding: 12,
        callbacks: {
          label: (context: any) => `${context.dataset.label}: ${formatCurrency(context.parsed.y)}`
        }
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: '#6B7280', maxTicksLimit: 10 }
      },
      y: {
        grid: { color: 'rgba(255, 255, 255, 0.04)' },
        ticks: {
          color: '#6B7280',
          callback: (value: any) => formatCurrency(value)
        }
      }
    }
  };

  // Monochromatic scenario cards - differentiate by opacity/weight, not color
  const scenarioCards = [
    {
      key: 'bull',
      data: scenarios.bull,
      icon: TrendingUp,
      color: 'text-[var(--ink-primary)]',
      bgColor: 'bg-[var(--bg-elevated)]',
      borderColor: 'border-[var(--border-default)]'
    },
    {
      key: 'base',
      data: scenarios.base,
      icon: Minus,
      color: 'text-[var(--accent-primary)]',
      bgColor: 'bg-[var(--accent-primary)]/5',
      borderColor: 'border-[var(--accent-primary)]/20'
    },
    {
      key: 'bear',
      data: scenarios.bear,
      icon: TrendingDown,
      color: 'text-[var(--ink-primary)]',
      bgColor: 'bg-[var(--bg-elevated)]',
      borderColor: 'border-[var(--border-default)]'
    }
  ];

  return (
    <div className="glass-panel rounded-xl overflow-hidden">
      {/* Header - Monochromatic */}
      <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-[var(--border-subtle)] flex items-center gap-3">
        <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-default)] flex items-center justify-center">
          <GitBranch className="w-4 h-4 sm:w-5 sm:h-5 text-[var(--ink-tertiary)]" />
        </div>
        <div>
          <h3 className="text-sm sm:text-section text-[var(--ink-primary)]">Scenario Analysis</h3>
          <p className="text-xs sm:text-caption text-[var(--ink-tertiary)]">Bull, bear, and base case projections</p>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 sm:p-6 space-y-6">

      {/* Scenario Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {scenarioCards.map(({ key, data, icon: Icon, color, bgColor, borderColor }) => (
          <div key={key} className={`glass-panel-subtle rounded-xl p-4 border ${borderColor}`}>
            <div className="flex items-center gap-2 mb-3">
              <div className={`w-8 h-8 rounded-lg ${bgColor} flex items-center justify-center`}>
                <Icon className={`w-4 h-4 ${color}`} />
              </div>
              <span className="text-sm font-medium text-[var(--ink-primary)]">{data.name}</span>
            </div>

            <div className="space-y-2">
              <div>
                <div className="text-micro text-[var(--ink-tertiary)]">Final Value</div>
                <div className={`text-xl font-bold ${color}`}>
                  {formatCurrency(data.finalValue)}
                </div>
              </div>

              <div className="flex justify-between text-caption">
                <span className="text-[var(--ink-tertiary)]">Return Rate</span>
                <span className="text-[var(--ink-primary)]">{(data.returnRate * 100).toFixed(1)}%</span>
              </div>

              <div className="flex justify-between text-caption">
                <span className="text-[var(--ink-tertiary)]">CAGR</span>
                <span className="text-[var(--ink-primary)]">{(data.cagr * 100).toFixed(1)}%</span>
              </div>

              <div className="flex justify-between text-caption">
                <span className="text-[var(--ink-tertiary)]">Real Value</span>
                <span className="text-[var(--ink-secondary)]">{formatCurrency(data.realValue)}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Comparison Stats - Monochromatic */}
      <div className="glass-panel-subtle rounded-xl p-4">
        <h4 className="text-sm font-medium text-[var(--ink-primary)] mb-3">Scenario Comparison</h4>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-micro text-[var(--ink-tertiary)]">Bull vs Base</div>
            <div className="text-lg font-semibold text-[var(--ink-primary)]">
              {formatPercent(scenarios.comparison.bullVsBase)}
            </div>
          </div>
          <div>
            <div className="text-micro text-[var(--ink-tertiary)]">Bear vs Base</div>
            <div className="text-lg font-semibold text-[var(--ink-primary)]">
              {formatPercent(scenarios.comparison.bearVsBase)}
            </div>
          </div>
          <div>
            <div className="text-micro text-[var(--ink-tertiary)]">Bull-Bear Spread</div>
            <div className="text-lg font-semibold text-[var(--accent-primary)]">
              {formatCurrency(scenarios.comparison.spread)}
            </div>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="glass-panel-subtle rounded-xl p-4">
        <h4 className="text-sm font-medium text-[var(--ink-primary)] mb-4">Projection Trajectories</h4>
        <div className="h-[300px]">
          <Line data={chartData} options={chartOptions as any} />
        </div>
      </div>

      {/* Stress Tests Collapsible - Monochromatic */}
      <div className="glass-panel-subtle rounded-xl overflow-hidden">
        <button
          onClick={() => setShowStressTests(!showStressTests)}
          className="w-full flex items-center justify-between p-4 hover:bg-[var(--bg-elevated)] transition-colors"
        >
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-[var(--ink-tertiary)]" />
            <span className="text-sm font-medium text-[var(--ink-primary)]">Historical Stress Tests</span>
          </div>
          {showStressTests ? (
            <ChevronUp className="w-4 h-4 text-[var(--ink-tertiary)]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[var(--ink-tertiary)]" />
          )}
        </button>

        {showStressTests && (
          <div className="border-t border-[var(--border-subtle)] p-4 space-y-3">
            {stressTests.map((test) => (
              <div key={test.event} className="flex items-center justify-between p-3 bg-[var(--bg-elevated)] rounded-lg">
                <div>
                  <div className="text-sm font-medium text-[var(--ink-primary)]">{test.event}</div>
                  <div className="text-micro text-[var(--ink-tertiary)]">{test.description}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium text-[var(--ink-primary)]">
                    {test.impactPercentage.toFixed(0)}%
                  </div>
                  <div className="text-micro text-[var(--ink-faint)]">
                    {test.recoveryYears}yr recovery
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      </div>
    </div>
  );
};

export default ScenarioAnalysis;
