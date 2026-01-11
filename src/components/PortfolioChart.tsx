import React, { useEffect, useState } from 'react';
import { Line, Pie, Bar } from 'react-chartjs-2';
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
  ArcElement,
  BarElement,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  ArcElement,
  BarElement
);

export interface PortfolioChartProps {
  data: {
    portfolioComposition: { labels: string[]; values: number[] };
    annualCashFlow: { labels: string[]; values: number[] };
    equityGrowth: { labels: string[]; values: number[] };
    monteCarlo?: { labels: string[]; p10: number[]; p50: number[]; p90: number[] };
  };
  calculatorType: 'reit' | 'roth' | 'k401' | 'brokerage' | 'hsa';
}

const PortfolioChart: React.FC<PortfolioChartProps> = ({ data, calculatorType }) => {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 640px)');
    const handleChange = (event: MediaQueryListEvent) => setIsMobile(event.matches);
    setIsMobile(mediaQuery.matches);
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const commonOptions = {
    responsive: true,
    maintainAspectRatio: false,
    layout: {
      padding: {
        bottom: 25, // Prevent x-axis label clipping
      }
    },
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          color: '#94a3b8',
          font: { family: "'Inter', sans-serif", size: 12 },
          usePointStyle: true,
          pointStyle: 'circle'
        }
      },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.95)',
        titleColor: '#fff',
        bodyColor: '#e2e8f0',
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
        padding: 12,
        usePointStyle: true,
        displayColors: true,
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: {
          color: '#64748b',
          maxRotation: 0,
          autoSkip: true,
          maxTicksLimit: 6,
        }
      },
      y: {
        grid: { color: 'rgba(148, 163, 184, 0.05)' },
        ticks: { color: '#64748b' },
        border: { display: false }
      }
    }
  };

  // 1. Equity Growth (Line) - Primary
  // Using sophisticated Indigo for median, and maybe Emerald for optimistic if needed
  const lineChartData = data.monteCarlo
    ? {
      labels: data.monteCarlo.labels,
      datasets: [
        {
          label: 'Upside (90th)',
          data: data.monteCarlo.p90,
          borderColor: 'rgba(99, 102, 241, 0)',
          backgroundColor: 'rgba(99, 102, 241, 0.1)',
          fill: '-1',
          tension: 0.4,
          pointRadius: 0,
        },
        {
          label: 'Downside (10th)',
          data: data.monteCarlo.p10,
          borderColor: 'rgba(99, 102, 241, 0)',
          backgroundColor: 'rgba(99, 102, 241, 0.1)', // Same color to create a "range" band
          fill: true,
          tension: 0.4,
          pointRadius: 0,
        },
        {
          label: 'Projected Value',
          data: data.monteCarlo.p50,
          borderColor: '#6366f1', // Indigo 500
          backgroundColor: 'rgba(99, 102, 241, 0.1)',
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
    }
    : {
      labels: data.equityGrowth.labels,
      datasets: [
        {
          label: 'Total Equity',
          data: data.equityGrowth.values,
          borderColor: '#6366f1',
          backgroundColor: 'rgba(99, 102, 241, 0.1)',
          fill: true,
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

  // 2. Portfolio Composition (Pie)
  // Indigo (Equity) vs Slate (Debt/Etc)
  const pieChartData = {
    labels: data.portfolioComposition.labels,
    datasets: [{
      data: data.portfolioComposition.values,
      backgroundColor: [
        'rgba(99, 102, 241, 0.8)',  // Indigo
        'rgba(51, 65, 85, 0.5)',    // Slate 700 (Debt/Other)
      ],
      borderColor: [
        'rgba(99, 102, 241, 1)',
        'rgba(51, 65, 85, 1)',
      ],
      borderWidth: 1,
    }]
  };

  const pieOptions = {
    ...commonOptions,
    plugins: {
      ...commonOptions.plugins,
      legend: {
        position: (isMobile ? 'bottom' : 'right') as const,
        labels: { color: '#94a3b8', boxWidth: 12, padding: 12 },
      }
    },
    scales: {
      x: { display: false },
      y: { display: false }
    }
  };

  // 3. annual Cash Flow (Bar)
  const isREIT = calculatorType === 'reit';
  const cashFlowLabel = isREIT ? 'Net Cash Flow' : 'Annual Contributions';

  const barChartData = {
    labels: data.annualCashFlow.labels,
    datasets: [{
      label: cashFlowLabel,
      data: data.annualCashFlow.values,
      backgroundColor: 'rgba(16, 185, 129, 0.6)', // Emerald for cash/contributions
      borderRadius: 2,
      maxBarThickness: 30,
    }]
  };

  return (
    <div className="flex flex-col gap-8 w-full">
      {/* Primary Line Chart */}
      <div className="w-full min-w-0">
        <div className="h-[350px] relative">
          <Line data={lineChartData} options={commonOptions} />
        </div>
      </div>

      {/* Secondary Charts Grid */}
      <div className="grid md:grid-cols-2 gap-8 pt-8 border-t border-white/5">
        <div className="space-y-4 min-w-0">
          <h4 className="text-sm font-medium text-slate-400 uppercase tracking-wider text-center">Asset Allocation</h4>
          <div className="h-[200px] relative">
            <Pie data={pieChartData} options={pieOptions} />
          </div>
        </div>
        <div className="space-y-4 min-w-0">
          <h4 className="text-sm font-medium text-slate-400 uppercase tracking-wider text-center">{cashFlowLabel}</h4>
          <div className="h-[200px] relative">
            <Bar data={barChartData} options={commonOptions} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default PortfolioChart;
