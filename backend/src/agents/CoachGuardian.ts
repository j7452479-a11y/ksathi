import { EventBus, AgentEvents } from './EventBus';
import { groqService } from '../services/groqService';
import { hindsightService, RecalledMemoryItem } from '../services/hindsightService';
import { profileService, NudgeRecord } from '../services/profileService';
import { calculateOpportunityCost } from '../engine/mathHelper';

export interface RiskAlertContext {
  userId: string;
  oldDDSB?: number;
  newDDSB?: number;
  dropPercentage: number;
  impulseProbability?: number;
  activeGoal?: { name: string; target: number; current?: number };
  triggerTransaction: {
    amount: number;
    merchant?: string;
    category: string;
    type?: string;
  };
}

export class CoachGuardianAgent {
  constructor() {
    this.setupListeners();
  }

  private setupListeners() {
    EventBus.on(AgentEvents.RISK_ALERT, async (alertData: RiskAlertContext) => {
      console.log('CoachGuardian: Received RISK ALERT. Generating memory-backed nudge...');
      await this.generateNudge(alertData);
    });
  }

  async generateNudge(context: RiskAlertContext): Promise<NudgeRecord> {
    const userId = context.userId || 'user-123';
    const { profile } = await profileService.getProfile(userId);
    const tx = context.triggerTransaction;
    const goal = context.activeGoal || profile.goals[0] || { name: 'Emergency Fund', target: 50000, current: 22000 };
    const opportunityPct = calculateOpportunityCost(tx.amount, goal.target);
    const merchantLabel = tx.merchant || tx.category;

    let recalled: RecalledMemoryItem[] = [];
    let reflection = '';

    if (hindsightService.isConfigured()) {
      try {
        const [recallRes, reflectRes] = await Promise.all([
          hindsightService.recall(
            userId,
            `Triggers, tone preferences, goals, and past nudge outcomes for ${merchantLabel} ${tx.category} spending`,
            { budget: 'mid', limit: 5 }
          ),
          hindsightService.reflect(
            userId,
            `Briefly describe the best coaching tone and goal anchor for this user during a ₹${tx.amount} ${tx.category} purchase.`,
            { budget: 'low', includeFacts: false }
          ),
        ]);
        recalled = recallRes.results;
        reflection = reflectRes.text;
      } catch (err) {
        console.warn('CoachGuardian Hindsight lookup skipped:', err instanceof Error ? err.message : err);
      }
    }

    const memorySection = recalled.length
      ? recalled.map((m, idx) => `${idx + 1}. ${m.text}`).join('\n')
      : 'No past memories available yet.';

    const systemPrompt = `You are CoachGuardian, a caring financial coach for Kuber-Saathi.
Task: Write a short Pause-and-Reflect nudge for a risky discretionary spend.
Rules:
1. Language: Warm Hinglish (Hindi + English mix).
2. Respect the user's learned tone preference from Hindsight memory (never scold or guilt-trip if they dislike strict warnings).
3. Reference one relevant past pattern or preference if present in memory (do not invent facts).
4. Anchor ₹${tx.amount} as ${opportunityPct}% of "${goal.name}" (target ₹${goal.target}).
5. ABSOLUTELY NO recommendations to buy, purchase, subscribe, or spend money.
6. Maximum 2 sentences.`;

    const userPrompt = `User: ${profile.name}
Transaction: ₹${tx.amount} at ${merchantLabel} (${tx.category})
DDSB Drop: ${context.dropPercentage.toFixed(1)}%
Recalled Hindsight Memories:
${memorySection}
Reflection Summary:
${reflection || 'No reflection available yet.'}`;

    const fallbackNudge = `Ek pause lein — ₹${tx.amount} (${merchantLabel}) aapke "${goal.name}" ka ${opportunityPct}% hai. Kya yeh abhi zaroori hai ya aap kal tak delay kar sakte hain?`;
    let nudgeText = '';
    try {
      nudgeText = await groqService.completeText(systemPrompt, userPrompt, {
        temperature: 0.4,
        maxTokens: 800,
      });
    } catch (err) {
      console.error('CoachGuardian Groq error:', err instanceof Error ? err.message : err);
    }
    if (!nudgeText || !nudgeText.trim()) {
      nudgeText = fallbackNudge;
    }

    if (!this.passesSafetyGate(nudgeText)) {
      console.warn('CoachGuardian: Safety gate softened generated nudge.');
      nudgeText = `Ek chota pause: ₹${tx.amount} (${merchantLabel}) aapke "${goal.name}" goal ka ${opportunityPct}% hai. Aapke past pattern ke hisaab se thoda soch ke decision lena best rahega.`;
    }

    const record: NudgeRecord = {
      id: `nudge-${Date.now()}`,
      message: nudgeText,
      tone: recalled.length ? 'Memory-Adaptive' : 'Balanced',
      category: tx.category,
      amount: tx.amount,
      merchant: merchantLabel,
      recalledMemories: recalled.map((m) => ({ id: m.id, text: m.text, type: m.type })),
      usedMemory: recalled.length > 0,
      reaction: null,
      createdAt: new Date().toISOString(),
    };

    await profileService.saveNudge(userId, record);

    EventBus.emit(AgentEvents.NUDGE_REQUIRED, {
      ...record,
      userId,
    });

    return record;
  }

  /**
   * Word-boundary safety gate — prevents accidental substring blocks like "lo" inside "low", "look", "follow", or "chalo".
   */
  public passesSafetyGate(text: string): boolean {
    const forbiddenPatterns = [
      /\bbuy\b/i,
      /\bpurchase\b/i,
      /\binvest\s+in\b/i,
      /\bsubscribe\b/i,
      /\bkhareedo\b/i,
      /\bkhareed\s+lo\b/i,
      /\ble\s+lo\b/i,
      /\border\s+now\b/i,
    ];

    for (const pattern of forbiddenPatterns) {
      if (pattern.test(text)) {
        console.warn(`Safety Gate Blocked: matched ${pattern}`);
        return false;
      }
    }
    return true;
  }
}
