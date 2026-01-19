import React, { useEffect, useState } from 'react';
import { X, Info } from 'lucide-react';

interface Action {
  label: string;
  onClick: () => void;
  primary?: boolean;
}

interface ToastProps {
  message: string;
  actions: Action[];
  onClose: () => void;
}

const Toast: React.FC<ToastProps> = ({ message, actions, onClose }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Trigger enter animation
    const timer = setTimeout(() => setIsVisible(true), 10);
    return () => clearTimeout(timer);
  }, []);

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(onClose, 200);
  };

  const handleAction = (action: Action) => {
    setIsVisible(false);
    setTimeout(() => action.onClick(), 200);
  };

  return (
    <>
      {/* Backdrop - subtle on desktop, more visible on mobile */}
      <div
        className={`fixed inset-0 z-[60] bg-black/20 backdrop-blur-[2px] transition-opacity duration-200 ${
          isVisible ? 'opacity-100' : 'opacity-0'
        }`}
        onClick={handleClose}
      />

      {/* Alert Dialog */}
      <div
        className={`fixed z-[70] transition-all duration-300 ease-out
          /* Mobile: full width at bottom */
          bottom-0 left-0 right-0
          /* Desktop: centered modal */
          sm:bottom-auto sm:left-1/2 sm:right-auto sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2
          ${isVisible
            ? 'opacity-100 translate-y-0 sm:translate-y-[-50%] sm:scale-100'
            : 'opacity-0 translate-y-full sm:translate-y-[-45%] sm:scale-95'
          }`}
      >
        <div className="glass-panel-elevated mx-0 sm:mx-4 rounded-t-2xl sm:rounded-2xl overflow-hidden shadow-2xl max-w-md sm:w-[400px]">
          {/* Header */}
          <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[var(--accent-primary)]/10 flex items-center justify-center flex-shrink-0">
              <Info className="w-4 h-4 text-[var(--accent-primary)]" />
            </div>
            <span className="text-sm font-medium text-[var(--ink-primary)] flex-1">{message}</span>
            <button
              onClick={handleClose}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--ink-faint)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)] transition-all"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Actions */}
          <div className="p-4 flex flex-col-reverse sm:flex-row gap-2 sm:justify-end bg-[var(--bg-soft)]/50">
            {actions.map((action, index) => (
              <button
                key={action.label}
                onClick={() => handleAction(action)}
                className={`
                  h-10 px-5 rounded-xl text-sm font-medium transition-all
                  ${action.primary
                    ? 'bg-[var(--accent-primary)] text-white hover:bg-[var(--accent-primary)]/90 shadow-lg shadow-[var(--accent-primary)]/25'
                    : 'bg-[var(--bg-elevated)] text-[var(--ink-secondary)] border border-[var(--border-default)] hover:border-[var(--border-emphasis)] hover:text-[var(--ink-primary)]'
                  }
                  ${!action.primary ? 'sm:order-first' : ''}
                `}
              >
                {action.label}
              </button>
            ))}
          </div>

          {/* Safe area for mobile */}
          <div className="h-[env(safe-area-inset-bottom)] bg-[var(--bg-soft)]/50 sm:hidden" />
        </div>
      </div>
    </>
  );
};

export default Toast;
