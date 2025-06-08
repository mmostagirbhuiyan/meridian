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
    { label: 'Ending Balance', value: formatCurrency(results.portfolioValue) },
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
    <div ref={ref} className="p-8 bg-white text-black w-[794px]">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-xl font-bold">Investment Analyzer</h1>
        <div className="text-right">
          <h2 className="text-lg font-semibold">Financial Projection Report</h2>
          <p>{new Date().toLocaleDateString()}</p>
        </div>
      </div>
      <hr className="my-4" />
      <div className="grid grid-cols-2 gap-4 mb-6">
        {metrics.map(m => (
          <div key={m.label} className="flex justify-between text-sm">
            <span>{m.label}</span>
            <span className="font-semibold">{m.value}</span>
          </div>
        ))}
      </div>
      <div className="mb-6">
        <AnnualGrowthChart
          labels={chartLabels}
          datasets={[{ label: 'Projected Value', data: chartValues, backgroundColor: '#3b82f6' }]}
          theme="light"
        />
      </div>
      <div className="mb-6">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr>
              <th className="border px-2 py-1 text-left">Year</th>
              <th className="border px-2 py-1 text-left">Starting Balance</th>
              <th className="border px-2 py-1 text-left">Contributions</th>
              <th className="border px-2 py-1 text-left">Interest Earned</th>
              <th className="border px-2 py-1 text-left">Ending Balance</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.year}>
                <td className="border px-2 py-1">{r.year}</td>
                <td className="border px-2 py-1">{formatCurrency(r.start)}</td>
                <td className="border px-2 py-1">{formatCurrency(r.contrib)}</td>
                <td className="border px-2 py-1">{formatCurrency(r.interest)}</td>
                <td className="border px-2 py-1">{formatCurrency(r.end)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="text-center text-[10px] mt-4">
        Projections are estimates based on user inputs and do not guarantee future results.
      </div>
    </div>
  );
});

export default PrintReport;
