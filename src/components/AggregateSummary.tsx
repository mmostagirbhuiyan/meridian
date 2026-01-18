import React from 'react';
import { YearlyResult } from './ResultsTable';
import { Layers, TrendingUp } from 'lucide-react';

interface Props {
  results: YearlyResult[];
}

const AggregateSummary: React.FC<Props> = ({ results }) => {
  const displayYears = [5, 10, 20, 30];
  const getResult = (year: number) => {
    const idx = Math.min(year - 1, results.length - 1);
    return results[idx];
  };
  const format = (v: number) => `$${Math.round(v).toLocaleString()}`;

  // Calculate growth rates between periods
  const getGrowthRate = (fromYear: number, toYear: number) => {
    const fromVal = getResult(fromYear).netEquity;
    const toVal = getResult(toYear).netEquity;
    return ((toVal - fromVal) / fromVal * 100).toFixed(1);
  };

  return (
    <div className="glass-panel-subtle rounded-[var(--radius-xl)] p-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-9 h-9 rounded-xl bg-[var(--accent-primary)]/10 border border-[var(--accent-primary)]/20 flex items-center justify-center">
          <Layers className="w-4 h-4 text-[var(--accent-primary)]" />
        </div>
        <div>
          <h4 className="text-section text-[var(--ink-primary)]">Combined Projection</h4>
          <p className="text-caption text-[var(--ink-tertiary)]">Aggregate portfolio milestones</p>
        </div>
      </div>

      {/* Milestones Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {displayYears.map((y, idx) => {
          const r = getResult(y);
          const prevYear = idx > 0 ? displayYears[idx - 1] : 0;
          const growthRate = prevYear > 0 ? getGrowthRate(prevYear, y) : null;

          return (
            <div
              key={y}
              className="glass-panel-subtle rounded-[var(--radius-lg)] p-4 text-center"
            >
              <div className="text-micro text-[var(--ink-faint)] uppercase tracking-wider mb-1">
                Year {y}
              </div>
              <div className="text-headline font-tabular text-[var(--ink-primary)] mb-1">
                {format(r.netEquity)}
              </div>
              {growthRate && (
                <div className="flex items-center justify-center gap-1 text-micro text-[var(--success)]">
                  <TrendingUp className="w-3 h-3" />
                  <span>+{growthRate}%</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AggregateSummary;
