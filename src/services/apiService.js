const API_URL = 'http://localhost:3001/api';

export const apiService = {
  /**
   * Check system health
   */
  async checkHealth() {
    try {
      const res = await fetch(`${API_URL}/health`);
      return await res.json();
    } catch (e) {
      console.error("Backend offline:", e);
      return null;
    }
  },

  /**
   * Evaluate a potential spend for behavioral nudges
   * @param {Object} context { userId, amount, category, location }
   */
  async evaluateSpend(context) {
    try {
      const res = await fetch(`${API_URL}/evaluate-spend`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(context)
      });
      return await res.json();
    } catch (e) {
      console.error("Agent Nudge Error:", e);
      // Fallback: No Nudge
      return { action: "ALLOW" };
    }
  }
};
