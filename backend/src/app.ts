import 'dotenv/config';
import express, { Request, Response } from 'express';
import cors from 'cors';

import {
  DataScribeAgent,
  RiskArchitectAgent,
  CoachGuardianAgent,
  WealthGrowthAgent,
  EventBus,
  AgentEvents,
} from './agents';
import { agentService } from './services/agentService';
import { groqService, GroqServiceError, ToolDefinition, ChatMessage } from './services/groqService';
import { hindsightService } from './services/hindsightService';
import { profileService } from './services/profileService';
import { compareMemoryVsStateless, seedUserMemory } from './services/memoryDemoService';
import { updateNudgeWeight } from './engine/mathHelper';
import { isFirestoreReady } from './config/firebase';

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

const PORT = Number(process.env.PORT) || 3001;

// Initialize event-driven Agent Orchestra
const dataScribe = new DataScribeAgent();
new RiskArchitectAgent();
const coachGuardian = new CoachGuardianAgent();
new WealthGrowthAgent();

console.log('--- The Agent Orchestra (Groq + Hindsight Cloud) is Initialized ---');

function getErrorStatus(error: unknown): number {
  if (error instanceof GroqServiceError && error.statusCode) {
    return error.statusCode >= 400 && error.statusCode < 600 ? error.statusCode : 502;
  }
  return 500;
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unexpected server error';
}

// ---------- Health ----------

async function buildHealthPayload(userId = 'user-123') {
  const hindsight = await hindsightService.getStatus(userId);
  return {
    status: 'The Agent Orchestra is Online',
    version: '2.0.0',
    llm: groqService.getModelInfo(),
    hindsight,
    firestore: { connected: isFirestoreReady() },
  };
}

app.get('/health', async (req: Request, res: Response) => {
  const userId = typeof req.query.userId === 'string' ? req.query.userId : 'user-123';
  res.json(await buildHealthPayload(userId));
});

app.get('/api/health', async (req: Request, res: Response) => {
  const userId = typeof req.query.userId === 'string' ? req.query.userId : 'user-123';
  res.json(await buildHealthPayload(userId));
});

// ---------- Profile ----------

app.get('/api/profile/:userId', async (req: Request, res: Response) => {
  try {
    const userId = String(req.params.userId || 'user-123');
    const result = await profileService.getProfile(userId);
    res.json({ success: true, ...result });
  } catch (error) {
    res.status(getErrorStatus(error)).json({ success: false, error: getErrorMessage(error) });
  }
});

// ---------- Spend Evaluation (Frontend apiService.evaluateSpend) ----------

app.post('/api/evaluate-spend', async (req: Request, res: Response) => {
  try {
    const { userId = 'user-123', amount, category, merchant, type, location } = req.body || {};
    const numAmount = Number(amount);
    if (!Number.isFinite(numAmount) || numAmount <= 0) {
      res.status(400).json({ error: 'A positive numeric amount is required.' });
      return;
    }
    const result = await agentService.evaluateAndNudge(userId, {
      amount: numAmount,
      category: String(category || 'Others'),
      merchant: merchant ? String(merchant) : undefined,
      type: type ? String(type) : undefined,
      location: location ? String(location) : undefined,
    });
    res.json(result);
  } catch (error) {
    res.status(getErrorStatus(error)).json({ error: getErrorMessage(error) });
  }
});

// ---------- Agent 1: DataScribe ----------

app.post('/api/agent/process-text', async (req: Request, res: Response) => {
  try {
    const { text, userId = 'user-123' } = req.body || {};
    if (!text || typeof text !== 'string' || !text.trim()) {
      res.status(400).json({ success: false, error: 'Non-empty "text" field is required.' });
      return;
    }
    const result = await dataScribe.processText(text, String(userId));
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('DataScribe /process-text error:', getErrorMessage(error));
    res.status(getErrorStatus(error)).json({ success: false, error: getErrorMessage(error) });
  }
});

app.post('/api/agent/process-voice', async (req: Request, res: Response) => {
  try {
    const { audioBase64, userId = 'user-123', mimeType } = req.body || {};
    await dataScribe.processVoice(audioBase64, userId, mimeType);
  } catch (error) {
    res.status(501).json({ success: false, error: getErrorMessage(error) });
  }
});

// ---------- Memory-Powered Chat Agent (Groq Tool Calling + Hindsight) ----------

