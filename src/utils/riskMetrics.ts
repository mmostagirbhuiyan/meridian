/**
 * Institutional-Grade Risk Metrics
 * Calculates Sharpe, Sortino, Calmar ratios, VaR, CVaR, and drawdown analysis
 */

export interface RiskMetricsInputs {
  returns: number[]; // Array of periodic returns (e.g., annual)
  riskFreeRate?: number; // Default 4% (T-bill proxy)
  targetReturn?: number; // For downside deviation, default 0
  confidenceLevels?: number[]; // For VaR, default [0.90, 0.95, 0.99]
}

export interface RiskMetrics {
  // Return metrics
  meanReturn: number;
  cumulativeReturn: number;
  cagr: number;

  // Volatility
  standardDeviation: number;
  downsideDeviation: number;
  annualizedVolatility: number;

  // Risk-adjusted returns
  sharpeRatio: number;
  sortinoRatio: number;
  calmarRatio: number;

  // Drawdown analysis
  maxDrawdown: number;
  maxDrawdownDuration: number; // periods
  currentDrawdown: number;

  // Value at Risk
  var90: number;
  var95: number;
  var99: number;
  cvar95: number; // Conditional VaR (Expected Shortfall)

  // Additional
  positivePeriodsRatio: number;
  bestPeriod: number;
  worstPeriod: number;
}

export function calculateRiskMetrics(inputs: RiskMetricsInputs): RiskMetrics {
  const {
    returns,
    riskFreeRate = 0.04,
    targetReturn = 0
  } = inputs;

  if (returns.length === 0) {
    return getEmptyMetrics();
  }

  // Mean return
  const meanReturn = returns.reduce((a, b) => a + b, 0) / returns.length;

  // Cumulative return
  const cumulativeReturn = returns.reduce((acc, r) => acc * (1 + r), 1) - 1;

  // CAGR
  const years = returns.length;
  const cagr = years > 0 ? Math.pow(1 + cumulativeReturn, 1 / years) - 1 : 0;

  // Standard deviation
  const variance = returns.reduce((acc, r) => acc + Math.pow(r - meanReturn, 2), 0) / returns.length;
  const standardDeviation = Math.sqrt(variance);

  // Annualized volatility (assuming annual returns)
  const annualizedVolatility = standardDeviation;

  // Downside deviation (for Sortino)
  const downsideReturns = returns.filter(r => r < targetReturn);
  const downsideVariance = downsideReturns.length > 0
    ? downsideReturns.reduce((acc, r) => acc + Math.pow(r - targetReturn, 2), 0) / returns.length
    : 0;
  const downsideDeviation = Math.sqrt(downsideVariance);

  // Sharpe Ratio
  const excessReturn = meanReturn - riskFreeRate;
  const sharpeRatio = standardDeviation !== 0 ? excessReturn / standardDeviation : 0;

  // Sortino Ratio
  const sortinoRatio = downsideDeviation !== 0 ? excessReturn / downsideDeviation : 0;

  // Drawdown analysis
  const { maxDrawdown, maxDrawdownDuration, currentDrawdown } = calculateDrawdowns(returns);

  // Calmar Ratio - CAGR / Max Drawdown
  // Handle edge cases: if no drawdown or very small, cap the ratio to avoid Infinity/NaN
  let calmarRatio = 0;
  if (maxDrawdown > 0.001) { // Only calculate if drawdown is meaningful (> 0.1%)
    calmarRatio = cagr / maxDrawdown;
    // Cap at reasonable value to avoid display issues
    if (!isFinite(calmarRatio) || isNaN(calmarRatio)) {
      calmarRatio = cagr > 0 ? 10 : 0; // Cap at 10 for excellent performance
    } else {
      calmarRatio = Math.min(10, Math.max(-10, calmarRatio));
    }
  } else if (cagr > 0) {
    // Positive returns with no significant drawdown = excellent
    calmarRatio = 10;
  }

  // Value at Risk (Historical method)
  const sortedReturns = [...returns].sort((a, b) => a - b);
  const var90 = percentile(sortedReturns, 10);
  const var95 = percentile(sortedReturns, 5);
  const var99 = percentile(sortedReturns, 1);

  // Conditional VaR (Expected Shortfall at 95%)
  const cutoffIndex = Math.floor(returns.length * 0.05);
  const tailReturns = sortedReturns.slice(0, Math.max(1, cutoffIndex));
  const cvar95 = tailReturns.reduce((a, b) => a + b, 0) / tailReturns.length;

  // Additional metrics
  const positivePeriodsRatio = returns.filter(r => r > 0).length / returns.length;
  const bestPeriod = Math.max(...returns);
  const worstPeriod = Math.min(...returns);

  return {
    meanReturn,
    cumulativeReturn,
    cagr,
    standardDeviation,
    downsideDeviation,
    annualizedVolatility,
    sharpeRatio,
    sortinoRatio,
    calmarRatio,
    maxDrawdown,
    maxDrawdownDuration,
    currentDrawdown,
    var90,
    var95,
    var99,
    cvar95,
    positivePeriodsRatio,
    bestPeriod,
    worstPeriod
  };
}

