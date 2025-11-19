import { create } from 'zustand';
import { db } from '../config/database';
import type { FocusSession } from '../types';
import { generateUUID } from '../utils/uuid';

interface TimerStore {
  currentSession: FocusSession | null;
  sessions: FocusSession[];
  isRunning: boolean;
  isPaused: boolean;
  timeRemaining: number;
  isBreak: boolean;
  loading: boolean;
  
  fetchSessions: (userId: string) => Promise<void>;
  startSession: (userId: string, taskId: string | null, workDuration: number, breakDuration: number) => Promise<void>;
  pauseSession: () => void;
  resumeSession: () => void;
  stopSession: () => Promise<void>;
  completePomodoro: () => Promise<void>;
  tick: () => void;
  getTotalFocusTime: (userId: string, startDate: string, endDate: string) => Promise<number>;
}

export const useTimerStore = create<TimerStore>((set, get) => ({
  currentSession: null,
  sessions: [],
  isRunning: false,
  isPaused: false,
  timeRemaining: 0,
  isBreak: false,
  loading: false,

  fetchSessions: async (userId: string) => {
    set({ loading: true });
    try {
      const sessions = await db.focusSessions
        .where('user_id')
        .equals(userId)
        .reverse()
        .sortBy('started_at');
      set({ sessions, loading: false });
    } catch (error) {
      console.error('Error fetching sessions:', error);
      set({ loading: false });
    }
  },

  startSession: async (userId, taskId, workDuration, breakDuration) => {
    const session: FocusSession = {
      session_id: generateUUID(),
      user_id: userId,
      task_id: taskId,
      work_duration: workDuration,
      break_duration: breakDuration,
      completed_sessions: 0,
      total_focus_minutes: 0,
      started_at: new Date().toISOString(),
      ended_at: null,
      created_at: new Date().toISOString(),
    };

    await db.focusSessions.add(session);

    set({
      currentSession: session,
      isRunning: true,
      isPaused: false,
      timeRemaining: workDuration * 60,
      isBreak: false,
    });
  },

  pauseSession: () => {
    set({ isPaused: true, isRunning: false });
  },

  resumeSession: () => {
    set({ isPaused: false, isRunning: true });
  },

  stopSession: async () => {
    const { currentSession } = get();
    if (!currentSession) return;

    const endedAt = new Date().toISOString();
    await db.focusSessions.update(currentSession.session_id, { ended_at: endedAt });

    set({
      currentSession: null,
      isRunning: false,
      isPaused: false,
      timeRemaining: 0,
      isBreak: false,
    });
  },

  completePomodoro: async () => {
    const { currentSession, isBreak } = get();
    if (!currentSession) return;

    if (!isBreak) {
      const updatedSession = {
        ...currentSession,
        completed_sessions: currentSession.completed_sessions + 1,
        total_focus_minutes: currentSession.total_focus_minutes + currentSession.work_duration,
      };

      await db.focusSessions.update(currentSession.session_id, updatedSession);

      set({
        currentSession: updatedSession,
        isBreak: true,
        timeRemaining: currentSession.break_duration * 60,
      });
    } else {
      set({
        isBreak: false,
        timeRemaining: currentSession.work_duration * 60,
      });
    }
  },

  tick: () => {
    const { timeRemaining, isRunning, isPaused } = get();
    
    if (!isRunning || isPaused) return;
    
    if (timeRemaining > 0) {
      set({ timeRemaining: timeRemaining - 1 });
    } else {
      get().completePomodoro();
    }
  },

  getTotalFocusTime: async (userId, startDate, endDate) => {
    const sessions = await db.focusSessions
      .where('user_id')
      .equals(userId)
      .filter(s => s.started_at >= startDate && s.started_at <= endDate)
      .toArray();

    return sessions.reduce((total, session) => total + session.total_focus_minutes, 0);
  },
}));
