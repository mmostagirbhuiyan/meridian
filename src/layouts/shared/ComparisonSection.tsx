import React from 'react';
import { PlanResult } from '../../types';
import ComparisonChart from '../../components/ComparisonChart';
import AnnualGrowthChart from '../../components/AnnualGrowthChart';
import KeyInsights from '../../components/KeyInsights';

interface ComparisonSectionProps {
  comparePlans: PlanResult[];
  comparisonRef: React.Ref<HTMLDivElement>;
}

const ComparisonSection: React.FC<ComparisonSectionProps> = ({ comparePlans, comparisonRef }) => {
  const labels = comparePlans[0].result.results.map(r => `Year ${r.year}`);
  const interestA = comparePlans[0].result.results.map((r, idx, arr) =>
    idx === 0 ? r.netEquity : r.netEquity - arr[idx - 1].netEquity
  );
  const interestB = comparePlans[1].result.results.map((r, idx, arr) =>
    idx === 0 ? r.netEquity : r.netEquity - arr[idx - 1].netEquity
  );

  return (
    <section ref={comparisonRef} className="relative py-8 md:py-12 border-t border-[var(--border-subtle)]">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="glass-panel rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex items-center justify-between">
            <span className="text-sm font-medium text-[var(--ink-primary)]">Scenario Comparison</span>
          </div>
          <div className="p-4">
            <div className="space-y-4">
              {/* Summary Cards Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[0, 1].map(i => (
                  <div key={i} className="glass-panel-subtle rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-3 pb-2 border-b border-[var(--border-subtle)]">
                      <div className={`w-2 h-2 rounded-full ${i === 0 ? 'bg-[#4F8FEA]' : 'bg-[#34C77B]'}`}></div>
                      <span className="text-sm font-medium text-[var(--ink-primary)]">{comparePlans[i].plan.name}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <div className="text-[10px] uppercase tracking-wider text-[var(--ink-tertiary)] mb-1">Final Value</div>
                        <div className="text-lg font-semibold text-[var(--ink-primary)] font-tabular">${Math.round(comparePlans[i].result.summary.netEquity).toLocaleString()}</div>
                      </div>
                      <div>
                        <div className="text-[10px] uppercase tracking-wider text-[var(--ink-tertiary)] mb-1">Total Growth</div>
                        <div className="text-lg font-medium text-[var(--ink-secondary)] font-tabular">
                          ${Math.round(comparePlans[i].result.summary.netEquity - comparePlans[i].result.summary.cashExtracted).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Charts Row */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="glass-panel-subtle rounded-xl p-4">
                  <div className="h-[280px]">
                    <ComparisonChart
                      labels={labels}
                      datasets={[
                        {
                          label: comparePlans[0].plan.name,
                          data: comparePlans[0].result.results.map(r => r.netEquity),
                          borderColor: 'rgba(79,143,234,1)'
                        },
                        {
                          label: comparePlans[1].plan.name,
                          data: comparePlans[1].result.results.map(r => r.netEquity),
                          borderColor: 'rgba(52,199,123,1)'
                        }
                      ]}
                    />
                  </div>
                </div>
                <div className="glass-panel-subtle rounded-xl p-4">
                  <div className="h-[280px]">
                    <AnnualGrowthChart
                      labels={labels}
                      datasets={[
                        {
                          label: comparePlans[0].plan.name,
                          data: interestA,
                          backgroundColor: 'rgba(79,143,234,0.6)'
                        },
                        {
                          label: comparePlans[1].plan.name,
                          data: interestB,
                          backgroundColor: 'rgba(52,199,123,0.6)'
                        }
                      ]}
                    />
                  </div>
                </div>
              </div>

              {/* Key Insights */}
              <div className="glass-panel-subtle rounded-xl p-4">
                <KeyInsights plans={comparePlans} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ComparisonSection;
