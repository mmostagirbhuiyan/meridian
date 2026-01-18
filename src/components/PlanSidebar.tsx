import React, { useState } from 'react';
import { X, Check, Layers, Play, Trash2, BarChart2 } from 'lucide-react';
import { Plan } from '../types';

interface Props {
  plans: Plan[];
  open: boolean;
  onClose: () => void;
  onLoad: (plan: Plan) => void;
  onDelete: (name: string) => void;
  onCompare: (a: Plan, b: Plan) => void;
  onAggregate: (plans: Plan[]) => void;
}

const PlanSidebar: React.FC<Props> = ({ plans, open, onClose, onLoad, onDelete, onCompare, onAggregate }) => {
  const [selected, setSelected] = useState<string[]>([]);

  const toggle = (name: string) => {
    setSelected(prev => {
      const exists = prev.includes(name);
      return exists ? prev.filter(n => n !== name) : [...prev, name];
    });
  };

  const handleCompare = () => {
    if (selected.length === 2) {
      const [aName, bName] = selected;
      const a = plans.find(p => p.name === aName);
      const b = plans.find(p => p.name === bName);
      if (a && b) {
        onCompare(a, b);
        onClose();
      }
    }
  };

  const handleAggregate = () => {
    const selectedPlans = selected
      .map(name => plans.find(p => p.name === name))
      .filter((p): p is Plan => !!p);
    if (selectedPlans.length > 0) {
      onAggregate(selectedPlans);
      onClose();
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'reit': return 'REIT';
      case 'roth': return 'Roth IRA';
      case 'k401': return '401(k)';
      case 'brokerage': return 'Brokerage';
      case 'hsa': return 'HSA';
      default: return type;
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        className={`fixed inset-0 z-40 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
      />

      {/* Sidebar Panel */}
      <div
        className={`fixed top-0 right-0 w-96 max-w-full bg-[var(--bg-card)] border-l border-[var(--border-subtle)] z-50 shadow-2xl transform transition-transform duration-300 ease-out flex flex-col ${open ? 'translate-x-0' : 'translate-x-full'}`}
        style={{ height: '100dvh' }}
      >
        {/* Header */}
        <div className="px-6 py-5 flex justify-between items-center border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[var(--accent-primary)]/10 border border-[var(--accent-primary)]/20 flex items-center justify-center">
              <Layers className="w-4 h-4 text-[var(--accent-primary)]" />
            </div>
            <div>
              <h3 className="text-section text-[var(--ink-primary)]">Saved Plans</h3>
              <p className="text-caption text-[var(--ink-tertiary)]">{plans.length} scenario{plans.length !== 1 ? 's' : ''}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--ink-tertiary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Plans List */}
        <div className="flex-1 p-4 space-y-3 overflow-y-auto scrollbar-hide">
          {plans.length === 0 && (
            <div className="text-center py-12">
              <div className="w-16 h-16 rounded-2xl bg-[var(--bg-elevated)] flex items-center justify-center mx-auto mb-4">
                <Layers className="w-8 h-8 text-[var(--ink-faint)]" />
              </div>
              <h4 className="text-body font-medium text-[var(--ink-secondary)] mb-2">No Plans Yet</h4>
              <p className="text-caption text-[var(--ink-tertiary)] max-w-[240px] mx-auto">
                Run a calculation and save it to create scenarios for comparison.
              </p>
            </div>
          )}

          {plans.map(plan => (
            <div
              key={plan.name}
              className={`glass-panel-subtle rounded-[var(--radius-lg)] p-4 transition-all duration-200 ${selected.includes(plan.name) ? 'border-[var(--accent-primary)]/40 bg-[var(--accent-primary)]/5' : ''}`}
            >
              <div className="flex items-start justify-between gap-3 mb-3">
                {/* Checkbox + Name */}
                <label className="flex items-center gap-3 cursor-pointer flex-1 min-w-0">
                  <div className="relative">
                    <input
                      type="checkbox"
                      checked={selected.includes(plan.name)}
                      onChange={() => toggle(plan.name)}
                      className="peer appearance-none w-5 h-5 border border-[var(--border-default)] rounded-md bg-[var(--bg-input)] cursor-pointer checked:bg-[var(--accent-primary)] checked:border-[var(--accent-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/30 transition-colors"
                    />
                    {selected.includes(plan.name) && (
                      <Check className="w-3 h-3 text-white absolute left-1 top-1 pointer-events-none" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-body font-medium text-[var(--ink-primary)] truncate">{plan.name}</div>
                    <div className="text-micro text-[var(--ink-faint)]">{getTypeLabel(plan.calculatorType)}</div>
                  </div>
                </label>
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <button
                  onClick={() => onLoad(plan)}
                  className="btn-ghost flex-1 h-8 text-caption"
                >
                  <Play className="w-3 h-3" />
                  Load
                </button>
                <button
                  onClick={() => onDelete(plan.name)}
                  className="btn-ghost h-8 px-3 text-caption text-[var(--danger)] hover:bg-[var(--danger)]/10"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Footer Actions */}
        <div
          className="p-4 border-t border-[var(--border-subtle)] space-y-3 bg-[var(--bg-soft)]"
          style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 1rem)' }}
        >
          <button
            disabled={selected.length !== 2}
            onClick={handleCompare}
            className="btn-primary w-full h-11 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <BarChart2 className="w-4 h-4" />
            Compare ({selected.length}/2)
          </button>
          <button
            disabled={selected.length === 0}
            onClick={handleAggregate}
            className="btn-secondary w-full h-11 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Layers className="w-4 h-4" />
            Aggregate {selected.length > 0 ? `(${selected.length})` : ''}
          </button>
        </div>
      </div>
    </>
  );
};

export default PlanSidebar;
