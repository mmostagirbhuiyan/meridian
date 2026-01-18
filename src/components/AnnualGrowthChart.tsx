import React from 'react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

interface Dataset {
  label: string;
  data: number[];
  backgroundColor: string;
}

interface Props {
  labels: string[];
  datasets: Dataset[];
  theme?: 'light' | 'dark';
}

const AnnualGrowthChart: React.FC<Props> = ({ labels, datasets, theme = 'dark' }) => {
  const isLight = theme === 'light';
  const textColor = isLight ? '#374151' : 'rgba(255, 255, 255, 0.5)';
  const gridColor = isLight ? 'rgba(0, 0, 0, 0.08)' : 'rgba(255, 255, 255, 0.04)';

  // Apply institutional styling to datasets
  const styledDatasets = datasets.map(ds => ({
    ...ds,
    backgroundColor: isLight ? '#4F8FEA' : 'rgba(79, 143, 234, 0.8)',
    borderRadius: 4,
    borderSkipped: false as const,
  }));

  return (
    <div className="h-[300px]">
      <Bar
        data={{ labels, datasets: styledDatasets }}
        options={{
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              display: false,
            },
            tooltip: {
              backgroundColor: isLight ? 'rgba(255, 255, 255, 0.95)' : 'rgba(15, 23, 42, 0.95)',
              titleColor: isLight ? '#111827' : '#ffffff',
              bodyColor: isLight ? '#374151' : 'rgba(255, 255, 255, 0.8)',
              borderColor: isLight ? 'rgba(0, 0, 0, 0.1)' : 'rgba(255, 255, 255, 0.1)',
              borderWidth: 1,
              padding: 12,
              titleFont: { family: "'Inter', sans-serif", size: 12, weight: 600 },
              bodyFont: { family: "'JetBrains Mono', monospace", size: 12 },
              callbacks: {
                label: (ctx) => {
                  const val = ctx.parsed.y;
                  return ` $${val.toLocaleString()}`;
                }
              }
            }
          },
          scales: {
            x: {
              stacked: false,
              ticks: {
                color: textColor,
                font: { family: "'Inter', sans-serif", size: 10 }
              },
              grid: { display: false }
            },
            y: {
              ticks: {
                color: textColor,
                font: { family: "'JetBrains Mono', monospace", size: 10 },
                callback: function(v) {
                  const val = Number(v);
                  if (val >= 1000000) return '$' + (val / 1000000).toFixed(1) + 'M';
                  if (val >= 1000) return '$' + (val / 1000).toFixed(0) + 'K';
                  return '$' + val;
                }
              },
              grid: { color: gridColor }
            }
          }
        }}
      />
    </div>
  );
};

export default AnnualGrowthChart;