const CHAT_TOOLS: ToolDefinition[] = [
  {
    type: 'function',
    function: {
      name: 'recall_memories',
      description: 'Search the user\'s persistent Hindsight memory bank for past spending patterns, merchant aliases, goals, triggers, or nudge reactions.',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Natural language search query for relevant memories.' },
        },
        required: ['query'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'retain_memory',
      description: 'Save a new user preference, merchant alias correction, goal update, or spending reflection into persistent Hindsight memory.',
      parameters: {
        type: 'object',
        properties: {
          content: { type: 'string', description: 'Clear factual sentence describing what to remember.' },
          context: { type: 'string', description: 'Short label like user-preference, merchant-alias, goal, or feedback.' },
        },
        required: ['content'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'reflect_on_habits',
      description: 'Ask Hindsight to synthesize high-level insights across all of the user\'s memories (triggers, tone preferences, habit trends).',
      parameters: {
        type: 'object',
        properties: {
          question: { type: 'string', description: 'Question to reason over across the memory bank.' },
        },
        required: ['question'],
      },
    },
  },
];

app.post('/api/agent/chat', async (req: Request, res: Response) => {
  try {
    const { message, userId = 'user-123', history = [] } = req.body || {};
    if (!message || typeof message !== 'string' || !message.trim()) {
      res.status(400).json({ success: false, error: 'Non-empty "message" field is required.' });
      return;
    }

    const safeUserId = String(userId);
    const { profile } = await profileService.getProfile(safeUserId);

    // Pre-recall baseline context so even if the model skips calling recall_memories, it is grounded.
    let preRecalled: Array<{ id: string; text: string; type?: string | null }> = [];
    if (hindsightService.isConfigured()) {
      try {
        const resRecall = await hindsightService.recall(safeUserId, message, { budget: 'low', limit: 4 });
        preRecalled = resRecall.results.map((r) => ({ id: r.id, text: r.text, type: r.type }));
      } catch (err) {
        console.warn('Chat pre-recall skipped:', err instanceof Error ? err.message : err);
      }
    }

    const sanitizedHistory: ChatMessage[] = Array.isArray(history)
      ? history
          .slice(-6)
          .filter((h: any) => h && (h.role === 'user' || h.role === 'assistant') && typeof h.content === 'string')
          .map((h: any) => ({ role: h.role, content: h.content }))
      : [];

    const systemPrompt = `You are Kuber-Saathi, a memory-powered personal finance coach with persistent Hindsight Cloud memory.
User: ${profile.name} | Liquid Savings: ₹${profile.liquidSavings} | Short-Term Debt: ₹${profile.shortTermDebt} | DDSB Runway: ${profile.currentDDSB} days.
Goals: ${profile.goals.map((g) => `${g.name} (₹${g.current}/₹${g.target})`).join(', ')}.

Pre-recalled memories:
${preRecalled.length ? preRecalled.map((m, i) => `${i + 1}. ${m.text}`).join('\n') : 'None yet.'}

Instructions:
- Use retain_memory whenever the user shares a new preference, rule, merchant alias, goal change, or coaching feedback (e.g., "Remember that...", "Call X essential", "Don't scold me").
- Use recall_memories or reflect_on_habits when asked about past habits, trends, or why you suggested something.
- Speak in concise, warm Hinglish/English respecting learned preferences. Never fabricate past memories.
- Formatting: use short plain-text sentences or simple "•" bullet points. Do NOT output markdown tables (no "|---|" pipes) or raw "**" bold markers.`;

    const result = await groqService.runWithTools({
      systemPrompt,
      userPrompt: message.trim(),
      history: sanitizedHistory,
      tools: CHAT_TOOLS,
      executeTool: async (toolName, args) => {
        if (toolName === 'recall_memories') {
          const query = String(args.query || message);
          const recalled = await hindsightService.recall(safeUserId, query, { budget: 'mid', limit: 6 });
          preRecalled = recalled.results.map((r) => ({ id: r.id, text: r.text, type: r.type }));
          return { count: recalled.results.length, memories: recalled.results.map((r) => r.text) };
        }
        if (toolName === 'retain_memory') {
          const content = String(args.content || '').trim();
          if (!content) throw new Error('Memory content cannot be empty.');
          const context = String(args.context || 'chat-memory');
          await hindsightService.retain(safeUserId, {
            content,
            context,
            tags: ['chat-learned', context],
          });
          EventBus.emit(AgentEvents.MEMORY_UPDATED, { userId: safeUserId, reason: 'chat-retain' });
          return { saved: true, content };
        }
        if (toolName === 'reflect_on_habits') {
          const question = String(args.question || message);
          const reflected = await hindsightService.reflect(safeUserId, question, { budget: 'low', includeFacts: true });
          return { reflection: reflected.text, basedOnCount: reflected.basedOnCount };
        }
        throw new Error(`Unknown tool "${toolName}"`);
      },
    });

    res.json({
      success: true,
      reply: result.reply,
      model: result.model,
      degraded: Boolean(result.degraded),
      recalledMemories: preRecalled,
      toolTrace: result.toolTrace,
    });
  } catch (error) {
    console.error('Chat error:', getErrorMessage(error));
    res.status(getErrorStatus(error)).json({ success: false, error: getErrorMessage(error) });
  }
});

// ---------- Nudge Feedback Loop (Retains Learning Into Hindsight) ----------

app.post('/api/agent/feedback', async (req: Request, res: Response) => {
  try {
    const { userId = 'user-123', nudgeId, reaction, note, nudgeMessage, merchant, category, amount } = req.body || {};
    if (!['Followed', 'Ignored', 'Delayed'].includes(reaction)) {
      res.status(400).json({ success: false, error: 'reaction must be Followed, Ignored, or Delayed.' });
      return;
    }

    const safeUserId = String(userId);
    const { profile } = await profileService.getProfile(safeUserId);
    const resultNum: 0 | 1 = reaction === 'Ignored' ? 0 : 1;
    const newWeight = updateNudgeWeight(profile.nudgeWeight, resultNum, 0.55);

    if (nudgeId) {
      await profileService.updateNudgeReaction(safeUserId, String(nudgeId), reaction, newWeight);
    } else {
      await profileService.saveProfile(safeUserId, { nudgeWeight: newWeight });
    }

    const learningText = `Nudge outcome (${reaction}): On a ₹${amount ?? 'unknown'} spend at ${merchant || category || 'a merchant'}, Kuber-Saathi said "${nudgeMessage || 'a pause-and-reflect nudge'}". User reaction was ${reaction.toUpperCase()}.${note ? ` User note: "${note}".` : ''}`;

    let retained = false;
    if (hindsightService.isConfigured()) {
      await hindsightService.retain(safeUserId, {
        content: learningText,
        context: 'nudge-outcome',
        tags: ['nudge-outcome', `nudge-${reaction.toLowerCase()}`],
        metadata: {
          reaction,
          merchant: String(merchant || ''),
          category: String(category || ''),
        },
      });
      retained = true;
      EventBus.emit(AgentEvents.MEMORY_UPDATED, { userId: safeUserId, reason: 'feedback', reaction });
    }

    res.json({
      success: true,
      reaction,
      nudgeWeight: Number(newWeight.toFixed(3)),
      memoryRetained: retained,
    });
  } catch (error) {
    res.status(getErrorStatus(error)).json({ success: false, error: getErrorMessage(error) });
  }
});

// ---------- Debug / Demo Risk Trigger ----------

app.post('/api/agent/test-risk', async (req: Request, res: Response) => {
  try {
    const { userId = 'user-123', drop = 18, amount = 850, merchant = 'Zomato', category = 'Food & Dining' } = req.body || {};
    const nudge = await coachGuardian.generateNudge({
      userId: String(userId),
      dropPercentage: Number(drop),
      triggerTransaction: { amount: Number(amount), merchant: String(merchant), category: String(category), type: 'Wants' },
    });
    res.json({ success: true, message: 'Risk Alert Processed', nudge });
  } catch (error) {
    res.status(getErrorStatus(error)).json({ success: false, error: getErrorMessage(error) });
  }
});

// ---------- Hindsight Memory Endpoints ----------

app.get('/api/memory/status', async (req: Request, res: Response) => {
  const userId = typeof req.query.userId === 'string' ? req.query.userId : 'user-123';
  const status = await hindsightService.getStatus(userId);
  res.json(status);
});

app.get('/api/memory/list', async (req: Request, res: Response) => {
  try {
    const userId = typeof req.query.userId === 'string' ? req.query.userId : 'user-123';
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 30));
    const q = typeof req.query.q === 'string' && req.query.q.trim() ? req.query.q.trim() : undefined;
    const data = await hindsightService.listMemories(userId, { limit, q });
    res.json({ success: true, ...data });
  } catch (error) {
    res.status(502).json({ success: false, error: getErrorMessage(error) });
  }
});

