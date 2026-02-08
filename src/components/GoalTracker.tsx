import React, { useState, useMemo } from 'react';
import { Target, Plus, Trash2, CheckCircle, AlertCircle, Clock, TrendingUp, Palmtree, Home, GraduationCap, Shield, Crosshair, Check } from 'lucide-react';
import { Goal, GoalProgress, calculateGoalProgress, generateMilestones, commonGoals } from '../utils/goalMilestones';
import UniversityRankings from './UniversityRankings';

interface GoalTrackerProps {
  portfolioValue: number;
  annualContribution: number;
  expectedReturn: number; // percentage
}

const GoalTracker: React.FC<GoalTrackerProps> = ({
  portfolioValue,
  annualContribution,
  expectedReturn
}) => {
  const [goals, setGoals] = useState<Goal[]>(() => {
    const saved = localStorage.getItem('financialGoals');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (error) {
        console.error('Failed to parse saved financial goals from localStorage:', error);
        return [];
      }
    }
    return [];
  });

  const [showAddGoal, setShowAddGoal] = useState(false);
  const [newGoal, setNewGoal] = useState({
    name: '',
    targetAmount: 100000,
    category: 'custom' as Goal['category'],
    priority: 'medium' as Goal['priority']
  });

  // Save goals to localStorage
  React.useEffect(() => {
    localStorage.setItem('financialGoals', JSON.stringify(goals));
  }, [goals]);

  const goalProgressList = useMemo(() => {
    return goals.map(goal =>
      calculateGoalProgress(
        goal,
        portfolioValue,
        annualContribution,
        expectedReturn / 100,
        0.15,
        500
      )
    );
  }, [goals, portfolioValue, annualContribution, expectedReturn]);

  const addGoal = () => {
    if (!newGoal.name.trim()) return;

    const goal: Goal = {
      id: Date.now().toString(),
      name: newGoal.name,
      targetAmount: newGoal.targetAmount,
      category: newGoal.category,
      priority: newGoal.priority
    };

    setGoals([...goals, goal]);
    setNewGoal({ name: '', targetAmount: 100000, category: 'custom', priority: 'medium' });
    setShowAddGoal(false);
  };

  const addPresetGoal = (preset: Omit<Goal, 'id'>) => {
    const goal: Goal = {
      ...preset,
      id: Date.now().toString()
    };
    setGoals([...goals, goal]);
  };

  const deleteGoal = (id: string) => {
    setGoals(goals.filter(g => g.id !== id));
  };

  const formatCurrency = (v: number) => {
    if (v >= 1000000) return `$${(v / 1000000).toFixed(1)}M`;
    if (v >= 1000) return `$${(v / 1000).toFixed(0)}K`;
    return `$${v.toFixed(0)}`;
  };

  // Monochromatic status colors - only accent for on-track, neutral for others
  const getStatusColor = (status: GoalProgress['status']) => {
    switch (status) {
      case 'achieved': return 'text-[var(--accent-primary)] bg-[var(--accent-primary)]/10 border-[var(--accent-primary)]/30';
      case 'on-track': return 'text-[var(--ink-secondary)] bg-[var(--bg-elevated)] border-[var(--border-default)]';
      case 'at-risk': return 'text-[var(--ink-secondary)] bg-[var(--bg-elevated)] border-[var(--border-default)]';
      case 'behind': return 'text-[var(--ink-secondary)] bg-[var(--bg-elevated)] border-[var(--border-default)]';
    }
  };

  const getStatusIcon = (status: GoalProgress['status']) => {
    switch (status) {
      case 'achieved': return CheckCircle;
      case 'on-track': return TrendingUp;
      case 'at-risk': return Clock;
      case 'behind': return AlertCircle;
    }
  };

  const getCategoryIcon = (category: Goal['category']) => {
    switch (category) {
      case 'retirement': return Palmtree;
      case 'house': return Home;
      case 'education': return GraduationCap;
      case 'emergency': return Shield;
      default: return Crosshair;
    }
  };

  return (
    <div className="glass-panel rounded-xl overflow-hidden">
      {/* Header - Monochromatic */}
      <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-[var(--border-subtle)] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-default)] flex items-center justify-center">
            <Target className="w-4 h-4 sm:w-5 sm:h-5 text-[var(--ink-tertiary)]" />
          </div>
          <div>
            <h3 className="text-sm sm:text-section text-[var(--ink-primary)]">Goal Tracker</h3>
            <p className="text-xs sm:text-caption text-[var(--ink-tertiary)]">Track progress toward milestones</p>
          </div>
        </div>
        <button
          onClick={() => setShowAddGoal(true)}
          className="btn-secondary flex items-center gap-2 text-sm px-3 py-2"
        >
          <Plus className="w-4 h-4" />
          Add Goal
        </button>
      </div>

      {/* Content */}
      <div className="p-4 sm:p-6 space-y-6">

      {/* Add Goal Modal/Form */}
      {showAddGoal && (
        <div className="glass-panel-subtle rounded-xl p-4 border border-[var(--accent-primary)]/30">
          <h4 className="text-sm font-medium text-[var(--ink-primary)] mb-4">Create New Goal</h4>

          <div className="space-y-4">
            <div>
              <label className="label-base">Goal Name</label>
              <input
                type="text"
                value={newGoal.name}
                onChange={e => setNewGoal({ ...newGoal, name: e.target.value })}
                className="input-base"
                placeholder="e.g., Down payment for house"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label-base">Target Amount</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--ink-tertiary)] text-sm">$</span>
                  <input
                    type="number"
                    value={newGoal.targetAmount}
                    onChange={e => setNewGoal({ ...newGoal, targetAmount: Number(e.target.value) })}
                    className="input-base pl-8"
                  />
                </div>
              </div>

              <div>
                <label className="label-base">Priority</label>
                <select
                  value={newGoal.priority}
                  onChange={e => setNewGoal({ ...newGoal, priority: e.target.value as Goal['priority'] })}
                  className="input-base"
                >
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
            </div>

            <div className="flex gap-2">
              <button onClick={addGoal} className="btn-primary flex-1 text-sm py-2">
                Create Goal
              </button>
              <button onClick={() => setShowAddGoal(false)} className="btn-secondary px-4 text-sm py-2">
                Cancel
              </button>
            </div>
          </div>

          {/* Quick Add Presets */}
          <div className="mt-4 pt-4 border-t border-[var(--border-subtle)]">
            <div className="text-micro text-[var(--ink-tertiary)] mb-2">Quick Add:</div>
            <div className="flex flex-wrap gap-2">
              {commonGoals.slice(0, 4).map((preset) => (
                <button
                  key={preset.name}
                  onClick={() => addPresetGoal(preset)}
                  className="text-micro px-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] text-[var(--ink-secondary)] hover:bg-[var(--bg-input)] transition-colors flex items-center gap-1.5"
                >
                  {React.createElement(getCategoryIcon(preset.category), { className: 'w-3 h-3' })} {preset.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Goals List */}
      {goals.length === 0 ? (
        <div className="glass-panel-subtle rounded-xl p-8 text-center">
          <Target className="w-12 h-12 text-[var(--ink-faint)] mx-auto mb-4" />
          <h4 className="text-sm font-medium text-[var(--ink-primary)] mb-2">No goals yet</h4>
          <p className="text-caption text-[var(--ink-tertiary)] mb-4">
            Create financial goals to track your progress
          </p>
          <button
            onClick={() => setShowAddGoal(true)}
            className="btn-primary text-sm px-4 py-2 mx-auto"
          >
            Add Your First Goal
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {goalProgressList.map((progress) => {
            const StatusIcon = getStatusIcon(progress.status);
            const milestones = generateMilestones(
              progress.goal,
              progress.currentAmount,
              annualContribution,
              expectedReturn / 100
            );

            return (
              <div key={progress.goal.id} className="glass-panel-subtle rounded-xl p-4">
                {/* Goal Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-[var(--accent-primary)]/10 border border-[var(--accent-primary)]/20 flex items-center justify-center">
                      {React.createElement(getCategoryIcon(progress.goal.category), { className: 'w-4 h-4 text-[var(--accent-primary)]' })}
                    </div>
                    <div>
                      <h4 className="text-sm font-medium text-[var(--ink-primary)]">
                        {progress.goal.name}
                      </h4>
                      <div className="text-micro text-[var(--ink-tertiary)]">
                        Target: {formatCurrency(progress.goal.targetAmount)}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-micro px-2 py-1 rounded-full border ${getStatusColor(progress.status)}`}>
                      <StatusIcon className="w-3 h-3 inline mr-1" />
                      {progress.status.replace('-', ' ')}
                    </span>
                    <button
                      onClick={() => deleteGoal(progress.goal.id)}
                      className="p-1.5 rounded-lg hover:bg-[var(--danger)]/10 text-[var(--ink-faint)] hover:text-[var(--danger)] transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mb-4">
                  <div className="flex justify-between text-caption mb-1">
                    <span className="text-[var(--ink-secondary)]">
                      {formatCurrency(progress.currentAmount)} of {formatCurrency(progress.goal.targetAmount)}
                    </span>
                    <span className="text-[var(--ink-primary)] font-medium">
                      {progress.percentComplete.toFixed(1)}%
                    </span>
                  </div>
                  <div className="h-3 bg-[var(--bg-elevated)] rounded-full overflow-hidden relative">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        progress.status === 'achieved'
                          ? 'bg-[var(--accent-primary)]'
                          : 'bg-[var(--ink-tertiary)]'
                      }`}
                      style={{ width: `${Math.min(100, progress.percentComplete)}%` }}
                    />
                    {/* Milestone markers */}
                    {milestones.slice(0, -1).map((m) => (
                      <div
                        key={m.percentOfGoal}
                        className={`absolute top-0 bottom-0 w-0.5 ${m.achieved ? 'bg-[var(--accent-primary)]' : 'bg-[var(--ink-faint)]'}`}
                        style={{ left: `${m.percentOfGoal}%` }}
                      />
                    ))}
                  </div>
                </div>

                {/* Key Stats */}
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="text-micro text-[var(--ink-tertiary)]">Time to Goal</div>
                    <div className="text-sm font-medium text-[var(--ink-primary)]">
                      {progress.yearsToGoal === 0
                        ? 'Achieved!'
                        : !isFinite(progress.yearsToGoal)
                          ? '50+ years'
                          : `${progress.yearsToGoal} years`}
                    </div>
                  </div>
                  <div>
                    <div className="text-micro text-[var(--ink-tertiary)]">Probability</div>
                    <div className={`text-sm font-medium ${
                      progress.probabilityOfSuccess >= 75 ? 'text-[var(--accent-primary)]' : 'text-[var(--ink-primary)]'
                    }`}>
                      {progress.probabilityOfSuccess.toFixed(0)}%
                    </div>
                  </div>
                  <div>
                    <div className="text-micro text-[var(--ink-tertiary)]">Amount Left</div>
                    <div className="text-sm font-medium text-[var(--ink-primary)]">
                      {formatCurrency(progress.amountRemaining)}
                    </div>
                  </div>
                </div>

                {/* Milestones */}
                <div className="mt-4 pt-4 border-t border-[var(--border-subtle)]">
                  <div className="text-micro text-[var(--ink-tertiary)] mb-2">Milestones</div>
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {milestones.map((m) => (
                      <div
                        key={m.percentOfGoal}
                        className={`shrink-0 text-micro px-2 py-1 rounded flex items-center gap-1 ${
                          m.achieved
                            ? 'bg-[var(--accent-primary)]/10 text-[var(--accent-primary)]'
                            : 'bg-[var(--bg-elevated)] text-[var(--ink-faint)]'
                        }`}
                      >
                        {m.achieved && <Check className="w-2.5 h-2.5" />}{m.label}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* University Rankings - shown when education goals exist */}
      {goals.some(g => g.category === 'education') && (
        <UniversityRankings
          targetAmount={goals.find(g => g.category === 'education')?.targetAmount}
        />
      )}
      </div>
    </div>
  );
};

export default GoalTracker;
