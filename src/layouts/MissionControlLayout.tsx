import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Building2, TrendingUp, BarChart3, Shield, Target, Flame, GitBranch, Bot, Activity, DollarSign, Percent, PanelLeftClose, PanelLeftOpen, Lock, Unlock, SlidersHorizontal } from 'lucide-react';
import { ContentSlots, CalculatorType, AnalysisTab } from './types';

interface Props { slots: ContentSlots; }

const calcIcons: { type: CalculatorType; icon: React.ElementType; label: string }[] = [
  { type: 'reit', icon: Building2, label: 'REIT' },
  { type: 'roth', icon: TrendingUp, label: 'Roth' },
  { type: 'k401', icon: Shield, label: '401k' },
  { type: 'brokerage', icon: BarChart3, label: 'Brokerage' },
  { type: 'hsa', icon: Target, label: 'HSA' },
];

const analysisIcons: { tab: AnalysisTab; icon: React.ElementType; label: string }[] = [
  { tab: 'chart', icon: TrendingUp, label: 'Growth' },
  { tab: 'table', icon: BarChart3, label: 'Data' },
  { tab: 'fire', icon: Flame, label: 'FIRE' },
  { tab: 'risk', icon: Shield, label: 'Risk' },
  { tab: 'scenarios', icon: GitBranch, label: 'Scenarios' },
  { tab: 'goals', icon: Target, label: 'Goals' },
  { tab: 'ai', icon: Bot, label: 'AI' },
];

function formatCompact(val: number): string {
  if (val >= 1000000) return `$${(val / 1000000).toFixed(1)}M`;
  if (val >= 1000) return `$${(val / 1000).toFixed(0)}K`;
  return `$${val.toFixed(0)}`;
}

