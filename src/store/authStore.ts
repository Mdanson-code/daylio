import { create } from 'zustand';
import * as localAuth from '../services/localAuthService';
import type { User } from '../types';

interface AuthState {
  user: User | null | undefined;
  username: string | null;
  loading: boolean;
  error: string | null;
  isFirstTime: boolean;
  initialize: () => void;
  signIn: (username: string, password: string) => Promise<void>;
  signUp: (username: string, password: string) => Promise<void>;
  signOut: () => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: undefined,
  username: null,
  loading: false,
  error: null,
  isFirstTime: false,

  initialize: () => {
    try {
      const currentUser = localAuth.getCurrentUser();
      const isFirstTime = !localAuth.userExists();
      
      if (currentUser) {
        set({ 
          user: {
            id: currentUser.userId,
            username: currentUser.username,
            email: `${currentUser.username}@local`,
            created_at: new Date().toISOString()
          },
          username: currentUser.username,
          isFirstTime: false
        });
      } else {
        set({ user: null, username: null, isFirstTime });
      }
    } catch (error: any) {
      console.error('Auth initialization error:', error);
      set({ user: null, username: null, error: error.message, isFirstTime: false });
    }
  },

  signIn: async (username: string, password: string) => {
    set({ loading: true, error: null });
    try {
      const result = await localAuth.signIn(username, password);
      
      set({ 
        user: {
          id: result.userId,
          username: result.username,
          email: `${result.username}@local`,
          created_at: new Date().toISOString()
        },
        username: result.username,
        loading: false,
        error: null
      });
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  signUp: async (username: string, password: string) => {
    set({ loading: true, error: null });
    try {
      const result = await localAuth.signUp(username, password);
      
      const newUser = {
        id: result.userId,
        username: result.username,
        email: `${result.username}@local`,
        created_at: new Date().toISOString()
      };
      
      set({ 
        user: newUser,
        username: result.username,
        loading: false,
        error: null,
        isFirstTime: false
      });
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  signOut: () => {
    try {
      localAuth.signOut();
      set({ user: null, username: null });
    } catch (error: any) {
      set({ error: error.message });
    }
  },

  logout: () => {
    try {
      localAuth.signOut();
      set({ user: null, username: null });
    } catch (error: any) {
      set({ error: error.message });
    }
  },
}));
