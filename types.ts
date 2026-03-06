export interface HealthData {
  rawWeight: string;
  isDeductionEnabled: boolean;
  deductionValue: string;
  dryWeight: string;
  temperature: string;
  extraWash: string;
  
  // Calculated values
  netWeight: number | null;      // Weight after clothing deduction (77 - 0.3 = 76.7)
  weightGain: number | null;     // Difference from dry weight (76.7 - 75 = 1.7)
  totalWash: number | null;      // Final target (1.7 + 0.7 = 2.4)
}

export enum CalculationMode {
  NORMAL = 'NORMAL',
  DEDUCT = 'DEDUCT',
}