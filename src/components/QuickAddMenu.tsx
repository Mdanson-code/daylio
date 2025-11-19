import { useState } from 'react';
import { X, CheckSquare, Target, FileText } from 'lucide-react';
import { useTaskStore } from '../store/taskStore';
import { useHabitStore } from '../store/habitStore';
import { useNoteStore } from '../store/noteStore';
import { useAuthStore } from '../store/authStore';

interface QuickAddMenuProps {
  onClose: () => void;
}

const QuickAddMenu = ({ onClose }: QuickAddMenuProps) => {
  const [activeTab, setActiveTab] = useState<'task' | 'habit' | 'note'>('task');
  const { user } = useAuthStore();
  const { addTask } = useTaskStore();
  const { addHabit } = useHabitStore();
  const { addNote } = useNoteStore();

  // Task fields
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDescription, setTaskDescription] = useState('');
  const [taskDueDate, setTaskDueDate] = useState('');
  const [taskStartTime, setTaskStartTime] = useState('');
  const [taskEndTime, setTaskEndTime] = useState('');
  const [taskPriority, setTaskPriority] = useState<'low' | 'medium' | 'high' | null>(null);
  const [taskCategory, setTaskCategory] = useState('');
  const [taskTags, setTaskTags] = useState('');

  // Habit fields
  const [habitTitle, setHabitTitle] = useState('');
  const [habitDescription, setHabitDescription] = useState('');

  // Note fields
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');

  const handleAddTask = async () => {
    if (!taskTitle.trim() || !user) return;

    await addTask({
      user_id: user.id,
      project_id: null,
      title: taskTitle,
      description: taskDescription,
      due_date: taskDueDate || null,
      start_time: taskStartTime || null,
      end_time: taskEndTime || null,
      priority: taskPriority,
      category: taskCategory,
      tags: taskTags.split(',').map(t => t.trim()).filter(Boolean),
      is_completed: false,
      parent_task_id: null,
      is_recurring: false,
      recurrence_pattern: null,
    });

    setTaskTitle('');
    setTaskDescription('');
    setTaskDueDate('');
    setTaskStartTime('');
    setTaskEndTime('');
    setTaskPriority(null);
    setTaskCategory('');
    setTaskTags('');
    onClose();
  };

  const handleAddHabit = async () => {
    if (!habitTitle.trim() || !user) return;

    await addHabit({
      user_id: user.id,
      title: habitTitle,
      description: habitDescription,
      frequency: 'daily',
    });

    setHabitTitle('');
    setHabitDescription('');
    onClose();
  };

  const handleAddNote = async () => {
    if (!noteTitle.trim() || !user) return;

    await addNote({
      user_id: user.id,
      title: noteTitle,
      content: noteContent,
      tags: [],
      linked_task_ids: [],
      linked_project_ids: [],
    });

    setNoteTitle('');
    setNoteContent('');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">Quick Add</h2>
          <button onClick={onClose} className="text-neutral-400 hover:text-neutral-600 transition-colors">
            <X size={24} />
          </button>
        </div>

        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab('task')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg flex-1 transition-all ${
              activeTab === 'task' ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
            }`}
          >
            <CheckSquare size={18} />
            Task
          </button>
          <button
            onClick={() => setActiveTab('habit')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg flex-1 transition-all ${
              activeTab === 'habit' ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
            }`}
          >
            <Target size={18} />
            Habit
          </button>
          <button
            onClick={() => setActiveTab('note')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg flex-1 transition-all ${
              activeTab === 'note' ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
            }`}
          >
            <FileText size={18} />
            Note
          </button>
        </div>

        {activeTab === 'task' && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Title *</label>
              <input
                type="text"
                placeholder="Task title..."
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all outline-none"
                onKeyDown={(e) => e.key === 'Enter' && handleAddTask()}
                autoFocus
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
              <textarea
                placeholder="Task description..."
                value={taskDescription}
                onChange={(e) => setTaskDescription(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all outline-none resize-none min-h-20"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Due Date</label>
                <input
                  type="date"
                  value={taskDueDate}
                  onChange={(e) => setTaskDueDate(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Priority</label>
                <select
                  value={taskPriority || ''}
                  onChange={(e) => setTaskPriority(e.target.value ? e.target.value as 'low' | 'medium' | 'high' : null)}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all outline-none"
                >
                  <option value="">None</option>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Start Time ⏰</label>
                <input
                  type="time"
                  value={taskStartTime}
                  onChange={(e) => setTaskStartTime(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">End Time ⏰</label>
                <input
                  type="time"
                  value={taskEndTime}
                  onChange={(e) => setTaskEndTime(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Category</label>
              <input
                type="text"
                placeholder="e.g., Work, Personal, Shopping..."
                value={taskCategory}
                onChange={(e) => setTaskCategory(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Tags (comma-separated)</label>
              <input
                type="text"
                placeholder="urgent, important, quick..."
                value={taskTags}
                onChange={(e) => setTaskTags(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all outline-none"
              />
            </div>

            <button 
              onClick={handleAddTask} 
              className="w-full py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-semibold hover:shadow-lg transition-all duration-200 hover:scale-105"
            >
              Add Task
            </button>
          </div>
        )}

        {activeTab === 'habit' && (
          <div className="space-y-4">
            <input
              type="text"
              placeholder="Habit title..."
              value={habitTitle}
              onChange={(e) => setHabitTitle(e.target.value)}
              className="input"
              autoFocus
            />
            <textarea
              placeholder="Description (optional)..."
              value={habitDescription}
              onChange={(e) => setHabitDescription(e.target.value)}
              className="input min-h-20 resize-none"
            />
            <button onClick={handleAddHabit} className="btn-primary w-full">
              Add Habit
            </button>
          </div>
        )}

        {activeTab === 'note' && (
          <div className="space-y-4">
            <input
              type="text"
              placeholder="Note title..."
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
              className="input"
            />
            <textarea
              placeholder="Note content..."
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              className="input min-h-32"
              autoFocus
            />
            <button onClick={handleAddNote} className="btn-primary w-full">
              Add Note
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default QuickAddMenu;
