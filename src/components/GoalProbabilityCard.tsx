import React from 'react';
import { Target } from 'lucide-react';

interface Props {
  probability: number;
}

const GoalProbabilityCard: React.FC<Props> = ({ probability }) => {
  const pct = Math.max(0, Math.min(100, probability));

  // Only highlight for exceptional performance (70%+)
  const isOnTrack = pct >= 70;

  // Get status text based on probability
  const getStatus = () => {
    if (pct >= 70) return 'On Track';
    if (pct >= 40) return 'At Risk';
    return 'Behind';
  };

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
            <Target className="w-3.5 h-3.5 text-[var(--ink-tertiary)]" />
          </div>
          <span className="text-[9px] text-[var(--ink-tertiary)] uppercase tracking-wider font-medium truncate">
            Goal Probability
          </span>
        </div>

        {/* Value */}
        <div className={`text-lg font-bold tracking-tight font-tabular mb-2 ${
          isOnTrack ? 'text-[var(--accent-primary)]' : 'text-[var(--ink-primary)]'
        }`}>
          {pct.toFixed(0)}%
        </div>

        {/* Secondary metric row */}
        <div className="flex items-center justify-between text-[10px] mb-1">
          <span className="text-[var(--ink-tertiary)]">Status</span>
          <span className="font-medium font-tabular text-[var(--ink-secondary)]">{getStatus()}</span>
        </div>

        {/* Progress bar */}
        <div className="w-full h-1 bg-[var(--bg-input)] rounded-full overflow-hidden mb-1">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              isOnTrack ? 'bg-[var(--accent-primary)]' : 'bg-[var(--ink-tertiary)]'
            }`}
            style={{ width: `${pct}%`, opacity: 0.6 }}
          />
        </div>

        {/* Subtitle */}
        <div className="text-[10px] text-[var(--ink-faint)] truncate">
          Chance of reaching goal
        </div>
      </div>
    </div>
  );
};

export default GoalProbabilityCard;
