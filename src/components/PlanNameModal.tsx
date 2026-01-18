import React, { useState } from 'react';
import { Bookmark, X } from 'lucide-react';

interface Props {
  open: boolean;
  onSave: (name: string) => void;
  onClose: () => void;
}

const PlanNameModal: React.FC<Props> = ({ open, onSave, onClose }) => {
  const [name, setName] = useState('');

  const handleSave = () => {
    const trimmed = name.trim();
    if (trimmed) {
      onSave(trimmed);
      setName('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSave();
    }
    if (e.key === 'Escape') {
      onClose();
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade-in"
      />

      {/* Modal */}
      <div className="relative glass-panel-elevated rounded-[var(--radius-2xl)] p-8 w-full max-w-md animate-slide-up">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-lg flex items-center justify-center text-[var(--ink-tertiary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-[var(--accent-primary)]/10 border border-[var(--accent-primary)]/20 flex items-center justify-center">
            <Bookmark className="w-6 h-6 text-[var(--accent-primary)]" />
          </div>
          <div>
            <h3 className="text-title text-[var(--ink-primary)]">Save Plan</h3>
            <p className="text-caption text-[var(--ink-tertiary)]">Give your scenario a name</p>
          </div>
        </div>

        {/* Input */}
        <div className="mb-6">
          <label className="label-base">Plan Name</label>
          <input
            autoFocus
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="e.g., Aggressive Growth Strategy"
            className="input-base"
          />
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button onClick={onClose} className="btn-secondary flex-1 h-11">
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!name.trim()}
            className="btn-primary flex-1 h-11 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Save Plan
          </button>
        </div>
      </div>
    </div>
  );
};

export default PlanNameModal;
