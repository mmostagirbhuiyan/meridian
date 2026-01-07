import React from 'react';
import { Building2, DollarSign, TrendingUp, Wallet, Percent, Activity, ArrowUpRight } from 'lucide-react';
import RangeSummary from './RangeSummary';
import GoalProbabilityCard from './GoalProbabilityCard';
import MetricCard from './MetricCard';

export interface SummaryCardsProps {
  results: {
    propertyCount: number;
    portfolioValue: number;
    netEquity: number;
    roi: number;
    cashExtracted: number;
    annualizedReturn: number;
    equityMultiple: number;
    years: number;
    rangeLow?: number;
    rangeHigh?: number;
    goalProbability?: number;
  };
  calculatorType: 'reit' | 'roth' | 'k401' | 'brokerage' | 'hsa';
  onAnalyzeMonteCarlo?: () => void;
}

const formatCurrency = (val: number) => {
  if (val >= 1_000_000) return `$${(val / 1_000_000).toFixed(1)}M`;
  if (val >= 1_000) return `$${Math.round(val / 1000)}K`;
  return `$${Math.round(val)}`;
};

const SummaryCards: React.FC<SummaryCardsProps> = ({ results, calculatorType, onAnalyzeMonteCarlo }) => {
  const isREIT = calculatorType === 'reit';
  const showMonteCarloRange = !isREIT && results.rangeLow !== undefined;

  const cardData = isREIT
    ? [
      {
        title: 'Total Properties',
        value: results.propertyCount,
        format: (val: number) => val.toString(),
        icon: Building2,
        subtitle: 'Active portfolio properties',
      },
      {
        title: 'Portfolio Value',
        value: results.portfolioValue,
        format: formatCurrency,
        icon: DollarSign,
        subtitle: 'Total property value',
      },
      {
        title: 'Net Equity',
        value: results.netEquity,
        format: formatCurrency,
        icon: TrendingUp,
        subtitle: 'Total equity position',
      },
      {
        title: 'Total ROI',
        value: results.roi,
        format: (val: number) => `${val.toFixed(0)}%`,
        icon: Percent,
        subtitle: 'Return on investment',
      },
      {
        title: 'Cash Extracted',
        value: results.cashExtracted,
        format: formatCurrency,
        icon: Wallet,
        subtitle: 'Total cash pulled out',
      },
      {
        title: 'Annualized Return',
        value: results.annualizedReturn,
        format: (val: number) => `${val.toFixed(1)}%`,
        icon: ArrowUpRight,
        subtitle: 'Average yearly return rate',
      },
      {
        title: 'Equity Multiple',
        value: results.equityMultiple,
        format: (val: number) => (typeof val === 'number' && !isNaN(val) ? `${val.toFixed(2)}x` : 'N/A'),
        icon: Activity,
        subtitle: 'Equity growth multiple',
      },
    ]
    : [
      {
        title: 'Account Balance',
        value: results.portfolioValue,
        format: formatCurrency,
        icon: DollarSign,
        subtitle: 'Likely portfolio value',
      },
      {
        title: 'Total Contributions',
        value: results.cashExtracted,
        format: formatCurrency,
        icon: Wallet,
        subtitle: 'Total capital invested',
      },
      {
        title: 'Total ROI',
        value: results.roi,
        format: (val: number) => `${val.toFixed(0)}%`,
        icon: Percent,
        subtitle: 'Return on investment',
      },
      {
        title: 'Annualized Return',
        value: results.annualizedReturn,
        format: (val: number) => `${val.toFixed(1)}%`,
        icon: ArrowUpRight,
        subtitle: 'Average yearly return rate',
      },
      {
        title: 'Equity Multiple',
        value: results.equityMultiple,
        format: (val: number) => (typeof val === 'number' && !isNaN(val) ? `${val.toFixed(2)}x` : 'N/A'),
        icon: Activity,
        subtitle: 'Initial investment growth',
      },
    ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {showMonteCarloRange && (
        <RangeSummary
          pessimistic={results.rangeLow!}
          likely={results.portfolioValue}
          optimistic={results.rangeHigh!}
          onAnalyze={onAnalyzeMonteCarlo}
        />
      )}
      {cardData
        .filter((_, idx) => !(showMonteCarloRange && idx === 0))
        .map((card, index) => (
          <MetricCard
            key={index}
            icon={card.icon}
            title={card.title}
            value={card.format(card.value)}
            subtitle={card.subtitle}
          />
        ))}
      {showMonteCarloRange && results.goalProbability !== undefined && (
        <GoalProbabilityCard probability={results.goalProbability} />
      )}
    </div>
  );
};

export default SummaryCards;
