import { useEffect, useState } from 'react';
import { useAuthStore } from '../store/authStore';
import { useTaskStore } from '../store/taskStore';
import { Plus, MoreVertical, Check, Trash2 } from 'lucide-react';
import type { Task } from '../types';

const TasksPage = () => {
  const { user } = useAuthStore();
  const { tasks, fetchTasks, addTask, updateTask, deleteTask } = useTaskStore();
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [openMenuTaskId, setOpenMenuTaskId] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      fetchTasks(user.id);
    }
  }, [user, fetchTasks]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = () => setOpenMenuTaskId(null);
    if (openMenuTaskId) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [openMenuTaskId]);

  // Group tasks by category (exclude project tasks)
  const tasksByCategory = tasks
    .filter(task => !task.project_id) // Only show tasks not linked to projects
    .reduce((acc, task) => {
      const category = task.category || 'Planner';
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push(task);
      return acc;
    }, {} as Record<string, Task[]>);

  // Category colors and icons with different progress bar colors
  const categoryStyles: Record<string, { color: string; icon: string; gradient: string; progressGradient: string }> = {
    'Work': { color: 'bg-purple-500', icon: '💼', gradient: 'from-purple-500 to-purple-600', progressGradient: 'from-purple-400 to-purple-600' },
    'Personal': { color: 'bg-pink-500', icon: '❤️', gradient: 'from-pink-500 to-pink-600', progressGradient: 'from-pink-400 to-pink-600' },
    'Shopping': { color: 'bg-yellow-500', icon: '🛒', gradient: 'from-yellow-500 to-yellow-600', progressGradient: 'from-amber-400 to-orange-500' },
    'Health': { color: 'bg-green-500', icon: '🏃', gradient: 'from-green-500 to-green-600', progressGradient: 'from-emerald-400 to-green-600' },
    'Study': { color: 'bg-blue-500', icon: '📚', gradient: 'from-blue-500 to-blue-600', progressGradient: 'from-blue-400 to-indigo-600' },
    'Home': { color: 'bg-orange-500', icon: '🏠', gradient: 'from-orange-500 to-orange-600', progressGradient: 'from-orange-400 to-red-500' },
    'Planner': { color: 'bg-cyan-500', icon: '�', gradient: 'from-cyan-500 to-cyan-600', progressGradient: 'from-cyan-400 to-teal-600' },
  };
  const handleAddTask = () => {
    setEditingTask(null);
    setShowAddModal(true);
  };

  const handleToggleComplete = async (taskId: string, currentStatus: boolean) => {
    await updateTask(taskId, { is_completed: !currentStatus });
    if (user) fetchTasks(user.id);
    setOpenMenuTaskId(null);
  };

  const handleDeleteTask = async (taskId: string) => {
    await deleteTask(taskId);
    if (user) fetchTasks(user.id);
    setOpenMenuTaskId(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-neutral-900">My Boards</h1>
          <p className="text-neutral-600 mt-1 text-sm">Your tasks look great today!</p>
        </div>
        <button onClick={handleAddTask} className="btn-primary flex items-center justify-center gap-2 w-full sm:w-auto">
          <Plus size={20} />
          Add New
        </button>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {Object.entries(tasksByCategory).map(([category, categoryTasks]) => {
          const style = categoryStyles[category] || categoryStyles['Planner'];
          const completedCount = categoryTasks.filter(t => t.is_completed).length;
          const totalCount = categoryTasks.length;
          const progress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

          return (
            <div
              key={category}
              onClick={() => setSelectedCategory(category)}
              className="card hover:scale-105 transform transition-all duration-200 cursor-pointer bg-white relative overflow-hidden"
            >
              {/* Card Header */}
              <div className="flex items-start justify-between mb-4">
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${style.gradient} flex items-center justify-center text-2xl shadow-lg`}>
                  {style.icon}
                </div>
                <div className="text-xs text-gray-500">Click to view</div>
              </div>

              {/* Category Name and Count */}
              <h3 className="font-bold text-lg text-neutral-900 mb-1">{category}</h3>
              <p className="text-sm text-neutral-500 mb-4">{totalCount} Task{totalCount !== 1 ? 's' : ''}</p>

              {/* Progress Bar */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-neutral-600 font-medium">Progress</span>
                  <span className="font-bold text-neutral-900">{progress}%</span>
                </div>
                <div className="w-full h-2 bg-neutral-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full bg-gradient-to-r ${style.progressGradient} rounded-full transition-all duration-500`}
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}

        {/* Add New Category Card */}
        <button
          onClick={handleAddTask}
          className="card border-2 border-dashed border-neutral-300 hover:border-primary-500 hover:bg-primary-50/50 transition-all duration-200 flex flex-col items-center justify-center min-h-[180px] cursor-pointer group"
        >
          <div className="w-12 h-12 rounded-2xl bg-neutral-100 group-hover:bg-primary-100 flex items-center justify-center text-2xl transition-colors mb-3">
            <Plus className="text-neutral-400 group-hover:text-primary-600" size={24} />
          </div>
          <span className="text-neutral-600 group-hover:text-primary-600 font-semibold transition-colors">Add New</span>
        </button>
      </div>

      {/* Category Tasks Modal */}
      {selectedCategory && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setSelectedCategory(null)}>
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 bg-gradient-to-r from-purple-500 to-pink-500 text-white p-6 flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold">{selectedCategory}</h2>
                <p className="text-white/80 text-sm mt-1">
                  {tasksByCategory[selectedCategory]?.length || 0} task(s)
                </p>
              </div>
              <button
                onClick={() => setSelectedCategory(null)}
                className="p-2 hover:bg-white/20 rounded-full transition-colors"
              >
                <Plus className="w-6 h-6 rotate-45" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto max-h-[calc(80vh-120px)]">
              <div className="space-y-3">
                {tasksByCategory[selectedCategory]?.map((task) => (
                  <div
                    key={task.task_id}
                    className={`p-4 rounded-xl border-2 transition-all hover:shadow-lg relative group ${
                      task.is_completed
                        ? 'bg-green-50 border-green-200'
                        : task.priority === 'high'
                        ? 'bg-red-50 border-red-200'
                        : task.priority === 'medium'
                        ? 'bg-yellow-50 border-yellow-200'
                        : 'bg-blue-50 border-blue-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <h4 className={`font-semibold text-lg ${task.is_completed ? 'line-through text-gray-500' : 'text-gray-900'}`}>
                          {task.title}
                        </h4>
                        {task.description && (
                          <p className="text-sm text-gray-600 mt-2">{task.description}</p>
                        )}
                        <div className="flex flex-wrap gap-2 mt-3">
                          {task.priority && (
                            <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                              task.priority === 'high'
                                ? 'bg-red-100 text-red-700'
                                : task.priority === 'medium'
                                ? 'bg-yellow-100 text-yellow-700'
                                : 'bg-blue-100 text-blue-700'
                            }`}>
                              {task.priority === 'high' ? '🔴 High' : task.priority === 'medium' ? '🟡 Medium' : '🟢 Low'}
                            </span>
                          )}
                          {task.due_date && (
                            <span className="text-xs px-2 py-1 rounded-full bg-white border border-gray-300 text-gray-700">
                              📅 {task.due_date}
                            </span>
                          )}
                          {task.is_completed && (
                            <span className="text-xs px-2 py-1 rounded-full bg-green-100 text-green-700 font-medium">
                              ✅ Completed
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Three-dot menu */}
                      <div className="relative">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenMenuTaskId(openMenuTaskId === task.task_id ? null : task.task_id);
                          }}
                          className="p-2 hover:bg-white/50 rounded-lg transition-colors"
                        >
                          <MoreVertical className="w-5 h-5 text-gray-600" />
                        </button>
                        
                        {openMenuTaskId === task.task_id && (
                          <div className="absolute right-0 top-full mt-1 bg-white rounded-lg shadow-xl border border-gray-200 py-1 z-50 min-w-[160px]">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleToggleComplete(task.task_id, task.is_completed);
                              }}
                              className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100 flex items-center gap-2 text-gray-700"
                            >
                              <Check className="w-4 h-4" />
                              {task.is_completed ? 'Mark Incomplete' : 'Mark Complete'}
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteTask(task.task_id);
                              }}
                              className="w-full px-4 py-2 text-left text-sm hover:bg-red-50 flex items-center gap-2 text-red-600"
                            >
                              <Trash2 className="w-4 h-4" />
                              Delete Task
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}

                {tasksByCategory[selectedCategory]?.length === 0 && (
                  <div className="text-center py-12 text-gray-400">
                    No tasks in this category yet
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Task Modal */}
      {showAddModal && (
        <TaskModal
          task={editingTask}
          onClose={() => {
            setShowAddModal(false);
            setEditingTask(null);
          }}
          onSave={async (taskData) => {
            if (editingTask) {
              await updateTask(editingTask.task_id, taskData);
            } else if (user && taskData.title) {
              await addTask({ 
                user_id: user.id,
                project_id: null,
                title: taskData.title,
                description: taskData.description || '',
                priority: taskData.priority || 'medium',
                category: taskData.category || 'Uncategorized',
                tags: taskData.tags || [],
                is_completed: false,
                due_date: taskData.due_date || null,
                start_time: taskData.start_time || null,
                end_time: taskData.end_time || null,
                parent_task_id: null,
                is_recurring: false,
                recurrence_pattern: null,
              });
            }
            setShowAddModal(false);
            setEditingTask(null);
          }}
        />
      )}
    </div>
  );
};

