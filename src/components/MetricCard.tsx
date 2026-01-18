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
        relative overflow-hidden rounded-xl p-3
        bg-gradient-to-br from-[var(--bg-card)] to-[var(--bg-elevated)]
        border border-[var(--border-subtle)]
        transition-all duration-300 ease-out cursor-default
        hover:border-[var(--border-emphasis)]
        ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}
      `}
      style={{
        boxShadow: isHovered
          ? '0 8px 20px rgba(0,0,0,0.2), 0 0 20px rgba(255,255,255,0.05)'
          : '0 2px 10px rgba(0,0,0,0.15)',
      }}
    >
      {/* Top accent line - subtle, monochromatic */}
      <div
        className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[var(--border-default)] to-transparent"
        style={{ opacity: 0.5 }}
      />

      {/* Content - Compact */}
      <div className="relative z-10">
        {/* Icon + Title row */}
        <div className="flex items-center gap-2 mb-2">
          <div className="w-7 h-7 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-default)] flex items-center justify-center">
            <Icon className="w-3.5 h-3.5 text-[var(--ink-tertiary)]" />
          </div>
          <span className="text-[9px] text-[var(--ink-tertiary)] uppercase tracking-wider font-medium truncate">
            {title}
          </span>
        </div>

        {/* Value - highlight with accent only for exceptional states */}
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

        {/* Progress bar - monochromatic, highlight only for exceptional */}
        <div className="w-full h-1 bg-[var(--bg-input)] rounded-full overflow-hidden mb-1">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              highlight ? 'bg-[var(--accent-primary)]' : 'bg-[var(--ink-tertiary)]'
            }`}
            style={{ width: `${progress !== undefined ? Math.min(100, progress) : 100}%`, opacity: progress !== undefined ? 0.6 : 0.3 }}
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
