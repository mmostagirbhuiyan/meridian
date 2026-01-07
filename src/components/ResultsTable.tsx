import React, { useState } from 'react';
import { ArrowUpDown, TrendingUp, DollarSign, Percent } from 'lucide-react';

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
  const headers: { id: OrderBy; label: string; icon?: React.ReactNode }[] = isREIT ? [
    { id: 'year', label: 'Year' },
    { id: 'propertyCount', label: 'Properties' },
    { id: 'action', label: 'Action' },
    { id: 'totalValue', label: 'Total Value', icon: <DollarSign className="w-4 h-4" /> },
    { id: 'totalDebt', label: 'Total Debt', icon: <DollarSign className="w-4 h-4" /> },
    { id: 'netEquity', label: 'Net Equity', icon: <DollarSign className="w-4 h-4" /> },
    { id: 'annualCashFlow', label: 'Annual Cash Flow', icon: <DollarSign className="w-4 h-4" /> },
    { id: 'cashBalance', label: 'Cash Balance', icon: <DollarSign className="w-4 h-4" /> },
    { id: 'totalDebtService', label: 'Debt Service', icon: <DollarSign className="w-4 h-4" /> },
    { id: 'roi', label: 'Total ROI', icon: <Percent className="w-4 h-4" /> }
  ] : [
    { id: 'year', label: 'Year' },
    { id: 'netEquity', label: 'Balance', icon: <DollarSign className="w-4 h-4" /> },
    { id: 'annualCashFlow', label: 'Contribution', icon: <DollarSign className="w-4 h-4" /> },
    { id: 'roi', label: 'Total ROI', icon: <Percent className="w-4 h-4" /> }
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
    <div className="bg-slate-900/50 backdrop-blur-sm border border-white/5 rounded-3xl overflow-hidden shadow-xl relative transition-all duration-500">
      <div className="p-4 md:p-6 border-b border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-500/10 rounded-xl flex items-center justify-center border border-indigo-500/20 shrink-0">
            <TrendingUp className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white">Annual Projections</h3>
            <p className="text-sm text-slate-500">Year-by-year financial breakdown</p>
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-1.5 warning-badge">
            <span className="w-2 h-2 rounded-full bg-emerald-500/50"></span>
            <span>Acquisition</span>
          </div>
          <div className="flex items-center gap-1.5 warning-badge">
            <span className="w-2 h-2 rounded-full bg-amber-500/50"></span>
            <span>Refinance</span>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto relative scrollbar-hide">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-950/30 border-b border-white/5">
              {headers.map((header) => (
                <th
                  key={header.id}
                  className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider bg-slate-950/30 cursor-pointer hover:text-slate-300 transition-colors bg-clip-padding whitespace-nowrap"
                  onClick={() => handleRequestSort(header.id)}
                >
                  <div className="flex items-center gap-2">
                    {header.icon}
                    <span>{header.label}</span>
                    <div className="w-4">
                      {orderBy === header.id && (
                        <ArrowUpDown className={`w-3 h-3 text-indigo-500 transition-transform ${order === 'desc' ? 'rotate-180' : ''}`} />
                      )}
                    </div>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {displayResults.map((result, idx) => {
              const isAcquisition = result.action?.includes('New Property');
              const isRefi = result.action?.includes('Refi');

              return (
                <tr
                  key={idx}
                  className={`
                    group transition-all duration-200
                    ${isAcquisition ? 'bg-emerald-500/5 hover:bg-emerald-500/10' : isRefi ? 'bg-amber-500/5 hover:bg-amber-500/10' : 'hover:bg-slate-800/30'}
                  `}
                >
                  <td className="px-6 py-4 text-sm font-medium text-slate-400 group-hover:text-white transition-colors border-l-2 border-transparent group-hover:border-indigo-500 whitespace-nowrap">{result.year}</td>
                  {isREIT && (
                    <>
                      <td className="px-6 py-4 text-sm text-slate-400 whitespace-nowrap">{result.propertyCount}</td>
                      <td className="px-6 py-4 text-sm text-slate-400 truncate max-w-[150px] whitespace-nowrap">{result.action}</td>
                      <td className="px-6 py-4 text-sm text-slate-200 font-medium tracking-tight whitespace-nowrap">{formatCurrency(result.totalValue)}</td>
                      <td className="px-6 py-4 text-sm text-slate-400 tabular-nums whitespace-nowrap">{formatCurrency(result.totalDebt)}</td>
                      <td className="px-6 py-4 text-sm text-slate-200 font-semibold tabular-nums whitespace-nowrap">{formatCurrency(result.netEquity)}</td>
                      <td className="px-6 py-4 text-sm text-emerald-400 tabular-nums font-medium whitespace-nowrap">+{formatCurrency(result.annualCashFlow)}</td>
                      <td className="px-6 py-4 text-sm text-slate-400 tabular-nums whitespace-nowrap">{formatCurrency(result.cashBalance)}</td>
                      <td className="px-6 py-4 text-sm text-slate-500 tabular-nums whitespace-nowrap">{formatCurrency(result.totalDebtService)}</td>
                    </>
                  )}
                  {!isREIT && (
                    <>
                      <td className="px-6 py-4 text-sm text-white font-medium tracking-tight tabular-nums whitespace-nowrap">{formatCurrency(result.netEquity)}</td>
                      <td className="px-6 py-4 text-sm text-emerald-400 font-medium tabular-nums whitespace-nowrap">+{formatCurrency(result.annualCashFlow)}</td>
                    </>
                  )}
                  <td className="px-6 py-4 text-sm font-bold tracking-tight whitespace-nowrap">
                    <span className={`${result.roi >= 0 ? 'text-indigo-400' : 'text-rose-400'}`}>
                      {result.roi.toFixed(1)}%
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* Gradient Overlay for collapsed state */}
        {!isExpanded && (
          <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-slate-900 via-slate-900/60 to-transparent pointer-events-none"></div>
        )}
      </div>

      {/* Footer Toggle Action */}
      <div className="p-4 border-t border-white/5 bg-slate-950/20 backdrop-blur-lg flex justify-center">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="group flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-white transition-colors py-2 px-6 rounded-full hover:bg-white/5 active:scale-95 transition-all"
        >
          <span>{isExpanded ? 'Collapse View' : 'View Full Projection'}</span>
          <ArrowUpDown className={`w-3 h-3 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} />
        </button>
      </div>
    </div>
  );

};

export default ResultsTable; 