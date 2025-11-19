import { useEffect, useState } from 'react';
import { useTaskStore } from '../store/taskStore';
import { useAuthStore } from '../store/authStore';
import { format, startOfWeek, addDays, isSameDay, parseISO } from 'date-fns';
import { ChevronLeft, ChevronRight, Clock, X, MoreVertical, Check, Trash2 } from 'lucide-react';

const WeeklyPlannerPage = () => {
  const { user } = useAuthStore();
  const { tasks, fetchTasks, addTask, updateTask, deleteTask } = useTaskStore();
  const [currentWeekStart, setCurrentWeekStart] = useState(startOfWeek(new Date(), { weekStartsOn: 1 }));
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<{ day: Date; time: string } | null>(null);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDescription, setNewTaskDescription] = useState('');
  const [openMenuTaskId, setOpenMenuTaskId] = useState<string | null>(null);

  // Vibrant color palette for tasks
  const taskColors = [
    'bg-purple-100 text-purple-700 border-purple-200',
    'bg-pink-100 text-pink-700 border-pink-200',
    'bg-blue-100 text-blue-700 border-blue-200',
    'bg-teal-100 text-teal-700 border-teal-200',
    'bg-indigo-100 text-indigo-700 border-indigo-200',
    'bg-violet-100 text-violet-700 border-violet-200',
    'bg-fuchsia-100 text-fuchsia-700 border-fuchsia-200',
    'bg-cyan-100 text-cyan-700 border-cyan-200',
    'bg-sky-100 text-sky-700 border-sky-200',
    'bg-rose-100 text-rose-700 border-rose-200',
    'bg-amber-100 text-amber-700 border-amber-200',
    'bg-emerald-100 text-emerald-700 border-emerald-200',
  ];

  const getTaskColor = (taskId: string) => {
    // Use task ID to consistently assign colors
    const hash = taskId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return taskColors[hash % taskColors.length];
  };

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

  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(currentWeekStart, i));
  
  const timeSlots = [
    '06:00', '07:00', '08:00', '09:00', '10:00', '11:00',
    '12:00', '13:00', '14:00', '15:00', '16:00', '17:00',
    '18:00', '19:00', '20:00', '21:00', '22:00', '23:00'
  ];

  const getTasksForDayAndTime = (day: Date, timeSlot: string) => {
    return tasks.filter(task => {
      if (task.project_id) return false; // Exclude project tasks
      if (!task.due_date) return false;
      const taskDate = parseISO(task.due_date);
      if (!isSameDay(taskDate, day)) return false;
      
      // If task has start time, check if it falls in this time slot
      if (task.start_time) {
        const taskHour = parseInt(task.start_time.split(':')[0]);
        const slotHour = parseInt(timeSlot.split(':')[0]);
        return taskHour === slotHour;
      }
      
      // Tasks without start_time go to first slot (06:00)
      return timeSlot === '06:00';
    });
  };

  const getTasksForDayWithoutTime = (day: Date) => {
    return tasks.filter(task => {
      if (task.project_id) return false; // Exclude project tasks
      if (!task.due_date) return false;
      const taskDate = parseISO(task.due_date);
      return isSameDay(taskDate, day) && !task.start_time;
    });
  };

  const goToPreviousWeek = () => {
    setCurrentWeekStart(addDays(currentWeekStart, -7));
  };

  const goToNextWeek = () => {
    setCurrentWeekStart(addDays(currentWeekStart, 7));
  };

  const goToCurrentWeek = () => {
    setCurrentWeekStart(startOfWeek(new Date(), { weekStartsOn: 1 }));
  };

  const handleSlotClick = (day: Date, time: string) => {
    setSelectedSlot({ day, time });
    setShowTaskModal(true);
  };

  const handleCreateTask = async () => {
    if (!newTaskTitle.trim() || !user || !selectedSlot) return;

    const endHour = parseInt(selectedSlot.time.split(':')[0]) + 1;
    const endTime = `${endHour.toString().padStart(2, '0')}:00`;

    await addTask({
      user_id: user.id,
      project_id: null,
      title: newTaskTitle,
      description: newTaskDescription,
      due_date: format(selectedSlot.day, 'yyyy-MM-dd'),
      start_time: selectedSlot.time,
      end_time: endTime,
      priority: null,
      category: '',
      tags: [],
      is_completed: false,
      parent_task_id: null,
      is_recurring: false,
      recurrence_pattern: null,
    });

    setNewTaskTitle('');
    setNewTaskDescription('');
    setShowTaskModal(false);
    setSelectedSlot(null);
    if (user) fetchTasks(user.id);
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
    <div className="space-y-6 pb-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500 rounded-2xl p-6 text-white shadow-xl">
        <h1 className="text-3xl font-bold mb-2">📅 Weekly Planner</h1>
        <p className="text-white/90">Plan your week with time-based scheduling</p>
      </div>

      {/* Week Navigation */}
      <div className="flex items-center justify-between bg-white rounded-xl p-4 shadow-lg">
        <button
          onClick={goToPreviousWeek}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        
        <div className="flex items-center gap-4">
          <h2 className="text-lg font-semibold">
            {format(currentWeekStart, 'MMM d')} - {format(addDays(currentWeekStart, 6), 'MMM d, yyyy')}
          </h2>
          <button
            onClick={goToCurrentWeek}
            className="px-4 py-2 bg-purple-100 text-purple-600 rounded-lg hover:bg-purple-200 transition-colors text-sm font-semibold"
          >
            Today
          </button>
        </div>

        <button
          onClick={goToNextWeek}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Weekly Calendar Grid */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1200px]">
            <thead>
              <tr className="bg-gradient-to-r from-purple-50 to-pink-50">
                <th className="sticky left-0 bg-gradient-to-r from-purple-50 to-pink-50 p-3 text-left text-sm font-semibold text-gray-700 border-b border-r">
                  <Clock className="w-4 h-4" />
                </th>
                {weekDays.map((day) => {
                  const isToday = isSameDay(day, new Date());
                  return (
                    <th
                      key={day.toISOString()}
                      className={`p-3 text-center border-b ${
                        isToday ? 'bg-purple-500 text-white' : 'text-gray-700'
                      }`}
                    >
                      <div className="font-semibold">{format(day, 'EEE')}</div>
                      <div className={`text-sm ${isToday ? 'text-white/90' : 'text-gray-500'}`}>
                        {format(day, 'd')}
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {timeSlots.map((timeSlot) => (
                <tr key={timeSlot} className="border-b hover:bg-gray-50">
                  <td className="sticky left-0 bg-white p-3 text-sm font-medium text-gray-600 border-r">
                    {timeSlot}
                  </td>
                  {weekDays.map((day) => {
                    const tasksInSlot = getTasksForDayAndTime(day, timeSlot);
                    return (
                      <td
                        key={`${day.toISOString()}-${timeSlot}`}
                        className="p-2 align-top min-h-[80px] border-r cursor-pointer hover:bg-purple-50 transition-colors"
                        onClick={() => handleSlotClick(day, timeSlot)}
                      >
                        <div className="space-y-1"  onClick={(e) => e.stopPropagation()}>
                          {tasksInSlot.map((task) => (
                            <div
                              key={task.task_id}
                              className={`p-2 rounded-lg text-xs font-medium shadow-sm hover:shadow-md transition-all relative group border ${getTaskColor(task.task_id)} ${task.is_completed ? 'opacity-50 line-through' : ''}`}
                            >
                              <div className="flex items-start justify-between gap-1">
                                <div className="flex-1 min-w-0">
                                  <div className="font-semibold truncate">{task.title}</div>
                                  {task.start_time && task.end_time && (
                                    <div className="text-[10px] mt-1 flex items-center gap-1">
                                      <Clock className="w-3 h-3" />
                                      {task.start_time} - {task.end_time}
                                    </div>
                                  )}
                                </div>
                                
                                {/* Three-dot menu */}
                                <div className="relative">
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setOpenMenuTaskId(openMenuTaskId === task.task_id ? null : task.task_id);
                                    }}
                                    className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-white/50 rounded"
                                  >
                                    <MoreVertical className="w-3 h-3" />
                                  </button>
                                  
                                  {openMenuTaskId === task.task_id && (
                                    <div className="absolute right-0 top-6 bg-white rounded-lg shadow-xl border border-gray-200 py-1 z-50 min-w-[140px]">
                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleToggleComplete(task.task_id, task.is_completed);
                                        }}
                                        className="w-full px-3 py-2 text-left text-xs hover:bg-gray-100 flex items-center gap-2 text-gray-700"
                                      >
                                        <Check className="w-3 h-3" />
                                        {task.is_completed ? 'Mark Incomplete' : 'Mark Complete'}
                                      </button>
                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleDeleteTask(task.task_id);
                                        }}
                                        className="w-full px-3 py-2 text-left text-xs hover:bg-red-50 flex items-center gap-2 text-red-600"
                                      >
                                        <Trash2 className="w-3 h-3" />
                                        Delete
                                      </button>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tasks without specific time */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          📋 Tasks without specific time
        </h3>
        <div className="grid grid-cols-7 gap-4">
          {weekDays.map((day) => {
            const tasksWithoutTime = getTasksForDayWithoutTime(day);
            const isToday = isSameDay(day, new Date());
            return (
              <div key={day.toISOString()} className="space-y-2">
                <div className={`text-sm font-semibold text-center p-2 rounded-lg ${
                  isToday ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-700'
                }`}>
                  {format(day, 'EEE d')}
                </div>
                <div className="space-y-1">
                  {tasksWithoutTime.map((task) => (
                    <div
                      key={task.task_id}
                      className={`p-2 rounded-lg text-xs font-medium shadow-sm relative group border ${getTaskColor(task.task_id)} ${task.is_completed ? 'opacity-50 line-through' : ''}`}
                    >
                      <div className="flex items-start justify-between gap-1">
                        <div className="flex-1 min-w-0 truncate">{task.title}</div>
                        
                        {/* Three-dot menu */}
                        <div className="relative">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenMenuTaskId(openMenuTaskId === task.task_id ? null : task.task_id);
                            }}
                            className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-white/50 rounded flex-shrink-0"
                          >
                            <MoreVertical className="w-3 h-3" />
                          </button>
                          
                          {openMenuTaskId === task.task_id && (
                            <div className="absolute right-0 top-6 bg-white rounded-lg shadow-xl border border-gray-200 py-1 z-50 min-w-[140px]">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleToggleComplete(task.task_id, task.is_completed);
                                }}
                                className="w-full px-3 py-2 text-left text-xs hover:bg-gray-100 flex items-center gap-2 text-gray-700"
                              >
                                <Check className="w-3 h-3" />
                                {task.is_completed ? 'Mark Incomplete' : 'Mark Complete'}
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteTask(task.task_id);
                                }}
                                className="w-full px-3 py-2 text-left text-xs hover:bg-red-50 flex items-center gap-2 text-red-600"
                              >
                                <Trash2 className="w-3 h-3" />
                                Delete
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                  {tasksWithoutTime.length === 0 && (
                    <div className="text-xs text-gray-400 text-center py-2">No tasks</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Quick Task Creation Modal */}
      {showTaskModal && selectedSlot && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowTaskModal(false)}>
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 bg-gradient-to-r from-purple-500 to-pink-500 text-white p-6 rounded-t-2xl flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold">Create Task</h2>
                <p className="text-sm text-white/80 mt-1">
                  {format(selectedSlot.day, 'EEEE, MMM d')} at {selectedSlot.time}
                </p>
              </div>
              <button
                onClick={() => setShowTaskModal(false)}
                className="p-2 hover:bg-white/20 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {/* Title */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Task Title *
                </label>
                <input
                  type="text"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all outline-none"
                  placeholder="What needs to be done?"
                  autoFocus
                  onKeyDown={(e) => e.key === 'Enter' && handleCreateTask()}
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Description (Optional)
                </label>
                <textarea
                  value={newTaskDescription}
                  onChange={(e) => setNewTaskDescription(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all outline-none resize-none"
                  placeholder="Add more details..."
                  rows={3}
                />
              </div>

              {/* Time Info */}
              <div className="bg-purple-50 border border-purple-200 rounded-xl p-3">
                <div className="flex items-center gap-2 text-sm text-purple-700">
                  <Clock className="w-4 h-4" />
                  <span className="font-medium">
                    {selectedSlot.time} - {parseInt(selectedSlot.time.split(':')[0]) + 1}:00
                  </span>
                </div>
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowTaskModal(false)}
                  className="flex-1 px-6 py-3 rounded-xl font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateTask}
                  disabled={!newTaskTitle.trim()}
                  className="flex-1 px-6 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Create Task
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WeeklyPlannerPage;
