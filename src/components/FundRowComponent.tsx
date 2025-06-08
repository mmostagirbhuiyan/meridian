import React, { useState } from 'react';
import { etfLibrary } from '../data/etfLibrary';
import HelpPopover from './HelpPopover';

interface FundRowProps {
  onChange: (data: { expectedReturn: number; annualFee: number }) => void;
  showAnnualFee?: boolean;
}

const FundRowComponent: React.FC<FundRowProps> = ({ onChange, showAnnualFee = true }) => {
  const [ticker, setTicker] = useState('custom');
  const [customTicker, setCustomTicker] = useState('');
  const [expectedReturn, setExpectedReturn] = useState<number | ''>('');
  const [annualFee, setAnnualFee] = useState<number | ''>('');

  const handleTickerLookup = (symbol: string) => {
    const t = symbol.toUpperCase().trim();
    if (etfLibrary[t]) {
      const fundData = etfLibrary[t];
      setExpectedReturn(fundData.avgReturn);
      setAnnualFee(fundData.expenseRatio);
      onChange({ expectedReturn: fundData.avgReturn, annualFee: fundData.expenseRatio });
    }
  };

  const handleExpectedReturnChange = (value: string) => {
    const num = value === '' ? '' : Number(value);
    setExpectedReturn(num as any);
    onChange({ expectedReturn: num as number, annualFee: annualFee as number });
  };

  const handleAnnualFeeChange = (value: string) => {
    const num = value === '' ? '' : Number(value);
    setAnnualFee(num as any);
    onChange({ expectedReturn: expectedReturn as number, annualFee: num as number });
  };

  return (
    <div className="grid grid-cols-3 gap-4">
      <div>
        <label className="block text-sm font-medium text-slate-300 mb-1">
          <div className="flex items-center gap-2">
            Ticker Symbol
            <HelpPopover
              explanation="Lookup the ETF's average annual return over the last 10 years and autofill below."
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
            }
          }}
          className="w-full bg-slate-800/40 border border-slate-700/50 rounded-xl px-3 py-2 text-white"
        >
          <option value="custom">Custom</option>
          {Object.entries(etfLibrary).map(([symbol, data]) => (
            <option key={symbol} value={symbol}>{symbol} - {data.name}</option>
          ))}
        </select>
        {ticker === 'custom' && (
          <input
            type="text"
            value={customTicker}
            onChange={e => setCustomTicker(e.target.value)}
            className="w-full mt-2 bg-slate-800/40 border border-slate-700/50 rounded-xl px-3 py-2 text-white"
            placeholder="Enter symbol"
          />
        )}
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-300 mb-1">
          <div className="flex items-center gap-2">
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
          className="w-full bg-slate-800/40 border border-slate-700/50 rounded-xl px-3 py-2 text-white"/>
      </div>
      {showAnnualFee && (
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1">Annual Fee %</label>
          <input
            type="number"
            value={annualFee}
            onChange={e => handleAnnualFeeChange(e.target.value)}
            className="w-full bg-slate-800/40 border border-slate-700/50 rounded-xl px-3 py-2 text-white"/>
        </div>
      )}
    </div>
  );
};

export default FundRowComponent;
