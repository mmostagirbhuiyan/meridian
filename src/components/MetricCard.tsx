import React, { useEffect, useRef, useState } from 'react';

interface MetricCardProps {
  icon: React.ElementType;
  title: string;
  value: React.ReactNode;
  subtitle: string;
  children?: React.ReactNode;
  delay?: number;
  secondaryLabel?: string;
  secondaryValue?: string;
  progress?: number; // 0-100 for progress bar
  highlight?: boolean; // Only true for exceptional/achieved states
}

const MetricCard: React.FC<MetricCardProps> = ({
  icon: Icon,
  title,
  value,
  subtitle,
  children,
  delay = 0,
  secondaryLabel,
  secondaryValue,
  progress,
  highlight = false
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

  return (
    <div
      ref={cardRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`
        card-gradient-border relative overflow-hidden rounded-xl p-3
        bg-gradient-to-br from-[var(--bg-card)] to-[var(--bg-elevated)]
        border border-[var(--border-subtle)]
        transition-all duration-400 ease-out cursor-default
        hover:border-[var(--border-emphasis)]
        ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'}
      `}
      style={{
        transitionDuration: '0.4s',
        transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
        boxShadow: isHovered
          ? '0 12px 28px rgba(0,0,0,0.25), 0 0 24px rgba(91, 141, 239, 0.06)'
          : '0 2px 12px rgba(0,0,0,0.18)',
        transform: isHovered && isVisible ? 'translateY(-3px)' : isVisible ? 'translateY(0)' : 'translateY(12px)',
      }}
    >
      {/* Top accent line - gradient sweep on hover */}
      <div
        className="absolute top-0 left-0 right-0 h-[2px] transition-opacity duration-400"
        style={{
          background: highlight
            ? 'linear-gradient(90deg, transparent, var(--accent-primary), var(--accent-secondary), transparent)'
            : 'linear-gradient(90deg, transparent, var(--border-emphasis), transparent)',
          opacity: isHovered || highlight ? 1 : 0.3,
        }}
      />

      {/* Content */}
      <div className="relative z-10">
        {/* Icon + Title row */}
        <div className="flex items-center gap-2 mb-2">
          <div className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all duration-300 ${
            highlight
              ? ''
              : 'bg-[var(--bg-elevated)] border border-[var(--border-default)]'
          }`}
            style={highlight ? {
              background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
              boxShadow: '0 2px 8px rgba(91, 141, 239, 0.25)',
            } : {}}
          >
            <Icon className={`w-3.5 h-3.5 ${highlight ? 'text-white' : 'text-[var(--ink-tertiary)]'}`} />
          </div>
          <span className="text-[9px] text-[var(--ink-tertiary)] uppercase tracking-wider font-medium truncate">
            {title}
          </span>
        </div>

        {/* Value */}
        <div className={`text-lg font-bold tracking-tight font-tabular mb-2 ${
          highlight ? 'text-[var(--accent-primary)]' : 'text-[var(--ink-primary)]'
        }`}>
          {value}
        </div>

        {/* Optional children */}
        {children}

        {/* Secondary metric row */}
        {secondaryLabel && secondaryValue && (
          <div className="flex items-center justify-between text-[10px] mb-1">
            <span className="text-[var(--ink-tertiary)]">{secondaryLabel}</span>
            <span className="font-medium font-tabular text-[var(--ink-secondary)]">{secondaryValue}</span>
          </div>
        )}

        {/* Progress bar */}
        <div className="w-full h-1 bg-[var(--bg-input)] rounded-full overflow-hidden mb-1">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{
              width: `${progress !== undefined ? Math.min(100, progress) : 100}%`,
              background: highlight
                ? 'linear-gradient(90deg, var(--accent-primary), var(--accent-secondary))'
                : 'var(--ink-tertiary)',
              opacity: progress !== undefined ? (highlight ? 0.8 : 0.5) : 0.25,
            }}
          />
        </div>

        {/* Subtitle */}
        <div className="text-[10px] text-[var(--ink-faint)] truncate">
          {subtitle}
        </div>
      </div>
    </div>
  );
};

export default MetricCard;