app.post('/api/memory/retain', async (req: Request, res: Response) => {
  try {
    const { userId = 'user-123', content, context = 'user-note', tags = ['manual'] } = req.body || {};
    if (!content || typeof content !== 'string' || !content.trim()) {
      res.status(400).json({ success: false, error: 'Non-empty "content" field is required.' });
      return;
    }
    const result = await hindsightService.retain(String(userId), {
      content: content.trim(),
      context: String(context),
      tags: Array.isArray(tags) ? tags.map(String) : ['manual'],
    });
    EventBus.emit(AgentEvents.MEMORY_UPDATED, { userId: String(userId), reason: 'manual-retain' });
    res.json({ success: true, bankId: result.bankId, response: result.response });
  } catch (error) {
    res.status(502).json({ success: false, error: getErrorMessage(error) });
  }
});

app.post('/api/memory/recall', async (req: Request, res: Response) => {
  try {
    const { userId = 'user-123', query, limit = 8 } = req.body || {};
    if (!query || typeof query !== 'string' || !query.trim()) {
      res.status(400).json({ success: false, error: 'Non-empty "query" field is required.' });
      return;
    }
    const result = await hindsightService.recall(String(userId), query.trim(), {
      budget: 'mid',
      limit: Math.min(20, Number(limit) || 8),
    });
    res.json({ success: true, ...result });
  } catch (error) {
    res.status(502).json({ success: false, error: getErrorMessage(error) });
  }
});

