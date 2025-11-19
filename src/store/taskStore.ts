import { create } from 'zustand';
import { db } from '../config/database';
import type { Task } from '../types';
import { queueSync } from '../services/syncService';
import { generateUUID } from '../utils/uuid';

interface TaskStore {
  tasks: Task[];
  loading: boolean;
  fetchTasks: (userId: string) => Promise<void>;
  addTask: (task: Omit<Task, 'task_id' | 'created_at' | 'updated_at' | 'synced_at'>) => Promise<void>;
  updateTask: (taskId: string, updates: Partial<Task>) => Promise<void>;
  deleteTask: (taskId: string) => Promise<void>;
  toggleComplete: (taskId: string) => Promise<void>;
}

export const useTaskStore = create<TaskStore>((set, get) => ({
  tasks: [],
  loading: false,

  fetchTasks: async (userId: string) => {
    set({ loading: true });
    try {
      const tasks = await db.tasks.where('user_id').equals(userId).toArray();
      set({ tasks, loading: false });
    } catch (error) {
      console.error('Error fetching tasks:', error);
      set({ loading: false });
    }
  },

  addTask: async (taskData) => {
    const task: Task = {
      ...taskData,
      task_id: generateUUID(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      synced_at: null,
    };

    await db.tasks.add(task);
    await queueSync('tasks', task.task_id, 'create', task);
    
    set({ tasks: [...get().tasks, task] });
  },

  updateTask: async (taskId, updates) => {
    const updatedTask = {
      ...updates,
      updated_at: new Date().toISOString(),
      synced_at: null,
    };

    await db.tasks.update(taskId, updatedTask);
    await queueSync('tasks', taskId, 'update', updatedTask);

    set({
      tasks: get().tasks.map(t => 
        t.task_id === taskId ? { ...t, ...updatedTask } : t
      ),
    });
  },

  deleteTask: async (taskId) => {
    await db.tasks.delete(taskId);
    await queueSync('tasks', taskId, 'delete', {});

    set({ tasks: get().tasks.filter(t => t.task_id !== taskId) });
  },

  toggleComplete: async (taskId) => {
    const task = get().tasks.find(t => t.task_id === taskId);
    if (task) {
      await get().updateTask(taskId, { is_completed: !task.is_completed });
    }
  },
}));
