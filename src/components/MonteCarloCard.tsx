import React from 'react';
import { TrendingDown, TrendingUp, ArrowUpRight } from 'lucide-react';
import { quantileSorted } from 'simple-statistics';
import MetricCard from './MetricCard';

interface Props {
  data?: { labels: string[]; p10: number[]; p50: number[]; p90: number[]; finalValues: number[] };
  initialInvestment: number;
  totalInvested?: number;
  target?: number;
}

const formatCurrency = (v: number) => `$${Math.round(v).toLocaleString()}`;

const MonteCarloCard: React.FC<Props> = ({ data, initialInvestment, totalInvested, target }) => {
  if (!data) return null;

  // Use totalInvested if available (for accounts with contributions), otherwise use initialInvestment
  const investmentBase = totalInvested !== undefined ? totalInvested : initialInvestment;

  const negativeReturn =
    (data.finalValues.filter(v => v < investmentBase).length / data.finalValues.length) * 100;
  const exceedTarget =
    target !== undefined ? (data.finalValues.filter(v => v >= target).length / data.finalValues.length) * 100 : undefined;
  const p90Outcome = quantileSorted([...data.finalValues].sort((a, b) => a - b), 0.9);

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-3 mb-2">
          <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Projected Outcome Range</h3>
        </div>
        <p className="text-xl font-light text-white mb-6 leading-relaxed">
          Based on 1,000 market simulations, your portfolio has a high probability of landing between <span className="text-indigo-400 font-normal">{formatCurrency(data.p10[data.p10.length - 1])}</span> and <span className="text-indigo-400 font-normal">{formatCurrency(data.p90[data.p90.length - 1])}</span>.
        </p>

        {/* Vertical stack for sidebar visibility */}
        <div className="flex flex-col gap-4">
          <MetricCard
            icon={TrendingDown}
            title="Downside Risk"
            value={`${negativeReturn.toFixed(1)}%`}
            subtitle="Chance of loss"
          />
          {exceedTarget !== undefined ? (
            <MetricCard
              icon={TrendingUp}
              title="Success Probability"
              value={`${exceedTarget.toFixed(0)}%`}
              subtitle="Chance of hitting target"
            />
          ) : (
            <MetricCard
              icon={ArrowUpRight}
              title="Upside Potential"
              value={formatCurrency(p90Outcome)}
              subtitle="90th percentile result"
            />
          )}
        </div>
      </div>

    </div>
  );
};

export default MonteCarloCard;
