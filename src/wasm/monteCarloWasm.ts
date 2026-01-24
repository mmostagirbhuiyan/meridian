/**
 * WebAssembly Monte Carlo Simulation Wrapper
 *
 * This module provides a TypeScript interface to the Rust WASM Monte Carlo engine.
 * Falls back to JavaScript implementation if WASM is not available.
 */

import { runMonteCarlo as runMonteCarloJS, MonteCarloParams, MonteCarloResult } from '../utils/monteCarlo';

// WASM returns snake_case, we map to camelCase
interface WasmMonteCarloResult {
  final_values: number[];
  p10: number[];
  p50: number[];
  p90: number[];
  labels: string[];
  execution_time_ms: number;
  iterations: number;
}

interface WasmModule {
  run_monte_carlo: (params: unknown, iterations: number) => WasmMonteCarloResult;
  benchmark_info: () => string;
}

let wasmModule: WasmModule | null = null;
let wasmLoadAttempted = false;
let wasmLoadError: string | null = null;

/**
 * Initialize the WASM module
 */
export async function initWasm(): Promise<boolean> {
  if (wasmModule) return true;
  if (wasmLoadAttempted) return wasmModule !== null;

  wasmLoadAttempted = true;

  try {
    // Dynamic import of the WASM module
    const wasm = await import('../../monte-carlo-wasm/pkg/monte_carlo_wasm');
    wasmModule = wasm as unknown as WasmModule;
    return true;
  } catch (err) {
    wasmLoadError = err instanceof Error ? err.message : 'Failed to load WASM module';
    return false;
  }
}

/**
 * Check if WASM is available
 */
export function isWasmAvailable(): boolean {
  return wasmModule !== null;
}

/**
 * Get WASM load error if any
 */
export function getWasmError(): string | null {
  return wasmLoadError;
}

export interface MonteCarloWasmResult extends MonteCarloResult {
  executionTimeMs: number;
  iterations: number;
  engine: 'wasm' | 'javascript';
}

/**
 * Run Monte Carlo simulation with WASM (or fallback to JS)
 *
 * @param params Simulation parameters
 * @param iterations Number of iterations (WASM can handle 10,000+, JS limited to ~500)
 * @returns Simulation results with performance metrics
 */
export async function runMonteCarloWasm(
  params: MonteCarloParams,
  iterations: number = 10000
): Promise<MonteCarloWasmResult> {
  // Try to initialize WASM if not already done
  await initWasm();

  const startTime = performance.now();

  if (wasmModule) {
    try {
      // Convert params for WASM
      const wasmParams = {
        initial_balance: params.initialBalance,
        contributions: params.contributions,
        expected_return: params.expectedReturn,
        volatility: params.volatility,
      };

      const result = wasmModule.run_monte_carlo(wasmParams, iterations);

      return {
        labels: result.labels,
        p10: result.p10,
        p50: result.p50,
        p90: result.p90,
        finalValues: result.final_values,
        executionTimeMs: result.execution_time_ms,
        iterations: result.iterations,
        engine: 'wasm',
      };
    } catch (error) {
      console.error('WASM Monte Carlo execution failed, falling back to JavaScript:', error);
      // WASM execution failed, fall back to JS
    }
  }

  // Fallback to JavaScript implementation
  // Limit iterations for JS to prevent UI freeze
  const jsIterations = Math.min(iterations, 500);
  const result = runMonteCarloJS(params, jsIterations);
  const endTime = performance.now();

  return {
    ...result,
    executionTimeMs: endTime - startTime,
    iterations: jsIterations,
    engine: 'javascript',
  };
}

/**
 * Performance comparison badge data
 */
export interface PerformanceBadge {
  engine: 'wasm' | 'javascript';
  iterations: number;
  timeMs: number;
  iterationsPerSecond: number;
  speedup?: number;
}

/**
 * Calculate performance badge data
 */
export function getPerformanceBadge(result: MonteCarloWasmResult): PerformanceBadge {
  const iterationsPerSecond = result.iterations / (result.executionTimeMs / 1000);

  return {
    engine: result.engine,
    iterations: result.iterations,
    timeMs: Math.round(result.executionTimeMs),
    iterationsPerSecond: Math.round(iterationsPerSecond),
    speedup: result.engine === 'wasm' ? Math.round(iterationsPerSecond / 1000) : undefined,
  };
}
