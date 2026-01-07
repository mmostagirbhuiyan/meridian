import React from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { TrendingDown, TrendingUp, ArrowUpRight } from 'lucide-react';
import { quantileSorted } from 'simple-statistics';
import MetricCard from './MetricCard';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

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

  const chartData = {
    labels: data.labels,
    datasets: [
      {
        label: '90th Percentile',
        data: data.p90,
        borderColor: 'rgba(99,102,241,0)',
        backgroundColor: 'rgba(99,102,241,0.1)',
        fill: '-1',
        tension: 0.4,
      },
      {
        label: '10th Percentile',
        data: data.p10,
        borderColor: 'rgba(99,102,241,0)',
        backgroundColor: 'rgba(99,102,241,0.1)',
        fill: true,
        tension: 0.4,
      },
      {
        label: 'Median',
        data: data.p50,
        borderColor: '#6366f1',
        backgroundColor: 'rgba(99,102,241,0.1)',
        fill: false,
        tension: 0.4,
        borderWidth: 2,
        pointRadius: 0,
        pointHoverRadius: 6,
        pointBackgroundColor: '#6366f1',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    layout: {
      padding: {
        bottom: 25,
      }
    },
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: 'rgba(15,23,42,0.95)',
        titleColor: '#fff',
        bodyColor: '#e2e8f0',
        padding: 12,
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1,
        callbacks: {
          afterBody: (ctx: any) => {
            const idx = ctx[0].dataIndex;
            const low = data.p10[idx];
            const high = data.p90[idx];
            return `Range (80% confidence): ${formatCurrency(low)} - ${formatCurrency(high)}`;
          },
        },
      },
    },
    scales: {
      x: {
        ticks: { color: '#64748b' },
        grid: { display: false },
      },
      y: {
        ticks: {
          color: '#64748b',
          callback: (value: any) => (value >= 1000000 ? '$' + (value / 1000000).toFixed(1) + 'M' : '$' + (value / 1000).toFixed(0) + 'K'),
        },
        grid: { color: 'rgba(148,163,184,0.05)' },
        border: { display: false },
      },
    },
    interaction: {
      mode: 'index',
      intersect: false,
    },
  } as const;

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

      <div className="h-[300px] w-full bg-slate-950/30 rounded-2xl border border-white/5 p-4 relative min-w-0 overflow-hidden">
        <Line data={chartData} options={options} />
      </div>
    </div>
  );
};

export default MonteCarloCard;
