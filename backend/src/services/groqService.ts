export interface ChatMessage {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string | null;
  name?: string;
  tool_call_id?: string;
  tool_calls?: ToolCall[];
}

export interface ToolDefinition {
  type: 'function';
  function: {
    name: string;
    description: string;
    parameters: Record<string, unknown>;
  };
}

export interface ToolCall {
  id: string;
  type: 'function';
  function: {
    name: string;
    arguments: string;
  };
}

export interface GroqCompletionOptions {
  messages: ChatMessage[];
  temperature?: number;
  maxTokens?: number;
  jsonMode?: boolean;
  tools?: ToolDefinition[];
  toolChoice?: 'auto' | 'none';
  timeoutMs?: number;
  model?: string;
}

export interface GroqCompletionResult {
  content: string;
  toolCalls: ToolCall[];
  model: string;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export class GroqServiceError extends Error {
  statusCode?: number;
  retryable: boolean;
  code?: string;

  constructor(message: string, options?: { statusCode?: number; retryable?: boolean; code?: string }) {
    super(message);
    this.name = 'GroqServiceError';
    this.statusCode = options?.statusCode;
    this.retryable = Boolean(options?.retryable);
    this.code = options?.code;
  }
}

export class GroqService {
  private readonly baseUrl = 'https://api.groq.com/openai/v1/chat/completions';
  private readonly primaryModel: string;
  private readonly fallbackModel: string;

  constructor() {
    this.primaryModel = process.env.GROQ_MODEL || 'openai/gpt-oss-120b';
    this.fallbackModel = process.env.GROQ_FALLBACK_MODEL || 'openai/gpt-oss-20b';
  }

  get apiKey(): string {
    return (process.env.GROQ_API_KEY || '').trim();
  }

  isConfigured(): boolean {
    const key = this.apiKey;
    return Boolean(key && !/placeholder|your_|mock/i.test(key));
  }

  getModelInfo() {
    return {
      configured: this.isConfigured(),
      primaryModel: this.primaryModel,
      fallbackModel: this.fallbackModel,
    };
  }

  private async requestModel(model: string, options: GroqCompletionOptions): Promise<GroqCompletionResult> {
    if (!this.isConfigured()) {
      throw new GroqServiceError('GROQ_API_KEY is not configured in backend/.env', {
        statusCode: 503,
        retryable: false,
        code: 'MISSING_API_KEY',
      });
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), options.timeoutMs ?? 25000);

    try {
      const payload: Record<string, unknown> = {
        model,
        messages: options.messages,
        temperature: options.temperature ?? 0.3,
        max_tokens: options.maxTokens ?? 1000,
      };

      if (options.jsonMode) {
        payload.response_format = { type: 'json_object' };
      }
      if (options.tools && options.tools.length > 0) {
        payload.tools = options.tools;
        payload.tool_choice = options.toolChoice ?? 'auto';
      }

      const response = await fetch(this.baseUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      const rawText = await response.text();
      let parsedBody: any;
      try {
        parsedBody = rawText ? JSON.parse(rawText) : {};
      } catch {
        throw new GroqServiceError(`Groq returned non-JSON response (HTTP ${response.status})`, {
          statusCode: response.status,
          retryable: response.status >= 500,
        });
      }

      if (!response.ok) {
        const errCode = parsedBody?.error?.code;
        const errMsg = parsedBody?.error?.message || `Groq API HTTP ${response.status}`;
        const retryable = response.status === 429 || response.status >= 500 || errCode === 'tool_use_failed';
        throw new GroqServiceError(errMsg, {
          statusCode: response.status,
          retryable,
          code: errCode,
        });
      }

      const message = parsedBody?.choices?.[0]?.message;
      if (!message) {
        throw new GroqServiceError('Groq returned empty choices payload', {
          statusCode: 502,
          retryable: true,
        });
      }

      return {
        content: typeof message.content === 'string' ? message.content.trim() : '',
        toolCalls: Array.isArray(message.tool_calls) ? message.tool_calls : [],
        model: parsedBody?.model || model,
        usage: parsedBody?.usage,
      };
    } catch (error) {
      if (error instanceof GroqServiceError) throw error;
      if (error instanceof Error && error.name === 'AbortError') {
        throw new GroqServiceError('Groq request timed out', {
          statusCode: 504,
          retryable: true,
          code: 'TIMEOUT',
        });
      }
      throw new GroqServiceError(error instanceof Error ? error.message : 'Network error calling Groq', {
        statusCode: 502,
        retryable: true,
      });
    } finally {
      clearTimeout(timeout);
    }
  }

  async complete(options: GroqCompletionOptions): Promise<GroqCompletionResult> {
    const firstModel = options.model || this.primaryModel;
    try {
      return await this.requestModel(firstModel, options);
    } catch (error) {
      const shouldFallback =
        error instanceof GroqServiceError && error.retryable && firstModel !== this.fallbackModel;
      if (!shouldFallback) throw error;

      console.warn(
        `Groq primary model (${firstModel}) failed (${error.code || error.statusCode}: ${error.message}). Retrying with fallback (${this.fallbackModel})...`
      );
      return await this.requestModel(this.fallbackModel, options);
    }
  }

