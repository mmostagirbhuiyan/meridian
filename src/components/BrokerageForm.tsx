import React from 'react';
import { DollarSign, Percent, Calendar } from 'lucide-react';
import HelpPopover from './HelpPopover';
import SliderNumberInput from './SliderNumberInput';

export interface BrokerageFormProps {
  onSubmit: (formData: any) => void;
  initialData?: any;
}

const BrokerageForm: React.FC<BrokerageFormProps> = ({ onSubmit, initialData }) => {
  const [formData, setFormData] = React.useState({
    initialBalance: initialData?.initialBalance ?? 1000,
    contributionAmount: initialData?.contributionAmount ?? 1000,
    contributionFrequency: initialData?.contributionFrequency ?? 'annual',
    annualReturnRate: initialData?.annualReturnRate ?? 7,
    taxRate: initialData?.taxRate ?? 15,
    years: initialData?.years ?? 30,
    stopContributions: initialData?.stopContributions ?? false,
    stopContributionsYear: initialData?.stopContributionsYear ?? (initialData?.years ?? 30),
    riskProfile: initialData?.riskProfile ?? 'medium',
    target: initialData?.target ?? ''
  });

  const handleChange = (field: string, value: string | number | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]:
        field === 'contributionFrequency' || field === 'riskProfile'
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

  const inputClasses = "w-full bg-slate-800/40 border border-slate-700/50 rounded-xl px-4 py-3 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all";
  const labelClasses = "block text-sm font-medium text-slate-300 mb-2";

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label className={labelClasses}>
            <div className="flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-yellow-400" />
              Initial Balance
            </div>
          </label>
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
          <label className={labelClasses}>
            <div className="flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-green-400" />
              Contribution Amount
            </div>
          </label>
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
        <div>
          <label className={labelClasses}>
            <div className="flex items-center gap-2">
              <Percent className="w-4 h-4 text-blue-400" />
              Annual Return Rate
              <HelpPopover
                explanation="The average annual return you expect from this fund. Historically, the S&P 500 has averaged around 10%."
                presets={[5,7,10]}
                onSelect={val => handleChange('annualReturnRate', val)}
              />
            </div>
          </label>
          <input
            type="number"
            value={formData.annualReturnRate}
            onChange={e => handleChange('annualReturnRate', e.target.value)}
            className={inputClasses}
            step="0.1"
            min="0"
          />
        </div>
        <div>
          <label className={labelClasses}>
            <div className="flex items-center gap-2">
              <Percent className="w-4 h-4 text-purple-400" />
              Tax Rate %
            </div>
          </label>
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
          <label className={labelClasses}>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-cyan-400" />
              Projection Years
            </div>
          </label>
          <input
            type="number"
            value={formData.years}
            onChange={e => handleChange('years', e.target.value)}
            className={inputClasses}
            step="1"
            min="1"
          />
        </div>
        <div>
          <label className={labelClasses}>Stop Contributions?</label>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={formData.stopContributions}
              onChange={e => handleChange('stopContributions', e.target.checked)}
              className="appearance-none w-5 h-5 border border-slate-600 rounded-sm bg-slate-800 cursor-pointer checked:bg-gradient-to-br checked:from-blue-500 checked:to-purple-600 checked:border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            />
            {formData.stopContributions && (
              <input
                type="number"
                value={formData.stopContributionsYear}
                onChange={e => handleChange('stopContributionsYear', e.target.value)}
                className={inputClasses + ' w-24'}
                step="1"
                min="1"
                max={formData.years}
              />
            )}
          </div>
        </div>
        <div>
          <label className={labelClasses}>
            <div className="flex items-center gap-2">
              <Percent className="w-4 h-4 text-purple-400" />
              Risk Profile
            </div>
          </label>
          <select
            value={formData.riskProfile}
            onChange={e => handleChange('riskProfile', e.target.value)}
            className={inputClasses}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
        <div>
          <label className={labelClasses}>
            <div className="flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-green-400" />
              What is your financial target?
            </div>
          </label>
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
      <button
        type="submit"
        className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold py-4 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02] focus:outline-none focus:ring-2 focus:ring-blue-500/50"
      >
        Calculate Growth
      </button>
    </form>
  );
};

export default BrokerageForm;