const MissionControlLayout: React.FC<Props> = ({ slots }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarLocked, setSidebarLocked] = useState(false);
  const [mobileShowForm, setMobileShowForm] = useState(true);
  const {
    header, backgroundEffects, calculatorForm, summaryCards, results,
    calculatorType, analysisTab, setCalculatorType, setAnalysisTab,
    calculatorMeta, comparisonSection, aggregateSection, footer,
    planSidebar, printReports, toasts, modals, resultsHeader, emptyState,
    comparePlans, aggregateResult, renderAnalysisContent,
  } = slots;

  // Auto-collapse sidebar whenever a calculation completes (tracked via calcCount).
  const prevCalcCountRef = useRef(slots.calcCount);
  useEffect(() => {
    if (slots.calcCount > 0 && slots.calcCount !== prevCalcCountRef.current) {
      prevCalcCountRef.current = slots.calcCount;
      if (!sidebarLocked) {
        setSidebarOpen(false);
      }
      setMobileShowForm(false);
    }
  }, [slots.calcCount, sidebarLocked]);

  // Keyboard shortcut: press 'E' to toggle the form sidebar (only when not typing in an input)
  const toggleSidebar = useCallback(() => setSidebarOpen(prev => !prev), []);
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'e' || e.key === 'E') {
        const tag = (e.target as HTMLElement).tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target as HTMLElement).isContentEditable) return;
        e.preventDefault();
        toggleSidebar();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [toggleSidebar]);

  const sidebarWidth = sidebarOpen ? 380 : 0;
  const iconSidebarWidth = 60;
  const totalLeftOffset = iconSidebarWidth + sidebarWidth;

  // Track desktop breakpoint for inline style application
  const [isDesktop, setIsDesktop] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    setIsDesktop(mq.matches);
    const handler = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  return (
    <div className="min-h-screen bg-[var(--bg-base)] text-[var(--ink-primary)] overflow-x-hidden">
      {header}
      {planSidebar}
      {backgroundEffects}

      <div className="pt-16 sm:pt-[72px]">
        {/* Icon Sidebar - Desktop (60px fixed) */}
        <div className="hidden lg:flex flex-col w-[60px] fixed left-0 top-16 sm:top-[72px] bottom-0 z-40 bg-[var(--bg-soft)]/80 backdrop-blur-xl border-r border-[var(--border-subtle)]">
          <div className="flex-1 flex flex-col items-center py-3 gap-1">
            {/* Calculator type icons */}
            {calcIcons.map(({ type, icon: Icon, label }) => (
              <div key={type} className="relative group">
                <button
                  onClick={() => { setCalculatorType(type); setSidebarOpen(true); }}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 ${
                    calculatorType === type
                      ? 'bg-[var(--accent-primary)]/15 text-[var(--accent-primary)]'
                      : 'text-[var(--ink-tertiary)] hover:text-[var(--ink-secondary)] hover:bg-[var(--bg-elevated)]'
                  }`}
                >
                  <Icon className="w-4.5 h-4.5" />
                </button>
                <div className="absolute left-full top-1/2 -translate-y-1/2 ml-2 px-2.5 py-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-default)] text-[11px] font-medium text-[var(--ink-primary)] whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-150 shadow-lg z-50">
                  {calculatorMeta[type].title}
                </div>
              </div>
            ))}

            {/* Separator */}
            <div className="w-6 h-px bg-[var(--border-default)] my-2" />

            {/* Analysis icons */}
            {results && analysisIcons.map(({ tab, icon: Icon, label }) => (
              <div key={tab} className="relative group">
                <button
                  onClick={() => setAnalysisTab(tab)}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 ${
                    analysisTab === tab
                      ? 'bg-[var(--accent-primary)]/15 text-[var(--accent-primary)]'
                      : 'text-[var(--ink-tertiary)] hover:text-[var(--ink-secondary)] hover:bg-[var(--bg-elevated)]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </button>
                <div className="absolute left-full top-1/2 -translate-y-1/2 ml-2 px-2.5 py-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-default)] text-[11px] font-medium text-[var(--ink-primary)] whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-150 shadow-lg z-50">
                  {label}
                </div>
              </div>
            ))}
          </div>

          {/* Form sidebar toggle */}
          <div className="pb-4 flex flex-col items-center gap-1 relative group">
            <button
              onClick={toggleSidebar}
              className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 ${
                sidebarOpen
                  ? 'bg-[var(--accent-primary)]/15 text-[var(--accent-primary)]'
                  : 'bg-[var(--bg-elevated)] border border-[var(--border-default)] text-[var(--ink-tertiary)] hover:text-[var(--ink-primary)] hover:border-[var(--accent-primary)]/30'
              }`}
            >
              {sidebarOpen ? <PanelLeftClose className="w-4 h-4" /> : <PanelLeftOpen className="w-4 h-4" />}
            </button>
            <span className="text-[8px] text-[var(--ink-muted)] font-medium tracking-wider uppercase">Form</span>
            <div className="absolute left-full top-1/2 -translate-y-1/2 ml-2 px-2.5 py-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-default)] text-[11px] font-medium text-[var(--ink-primary)] whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-150 shadow-lg z-50">
              {sidebarOpen ? 'Hide' : 'Show'} form
              <span className="ml-1.5 text-[var(--ink-muted)] text-[10px]">E</span>
            </div>
          </div>
        </div>

        {/* Left Form Sidebar - Desktop (380px, next to icon sidebar) */}
        <div
          className="hidden lg:block fixed top-16 sm:top-[72px] bottom-0 z-30 bg-[var(--bg-base)]/95 backdrop-blur-2xl border-r border-[var(--border-subtle)] overflow-y-auto transition-all duration-200"
          style={{
            left: iconSidebarWidth,
            width: sidebarOpen ? 380 : 0,
            opacity: sidebarOpen ? 1 : 0,
            pointerEvents: sidebarOpen ? 'auto' : 'none',
          }}
        >
          <div className="w-[380px]">
            <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border-subtle)] sticky top-0 bg-[var(--bg-base)]/95 backdrop-blur-2xl z-10">
              <div>
                <div className="text-sm font-semibold text-[var(--ink-primary)]">{calculatorMeta[calculatorType].title}</div>
                <div className="text-[10px] text-[var(--ink-tertiary)]">{calculatorMeta[calculatorType].subtitle}</div>
              </div>
              <button
                onClick={() => setSidebarLocked(prev => !prev)}
                className={`h-7 w-7 rounded-lg flex items-center justify-center transition-all duration-200 ${
                  sidebarLocked
                    ? 'bg-[var(--accent-primary)]/15 text-[var(--accent-primary)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-secondary)] hover:bg-[var(--bg-elevated)]'
                }`}
                title={sidebarLocked ? 'Sidebar locked open — click to unlock' : 'Lock sidebar open for scenario comparison'}
              >
                {sidebarLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
              </button>
            </div>
            <div className="p-4">
              {calculatorForm}
            </div>
          </div>
        </div>

        {/* Main Area */}
        <div
          className="transition-all duration-200 min-h-screen"
          style={isDesktop ? {
            marginLeft: totalLeftOffset,
            width: `calc(100% - ${totalLeftOffset}px)`,
          } : {}}
        >
          {/* KPI Bar - Desktop */}
          {results && (
            <div className="hidden lg:flex sticky top-16 sm:top-[72px] z-30 h-10 bg-[var(--bg-soft)]/80 backdrop-blur-xl border-b border-[var(--border-subtle)] items-center px-4 gap-6 overflow-x-auto scrollbar-hide">
              <div className="flex items-center gap-1.5 text-xs whitespace-nowrap">
                <DollarSign className="w-3 h-3 text-[var(--accent-primary)]" />
                <span className="text-[var(--ink-tertiary)]">Value</span>
                <span className="font-semibold text-[var(--ink-primary)] font-tabular">{formatCompact(results.portfolioValue)}</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs whitespace-nowrap">
                <Percent className="w-3 h-3 text-[var(--success)]" />
                <span className="text-[var(--ink-tertiary)]">ROI</span>
                <span className="font-semibold text-[var(--success)] font-tabular">{results.roi.toFixed(1)}%</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs whitespace-nowrap">
                <Activity className="w-3 h-3 text-[var(--accent-secondary)]" />
                <span className="text-[var(--ink-tertiary)]">Multiple</span>
                <span className="font-semibold text-[var(--ink-primary)] font-tabular">{results.equityMultiple.toFixed(2)}x</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs whitespace-nowrap">
                <TrendingUp className="w-3 h-3 text-[var(--accent-primary)]" />
                <span className="text-[var(--ink-tertiary)]">Annual</span>
                <span className="font-semibold text-[var(--ink-primary)] font-tabular">{results.annualizedReturn.toFixed(1)}%</span>
              </div>
            </div>
          )}

          {/* Content */}
          <div className="relative">
            <div className="px-4 sm:px-6 pt-6 pb-20 lg:pb-6">

              {/* ===== MOBILE / TABLET CONTENT ===== */}
              <div className="lg:hidden min-w-0 max-w-full overflow-hidden">
                {/* Mobile form (toggleable) */}
                {mobileShowForm && (
                  <div className="mb-6">
                    <div className="glass-panel-elevated rounded-2xl overflow-hidden p-4">
                      {calculatorForm}
                    </div>
                  </div>
                )}

                {/* Mobile results */}
                {results ? (
                  <div className="space-y-4 min-w-0 max-w-full">
                    {resultsHeader}
                    <div className="mb-4">{summaryCards}</div>

                    {/* Mobile analysis tab bar */}
                    <div className="relative">
                      <div className="flex gap-1 overflow-x-auto scrollbar-hide pb-2 -mx-1 px-1 pr-6">
                        {analysisIcons.map(({ tab, icon: Icon, label }) => (
                          <button
                            key={tab}
                            onClick={() => setAnalysisTab(tab)}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                              analysisTab === tab
                                ? 'bg-[var(--accent-primary)]/15 text-[var(--accent-primary)]'
                                : 'text-[var(--ink-tertiary)] hover:text-[var(--ink-secondary)] hover:bg-[var(--bg-elevated)]'
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5" />
                            {label}
                          </button>
                        ))}
                      </div>
                      {/* Scroll fade hint */}
                      <div className="absolute right-0 top-0 bottom-2 w-8 pointer-events-none bg-gradient-to-l from-[var(--bg-base)] to-transparent" />
                    </div>

                    {/* Analysis content */}
                    <div className="glass-panel rounded-2xl overflow-hidden">
                      <div className="p-4">
                        {renderAnalysisContent(analysisTab)}
                      </div>
                    </div>
                  </div>
                ) : (
                  !mobileShowForm && emptyState
                )}
              </div>

              {/* ===== DESKTOP CONTENT ===== */}
              <div className="hidden lg:block">
                {results ? (
                  <div className="space-y-4">
                    {resultsHeader}
                    <div className="mb-4">{summaryCards}</div>
                    <div className="glass-panel rounded-2xl overflow-hidden">
                      <div className="p-4">
                        {renderAnalysisContent(analysisTab)}
                      </div>
                    </div>
                  </div>
                ) : (
                  emptyState
                )}
              </div>
            </div>

            {comparePlans && comparisonSection}
            {aggregateResult && aggregateSection}
            {footer}
          </div>
        </div>
      </div>

      {/* Mobile Bottom Tab Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-[var(--bg-soft)]/90 backdrop-blur-xl border-t border-[var(--border-subtle)] flex items-center justify-around px-2">
        {calcIcons.map(({ type, icon: Icon, label }) => (
          <button
            key={type}
            onClick={() => { setCalculatorType(type); setMobileShowForm(true); }}
            className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg transition-all ${
              calculatorType === type
                ? 'text-[var(--accent-primary)]'
                : 'text-[var(--ink-tertiary)]'
            }`}
          >
            <Icon className="w-4 h-4" />
            <span className="text-[9px] font-medium">{label}</span>
          </button>
        ))}
        {/* Form toggle on mobile */}
        <button
          onClick={() => setMobileShowForm(prev => !prev)}
          className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg transition-all ${
            mobileShowForm
              ? 'text-[var(--accent-primary)]'
              : 'text-[var(--ink-tertiary)]'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span className="text-[9px] font-medium">Form</span>
        </button>
      </div>

      {printReports}
      {toasts}
      {modals}
    </div>
  );
};

export default MissionControlLayout;
