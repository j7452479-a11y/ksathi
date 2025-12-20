import { storageAdapter } from './storageAdapter';

const AUTH_KEY = 'kuber_saathi_auth';

export const authService = {
  login: async (email) => {
    // Mock Login
    if (email) {
      const user = { 
        id: 1, 
        name: "Aditi Sharma", 
        email: email,
        avatar: "👩‍💼" 
      };
      await storageAdapter.set(AUTH_KEY, user);
      return user;
    }
    throw new Error("Invalid credentials");
  },

  logout: async () => {
    await storageAdapter.remove(AUTH_KEY);
  },

  getCurrentUser: async () => {
    return await storageAdapter.get(AUTH_KEY);
  }
};