app.post('/api/memory/reflect', async (req: Request, res: Response) => {
  try {
    const {
      userId = 'user-123',
      query = 'What are this user\'s biggest spending triggers, coaching tone preferences, and habit improvements over time?',
    } = req.body || {};
    const result = await hindsightService.reflect(String(userId), String(query), {
      budget: 'low',
      includeFacts: true,
    });
    res.json({ success: true, ...result });
  } catch (error) {
    res.status(502).json({ success: false, error: getErrorMessage(error) });
  }
});

app.post('/api/memory/compare', async (req: Request, res: Response) => {
  try {
    const {
      userId = 'user-123',
      merchant = 'Zomato',
      amount = 720,
      category = 'Food & Dining',
      timeOfDay = '11:15 PM (late night after work)',
      contextNote = '',
    } = req.body || {};

    const numAmount = Number(amount);
    if (!Number.isFinite(numAmount) || numAmount <= 0) {
      res.status(400).json({ success: false, error: 'Positive numeric amount is required.' });
      return;
    }

    const comparison = await compareMemoryVsStateless(String(userId), {
      merchant: String(merchant),
      amount: numAmount,
      category: String(category),
      timeOfDay: String(timeOfDay),
      contextNote: String(contextNote || ''),
    });

    res.json({ success: true, ...comparison });
  } catch (error) {
    console.error('Memory compare error:', getErrorMessage(error));
    res.status(getErrorStatus(error)).json({ success: false, error: getErrorMessage(error) });
  }
});

app.post('/api/memory/seed', async (req: Request, res: Response) => {
  try {
    const { userId = 'user-123' } = req.body || {};
    const result = await seedUserMemory(String(userId));
    EventBus.emit(AgentEvents.MEMORY_UPDATED, { userId: String(userId), reason: 'seed', count: result.seededCount });
    res.json({ success: true, ...result });
  } catch (error) {
    console.error('Seed memory error:', getErrorMessage(error));
    res.status(502).json({ success: false, error: getErrorMessage(error) });
  }
});

// ---------- SSE Event Stream ----------

app.get('/api/agent/events', (req: Request, res: Response) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  const sendEvent = (event: string, data: unknown) => {
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  };

  sendEvent('CONNECTED', { ok: true, timestamp: new Date().toISOString() });

  const onTransaction = (data: unknown) => sendEvent('TRANSACTION_PROCESSED', data);
  const onDdsb = (data: unknown) => sendEvent('DDSB_UPDATED', data);
  const onRisk = (data: unknown) => sendEvent('RISK_ALERT', data);
  const onNudge = (data: unknown) => sendEvent('AGENT_NUDGE', data);
  const onGrowth = (data: unknown) => sendEvent('GROWTH_OPPORTUNITY', data);
  const onMemory = (data: unknown) => sendEvent('MEMORY_UPDATED', data);

  EventBus.on(AgentEvents.TRANSACTION_RECEIVED, onTransaction);
  EventBus.on(AgentEvents.DDSB_UPDATED, onDdsb);
  EventBus.on(AgentEvents.RISK_ALERT, onRisk);
  EventBus.on(AgentEvents.NUDGE_REQUIRED, onNudge);
  EventBus.on(AgentEvents.GROWTH_OPPORTUNITY, onGrowth);
  EventBus.on(AgentEvents.MEMORY_UPDATED, onMemory);

  const heartbeat = setInterval(() => {
    res.write(': heartbeat\n\n');
  }, 25000);

  req.on('close', () => {
    clearInterval(heartbeat);
    EventBus.off(AgentEvents.TRANSACTION_RECEIVED, onTransaction);
    EventBus.off(AgentEvents.DDSB_UPDATED, onDdsb);
    EventBus.off(AgentEvents.RISK_ALERT, onRisk);
    EventBus.off(AgentEvents.NUDGE_REQUIRED, onNudge);
    EventBus.off(AgentEvents.GROWTH_OPPORTUNITY, onGrowth);
    EventBus.off(AgentEvents.MEMORY_UPDATED, onMemory);
  });
});

app.get('/', (_req: Request, res: Response) => {
  res.send('Kuber-Saathi Agentic Backend (Groq + Hindsight Cloud) is running. Check /api/health.');
});

app.listen(PORT, () => {
  console.log(`Kuber-Saathi Agentic Backend running on http://localhost:${PORT}`);
});
