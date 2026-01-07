import React, { useEffect } from 'react';
import { DollarSign, Percent, Calendar, Stethoscope } from 'lucide-react';
import HelpPopover from './HelpPopover';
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
    setFormData(prev => ({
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

  const inputClasses = "w-full bg-slate-950/50 border border-slate-800 rounded-lg px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 transition-all font-light tracking-wide";
  const labelClasses = "block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2";
  const sectionClasses = "bg-slate-900/40 rounded-2xl p-6 border border-white/5";
  const iconBoxClasses = "w-8 h-8 bg-indigo-500/10 rounded-lg flex items-center justify-center text-indigo-400 border border-indigo-500/20";

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className={sectionClasses}>
        <div className="flex items-center gap-3 mb-6">
          <div className={iconBoxClasses}>
            <Stethoscope className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">HSA Growth</h3>
            <p className="text-xs text-slate-500">Health Savings Account settings</p>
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
            <label className={labelClasses}>Annual Contribution ($)</label>
            <input
              type="number"
              value={formData.annualContribution}
              onChange={e => handleChange('annualContribution', e.target.value)}
              className={inputClasses}
              step="100"
              min="0"
            />
          </div>
          <div>
            <label className={labelClasses}>Annual Medical Expenses ($)</label>
            <input
              type="number"
              value={formData.annualMedicalExpenses}
              onChange={e => handleChange('annualMedicalExpenses', e.target.value)}
              className={inputClasses}
              step="100"
              min="0"
            />
          </div>

          <div className="md:col-span-2">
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
          <div>
            <label className={labelClasses}>Risk Profile</label>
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

export default HSAForm;

