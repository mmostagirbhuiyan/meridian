import React from 'react';
import { X } from 'lucide-react';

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
  return (
    <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50 animate-slide-up">
      <div className="glass-panel-elevated rounded-[var(--radius-xl)] px-5 py-4 flex items-center gap-4 shadow-xl">
        <span className="text-body text-[var(--ink-primary)]">{message}</span>

        <div className="flex items-center gap-2">
          {actions.map(a => (
            <button
              key={a.label}
              onClick={a.onClick}
              className={a.primary ? 'btn-primary h-8 px-4 text-caption' : 'btn-secondary h-8 px-4 text-caption'}
            >
              {a.label}
            </button>
          ))}
        </div>

        <button
          onClick={onClose}
          className="w-6 h-6 rounded-md flex items-center justify-center text-[var(--ink-faint)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)] transition-colors ml-1"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default Toast;
