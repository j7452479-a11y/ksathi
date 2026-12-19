import { HindsightClient } from '@vectorize-io/hindsight-client';

export interface RecalledMemoryItem {
  id: string;
  text: string;
  type?: string | null;
  context?: string | null;
  occurredAt?: string | null;
  entities?: string[];
  tags?: string[];
}

export interface MemoryItemPayload {
  content: string;
  context?: string;
  timestamp?: string | Date;
  tags?: string[];
  metadata?: Record<string, string>;
  documentId?: string;
}

export class HindsightService {
  private client: HindsightClient | null = null;
  private initializedBanks = new Set<string>();
  private readonly bankPrefix: string;

  constructor() {
    this.bankPrefix = (process.env.HINDSIGHT_BANK_PREFIX || 'kuber-saathi').trim();
    this.initClient();
  }

  private get baseUrl(): string {
    return (process.env.HINDSIGHT_API_URL || 'https://api.hindsight.vectorize.io').trim().replace(/\/+$/, '');
  }

  private get apiKey(): string {
    return (process.env.HINDSIGHT_API_KEY || '').trim();
  }

  private initClient() {
    if (!this.apiKey) {
      console.warn('HindsightService: HINDSIGHT_API_KEY is missing. Memory calls will fail until configured.');
      return;
    }
    this.client = new HindsightClient({
      baseUrl: this.baseUrl,
      apiKey: this.apiKey,
      userAgent: 'kuber-saathi/2.0.0',
      maxAttempts: 3,
    });
  }

  private requireClient(): HindsightClient {
    if (!this.client) {
      this.initClient();
    }
    if (!this.client) {
      throw new Error('Hindsight Cloud is not configured (set HINDSIGHT_API_KEY and HINDSIGHT_API_URL in backend/.env).');
    }
    return this.client;
  }

  isConfigured(): boolean {
    return Boolean(this.apiKey && this.baseUrl);
  }

  getBankId(userId = 'user-123'): string {
    const safeUser = userId.replace(/[^a-zA-Z0-9_-]/g, '-');
    return `${this.bankPrefix}-${safeUser}`;
  }

  async ensureBank(userId = 'user-123'): Promise<string> {
    const bankId = this.getBankId(userId);
    if (this.initializedBanks.has(bankId)) return bankId;

    const client = this.requireClient();
    try {
      await client.createBank(bankId, {
        name: `Kuber-Saathi Memory (${userId})`,
        retainMission:
          'Extract personal finance habits, spending triggers (time of day, stress, payday, weekends), merchant aliases, savings goals, coaching tone preferences, and whether the user followed, delayed, or ignored past nudges.',
        reflectMission:
          'You are Kuber-Saathi\'s behavioral finance memory engine. Synthesize what actually triggers impulse spending for this user, which coaching tone and goal anchors work best, and how their habits changed over time.',
        observationsMission:
          'Consolidate recurring spending patterns, nudge effectiveness (followed vs ignored), merchant category corrections, and evolving financial discipline across weeks.',
        enableObservations: true,
      });
      this.initializedBanks.add(bankId);
    } catch (error) {
      console.warn(`Hindsight ensureBank warning for ${bankId}:`, error instanceof Error ? error.message : error);
      // Still mark as attempted only if bank may already exist; otherwise let caller retry later
    }
    return bankId;
  }

  async getStatus(userId = 'user-123') {
    const bankId = this.getBankId(userId);
    if (!this.isConfigured()) {
      return {
        configured: false,
        connected: false,
        baseUrl: this.baseUrl,
        bankId,
        memoryCount: 0,
        error: 'HINDSIGHT_API_KEY not set',
      };
    }

    try {
      const client = this.requireClient();
      const version = await client.getVersion();
      let memoryCount = 0;
      try {
        const list = await client.listMemories(bankId, { limit: 1, offset: 0 });
        memoryCount = list.total ?? list.items?.length ?? 0;
      } catch {
        // Bank might not exist yet until first retain
        memoryCount = 0;
      }
      return {
        configured: true,
        connected: true,
        baseUrl: this.baseUrl,
        bankId,
        apiVersion: (version as { api_version?: string; version?: string })?.api_version ||
          (version as { version?: string })?.version ||
          'connected',
        memoryCount,
      };
    } catch (error) {
      return {
        configured: true,
        connected: false,
        baseUrl: this.baseUrl,
        bankId,
        memoryCount: 0,
        error: error instanceof Error ? error.message : 'Unable to reach Hindsight Cloud',
      };
    }
  }

