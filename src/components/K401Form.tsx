import React, { useEffect } from 'react';
import { DollarSign, Percent, Calendar } from 'lucide-react';
import HelpPopover from './HelpPopover';
import SliderNumberInput from './SliderNumberInput';
import FundRowComponent from './FundRowComponent';
import useSessionStorage from '../utils/useSessionStorage';

export interface K401FormProps {
  onSubmit: (formData: any) => void;
  initialData?: any;
}

const K401Form: React.FC<K401FormProps> = ({ onSubmit, initialData }) => {
  const defaultData = {
    initialBalance: 10000,
    annualSalary: 60000,
    employeeContributionPct: 6,
    employerMatchPct: 50,
    annualSalaryGrowthRate: 3,
    annualReturnRate: 7,
    fundTicker: 'custom',
    taxRate: 20,
    years: 30,
    riskProfile: 'medium',
    target: 1000000
  };
  const [formData, setFormData] = useSessionStorage('k401FormData', { ...defaultData, ...initialData });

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
    sessionStorage.removeItem('k401FormData');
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
              Annual Salary
            </div>
          </label>
          <input
            type="number"
            value={formData.annualSalary}
            onChange={e => handleChange('annualSalary', e.target.value)}
            className={inputClasses}
            step="1000"
            min="0"
          />
        </div>
        <div>
          <label className={labelClasses}>
            <div className="flex items-center gap-2">
              <Percent className="w-4 h-4 text-blue-400" />
              Employee Contribution %
            </div>
          </label>
          <input
            type="number"
            value={formData.employeeContributionPct}
            onChange={e => handleChange('employeeContributionPct', e.target.value)}
            className={inputClasses}
            step="0.1"
            min="0"
            max="100"
          />
        </div>
        <div>
          <label className={labelClasses}>
            <div className="flex items-center gap-2">
              <Percent className="w-4 h-4 text-purple-400" />
              Employer Match %
            </div>
          </label>
          <input
            type="number"
            value={formData.employerMatchPct}
            onChange={e => handleChange('employerMatchPct', e.target.value)}
            className={inputClasses}
            step="1"
            min="0"
            max="100"
          />
        </div>
        <div>
          <label className={labelClasses}>
            <div className="flex items-center gap-2">
              <Percent className="w-4 h-4 text-cyan-400" />
              Annual Salary Growth %
            </div>
          </label>
          <input
            type="number"
            value={formData.annualSalaryGrowthRate}
            onChange={e => handleChange('annualSalaryGrowthRate', e.target.value)}
            className={inputClasses}
            step="0.1"
            min="0"
          />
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
      <div className="flex gap-4">
        <button
          type="submit"
          className="flex-1 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold py-4 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02] focus:outline-none focus:ring-2 focus:ring-blue-500/50"
        >
          Calculate Growth
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="flex-1 bg-slate-700/40 hover:bg-slate-700/60 text-white font-semibold py-4 px-6 rounded-xl shadow-md transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
        >
          Reset
        </button>
      </div>
    </form>
  );
};

export default K401Form;
