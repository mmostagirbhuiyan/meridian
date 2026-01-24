// Global type declarations

// Ambient module declaration for monte_carlo_wasm
// This module may not be built - the app falls back to JS implementation
// Using wildcard pattern to match any path ending with monte_carlo_wasm
declare module '*monte_carlo_wasm' {
  export interface MonteCarloResult {
    final_values: number[];
    p10: number[];
    p50: number[];
    p90: number[];
    labels: string[];
  }

  export function run_monte_carlo(
    initial_balance: number,
    contributions: Float64Array,
    expected_return: number,
    volatility: number,
    iterations: number
  ): MonteCarloResult & {
    execution_time_ms: number;
    iterations: number;
  };

  export function benchmark_info(): string;
}
