import React, { useState, useEffect } from 'react';
import { etfLibrary } from '../data/etfLibrary';
import HelpPopover from './HelpPopover';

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
      className={`grid grid-cols-1 gap-x-6 gap-y-4 ${showAnnualFee ? 'md:grid-cols-3' : 'md:grid-cols-2'}`}
    >
      {/* Ticker Symbol */}
      <div>
        <label className="label-base">
          <span className="flex items-center justify-between">
            <span>Fund / ETF</span>
            <HelpPopover
              explanation="Select an ETF to auto-fill its historical average return and expense ratio, or choose Custom to enter your own values."
              presets={[]}
              onSelect={() => { }}
            />
          </span>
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
          className="input-base"
        >
          <option value="custom">Custom Values</option>
          {Object.entries(etfLibrary).map(([symbol, data]) => (
            <option key={symbol} value={symbol}>{symbol} - {data.name}</option>
          ))}
        </select>
      </div>

      {/* Expected Return */}
      <div>
        <label className="label-base">
          <span className="flex items-center justify-between">
            <span>Expected Return</span>
            <HelpPopover
              explanation="The anticipated annual return percentage. For ETFs, this is based on historical performance. You can enter custom values."
              presets={[5, 7, 10]}
              onSelect={val => handleExpectedReturnChange(String(val))}
              includeCustom
              onCustom={() => handleExpectedReturnChange('')}
            />
          </span>
        </label>
        <div className="relative">
          <input
            type="number"
            value={expectedReturn}
            onChange={e => handleExpectedReturnChange(e.target.value)}
            placeholder="7"
            className="input-base pr-8 font-tabular"
          />
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--ink-tertiary)] text-sm">%</span>
        </div>
      </div>

      {/* Annual Fee */}
      {showAnnualFee && (
        <div>
          <label className="label-base">Expense Ratio</label>
          <div className="relative">
            <input
              type="number"
              value={annualFee}
              onChange={e => handleAnnualFeeChange(e.target.value)}
              placeholder="0.03"
              className="input-base pr-8 font-tabular"
              step="0.01"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--ink-tertiary)] text-sm">%</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default FundRowComponent;
