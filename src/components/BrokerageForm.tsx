import React, { useEffect } from 'react';
import { BarChart3, ChevronRight } from 'lucide-react';
import SliderNumberInput from './SliderNumberInput';
import FundRowComponent from './FundRowComponent';
import useSessionStorage from '../utils/useSessionStorage';

export interface BrokerageFormProps {
  onSubmit: (formData: any) => void;
  initialData?: any;
}

const BrokerageForm: React.FC<BrokerageFormProps> = ({ onSubmit, initialData }) => {
  const defaultData = {
    initialBalance: 10000,
    contributionAmount: 1000,
    contributionFrequency: 'annual',
    annualReturnRate: 7,
    fundTicker: 'custom',
    taxRate: 15,
    years: 30,
    stopContributions: false,
    stopContributionsYear: 30,
    riskProfile: 'medium',
    target: 1000000
  };
  const [formData, setFormData] = useSessionStorage('brokerageFormData', { ...defaultData, ...initialData });

  useEffect(() => {
    if (initialData) {
      setFormData({ ...defaultData, ...initialData });
    }
  }, [initialData]);

  const handleChange = (field: string, value: string | number | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]:
        field === 'contributionFrequency' || field === 'riskProfile' || field === 'fundTicker'
          ? value
          : field === 'stopContributions'
            ? value
            : value === ''
              ? ''
              : Number(value)
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = { ...formData };
    if (!formData.stopContributions) {
      delete (data as any).stopContributionsYear;
    }
    onSubmit(data);
  };

  const handleReset = () => {
    setFormData(defaultData);
    sessionStorage.removeItem('brokerageFormData');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 sm:space-y-8">
      {/* Section Header */}
      <div className="flex items-center gap-3 sm:gap-4 pb-4 sm:pb-6 border-b border-[var(--border-subtle)]">
        <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[var(--accent-primary)]/10 border border-[var(--accent-primary)]/20 flex items-center justify-center shrink-0">
          <BarChart3 className="w-4 h-4 sm:w-5 sm:h-5 text-[var(--accent-primary)]" />
        </div>
        <div className="min-w-0">
          <h3 className="text-sm sm:text-section text-[var(--ink-primary)]">Brokerage Account</h3>
          <p className="text-xs sm:text-caption text-[var(--ink-tertiary)]">Taxable investment settings</p>
        </div>
      </div>

      {/* Form Fields */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 sm:gap-x-8 gap-y-4 sm:gap-y-6">
        <div>
          <label className="label-base">Initial Balance</label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--ink-tertiary)] text-sm">$</span>
            <input
              type="number"
              value={formData.initialBalance}
              onChange={e => handleChange('initialBalance', e.target.value)}
              className="input-base pl-8"
              step="100"
              min="0"
            />
          </div>
        </div>

        <div>
          <label className="label-base">Contribution Amount</label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--ink-tertiary)] text-sm">$</span>
            <input
              type="number"
              value={formData.contributionAmount}
              onChange={e => handleChange('contributionAmount', e.target.value)}
              className="input-base pl-8"
              step="100"
              min="0"
            />
          </div>
        </div>

        <div>
          <label className="label-base">Frequency</label>
          <select
            value={formData.contributionFrequency}
            onChange={e => handleChange('contributionFrequency', e.target.value)}
            className="input-base"
          >
            <option value="annual">Annual</option>
            <option value="monthly">Monthly</option>
          </select>
        </div>

        <div className="sm:col-span-2">
          <FundRowComponent
            showAnnualFee={false}
            ticker={formData.fundTicker}
            expectedReturn={formData.annualReturnRate}
            onChange={({ ticker, expectedReturn }) => {
              handleChange('annualReturnRate', expectedReturn);
              handleChange('fundTicker', ticker);
            }}
          />
        </div>

        <div>
          <label className="label-base">Capital Gains Tax Rate</label>
          <SliderNumberInput
            value={formData.taxRate}
            onChange={val => handleChange('taxRate', val)}
            min={0}
            max={100}
            step={0.1}
            numberInputClassName="input-base"
          />
        </div>

        <div>
          <label className="label-base">Projection Years</label>
          <input
            type="number"
            value={formData.years}
            onChange={e => handleChange('years', e.target.value)}
            className="input-base"
            step="1"
            min="1"
          />
        </div>

        {/* Stop Contributions Toggle */}
        <div className="sm:col-span-2">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.stopContributions}
              onChange={e => handleChange('stopContributions', e.target.checked)}
              className="w-4 h-4 rounded border-[var(--border-default)] bg-[var(--bg-input)] text-[var(--accent-primary)] focus:ring-[var(--accent-primary)]/30"
            />
            <span className="text-caption text-[var(--ink-secondary)]">
              Stop contributions after year {formData.stopContributionsYear || 30}
            </span>
          </label>

          {formData.stopContributions && (
            <div className="mt-4 pl-7 max-w-[160px]">
              <label className="label-base">Stop Year</label>
              <input
                type="number"
                value={formData.stopContributionsYear}
                onChange={e => handleChange('stopContributionsYear', e.target.value)}
                className="input-base"
                step="1"
                min="1"
                max={formData.years}
              />
            </div>
          )}
        </div>

        <div>
          <label className="label-base">Risk Profile</label>
          <select
            value={formData.riskProfile}
            onChange={e => handleChange('riskProfile', e.target.value)}
            className="input-base"
          >
            <option value="low">Low Volatility</option>
            <option value="medium">Medium Volatility</option>
            <option value="high">High Volatility</option>
            <option value="aggressive">Aggressive</option>
          </select>
        </div>

        <div>
          <label className="label-base">Financial Target</label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--ink-tertiary)] text-sm">$</span>
            <input
              type="number"
              value={formData.target}
              onChange={e => handleChange('target', e.target.value)}
              className="input-base pl-8"
              step="10000"
              min="0"
            />
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3 sm:gap-4 pt-4 sm:pt-6 border-t border-[var(--border-subtle)]">
        <button type="submit" className="btn-primary flex-1 h-11 sm:h-12 text-sm sm:text-base">
          <span>Generate Projection</span>
          <ChevronRight className="w-4 h-4" />
        </button>
        <button type="button" onClick={handleReset} className="btn-secondary px-4 sm:px-6 h-11 sm:h-12 text-sm sm:text-base">
          Reset
        </button>
      </div>
    </form>
  );
};

export default BrokerageForm;
