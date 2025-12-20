/**
 * LocalStorage Adapter
 * Wraps browser storage to provide a consistent async API (mocking a DB call)
 */

export const storageAdapter = {
  get: async (key) => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch (error) {
      console.error("Error reading from storage", error);
      return null;
    }
  },

  set: async (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error("Error writing to storage", error);
      return false;
    }
  },

  remove: async (key) => {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error("Error removing from storage", error);
      return false;
    }
  },
  
  clear: async () => {
    localStorage.clear();
    return true;
  }
};
