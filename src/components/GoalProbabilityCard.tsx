import React from 'react';
import { Target } from 'lucide-react';

interface Props {
  probability: number;
}

const GoalProbabilityCard: React.FC<Props> = ({ probability }) => {
  const pct = Math.max(0, Math.min(100, probability));

  // Determine color based on probability
  const getColorClass = () => {
    if (pct >= 70) return 'text-[var(--success)]';
    if (pct >= 40) return 'text-[var(--warning)]';
    return 'text-[var(--danger)]';
  };

  const getBarColor = () => {
    if (pct >= 70) return 'bg-[var(--success)]';
    if (pct >= 40) return 'bg-[var(--warning)]';
    return 'bg-[var(--danger)]';
  };

  return (
    <div className="card-metric group">
      {/* Top accent line */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[var(--success)] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-xl bg-[var(--success)]/10 border border-[var(--success)]/20 flex items-center justify-center">
            <Target className="w-4 h-4 text-[var(--success)]" />
          </div>
          <span className="text-micro text-[var(--ink-tertiary)]">Goal Probability</span>
        </div>

        {/* Value */}
        <div className={`text-2xl font-semibold tracking-tight font-tabular mb-3 ${getColorClass()}`}>
          {pct.toFixed(0)}%
        </div>

        {/* Progress bar */}
        <div className="w-full h-1.5 bg-[var(--bg-input)] rounded-full overflow-hidden mb-3">
          <div
            className={`h-full rounded-full transition-all duration-500 ${getBarColor()}`}
            style={{ width: `${pct}%` }}
          />
        </div>

        {/* Subtitle */}
        <div className="text-caption text-[var(--ink-faint)]">
          Chance of reaching target
        </div>
      </div>
    </div>
  );
};

export default GoalProbabilityCard;
