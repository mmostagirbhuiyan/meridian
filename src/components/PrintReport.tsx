import React from 'react';
import AnnualGrowthChart from './AnnualGrowthChart';
import { YearlyResult } from './ResultsTable';

interface Props {
  results: any;
  tableData: YearlyResult[];
}

const formatCurrency = (val: number) => `$${Math.round(val).toLocaleString()}`;

const PrintReport = React.forwardRef<HTMLDivElement, Props>(
  ({ results, tableData }, ref) => {
  const chartLabels = results.portfolioMetrics?.equityGrowth.labels || [];
  const chartValues = results.portfolioMetrics?.equityGrowth.values || [];

  const initialInvestment = results.initialInvestment ?? 0;

  const metrics = [
    { label: 'Ending Balance', value: formatCurrency(results.portfolioValue), highlight: true },
    { label: 'Total Contributions', value: formatCurrency(results.cashExtracted) },
    { label: 'Total ROI', value: `${results.roi.toFixed(0)}%` },
    { label: 'Annualized Return', value: `${results.annualizedReturn.toFixed(1)}%` },
    { label: 'Equity Multiple', value: results.equityMultiple ? results.equityMultiple.toFixed(2) + 'x' : 'N/A' },
  ];
  if (results.goalProbability !== undefined) {
    metrics.push({
      label: 'Goal Probability',
      value: `${results.goalProbability.toFixed(1)}%`,
    });
  }

  const rows = tableData.map((row, idx) => {
    const start = idx === 0 ? initialInvestment : tableData[idx - 1].netEquity;
    const contrib = row.annualCashFlow;
    const interest = row.netEquity - start - contrib;
    return {
      year: row.year,
      start,
      contrib,
      interest,
      end: row.netEquity,
    };
  });

  return (
    <div ref={ref} className="bg-white text-gray-900 w-[794px]" style={{ fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif" }}>
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-8 py-6">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Financial Projection Report</h1>
            <p className="text-blue-100 text-sm mt-1">Investment Growth Analysis</p>
          </div>
          <div className="text-right">
            <div className="text-blue-100 text-xs uppercase tracking-wider">Generated</div>
            <div className="text-sm font-medium">{new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="px-8 py-6">
        {/* Key Metrics */}
        <div className="mb-8">
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">Summary Metrics</h2>
          <div className="grid grid-cols-3 gap-4">
            {metrics.map((m, idx) => (
              <div
                key={m.label}
                className={`p-4 rounded-lg ${idx === 0 ? 'bg-blue-50 border border-blue-100' : 'bg-gray-50'}`}
              >
                <div className="text-xs text-gray-500 mb-1">{m.label}</div>
                <div className={`text-lg font-semibold ${idx === 0 ? 'text-blue-700' : 'text-gray-900'}`} style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                  {m.value}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Chart */}
        <div className="mb-8">
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">Growth Projection</h2>
          <div className="bg-gray-50 rounded-lg p-4">
            <AnnualGrowthChart
              labels={chartLabels}
              datasets={[{ label: 'Projected Value', data: chartValues, backgroundColor: '#2563eb' }]}
              theme="light"
            />
          </div>
        </div>

        {/* Table */}
        <div>
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">Year-by-Year Breakdown</h2>
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-gray-100">
                <th className="px-3 py-2 text-left font-semibold text-gray-700 rounded-l-lg">Year</th>
                <th className="px-3 py-2 text-right font-semibold text-gray-700">Starting Balance</th>
                <th className="px-3 py-2 text-right font-semibold text-gray-700">Contributions</th>
                <th className="px-3 py-2 text-right font-semibold text-gray-700">Interest Earned</th>
                <th className="px-3 py-2 text-right font-semibold text-gray-700 rounded-r-lg">Ending Balance</th>
              </tr>
            </thead>
            <tbody style={{ fontFamily: "'JetBrains Mono', monospace" }}>
              {rows.map((r, idx) => (
                <tr key={r.year} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                  <td className="px-3 py-2 text-gray-600">{r.year}</td>
                  <td className="px-3 py-2 text-right text-gray-700">{formatCurrency(r.start)}</td>
                  <td className="px-3 py-2 text-right text-gray-700">{formatCurrency(r.contrib)}</td>
                  <td className="px-3 py-2 text-right text-green-600">{formatCurrency(r.interest)}</td>
                  <td className="px-3 py-2 text-right text-gray-900 font-medium">{formatCurrency(r.end)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Footer */}
      <div className="px-8 py-4 border-t border-gray-200">
        <p className="text-[10px] text-gray-400 text-center">
          This report is for informational purposes only. Projections are estimates based on user inputs and historical averages.
          Actual results may vary. Past performance does not guarantee future results.
        </p>
      </div>
    </div>
  );
});

export default PrintReport;
