import React, { useState } from 'react';
import { ArrowUpDown, TrendingUp, ChevronDown, ChevronUp } from 'lucide-react';

export interface YearlyResult {
  year: number;
  propertyCount: number;
  action: string;
  totalValue: number;
  totalDebt: number;
  netEquity: number;
  annualCashFlow: number;
  cashBalance: number;
  totalDebtService: number;
  roi: number;
}

export interface ResultsTableProps {
  results: YearlyResult[];
  calculatorType: 'reit' | 'roth' | 'k401' | 'brokerage' | 'hsa';
}

type Order = 'asc' | 'desc';
type OrderBy = keyof YearlyResult;

const ResultsTable: React.FC<ResultsTableProps> = ({ results, calculatorType }) => {
  const [order, setOrder] = useState<Order>('asc');
  const [orderBy, setOrderBy] = useState<OrderBy>('year');
  const [isExpanded, setIsExpanded] = useState(false);
  const PREVIEW_ROWS = 6;

  const handleRequestSort = (property: OrderBy) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const sortedResults = React.useMemo(() => {
    const comparator = (a: YearlyResult, b: YearlyResult) => {
      if (order === 'desc') {
        return a[orderBy] < b[orderBy] ? -1 : a[orderBy] > b[orderBy] ? 1 : 0;
      } else {
        return a[orderBy] > b[orderBy] ? -1 : a[orderBy] < b[orderBy] ? 1 : 0;
      }
    };
    return [...results].sort(comparator);
  }, [results, order, orderBy]);

  const displayResults = isExpanded ? sortedResults : sortedResults.slice(0, PREVIEW_ROWS);

  const isREIT = calculatorType === 'reit';
  const headers: { id: OrderBy; label: string }[] = isREIT ? [
    { id: 'year', label: 'Year' },
    { id: 'propertyCount', label: 'Properties' },
    { id: 'action', label: 'Action' },
    { id: 'totalValue', label: 'Total Value' },
    { id: 'totalDebt', label: 'Total Debt' },
    { id: 'netEquity', label: 'Net Equity' },
    { id: 'annualCashFlow', label: 'Cash Flow' },
    { id: 'cashBalance', label: 'Cash Balance' },
    { id: 'totalDebtService', label: 'Debt Service' },
    { id: 'roi', label: 'ROI' }
  ] : [
    { id: 'year', label: 'Year' },
    { id: 'netEquity', label: 'Balance' },
    { id: 'annualCashFlow', label: 'Contribution' },
    { id: 'roi', label: 'ROI' }
  ];

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  return (
    <div className="glass-panel rounded-[var(--radius-lg)] sm:rounded-[var(--radius-xl)] overflow-hidden relative transition-all duration-500">
      {/* Header */}
      <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[var(--accent-primary)]/10 border border-[var(--accent-primary)]/20 flex items-center justify-center shrink-0">
            <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-[var(--accent-primary)]" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm sm:text-section text-[var(--ink-primary)]">Annual Projections</h3>
            <p className="text-xs sm:text-caption text-[var(--ink-tertiary)]">Year-by-year financial breakdown</p>
          </div>
        </div>

        {/* Legend - only for REIT */}
        {isREIT && (
          <div className="flex items-center gap-3 sm:gap-4 text-[10px] sm:text-caption text-[var(--ink-faint)]">
            <div className="flex items-center gap-1 sm:gap-1.5">
              <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-[var(--success)]/50"></span>
              <span>Acquisition</span>
            </div>
            <div className="flex items-center gap-1 sm:gap-1.5">
              <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-[var(--warning)]/50"></span>
              <span>Refinance</span>
            </div>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="overflow-x-auto relative scrollbar-hide -webkit-overflow-scrolling-touch">
        <table className="w-full text-left border-collapse min-w-[480px] sm:min-w-0">
          <thead>
            <tr className="bg-[var(--bg-soft)]">
              {headers.map((header) => (
                <th
                  key={header.id}
                  className="px-3 sm:px-5 py-2.5 sm:py-3.5 text-[9px] sm:text-micro text-[var(--ink-faint)] cursor-pointer hover:text-[var(--ink-secondary)] transition-colors whitespace-nowrap"
                  onClick={() => handleRequestSort(header.id)}
                >
                  <div className="flex items-center gap-1 sm:gap-1.5">
                    <span>{header.label}</span>
                    {orderBy === header.id && (
                      <ArrowUpDown className={`w-2.5 h-2.5 sm:w-3 sm:h-3 text-[var(--accent-primary)] transition-transform ${order === 'desc' ? 'rotate-180' : ''}`} />
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {displayResults.map((result) => {
              const isAcquisition = result.action?.includes('New Property');
              const isRefi = result.action?.includes('Refi');

              return (
                <tr
                  key={result.year}
                  className={`
                    group transition-all duration-200
                    ${isAcquisition
                      ? 'bg-[var(--success)]/[0.03] hover:bg-[var(--success)]/[0.06]'
                      : isRefi
                        ? 'bg-[var(--warning)]/[0.03] hover:bg-[var(--warning)]/[0.06]'
                        : 'hover:bg-[var(--bg-elevated)]/50'}
                  `}
                >
                  <td className="px-3 sm:px-5 py-2.5 sm:py-3.5 text-[11px] sm:text-caption font-medium text-[var(--ink-secondary)] group-hover:text-[var(--ink-primary)] transition-colors border-l-2 border-transparent group-hover:border-[var(--accent-primary)] whitespace-nowrap font-tabular">
                    {result.year}
                  </td>
                  {isREIT && (
                    <>
                      <td className="px-3 sm:px-5 py-2.5 sm:py-3.5 text-[11px] sm:text-caption text-[var(--ink-secondary)] whitespace-nowrap font-tabular">{result.propertyCount}</td>
                      <td className="px-3 sm:px-5 py-2.5 sm:py-3.5 text-[11px] sm:text-caption text-[var(--ink-secondary)] truncate max-w-[100px] sm:max-w-[140px] whitespace-nowrap">{result.action}</td>
                      <td className="px-3 sm:px-5 py-2.5 sm:py-3.5 text-[11px] sm:text-caption text-[var(--ink-primary)] font-medium whitespace-nowrap font-tabular">{formatCurrency(result.totalValue)}</td>
                      <td className="px-3 sm:px-5 py-2.5 sm:py-3.5 text-[11px] sm:text-caption text-[var(--ink-secondary)] whitespace-nowrap font-tabular">{formatCurrency(result.totalDebt)}</td>
                      <td className="px-3 sm:px-5 py-2.5 sm:py-3.5 text-[11px] sm:text-caption text-[var(--ink-primary)] font-semibold whitespace-nowrap font-tabular">{formatCurrency(result.netEquity)}</td>
                      <td className="px-3 sm:px-5 py-2.5 sm:py-3.5 text-[11px] sm:text-caption text-[var(--success)] font-medium whitespace-nowrap font-tabular">+{formatCurrency(result.annualCashFlow)}</td>
                      <td className="px-3 sm:px-5 py-2.5 sm:py-3.5 text-[11px] sm:text-caption text-[var(--ink-secondary)] whitespace-nowrap font-tabular">{formatCurrency(result.cashBalance)}</td>
                      <td className="px-3 sm:px-5 py-2.5 sm:py-3.5 text-[11px] sm:text-caption text-[var(--ink-faint)] whitespace-nowrap font-tabular">{formatCurrency(result.totalDebtService)}</td>
                    </>
                  )}
                  {!isREIT && (
                    <>
                      <td className="px-3 sm:px-5 py-2.5 sm:py-3.5 text-[11px] sm:text-caption text-[var(--ink-primary)] font-medium whitespace-nowrap font-tabular">{formatCurrency(result.netEquity)}</td>
                      <td className="px-3 sm:px-5 py-2.5 sm:py-3.5 text-[11px] sm:text-caption text-[var(--success)] font-medium whitespace-nowrap font-tabular">+{formatCurrency(result.annualCashFlow)}</td>
                    </>
                  )}
                  <td className="px-3 sm:px-5 py-2.5 sm:py-3.5 text-[11px] sm:text-caption font-semibold whitespace-nowrap font-tabular">
                    <span className={result.roi >= 0 ? 'text-[var(--accent-primary)]' : 'text-[var(--danger)]'}>
                      {result.roi.toFixed(1)}%
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* Gradient Overlay for collapsed state */}
        {!isExpanded && results.length > PREVIEW_ROWS && (
          <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-[var(--bg-card)] via-[var(--bg-card)]/80 to-transparent pointer-events-none"></div>
        )}
      </div>

      {/* Footer Toggle */}
      {results.length > PREVIEW_ROWS && (
        <div className="px-4 sm:px-6 py-3 sm:py-4 border-t border-[var(--border-subtle)] bg-[var(--bg-soft)]/50 flex justify-center">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="btn-ghost h-8 sm:h-9 px-3 sm:px-4 text-xs sm:text-caption"
          >
            <span>{isExpanded ? 'Collapse' : 'View All'}</span>
            {isExpanded ? <ChevronUp className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : <ChevronDown className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
          </button>
        </div>
      )}
    </div>
  );
};

export default ResultsTable;