  async retain(userId: string, item: MemoryItemPayload) {
    const client = this.requireClient();
    const bankId = await this.ensureBank(userId);
    const response = await client.retain(bankId, item.content, {
      context: item.context,
      timestamp: item.timestamp ?? new Date(),
      tags: item.tags,
      metadata: item.metadata,
      documentId: item.documentId,
      async: false,
    });
    return { bankId, response };
  }

  async retainBatch(userId: string, items: MemoryItemPayload[], documentId?: string) {
    const client = this.requireClient();
    const bankId = await this.ensureBank(userId);
    const formatted = items.map((item) => ({
      content: item.content,
      context: item.context,
      timestamp: item.timestamp ?? new Date(),
      tags: item.tags,
      metadata: item.metadata,
      document_id: item.documentId,
    }));
    const response = await client.retainBatch(bankId, formatted, {
      documentId,
      async: false,
    });
    return { bankId, count: items.length, response };
  }

  async recall(
    userId: string,
    query: string,
    options?: {
      maxTokens?: number;
      budget?: 'low' | 'mid' | 'high';
      tags?: string[];
      types?: string[];
      limit?: number;
    }
  ): Promise<{ bankId: string; results: RecalledMemoryItem[] }> {
    const client = this.requireClient();
    const bankId = await this.ensureBank(userId);
    const response = await client.recall(bankId, query, {
      budget: options?.budget ?? 'mid',
      maxTokens: options?.maxTokens ?? 1800,
      tags: options?.tags,
      types: options?.types,
      includeEntities: true,
    });

    const mapped = (response.results || []).slice(0, options?.limit ?? 8).map((item) => ({
      id: item.id,
      text: item.text,
      type: item.type ?? null,
      context: item.context ?? null,
      occurredAt: item.occurred_start || item.mentioned_at || null,
      entities: item.entities || [],
      tags: (item as { tags?: string[] }).tags || [],
    }));

    return { bankId, results: mapped };
  }

  async reflect(
    userId: string,
    query: string,
    options?: { context?: string; budget?: 'low' | 'mid' | 'high'; includeFacts?: boolean }
  ): Promise<{ bankId: string; text: string; basedOnCount: number; facts: string[] }> {
    const client = this.requireClient();
    const bankId = await this.ensureBank(userId);
    const response = await client.reflect(bankId, query, {
      context: options?.context,
      budget: options?.budget ?? 'low',
      includeFacts: options?.includeFacts ?? true,
      abstain: false,
    });

    const basedOnMemories = (response.based_on as { memories?: Array<{ text?: string }> } | null)?.memories || [];
    return {
      bankId,
      text: response.text || '',
      basedOnCount: basedOnMemories.length,
      facts: basedOnMemories.slice(0, 6).map((m) => m.text || '').filter(Boolean),
    };
  }

  async listMemories(userId: string, options?: { limit?: number; offset?: number; q?: string; type?: string }) {
    const client = this.requireClient();
    const bankId = await this.ensureBank(userId);
    const response = await client.listMemories(bankId, {
      limit: options?.limit ?? 30,
      offset: options?.offset ?? 0,
      q: options?.q,
      type: options?.type,
    });
    return {
      bankId,
      total: response.total ?? 0,
      items: (response.items || []).map((item) => ({
        id: item.id,
        text: item.text,
        type: (item as { fact_type?: string; type?: string }).fact_type ||
          (item as { type?: string }).type ||
          'memory',
        context: item.context ?? null,
        date: item.occurred_start || item.mentioned_at || item.date || null,
        tags: (item as { tags?: string[] }).tags || [],
      })),
    };
  }
}

export const hindsightService = new HindsightService();
