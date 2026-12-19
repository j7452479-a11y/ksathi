import { db, isFirestoreReady } from '../config/firebase';
import { calculateDDSB } from '../engine/mathHelper';

export interface UserGoal {
  id: number | string;
  name: string;
  target: number;
  current: number;
  color: string;
  priority?: string;
}

export interface TransactionRecord {
  id: number | string;
  merchant: string;
  amount: number;
  category: string;
  type: 'Needs' | 'Wants' | 'Investments';
  date: string;
  rawText?: string;
  confidence?: number;
}

export interface NudgeRecord {
  id: string;
  message: string;
  tone: string;
  category?: string;
  amount?: number;
  merchant?: string;
  recalledMemories?: Array<{ id: string; text: string; type?: string | null }>;
  usedMemory: boolean;
  reaction?: 'Followed' | 'Ignored' | 'Delayed' | null;
  createdAt: string;
}

export interface UserProfile {
  id: string;
  name: string;
  liquidSavings: number;
  shortTermDebt: number;
  avgDailyEssential: number;
  currentDDSB: number;
  targetDays: number;
  nudgeWeight: number;
  spendingMix: {
    labels: string[];
    data: number[];
    colors: string[];
  };
  goals: UserGoal[];
  recentTransactions: TransactionRecord[];
  assets: Array<{
    id: number;
    asset_type: string;
    quantity?: number;
    current_value: number;
    purchase_price: number;
    created_date: string;
  }>;
  nudges: NudgeRecord[];
}

export function createDefaultProfile(userId = 'user-123'): UserProfile {
  const base: UserProfile = {
    id: userId,
    name: 'Aditi Sharma',
    liquidSavings: 48000,
    shortTermDebt: 18000,
    avgDailyEssential: 1000,
    currentDDSB: 30,
    targetDays: 180,
    nudgeWeight: 0.55,
    spendingMix: {
      labels: ['Needs', 'Wants', 'Investments'],
      data: [18400, 7950, 9200],
      colors: ['#3b82f6', '#f43f5e', '#10b981'],
    },
    goals: [
      { id: 1, name: 'Emergency Fund', target: 50000, current: 22000, color: '#10b981', priority: 'High' },
      { id: 2, name: 'Credit Card Debt', target: 30000, current: 12000, color: '#f43f5e', priority: 'High' },
      { id: 3, name: 'Parents Medical Buffer', target: 25000, current: 9500, color: '#3b82f6', priority: 'Medium' },
    ],
    recentTransactions: [
      { id: 101, merchant: 'Reliance Fresh', amount: 1420, category: 'Groceries', type: 'Needs', date: 'Today, 10:15 AM' },
      { id: 102, merchant: 'Zomato', amount: 680, category: 'Food & Dining', type: 'Wants', date: 'Yesterday, 11:22 PM' },
      { id: 103, merchant: 'Uber Auto', amount: 190, category: 'Transport', type: 'Needs', date: 'Yesterday, 6:40 PM' },
      { id: 104, merchant: 'Chai Point', amount: 140, category: 'Food & Dining', type: 'Wants', date: '2 days ago, 4:30 PM' },
      { id: 105, merchant: 'Apollo Pharmacy', amount: 950, category: 'Health', type: 'Needs', date: '3 days ago, 7:10 PM' },
    ],
    assets: [
      { id: 1, asset_type: 'digital_gold', quantity: 2.5, current_value: 15500, purchase_price: 12400, created_date: '2026-09-10' },
      { id: 2, asset_type: 'liquid_fund', current_value: 25000, purchase_price: 23900, created_date: '2026-10-15' },
      { id: 3, asset_type: 'digital_gold', quantity: 1.0, current_value: 6200, purchase_price: 6000, created_date: '2026-11-28' },
    ],
    nudges: [],
  };

  base.currentDDSB = calculateDDSB({
    liquidSavings: base.liquidSavings,
    urgentDebt: base.shortTermDebt,
    avgDailyEssentialSpend: base.avgDailyEssential,
  });
  return base;
}

const memoryFallback = new Map<string, UserProfile>();

function normalizeProfile(userId: string, raw: Record<string, any>): UserProfile {
  const defaults = createDefaultProfile(userId);
  const liquidSavings = Number(raw.liquidSavings ?? defaults.liquidSavings);
  const shortTermDebt = Number(raw.shortTermDebt ?? raw.totalDebt ?? defaults.shortTermDebt);
  const avgDailyEssential = Math.max(1, Number(raw.avgDailyEssential ?? raw.avgDailyEssentialSpend ?? defaults.avgDailyEssential));
  const currentDDSB = calculateDDSB({
    liquidSavings,
    urgentDebt: shortTermDebt,
    avgDailyEssentialSpend: avgDailyEssential,
  });

  // Fix legacy percentage-only spendingMix ([60, 25, 15]) if present
  const rawMix = raw.spendingMix;
  const mixLooksLikePercentages =
    rawMix &&
    Array.isArray(rawMix.data) &&
    rawMix.data.length === 3 &&
    rawMix.data.reduce((a: number, b: number) => a + Number(b || 0), 0) <= 105;

  return {
    id: userId,
    name: raw.name || defaults.name,
    liquidSavings,
    shortTermDebt,
    avgDailyEssential,
    currentDDSB,
    targetDays: Number(raw.targetDays ?? defaults.targetDays),
    nudgeWeight: typeof raw.nudgeWeight === 'number' ? raw.nudgeWeight : defaults.nudgeWeight,
    spendingMix: mixLooksLikePercentages || !rawMix ? defaults.spendingMix : rawMix,
    goals: Array.isArray(raw.goals) && raw.goals.length > 0 ? raw.goals : defaults.goals,
    recentTransactions: Array.isArray(raw.recentTransactions) ? raw.recentTransactions : defaults.recentTransactions,
    assets: Array.isArray(raw.assets) ? raw.assets : defaults.assets,
    nudges: Array.isArray(raw.nudges) ? raw.nudges : [],
  };
}

