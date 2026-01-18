import React from 'react';
import { TrendingDown, TrendingUp, ArrowUpRight } from 'lucide-react';
import { quantileSorted } from 'simple-statistics';

interface Props {
  data?: { labels: string[]; p10: number[]; p50: number[]; p90: number[]; finalValues: number[] };
  initialInvestment: number;
  totalInvested?: number;
  target?: number;
}

const formatCurrency = (v: number) => `$${Math.round(v).toLocaleString()}`;

const MonteCarloCard: React.FC<Props> = ({ data, initialInvestment, totalInvested, target }) => {
  if (!data) return null;

  const investmentBase = totalInvested !== undefined ? totalInvested : initialInvestment;
  const negativeReturn = (data.finalValues.filter(v => v < investmentBase).length / data.finalValues.length) * 100;
  const exceedTarget = target !== undefined
    ? (data.finalValues.filter(v => v >= target).length / data.finalValues.length) * 100
    : undefined;
  const p90Outcome = quantileSorted([...data.finalValues].sort((a, b) => a - b), 0.9);

  return (
    <div className="space-y-6">
      {/* Summary Text */}
      <div>
        <p className="text-body text-[var(--ink-secondary)] leading-relaxed">
          Based on 1,000 market simulations, your portfolio will likely land between{' '}
          <span className="text-[var(--accent-primary)] font-medium font-tabular">
            {formatCurrency(data.p10[data.p10.length - 1])}
          </span>{' '}
          and{' '}
          <span className="text-[var(--accent-primary)] font-medium font-tabular">
            {formatCurrency(data.p90[data.p90.length - 1])}
          </span>.
        </p>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 gap-4">
        {/* Downside Risk */}
        <div className="glass-panel-subtle rounded-[var(--radius-lg)] p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingDown className="w-4 h-4 text-[var(--danger)]" />
            <span className="text-micro text-[var(--ink-tertiary)]">Downside Risk</span>
          </div>
          <div className="text-xl font-semibold text-[var(--ink-primary)] font-tabular">
            {negativeReturn.toFixed(1)}%
          </div>
          <div className="text-caption text-[var(--ink-faint)] mt-1">Chance of loss</div>
        </div>

        {/* Success Probability or Upside */}
        {exceedTarget !== undefined ? (
          <div className="glass-panel-subtle rounded-[var(--radius-lg)] p-4">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-4 h-4 text-[var(--success)]" />
              <span className="text-micro text-[var(--ink-tertiary)]">Success Rate</span>
            </div>
            <div className="text-xl font-semibold text-[var(--success)] font-tabular">
              {exceedTarget.toFixed(0)}%
            </div>
            <div className="text-caption text-[var(--ink-faint)] mt-1">Reach target</div>
          </div>
        ) : (
          <div className="glass-panel-subtle rounded-[var(--radius-lg)] p-4">
            <div className="flex items-center gap-2 mb-2">
              <ArrowUpRight className="w-4 h-4 text-[var(--accent-primary)]" />
              <span className="text-micro text-[var(--ink-tertiary)]">Upside</span>
            </div>
            <div className="text-xl font-semibold text-[var(--ink-primary)] font-tabular">
              {formatCurrency(p90Outcome)}
            </div>
            <div className="text-caption text-[var(--ink-faint)] mt-1">90th percentile</div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MonteCarloCard;
