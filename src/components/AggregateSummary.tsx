import React from 'react';
import { YearlyResult } from './ResultsTable';

interface Props {
  results: YearlyResult[];
}

const AggregateSummary: React.FC<Props> = ({ results }) => {
  const displayYears = [5, 10, 20, 30];
  const getResult = (year: number) => {
    const idx = Math.min(year - 1, results.length - 1);
    return results[idx];
  };
  const format = (v: number) => `$${Math.round(v).toLocaleString()}`;

  return (
    <div className="bg-slate-800/40 p-6 rounded-xl mt-6">
      <h4 className="text-lg font-semibold text-white mb-4">Combined Projection</h4>
      <table className="min-w-full text-sm text-slate-200">
        <thead>
          <tr>
            <th className="text-left pb-2">Year</th>
            <th className="text-left pb-2">Projected Value</th>
          </tr>
        </thead>
        <tbody>
          {displayYears.map(y => {
            const r = getResult(y);
            return (
              <tr key={y}>
                <td className="py-1 pr-4">Year {y}</td>
                <td className="py-1">{format(r.netEquity)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default AggregateSummary;
