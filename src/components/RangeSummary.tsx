import React from 'react';
import { Target } from 'lucide-react';
import MetricCard from './MetricCard';

interface RangeSummaryProps {
  pessimistic: number;
  likely: number;
  optimistic: number;
  onAnalyze?: () => void;
}

const abbreviate = (num: number) => {
  if (num >= 1_000_000)
    return `$${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000)
    return `$${Math.round(num / 1000)}K`;
  return `$${Math.round(num)}`;
};

const RangeSummary: React.FC<RangeSummaryProps> = ({ pessimistic, likely, optimistic, onAnalyze }) => {
  const subtitle = `Range: ${abbreviate(pessimistic)} - ${abbreviate(optimistic)}`;
  return (
    <MetricCard
      icon={Target}
      title="Likely Projection"
      value={abbreviate(likely)}
      subtitle={subtitle}
      gradient="from-blue-500 to-purple-600"
    >
      {onAnalyze && (
        <button
          onClick={onAnalyze}
          className="mt-2 text-xs text-blue-400 hover:underline"
        >
          View Risk Analysis
        </button>
      )}
    </MetricCard>
  );
};

export default RangeSummary;
