import { storageAdapter } from './storageAdapter';

const AUTH_KEY = 'kuber_saathi_auth';

export const authService = {
  login: async (email) => {
    // Mock Login
    if (email) {
      const user = { 
        id: "user-123", 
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
    const user = await storageAdapter.get(AUTH_KEY);
    if (!user) {
        // Auto-login mock user for MVP
        const mockUser = { 
            id: "user-123", 
            name: "Aditi Sharma", 
            email: "aditi@ksathi.com",
            avatar: "👩‍💼" 
        };
        await storageAdapter.set(AUTH_KEY, mockUser);
        return mockUser;
    }
    return user;
  }
};
