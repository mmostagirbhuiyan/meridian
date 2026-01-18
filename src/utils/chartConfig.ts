import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';

// Register all chart components once
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

// Fix for Retina/HiDPI displays - ensure crisp rendering
// Set devicePixelRatio to at least 2 for crisp text on all displays
const dpr = typeof window !== 'undefined' ? Math.max(window.devicePixelRatio || 1, 2) : 2;
ChartJS.defaults.devicePixelRatio = dpr;

// Set global font defaults for better rendering
ChartJS.defaults.font.family = "'Inter', system-ui, -apple-system, sans-serif";
ChartJS.defaults.font.weight = '500';

// Disable animations for crisper appearance (optional, can remove if animations preferred)
// ChartJS.defaults.animation = false;

// Export for explicit import to ensure this file runs
export const chartConfigured = true;
export { ChartJS };
