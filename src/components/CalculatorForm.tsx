import React, { useEffect } from 'react';
import { Building2, Calculator, TrendingUp, DollarSign, Percent, Home, Shield, Briefcase, AlertCircle, RefreshCw } from 'lucide-react';
import useSessionStorage from '../utils/useSessionStorage';

export interface CalculatorFormProps {
  onSubmit: (formData: any) => void;
  initialData?: any;
}

const CalculatorForm: React.FC<CalculatorFormProps> = ({ onSubmit, initialData }) => {
  const defaultData = {
    downPayment: 20,
    mortgageRate: 5.5,
    appreciationRate: 3,
    initialCash: 100000,
    refiLTV: 75,
    closingCosts: 4,
    refiCosts: 2,
    incomeTaxRate: 24,
    yieldMode: 'itemized' as 'itemized' | 'net',
    grossRentalYield: 6,
    propertyTaxRate: 1.2,
    maintenanceRate: 1,
    insuranceRate: 0.5,
    managementFeeRate: 8,
    vacancyRate: 5,
    netRentalYield: 4,
    years: 30,
  };
  const [formData, setFormData] = useSessionStorage('reitFormData', { ...defaultData, ...initialData });

  useEffect(() => {
    if (initialData) {
      setFormData({ ...defaultData, ...initialData });
    }
  }, [initialData]);

  const handleChange = (field: string, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: field === 'yieldMode' ? value : (value === '' ? '' : Number(value))
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const handleReset = () => {
    setFormData(defaultData);
    sessionStorage.removeItem('reitFormData');
  };

  const inputClasses = "w-full bg-slate-950/50 border border-slate-800 rounded-lg px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 transition-all font-light tracking-wide";
  const labelClasses = "block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2";
  const sectionClasses = "bg-slate-900/40 rounded-2xl p-6 border border-white/5";
  const iconBoxClasses = "w-8 h-8 bg-indigo-500/10 rounded-lg flex items-center justify-center text-indigo-400 border border-indigo-500/20";

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Investment Parameters Section */}
      <div className={sectionClasses}>
        <div className="flex items-center gap-3 mb-6">
          <div className={iconBoxClasses}>
            <DollarSign className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">Investment Parameters</h3>
            <p className="text-xs text-slate-500">Core investment assumptions</p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-x-8 gap-y-6">
          <div>
            <label className={labelClasses}>Down Payment (%)</label>
            <input
              type="number"
              value={formData.downPayment}
              onChange={(e) => handleChange('downPayment', e.target.value)}
              className={inputClasses}
              step="1"
              min="0"
              max="100"
            />
          </div>

          <div>
            <label className={labelClasses}>Mortgage Rate (%)</label>
            <input
              type="number"
              value={formData.mortgageRate}
              onChange={(e) => handleChange('mortgageRate', e.target.value)}
              className={inputClasses}
              step="0.1"
              min="0"
            />
          </div>

          <div>
            <label className={labelClasses}>Annual Appreciation (%)</label>
            <input
              type="number"
              value={formData.appreciationRate}
              onChange={(e) => handleChange('appreciationRate', e.target.value)}
              className={inputClasses}
              step="0.1"
              min="0"
            />
          </div>

          <div>
            <label className={labelClasses}>Initial Cash ($)</label>
            <input
              type="number"
              value={formData.initialCash}
              onChange={(e) => handleChange('initialCash', e.target.value)}
              className={inputClasses}
              step="1000"
              min="0"
            />
          </div>

          <div>
            <label className={labelClasses}>Projection Years</label>
            <input
              type="number"
              value={formData.years}
              onChange={(e) => handleChange('years', e.target.value)}
              className={inputClasses}
              step="1"
              min="1"
            />
          </div>
        </div>
      </div>

      {/* Refinancing Parameters Section */}
      <div className={sectionClasses}>
        <div className="flex items-center gap-3 mb-6">
          <div className={iconBoxClasses}>
            <RefreshCw className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">Refinancing Strategy</h3>
            <p className="text-xs text-slate-500">Cash-out refinancing configuration</p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-x-8 gap-y-6">
          <div>
            <label className={labelClasses}>Max Refi LTV (%)</label>
            <input
              type="number"
              value={formData.refiLTV}
              onChange={(e) => handleChange('refiLTV', e.target.value)}
              className={inputClasses}
              step="1"
              min="0"
              max="100"
            />
          </div>

          <div>
            <label className={labelClasses}>Refinancing Costs (%)</label>
            <input
              type="number"
              value={formData.refiCosts}
              onChange={(e) => handleChange('refiCosts', e.target.value)}
              className={inputClasses}
              step="0.1"
              min="0"
            />
          </div>

          <div>
            <label className={labelClasses}>Closing Costs (%)</label>
            <input
              type="number"
              value={formData.closingCosts}
              onChange={(e) => handleChange('closingCosts', e.target.value)}
              className={inputClasses}
              step="0.1"
              min="0"
            />
          </div>

          <div>
            <label className={labelClasses}>Income Tax Rate (%)</label>
            <input
              type="number"
              value={formData.incomeTaxRate}
              onChange={(e) => handleChange('incomeTaxRate', e.target.value)}
              className={inputClasses}
              step="0.1"
              min="0"
              max="100"
            />
          </div>
        </div>
      </div>

      {/* Rental Yield Section */}
      <div className={sectionClasses}>
        <div className="flex items-center gap-3 mb-6">
          <div className={iconBoxClasses}>
            <Building2 className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">Rental Performance</h3>
            <p className="text-xs text-slate-500">Income and expense modeling</p>
          </div>
        </div>

        <div className="mb-6">
          <div className="inline-flex bg-slate-950 p-1 rounded-lg border border-white/5">
            <button
              type="button"
              onClick={() => handleChange('yieldMode', 'itemized')}
              className={`px-4 py-1.5 rounded-md text-xs font-medium transition-all ${formData.yieldMode === 'itemized'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
                }`}
            >
              Itemized
            </button>
            <button
              type="button"
              onClick={() => handleChange('yieldMode', 'net')}
              className={`px-4 py-1.5 rounded-md text-xs font-medium transition-all ${formData.yieldMode === 'net'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
                }`}
            >
              Simple Net
            </button>
          </div>
        </div>

        {formData.yieldMode === 'itemized' ? (
          <div className="grid md:grid-cols-2 gap-x-8 gap-y-6">
            <div>
              <label className={labelClasses}>Gross Rental Yield (%)</label>
              <input
                type="number"
                value={formData.grossRentalYield}
                onChange={(e) => handleChange('grossRentalYield', e.target.value)}
                className={inputClasses}
                step="0.1"
                min="0"
              />
            </div>

            <div>
              <label className={labelClasses}>Property Tax Rate (%)</label>
              <input
                type="number"
                value={formData.propertyTaxRate}
                onChange={(e) => handleChange('propertyTaxRate', e.target.value)}
                className={inputClasses}
                step="0.1"
                min="0"
              />
            </div>

            <div>
              <label className={labelClasses}>Maintenance Rate (%)</label>
              <input
                type="number"
                value={formData.maintenanceRate}
                onChange={(e) => handleChange('maintenanceRate', e.target.value)}
                className={inputClasses}
                step="0.1"
                min="0"
              />
            </div>

            <div>
              <label className={labelClasses}>Insurance Rate (%)</label>
              <input
                type="number"
                value={formData.insuranceRate}
                onChange={(e) => handleChange('insuranceRate', e.target.value)}
                className={inputClasses}
                step="0.1"
                min="0"
              />
            </div>

            <div>
              <label className={labelClasses}>Management Fee (%)</label>
              <input
                type="number"
                value={formData.managementFeeRate}
                onChange={(e) => handleChange('managementFeeRate', e.target.value)}
                className={inputClasses}
                step="0.1"
                min="0"
              />
            </div>

            <div>
              <label className={labelClasses}>Vacancy Rate (%)</label>
              <input
                type="number"
                value={formData.vacancyRate}
                onChange={(e) => handleChange('vacancyRate', e.target.value)}
                className={inputClasses}
                step="0.1"
                min="0"
                max="100"
              />
            </div>
          </div>
        ) : (
          <div>
            <label className={labelClasses}>Net Rental Yield (%)</label>
            <input
              type="number"
              value={formData.netRentalYield}
              onChange={(e) => handleChange('netRentalYield', e.target.value)}
              className={inputClasses}
              step="0.1"
              min="0"
            />
          </div>
        )}
      </div>

      {/* Info Alert */}
      <div className="flex items-start gap-4 p-4 bg-indigo-500/5 border border-indigo-500/10 rounded-xl">
        <AlertCircle className="w-5 h-5 text-indigo-400 mt-0.5 shrink-0" />
        <div className="text-sm text-slate-400 leading-relaxed">
          <p className="font-medium text-slate-300 mb-1">Modeling Approach</p>
          <p>The initial property value is assumed to be 5X your initial cash investment. Closing costs (4%) are financed through the initial mortgage, preserving initial cash for future acquisitions.</p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-4 pt-4">
        <button
          type="submit"
          className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-3.5 px-6 rounded-xl shadow-lg shadow-indigo-900/20 transition-all duration-200 transform hover:-translate-y-0.5"
        >
          Run Projection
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

export default CalculatorForm;