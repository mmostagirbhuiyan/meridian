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
  Filler
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

interface Dataset {
  label: string;
  data: number[];
  borderColor: string;
}

interface Props {
  labels: string[];
  datasets: Dataset[];
}

// Institutional color palette for comparison
const COMPARISON_COLORS = [
  { border: '#4F8FEA', bg: 'rgba(79, 143, 234, 0.1)' },
  { border: '#34C77B', bg: 'rgba(52, 199, 123, 0.1)' },
  { border: '#F59E0B', bg: 'rgba(245, 158, 11, 0.1)' },
  { border: '#EC4899', bg: 'rgba(236, 72, 153, 0.1)' },
];

const ComparisonChart: React.FC<Props> = ({ labels, datasets }) => {
  // Style each dataset with consistent colors
  const styledDatasets = datasets.map((ds, idx) => ({
    ...ds,
    borderColor: COMPARISON_COLORS[idx % COMPARISON_COLORS.length].border,
    backgroundColor: COMPARISON_COLORS[idx % COMPARISON_COLORS.length].bg,
    borderWidth: 2,
    pointRadius: 0,
    pointHoverRadius: 5,
    pointHoverBackgroundColor: COMPARISON_COLORS[idx % COMPARISON_COLORS.length].border,
    pointHoverBorderColor: '#ffffff',
    pointHoverBorderWidth: 2,
    tension: 0.3,
    fill: true,
  }));

  return (
    <div className="h-[320px]">
      <Line
        data={{ labels, datasets: styledDatasets }}
        options={{
          responsive: true,
          maintainAspectRatio: false,
          interaction: {
            mode: 'index',
            intersect: false,
          },
          plugins: {
            legend: {
              position: 'top',
              align: 'end',
              labels: {
                color: 'rgba(255, 255, 255, 0.6)',
                font: { family: "'Inter', sans-serif", size: 11, weight: 500 },
                padding: 16,
                usePointStyle: true,
                pointStyle: 'circle',
              }
            },
            tooltip: {
              backgroundColor: 'rgba(15, 23, 42, 0.95)',
              titleColor: '#ffffff',
              bodyColor: 'rgba(255, 255, 255, 0.8)',
              borderColor: 'rgba(255, 255, 255, 0.1)',
              borderWidth: 1,
              padding: 12,
              displayColors: true,
              titleFont: { family: "'Inter', sans-serif", size: 12, weight: 600 },
              bodyFont: { family: "'JetBrains Mono', monospace", size: 12 },
              callbacks: {
                label: (ctx) => {
                  const val = ctx.parsed.y ?? 0;
                  return ` ${ctx.dataset.label}: $${val.toLocaleString()}`;
                }
              }
            }
          },
          scales: {
            x: {
              ticks: {
                color: 'rgba(255, 255, 255, 0.4)',
                font: { family: "'Inter', sans-serif", size: 10 }
              },
              grid: { color: 'rgba(255, 255, 255, 0.04)' }
            },
            y: {
              ticks: {
                color: 'rgba(255, 255, 255, 0.4)',
                font: { family: "'JetBrains Mono', monospace", size: 10 },
                callback: function(v) {
                  const val = Number(v);
                  if (val >= 1000000) return '$' + (val / 1000000).toFixed(1) + 'M';
                  if (val >= 1000) return '$' + (val / 1000).toFixed(0) + 'K';
                  return '$' + val;
                }
              },
              grid: { color: 'rgba(255, 255, 255, 0.04)' }
            }
          }
        }}
      />
    </div>
  );
};

export default ComparisonChart;
