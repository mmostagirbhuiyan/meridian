import React, { useEffect } from 'react';
import { DollarSign, Percent, Calendar } from 'lucide-react';
import HelpPopover from './HelpPopover';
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

  const inputClasses = "w-full bg-slate-950/50 border border-slate-800 rounded-lg px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 transition-all font-light tracking-wide";
  const labelClasses = "block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2";
  const sectionClasses = "bg-slate-900/40 rounded-2xl p-6 border border-white/5";
  const iconBoxClasses = "w-8 h-8 bg-indigo-500/10 rounded-lg flex items-center justify-center text-indigo-400 border border-indigo-500/20";

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className={sectionClasses}>
        <div className="flex items-center gap-3 mb-6">
          <div className={iconBoxClasses}>
            <DollarSign className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">Brokerage Account</h3>
            <p className="text-xs text-slate-500">Taxable investment settings</p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-x-8 gap-y-6">
          <div>
            <label className={labelClasses}>Initial Balance ($)</label>
            <input
              type="number"
              value={formData.initialBalance}
              onChange={e => handleChange('initialBalance', e.target.value)}
              className={inputClasses}
              step="100"
              min="0"
            />
          </div>
          <div>
            <label className={labelClasses}>Contribution Amount ($)</label>
            <input
              type="number"
              value={formData.contributionAmount}
              onChange={e => handleChange('contributionAmount', e.target.value)}
              className={inputClasses}
              step="100"
              min="0"
            />
          </div>
          <div>
            <label className={labelClasses}>Frequency</label>
            <select
              value={formData.contributionFrequency}
              onChange={e => handleChange('contributionFrequency', e.target.value)}
              className={inputClasses}
            >
              <option value="annual">Annual</option>
              <option value="monthly">Monthly</option>
            </select>
          </div>

          <div className="md:col-span-2">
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
            <label className={labelClasses}>Tax Rate (%)</label>
            <SliderNumberInput
              value={formData.taxRate}
              onChange={val => handleChange('taxRate', val)}
              min={0}
              max={100}
              step={0.1}
              numberInputClassName={inputClasses}
            />
          </div>
          <div>
            <label className={labelClasses}>Projection Years</label>
            <input
              type="number"
              value={formData.years}
              onChange={e => handleChange('years', e.target.value)}
              className={inputClasses}
              step="1"
              min="1"
            />
          </div>

          <div className="md:col-span-2 text-sm text-slate-400">
            <div className="flex items-center gap-3 mb-2">
              <input
                type="checkbox"
                id="stopContrib"
                checked={formData.stopContributions}
                onChange={e => handleChange('stopContributions', e.target.checked)}
                className="w-4 h-4 rounded border-slate-600 bg-slate-800 text-indigo-500 focus:ring-indigo-500/50"
              />
              <label htmlFor="stopContrib" className="cursor-pointer">Stop contributions after year {formData.stopContributionsYear || 30}?</label>
            </div>
            {formData.stopContributions && (
              <div className="pl-7">
                <label className={labelClasses}>Stop Year</label>
                <input
                  type="number"
                  value={formData.stopContributionsYear}
                  onChange={e => handleChange('stopContributionsYear', e.target.value)}
                  className={inputClasses + ' max-w-[120px]'}
                  step="1"
                  min="1"
                  max={formData.years}
                />
              </div>
            )}
          </div>

          <div>
            <label className={labelClasses}>Risk Profile</label>
            <select
              value={formData.riskProfile}
              onChange={e => handleChange('riskProfile', e.target.value)}
              className={inputClasses}
            >
              <option value="low">Low Volatility</option>
              <option value="medium">Medium Volatility</option>
              <option value="high">High Volatility</option>
            </select>
          </div>
          <div>
            <label className={labelClasses}>Financial Target ($)</label>
            <input
              type="number"
              value={formData.target}
              onChange={e => handleChange('target', e.target.value)}
              className={inputClasses}
              step="1000"
              min="0"
            />
          </div>
        </div>
      </div>

      <div className="flex gap-4 pt-4">
        <button
          type="submit"
          className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-3.5 px-6 rounded-xl shadow-lg shadow-indigo-900/20 transition-all duration-200 transform hover:-translate-y-0.5"
        >
          Project Growth
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="px-6 bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium rounded-xl border border-white/5 transition-colors"
        >
          Reset
        </button>
      </div>
    </form>
  );
};

export default BrokerageForm;
