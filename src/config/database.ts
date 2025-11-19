import Dexie, { Table } from 'dexie';
import type {
  Task,
  Habit,
  HabitCompletion,
  Note,
  Project,
  FocusSession,
  SyncQueue,
  DailyQuote,
  AppSettings
} from '../types';

class DaylioDatabase extends Dexie {
  tasks!: Table<Task, string>;
  habits!: Table<Habit, string>;
  habitCompletions!: Table<HabitCompletion, string>;
  notes!: Table<Note, string>;
  projects!: Table<Project, string>;
  focusSessions!: Table<FocusSession, string>;
  syncQueue!: Table<SyncQueue, string>;
  dailyQuote!: Table<DailyQuote, number>;
  settings!: Table<AppSettings, string>;

  constructor() {
    super('DaylioDatabase');
    
    this.version(1).stores({
      tasks: 'task_id, user_id, project_id, due_date, start_time, end_time, priority, is_completed, category, created_at, updated_at',
      habits: 'habit_id, user_id, frequency, streak, created_at',
      habitCompletions: 'completion_id, habit_id, user_id, completed_date, [habit_id+completed_date]',
      notes: 'note_id, user_id, created_at, updated_at',
      projects: 'project_id, user_id, status, deadline, created_at',
      focusSessions: 'session_id, user_id, task_id, started_at',
      syncQueue: '++queue_id, table_name, record_id, action, created_at',
      dailyQuote: '++id, cached_at',
      settings: 'user_id'
    });
  }
}

export const db = new DaylioDatabase();
