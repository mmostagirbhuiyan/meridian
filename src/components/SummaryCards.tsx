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
    initialInvestment?: number;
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

  // Calculate derived metrics for secondary display
  const totalGains = results.portfolioValue - results.cashExtracted;
  const monthlyContrib = results.cashExtracted / (results.years * 12);
  const avgYearlyGrowth = totalGains / results.years;
  const gainRatio = results.cashExtracted > 0 ? (totalGains / results.cashExtracted) * 100 : 0;
  const benchmark7pct = results.cashExtracted * Math.pow(1.07, results.years);
  const beatsBenchmark = results.portfolioValue > benchmark7pct;

  const cardData = isREIT
    ? [
      {
        title: 'Total Properties',
        value: results.propertyCount,
        format: (val: number) => val.toString(),
        icon: Building2,
        subtitle: 'Active portfolio properties',
        secondaryLabel: 'Avg Value',
        secondaryValue: formatCurrency(results.portfolioValue / Math.max(1, results.propertyCount)),
        progress: Math.min(100, results.propertyCount * 10),
        highlight: false,
      },
      {
        title: 'Portfolio Value',
        value: results.portfolioValue,
        format: formatCurrency,
        icon: DollarSign,
        subtitle: 'Total property value',
        secondaryLabel: 'Per Year',
        secondaryValue: formatCurrency(results.portfolioValue / results.years),
        progress: 100,
        highlight: true, // Primary metric
      },
      {
        title: 'Net Equity',
        value: results.netEquity,
        format: formatCurrency,
        icon: TrendingUp,
        subtitle: 'Total equity position',
        secondaryLabel: 'LTV Ratio',
        secondaryValue: `${(((results.portfolioValue - results.netEquity) / results.portfolioValue) * 100).toFixed(0)}%`,
        progress: (results.netEquity / results.portfolioValue) * 100,
        highlight: false,
      },
      {
        title: 'Total ROI',
        value: results.roi,
        format: (val: number) => `${val.toFixed(0)}%`,
        icon: Percent,
        subtitle: 'Return on investment',
        secondaryLabel: 'vs S&P 500',
        secondaryValue: results.roi > 100 ? '+Strong' : 'Moderate',
        progress: Math.min(100, results.roi / 3),
        highlight: results.roi > 100, // Highlight if exceptional
      },
      {
        title: 'Cash Extracted',
        value: results.cashExtracted,
        format: formatCurrency,
        icon: Wallet,
        subtitle: 'Total cash pulled out',
        secondaryLabel: 'Per Year',
        secondaryValue: formatCurrency(results.cashExtracted / results.years),
        progress: 100,
        highlight: false,
      },
      {
        title: 'Annualized Return',
        value: results.annualizedReturn,
        format: (val: number) => `${val.toFixed(1)}%`,
        icon: ArrowUpRight,
        subtitle: 'Average yearly return rate',
        secondaryLabel: 'Monthly',
        secondaryValue: `${(results.annualizedReturn / 12).toFixed(2)}%`,
        progress: Math.min(100, results.annualizedReturn * 5),
        highlight: results.annualizedReturn > 7, // Highlight if above benchmark
      },
      {
        title: 'Equity Multiple',
        value: results.equityMultiple,
        format: (val: number) => (typeof val === 'number' && !isNaN(val) ? `${val.toFixed(2)}x` : 'N/A'),
        icon: Activity,
        subtitle: 'Equity growth multiple',
        secondaryLabel: 'Target 2x',
        secondaryValue: results.equityMultiple >= 2 ? 'Achieved' : `${((results.equityMultiple / 2) * 100).toFixed(0)}%`,
        progress: Math.min(100, (results.equityMultiple / 2) * 100),
        highlight: results.equityMultiple >= 2, // Highlight if achieved target
      },
    ]
    : [
      {
        title: 'Account Balance',
        value: results.portfolioValue,
        format: formatCurrency,
        icon: DollarSign,
        subtitle: 'Likely portfolio value',
        secondaryLabel: 'Total Gains',
        secondaryValue: formatCurrency(totalGains),
        progress: 100,
        highlight: true, // Primary metric gets highlighted
      },
      {
        title: 'Total Contributions',
        value: results.cashExtracted,
        format: formatCurrency,
        icon: Wallet,
        subtitle: 'Total capital invested',
        secondaryLabel: 'Monthly',
        secondaryValue: formatCurrency(monthlyContrib),
        progress: 100,
      },
      {
        title: 'Total ROI',
        value: results.roi,
        format: (val: number) => `${val.toFixed(0)}%`,
        icon: Percent,
        subtitle: 'Return on investment',
        secondaryLabel: 'Gain Ratio',
        secondaryValue: `${gainRatio.toFixed(0)}%`,
        progress: Math.min(100, results.roi / 3),
        highlight: results.roi > 100, // Only highlight if exceptional
      },
      {
        title: 'Annualized Return',
        value: results.annualizedReturn,
        format: (val: number) => `${val.toFixed(1)}%`,
        icon: ArrowUpRight,
        subtitle: 'Average yearly return rate',
        secondaryLabel: 'vs 7% Bench',
        secondaryValue: beatsBenchmark ? 'Beating' : 'Below',
        progress: Math.min(100, (results.annualizedReturn / 7) * 100),
        highlight: beatsBenchmark, // Only highlight if beating benchmark
      },
      {
        title: 'Equity Multiple',
        value: results.equityMultiple,
        format: (val: number) => (typeof val === 'number' && !isNaN(val) ? `${val.toFixed(2)}x` : 'N/A'),
        icon: Activity,
        subtitle: 'Initial investment growth',
        secondaryLabel: `${results.years}yr Growth`,
        secondaryValue: formatCurrency(avgYearlyGrowth) + '/yr',
        progress: Math.min(100, (results.equityMultiple / 3) * 100),
        highlight: results.equityMultiple >= 2, // Highlight if doubled investment
      },
    ];

  // Simple 6-column grid - all cards same width, one row on desktop
  // For Monte Carlo: show 6 cards (skip some metrics to fit)
  // For REIT: show 6 cards (skip Equity Multiple to fit)

  const displayCards = showMonteCarloRange
    ? cardData.slice(0, 4) // Only 4 metric cards when showing range + goal
    : isREIT
      ? cardData.slice(0, 6) // 6 cards for REIT
      : cardData; // All 5 for non-monte carlo

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
      {showMonteCarloRange && (
        <RangeSummary
          pessimistic={results.rangeLow!}
          likely={results.portfolioValue}
          optimistic={results.rangeHigh!}
          onAnalyze={onAnalyzeMonteCarlo}
        />
      )}
      {displayCards.map((card, index) => (
        <MetricCard
          key={index}
          icon={card.icon}
          title={card.title}
          value={card.format(card.value)}
          subtitle={card.subtitle}
          secondaryLabel={card.secondaryLabel}
          secondaryValue={card.secondaryValue}
          progress={card.progress}
          highlight={card.highlight}
        />
      ))}
      {showMonteCarloRange && results.goalProbability !== undefined && (
        <GoalProbabilityCard probability={results.goalProbability} />
      )}
    </div>
  );
};

export default SummaryCards;
