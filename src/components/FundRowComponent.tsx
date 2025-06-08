import React, { useState } from 'react';
import { etfLibrary } from '../data/etfLibrary';
import HelpPopover from './HelpPopover';

interface FundRowProps {
  onChange: (data: { expectedReturn: number; annualFee: number }) => void;
  showAnnualFee?: boolean;
}

const FundRowComponent: React.FC<FundRowProps> = ({ onChange, showAnnualFee = true }) => {
  const [ticker, setTicker] = useState('');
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
        <input
          type="text"
          value={ticker}
          onChange={e => setTicker(e.target.value)}
          onBlur={() => handleTickerLookup(ticker)}
          className="w-full bg-slate-800/40 border border-slate-700/50 rounded-xl px-3 py-2 text-white"/>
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
