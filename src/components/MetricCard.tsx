import React from 'react';

interface MetricCardProps {
  icon: React.ElementType;
  title: string;
  value: React.ReactNode;
  subtitle: string;
  gradient?: string; // keeping it for compatibility but will ignore or use subtly
  children?: React.ReactNode;
}

const MetricCard: React.FC<MetricCardProps> = ({ icon: Icon, title, value, subtitle, children }) => {
  return (
    <div className="group relative overflow-hidden bg-slate-900/50 backdrop-blur-sm border border-white/5 rounded-2xl p-6 transition-all duration-300 hover:border-indigo-500/30 hover:bg-slate-800/60 hover:shadow-lg hover:shadow-indigo-500/10">
      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
        <Icon className="w-16 h-16 text-indigo-500 -mr-4 -mt-4 transform rotate-12" />
      </div>

      <div className="relative z-10">
        <div className="flex items-start gap-3 mb-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center text-indigo-400 group-hover:text-indigo-300 group-hover:bg-indigo-500/30 transition-colors shrink-0">
            <Icon className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-medium text-slate-400">{title}</h3>
        </div>

        <div className="text-2xl font-bold text-white tracking-tight mb-1">{value}</div>
        {children}
        <div className="text-xs text-slate-500 mt-1">{subtitle}</div>
      </div>
    </div>
  );
};

export default MetricCard;
