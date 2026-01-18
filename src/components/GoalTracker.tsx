import React, { useState, useMemo } from 'react';
import { Target, Plus, Trash2, CheckCircle, AlertCircle, Clock, TrendingUp } from 'lucide-react';
import { Goal, GoalProgress, calculateGoalProgress, generateMilestones, commonGoals } from '../utils/goalMilestones';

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
      } catch {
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

  const getStatusColor = (status: GoalProgress['status']) => {
    switch (status) {
      case 'achieved': return 'text-[var(--success)] bg-[var(--success)]/10 border-[var(--success)]/30';
      case 'on-track': return 'text-[var(--accent-primary)] bg-[var(--accent-primary)]/10 border-[var(--accent-primary)]/30';
      case 'at-risk': return 'text-yellow-500 bg-yellow-500/10 border-yellow-500/30';
      case 'behind': return 'text-[var(--danger)] bg-[var(--danger)]/10 border-[var(--danger)]/30';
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
      case 'retirement': return '🏖️';
      case 'house': return '🏠';
      case 'education': return '🎓';
      case 'emergency': return '🛡️';
      default: return '🎯';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500/20 to-emerald-500/20 border border-green-500/30 flex items-center justify-center">
            <Target className="w-5 h-5 text-green-500" />
          </div>
          <div>
            <h3 className="text-section text-[var(--ink-primary)]">Goal Tracker</h3>
            <p className="text-caption text-[var(--ink-tertiary)]">Track progress toward milestones</p>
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
              {commonGoals.slice(0, 4).map((preset, idx) => (
                <button
                  key={idx}
                  onClick={() => addPresetGoal(preset)}
                  className="text-micro px-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] text-[var(--ink-secondary)] hover:bg-[var(--bg-input)] transition-colors"
                >
                  {getCategoryIcon(preset.category)} {preset.name}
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
                    <span className="text-2xl">{getCategoryIcon(progress.goal.category)}</span>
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
                          ? 'bg-gradient-to-r from-[var(--success)] to-emerald-400'
                          : progress.status === 'on-track'
                            ? 'bg-gradient-to-r from-[var(--accent-primary)] to-blue-400'
                            : progress.status === 'at-risk'
                              ? 'bg-gradient-to-r from-yellow-500 to-orange-400'
                              : 'bg-gradient-to-r from-[var(--danger)] to-red-400'
                      }`}
                      style={{ width: `${Math.min(100, progress.percentComplete)}%` }}
                    />
                    {/* Milestone markers */}
                    {milestones.slice(0, -1).map((m, idx) => (
                      <div
                        key={idx}
                        className={`absolute top-0 bottom-0 w-0.5 ${m.achieved ? 'bg-[var(--success)]' : 'bg-[var(--ink-faint)]'}`}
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
                      progress.probabilityOfSuccess >= 75 ? 'text-[var(--success)]' :
                      progress.probabilityOfSuccess >= 50 ? 'text-yellow-500' : 'text-[var(--danger)]'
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
                    {milestones.map((m, idx) => (
                      <div
                        key={idx}
                        className={`shrink-0 text-micro px-2 py-1 rounded ${
                          m.achieved
                            ? 'bg-[var(--success)]/10 text-[var(--success)]'
                            : 'bg-[var(--bg-elevated)] text-[var(--ink-faint)]'
                        }`}
                      >
                        {m.achieved ? '✓ ' : ''}{m.label}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default GoalTracker;