  async completeText(systemPrompt: string, userPrompt: string, opts?: { temperature?: number; maxTokens?: number }): Promise<string> {
    const requestedTokens = Math.max(opts?.maxTokens ?? 800, 700);
    const result = await this.complete({
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: opts?.temperature ?? 0.4,
      maxTokens: requestedTokens,
    });
    if (result.content) return result.content;

    // Reasoning models can exhaust budget before emitting visible text; retry once with fallback model & higher cap
    const retry = await this.requestModel(this.fallbackModel, {
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: opts?.temperature ?? 0.4,
      maxTokens: 1200,
    });
    if (!retry.content) {
      throw new GroqServiceError('Groq returned empty text content after retry', {
        statusCode: 502,
        retryable: false,
        code: 'EMPTY_CONTENT',
      });
    }
    return retry.content;
  }

  async completeJson<T>(systemPrompt: string, userPrompt: string, opts?: { temperature?: number; maxTokens?: number }): Promise<T> {
    const result = await this.complete({
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: opts?.temperature ?? 0.1,
      maxTokens: Math.max(opts?.maxTokens ?? 900, 800),
      jsonMode: true,
    });

    const cleaned = result.content.replace(/```json/gi, '').replace(/```/g, '').trim();
    try {
      return JSON.parse(cleaned) as T;
    } catch {
      throw new GroqServiceError(`Model returned invalid JSON: ${cleaned.slice(0, 120)}`, {
        statusCode: 502,
        retryable: false,
        code: 'INVALID_JSON',
      });
    }
  }

  /**
   * Executes a tool-calling agent loop with resilient error handling for malformed
   * tool calls, unknown tool names, runtime tool failures, and provider `tool_use_failed`.
   */
  async runWithTools(params: {
    systemPrompt: string;
    userPrompt: string;
    history?: ChatMessage[];
    tools: ToolDefinition[];
    executeTool: (name: string, args: Record<string, unknown>) => Promise<unknown>;
    maxIterations?: number;
    temperature?: number;
  }): Promise<{ reply: string; toolTrace: Array<{ name: string; args: Record<string, unknown>; status: 'ok' | 'error'; summary: string }>; model: string; degraded?: boolean }> {
    const maxIterations = params.maxIterations ?? 4;
    const toolTrace: Array<{ name: string; args: Record<string, unknown>; status: 'ok' | 'error'; summary: string }> = [];

    const messages: ChatMessage[] = [
      { role: 'system', content: params.systemPrompt },
      ...(params.history || []),
      { role: 'user', content: params.userPrompt },
    ];

    let usedModel = this.primaryModel;

    for (let step = 0; step < maxIterations; step++) {
      let response: GroqCompletionResult;
      try {
        response = await this.complete({
          messages,
          tools: params.tools,
          toolChoice: 'auto',
          temperature: params.temperature ?? 0.4,
          maxTokens: 700,
        });
      } catch (error) {
        if (error instanceof GroqServiceError && error.code === 'tool_use_failed') {
          console.warn('Groq tool_use_failed — falling back to direct response without tools.');
          const fallback = await this.complete({
            messages,
            temperature: params.temperature ?? 0.4,
            maxTokens: 500,
          });
          return {
            reply: fallback.content,
            toolTrace,
            model: fallback.model,
            degraded: true,
          };
        }
        throw error;
      }

      usedModel = response.model;

      if (!response.toolCalls || response.toolCalls.length === 0) {
        return {
          reply: response.content || 'I processed your request, though I had nothing extra to add.',
          toolTrace,
          model: usedModel,
        };
      }

      messages.push({
        role: 'assistant',
        content: response.content || null,
        tool_calls: response.toolCalls,
      });

      for (const call of response.toolCalls) {
        const toolName = call.function?.name || 'unknown';
        let args: Record<string, unknown> = {};

        try {
          const parsed = call.function?.arguments ? JSON.parse(call.function.arguments) : {};
          if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
            args = parsed as Record<string, unknown>;
          } else {
            throw new Error('Tool arguments must be a JSON object');
          }
        } catch (parseErr) {
          const errText = `Invalid arguments JSON for tool "${toolName}": ${parseErr instanceof Error ? parseErr.message : String(parseErr)}`;
          toolTrace.push({ name: toolName, args: {}, status: 'error', summary: errText });
          messages.push({
            role: 'tool',
            tool_call_id: call.id,
            name: toolName,
            content: JSON.stringify({ error: errText }),
          });
          continue;
        }

        try {
          const result = await params.executeTool(toolName, args);
          const serialized = JSON.stringify(result);
          toolTrace.push({
            name: toolName,
            args,
            status: 'ok',
            summary: serialized.length > 180 ? `${serialized.slice(0, 180)}...` : serialized,
          });
          messages.push({
            role: 'tool',
            tool_call_id: call.id,
            name: toolName,
            content: serialized,
          });
        } catch (execErr) {
          const errText = execErr instanceof Error ? execErr.message : 'Tool execution error';
          toolTrace.push({ name: toolName, args, status: 'error', summary: errText });
          messages.push({
            role: 'tool',
            tool_call_id: call.id,
            name: toolName,
            content: JSON.stringify({ error: errText }),
          });
        }
      }
    }

    // Final non-tool turn if loop exhausted max iterations
    const finalTurn = await this.complete({
      messages,
      temperature: params.temperature ?? 0.4,
      maxTokens: 500,
    });
    return {
      reply: finalTurn.content,
      toolTrace,
      model: finalTurn.model,
    };
  }
}

export const groqService = new GroqService();
