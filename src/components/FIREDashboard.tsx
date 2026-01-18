import React, { useMemo } from 'react';
import { Flame, TrendingUp, Calendar, DollarSign, Target, Clock, Zap, CheckCircle } from 'lucide-react';
import { calculateFIRE, FIREInputs, FIREResults } from '../utils/fireCalculator';

interface FIREDashboardProps {
  portfolioValue: number;
  annualContribution: number;
  expectedReturn: number;
  annualExpenses: number;
  currentAge: number;
}

const FIREDashboard: React.FC<FIREDashboardProps> = ({
  portfolioValue,
  annualContribution,
  expectedReturn,
  annualExpenses,
  currentAge
}) => {
  const fireResults = useMemo(() => {
    return calculateFIRE({
      currentPortfolioValue: portfolioValue,
      annualContribution,
      expectedReturn: expectedReturn / 100,
      annualExpenses,
      currentAge
    });
  }, [portfolioValue, annualContribution, expectedReturn, annualExpenses, currentAge]);

  const formatCurrency = (v: number) => {
    if (v >= 1000000) return `$${(v / 1000000).toFixed(1)}M`;
    if (v >= 1000) return `$${(v / 1000).toFixed(0)}K`;
    return `$${v.toFixed(0)}`;
  };

  const formatYears = (years: number) => {
    if (!isFinite(years)) return '100+ years';
    if (years === 0) return 'Achieved!';
    if (years === 1) return '1 year';
    return `${years.toFixed(0)} years`;
  };

  return (
    <div className="glass-panel rounded-xl overflow-hidden">
      {/* Header - Monochromatic */}
      <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-[var(--border-subtle)] flex items-center gap-3">
        <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-default)] flex items-center justify-center">
          <Flame className="w-4 h-4 sm:w-5 sm:h-5 text-[var(--ink-tertiary)]" />
        </div>
        <div>
          <h3 className="text-sm sm:text-section text-[var(--ink-primary)]">FIRE Calculator</h3>
          <p className="text-xs sm:text-caption text-[var(--ink-tertiary)]">Financial Independence, Retire Early</p>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 sm:p-6 space-y-6">

      {/* Progress Bars */}
      <div className="space-y-4">
        <div>
          <div className="flex justify-between text-caption mb-2">
            <span className="text-[var(--ink-secondary)]">Progress to FIRE (4% rule)</span>
            <span className="text-[var(--ink-primary)] font-medium">{fireResults.progressTo25x.toFixed(1)}%</span>
          </div>
          <div className="h-3 bg-[var(--bg-elevated)] rounded-full overflow-hidden">
            <div
              className="h-full bg-[var(--accent-primary)] rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, fireResults.progressTo25x)}%` }}
            />
          </div>
          <div className="flex justify-between text-micro text-[var(--ink-faint)] mt-1">
            <span>{formatCurrency(portfolioValue)}</span>
            <span>{formatCurrency(fireResults.fireNumber25x)}</span>
          </div>
        </div>

        <div>
          <div className="flex justify-between text-caption mb-2">
            <span className="text-[var(--ink-secondary)]">Progress to FIRE (3% rule - conservative)</span>
            <span className="text-[var(--ink-primary)] font-medium">{fireResults.progressTo33x.toFixed(1)}%</span>
          </div>
          <div className="h-3 bg-[var(--bg-elevated)] rounded-full overflow-hidden">
            <div
              className="h-full bg-[var(--ink-tertiary)] rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, fireResults.progressTo33x)}%` }}
            />
          </div>
          <div className="flex justify-between text-micro text-[var(--ink-faint)] mt-1">
            <span>{formatCurrency(portfolioValue)}</span>
            <span>{formatCurrency(fireResults.fireNumber33x)}</span>
          </div>
        </div>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel-subtle rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Target className="w-4 h-4 text-[var(--ink-faint)]" />
            <span className="text-micro text-[var(--ink-tertiary)]">FIRE Number</span>
          </div>
          <div className="text-lg font-semibold text-[var(--ink-primary)]">
            {formatCurrency(fireResults.fireNumber25x)}
          </div>
          <div className="text-micro text-[var(--ink-faint)]">25x expenses</div>
        </div>

        <div className="glass-panel-subtle rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-4 h-4 text-[var(--ink-faint)]" />
            <span className="text-micro text-[var(--ink-tertiary)]">Years to FIRE</span>
          </div>
          <div className="text-lg font-semibold text-[var(--ink-primary)]">
            {formatYears(fireResults.yearsToFIRE25x)}
          </div>
          <div className="text-micro text-[var(--ink-faint)]">Age {fireResults.fireAge25x.toFixed(0)}</div>
        </div>

        <div className="glass-panel-subtle rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign className="w-4 h-4 text-[var(--ink-faint)]" />
            <span className="text-micro text-[var(--ink-tertiary)]">Monthly Income</span>
          </div>
          <div className="text-lg font-semibold text-[var(--accent-primary)]">
            {formatCurrency(fireResults.monthlyIncome4pct)}
          </div>
          <div className="text-micro text-[var(--ink-faint)]">at 4% withdrawal</div>
        </div>

        <div className="glass-panel-subtle rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="w-4 h-4 text-[var(--ink-faint)]" />
            <span className="text-micro text-[var(--ink-tertiary)]">Lean FIRE</span>
          </div>
          <div className="text-lg font-semibold text-[var(--ink-primary)]">
            {formatYears(fireResults.yearsToLeanFIRE)}
          </div>
          <div className="text-micro text-[var(--ink-faint)]">70% expenses</div>
        </div>
      </div>

      {/* Coast FIRE Status */}
      <div className={`rounded-xl p-4 border ${
        fireResults.isCoastFIREReached
          ? 'bg-[var(--accent-primary)]/10 border-[var(--accent-primary)]/30'
          : 'glass-panel-subtle'
      }`}>
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <TrendingUp className={`w-4 h-4 ${fireResults.isCoastFIREReached ? 'text-[var(--accent-primary)]' : 'text-[var(--ink-faint)]'}`} />
              <span className="text-sm font-medium text-[var(--ink-primary)]">Coast FIRE</span>
            </div>
            <p className="text-caption text-[var(--ink-secondary)] mt-1">
              {fireResults.isCoastFIREReached
                ? "You've reached Coast FIRE! No more contributions needed to retire at 65."
                : `Need ${formatCurrency(fireResults.coastFIRENumber)} to coast to retirement at 65.`
              }
            </p>
          </div>
          {fireResults.isCoastFIREReached && (
            <CheckCircle className="w-6 h-6 text-[var(--accent-primary)]" />
          )}
        </div>
      </div>

      {/* Time Range */}
      {fireResults.bestCaseYears !== undefined && fireResults.worstCaseYears !== undefined && (
        <div className="glass-panel-subtle rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <Calendar className="w-4 h-4 text-[var(--ink-faint)]" />
            <span className="text-sm font-medium text-[var(--ink-primary)]">Timeline Range</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="text-center">
              <div className="text-micro text-[var(--ink-tertiary)]">Best Case</div>
              <div className="text-lg font-semibold text-[var(--ink-primary)]">
                {formatYears(fireResults.bestCaseYears)}
              </div>
            </div>
            <div className="flex-1 mx-4 h-2 bg-[var(--bg-elevated)] rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-[var(--accent-primary)] to-[var(--ink-faint)] rounded-full opacity-60" />
            </div>
            <div className="text-center">
              <div className="text-micro text-[var(--ink-tertiary)]">Worst Case</div>
              <div className="text-lg font-semibold text-[var(--ink-primary)]">
                {formatYears(fireResults.worstCaseYears)}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Withdrawal Comparison */}
      <div className="glass-panel-subtle rounded-xl p-4">
        <h4 className="text-sm font-medium text-[var(--ink-primary)] mb-3">Retirement Income Comparison</h4>
        <div className="space-y-3">
          {[
            { rate: '3%', monthly: fireResults.monthlyIncome3pct, label: 'Conservative' },
            { rate: '3.5%', monthly: fireResults.monthlyIncome35pct, label: 'Moderate' },
            { rate: '4%', monthly: fireResults.monthlyIncome4pct, label: 'Traditional' },
          ].map(({ rate, monthly, label }) => (
            <div key={rate} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-micro text-[var(--ink-tertiary)] w-8">{rate}</span>
                <span className="text-caption text-[var(--ink-secondary)]">{label}</span>
              </div>
              <span className="text-sm font-medium text-[var(--ink-primary)] font-tabular">
                {formatCurrency(monthly)}/mo
              </span>
            </div>
          ))}
        </div>
      </div>
      </div>
    </div>
  );
};

export default FIREDashboard;