function calculateDrawdowns(returns: number[]): {
  maxDrawdown: number;
  maxDrawdownDuration: number;
  currentDrawdown: number;
} {
  if (returns.length === 0) {
    return { maxDrawdown: 0, maxDrawdownDuration: 0, currentDrawdown: 0 };
  }

  // Build cumulative wealth index
  const wealthIndex: number[] = [1];
  for (const r of returns) {
    wealthIndex.push(wealthIndex[wealthIndex.length - 1] * (1 + r));
  }

  // Track peaks and drawdowns
  let peak = wealthIndex[0];
  let maxDrawdown = 0;
  let maxDrawdownDuration = 0;
  let currentDrawdownDuration = 0;

  for (let i = 1; i < wealthIndex.length; i++) {
    if (wealthIndex[i] > peak) {
      peak = wealthIndex[i];
      currentDrawdownDuration = 0;
    } else {
      currentDrawdownDuration++;
      const drawdown = (peak - wealthIndex[i]) / peak;
      if (drawdown > maxDrawdown) {
        maxDrawdown = drawdown;
      }
      if (currentDrawdownDuration > maxDrawdownDuration) {
        maxDrawdownDuration = currentDrawdownDuration;
      }
    }
  }

  // Current drawdown
  const currentDrawdown = (peak - wealthIndex[wealthIndex.length - 1]) / peak;

  return { maxDrawdown, maxDrawdownDuration, currentDrawdown };
}

function percentile(sortedArray: number[], p: number): number {
  if (sortedArray.length === 0) return 0;
  const index = Math.ceil((p / 100) * sortedArray.length) - 1;
  return sortedArray[Math.max(0, index)];
}

function getEmptyMetrics(): RiskMetrics {
  return {
    meanReturn: 0,
    cumulativeReturn: 0,
    cagr: 0,
    standardDeviation: 0,
    downsideDeviation: 0,
    annualizedVolatility: 0,
    sharpeRatio: 0,
    sortinoRatio: 0,
    calmarRatio: 0,
    maxDrawdown: 0,
    maxDrawdownDuration: 0,
    currentDrawdown: 0,
    var90: 0,
    var95: 0,
    var99: 0,
    cvar95: 0,
    positivePeriodsRatio: 0,
    bestPeriod: 0,
    worstPeriod: 0
  };
}

/**
 * Generate simulated returns for risk analysis based on expected return and volatility
 */
export function generateSimulatedReturns(
  expectedReturn: number,
  volatility: number,
  years: number,
  simulations: number = 1000
): number[][] {
  const allPaths: number[][] = [];

  for (let sim = 0; sim < simulations; sim++) {
    const path: number[] = [];
    for (let year = 0; year < years; year++) {
      // Box-Muller transform for normal distribution
      const u1 = Math.random();
      const u2 = Math.random();
      const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
      const annualReturn = expectedReturn + volatility * z;
      path.push(annualReturn);
    }
    allPaths.push(path);
  }

  return allPaths;
}

/**
 * Calculate VaR for a portfolio value
 */
export function calculatePortfolioVaR(
  portfolioValue: number,
  expectedReturn: number,
  volatility: number,
  confidenceLevel: number = 0.95,
  timeHorizon: number = 1 // years
): { absoluteVaR: number; relativeVaR: number } {
  // Parametric VaR using normal distribution
  const zScore = normalInverse(1 - confidenceLevel);
  const relativeVaR = -(expectedReturn * timeHorizon + zScore * volatility * Math.sqrt(timeHorizon));
  const absoluteVaR = portfolioValue * relativeVaR;

  return { absoluteVaR, relativeVaR };
}

// Approximation of inverse normal CDF
function normalInverse(p: number): number {
  const a1 = -3.969683028665376e+01;
  const a2 = 2.209460984245205e+02;
  const a3 = -2.759285104469687e+02;
  const a4 = 1.383577518672690e+02;
  const a5 = -3.066479806614716e+01;
  const a6 = 2.506628277459239e+00;

  const b1 = -5.447609879822406e+01;
  const b2 = 1.615858368580409e+02;
  const b3 = -1.556989798598866e+02;
  const b4 = 6.680131188771972e+01;
  const b5 = -1.328068155288572e+01;

  const c1 = -7.784894002430293e-03;
  const c2 = -3.223964580411365e-01;
  const c3 = -2.400758277161838e+00;
  const c4 = -2.549732539343734e+00;
  const c5 = 4.374664141464968e+00;
  const c6 = 2.938163982698783e+00;

  const d1 = 7.784695709041462e-03;
  const d2 = 3.224671290700398e-01;
  const d3 = 2.445134137142996e+00;
  const d4 = 3.754408661907416e+00;

  const pLow = 0.02425;
  const pHigh = 1 - pLow;

  let q: number, r: number;

  if (p < pLow) {
    q = Math.sqrt(-2 * Math.log(p));
    return (((((c1 * q + c2) * q + c3) * q + c4) * q + c5) * q + c6) /
      ((((d1 * q + d2) * q + d3) * q + d4) * q + 1);
  } else if (p <= pHigh) {
    q = p - 0.5;
    r = q * q;
    return (((((a1 * r + a2) * r + a3) * r + a4) * r + a5) * r + a6) * q /
      (((((b1 * r + b2) * r + b3) * r + b4) * r + b5) * r + 1);
  } else {
    q = Math.sqrt(-2 * Math.log(1 - p));
    return -(((((c1 * q + c2) * q + c3) * q + c4) * q + c5) * q + c6) /
      ((((d1 * q + d2) * q + d3) * q + d4) * q + 1);
  }
}
