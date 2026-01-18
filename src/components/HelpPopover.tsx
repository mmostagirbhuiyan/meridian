import React, { useRef, useEffect } from 'react';
import { HelpCircle, X } from 'lucide-react';

interface Props {
  explanation: string;
  presets: number[];
  onSelect: (val: number) => void;
  includeCustom?: boolean;
  onCustom?: () => void;
}

const HelpPopover: React.FC<Props> = ({ explanation, presets, onSelect, includeCustom = false, onCustom }) => {
  const [open, setOpen] = React.useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  return (
    <div className="relative inline-block" ref={popoverRef}>
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="w-5 h-5 rounded-full flex items-center justify-center text-[var(--ink-faint)] hover:text-[var(--ink-secondary)] hover:bg-[var(--bg-elevated)] transition-colors"
      >
        <HelpCircle className="w-3.5 h-3.5" />
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-72 glass-panel-elevated rounded-[var(--radius-lg)] p-4 animate-fade-in shadow-xl">
          {/* Close button */}
          <button
            onClick={() => setOpen(false)}
            className="absolute top-2 right-2 w-6 h-6 rounded-md flex items-center justify-center text-[var(--ink-faint)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>

          <p className="text-caption text-[var(--ink-secondary)] mb-3 pr-6">{explanation}</p>

          {(presets.length > 0 || includeCustom) && (
            <div className="flex gap-2 flex-wrap">
              {presets.map(p => (
                <button
                  key={p}
                  onClick={() => { onSelect(p); setOpen(false); }}
                  className="px-3 py-1.5 text-micro font-medium text-[var(--ink-secondary)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-md hover:border-[var(--accent-primary)]/40 hover:text-[var(--accent-primary)] transition-colors"
                >
                  {p}%
                </button>
              ))}
              {includeCustom && (
                <button
                  onClick={() => {
                    onCustom && onCustom();
                    setOpen(false);
                  }}
                  className="px-3 py-1.5 text-micro font-medium text-[var(--ink-secondary)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-md hover:border-[var(--accent-primary)]/40 hover:text-[var(--accent-primary)] transition-colors"
                >
                  Custom
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default HelpPopover;
