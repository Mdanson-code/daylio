import { create } from 'zustand';
import { db } from '../config/database';
import type { Project } from '../types';
import { queueSync } from '../services/syncService';
import { generateUUID } from '../utils/uuid';

interface ProjectStore {
  projects: Project[];
  loading: boolean;
  fetchProjects: (userId: string) => Promise<void>;
  addProject: (project: Omit<Project, 'project_id' | 'progress' | 'created_at' | 'updated_at' | 'synced_at'>) => Promise<void>;
  updateProject: (projectId: string, updates: Partial<Project>) => Promise<void>;
  deleteProject: (projectId: string) => Promise<void>;
  calculateProgress: (projectId: string) => Promise<void>;
}

export const useProjectStore = create<ProjectStore>((set, get) => ({
  projects: [],
  loading: false,

  fetchProjects: async (userId: string) => {
    set({ loading: true });
    try {
      const projects = await db.projects.where('user_id').equals(userId).toArray();
      set({ projects, loading: false });
    } catch (error) {
      console.error('Error fetching projects:', error);
      set({ loading: false });
    }
  },

  addProject: async (projectData) => {
    const project: Project = {
      ...projectData,
      project_id: generateUUID(),
      progress: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      synced_at: null,
    };

    await db.projects.add(project);
    await queueSync('projects', project.project_id, 'create', project);
    
    set({ projects: [...get().projects, project] });
  },

  updateProject: async (projectId, updates) => {
    const updatedProject = {
      ...updates,
      updated_at: new Date().toISOString(),
      synced_at: null,
    };

    await db.projects.update(projectId, updatedProject);
    await queueSync('projects', projectId, 'update', updatedProject);

    set({
      projects: get().projects.map(p => 
        p.project_id === projectId ? { ...p, ...updatedProject } : p
      ),
    });
  },

  deleteProject: async (projectId) => {
    await db.projects.delete(projectId);
    await queueSync('projects', projectId, 'delete', {});

    set({ projects: get().projects.filter(p => p.project_id !== projectId) });
  },

  calculateProgress: async (projectId) => {
    const tasks = await db.tasks.where('category').equals(projectId).toArray();
    
    if (tasks.length === 0) {
      await get().updateProject(projectId, { progress: 0 });
      return;
    }

    const completedTasks = tasks.filter(t => t.is_completed).length;
    const progress = Math.round((completedTasks / tasks.length) * 100);

    await get().updateProject(projectId, { progress });
  },
}));
