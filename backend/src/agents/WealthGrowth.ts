import { EventBus, AgentEvents } from './EventBus';
import { hindsightService } from '../services/hindsightService';

export class WealthGrowthAgent {
  constructor() {
    this.setupListeners();
  }

  private setupListeners() {
    EventBus.on(AgentEvents.DDSB_UPDATED, async (data: { userId: string; ddsb: number }) => {
      await this.evaluateGrowthOpportunity(data.userId, data.ddsb);
    });
  }

  async evaluateGrowthOpportunity(userId: string, ddsb: number) {
    if (ddsb < 15) return;

    let preferredAsset = 'Digital Gold';
    let preferenceNote = '';
    if (hindsightService.isConfigured()) {
      try {
        const recalled = await hindsightService.recall(
          userId,
          'investment preference savings option liquid fund digital gold',
          { budget: 'low', limit: 2 }
        );
        const combined = recalled.results.map((r) => r.text).join(' ');
        if (combined) {
          preferenceNote = recalled.results[0].text;
          if (/liquid fund/i.test(combined) && ddsb >= 20) {
            preferredAsset = 'Liquid Fund';
          }
        }
      } catch (err) {
        console.warn('WealthGrowth recall skipped:', err instanceof Error ? err.message : err);
      }
    }

    const suggestion = {
      userId,
      type: preferredAsset === 'Liquid Fund' ? 'LIQUID_FUND' : 'DIGITAL_GOLD',
      message: preferenceNote
        ? `Your safety buffer is healthy (${ddsb.toFixed(0)} days DDSB). Based on your preference, a small ₹200 ${preferredAsset} round-up fits nicely.`
        : `Your finances look stable (DDSB: ${ddsb.toFixed(0)} days). Consider a ₹150 ${preferredAsset} micro-saving round-up.`,
      amount: preferredAsset === 'Liquid Fund' ? 200 : 150,
      memoryBacked: Boolean(preferenceNote),
    };

    EventBus.emit(AgentEvents.GROWTH_OPPORTUNITY, suggestion);
  }
}