export class ProfileService {
  async getProfile(userId = 'user-123'): Promise<{ profile: UserProfile; source: 'firestore' | 'memory' }> {
    if (isFirestoreReady() && db) {
      try {
        const doc = await db.collection('users').doc(userId).get();
        if (doc.exists) {
          const normalized = normalizeProfile(userId, doc.data() || {});
          memoryFallback.set(userId, normalized);
          return { profile: normalized, source: 'firestore' };
        }
        const created = createDefaultProfile(userId);
        await db.collection('users').doc(userId).set(created);
        memoryFallback.set(userId, created);
        return { profile: created, source: 'firestore' };
      } catch (error) {
        console.warn('Firestore read failed, using in-memory profile:', error instanceof Error ? error.message : error);
      }
    }

    let cached = memoryFallback.get(userId);
    if (!cached) {
      cached = createDefaultProfile(userId);
      memoryFallback.set(userId, cached);
    }
    return { profile: cached, source: 'memory' };
  }

  async saveProfile(userId: string, updates: Partial<UserProfile>): Promise<UserProfile> {
    const { profile } = await this.getProfile(userId);
    const merged: UserProfile = {
      ...profile,
      ...updates,
      id: userId,
    };
    merged.currentDDSB = calculateDDSB({
      liquidSavings: merged.liquidSavings,
      urgentDebt: merged.shortTermDebt,
      avgDailyEssentialSpend: merged.avgDailyEssential,
    });
    memoryFallback.set(userId, merged);

    if (isFirestoreReady() && db) {
      try {
        await db.collection('users').doc(userId).set(merged, { merge: true });
      } catch (error) {
        console.warn('Firestore write failed (kept in memory):', error instanceof Error ? error.message : error);
      }
    }
    return merged;
  }

  async recordTransaction(userId: string, tx: TransactionRecord): Promise<{ profile: UserProfile; oldDDSB: number; newDDSB: number }> {
    const { profile } = await this.getProfile(userId);
    const oldDDSB = profile.currentDDSB;
    const newSavings = Math.max(0, profile.liquidSavings - tx.amount);

    const mix = {
      labels: [...profile.spendingMix.labels],
      data: [...profile.spendingMix.data],
      colors: [...profile.spendingMix.colors],
    };
    if (tx.type === 'Needs') mix.data[0] = (mix.data[0] || 0) + tx.amount;
    else if (tx.type === 'Wants') mix.data[1] = (mix.data[1] || 0) + tx.amount;
    else mix.data[2] = (mix.data[2] || 0) + tx.amount;

    const updated = await this.saveProfile(userId, {
      liquidSavings: newSavings,
      spendingMix: mix,
      recentTransactions: [tx, ...profile.recentTransactions].slice(0, 50),
    });

    if (isFirestoreReady() && db) {
      try {
        await db.collection('users').doc(userId).collection('transactions').add({
          ...tx,
          timestamp: new Date(),
        });
      } catch (error) {
        console.warn('Firestore subcollection tx save skipped:', error instanceof Error ? error.message : error);
      }
    }

    return { profile: updated, oldDDSB, newDDSB: updated.currentDDSB };
  }

  async saveNudge(userId: string, nudge: NudgeRecord): Promise<NudgeRecord> {
    const { profile } = await this.getProfile(userId);
    const updatedNudges = [nudge, ...(profile.nudges || [])].slice(0, 30);
    await this.saveProfile(userId, { nudges: updatedNudges });

    if (isFirestoreReady() && db) {
      try {
        await db.collection('users').doc(userId).collection('nudges').doc(nudge.id).set({
          ...nudge,
          timestamp: new Date(),
        });
      } catch (error) {
        console.warn('Firestore nudge save skipped:', error instanceof Error ? error.message : error);
      }
    }
    return nudge;
  }

  async updateNudgeReaction(userId: string, nudgeId: string, reaction: 'Followed' | 'Ignored' | 'Delayed', newWeight: number): Promise<NudgeRecord | null> {
    const { profile } = await this.getProfile(userId);
    let target: NudgeRecord | null = null;
    const updatedNudges = (profile.nudges || []).map((n) => {
      if (n.id === nudgeId) {
        target = { ...n, reaction };
        return target;
      }
      return n;
    });
    await this.saveProfile(userId, {
      nudges: updatedNudges,
      nudgeWeight: newWeight,
    });
    return target;
  }
}

export const profileService = new ProfileService();
