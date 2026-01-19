import React from 'react';
import { PlanResult } from '../types';
import { YearlyResult } from './ResultsTable';
import { Lightbulb, TrendingUp, Clock, DollarSign } from 'lucide-react';

interface Props {
  plans: PlanResult[];
}

const formatDollar = (v: number) => `$${Math.round(v).toLocaleString()}`;

const firstYearToValue = (results: YearlyResult[], target: number) => {
  const idx = results.findIndex(r => r.netEquity >= target);
  return idx >= 0 ? idx + 1 : null;
};

const KeyInsights: React.FC<Props> = ({ plans }) => {
  if (plans.length < 2) return null;
  const [a, b] = plans;
  const delta = a.result.summary.netEquity - b.result.summary.netEquity;
  const contribDelta = a.result.summary.cashExtracted - b.result.summary.cashExtracted;
  const milestone = 250000;
  const aYear = firstYearToValue(a.result.results, milestone);
  const bYear = firstYearToValue(b.result.results, milestone);

  const insights: { icon: typeof TrendingUp; color: string; content: React.ReactNode }[] = [];

  // Main comparison insight
  insights.push({
    icon: TrendingUp,
    color: delta >= 0 ? 'text-[var(--success)]' : 'text-[var(--danger)]',
    content: (
      <>
        <span className="font-medium text-[var(--accent-primary)]">{a.plan.name}</span> is projected to finish with{' '}
        <span className="font-semibold font-tabular text-[var(--ink-primary)]">{formatDollar(Math.abs(delta))}</span>
        {delta >= 0 ? ' more' : ' less'} than{' '}
        <span className="font-medium text-[var(--success)]">{b.plan.name}</span>.
      </>
    )
  });

  // Contribution driver insight
  if (contribDelta !== 0) {
    insights.push({
      icon: DollarSign,
      color: 'text-[var(--accent-primary)]',
      content: (
        <>
          This is primarily driven by{' '}
          <span className="font-medium text-[var(--accent-primary)]">{delta >= 0 ? a.plan.name : b.plan.name}</span>{' '}
          having{' '}
          <span className="font-semibold font-tabular text-[var(--ink-primary)]">{formatDollar(Math.abs(contribDelta))}</span>
          {contribDelta >= 0 ? ' more' : ' less'} in total contributions.
        </>
      )
    });
  }

  // Milestone timing insight
  if (aYear && bYear && aYear !== bYear) {
    insights.push({
      icon: Clock,
      color: 'text-[var(--warning)]',
      content: (
        <>
          <span className="font-medium text-[var(--accent-primary)]">{aYear < bYear ? a.plan.name : b.plan.name}</span> reaches the{' '}
          <span className="font-semibold font-tabular text-[var(--ink-primary)]">{formatDollar(milestone)}</span> milestone{' '}
          <span className="font-semibold font-tabular text-[var(--ink-primary)]">{Math.abs(aYear - bYear)}</span> years earlier than{' '}
          <span className="font-medium text-[var(--success)]">{aYear < bYear ? b.plan.name : a.plan.name}</span>.
        </>
      )
    });
  }

  return (
    <div className="glass-panel-subtle rounded-[var(--radius-xl)] p-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-5">
        <div className="w-9 h-9 rounded-xl bg-[var(--warning)]/10 border border-[var(--warning)]/20 flex items-center justify-center">
          <Lightbulb className="w-4 h-4 text-[var(--warning)]" />
        </div>
        <h4 className="text-section text-[var(--ink-primary)]">Key Insights</h4>
      </div>

      {/* Insights List */}
      <div className="space-y-4">
        {insights.map((insight, idx) => (
          <div key={`insight-${insight.icon.name}-${idx}`} className="flex items-start gap-3">
            <div className={`w-6 h-6 rounded-lg bg-[var(--bg-elevated)] flex items-center justify-center flex-shrink-0 mt-0.5 ${insight.color}`}>
              <insight.icon className="w-3.5 h-3.5" />
            </div>
            <p className="text-body text-[var(--ink-secondary)] leading-relaxed">
              {insight.content}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default KeyInsights;
