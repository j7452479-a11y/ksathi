import { hindsightService, MemoryItemPayload } from './hindsightService';
import { groqService } from './groqService';
import { profileService } from './profileService';
import { calculateOpportunityCost } from '../engine/mathHelper';

export function buildSeedMemories(): MemoryItemPayload[] {
  const daysAgo = (days: number, hour = 20, minute = 0) => {
    const d = new Date();
    d.setDate(d.getDate() - days);
    d.setHours(hour, minute, 0, 0);
    return d.toISOString();
  };

  return [
    {
      content:
        'Aditi Sharma works as a product analyst in Pune. Her salary arrives on the 1st of every month. Her top priority goal is building a ₹50,000 Emergency Fund (currently ₹22,000 saved) because of an unexpected family hospital bill last year.',
      context: 'user-profile',
      timestamp: daysAgo(29, 10, 0),
      tags: ['profile', 'goal', 'salary'],
      documentId: 'seed-profile-1',
    },
    {
      content:
        'Aditi also wants to pay off ₹30,000 in Credit Card Debt (₹12,000 cleared so far) and maintain a ₹25,000 Parents Medical Buffer. She feels proud whenever she converts ₹100–₹200 spare cash into Digital Gold.',
      context: 'user-goals',
      timestamp: daysAgo(28, 11, 30),
      tags: ['goal', 'investment', 'preference'],
      documentId: 'seed-goals-1',
    },
    {
      content:
        'User correction / merchant alias: Whenever Aditi logs "Mummy Meds" or "Apollo", it means essential family medicine under Health (Needs), never discretionary Shopping.',
      context: 'merchant-alias',
      timestamp: daysAgo(25, 19, 15),
      tags: ['merchant-alias', 'health', 'needs'],
      documentId: 'seed-alias-1',
    },
    {
      content:
        'User correction / merchant alias: "Chai Point" and "Tapri" mean afternoon tea breaks (Food & Dining, Wants). Aditi prefers keeping snacks under ₹150 per workday.',
      context: 'merchant-alias',
      timestamp: daysAgo(23, 16, 45),
      tags: ['merchant-alias', 'food', 'budget'],
      documentId: 'seed-alias-2',
    },
    {
      content:
        'Transaction & trigger: Aditi ordered ₹790 from Zomato at 11:15 PM on a Tuesday after a stressful sprint review. She ignored a strict guilt-tripping warning ("STOP wasting money!") and felt annoyed by scolding language.',
      context: 'nudge-outcome',
      timestamp: daysAgo(21, 23, 15),
      tags: ['food-delivery', 'late-night', 'nudge-ignored', 'tone-feedback'],
      documentId: 'seed-ep-1',
    },
    {
      content:
        'Explicit coaching preference from Aditi: "Please don\'t scold me or sound like a strict lecture. Short, warm Hinglish reminders that compare the spend to my Emergency Fund or Parents Medical Buffer make me actually pause."',
      context: 'user-preference',
      timestamp: daysAgo(20, 9, 20),
      tags: ['tone-feedback', 'preference', 'hinglish'],
      documentId: 'seed-pref-1',
    },
    {
      content:
        'Transaction & trigger: Friday night at 10:40 PM, Aditi opened Swiggy Instamart for ₹640 snacks. CoachGuardian sent a gentle 2-line Hinglish nudge comparing ₹640 to 1.3% of her Emergency Fund. Reaction: FOLLOWED — she cooked maggi/poha at home and saved ₹640.',
      context: 'nudge-outcome',
      timestamp: daysAgo(17, 22, 40),
      tags: ['food-delivery', 'late-night', 'nudge-followed', 'goal-anchor'],
      documentId: 'seed-ep-2',
    },
    {
      content:
        'Payday spike pattern: On the 2nd of the month (day after salary), Aditi spent ₹3,499 on Myntra weekend sale shopping. She later admitted she regrets impulse fashion purchases made within 48 hours of payday.',
      context: 'spending-pattern',
      timestamp: daysAgo(15, 21, 5),
      tags: ['payday', 'shopping', 'impulse-trigger'],
      documentId: 'seed-ep-3',
    },
    {
      content:
        'Win & habit shift: Aditi brewed filter coffee at home 4 weekdays in a row instead of Starbucks (₹420 each), saving ₹1,680 toward her Emergency Fund. Positive celebration nudges motivated her to keep the streak alive.',
      context: 'positive-habit',
      timestamp: daysAgo(12, 8, 50),
      tags: ['coffee', 'win', 'streak'],
      documentId: 'seed-ep-4',
    },
    {
      content:
        'Transaction & trigger: Late Wednesday night (11:30 PM), Aditi ordered ₹850 from Zomato after working overtime. When reminded about her Credit Card Debt target and a 24-hour cooling-off pause, she DELAYED the order and spent ₹220 on simple dal-khichdi instead.',
      context: 'nudge-outcome',
      timestamp: daysAgo(9, 23, 30),
      tags: ['food-delivery', 'late-night', 'nudge-delayed', 'overtime'],
      documentId: 'seed-ep-5',
    },
    {
      content:
        'Investment preference: When her DDSB safety buffer stays above 15 days, Aditi prefers conservative Liquid Funds or small ₹100–₹250 Digital Gold round-ups rather than volatile crypto or stocks.',
      context: 'investment-preference',
      timestamp: daysAgo(7, 13, 0),
      tags: ['investment', 'preference', 'digital-gold'],
      documentId: 'seed-inv-1',
    },
    {
      content:
        'Recent episode: Yesterday at 11:22 PM after a tough client call, Aditi placed a ₹680 Zomato order. She noted she wants to break her late-night weekday delivery habit and hit a 7-day home-dinner streak before month-end.',
      context: 'recent-episode',
      timestamp: daysAgo(1, 23, 22),
      tags: ['food-delivery', 'late-night', 'streak', 'goal'],
      documentId: 'seed-ep-6',
    },
  ];
}

