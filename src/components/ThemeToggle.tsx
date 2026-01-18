import React from 'react';
import { Sun, Moon, Monitor } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

const ThemeToggle: React.FC = () => {
  const { preference, setPreference } = useTheme();

  const options = [
    {
      value: 'light' as const,
      label: 'Light',
      icon: Sun,
    },
    {
      value: 'system' as const,
      label: 'System',
      icon: Monitor,
    },
    {
      value: 'dark' as const,
      label: 'Dark',
      icon: Moon,
    },
  ];

  return (
    <div
      className="inline-flex items-center p-1 rounded-full bg-[var(--bg-soft)]/80 backdrop-blur-md border border-[var(--border-default)] transition-all duration-300"
      role="radiogroup"
      aria-label="Theme preference"
    >
      {options.map((option) => {
        const isActive = preference === option.value;
        const Icon = option.icon;
        return (
          <button
            key={option.value}
            onClick={() => setPreference(option.value)}
            className={`
              relative flex items-center justify-center w-8 h-8 rounded-full transition-all duration-300 ease-out
              focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/50 focus:ring-offset-1 focus:ring-offset-transparent
              ${isActive
                ? 'bg-[var(--accent-primary)] text-white shadow-lg scale-110'
                : 'text-[var(--ink-tertiary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)]'}
            `}
            aria-checked={isActive}
            role="radio"
            aria-label={option.label}
            title={option.label}
          >
            <Icon className="w-4 h-4" />
          </button>
        );
      })}
    </div>
  );
};

export default ThemeToggle;
