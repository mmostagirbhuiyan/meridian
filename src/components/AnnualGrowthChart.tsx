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
  const textColor = theme === 'light' ? '#1f2937' : '#94a3b8';
  const gridColor = theme === 'light' ? 'rgba(71,85,105,0.2)' : 'rgba(148,163,184,0.1)';
  return (
    <div className="h-[300px]">
      <Bar
        data={{ labels, datasets }}
        options={{
          responsive: true,
          plugins: {
            legend: {
              labels: {
                color: textColor,
                font: { family: "'Inter', sans-serif", size: 12 }
              }
            },
            tooltip: {
              callbacks: {
                label: (ctx) => {
                  const val = ctx.parsed.y;
                  return `${ctx.dataset.label}: $${val.toLocaleString()}`;
                }
              }
            }
          },
          scales: {
            x: {
              stacked: false,
              ticks: { color: textColor },
              grid: { color: gridColor }
            },
            y: {
              ticks: {
                color: textColor,
                callback: (v: any) => '$' + v.toLocaleString()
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
