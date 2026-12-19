import { calculateDDSB, calculateOpportunityCost } from '../engine/mathHelper';
import { groqService } from './groqService';
import { hindsightService, RecalledMemoryItem } from './hindsightService';
import { profileService } from './profileService';

export class AgentService {
  /**
   * Pre-spend behavioral intervention loop powered by Hindsight Cloud + Groq.
   */
  async evaluateAndNudge(
    userId: string,
    spendContext: {
      amount: number;
      category: string;
      merchant?: string;
      type?: string;
      location?: string;
    }
  ) {
    const safeUserId = userId || 'user-123';
    const { profile } = await profileService.getProfile(safeUserId);
    const activeGoal = profile.goals[0] || { name: 'Emergency Fund', target: 50000, current: 0 };

    const ddsb = calculateDDSB({
      liquidSavings: profile.liquidSavings,
      urgentDebt: profile.shortTermDebt,
      avgDailyEssentialSpend: profile.avgDailyEssential,
    });
    const opportunityCost = calculateOpportunityCost(spendContext.amount, activeGoal.target);

    // 1. Circuit breaker for restricted categories
    if (['Gambling', 'Alcohol'].includes(spendContext.category)) {
      return {
        action: 'BLOCK',
        message: `Blocked by your Circuit Breaker settings (${spendContext.category}).`,
        stats: { ddsb, opportunityCost },
        recalledMemories: [],
      };
    }

    const isWant =
      spendContext.type === 'Wants' ||
      ['Shopping', 'Food & Dining', 'Dining', 'Entertainment'].includes(spendContext.category);

    const shouldNudge = isWant && (ddsb < 35 || spendContext.amount >= 400);

    if (!shouldNudge) {
      return {
        action: 'ALLOW',
        message: 'Spend is within your safety buffer.',
        stats: { ddsb, opportunityCost },
        recalledMemories: [],
      };
    }

    // 2. Recall behavioral patterns & tone preference from Hindsight
    let recalled: RecalledMemoryItem[] = [];
    if (hindsightService.isConfigured()) {
      try {
        const res = await hindsightService.recall(
          safeUserId,
          `Spending trigger, tone preference, and past nudge reaction for ${spendContext.merchant || spendContext.category} ${spendContext.category}`,
          { budget: 'mid', limit: 4 }
        );
        recalled = res.results;
      } catch (err) {
        console.warn('AgentService Hindsight recall skipped:', err instanceof Error ? err.message : err);
      }
    }

    const memoryText = recalled.length
      ? recalled.map((m, i) => `${i + 1}. ${m.text}`).join('\n')
      : 'No prior memories available yet.';

    const fallbackNudge = `Ek minute: ₹${spendContext.amount} (${spendContext.merchant || spendContext.category}) aapke "${activeGoal.name}" ka ${opportunityCost}% hai. Kya yeh spend zaroori hai?`;
    let nudgeText = fallbackNudge;
    try {
      const generated = await groqService.completeText(
        `You are Kuber-Saathi's memory-powered CoachGuardian. Write a 2-sentence Hinglish nudge matching the user's learned tone preference (never scold if they dislike strict warnings). Reference one recalled memory fact accurately and mention ₹${spendContext.amount} is ${opportunityCost}% of "${activeGoal.name}".`,
        `User: ${profile.name}
Pending Spend: ₹${spendContext.amount} at ${spendContext.merchant || spendContext.category} (${spendContext.category})
DDSB: ${ddsb} days
Recalled Hindsight Memories:
${memoryText}`,
        { temperature: 0.4, maxTokens: 800 }
      );
      if (generated && generated.trim()) {
        nudgeText = generated.trim();
      }
    } catch (err) {
      console.warn('AgentService Groq fallback:', err instanceof Error ? err.message : err);
    }

    const saved = await profileService.saveNudge(safeUserId, {
      id: `nudge-${Date.now()}`,
      message: nudgeText,
      tone: recalled.length ? 'Memory-Adaptive' : ddsb < 10 ? 'Urgent' : 'Balanced',
      category: spendContext.category,
      amount: spendContext.amount,
      merchant: spendContext.merchant || spendContext.category,
      recalledMemories: recalled.map((m) => ({ id: m.id, text: m.text, type: m.type })),
      usedMemory: recalled.length > 0,
      reaction: null,
      createdAt: new Date().toISOString(),
    });

    return {
      action: 'NUDGE',
      nudgeId: saved.id,
      tone: saved.tone,
      text: nudgeText,
      usedMemory: saved.usedMemory,
      recalledMemories: saved.recalledMemories,
      stats: { ddsb, opportunityCost },
    };
  }
}

export const agentService = new AgentService();
