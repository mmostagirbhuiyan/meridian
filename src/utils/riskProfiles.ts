export type RiskLevel = 'low' | 'medium' | 'high' | 'aggressive';

export const riskVolatility: Record<RiskLevel, number> = {
  low: 6,
  medium: 12,
  high: 18,
  aggressive: 25,
};
