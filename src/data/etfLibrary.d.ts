export interface ETFData {
  name: string;
  avgReturn: number;
  expenseRatio: number;
}

export const etfLibrary: Record<string, ETFData>;
