import { EventBus, AgentEvents } from './EventBus';
import { ExtractedTransaction } from './DataScribe';
import { calculateImpulseProbability } from '../engine/mathHelper';
import { profileService } from '../services/profileService';

export interface TransactionReceivedEvent {
  userId: string;
  transaction: ExtractedTransaction;
  oldDDSB: number;
  newDDSB: number;
}

export class RiskArchitectAgent {
  constructor() {
    this.setupListeners();
  }

  private setupListeners() {
    EventBus.on(AgentEvents.TRANSACTION_RECEIVED, async (payload: TransactionReceivedEvent) => {
      try {
        await this.evaluateRisk(payload);
      } catch (error) {
        console.error('RiskArchitect evaluation error:', error);
      }
    });
  }

  async evaluateRisk(payload: TransactionReceivedEvent) {
    const { userId, transaction, oldDDSB, newDDSB } = payload;
    const { profile } = await profileService.getProfile(userId);

    const safeOld = Math.max(oldDDSB, 0.1);
    const dropPercentage = Math.max(0, ((oldDDSB - newDDSB) / safeOld) * 100);

    const hour = new Date().getHours();
    const timeFactor = hour >= 21 || hour < 5 ? 0.85 : hour >= 18 ? 0.55 : 0.25;
    const categoryRisk =
      transaction.type === 'Wants'
        ? transaction.category === 'Shopping' || transaction.category === 'Entertainment'
          ? 0.85
          : 0.7
        : 0.15;
    const scarcityHistory = newDDSB < 10 ? 0.9 : newDDSB < 25 ? 0.55 : 0.25;

    const impulseProbability = calculateImpulseProbability({
      categoryRisk,
      timeFactor,
      scarcityHistory,
    });

    EventBus.emit(AgentEvents.DDSB_UPDATED, {
      userId,
      ddsb: newDDSB,
      oldDDSB,
      dropPercentage,
      impulseProbability,
    });

    const isHighDrop = dropPercentage > 10;
    const isRiskyWant = transaction.type === 'Wants' && transaction.amount >= 400;
    const isHighImpulse = impulseProbability >= 0.55 && transaction.type === 'Wants';

    if (isHighDrop || isRiskyWant || isHighImpulse) {
      console.warn(
        `RiskArchitect: RISK ALERT for ${userId} (drop ${dropPercentage.toFixed(1)}%, Pi=${impulseProbability.toFixed(2)})`
      );
      EventBus.emit(AgentEvents.RISK_ALERT, {
        userId,
        oldDDSB,
        newDDSB,
        dropPercentage,
        impulseProbability,
        activeGoal: profile.goals[0] || { name: 'Emergency Fund', target: 50000, current: 0 },
        triggerTransaction: transaction,
      });
    }
  }
}
