import React, { useMemo, useState } from 'react';
import { Flame, TrendingUp, Calendar, DollarSign, Target, Clock, Zap, CheckCircle, ChevronDown, ChevronUp, Settings } from 'lucide-react';
import { calculateFIRE, FIREInputs, FIREResults } from '../utils/fireCalculator';

interface FIREDashboardProps {
  portfolioValue: number;
  annualContribution: number;
  expectedReturn: number;
}

const FIREDashboard: React.FC<FIREDashboardProps> = ({
  portfolioValue,
  annualContribution,
  expectedReturn
}) => {
  // Essential inputs with smart defaults (stored as strings to allow proper clearing)
  const [annualExpenses, setAnnualExpenses] = useState<string>('50000');
  const [currentAge, setCurrentAge] = useState<string>('30');
  const [targetRetirementAge, setTargetRetirementAge] = useState<string>('65');

  // Advanced customization toggle
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);

  // Advanced parameters with smart defaults (stored as strings to allow proper clearing)
  const [withdrawalRate4pct, setWithdrawalRate4pct] = useState<string>('4.0');
  const [withdrawalRate3pct, setWithdrawalRate3pct] = useState<string>('3.0');
  const [withdrawalRate35pct, setWithdrawalRate35pct] = useState<string>('3.5');
  const [leanFIREExpenseRatio, setLeanFIREExpenseRatio] = useState<string>('70');
  const [inflationRate, setInflationRate] = useState<string>('3.0');

  // Convert string inputs to numbers for calculations (with fallbacks for empty strings)
  const annualExpensesNum = parseFloat(annualExpenses) || 0;
  const currentAgeNum = parseInt(currentAge) || 0;
  const targetRetirementAgeNum = parseInt(targetRetirementAge) || 0;
  const withdrawalRate4pctNum = parseFloat(withdrawalRate4pct) || 0;
  const withdrawalRate3pctNum = parseFloat(withdrawalRate3pct) || 0;
  const withdrawalRate35pctNum = parseFloat(withdrawalRate35pct) || 0;
  const leanFIREExpenseRatioNum = parseFloat(leanFIREExpenseRatio) || 0;
  const inflationRateNum = parseFloat(inflationRate) || 0;

  const fireResults = useMemo(() => {
    return calculateFIRE({
      currentPortfolioValue: portfolioValue,
      annualContribution,
      expectedReturn: expectedReturn / 100,
      annualExpenses: annualExpensesNum,
      currentAge: currentAgeNum,
      targetRetirementAge: targetRetirementAgeNum,
      withdrawalRate4pct: withdrawalRate4pctNum / 100,
      withdrawalRate3pct: withdrawalRate3pctNum / 100,
      withdrawalRate35pct: withdrawalRate35pctNum / 100,
      leanFIREExpenseRatio: leanFIREExpenseRatioNum / 100,
      inflationRate: inflationRateNum / 100
    });
  }, [
    portfolioValue,
    annualContribution,
    expectedReturn,
    annualExpensesNum,
    currentAgeNum,
    targetRetirementAgeNum,
    withdrawalRate4pctNum,
    withdrawalRate3pctNum,
    withdrawalRate35pctNum,
    leanFIREExpenseRatioNum,
    inflationRateNum
  ]);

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

      {/* Essential Inputs */}
      <div className="glass-panel-subtle rounded-xl p-4 space-y-4">
        <h4 className="text-sm font-medium text-[var(--ink-primary)] mb-3">Your FIRE Parameters</h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-caption text-[var(--ink-tertiary)] mb-2">
              Annual Expenses
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-tertiary)]">$</span>
              <input
                type="number"
                value={annualExpenses}
                onChange={(e) => setAnnualExpenses(e.target.value)}
                className="w-full pl-8 pr-3 py-2 bg-[var(--bg-base)] border border-[var(--border-default)] rounded-lg text-[var(--ink-primary)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/50 focus:border-[var(--accent-primary)]"
                step="1000"
                min="0"
              />
            </div>
          </div>
          <div>
            <label className="block text-caption text-[var(--ink-tertiary)] mb-2">
              Current Age
            </label>
            <input
              type="number"
              value={currentAge}
              onChange={(e) => setCurrentAge(e.target.value)}
              className="w-full px-3 py-2 bg-[var(--bg-base)] border border-[var(--border-default)] rounded-lg text-[var(--ink-primary)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/50 focus:border-[var(--accent-primary)]"
              min="18"
              max="100"
            />
          </div>
          <div>
            <label className="block text-caption text-[var(--ink-tertiary)] mb-2">
              Target Retirement Age
            </label>
            <input
              type="number"
              value={targetRetirementAge}
              onChange={(e) => setTargetRetirementAge(e.target.value)}
              className="w-full px-3 py-2 bg-[var(--bg-base)] border border-[var(--border-default)] rounded-lg text-[var(--ink-primary)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/50 focus:border-[var(--accent-primary)]"
              min="30"
              max="100"
            />
          </div>
        </div>

        {/* Collapsible Advanced Settings */}
        <div className="pt-2">
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex items-center gap-2 text-sm text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors"
          >
            <Settings className="w-4 h-4" />
            <span>Customize Assumptions</span>
            {showAdvanced ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>

          {showAdvanced && (
            <div className="mt-4 pt-4 border-t border-[var(--border-subtle)] space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-caption text-[var(--ink-tertiary)] mb-2">
                    Standard Withdrawal Rate (%)
                  </label>
                  <input
                    type="number"
                    value={withdrawalRate4pct}
                    onChange={(e) => setWithdrawalRate4pct(e.target.value)}
                    className="w-full px-3 py-2 bg-[var(--bg-base)] border border-[var(--border-default)] rounded-lg text-[var(--ink-primary)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/50 focus:border-[var(--accent-primary)]"
                    step="0.1"
                    min="0"
                    max="10"
                  />
                  <p className="text-micro text-[var(--ink-faint)] mt-1">Traditional: 4%</p>
                </div>
                <div>
                  <label className="block text-caption text-[var(--ink-tertiary)] mb-2">
                    Conservative Withdrawal Rate (%)
                  </label>
                  <input
                    type="number"
                    value={withdrawalRate3pct}
                    onChange={(e) => setWithdrawalRate3pct(e.target.value)}
                    className="w-full px-3 py-2 bg-[var(--bg-base)] border border-[var(--border-default)] rounded-lg text-[var(--ink-primary)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/50 focus:border-[var(--accent-primary)]"
                    step="0.1"
                    min="0"
                    max="10"
                  />
                  <p className="text-micro text-[var(--ink-faint)] mt-1">Conservative: 3%</p>
                </div>
                <div>
                  <label className="block text-caption text-[var(--ink-tertiary)] mb-2">
                    Moderate Withdrawal Rate (%)
                  </label>
                  <input
                    type="number"
                    value={withdrawalRate35pct}
                    onChange={(e) => setWithdrawalRate35pct(e.target.value)}
                    className="w-full px-3 py-2 bg-[var(--bg-base)] border border-[var(--border-default)] rounded-lg text-[var(--ink-primary)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/50 focus:border-[var(--accent-primary)]"
                    step="0.1"
                    min="0"
                    max="10"
                  />
                  <p className="text-micro text-[var(--ink-faint)] mt-1">Moderate: 3.5%</p>
                </div>
                <div>
                  <label className="block text-caption text-[var(--ink-tertiary)] mb-2">
                    Lean FIRE Expense Ratio (%)
                  </label>
                  <input
                    type="number"
                    value={leanFIREExpenseRatio}
                    onChange={(e) => setLeanFIREExpenseRatio(e.target.value)}
                    className="w-full px-3 py-2 bg-[var(--bg-base)] border border-[var(--border-default)] rounded-lg text-[var(--ink-primary)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/50 focus:border-[var(--accent-primary)]"
                    step="5"
                    min="0"
                    max="100"
                  />
                  <p className="text-micro text-[var(--ink-faint)] mt-1">% of full expenses</p>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-caption text-[var(--ink-tertiary)] mb-2">
                    Expected Inflation Rate (%)
                  </label>
                  <input
                    type="number"
                    value={inflationRate}
                    onChange={(e) => setInflationRate(e.target.value)}
                    className="w-full px-3 py-2 bg-[var(--bg-base)] border border-[var(--border-default)] rounded-lg text-[var(--ink-primary)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/50 focus:border-[var(--accent-primary)]"
                    step="0.1"
                    min="0"
                    max="10"
                  />
                  <p className="text-micro text-[var(--ink-faint)] mt-1">Historical average: 3%</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Progress Bars */}
      <div className="space-y-4">
        <div>
          <div className="flex justify-between text-caption mb-2">
            <span className="text-[var(--ink-secondary)]">Progress to FIRE ({withdrawalRate4pct}% rule)</span>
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
            <span className="text-[var(--ink-secondary)]">Progress to FIRE ({withdrawalRate3pct}% rule - conservative)</span>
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
          <div className="text-micro text-[var(--ink-faint)]">{leanFIREExpenseRatio}% expenses</div>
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
                ? `You've reached Coast FIRE! No more contributions needed to retire at ${targetRetirementAge}.`
                : `Need ${formatCurrency(fireResults.coastFIRENumber)} to coast to retirement at ${targetRetirementAge}.`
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
            { rate: `${withdrawalRate3pct}%`, monthly: fireResults.monthlyIncome3pct, label: 'Conservative' },
            { rate: `${withdrawalRate35pct}%`, monthly: fireResults.monthlyIncome35pct, label: 'Moderate' },
            { rate: `${withdrawalRate4pct}%`, monthly: fireResults.monthlyIncome4pct, label: 'Traditional' },
          ].map(({ rate, monthly, label }) => (
            <div key={rate} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-micro text-[var(--ink-tertiary)] w-12">{rate}</span>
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
