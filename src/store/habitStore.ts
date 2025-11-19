import { create } from 'zustand';
import { db } from '../config/database';
import type { Habit, HabitCompletion } from '../types';
import { queueSync } from '../services/syncService';
import { generateUUID } from '../utils/uuid';

interface HabitStore {
  habits: Habit[];
  completions: HabitCompletion[];
  loading: boolean;
  fetchHabits: (userId: string) => Promise<void>;
  fetchCompletions: (userId: string) => Promise<void>;
  addHabit: (habit: Omit<Habit, 'habit_id' | 'streak' | 'best_streak' | 'last_completed' | 'created_at' | 'updated_at' | 'synced_at'>) => Promise<void>;
  updateHabit: (habitId: string, updates: Partial<Habit>) => Promise<void>;
  deleteHabit: (habitId: string) => Promise<void>;
  completeHabit: (habitId: string, userId: string) => Promise<void>;
}

export const useHabitStore = create<HabitStore>((set, get) => ({
  habits: [],
  completions: [],
  loading: false,

  fetchHabits: async (userId: string) => {
    set({ loading: true });
    try {
      const habits = await db.habits.where('user_id').equals(userId).toArray();
      set({ habits, loading: false });
    } catch (error) {
      console.error('Error fetching habits:', error);
      set({ loading: false });
    }
  },

  fetchCompletions: async (userId: string) => {
    try {
      const completions = await db.habitCompletions.where('user_id').equals(userId).toArray();
      set({ completions });
    } catch (error) {
      console.error('Error fetching completions:', error);
    }
  },

  addHabit: async (habitData) => {
    const habit: Habit = {
      ...habitData,
      habit_id: generateUUID(),
      streak: 0,
      best_streak: 0,
      last_completed: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      synced_at: null,
    };

    await db.habits.add(habit);
    await queueSync('habits', habit.habit_id, 'create', habit);
    
    set({ habits: [...get().habits, habit] });
  },

  updateHabit: async (habitId, updates) => {
    const updatedHabit = {
      ...updates,
      updated_at: new Date().toISOString(),
      synced_at: null,
    };

    await db.habits.update(habitId, updatedHabit);
    await queueSync('habits', habitId, 'update', updatedHabit);

    set({
      habits: get().habits.map(h => 
        h.habit_id === habitId ? { ...h, ...updatedHabit } : h
      ),
    });
  },

  deleteHabit: async (habitId) => {
    await db.habits.delete(habitId);
    await queueSync('habits', habitId, 'delete', {});

    set({ habits: get().habits.filter(h => h.habit_id !== habitId) });
  },

  completeHabit: async (habitId, userId) => {
    const habit = get().habits.find(h => h.habit_id === habitId);
    if (!habit) {
      return;
    }

    const today = new Date().toISOString().split('T')[0];
    
    // Check if already completed today
    if (habit.last_completed === today) {
      return;
    }

    const completion: HabitCompletion = {
      completion_id: generateUUID(),
      habit_id: habitId,
      user_id: userId,
      completed_date: today,
      created_at: new Date().toISOString(),
    };

    try {
      await db.habitCompletions.add(completion);
      
      const newStreak = habit.streak + 1;
      const newBestStreak = Math.max(newStreak, habit.best_streak);

      const updatedHabit = {
        ...habit,
        streak: newStreak,
        best_streak: newBestStreak,
        last_completed: today,
        updated_at: new Date().toISOString(),
        synced_at: null,
      };

      await db.habits.update(habitId, updatedHabit);
      await queueSync('habits', habitId, 'update', updatedHabit);

      // Update state immediately
      set({ 
        habits: get().habits.map(h => 
          h.habit_id === habitId ? updatedHabit : h
        ),
        completions: [...get().completions, completion]
      });
    } catch (error) {
      console.error('Error in completeHabit:', error);
      throw error;
    }
  },
}));
