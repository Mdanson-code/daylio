import { useEffect, useState } from 'react';
import { useAuthStore } from '../store/authStore';
import { useNoteStore } from '../store/noteStore';
import { Search, Plus, Trash2, Edit2 } from 'lucide-react';
import type { Note } from '../types';

const NotesPage = () => {
  const { user } = useAuthStore();
  const { notes, fetchNotes, addNote, updateNote, deleteNote, searchNotes } = useNoteStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);

  useEffect(() => {
    if (user) {
      fetchNotes(user.id);
    }
  }, [user, fetchNotes]);

  // Filter out notes linked to projects
  const personalNotes = notes.filter(note => note.linked_project_ids.length === 0);
  const displayedNotes = searchQuery 
    ? searchNotes(searchQuery).filter(note => note.linked_project_ids.length === 0)
    : personalNotes;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-neutral-900">Notes</h1>
          <p className="text-neutral-600 mt-1">{personalNotes.length} notes</p>
        </div>
        <button
          onClick={() => {
            setEditingNote(null);
            setShowModal(true);
          }}
          className="btn-primary flex items-center gap-2"
        >
          <Plus size={20} />
          New Note
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" size={20} />
        <input
          type="text"
          placeholder="Search notes..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="input pl-12"
        />
      </div>

      {/* Notes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {displayedNotes.map(note => (
          <div key={note.note_id} className="card hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-3">
              <h3 className="font-semibold text-neutral-900 flex-1">{note.title}</h3>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setEditingNote(note);
                    setShowModal(true);
                  }}
                  className="text-neutral-400 hover:text-primary-600"
                >
                  <Edit2 size={16} />
                </button>
                <button
                  onClick={() => deleteNote(note.note_id)}
                  className="text-neutral-400 hover:text-red-600"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>

            <p className="text-sm text-neutral-600 line-clamp-4 mb-3">
              {note.content}
            </p>

            {note.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {note.tags.map(tag => (
                  <span
                    key={tag}
                    className="text-xs px-2 py-1 bg-neutral-100 text-neutral-600 rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {displayedNotes.length === 0 && (
        <div className="card text-center py-12">
          <p className="text-neutral-500">
            {searchQuery ? 'No notes found matching your search' : 'No notes yet'}
          </p>
        </div>
      )}

      {/* Note Modal */}
      {showModal && (
        <NoteModal
          note={editingNote}
          onClose={() => {
            setShowModal(false);
            setEditingNote(null);
          }}
          onSave={async (noteData) => {
            if (editingNote) {
              await updateNote(editingNote.note_id, noteData);
            } else if (user && noteData.title && noteData.content) {
              await addNote({ 
                user_id: user.id,
                title: noteData.title,
                content: noteData.content,
                tags: noteData.tags || [],
                linked_task_ids: noteData.linked_task_ids || [],
                linked_project_ids: noteData.linked_project_ids || [],
              });
            }
            setShowModal(false);
            setEditingNote(null);
          }}
        />
      )}
    </div>
  );
};

interface NoteModalProps {
  note: Note | null;
  onClose: () => void;
  onSave: (note: Partial<Note>) => void;
}

const NoteModal = ({ note, onClose, onSave }: NoteModalProps) => {
  const [title, setTitle] = useState(note?.title || '');
  const [content, setContent] = useState(note?.content || '');
  const [tags, setTags] = useState(note?.tags.join(', ') || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      title,
      content,
      tags: tags.split(',').map(t => t.trim()).filter(Boolean),
      linked_task_ids: note?.linked_task_ids || [],
      linked_project_ids: note?.linked_project_ids || [],
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-white rounded-2xl p-6 w-full max-w-2xl" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-2xl font-semibold mb-6">{note ? 'Edit Note' : 'New Note'}</h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="input"
              required
            />
          </div>

          <div>
            <label className="label">Content</label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="input min-h-64"
              required
            />
          </div>

          <div>
            <label className="label">Tags (comma-separated)</label>
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              className="input"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button type="submit" className="btn-primary flex-1">
              {note ? 'Update Note' : 'Create Note'}
            </button>
            <button type="button" onClick={onClose} className="btn-secondary flex-1">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NotesPage;