export async function seedUserMemory(userId = 'user-123') {
  const items = buildSeedMemories();
  const result = await hindsightService.retainBatch(userId, items, 'kuber-saathi-seed-v1');
  return {
    bankId: result.bankId,
    seededCount: result.count,
    response: result.response,
  };
}

export interface MemoryComparisonResult {
  scenario: {
    merchant: string;
    amount: number;
    category: string;
    timeOfDay: string;
    contextNote?: string;
  };
  withoutMemory: {
    label: string;
    response: string;
    memoriesUsed: number;
  };
  withMemory: {
    label: string;
    response: string;
    memoriesUsed: number;
    recalledMemories: Array<{ id: string; text: string; type?: string | null; occurredAt?: string | null }>;
    reflectionSummary: string;
  };
  model: string;
  bankId: string;
}

export async function compareMemoryVsStateless(
  userId: string,
  scenario: { merchant: string; amount: number; category: string; timeOfDay: string; contextNote?: string }
): Promise<MemoryComparisonResult> {
  const { profile } = await profileService.getProfile(userId);
  const topGoal = profile.goals[0] || { name: 'Emergency Fund', target: 50000, current: 22000 };
  const opportunityPct = calculateOpportunityCost(scenario.amount, topGoal.target);

  const recallQuery = `Spending patterns, triggers, merchant aliases, coaching tone preference, and past nudge reactions for ${scenario.merchant}, ${scenario.category}, and ${scenario.timeOfDay} purchases`;
  const [recalled, reflected] = await Promise.all([
    hindsightService.recall(userId, recallQuery, { budget: 'mid', limit: 6 }),
    hindsightService.reflect(
      userId,
      `In 2 short sentences, summarize what coaching tone, triggers, and goal anchors work best for this user during a ${scenario.timeOfDay} ${scenario.category} spend at ${scenario.merchant}.`,
      { budget: 'low', includeFacts: true }
    ),
  ]);

  const statelessSystem = 'You are a basic financial chatbot with NO memory of the user. Give a brief 2-sentence generic spending tip.';
  const statelessUser = `User spent ₹${scenario.amount} at ${scenario.merchant} (${scenario.category}) around ${scenario.timeOfDay}. Respond with a short nudge.`;

  const memoryContextBlock = recalled.results.length > 0
    ? recalled.results.map((m, i) => `${i + 1}. ${m.text}`).join('\n')
    : 'No prior memories recalled yet.';

  const statefulSystem = `You are Kuber-Saathi CoachGuardian powered by Hindsight persistent memory.
Rules:
1. Reference specific past patterns, triggers, merchant habits, or past nudge outcomes from the recalled memories below (NEVER invent facts).
2. Adapt your tone strictly to the user's learned preference (warm, non-scolding Hinglish — never guilt-trip).
3. Anchor ₹${scenario.amount} (${opportunityPct}% of ${topGoal.name}) to a real goal from memory or profile.
4. Keep it crisp: max 3 short sentences. Do NOT recommend buying or spending more money.`;

  const statefulUser = `Current Event:
- User: ${profile.name}
- Transaction: ₹${scenario.amount} at ${scenario.merchant} (${scenario.category}) at ${scenario.timeOfDay}
- Extra context: ${scenario.contextNote || 'None'}
- Current DDSB Safety Runway: ${profile.currentDDSB} days

Recalled Hindsight Memories:
${memoryContextBlock}

Hindsight Reflection:
${reflected.text || 'Not enough history yet.'}

Generate the personalized intervention now.`;

  const [genericReply, personalizedReply] = await Promise.all([
    groqService.completeText(statelessSystem, statelessUser, { temperature: 0.4, maxTokens: 700 }),
    groqService.completeText(statefulSystem, statefulUser, { temperature: 0.45, maxTokens: 900 }),
  ]);

  return {
    scenario,
    withoutMemory: {
      label: 'Without Hindsight Memory (Stateless)',
      response: genericReply,
      memoriesUsed: 0,
    },
    withMemory: {
      label: 'With Hindsight Memory (Personalized)',
      response: personalizedReply,
      memoriesUsed: recalled.results.length,
      recalledMemories: recalled.results.map((m) => ({
        id: m.id,
        text: m.text,
        type: m.type,
        occurredAt: m.occurredAt,
      })),
      reflectionSummary: reflected.text,
    },
    model: groqService.getModelInfo().primaryModel,
    bankId: recalled.bankId,
  };
}
