import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useProjectStore } from '../store/projectStore';
import { useTaskStore } from '../store/taskStore';
import { useNoteStore } from '../store/noteStore';
import { useAuthStore } from '../store/authStore';
import { 
  ArrowLeft, 
  CheckCircle2, 
  Circle, 
  Clock, 
  Calendar, 
  TrendingUp,
  Plus,
  Trash2,
  FileText,
  CheckSquare
} from 'lucide-react';
import { format, parseISO } from 'date-fns';

const ProjectDetailPage = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { projects, fetchProjects } = useProjectStore();
  const { tasks, fetchTasks, addTask, updateTask, deleteTask } = useTaskStore();
  const { notes, fetchNotes, addNote, deleteNote } = useNoteStore();

  const [showAddTask, setShowAddTask] = useState(false);
  const [showAddNote, setShowAddNote] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNoteContent, setNewNoteContent] = useState('');
  const [activeTab, setActiveTab] = useState<'overview' | 'tasks' | 'notes' | 'timeline'>('overview');

  const project = projects.find(p => p.project_id === projectId);
  const projectTasks = tasks.filter(t => t.project_id === projectId);
  const projectNotes = notes.filter(n => n.linked_project_ids.includes(projectId || ''));

  useEffect(() => {
    if (user) {
      fetchProjects(user.id);
      fetchTasks(user.id);
      fetchNotes(user.id);
    }
  }, [user, fetchProjects, fetchTasks, fetchNotes]);

  if (!project) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-neutral-500">Project not found</p>
      </div>
    );
  }

  const handleAddTask = async () => {
    if (!newTaskTitle.trim() || !user) return;

    await addTask({
      user_id: user.id,
      project_id: projectId || null,
      title: newTaskTitle,
      description: '',
      due_date: null,
      start_time: null,
      end_time: null,
      priority: null,
      category: project.title,
      tags: [],
      is_completed: false,
      parent_task_id: null,
      is_recurring: false,
      recurrence_pattern: null,
    });

    setNewTaskTitle('');
    setShowAddTask(false);
    if (user) fetchTasks(user.id);
  };

  const handleAddNote = async () => {
    if (!newNoteTitle.trim() || !user) return;

    await addNote({
      user_id: user.id,
      title: newNoteTitle,
      content: newNoteContent,
      tags: [],
      linked_task_ids: [],
      linked_project_ids: [projectId || ''],
    });

    setNewNoteTitle('');
    setNewNoteContent('');
    setShowAddNote(false);
    if (user) fetchNotes(user.id);
  };

  const toggleTaskComplete = async (taskId: string, isCompleted: boolean) => {
    await updateTask(taskId, { is_completed: !isCompleted });
    if (user) fetchTasks(user.id);
  };

  const completedTasks = projectTasks.filter(t => t.is_completed).length;
  const totalTasks = projectTasks.length;
  const taskProgress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Timeline data
  const sortedTasks = [...projectTasks].sort((a, b) => {
    if (!a.due_date && !b.due_date) return 0;
    if (!a.due_date) return 1;
    if (!b.due_date) return -1;
    return new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
  });

  const upcomingTasks = sortedTasks.filter(t => !t.is_completed && t.due_date);
  const overdueTasks = upcomingTasks.filter(t => {
    if (!t.due_date) return false;
    return new Date(t.due_date) < new Date();
  });

  return (
    <div className="space-y-6 pb-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500 rounded-2xl p-6 text-white shadow-xl">
        <button
          onClick={() => navigate('/projects')}
          className="flex items-center gap-2 text-white/90 hover:text-white mb-4 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Projects
        </button>

        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h1 className="text-3xl font-bold mb-2">{project.title}</h1>
            {project.description && (
              <p className="text-white/90 text-lg">{project.description}</p>
            )}
          </div>
          
          <div className="text-right">
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full">
              <span className="text-sm font-semibold">
                {project.status === 'in-progress' ? '⚡ In Progress' :
                 project.status === 'completed' ? '✅ Completed' :
                 project.status === 'planning' ? '📋 Planning' :
                 '⏸️ On Hold'}
              </span>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-4 mt-6">
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
            <div className="text-white/70 text-sm mb-1">Progress</div>
            <div className="text-2xl font-bold">{project.progress}%</div>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
            <div className="text-white/70 text-sm mb-1">Tasks</div>
            <div className="text-2xl font-bold">{completedTasks}/{totalTasks}</div>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
            <div className="text-white/70 text-sm mb-1">Deadline</div>
            <div className="text-lg font-bold">
              {project.deadline ? format(parseISO(project.deadline), 'MMM d') : 'None'}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 bg-white rounded-xl p-2 shadow-lg">
        <button
          onClick={() => setActiveTab('overview')}
          className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-all ${
            activeTab === 'overview'
              ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          Overview
        </button>
        <button
          onClick={() => setActiveTab('tasks')}
          className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-all ${
            activeTab === 'tasks'
              ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          Tasks ({totalTasks})
        </button>
        <button
          onClick={() => setActiveTab('notes')}
          className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-all ${
            activeTab === 'notes'
              ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          Notes ({projectNotes.length})
        </button>
        <button
          onClick={() => setActiveTab('timeline')}
          className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-all ${
            activeTab === 'timeline'
              ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          Timeline
        </button>
      </div>

      {/* Content based on active tab */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Progress Overview */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-purple-500" />
              Overall Progress
            </h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-600">Task Completion</span>
                  <span className="font-bold">{taskProgress}%</span>
                </div>
                <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all duration-500"
                    style={{ width: `${taskProgress}%` }}
                  />
                </div>
              </div>

              {overdueTasks.length > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <p className="text-red-700 text-sm font-semibold">
                    ⚠️ {overdueTasks.length} overdue task{overdueTasks.length !== 1 ? 's' : ''}
                  </p>
                </div>
              )}

              {upcomingTasks.length > 0 && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <p className="text-blue-700 text-sm font-semibold">
                    📅 {upcomingTasks.length} upcoming task{upcomingTasks.length !== 1 ? 's' : ''}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-bold mb-4">Recent Tasks</h3>
            <div className="space-y-2">
              {projectTasks.slice(0, 5).map(task => (
                <div
                  key={task.task_id}
                  className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg"
                >
                  <button onClick={() => toggleTaskComplete(task.task_id, task.is_completed)}>
                    {task.is_completed ? (
                      <CheckCircle2 className="w-5 h-5 text-green-500" />
                    ) : (
                      <Circle className="w-5 h-5 text-gray-400" />
                    )}
                  </button>
                  <div className="flex-1">
                    <p className={`text-sm font-medium ${task.is_completed ? 'line-through text-gray-400' : 'text-gray-900'}`}>
                      {task.title}
                    </p>
                  </div>
                  {task.due_date && (
                    <span className="text-xs text-gray-500">
                      {format(parseISO(task.due_date), 'MMM d')}
                    </span>
                  )}
                </div>
              ))}
              {projectTasks.length === 0 && (
                <p className="text-gray-400 text-sm text-center py-4">No tasks yet</p>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'tasks' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-bold">Project Tasks</h3>
            <button
              onClick={() => setShowAddTask(!showAddTask)}
              className="btn-primary flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Add Task
            </button>
          </div>

          {showAddTask && (
            <div className="bg-white rounded-xl shadow-lg p-4">
              <input
                type="text"
                placeholder="Task title..."
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddTask()}
                className="input mb-3"
                autoFocus
              />
              <div className="flex gap-2">
                <button onClick={handleAddTask} className="btn-primary flex-1">
                  Add
                </button>
                <button
                  onClick={() => {
                    setShowAddTask(false);
                    setNewTaskTitle('');
                  }}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          <div className="space-y-2">
            {sortedTasks.map(task => (
              <div
                key={task.task_id}
                className="bg-white rounded-xl shadow-lg p-4 hover:shadow-xl transition-all"
              >
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => toggleTaskComplete(task.task_id, task.is_completed)}
                    className="mt-1"
                  >
                    {task.is_completed ? (
                      <CheckCircle2 className="w-5 h-5 text-green-500" />
                    ) : (
                      <Circle className="w-5 h-5 text-gray-400" />
                    )}
                  </button>

                  <div className="flex-1">
                    <h4 className={`font-semibold ${task.is_completed ? 'line-through text-gray-400' : 'text-gray-900'}`}>
                      {task.title}
                    </h4>
                    {task.description && (
                      <p className="text-sm text-gray-600 mt-1">{task.description}</p>
                    )}
                    <div className="flex flex-wrap gap-2 mt-2">
                      {task.priority && (
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          task.priority === 'high' ? 'bg-red-100 text-red-700' :
                          task.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-blue-100 text-blue-700'
                        }`}>
                          {task.priority}
                        </span>
                      )}
                      {task.due_date && (
                        <span className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-700 flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {format(parseISO(task.due_date), 'MMM d, yyyy')}
                        </span>
                      )}
                      {task.start_time && task.end_time && (
                        <span className="text-xs px-2 py-1 rounded-full bg-purple-100 text-purple-700 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {task.start_time} - {task.end_time}
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => deleteTask(task.task_id)}
                    className="text-gray-400 hover:text-red-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
            {projectTasks.length === 0 && (
              <div className="bg-white rounded-xl shadow-lg p-12 text-center">
                <CheckSquare className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-400">No tasks in this project yet</p>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'notes' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-bold">Project Notes</h3>
            <button
              onClick={() => setShowAddNote(!showAddNote)}
              className="btn-primary flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Add Note
            </button>
          </div>

          {showAddNote && (
            <div className="bg-white rounded-xl shadow-lg p-4">
              <input
                type="text"
                placeholder="Note title..."
                value={newNoteTitle}
                onChange={(e) => setNewNoteTitle(e.target.value)}
                className="input mb-3"
                autoFocus
              />
              <textarea
                placeholder="Note content..."
                value={newNoteContent}
                onChange={(e) => setNewNoteContent(e.target.value)}
                className="input mb-3 min-h-24 resize-none"
              />
              <div className="flex gap-2">
                <button onClick={handleAddNote} className="btn-primary flex-1">
                  Add
                </button>
                <button
                  onClick={() => {
                    setShowAddNote(false);
                    setNewNoteTitle('');
                    setNewNoteContent('');
                  }}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {projectNotes.map(note => (
              <div key={note.note_id} className="bg-white rounded-xl shadow-lg p-4 hover:shadow-xl transition-all">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-semibold text-gray-900">{note.title}</h4>
                  <button
                    onClick={() => deleteNote(note.note_id)}
                    className="text-gray-400 hover:text-red-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-sm text-gray-600 line-clamp-3">{note.content}</p>
                <p className="text-xs text-gray-400 mt-2">
                  {format(parseISO(note.created_at), 'MMM d, yyyy')}
                </p>
              </div>
            ))}
            {projectNotes.length === 0 && (
              <div className="col-span-full bg-white rounded-xl shadow-lg p-12 text-center">
                <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-400">No notes in this project yet</p>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'timeline' && (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-purple-500" />
            Project Timeline
          </h3>

          <div className="relative">
            {/* Timeline Line */}
            <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-gradient-to-b from-purple-500 via-pink-500 to-blue-500"></div>

            <div className="space-y-6">
              {/* Combine tasks and notes, sort by created_at chronologically */}
              {(() => {
                const timelineItems = [
                  ...projectTasks.map(task => ({
                    type: 'task' as const,
                    id: task.task_id,
                    title: task.title,
                    description: task.description,
                    created_at: task.created_at,
                    is_completed: task.is_completed,
                    due_date: task.due_date,
                    start_time: task.start_time,
                    end_time: task.end_time,
                    priority: task.priority,
                  })),
                  ...projectNotes.map(note => ({
                    type: 'note' as const,
                    id: note.note_id,
                    title: note.title,
                    description: note.content,
                    created_at: note.created_at,
                  })),
                ].sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

                if (timelineItems.length === 0) {
                  return (
                    <div className="text-center py-12">
                      <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                      <p className="text-gray-400">No timeline data yet. Add tasks or notes to see the timeline.</p>
                    </div>
                  );
                }

                return timelineItems.map((item, index) => (
                  <div key={`${item.type}-${item.id}`} className="relative pl-12">
                    {/* Timeline Node */}
                    <div className="absolute left-0 top-0">
                      {item.type === 'task' ? (
                        <button
                          onClick={() => toggleTaskComplete(item.id, item.is_completed)}
                          className={`w-10 h-10 rounded-full border-4 border-white shadow-lg flex items-center justify-center transition-all hover:scale-110 ${
                            item.is_completed
                              ? 'bg-green-500 text-white'
                              : 'bg-white text-purple-500 border-purple-300 hover:bg-purple-50'
                          }`}
                        >
                          {item.is_completed ? (
                            <CheckCircle2 className="w-6 h-6" />
                          ) : (
                            <Circle className="w-6 h-6" />
                          )}
                        </button>
                      ) : (
                        <div className="w-10 h-10 rounded-full border-4 border-white shadow-lg flex items-center justify-center bg-blue-500 text-white">
                          <FileText className="w-5 h-5" />
                        </div>
                      )}
                    </div>

                    {/* Content Card */}
                    <div className={`ml-4 p-4 rounded-xl shadow-md transition-all hover:shadow-lg ${
                      item.type === 'task'
                        ? item.is_completed
                          ? 'bg-green-50 border-2 border-green-200'
                          : item.priority === 'high'
                          ? 'bg-red-50 border-2 border-red-200'
                          : item.priority === 'medium'
                          ? 'bg-yellow-50 border-2 border-yellow-200'
                          : 'bg-blue-50 border-2 border-blue-200'
                        : 'bg-purple-50 border-2 border-purple-200'
                    }`}>
                      {/* Header */}
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                              item.type === 'task' ? 'bg-purple-500 text-white' : 'bg-blue-500 text-white'
                            }`}>
                              {item.type === 'task' ? '📋 TASK' : '📝 NOTE'}
                            </span>
                            <span className="text-xs text-gray-500">
                              {format(parseISO(item.created_at), 'MMM d, yyyy · h:mm a')}
                            </span>
                          </div>
                          <h4 className={`font-semibold text-lg ${
                            item.type === 'task' && item.is_completed ? 'line-through text-gray-500' : 'text-gray-900'
                          }`}>
                            {item.title}
                          </h4>
                          {item.description && (
                            <p className={`text-sm mt-2 ${
                              item.type === 'task' && item.is_completed ? 'text-gray-400' : 'text-gray-600'
                            }`}>
                              {item.description}
                            </p>
                          )}
                        </div>

                        {/* Delete button */}
                        <button
                          onClick={() => {
                            if (item.type === 'task') {
                              deleteTask(item.id);
                            } else {
                              deleteNote(item.id);
                            }
                          }}
                          className="text-gray-400 hover:text-red-500 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Task metadata */}
                      {item.type === 'task' && (
                        <div className="flex flex-wrap gap-2 mt-3">
                          {item.priority && (
                            <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                              item.priority === 'high'
                                ? 'bg-red-100 text-red-700'
                                : item.priority === 'medium'
                                ? 'bg-yellow-100 text-yellow-700'
                                : 'bg-blue-100 text-blue-700'
                            }`}>
                              {item.priority === 'high' ? '🔴 High' : item.priority === 'medium' ? '🟡 Medium' : '🟢 Low'}
                            </span>
                          )}
                          {item.due_date && (
                            <span className="text-xs px-2 py-1 rounded-full bg-white border border-gray-300 text-gray-700 flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              Due: {format(parseISO(item.due_date), 'MMM d')}
                            </span>
                          )}
                          {item.start_time && item.end_time && (
                            <span className="text-xs px-2 py-1 rounded-full bg-white border border-gray-300 text-gray-700 flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {item.start_time} - {item.end_time}
                            </span>
                          )}
                          {item.is_completed && (
                            <span className="text-xs px-2 py-1 rounded-full bg-green-100 text-green-700 font-medium">
                              ✅ Completed
                            </span>
                          )}
                        </div>
                      )}

                      {/* Position indicator */}
                      <div className="mt-3 pt-3 border-t border-gray-200">
                        <span className="text-xs text-gray-400">
                          #{index + 1} in timeline
                        </span>
                      </div>
                    </div>
                  </div>
                ));
              })()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectDetailPage;
