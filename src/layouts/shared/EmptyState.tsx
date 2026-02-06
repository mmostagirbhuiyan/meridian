import React from 'react';
import { Activity } from 'lucide-react';

const EmptyState: React.FC = () => {
  return (
    <div className="relative glass-panel rounded-2xl p-14 text-center overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] rounded-full blur-[100px] opacity-[0.06]"
        style={{ background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))' }} />
      <div className="relative">
        <div className="w-20 h-20 mx-auto mb-8 rounded-2xl flex items-center justify-center"
          style={{
            background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
            boxShadow: '0 8px 32px rgba(91, 141, 239, 0.25)',
          }}>
          <Activity className="w-9 h-9 text-white" />
        </div>
        <h3 className="text-xl font-bold text-[var(--ink-primary)] mb-3 tracking-tight">Ready to Calculate</h3>
        <p className="text-sm text-[var(--ink-tertiary)] max-w-md mx-auto leading-relaxed">
          Configure your investment parameters and click "Calculate Projection" to see your personalized financial forecast.
        </p>
        <div className="flex items-center justify-center gap-2 mt-6">
          {[0, 1, 2].map(i => (
            <div key={i} className="w-1.5 h-1.5 rounded-full bg-[var(--ink-faint)]"
              style={{ animation: 'pulse-subtle 2s ease-in-out infinite', animationDelay: `${i * 0.3}s` }} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default EmptyState;
