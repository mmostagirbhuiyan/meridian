import React from 'react';
import { Activity } from 'lucide-react';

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

const RangeSummary: React.FC<RangeSummaryProps> = ({ pessimistic, likely, optimistic }) => {
  return (
    <div
      className="relative overflow-hidden rounded-xl p-3 bg-gradient-to-br from-[var(--bg-card)] to-[var(--bg-elevated)] border border-[var(--border-subtle)] transition-all duration-300 ease-out cursor-default hover:border-[var(--border-emphasis)]"
      style={{ boxShadow: '0 2px 10px rgba(0,0,0,0.15)' }}
    >
      {/* Top accent line */}
      <div
        className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[var(--border-default)] to-transparent"
        style={{ opacity: 0.5 }}
      />

      <div className="relative z-10">
        {/* Icon + Title row */}
        <div className="flex items-center gap-2 mb-2">
          <div className="w-7 h-7 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-default)] flex items-center justify-center">
            <Activity className="w-3.5 h-3.5 text-[var(--ink-tertiary)]" />
          </div>
          <span className="text-[9px] text-[var(--ink-tertiary)] uppercase tracking-wider font-medium truncate">
            Projection Range
          </span>
        </div>

        {/* Value */}
        <div className="text-lg font-bold text-[var(--accent-primary)] tracking-tight font-tabular mb-2">
          {abbreviate(likely)}
        </div>

        {/* Secondary metric row */}
        <div className="flex items-center justify-between text-[10px] mb-1">
          <span className="text-[var(--ink-tertiary)]">{abbreviate(pessimistic)} – {abbreviate(optimistic)}</span>
          <span className="font-medium font-tabular text-[var(--ink-secondary)]">Range</span>
        </div>

        {/* Progress bar */}
        <div className="w-full h-1 bg-[var(--bg-input)] rounded-full overflow-hidden mb-1">
          <div
            className="h-full rounded-full bg-[var(--accent-primary)]"
            style={{ width: '100%', opacity: 0.6 }}
          />
        </div>

        {/* Subtitle */}
        <div className="text-[10px] text-[var(--ink-faint)] truncate">
          Monte Carlo median outcome
        </div>
      </div>
    </div>
  );
};

export default RangeSummary;
