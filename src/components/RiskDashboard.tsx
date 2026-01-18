import React, { useMemo } from 'react';
import { Shield, TrendingDown, AlertTriangle, BarChart3, Activity, Target } from 'lucide-react';
import { calculateRiskMetrics, calculatePortfolioVaR, generateSimulatedReturns } from '../utils/riskMetrics';

interface RiskDashboardProps {
  portfolioValue: number;
  expectedReturn: number; // percentage
  volatility: number; // percentage
  years: number;
}

const RiskDashboard: React.FC<RiskDashboardProps> = ({
  portfolioValue,
  expectedReturn,
  volatility,
  years
}) => {
  const riskMetrics = useMemo(() => {
    // Generate simulated historical returns for risk analysis
    const simulatedPaths = generateSimulatedReturns(
      expectedReturn / 100,
      volatility / 100,
      years,
      500
    );

    // Use median path for risk metrics
    const medianPath = simulatedPaths[Math.floor(simulatedPaths.length / 2)];

    return calculateRiskMetrics({
      returns: medianPath,
      riskFreeRate: 0.04
    });
  }, [expectedReturn, volatility, years]);

  const varMetrics = useMemo(() => {
    return {
      var95: calculatePortfolioVaR(portfolioValue, expectedReturn / 100, volatility / 100, 0.95),
      var99: calculatePortfolioVaR(portfolioValue, expectedReturn / 100, volatility / 100, 0.99)
    };
  }, [portfolioValue, expectedReturn, volatility]);

  const formatCurrency = (v: number) => {
    const absV = Math.abs(v);
    if (absV >= 1000000) return `$${(v / 1000000).toFixed(1)}M`;
    if (absV >= 1000) return `$${(v / 1000).toFixed(0)}K`;
    return `$${v.toFixed(0)}`;
  };

  const formatPercent = (v: number) => `${(v * 100).toFixed(1)}%`;

  // Monochromatic approach: only highlight exceptional performance with accent
  const getRatioColor = (ratio: number, type: 'sharpe' | 'sortino' | 'calmar') => {
    if (type === 'sharpe' && ratio >= 1) return 'text-[var(--accent-primary)]';
    if (type === 'sortino' && ratio >= 2) return 'text-[var(--accent-primary)]';
    if (type === 'calmar' && ratio >= 1) return 'text-[var(--accent-primary)]';
    return 'text-[var(--ink-primary)]';
  };

  const getDrawdownColor = (dd: number) => {
    // All values shown in primary color - the number speaks for itself
    return 'text-[var(--ink-primary)]';
  };

  return (
    <div className="glass-panel rounded-xl overflow-hidden">
      {/* Header - Monochromatic, elegant */}
      <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-[var(--border-subtle)] flex items-center gap-3">
        <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-default)] flex items-center justify-center">
          <Shield className="w-4 h-4 sm:w-5 sm:h-5 text-[var(--ink-tertiary)]" />
        </div>
        <div>
          <h3 className="text-sm sm:text-section text-[var(--ink-primary)]">Risk Analytics</h3>
          <p className="text-xs sm:text-caption text-[var(--ink-tertiary)]">Institutional-grade risk metrics</p>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 sm:p-6 space-y-6">

      {/* Risk-Adjusted Return Ratios */}
      <div>
        <h4 className="text-micro text-[var(--ink-tertiary)] uppercase tracking-wider mb-3">Risk-Adjusted Returns</h4>
        <div className="grid grid-cols-3 gap-4">
          <div className="glass-panel-subtle rounded-xl p-4 text-center">
            <div className="text-micro text-[var(--ink-tertiary)] mb-1">Sharpe Ratio</div>
            <div className={`text-2xl font-bold ${getRatioColor(riskMetrics.sharpeRatio, 'sharpe')}`}>
              {riskMetrics.sharpeRatio.toFixed(2)}
            </div>
            <div className="text-micro text-[var(--ink-faint)] mt-1">
              {riskMetrics.sharpeRatio >= 1 ? 'Excellent' : riskMetrics.sharpeRatio >= 0.5 ? 'Good' : 'Below Avg'}
            </div>
          </div>

          <div className="glass-panel-subtle rounded-xl p-4 text-center">
            <div className="text-micro text-[var(--ink-tertiary)] mb-1">Sortino Ratio</div>
            <div className={`text-2xl font-bold ${getRatioColor(riskMetrics.sortinoRatio, 'sortino')}`}>
              {riskMetrics.sortinoRatio.toFixed(2)}
            </div>
            <div className="text-micro text-[var(--ink-faint)] mt-1">
              {riskMetrics.sortinoRatio >= 2 ? 'Excellent' : riskMetrics.sortinoRatio >= 1 ? 'Good' : 'Below Avg'}
            </div>
          </div>

          <div className="glass-panel-subtle rounded-xl p-4 text-center">
            <div className="text-micro text-[var(--ink-tertiary)] mb-1">Calmar Ratio</div>
            <div className={`text-2xl font-bold ${getRatioColor(riskMetrics.calmarRatio, 'calmar')}`}>
              {isNaN(riskMetrics.calmarRatio) || !isFinite(riskMetrics.calmarRatio)
                ? '—'
                : riskMetrics.calmarRatio.toFixed(2)}
            </div>
            <div className="text-micro text-[var(--ink-faint)] mt-1">
              Return / Max DD
            </div>
          </div>
        </div>
      </div>

      {/* Value at Risk */}
      <div>
        <h4 className="text-micro text-[var(--ink-tertiary)] uppercase tracking-wider mb-3">Value at Risk (1-Year)</h4>
        <div className="grid grid-cols-2 gap-4">
          <div className="glass-panel-subtle rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="w-4 h-4 text-[var(--ink-faint)]" />
              <span className="text-micro text-[var(--ink-tertiary)]">VaR 95%</span>
            </div>
            <div className="text-lg font-semibold text-[var(--ink-primary)]">
              {formatCurrency(Math.abs(varMetrics.var95.absoluteVaR))}
            </div>
            <div className="text-micro text-[var(--ink-faint)]">
              {formatPercent(Math.abs(varMetrics.var95.relativeVaR))} potential loss
            </div>
            <div className="text-micro text-[var(--ink-tertiary)] mt-2">
              5% chance of losing more
            </div>
          </div>

          <div className="glass-panel-subtle rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="w-4 h-4 text-[var(--ink-faint)]" />
              <span className="text-micro text-[var(--ink-tertiary)]">VaR 99%</span>
            </div>
            <div className="text-lg font-semibold text-[var(--ink-primary)]">
              {formatCurrency(Math.abs(varMetrics.var99.absoluteVaR))}
            </div>
            <div className="text-micro text-[var(--ink-faint)]">
              {formatPercent(Math.abs(varMetrics.var99.relativeVaR))} potential loss
            </div>
            <div className="text-micro text-[var(--ink-tertiary)] mt-2">
              1% chance of losing more
            </div>
          </div>
        </div>
      </div>

      {/* Drawdown Analysis */}
      <div>
        <h4 className="text-micro text-[var(--ink-tertiary)] uppercase tracking-wider mb-3">Drawdown Analysis</h4>
        <div className="glass-panel-subtle rounded-xl p-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <TrendingDown className="w-4 h-4 text-[var(--ink-faint)]" />
              <span className="text-sm font-medium text-[var(--ink-primary)]">Maximum Drawdown</span>
            </div>
            <div className={`text-xl font-bold ${getDrawdownColor(riskMetrics.maxDrawdown)}`}>
              -{formatPercent(riskMetrics.maxDrawdown)}
            </div>
          </div>

          {/* Visual drawdown indicator */}
          <div className="h-4 bg-[var(--bg-elevated)] rounded-full overflow-hidden mb-3">
            <div
              className="h-full bg-gradient-to-r from-[var(--success)] via-yellow-500 to-[var(--danger)] rounded-full"
              style={{ width: `${Math.min(100, riskMetrics.maxDrawdown * 200)}%` }}
            />
          </div>

          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-micro text-[var(--ink-tertiary)]">In Dollar Terms</div>
              <div className="text-sm font-medium text-[var(--ink-primary)]">
                {formatCurrency(portfolioValue * riskMetrics.maxDrawdown)}
              </div>
            </div>
            <div>
              <div className="text-micro text-[var(--ink-tertiary)]">Recovery Time</div>
              <div className="text-sm font-medium text-[var(--ink-primary)]">
                {riskMetrics.maxDrawdownDuration} periods
              </div>
            </div>
            <div>
              <div className="text-micro text-[var(--ink-tertiary)]">Current DD</div>
              <div className="text-sm font-medium text-[var(--ink-primary)]">
                -{formatPercent(riskMetrics.currentDrawdown)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Volatility Stats */}
      <div>
        <h4 className="text-micro text-[var(--ink-tertiary)] uppercase tracking-wider mb-3">Volatility Profile</h4>
        <div className="grid grid-cols-2 gap-4">
          <div className="glass-panel-subtle rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Activity className="w-4 h-4 text-[var(--ink-faint)]" />
              <span className="text-micro text-[var(--ink-tertiary)]">Annual Volatility</span>
            </div>
            <div className="text-lg font-semibold text-[var(--ink-primary)]">
              {formatPercent(riskMetrics.annualizedVolatility)}
            </div>
            <div className="text-micro text-[var(--ink-faint)]">
              Standard deviation
            </div>
          </div>

          <div className="glass-panel-subtle rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <BarChart3 className="w-4 h-4 text-[var(--ink-faint)]" />
              <span className="text-micro text-[var(--ink-tertiary)]">Win Rate</span>
            </div>
            <div className="text-lg font-semibold text-[var(--ink-primary)]">
              {formatPercent(riskMetrics.positivePeriodsRatio)}
            </div>
            <div className="text-micro text-[var(--ink-faint)]">
              Positive periods
            </div>
          </div>
        </div>
      </div>

      {/* Best/Worst Periods */}
      <div className="glass-panel-subtle rounded-xl p-4">
        <h4 className="text-sm font-medium text-[var(--ink-primary)] mb-3">Return Range</h4>
        <div className="flex items-center justify-between">
          <div className="text-center">
            <div className="text-micro text-[var(--ink-tertiary)]">Best Period</div>
            <div className="text-lg font-semibold text-[var(--ink-primary)]">
              +{formatPercent(riskMetrics.bestPeriod)}
            </div>
          </div>
          <div className="flex-1 mx-4 h-2 bg-[var(--bg-elevated)] rounded-full overflow-hidden relative">
            <div className="absolute inset-0 bg-gradient-to-r from-[var(--ink-faint)] to-[var(--accent-primary)] rounded-full opacity-60" />
            <div
              className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full border-2 border-[var(--accent-primary)] shadow"
              style={{
                left: `${50 + (riskMetrics.meanReturn / Math.max(Math.abs(riskMetrics.worstPeriod), Math.abs(riskMetrics.bestPeriod))) * 50}%`
              }}
            />
          </div>
          <div className="text-center">
            <div className="text-micro text-[var(--ink-tertiary)]">Worst Period</div>
            <div className="text-lg font-semibold text-[var(--ink-primary)]">
              {formatPercent(riskMetrics.worstPeriod)}
            </div>
          </div>
        </div>
        <div className="text-center mt-2">
          <span className="text-micro text-[var(--ink-faint)]">Mean: </span>
          <span className="text-caption text-[var(--ink-primary)] font-medium">
            {formatPercent(riskMetrics.meanReturn)}
          </span>
        </div>
      </div>
      </div>
    </div>
  );
};

export default RiskDashboard;
