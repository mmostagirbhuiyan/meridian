import React from 'react';
import { Layers, Bookmark } from 'lucide-react';
import ThemeToggle from '../../components/ThemeToggle';

interface LayoutHeaderProps {
  savedPlansCount: number;
  onShowPlans: () => void;
  extraActions?: React.ReactNode;
}

const LayoutHeader: React.FC<LayoutHeaderProps> = ({ savedPlansCount, onShowPlans, extraActions }) => {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-16 sm:h-[72px]">
      <div className="absolute inset-0 bg-[var(--bg-base)]/80 backdrop-blur-3xl border-b border-[var(--border-subtle)]">
        <div className="absolute inset-0 bg-gradient-to-r from-[var(--accent-primary)]/[0.03] via-transparent to-[var(--accent-secondary)]/[0.02]" />
      </div>
      <div className="relative h-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-3 group cursor-pointer">
          <div className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-[14px] flex items-center justify-center transition-all duration-400 group-hover:scale-105"
            style={{
              background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
              boxShadow: '0 4px 24px rgba(91, 141, 239, 0.25), inset 0 1px 0 rgba(255,255,255,0.2)',
            }}>
            <Layers className="w-5 h-5 sm:w-[22px] sm:h-[22px] text-white transition-transform duration-400 group-hover:rotate-12" />
          </div>
          <div className="hidden sm:block">
            <div className="text-[15px] font-bold text-[var(--ink-primary)] tracking-tight transition-colors group-hover:text-[var(--accent-primary)]">
              Meridian
            </div>
            <div className="text-[10px] text-[var(--ink-faint)] uppercase tracking-[0.15em] font-medium">
              Wealth Planning
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3">
          {extraActions}
          <ThemeToggle />
          <button
            onClick={onShowPlans}
            className="group relative flex items-center gap-2 h-10 px-4 sm:px-5 rounded-xl bg-[var(--bg-elevated)]/60 backdrop-blur-xl border border-[var(--border-default)] text-sm font-medium text-[var(--ink-secondary)] transition-all duration-300 hover:border-[var(--accent-primary)]/30 hover:text-[var(--ink-primary)] hover:shadow-lg"
          >
            <Bookmark className="w-4 h-4 transition-transform duration-300 group-hover:scale-110" />
            <span className="hidden sm:inline">Saved Plans</span>
            {savedPlansCount > 0 && (
              <span className="flex items-center justify-center min-w-[22px] h-[22px] px-1.5 rounded-full text-white text-[11px] font-bold"
                style={{
                  background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
                  boxShadow: '0 2px 12px rgba(91, 141, 239, 0.4)',
                }}>
                {savedPlansCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};

export default LayoutHeader;
