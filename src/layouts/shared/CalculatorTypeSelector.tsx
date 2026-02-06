import React from 'react';
import { ChevronRight } from 'lucide-react';
import { CalculatorType, CalculatorMeta } from '../types';

interface CalculatorTypeSelectorProps {
  calculatorType: CalculatorType;
  onSelect: (type: CalculatorType) => void;
  calculatorMeta: Record<CalculatorType, CalculatorMeta>;
  variant?: 'compact' | 'pills' | 'icons-only';
}

const typeLabels: Record<CalculatorType, { compact: string; full: string }> = {
  reit: { compact: 'REIT', full: 'REIT' },
  roth: { compact: 'Roth', full: 'Roth IRA' },
  k401: { compact: '401k', full: '401(k)' },
  brokerage: { compact: 'Brokerage', full: 'Brokerage' },
  hsa: { compact: 'HSA', full: 'HSA' },
};

const types: CalculatorType[] = ['reit', 'roth', 'k401', 'brokerage', 'hsa'];

const CalculatorTypeSelector: React.FC<CalculatorTypeSelectorProps> = ({
  calculatorType,
  onSelect,
  calculatorMeta,
  variant = 'compact',
}) => {
  if (variant === 'icons-only') {
    return (
      <div className="flex gap-1">
        {types.map((type) => {
          const Icon = calculatorMeta[type].icon;
          const isActive = calculatorType === type;
          return (
            <button
              key={type}
              onClick={() => onSelect(type)}
              className={`w-9 h-9 rounded-lg flex items-center justify-center transition-all duration-300 ${
                isActive
                  ? 'bg-[var(--accent-primary)] text-white shadow-lg'
                  : 'text-[var(--ink-tertiary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--ink-secondary)]'
              }`}
              title={calculatorMeta[type].title}
            >
              <Icon className="w-4 h-4" />
            </button>
          );
        })}
      </div>
    );
  }

  if (variant === 'pills') {
    return (
      <div className="flex flex-wrap gap-2">
        {types.map((type) => {
          const Icon = calculatorMeta[type].icon;
          const isActive = calculatorType === type;
          return (
            <button
              key={type}
              onClick={() => onSelect(type)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                isActive
                  ? 'text-white shadow-lg'
                  : 'bg-[var(--bg-elevated)] text-[var(--ink-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--ink-primary)]'
              }`}
              style={isActive ? {
                background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
                boxShadow: '0 4px 16px rgba(91, 141, 239, 0.3)',
              } : {}}
            >
              <Icon className="w-4 h-4" />
              <span>{typeLabels[type].full}</span>
            </button>
          );
        })}
      </div>
    );
  }

  // compact (sidebar variant)
  return (
    <div className="mb-4">
      <div className="relative">
        <div className="absolute left-0 top-0 bottom-0 w-6 bg-gradient-to-r from-[var(--bg-soft)] to-transparent z-10 pointer-events-none rounded-l-lg opacity-0" />
        <div className="absolute right-0 top-0 bottom-0 w-6 bg-gradient-to-l from-[var(--bg-soft)] to-transparent z-10 pointer-events-none rounded-r-lg" />
        <div className="relative tab-container overflow-x-auto scrollbar-hide backdrop-blur-xl bg-[var(--bg-soft)]/80 border-[var(--border-default)] p-1">
          {types.map((type) => {
            const Icon = calculatorMeta[type].icon;
            const isActive = calculatorType === type;
            return (
              <button
                key={type}
                onClick={() => onSelect(type)}
                className={`
                  tab-item whitespace-nowrap flex items-center gap-1.5
                  transition-all duration-300 relative text-xs py-2 px-3
                  ${isActive ? 'tab-active shadow-lg' : 'hover:bg-[var(--bg-elevated)]/50'}
                `}
              >
                <Icon className={`w-3.5 h-3.5 transition-transform duration-300 ${isActive ? 'scale-110' : ''}`} />
                <span className="font-medium">{typeLabels[type].compact}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const CalculatorTypeSelectorMobile: React.FC<CalculatorTypeSelectorProps> = ({
  calculatorType,
  onSelect,
  calculatorMeta,
}) => {
  return (
    <div className="flex justify-center mb-6">
      <div className="relative max-w-full">
        <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-[var(--bg-base)] to-transparent z-10 pointer-events-none rounded-l-lg" />
        <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-[var(--bg-base)] to-transparent z-10 pointer-events-none rounded-r-lg flex items-center justify-end pr-1">
          <ChevronRight className="w-4 h-4 text-[var(--ink-faint)] animate-pulse" />
        </div>
        <div className="relative tab-container overflow-x-auto scrollbar-hide max-w-full backdrop-blur-xl bg-[var(--bg-soft)]/80 border-[var(--border-default)] px-6">
          {types.map((type) => {
            const Icon = calculatorMeta[type].icon;
            const isActive = calculatorType === type;
            return (
              <button
                key={type}
                onClick={() => onSelect(type)}
                className={`
                  tab-item whitespace-nowrap flex items-center gap-1.5 sm:gap-2
                  transition-all duration-300 relative
                  ${isActive ? 'tab-active shadow-lg' : 'hover:bg-[var(--bg-elevated)]/50'}
                `}
              >
                <Icon className={`w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform duration-300 ${isActive ? 'scale-110' : ''}`} />
                <span className="text-xs sm:text-sm font-medium">{typeLabels[type].full}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default CalculatorTypeSelector;
