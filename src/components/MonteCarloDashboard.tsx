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
import { X, TrendingDown, TrendingUp, ArrowUpRight } from 'lucide-react';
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
  open: boolean;
  onClose: () => void;
  data?: { labels: string[]; p10: number[]; p50: number[]; p90: number[]; finalValues: number[] };
  initialInvestment: number;
  target?: number;
}

const formatCurrency = (v: number) => `$${Math.round(v).toLocaleString()}`;

const MonteCarloDashboard: React.FC<Props> = ({ open, onClose, data, initialInvestment, target }) => {
  if (!open || !data) return null;

  const negativeReturn = (data.finalValues.filter(v => v < initialInvestment).length / data.finalValues.length) * 100;
  const exceedTarget =
    target !== undefined ? (data.finalValues.filter(v => v >= target).length / data.finalValues.length) * 100 : undefined;
  const p90Outcome = quantileSorted([...data.finalValues].sort((a, b) => a - b), 0.9);

  const chartData = {
    labels: data.labels,
    datasets: [
      {
        label: '90th Percentile',
        data: data.p90,
        borderColor: 'rgba(236,72,153,0)',
        backgroundColor: 'rgba(236,72,153,0.2)',
        fill: '-1',
        tension: 0.4,
      },
      {
        label: '10th Percentile',
        data: data.p10,
        borderColor: 'rgba(236,72,153,0)',
        backgroundColor: 'rgba(236,72,153,0.2)',
        fill: true,
        tension: 0.4,
      },
      {
        label: 'Median',
        data: data.p50,
        borderColor: 'rgba(236,72,153,1)',
        backgroundColor: 'rgba(236,72,153,0.1)',
        fill: false,
        tension: 0.4,
        borderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
        pointBackgroundColor: 'rgba(236,72,153,1)',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: { color: '#94a3b8' },
      },
      tooltip: {
        backgroundColor: 'rgba(15,23,42,0.9)',
        titleColor: '#fff',
        bodyColor: '#e2e8f0',
        callbacks: {
          afterBody: (ctx: any) => {
            const idx = ctx[0].dataIndex;
            const low = data.p10[idx];
            const high = data.p90[idx];
            return `There is an 80% chance the value will be between ${formatCurrency(low)} and ${formatCurrency(high)}`;
          },
        },
      },
    },
    scales: {
      x: {
        ticks: { color: '#94a3b8' },
        grid: { color: 'rgba(148,163,184,0.1)' },
      },
      y: {
        ticks: {
          color: '#94a3b8',
          callback: (value: any) => '$' + (value / 1000).toLocaleString() + 'K',
        },
        grid: { color: 'rgba(148,163,184,0.1)' },
      },
    },
  } as const;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
      <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-xl space-y-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-white">Monte Carlo Analysis</h3>
          <button onClick={onClose} className="text-slate-300 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>
        <p className="text-sm text-slate-300">
          A More Realistic Projection - Instead of one guess, we simulated 1,000+ potential market scenarios to show a likely range of outcomes for your plan.
        </p>
        <div className="grid sm:grid-cols-3 gap-4">
          <MetricCard
            icon={TrendingDown}
            title="Chance of Negative Return"
            value={`${negativeReturn.toFixed(0)}%`}
            subtitle="Final balance below starting amount"
            gradient="from-red-500 to-pink-600"
          />
          {exceedTarget !== undefined && (
            <MetricCard
              icon={TrendingUp}
              title="Chance of Exceeding Target"
              value={`${exceedTarget.toFixed(0)}%`}
              subtitle="Probability of reaching goal"
              gradient="from-green-500 to-emerald-600"
            />
          )}
          <MetricCard
            icon={ArrowUpRight}
            title="90th Percentile Outcome"
            value={formatCurrency(p90Outcome)}
            subtitle="Best-case scenario"
            gradient="from-purple-500 to-blue-600"
          />
        </div>
        <div className="h-[400px]">
          <Line data={chartData} options={options} />
        </div>
      </div>
    </div>
  );
};

export default MonteCarloDashboard;
