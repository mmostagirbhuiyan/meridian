import React, { useState, useEffect } from 'react';
import { etfLibrary } from '../data/etfLibrary';
import HelpPopover from './HelpPopover';
import { TrendingUp, Percent } from 'lucide-react';

interface FundRowProps {
  onChange: (data: { ticker: string; expectedReturn: number; annualFee: number }) => void;
  showAnnualFee?: boolean;
  ticker?: string;
  expectedReturn?: number;
  annualFee?: number;
}

const FundRowComponent: React.FC<FundRowProps> = ({
  onChange,
  showAnnualFee = true,
  ticker: initialTicker = 'custom',
  expectedReturn: initialExpectedReturn = '',
  annualFee: initialAnnualFee = ''
}) => {
  const [ticker, setTicker] = useState(initialTicker);
  const [expectedReturn, setExpectedReturn] = useState<number | ''>(initialExpectedReturn as any);
  const [annualFee, setAnnualFee] = useState<number | ''>(initialAnnualFee as any);

  useEffect(() => {
    setTicker(initialTicker);
  }, [initialTicker]);

  useEffect(() => {
    setExpectedReturn(initialExpectedReturn as any);
  }, [initialExpectedReturn]);

  useEffect(() => {
    setAnnualFee(initialAnnualFee as any);
  }, [initialAnnualFee]);

  const handleTickerLookup = (symbol: string) => {
    const t = symbol.toUpperCase().trim();
    if (etfLibrary[t]) {
      const fundData = etfLibrary[t];
      setExpectedReturn(fundData.avgReturn);
      setAnnualFee(fundData.expenseRatio);
      onChange({ ticker: t, expectedReturn: fundData.avgReturn, annualFee: fundData.expenseRatio });
    }
  };

  const handleExpectedReturnChange = (value: string) => {
    const num = value === '' ? '' : Number(value);
    setExpectedReturn(num as any);
    onChange({ ticker, expectedReturn: num as number, annualFee: annualFee as number });
  };

  const handleAnnualFeeChange = (value: string) => {
    const num = value === '' ? '' : Number(value);
    setAnnualFee(num as any);
    onChange({ ticker, expectedReturn: expectedReturn as number, annualFee: num as number });
  };

  return (
    <div
      className={`grid grid-cols-1 gap-4 ${showAnnualFee ? 'md:grid-cols-4' : 'md:grid-cols-2'}`}
    >
      <div>
        <label className="block text-sm font-medium text-slate-300 mb-1">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-indigo-400" />
            Ticker Symbol
            <HelpPopover
              explanation="Lookup the ETF's average annual return over the last 30 years or since inception whichever is earlier and autofill below."
              presets={[]}
              onSelect={() => {}}
            />
          </div>
        </label>
        <select
          value={ticker}
          onChange={e => {
            const val = e.target.value;
            setTicker(val);
            if (val !== 'custom') {
              handleTickerLookup(val);
            } else {
              setExpectedReturn('' as any);
              setAnnualFee('' as any);
              onChange({ ticker: val, expectedReturn: 0 as any, annualFee: 0 as any });
            }
          }}
          className="w-full bg-slate-800/40 border border-slate-700/50 rounded-xl px-3 py-2 text-white"
        >
          <option value="custom">Custom</option>
          {Object.entries(etfLibrary).map(([symbol, data]) => (
            <option key={symbol} value={symbol}>{symbol} - {data.name}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-300 mb-1">
          <div className="flex items-center gap-2">
            <Percent className="w-4 h-4 text-purple-400" />
            Expected Return %
            <HelpPopover
              explanation="Based on the ETF's average annual return over the past 10 years. You can also type your own return percentage."
              presets={[5,7,10]}
              onSelect={val => handleExpectedReturnChange(String(val))}
              includeCustom
              onCustom={() => handleExpectedReturnChange('')}
            />
          </div>
        </label>
        <input
          type="number"
          value={expectedReturn}
          onChange={e => handleExpectedReturnChange(e.target.value)}
          className="w-full bg-slate-800/40 border border-slate-700/50 rounded-xl px-4 py-3 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all"/>
      </div>
      {showAnnualFee && (
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1">Annual Fee %</label>
          <input
            type="number"
            value={annualFee}
            onChange={e => handleAnnualFeeChange(e.target.value)}
            className="w-full bg-slate-800/40 border border-slate-700/50 rounded-xl px-4 py-3 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all"/>
        </div>
      )}
    </div>
  );
};

export default FundRowComponent;
