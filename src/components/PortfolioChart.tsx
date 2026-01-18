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

  // Institutional color palette
  const colors = {
    primary: '#4F8FEA',
    primarySoft: 'rgba(79, 143, 234, 0.15)',
    success: '#34C77B',
    successSoft: 'rgba(52, 199, 123, 0.6)',
    text: '#A8B1BE',
    textMuted: '#6B7280',
    grid: 'rgba(255, 255, 255, 0.04)',
    tooltipBg: 'rgba(10, 13, 18, 0.95)',
  };

  const commonOptions = {
    responsive: true,
    maintainAspectRatio: false,
    layout: {
      padding: {
        bottom: 25,
      }
    },
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          color: colors.text,
          font: { family: "'Inter', sans-serif", size: 11, weight: 500 },
          usePointStyle: true,
          pointStyle: 'circle',
          padding: 20,
        }
      },
      tooltip: {
        backgroundColor: colors.tooltipBg,
        titleColor: '#F0F2F5',
        bodyColor: colors.text,
        borderColor: 'rgba(255, 255, 255, 0.08)',
        borderWidth: 1,
        padding: 14,
        cornerRadius: 10,
        usePointStyle: true,
        displayColors: true,
        titleFont: { family: "'Inter', sans-serif", size: 12, weight: 600 },
        bodyFont: { family: "'JetBrains Mono', monospace", size: 11 },
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: {
          color: colors.textMuted,
          maxRotation: 0,
          autoSkip: true,
          maxTicksLimit: 6,
          font: { family: "'Inter', sans-serif", size: 10 }
        },
        border: { display: false }
      },
      y: {
        grid: { color: colors.grid },
        ticks: {
          color: colors.textMuted,
          font: { family: "'JetBrains Mono', monospace", size: 10 },
          callback: (value: any) => {
            if (value >= 1000000) return '$' + (value / 1000000).toFixed(1) + 'M';
            if (value >= 1000) return '$' + (value / 1000).toFixed(0) + 'K';
            return '$' + value;
          }
        },
        border: { display: false }
      }
    }
  };

  // Line Chart Data
  const lineChartData = data.monteCarlo
    ? {
      labels: data.monteCarlo.labels,
      datasets: [
        {
          label: 'Upside (90th)',
          data: data.monteCarlo.p90,
          borderColor: 'rgba(79, 143, 234, 0)',
          backgroundColor: colors.primarySoft,
          fill: '-1',
          tension: 0.4,
          pointRadius: 0,
        },
        {
          label: 'Downside (10th)',
          data: data.monteCarlo.p10,
          borderColor: 'rgba(79, 143, 234, 0)',
          backgroundColor: colors.primarySoft,
          fill: true,
          tension: 0.4,
          pointRadius: 0,
        },
        {
          label: 'Projected Value',
          data: data.monteCarlo.p50,
          borderColor: colors.primary,
          backgroundColor: colors.primarySoft,
          fill: false,
          tension: 0.4,
          borderWidth: 2,
          pointRadius: 0,
          pointHoverRadius: 6,
          pointBackgroundColor: colors.primary,
          pointBorderColor: '#0A0D12',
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
          borderColor: colors.primary,
          backgroundColor: colors.primarySoft,
          fill: true,
          tension: 0.4,
          borderWidth: 2,
          pointRadius: 0,
          pointHoverRadius: 6,
          pointBackgroundColor: colors.primary,
          pointBorderColor: '#0A0D12',
          pointBorderWidth: 2,
        },
      ],
    };

  // Pie Chart Data
  const pieChartData = {
    labels: data.portfolioComposition.labels,
    datasets: [{
      data: data.portfolioComposition.values,
      backgroundColor: [
        colors.primary,
        'rgba(42, 49, 66, 0.8)',
      ],
      borderColor: [
        colors.primary,
        'rgba(42, 49, 66, 1)',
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
        labels: {
          color: colors.text,
          font: { family: "'Inter', sans-serif", size: 11 },
          padding: 16,
          usePointStyle: true,
        }
      }
    },
    scales: {
      x: { display: false },
      y: { display: false }
    }
  };

  // Bar Chart Data
  const isREIT = calculatorType === 'reit';
  const cashFlowLabel = isREIT ? 'Net Cash Flow' : 'Annual Contributions';

  const barChartData = {
    labels: data.annualCashFlow.labels,
    datasets: [{
      label: cashFlowLabel,
      data: data.annualCashFlow.values,
      backgroundColor: colors.successSoft,
      borderRadius: 4,
      maxBarThickness: 24,
    }]
  };

  return (
    <div className="flex flex-col gap-8 w-full">
      {/* Primary Line Chart */}
      <div className="w-full min-w-0">
        <div className="h-[350px] relative">
          <Line data={lineChartData} options={commonOptions as any} />
        </div>
      </div>

      {/* Secondary Charts Grid */}
      <div className="grid md:grid-cols-2 gap-8 pt-8 border-t border-[var(--border-subtle)]">
        <div className="space-y-4 min-w-0">
          <h4 className="text-micro text-[var(--ink-tertiary)] text-center">Asset Allocation</h4>
          <div className="h-[200px] relative">
            <Pie data={pieChartData} options={pieOptions as any} />
          </div>
        </div>
        <div className="space-y-4 min-w-0">
          <h4 className="text-micro text-[var(--ink-tertiary)] text-center">{cashFlowLabel}</h4>
          <div className="h-[200px] relative">
            <Bar data={barChartData} options={commonOptions as any} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default PortfolioChart;
