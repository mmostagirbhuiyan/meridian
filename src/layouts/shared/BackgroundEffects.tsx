import React from 'react';

const BackgroundEffects: React.FC = () => {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none">
      {/* Primary aurora orb - blue */}
      <div className="absolute -top-[20%] -right-[10%] w-[900px] h-[900px] rounded-full blur-[180px]"
        style={{
          background: 'radial-gradient(circle, rgba(91, 141, 239, 0.14) 0%, rgba(139, 92, 246, 0.06) 50%, transparent 70%)',
          animation: 'orb-drift-1 25s ease-in-out infinite',
        }}
      />
      {/* Secondary orb - violet */}
      <div className="absolute -bottom-[15%] -left-[10%] w-[800px] h-[800px] rounded-full blur-[160px]"
        style={{
          background: 'radial-gradient(circle, rgba(139, 92, 246, 0.10) 0%, rgba(91, 141, 239, 0.05) 50%, transparent 70%)',
          animation: 'orb-drift-2 30s ease-in-out infinite',
        }}
      />
      {/* Accent orb - warm teal */}
      <div className="absolute top-[40%] left-[30%] w-[600px] h-[600px] rounded-full blur-[200px]"
        style={{
          background: 'radial-gradient(circle, rgba(52, 211, 153, 0.06) 0%, transparent 60%)',
          animation: 'orb-drift-3 35s ease-in-out infinite',
        }}
      />
      {/* Subtle grid pattern with breathing animation */}
      <div className="absolute inset-0"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)`,
          backgroundSize: '80px 80px',
          animation: 'grid-breathe 8s ease-in-out infinite',
        }}
      />
      {/* Noise texture overlay */}
      <div className="absolute inset-0 noise-overlay" />
    </div>
  );
};

export default BackgroundEffects;
