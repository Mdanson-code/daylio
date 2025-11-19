import { create } from 'zustand';
import { db } from '../config/database';
import type { Note } from '../types';
import { queueSync } from '../services/syncService';
import { generateUUID } from '../utils/uuid';

interface NoteStore {
  notes: Note[];
  loading: boolean;
  fetchNotes: (userId: string) => Promise<void>;
  addNote: (note: Omit<Note, 'note_id' | 'created_at' | 'updated_at' | 'synced_at'>) => Promise<void>;
  updateNote: (noteId: string, updates: Partial<Note>) => Promise<void>;
  deleteNote: (noteId: string) => Promise<void>;
  searchNotes: (query: string) => Note[];
}

export const useNoteStore = create<NoteStore>((set, get) => ({
  notes: [],
  loading: false,

  fetchNotes: async (userId: string) => {
    set({ loading: true });
    try {
      const notes = await db.notes.where('user_id').equals(userId).toArray();
      set({ notes, loading: false });
    } catch (error) {
      console.error('Error fetching notes:', error);
      set({ loading: false });
    }
  },

  addNote: async (noteData) => {
    const note: Note = {
      ...noteData,
      note_id: generateUUID(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      synced_at: null,
    };

    await db.notes.add(note);
    await queueSync('notes', note.note_id, 'create', note);
    
    set({ notes: [...get().notes, note] });
  },

  updateNote: async (noteId, updates) => {
    const updatedNote = {
      ...updates,
      updated_at: new Date().toISOString(),
      synced_at: null,
    };

    await db.notes.update(noteId, updatedNote);
    await queueSync('notes', noteId, 'update', updatedNote);

    set({
      notes: get().notes.map(n => 
        n.note_id === noteId ? { ...n, ...updatedNote } : n
      ),
    });
  },

  deleteNote: async (noteId) => {
    await db.notes.delete(noteId);
    await queueSync('notes', noteId, 'delete', {});

    set({ notes: get().notes.filter(n => n.note_id !== noteId) });
  },

  searchNotes: (query: string) => {
    const lowerQuery = query.toLowerCase();
    return get().notes.filter(note =>
      note.title.toLowerCase().includes(lowerQuery) ||
      note.content.toLowerCase().includes(lowerQuery) ||
      note.tags.some(tag => tag.toLowerCase().includes(lowerQuery))
    );
  },
}));
