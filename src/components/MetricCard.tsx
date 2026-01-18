import React, { useEffect, useRef, useState } from 'react';

interface MetricCardProps {
  icon: React.ElementType;
  title: string;
  value: React.ReactNode;
  subtitle: string;
  accent?: 'blue' | 'green' | 'amber';
  children?: React.ReactNode;
  delay?: number;
}

const MetricCard: React.FC<MetricCardProps> = ({
  icon: Icon,
  title,
  value,
  subtitle,
  accent = 'blue',
  children,
  delay = 0
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => setIsVisible(true), delay * 100);
        }
      },
      { threshold: 0.1 }
    );

    if (cardRef.current) {
      observer.observe(cardRef.current);
    }

    return () => observer.disconnect();
  }, [delay]);

  const accentColors = {
    blue: {
      icon: 'text-[var(--accent-primary)]',
      bg: 'bg-[var(--accent-primary)]/10',
      border: 'border-[var(--accent-primary)]/20',
      glow: 'rgba(79, 143, 234, 0.4)',
      gradient: 'from-[var(--accent-primary)]/20 to-transparent',
    },
    green: {
      icon: 'text-[var(--success)]',
      bg: 'bg-[var(--success)]/10',
      border: 'border-[var(--success)]/20',
      glow: 'rgba(52, 199, 123, 0.4)',
      gradient: 'from-[var(--success)]/20 to-transparent',
    },
    amber: {
      icon: 'text-[var(--warning)]',
      bg: 'bg-[var(--warning)]/10',
      border: 'border-[var(--warning)]/20',
      glow: 'rgba(245, 158, 11, 0.4)',
      gradient: 'from-[var(--warning)]/20 to-transparent',
    },
  };

  const colors = accentColors[accent];

  return (
    <div
      ref={cardRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`
        relative overflow-hidden rounded-2xl p-5 sm:p-6
        bg-gradient-to-br from-[var(--bg-card)] to-[var(--bg-elevated)]
        border border-[var(--border-subtle)]
        transition-all duration-500 ease-out cursor-default
        hover:border-[var(--border-emphasis)]
        ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}
      `}
      style={{
        boxShadow: isHovered
          ? `0 20px 40px rgba(0,0,0,0.3), 0 0 60px ${colors.glow}`
          : '0 4px 20px rgba(0,0,0,0.2)',
        transform: isHovered ? 'translateY(-4px) scale(1.01)' : 'translateY(0) scale(1)',
      }}
    >
      {/* Animated gradient background */}
      <div
        className={`absolute inset-0 bg-gradient-to-br ${colors.gradient} opacity-0 transition-opacity duration-500`}
        style={{ opacity: isHovered ? 0.5 : 0 }}
      />

      {/* Shine effect on hover */}
      <div
        className="absolute inset-0 opacity-0 transition-opacity duration-300"
        style={{
          background: 'linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.03) 45%, rgba(255,255,255,0.05) 50%, rgba(255,255,255,0.03) 55%, transparent 60%)',
          opacity: isHovered ? 1 : 0,
        }}
      />

      {/* Top accent line */}
      <div
        className={`absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-current to-transparent ${colors.icon} transition-opacity duration-300`}
        style={{ opacity: isHovered ? 0.6 : 0 }}
      />

      {/* Content */}
      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center gap-3 mb-4">
          <div
            className={`
              relative w-10 h-10 sm:w-11 sm:h-11 rounded-xl ${colors.bg} ${colors.border} border
              flex items-center justify-center transition-all duration-300
            `}
            style={{
              transform: isHovered ? 'scale(1.1) rotate(-5deg)' : 'scale(1) rotate(0deg)',
              boxShadow: isHovered ? `0 8px 20px ${colors.glow}` : 'none',
            }}
          >
            <Icon className={`w-5 h-5 ${colors.icon} transition-transform duration-300`} />
            {/* Pulse ring on hover */}
            {isHovered && (
              <div
                className={`absolute inset-0 rounded-xl ${colors.border} border-2 animate-ping`}
                style={{ animationDuration: '1.5s' }}
              />
            )}
          </div>
          <span className="text-[10px] sm:text-micro text-[var(--ink-tertiary)] uppercase tracking-wider font-semibold">
            {title}
          </span>
        </div>

        {/* Value with animated reveal */}
        <div
          className={`
            text-2xl sm:text-3xl font-bold text-[var(--ink-primary)] tracking-tight font-tabular mb-1
            transition-all duration-300
          `}
          style={{
            textShadow: isHovered ? '0 0 30px rgba(255,255,255,0.1)' : 'none',
          }}
        >
          {value}
        </div>

        {/* Optional children (for progress bars, etc) */}
        {children}

        {/* Subtitle */}
        <div className="text-[11px] sm:text-caption text-[var(--ink-faint)] mt-2 transition-colors duration-300">
          {subtitle}
        </div>
      </div>

      {/* Bottom decorative element */}
      <div
        className={`absolute bottom-0 left-1/2 -translate-x-1/2 w-1/2 h-px bg-gradient-to-r from-transparent ${colors.icon} to-transparent transition-opacity duration-300`}
        style={{ opacity: isHovered ? 0.3 : 0 }}
      />
    </div>
  );
};

export default MetricCard;
