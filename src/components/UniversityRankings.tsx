import React, { useState, useMemo } from 'react';
import { GraduationCap, Search, ArrowUpDown, Globe, Flag, DollarSign, ChevronDown } from 'lucide-react';
import { universities, countries, University } from '../data/universityRankings';

type SortKey = 'globalRank' | 'countryRank' | 'estimatedAnnualCost' | 'name';
type SortDir = 'asc' | 'desc';

interface UniversityRankingsProps {
  targetAmount?: number;
}

const UniversityRankings: React.FC<UniversityRankingsProps> = ({ targetAmount }) => {
  const [search, setSearch] = useState('');
  const [countryFilter, setCountryFilter] = useState<string>('All');
  const [sortKey, setSortKey] = useState<SortKey>('globalRank');
  const [sortDir, setSortDir] = useState<SortDir>('asc');

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir(d => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const filtered = useMemo(() => {
    let list = [...universities];

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        u => u.name.toLowerCase().includes(q) || u.country.toLowerCase().includes(q)
      );
    }

    if (countryFilter !== 'All') {
      list = list.filter(u => u.country === countryFilter);
    }

    list.sort((a, b) => {
      const aVal = a[sortKey];
      const bVal = b[sortKey];
      if (typeof aVal === 'string' && typeof bVal === 'string') {
        return sortDir === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
      }
      return sortDir === 'asc'
        ? (aVal as number) - (bVal as number)
        : (bVal as number) - (aVal as number);
    });

    return list;
  }, [search, countryFilter, sortKey, sortDir]);

  const formatCost = (cost: number) => {
    if (cost >= 1000) return `$${(cost / 1000).toFixed(1)}K`;
    return `$${cost}`;
  };

  const fourYearCost = (cost: number) => cost * 4;

  const SortHeader: React.FC<{ label: string; field: SortKey; className?: string }> = ({ label, field, className = '' }) => (
    <button
      onClick={() => handleSort(field)}
      className={`flex items-center gap-1 text-micro text-[var(--ink-tertiary)] hover:text-[var(--ink-secondary)] transition-colors ${className}`}
    >
      {label}
      <ArrowUpDown className={`w-3 h-3 ${sortKey === field ? 'text-[var(--accent-primary)]' : ''}`} />
    </button>
  );

  return (
    <div className="mt-6">
      {/* Section header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-9 h-9 rounded-xl bg-[var(--accent-primary)]/10 border border-[var(--accent-primary)]/20 flex items-center justify-center">
          <GraduationCap className="w-4 h-4 text-[var(--accent-primary)]" />
        </div>
        <div>
          <h4 className="text-sm font-medium text-[var(--ink-primary)]">University Rankings</h4>
          <p className="text-micro text-[var(--ink-tertiary)]">Global & country rank with estimated costs</p>
        </div>
      </div>

      {/* Filters row */}
      <div className="flex flex-col sm:flex-row gap-2 mb-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[var(--ink-faint)]" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search universities..."
            className="input-base pl-9 text-xs h-9"
          />
        </div>
        <div className="relative">
          <select
            value={countryFilter}
            onChange={e => setCountryFilter(e.target.value)}
            className="input-base text-xs h-9 pr-8 appearance-none cursor-pointer"
          >
            <option value="All">All Countries</option>
            {countries.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[var(--ink-faint)] pointer-events-none" />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-lg border border-[var(--border-subtle)]">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
              <th className="px-3 py-2.5">
                <SortHeader label="University" field="name" />
              </th>
              <th className="px-3 py-2.5 hidden sm:table-cell">
                <div className="flex items-center gap-1 text-micro text-[var(--ink-tertiary)]">
                  <Globe className="w-3 h-3" /> Country
                </div>
              </th>
              <th className="px-3 py-2.5 text-right">
                <SortHeader label="Global" field="globalRank" className="justify-end" />
              </th>
              <th className="px-3 py-2.5 text-right">
                <SortHeader label="Country" field="countryRank" className="justify-end" />
              </th>
              <th className="px-3 py-2.5 text-right hidden sm:table-cell">
                <SortHeader label="Annual Cost" field="estimatedAnnualCost" className="justify-end" />
              </th>
              {targetAmount !== undefined && (
                <th className="px-3 py-2.5 text-right hidden md:table-cell">
                  <div className="text-micro text-[var(--ink-tertiary)]">4yr vs Goal</div>
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {filtered.map((u, i) => {
              const costCoverage = targetAmount
                ? Math.min(100, (targetAmount / fourYearCost(u.estimatedAnnualCost)) * 100)
                : undefined;

              return (
                <tr
                  key={`${u.countryCode}-${u.globalRank}`}
                  className={`border-b border-[var(--border-subtle)] last:border-b-0 transition-colors hover:bg-[var(--bg-elevated)] ${
                    i % 2 === 0 ? 'bg-[var(--bg-card)]/50' : ''
                  }`}
                >
                  {/* University name */}
                  <td className="px-3 py-2.5">
                    <div className="text-xs font-medium text-[var(--ink-primary)]">{u.name}</div>
                    <div className="text-micro text-[var(--ink-faint)] sm:hidden">{u.country}</div>
                  </td>

                  {/* Country */}
                  <td className="px-3 py-2.5 hidden sm:table-cell">
                    <span className="text-xs text-[var(--ink-secondary)]">{u.country}</span>
                  </td>

                  {/* Global rank */}
                  <td className="px-3 py-2.5 text-right">
                    <span className="text-xs font-tabular font-medium text-[var(--ink-primary)]">
                      #{u.globalRank}
                    </span>
                  </td>

                  {/* Country rank */}
                  <td className="px-3 py-2.5 text-right">
                    <span className="inline-flex items-center gap-1 text-xs font-tabular font-medium px-2 py-0.5 rounded-full bg-[var(--accent-primary)]/10 text-[var(--accent-primary)] border border-[var(--accent-primary)]/20">
                      <Flag className="w-2.5 h-2.5" />
                      #{u.countryRank}
                    </span>
                  </td>

                  {/* Annual cost */}
                  <td className="px-3 py-2.5 text-right hidden sm:table-cell">
                    <span className="text-xs font-tabular text-[var(--ink-secondary)]">
                      {formatCost(u.estimatedAnnualCost)}
                    </span>
                  </td>

                  {/* Cost coverage vs goal */}
                  {targetAmount !== undefined && (
                    <td className="px-3 py-2.5 text-right hidden md:table-cell">
                      <div className="flex items-center justify-end gap-2">
                        <div className="w-16 h-1.5 bg-[var(--bg-input)] rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                              width: `${costCoverage}%`,
                              background: costCoverage! >= 100
                                ? 'var(--accent-primary)'
                                : 'var(--ink-tertiary)',
                              opacity: costCoverage! >= 100 ? 0.8 : 0.5,
                            }}
                          />
                        </div>
                        <span className={`text-micro font-tabular ${
                          costCoverage! >= 100 ? 'text-[var(--accent-primary)]' : 'text-[var(--ink-faint)]'
                        }`}>
                          {costCoverage!.toFixed(0)}%
                        </span>
                      </div>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Summary footer */}
      <div className="mt-3 flex items-center justify-between text-micro text-[var(--ink-faint)]">
        <span>{filtered.length} of {universities.length} universities</span>
        {targetAmount !== undefined && (
          <span className="flex items-center gap-1">
            <DollarSign className="w-3 h-3" />
            Goal: ${targetAmount.toLocaleString()} over 4 years
          </span>
        )}
      </div>
    </div>
  );
};

export default UniversityRankings;
