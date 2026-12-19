import { groqService } from './groqService';

/**
 * Legacy compatibility wrapper — routes text nudge generation to Groq LLM.
 * New code should use groqService and hindsightService directly.
 */
export class GeminiService {
  async generateNudge(context: {
    userName: string;
    category: string;
    amount: number;
    goalName: string;
    ddsb: number;
    location?: string;
    time?: string;
  }): Promise<string> {
    return groqService.completeText(
      'You are Kuber-Saathi, a warm Hinglish personal finance coach. Write a concise 2-sentence nudge without scolding or recommending purchases.',
      `User: ${context.userName}\nSpend: ₹${context.amount} on ${context.category}\nDDSB: ${context.ddsb} days\nGoal: ${context.goalName}\nLocation: ${context.location || 'Unknown'}`
    );
  }
}

export const geminiService = new GeminiService();
