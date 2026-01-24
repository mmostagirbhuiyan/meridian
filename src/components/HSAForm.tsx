import React, { useEffect } from 'react';
import { Heart, ChevronRight } from 'lucide-react';
import FundRowComponent from './FundRowComponent';
import useSessionStorage from '../utils/useSessionStorage';

export interface HSAFormProps {
  onSubmit: (formData: any) => void;
  initialData?: any;
}

const HSAForm: React.FC<HSAFormProps> = ({ onSubmit, initialData }) => {
  const defaultData = {
    initialBalance: 10000,
    annualContribution: 3600,
    annualMedicalExpenses: 0,
    annualGrowthRate: 7,
    fundTicker: 'custom',
    years: 30,
    riskProfile: 'medium',
    target: 1000000
  };
  const [formData, setFormData] = useSessionStorage('hsaFormData', { ...defaultData, ...initialData });

  useEffect(() => {
    if (initialData) {
      setFormData({ ...defaultData, ...initialData });
    }
  }, [initialData]);

  const handleChange = (field: string, value: string | number) => {
    setFormData((prev: typeof defaultData) => ({
      ...prev,
      [field]:
        field === 'riskProfile' || field === 'fundTicker'
          ? value
          : value === ''
            ? ''
            : Number(value)
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const handleReset = () => {
    setFormData(defaultData);
    sessionStorage.removeItem('hsaFormData');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Section Header - Compact */}
      <div className="flex items-center gap-2 pb-3 border-b border-[var(--border-subtle)]">
        <div className="w-7 h-7 rounded-lg bg-[var(--success)]/10 border border-[var(--success)]/20 flex items-center justify-center shrink-0">
          <Heart className="w-3.5 h-3.5 text-[var(--success)]" />
        </div>
        <div className="min-w-0">
          <h3 className="text-xs font-medium text-[var(--ink-primary)]">HSA Growth</h3>
          <p className="text-[10px] text-[var(--ink-tertiary)]">Health Savings Account settings</p>
        </div>
      </div>

      {/* Form Fields - Compact */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-3">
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
          <label className="label-base">Annual Contribution</label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--ink-tertiary)] text-sm">$</span>
            <input
              type="number"
              value={formData.annualContribution}
              onChange={e => handleChange('annualContribution', e.target.value)}
              className="input-base pl-8"
              step="100"
              min="0"
            />
          </div>
        </div>

        <div>
          <label className="label-base">Annual Medical Expenses</label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--ink-tertiary)] text-sm">$</span>
            <input
              type="number"
              value={formData.annualMedicalExpenses}
              onChange={e => handleChange('annualMedicalExpenses', e.target.value)}
              className="input-base pl-8"
              step="100"
              min="0"
            />
          </div>
        </div>

        <div className="sm:col-span-2">
          <FundRowComponent
            showAnnualFee={false}
            ticker={formData.fundTicker}
            expectedReturn={formData.annualGrowthRate}
            onChange={({ ticker, expectedReturn }) => {
              handleChange('annualGrowthRate', expectedReturn);
              handleChange('fundTicker', ticker);
            }}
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

      {/* Action Buttons - Compact */}
      <div className="flex gap-2 pt-3 border-t border-[var(--border-subtle)]">
        <button type="submit" className="btn-primary flex-1 h-9 text-xs">
          <span>Calculate</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
        <button type="button" onClick={handleReset} className="btn-secondary px-3 h-9 text-xs">
          Reset
        </button>
      </div>
    </form>
  );
};

export default HSAForm;
