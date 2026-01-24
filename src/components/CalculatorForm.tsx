import React, { useEffect } from 'react';
import { Building2, DollarSign, RefreshCw, AlertCircle, ChevronRight } from 'lucide-react';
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
    setFormData((prev: typeof defaultData) => ({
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

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Investment Parameters Section - Compact */}
      <div>
        <div className="flex items-center gap-2 pb-2 border-b border-[var(--border-subtle)]">
          <div className="w-6 h-6 rounded-md bg-[var(--accent-primary)]/10 border border-[var(--accent-primary)]/20 flex items-center justify-center shrink-0">
            <DollarSign className="w-3 h-3 text-[var(--accent-primary)]" />
          </div>
          <div className="min-w-0">
            <h3 className="text-[10px] font-medium text-[var(--ink-primary)]">Investment Parameters</h3>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-2 pt-2">
          <div>
            <label className="label-base">Down Payment</label>
            <div className="relative">
              <input
                type="number"
                value={formData.downPayment}
                onChange={(e) => handleChange('downPayment', e.target.value)}
                className="input-base pr-8"
                step="1"
                min="0"
                max="100"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--ink-tertiary)] text-sm">%</span>
            </div>
          </div>

          <div>
            <label className="label-base">Mortgage Rate</label>
            <div className="relative">
              <input
                type="number"
                value={formData.mortgageRate}
                onChange={(e) => handleChange('mortgageRate', e.target.value)}
                className="input-base pr-8"
                step="0.1"
                min="0"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--ink-tertiary)] text-sm">%</span>
            </div>
          </div>

          <div>
            <label className="label-base">Annual Appreciation</label>
            <div className="relative">
              <input
                type="number"
                value={formData.appreciationRate}
                onChange={(e) => handleChange('appreciationRate', e.target.value)}
                className="input-base pr-8"
                step="0.1"
                min="0"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--ink-tertiary)] text-sm">%</span>
            </div>
          </div>

          <div>
            <label className="label-base">Initial Cash</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--ink-tertiary)] text-sm">$</span>
              <input
                type="number"
                value={formData.initialCash}
                onChange={(e) => handleChange('initialCash', e.target.value)}
                className="input-base pl-8"
                step="1000"
                min="0"
              />
            </div>
          </div>

          <div>
            <label className="label-base">Projection Years</label>
            <input
              type="number"
              value={formData.years}
              onChange={(e) => handleChange('years', e.target.value)}
              className="input-base"
              step="1"
              min="1"
            />
          </div>
        </div>
      </div>

      {/* Refinancing Parameters Section - Compact */}
      <div>
        <div className="flex items-center gap-2 pb-2 border-b border-[var(--border-subtle)]">
          <div className="w-6 h-6 rounded-md bg-[var(--success)]/10 border border-[var(--success)]/20 flex items-center justify-center shrink-0">
            <RefreshCw className="w-3 h-3 text-[var(--success)]" />
          </div>
          <div className="min-w-0">
            <h3 className="text-[10px] font-medium text-[var(--ink-primary)]">Refinancing Strategy</h3>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-2 pt-2">
          <div>
            <label className="label-base">Max Refi LTV</label>
            <div className="relative">
              <input
                type="number"
                value={formData.refiLTV}
                onChange={(e) => handleChange('refiLTV', e.target.value)}
                className="input-base pr-8"
                step="1"
                min="0"
                max="100"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--ink-tertiary)] text-sm">%</span>
            </div>
          </div>

          <div>
            <label className="label-base">Refinancing Costs</label>
            <div className="relative">
              <input
                type="number"
                value={formData.refiCosts}
                onChange={(e) => handleChange('refiCosts', e.target.value)}
                className="input-base pr-8"
                step="0.1"
                min="0"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--ink-tertiary)] text-sm">%</span>
            </div>
          </div>

          <div>
            <label className="label-base">Closing Costs</label>
            <div className="relative">
              <input
                type="number"
                value={formData.closingCosts}
                onChange={(e) => handleChange('closingCosts', e.target.value)}
                className="input-base pr-8"
                step="0.1"
                min="0"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--ink-tertiary)] text-sm">%</span>
            </div>
          </div>

          <div>
            <label className="label-base">Income Tax Rate</label>
            <div className="relative">
              <input
                type="number"
                value={formData.incomeTaxRate}
                onChange={(e) => handleChange('incomeTaxRate', e.target.value)}
                className="input-base pr-8"
                step="0.1"
                min="0"
                max="100"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--ink-tertiary)] text-sm">%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Rental Yield Section - Compact */}
      <div>
        <div className="flex items-center gap-2 pb-2 border-b border-[var(--border-subtle)]">
          <div className="w-6 h-6 rounded-md bg-[var(--warning)]/10 border border-[var(--warning)]/20 flex items-center justify-center shrink-0">
            <Building2 className="w-3 h-3 text-[var(--warning)]" />
          </div>
          <div className="min-w-0">
            <h3 className="text-[10px] font-medium text-[var(--ink-primary)]">Rental Performance</h3>
          </div>
        </div>

        <div className="pt-2">
          {/* Mode Toggle */}
          <div className="mb-3">
            <div className="tab-container inline-flex">
              <button
                type="button"
                onClick={() => handleChange('yieldMode', 'itemized')}
                className={`tab-item ${formData.yieldMode === 'itemized' ? 'tab-active' : ''}`}
              >
                Itemized
              </button>
              <button
                type="button"
                onClick={() => handleChange('yieldMode', 'net')}
                className={`tab-item ${formData.yieldMode === 'net' ? 'tab-active' : ''}`}
              >
                Simple Net
              </button>
            </div>
          </div>

          {formData.yieldMode === 'itemized' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-2">
              <div>
                <label className="label-base">Gross Rental Yield</label>
                <div className="relative">
                  <input
                    type="number"
                    value={formData.grossRentalYield}
                    onChange={(e) => handleChange('grossRentalYield', e.target.value)}
                    className="input-base pr-8"
                    step="0.1"
                    min="0"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--ink-tertiary)] text-sm">%</span>
                </div>
              </div>

              <div>
                <label className="label-base">Property Tax Rate</label>
                <div className="relative">
                  <input
                    type="number"
                    value={formData.propertyTaxRate}
                    onChange={(e) => handleChange('propertyTaxRate', e.target.value)}
                    className="input-base pr-8"
                    step="0.1"
                    min="0"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--ink-tertiary)] text-sm">%</span>
                </div>
              </div>

              <div>
                <label className="label-base">Maintenance Rate</label>
                <div className="relative">
                  <input
                    type="number"
                    value={formData.maintenanceRate}
                    onChange={(e) => handleChange('maintenanceRate', e.target.value)}
                    className="input-base pr-8"
                    step="0.1"
                    min="0"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--ink-tertiary)] text-sm">%</span>
                </div>
              </div>

              <div>
                <label className="label-base">Insurance Rate</label>
                <div className="relative">
                  <input
                    type="number"
                    value={formData.insuranceRate}
                    onChange={(e) => handleChange('insuranceRate', e.target.value)}
                    className="input-base pr-8"
                    step="0.1"
                    min="0"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--ink-tertiary)] text-sm">%</span>
                </div>
              </div>

              <div>
                <label className="label-base">Management Fee</label>
                <div className="relative">
                  <input
                    type="number"
                    value={formData.managementFeeRate}
                    onChange={(e) => handleChange('managementFeeRate', e.target.value)}
                    className="input-base pr-8"
                    step="0.1"
                    min="0"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--ink-tertiary)] text-sm">%</span>
                </div>
              </div>

              <div>
                <label className="label-base">Vacancy Rate</label>
                <div className="relative">
                  <input
                    type="number"
                    value={formData.vacancyRate}
                    onChange={(e) => handleChange('vacancyRate', e.target.value)}
                    className="input-base pr-8"
                    step="0.1"
                    min="0"
                    max="100"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--ink-tertiary)] text-sm">%</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="max-w-xs">
              <label className="label-base">Net Rental Yield</label>
              <div className="relative">
                <input
                  type="number"
                  value={formData.netRentalYield}
                  onChange={(e) => handleChange('netRentalYield', e.target.value)}
                  className="input-base pr-8"
                  step="0.1"
                  min="0"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--ink-tertiary)] text-sm">%</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Info Alert - Compact */}
      <div className="flex items-start gap-2 p-2.5 glass-panel-subtle rounded-lg">
        <AlertCircle className="w-3.5 h-3.5 text-[var(--accent-primary)] mt-0.5 shrink-0" />
        <p className="text-[10px] text-[var(--ink-tertiary)] leading-relaxed">
          Property value = 5X initial cash. Closing costs financed via mortgage.
        </p>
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

export default CalculatorForm;
