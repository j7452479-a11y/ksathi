/**
 * Kuber-Saathi Mathematical Intelligence Layer
 * Implements the 5 Core Formulas for the "Financial Conscience"
 */

// Types needed for calculations
interface FinancialState {
  liquidSavings: number;
  urgentDebt: number;
  avgDailyEssentialSpend: number;
}

interface ImpulseFactors {
  categoryRisk: number; // 0.0 to 1.0 (Cr)
  timeFactor: number;   // 0.0 to 1.0 (Tf)
  scarcityHistory: number; // 0.0 to 1.0 (Hs)
}

interface LocationStats {
  localMean: number;
  globalMean: number;
  globalStdDev: number;
}

/**
 * A. Crisis Days Covered (DDSB)
 * Formula: DDSB = (Liquid Savings - Urgent Debt) / Avg Daily Essential Spend
 * Logic: If DDSB < 7 -> Urgent Tone. If DDSB > 30 -> Coaching Tone.
 */
export function calculateDDSB(state: FinancialState): number {
  const numerator = state.liquidSavings - state.urgentDebt;
  // Prevent division by zero
  const dailySpend = Math.max(state.avgDailyEssentialSpend, 1);
  
  const ddsb = numerator / dailySpend;
  return Math.max(0, parseFloat(ddsb.toFixed(1)));
}

/**
 * B. Predictive Impulse Probability (Pi)
 * Formula: Pi = (w1 * Cr) + (w2 * Tf) + (w3 * Hs)
 * Weights assumed: w1=0.4, w2=0.3, w3=0.3
 */
export function calculateImpulseProbability(factors: ImpulseFactors): number {
  const w1 = 0.4;
  const w2 = 0.3;
  const w3 = 0.3;
  
  const pi = (w1 * factors.categoryRisk) + 
             (w2 * factors.timeFactor) + 
             (w3 * factors.scarcityHistory);
             
  return Math.min(1.0, Math.max(0.0, pi));
}

/**
 * C. Opportunity Cost (OC)
 * Formula: OC = (Spend Amount / Goal Unit Price) * 100
 * Returns percentage of goal unit (e.g., 2% of school fees)
 */
export function calculateOpportunityCost(spendAmount: number, goalTarget: number): number {
  if (goalTarget === 0) return 0;
  return parseFloat(((spendAmount / goalTarget) * 100).toFixed(2));
}

/**
 * D. Location-Aware Risk (Lr)
 * Formula: Lr = (Local Mean - Global Mean) / Global Std Dev
 * Trigger: > 1.0 Std Dev
 */
export function calculateLocationRisk(stats: LocationStats): number {
  if (stats.globalStdDev === 0) return 0;
  return (stats.localMean - stats.globalMean) / stats.globalStdDev;
}

/**
 * E. Nudge Calibration (Nc)
 * Formula: W(t+1) = W(t) + alpha * (R - E)
 * R = Result (0 = Spent, 1 = Saved)
 * E = Expected Outcome (Probability score)
 * alpha = Learning Rate (e.g., 0.1)
 */
export function updateNudgeWeight(currentWeight: number, result: 0 | 1, probability: number): number {
  const alpha = 0.1;
  const newWeight = currentWeight + alpha * (result - probability);
  return Math.min(1.0, Math.max(0.0, newWeight));
}
