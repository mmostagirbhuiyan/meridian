import React from 'react';
import { AggregateResult } from '../../utils/aggregatePlans';
import SummaryCards from '../../components/SummaryCards';
import AggregateSummary from '../../components/AggregateSummary';

interface AggregateSectionProps {
  aggregateResult: AggregateResult;
  comparisonRef: React.Ref<HTMLDivElement>;
  onClose: () => void;
}

const AggregateSection: React.FC<AggregateSectionProps> = ({ aggregateResult, comparisonRef, onClose }) => {
  return (
    <section ref={comparisonRef} className="relative py-8 md:py-12 border-t border-[var(--border-subtle)]">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="glass-panel rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex items-center justify-between">
            <span className="text-sm font-medium text-[var(--ink-primary)]">Unified Portfolio Strategy</span>
            <button
              onClick={onClose}
              className="text-xs text-[var(--ink-tertiary)] hover:text-[var(--ink-primary)] transition-colors"
            >
              Close
            </button>
          </div>
          <div className="p-4 space-y-4">
            <SummaryCards results={aggregateResult.summary} calculatorType="brokerage" />
            <div className="glass-panel-subtle rounded-xl p-4">
              <AggregateSummary results={aggregateResult.results} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AggregateSection;
