import React from 'react';

interface MetricCardProps {
  icon: React.ElementType;
  title: string;
  value: React.ReactNode;
  subtitle: string;
  gradient: string;
  children?: React.ReactNode;
}

const MetricCard: React.FC<MetricCardProps> = ({ icon: Icon, title, value, subtitle, gradient, children }) => {
  return (
    <div
      className="backdrop-blur-md border border-white/20 rounded-2xl p-6 shadow-sm"
      style={{
        background:
          'linear-gradient(135deg, rgba(255,255,255,0.25) 0%, rgba(148,163,184,0.15) 40%, rgba(51,65,85,0.1) 70%, rgba(30,41,59,0.3) 100%)',
      }}
    >
      <div className="flex items-center gap-3 mb-2">
        <div className={`w-10 h-10 bg-gradient-to-br ${gradient} rounded-xl flex items-center justify-center shadow-lg`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        <h3 className="text-sm font-medium text-slate-200">{title}</h3>
      </div>
      <div className="text-3xl font-bold text-white">{value}</div>
      {children}
      <div className="text-xs text-slate-300 mt-1">{subtitle}</div>
    </div>
  );
};

export default MetricCard;
