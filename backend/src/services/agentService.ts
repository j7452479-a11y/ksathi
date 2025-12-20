import { geminiService } from './geminiService';
import { calculateDDSB, calculateOpportunityCost } from '../engine/mathHelper';

// Mock DB Interfaces
interface UserContext {
  id: string;
  name: string;
  liquidSavings: number;
  urgentDebt: number;
  avgDailyEssentialSpend: number;
  activeGoal: { name: string; target: number };
}

export class AgentService {
  
  /**
   * The "Intervention Loop"
   * Triggers when a user attempts a spend or enters a risk zone
   */
  async evaluateAndNudge(userId: string, spendContext: {
    amount: number;
    category: string;
    location?: string;
  }) {
    // 1. Fetch User Context (Mock DB call)
    const user: UserContext = {
      id: userId,
      name: "Raju",
      liquidSavings: 5000,
      urgentDebt: 2000,
      avgDailyEssentialSpend: 300,
      activeGoal: { name: "Mother's Medicine", target: 5000 }
    };

    // 2. Compute Metrics (The Mathematical Conscience)
    const ddsb = calculateDDSB(user);
    const opportunityCost = calculateOpportunityCost(spendContext.amount, user.activeGoal.target);
    
    // 3. Circuit Breaker Logic
    if (spendContext.category === 'Gambling' || spendContext.category === 'Alcohol') {
      return { action: "BLOCK", message: "This category is blocked by your 'Circuit Breaker' settings." };
    }

    // 4. Decide Intervention Need
    // If DDSB < 7 (Crisis) AND Category is Non-Essential -> STRONG NUDGE
    const isCrisis = ddsb < 7;
    const isImpulse = ['Shopping', 'Dining', 'Entertainment'].includes(spendContext.category);

    if (isCrisis && isImpulse) {
       // 5. Generate AI Nudge
       const nudgeText = await geminiService.generateNudge({
         userName: user.name,
         category: spendContext.category,
         amount: spendContext.amount,
         goalName: user.activeGoal.name,
         ddsb,
         location: spendContext.location
       });
       
       return {
         action: "NUDGE",
         tone: "Urgent",
         text: nudgeText,
         stats: { ddsb, opportunityCost }
       };
    }

    return { action: "ALLOW", message: "Spend is within safety limits." };
  }
}

export const agentService = new AgentService();
