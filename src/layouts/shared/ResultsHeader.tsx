import React from 'react';
import { Share2, Bookmark, Download, Check } from 'lucide-react';

interface ResultsHeaderProps {
  currentYears: number;
  onShare: () => void;
  onSave: () => void;
  onDownload: () => void;
  shareCopied: boolean;
}

const ResultsHeader: React.FC<ResultsHeaderProps> = ({
  currentYears,
  onShare,
  onSave,
  onDownload,
  shareCopied,
}) => {
  return (
    <div className="flex items-center justify-between gap-3 mb-2">
      <div className="flex items-center gap-3">
        <div className="w-1 h-10 rounded-full" style={{ background: 'linear-gradient(to bottom, var(--accent-primary), var(--accent-secondary), transparent)' }}></div>
        <div>
          <h2 className="text-lg font-bold text-[var(--ink-primary)] tracking-tight">Projection Results</h2>
          <p className="text-[11px] text-[var(--ink-tertiary)]">{currentYears}-year financial outlook</p>
        </div>
      </div>
      <div className="flex gap-2">
        <button
          onClick={onShare}
          className={`btn-ghost h-8 px-2 relative overflow-hidden transition-all duration-300 ${
            shareCopied
              ? 'bg-[var(--success-soft)] border border-[var(--success)]/30 text-[var(--success)] scale-95'
              : ''
          }`}
          title={shareCopied ? "Link copied!" : "Copy share link"}
        >
          {shareCopied ? (
            <Check className="w-3.5 h-3.5 animate-[scale-interactive_0.3s_ease-out]" />
          ) : (
            <Share2 className="w-3.5 h-3.5" />
          )}
          {shareCopied && (
            <span className="absolute inset-0 rounded-md border-2 border-[var(--success)] opacity-0 animate-[pulse-ring_0.6s_ease-out]"></span>
          )}
        </button>
        <button onClick={onSave} className="btn-secondary h-8 px-3 text-xs">
          <Bookmark className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Save</span>
        </button>
        <button onClick={onDownload} className="btn-primary h-8 px-3 text-xs">
          <Download className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">PDF</span>
        </button>
      </div>
    </div>
  );
};

export default ResultsHeader;
