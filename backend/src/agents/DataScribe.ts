import { EventBus, AgentEvents } from './EventBus';
import { groqService } from '../services/groqService';
import { hindsightService } from '../services/hindsightService';
import { profileService, TransactionRecord } from '../services/profileService';

export interface ExtractedTransaction {
  id: number;
  amount: number;
  merchant: string;
  category: string;
  type: 'Needs' | 'Wants' | 'Investments';
  confidence: number;
  isAmbiguous: boolean;
  rawText?: string;
  date: string;
  recalledAliases?: string[];
  memoryRetained?: boolean;
}

const VALID_CATEGORIES = [
  'Food & Dining',
  'Groceries',
  'Transport',
  'Shopping',
  'Bills & Utilities',
  'Health',
  'Entertainment',
  'Investments',
  'Others',
];

function normalizeCategory(raw: string): string {
  const lower = (raw || '').toLowerCase();
  if (lower.includes('food') || lower.includes('dining') || lower.includes('snack') || lower.includes('coffee') || lower.includes('tea')) return 'Food & Dining';
  if (lower.includes('grocer') || lower.includes('kirana') || lower.includes('sabzi')) return 'Groceries';
  if (lower.includes('transport') || lower.includes('travel') || lower.includes('uber') || lower.includes('ola') || lower.includes('auto') || lower.includes('fuel')) return 'Transport';
  if (lower.includes('bill') || lower.includes('util') || lower.includes('rent') || lower.includes('recharge') || lower.includes('emi')) return 'Bills & Utilities';
  if (lower.includes('health') || lower.includes('med') || lower.includes('pharma') || lower.includes('doctor')) return 'Health';
  if (lower.includes('entertain') || lower.includes('movie') || lower.includes('game')) return 'Entertainment';
  if (lower.includes('invest') || lower.includes('gold') || lower.includes('fund') || lower.includes('sip')) return 'Investments';
  if (lower.includes('shop') || lower.includes('cloth') || lower.includes('amazon') || lower.includes('myntra')) return 'Shopping';
  return VALID_CATEGORIES.includes(raw) ? raw : 'Others';
}

function inferType(category: string, rawType?: string): 'Needs' | 'Wants' | 'Investments' {
  if (rawType === 'Needs' || rawType === 'Wants' || rawType === 'Investments') return rawType;
  if (category === 'Investments') return 'Investments';
  if (['Groceries', 'Transport', 'Bills & Utilities', 'Health'].includes(category)) return 'Needs';
  return 'Wants';
}

export class DataScribeAgent {
  async processText(text: string, userId = 'user-123'): Promise<ExtractedTransaction> {
    if (!text || !text.trim()) {
      throw new Error('Transaction text is required.');
    }

    // 1. Recall learned merchant aliases / past user corrections from Hindsight
    let aliasHints: string[] = [];
    if (hindsightService.isConfigured()) {
      try {
        const recalled = await hindsightService.recall(
          userId,
          `merchant alias or category correction for: ${text}`,
          { budget: 'low', limit: 4 }
        );
        aliasHints = recalled.results.map((r) => r.text);
      } catch (err) {
        console.warn('DataScribe alias recall skipped:', err instanceof Error ? err.message : err);
      }
    }

    const systemPrompt = `You are DataScribe, an Indian personal finance transaction extractor for Kuber-Saathi.
Extract transaction details from Hinglish or English text and return strictly valid JSON.
Allowed categories: ${VALID_CATEGORIES.join(', ')}.
Allowed types: "Needs", "Wants", "Investments".
If recalled user merchant aliases match the input, follow the user's learned categorization.`;

    const userPrompt = `Text to extract: ${JSON.stringify(text.trim())}

Learned merchant aliases / past corrections from Hindsight memory:
${aliasHints.length ? aliasHints.map((a, i) => `${i + 1}. ${a}`).join('\n') : 'None yet.'}

Return JSON with this exact schema:
{
  "amount": number,
  "merchant": string,
  "category": string,
  "type": "Needs" | "Wants" | "Investments",
  "confidence": number,
  "needsClarification": boolean
}`;

    const data = await groqService.completeJson<{
      amount: number;
      merchant: string;
      category: string;
      type?: string;
      confidence: number;
      needsClarification?: boolean;
    }>(systemPrompt, userPrompt);

    const amount = Number(data.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new Error(`Could not extract a valid positive amount from "${text}".`);
    }

    const category = normalizeCategory(data.category);
    const type = inferType(category, data.type);
    const confidence = Math.min(1, Math.max(0, Number(data.confidence ?? 0.85)));

    const transaction: ExtractedTransaction = {
      id: Date.now(),
      amount,
      merchant: (data.merchant || 'Unknown Merchant').trim(),
      category,
      type,
      confidence,
      isAmbiguous: Boolean(data.needsClarification) || confidence < 0.65,
      rawText: text.trim(),
      date: new Date().toLocaleString('en-IN', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      recalledAliases: aliasHints,
      memoryRetained: false,
    };

    if (!transaction.isAmbiguous) {
      const txRecord: TransactionRecord = {
        id: transaction.id,
        merchant: transaction.merchant,
        amount: transaction.amount,
        category: transaction.category,
        type: transaction.type,
        date: transaction.date,
        rawText: transaction.rawText,
        confidence: transaction.confidence,
      };

      const { oldDDSB, newDDSB } = await profileService.recordTransaction(userId, txRecord);

      if (hindsightService.isConfigured()) {
        try {
          const hour = new Date().getHours();
          const timeSlot = hour >= 21 || hour < 5 ? 'late-night' : hour >= 17 ? 'evening' : hour >= 12 ? 'afternoon' : 'morning';
          await hindsightService.retain(userId, {
            content: `User logged a ${type} transaction: ₹${amount} at ${transaction.merchant} (${category}) during the ${timeSlot}. Raw note: "${transaction.rawText}". DDSB changed from ${oldDDSB} to ${newDDSB} days.`,
            context: 'transaction',
            timestamp: new Date(),
            tags: ['transaction', category.toLowerCase().replace(/[^a-z0-9]+/g, '-'), timeSlot, type.toLowerCase()],
            metadata: {
              merchant: transaction.merchant,
              category,
              amount: String(amount),
            },
          });
          transaction.memoryRetained = true;
          EventBus.emit(AgentEvents.MEMORY_UPDATED, { userId, reason: 'transaction', merchant: transaction.merchant });
        } catch (err) {
          console.warn('DataScribe Hindsight retain failed:', err instanceof Error ? err.message : err);
        }
      }

      EventBus.emit(AgentEvents.TRANSACTION_RECEIVED, {
        userId,
        transaction,
        oldDDSB,
        newDDSB,
      });
    }

    return transaction;
  }

  async processVoice(_audioBase64: string, _userId = 'user-123', _mimeType = 'audio/webm'): Promise<never> {
    throw new Error(
      'Direct audio blob transcription is not enabled on this Groq endpoint; use browser speech-to-text via /api/agent/process-text.'
    );
  }
}
