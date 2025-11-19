export interface User {
  id: string;
  username: string;
  email: string;
  created_at: string;
}

export interface Task {
  task_id: string;
  user_id: string;
  project_id: string | null;
  title: string;
  description: string;
  due_date: string | null;
  start_time: string | null;
  end_time: string | null;
  priority: 'low' | 'medium' | 'high' | null;
  category: string;
  tags: string[];
  is_completed: boolean;
  parent_task_id: string | null;
  is_recurring: boolean;
  recurrence_pattern: string | null;
  created_at: string;
  updated_at: string;
  synced_at: string | null;
}

export interface Habit {
  habit_id: string;
  user_id: string;
  title: string;
  description: string;
  frequency: 'daily' | 'weekly' | 'custom';
  streak: number;
  best_streak: number;
  last_completed: string | null;
  created_at: string;
  updated_at: string;
  synced_at: string | null;
}

export interface HabitCompletion {
  completion_id: string;
  habit_id: string;
  user_id: string;
  completed_date: string;
  created_at: string;
}

export interface Note {
  note_id: string;
  user_id: string;
  title: string;
  content: string;
  tags: string[];
  linked_task_ids: string[];
  linked_project_ids: string[];
  created_at: string;
  updated_at: string;
  synced_at: string | null;
}

export interface Project {
  project_id: string;
  user_id: string;
  title: string;
  description: string;
  deadline: string | null;
  progress: number;
  status: 'planning' | 'in-progress' | 'completed' | 'on-hold';
  created_at: string;
  updated_at: string;
  synced_at: string | null;
}

export interface FocusSession {
  session_id: string;
  user_id: string;
  task_id: string | null;
  work_duration: number;
  break_duration: number;
  completed_sessions: number;
  total_focus_minutes: number;
  started_at: string;
  ended_at: string | null;
  created_at: string;
}

export interface SyncQueue {
  queue_id: string;
  table_name: string;
  record_id: string;
  action: 'create' | 'update' | 'delete';
  data: any;
  created_at: string;
  retry_count: number;
}

export interface DailyQuote {
  quote: string;
  author: string;
  cached_at: string;
}

export interface AppSettings {
  user_id: string;
  theme: 'light' | 'dark';
  work_duration: number;
  break_duration: number;
  daily_goal_tasks: number;
  enable_notifications: boolean;
}
