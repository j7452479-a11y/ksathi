const BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3001').replace(/\/+$/, '');
const API_URL = `${BASE_URL}/api`;

async function requestJson(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const text = await res.text();
  let data = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    throw new Error(`Invalid JSON from server (HTTP ${res.status})`);
  }
  if (!res.ok) {
    throw new Error(data.error || `Request failed with status ${res.status}`);
  }
  return data;
}

export const API_BASE_URL = BASE_URL;

export const apiService = {
  async checkHealth(userId = 'user-123') {
    try {
      return await requestJson(`${API_URL}/health?userId=${encodeURIComponent(userId)}`);
    } catch (err) {
      console.error('Backend offline:', err);
      return null;
    }
  },

  async getProfile(userId = 'user-123') {
    return requestJson(`${API_URL}/profile/${encodeURIComponent(userId)}`);
  },

  async evaluateSpend(context) {
    try {
      return await requestJson(`${API_URL}/evaluate-spend`, {
        method: 'POST',
        body: JSON.stringify(context),
      });
    } catch (err) {
      console.error('Agent Nudge Error:', err);
      return { action: 'ALLOW', recalledMemories: [] };
    }
  },

  async processText(text, userId = 'user-123') {
    return requestJson(`${API_URL}/agent/process-text`, {
      method: 'POST',
      body: JSON.stringify({ text, userId }),
    });
  },

  async chat({ message, userId = 'user-123', history = [] }) {
    return requestJson(`${API_URL}/agent/chat`, {
      method: 'POST',
      body: JSON.stringify({ message, userId, history }),
    });
  },

  async sendFeedback(payload) {
    return requestJson(`${API_URL}/agent/feedback`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async triggerTestRisk(payload = {}) {
    return requestJson(`${API_URL}/agent/test-risk`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async getMemoryStatus(userId = 'user-123') {
    return requestJson(`${API_URL}/memory/status?userId=${encodeURIComponent(userId)}`);
  },

  async listMemories(userId = 'user-123', { limit = 40, q = '' } = {}) {
    const params = new URLSearchParams({ userId, limit: String(limit) });
    if (q.trim()) params.set('q', q.trim());
    return requestJson(`${API_URL}/memory/list?${params.toString()}`);
  },

  async retainMemory({ userId = 'user-123', content, context = 'user-note', tags = ['manual'] }) {
    return requestJson(`${API_URL}/memory/retain`, {
      method: 'POST',
      body: JSON.stringify({ userId, content, context, tags }),
    });
  },

  async recallMemories({ userId = 'user-123', query, limit = 8 }) {
    return requestJson(`${API_URL}/memory/recall`, {
      method: 'POST',
      body: JSON.stringify({ userId, query, limit }),
    });
  },

  async reflectOnMemories({ userId = 'user-123', query }) {
    return requestJson(`${API_URL}/memory/reflect`, {
      method: 'POST',
      body: JSON.stringify({ userId, query }),
    });
  },

  async compareMemory(payload) {
    return requestJson(`${API_URL}/memory/compare`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async seedMemories(userId = 'user-123') {
    return requestJson(`${API_URL}/memory/seed`, {
      method: 'POST',
      body: JSON.stringify({ userId }),
    });
  },
};
