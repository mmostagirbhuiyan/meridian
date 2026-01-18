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

  const chartData = useMemo(() => ({
    labels: scenarios.base.yearByYear.map(d => `Y${d.year}`),
    datasets: [
      {
        label: 'Bull Market',
        data: scenarios.bull.yearByYear.map(d => d.value),
        borderColor: '#34C77B',
        backgroundColor: 'rgba(52, 199, 123, 0.1)',
        fill: false,
        tension: 0.4,
        borderWidth: 2,
        pointRadius: 0
      },
      {
        label: 'Base Case',
        data: scenarios.base.yearByYear.map(d => d.value),
        borderColor: '#4F8FEA',
        backgroundColor: 'rgba(79, 143, 234, 0.1)',
        fill: false,
        tension: 0.4,
        borderWidth: 2,
        pointRadius: 0
      },
      {
        label: 'Bear Market',
        data: scenarios.bear.yearByYear.map(d => d.value),
        borderColor: '#EF4444',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        fill: false,
        tension: 0.4,
        borderWidth: 2,
        pointRadius: 0
      },
      {
        label: 'Stagflation',
        data: scenarios.stagflation.yearByYear.map(d => d.value),
        borderColor: '#F59E0B',
        backgroundColor: 'rgba(245, 158, 11, 0.1)',
        fill: false,
        tension: 0.4,
        borderWidth: 2,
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

  const scenarioCards = [
    {
      key: 'bull',
      data: scenarios.bull,
      icon: TrendingUp,
      color: 'text-[var(--success)]',
      bgColor: 'bg-[var(--success)]/10',
      borderColor: 'border-[var(--success)]/30'
    },
    {
      key: 'base',
      data: scenarios.base,
      icon: Minus,
      color: 'text-[var(--accent-primary)]',
      bgColor: 'bg-[var(--accent-primary)]/10',
      borderColor: 'border-[var(--accent-primary)]/30'
    },
    {
      key: 'bear',
      data: scenarios.bear,
      icon: TrendingDown,
      color: 'text-[var(--danger)]',
      bgColor: 'bg-[var(--danger)]/10',
      borderColor: 'border-[var(--danger)]/30'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3 pb-4 border-b border-[var(--border-subtle)]">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border border-blue-500/30 flex items-center justify-center">
          <GitBranch className="w-5 h-5 text-blue-500" />
        </div>
        <div>
          <h3 className="text-section text-[var(--ink-primary)]">Scenario Analysis</h3>
          <p className="text-caption text-[var(--ink-tertiary)]">Bull, bear, and base case projections</p>
        </div>
      </div>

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

      {/* Comparison Stats */}
      <div className="glass-panel-subtle rounded-xl p-4">
        <h4 className="text-sm font-medium text-[var(--ink-primary)] mb-3">Scenario Comparison</h4>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-micro text-[var(--ink-tertiary)]">Bull vs Base</div>
            <div className="text-lg font-semibold text-[var(--success)]">
              {formatPercent(scenarios.comparison.bullVsBase)}
            </div>
          </div>
          <div>
            <div className="text-micro text-[var(--ink-tertiary)]">Bear vs Base</div>
            <div className="text-lg font-semibold text-[var(--danger)]">
              {formatPercent(scenarios.comparison.bearVsBase)}
            </div>
          </div>
          <div>
            <div className="text-micro text-[var(--ink-tertiary)]">Bull-Bear Spread</div>
            <div className="text-lg font-semibold text-[var(--ink-primary)]">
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

      {/* Stress Tests Collapsible */}
      <div className="glass-panel-subtle rounded-xl overflow-hidden">
        <button
          onClick={() => setShowStressTests(!showStressTests)}
          className="w-full flex items-center justify-between p-4 hover:bg-[var(--bg-elevated)] transition-colors"
        >
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-orange-500" />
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
            {stressTests.map((test, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 bg-[var(--bg-elevated)] rounded-lg">
                <div>
                  <div className="text-sm font-medium text-[var(--ink-primary)]">{test.event}</div>
                  <div className="text-micro text-[var(--ink-tertiary)]">{test.description}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium text-[var(--danger)]">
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
  );
};

export default ScenarioAnalysis;
