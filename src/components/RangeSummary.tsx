import React from 'react';
import { Target, TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface RangeSummaryProps {
  pessimistic: number;
  likely: number;
  optimistic: number;
  onAnalyze?: () => void;
}

const abbreviate = (num: number) => {
  if (num >= 1_000_000)
    return `$${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000)
    return `$${Math.round(num / 1000)}K`;
  return `$${Math.round(num)}`;
};

const RangeSummary: React.FC<RangeSummaryProps> = ({ pessimistic, likely, optimistic, onAnalyze }) => {
  return (
    <div className="card-metric group col-span-1 sm:col-span-2 lg:col-span-1">
      {/* Top accent line */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[var(--accent-primary)] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[var(--accent-primary)]/10 border border-[var(--accent-primary)]/20 flex items-center justify-center">
              <Target className="w-4 h-4 text-[var(--accent-primary)]" />
            </div>
            <span className="text-micro text-[var(--ink-tertiary)]">Projection Range</span>
          </div>
        </div>

        {/* Main Value */}
        <div className="text-2xl font-semibold text-[var(--ink-primary)] tracking-tight font-tabular mb-4">
          {abbreviate(likely)}
          <span className="text-caption text-[var(--ink-tertiary)] font-normal ml-2">likely</span>
        </div>

        {/* Range Indicators */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingDown className="w-3 h-3 text-[var(--danger)]" />
              <span className="text-caption text-[var(--ink-tertiary)]">Pessimistic</span>
            </div>
            <span className="text-caption font-medium text-[var(--ink-secondary)] font-tabular">{abbreviate(pessimistic)}</span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Minus className="w-3 h-3 text-[var(--ink-tertiary)]" />
              <span className="text-caption text-[var(--ink-tertiary)]">Expected</span>
            </div>
            <span className="text-caption font-medium text-[var(--ink-primary)] font-tabular">{abbreviate(likely)}</span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-3 h-3 text-[var(--success)]" />
              <span className="text-caption text-[var(--ink-tertiary)]">Optimistic</span>
            </div>
            <span className="text-caption font-medium text-[var(--success)] font-tabular">{abbreviate(optimistic)}</span>
          </div>
        </div>

        {/* Progress visualization */}
        <div className="mt-4 h-1.5 rounded-full bg-[var(--bg-input)] overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[var(--danger)] via-[var(--accent-primary)] to-[var(--success)]"
            style={{ width: '100%' }}
          />
        </div>

        {onAnalyze && (
          <button
            onClick={onAnalyze}
            className="mt-4 text-caption text-[var(--accent-primary)] hover:text-[var(--ink-primary)] transition-colors"
          >
            View Risk Analysis
          </button>
        )}
      </div>
    </div>
  );
};

export default RangeSummary;