// Task Modal Component
interface TaskModalProps {
  task: Task | null;
  onClose: () => void;
  onSave: (task: Partial<Task>) => void;
}

const TaskModal = ({ task, onClose, onSave }: TaskModalProps) => {
  const [title, setTitle] = useState(task?.title || '');
  const [description, setDescription] = useState(task?.description || '');
  const [dueDate, setDueDate] = useState(task?.due_date || '');
  const [startTime, setStartTime] = useState(task?.start_time || '');
  const [endTime, setEndTime] = useState(task?.end_time || '');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>(task?.priority || 'medium');
  const [category, setCategory] = useState(task?.category || '');
  const [tags, setTags] = useState(task?.tags.join(', ') || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      title,
      description,
      due_date: dueDate || null,
      start_time: startTime || null,
      end_time: endTime || null,
      priority,
      category,
      tags: tags.split(',').map(t => t.trim()).filter(Boolean),
      is_completed: task?.is_completed || false,
      parent_task_id: null,
      is_recurring: false,
      recurrence_pattern: null,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-white rounded-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-2xl font-semibold mb-6">{task ? 'Edit Task' : 'New Task'}</h2>
        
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
            <label className="label">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="input min-h-24"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Due Date</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="input"
              />
            </div>

            <div>
              <label className="label">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as 'low' | 'medium' | 'high')}
                className="input"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Start Time ⏰</label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="input"
              />
            </div>

            <div>
              <label className="label">End Time ⏰</label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="input"
              />
            </div>
          </div>

          <div>
            <label className="label">Category</label>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="input"
              placeholder="e.g., Work, Personal"
            />
          </div>

          <div>
            <label className="label">Tags (comma-separated)</label>
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              className="input"
              placeholder="e.g., urgent, meeting, review"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button type="submit" className="btn-primary flex-1">
              {task ? 'Update Task' : 'Add Task'}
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

export default TasksPage;
