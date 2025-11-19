import { useEffect, useState } from 'react';
import { useAuthStore } from '../store/authStore';
import { useTaskStore } from '../store/taskStore';
import { useHabitStore } from '../store/habitStore';
import { useTimerStore } from '../store/timerStore';
import { CheckCircle2, Flame, Clock, AlertCircle } from 'lucide-react';
import { format, startOfWeek, endOfWeek } from 'date-fns';

const DashboardPage = () => {
  const { user } = useAuthStore();
  const { tasks, fetchTasks } = useTaskStore();
  const { habits, fetchHabits } = useHabitStore();
  const { getTotalFocusTime } = useTimerStore();
  const [focusTimeWeek, setFocusTimeWeek] = useState(0);

  // Fetch data initially and set up polling for realtime updates
  useEffect(() => {
    if (user) {
      const fetchData = () => {
        fetchTasks(user.id);
        fetchHabits(user.id);
        
        const today = new Date();
        const weekStart = startOfWeek(today).toISOString();
        const weekEnd = endOfWeek(today).toISOString();
        
        getTotalFocusTime(user.id, weekStart, weekEnd).then(setFocusTimeWeek);
      };

      // Initial fetch
      fetchData();

      // Set up polling every 5 seconds for realtime updates
      const interval = setInterval(fetchData, 5000);

      return () => clearInterval(interval);
    }
  }, [user, fetchTasks, fetchHabits, getTotalFocusTime]);

  const today = new Date();
  const todayStr = format(today, 'yyyy-MM-dd');
  const weekStart = startOfWeek(today);
  const weekEnd = endOfWeek(today);

  // Calculate metrics
  const tasksCompletedToday = tasks.filter(
    t => t.is_completed && t.updated_at && format(new Date(t.updated_at), 'yyyy-MM-dd') === todayStr
  ).length;

  const tasksCompletedWeek = tasks.filter(t => {
    if (!t.is_completed || !t.updated_at) return false;
    const completedDate = new Date(t.updated_at);
    return completedDate >= weekStart && completedDate <= weekEnd;
  }).length;

  const overdueTasks = tasks.filter(t => {
    if (!t.due_date || t.is_completed) return false;
    return new Date(t.due_date) < today;
  });

  const upcomingTasks = tasks.filter(t => {
    if (!t.due_date || t.is_completed) return false;
    const dueDate = new Date(t.due_date);
    const daysUntilDue = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return daysUntilDue >= 0 && daysUntilDue <= 7;
  });

  const activeHabits = habits.filter(h => h.streak > 0);
  const avgStreak = activeHabits.length > 0
    ? Math.round(activeHabits.reduce((sum, h) => sum + h.streak, 0) / activeHabits.length)
    : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-neutral-900">Dashboard</h1>
        <p className="text-neutral-600 mt-1">Your productivity at a glance</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-green-100 rounded-lg">
              <CheckCircle2 className="text-green-600" size={24} />
            </div>
            <div>
              <div className="text-2xl font-bold text-neutral-900">{tasksCompletedToday}</div>
              <div className="text-sm text-neutral-600">Tasks Today</div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-100 rounded-lg">
              <CheckCircle2 className="text-blue-600" size={24} />
            </div>
            <div>
              <div className="text-2xl font-bold text-neutral-900">{tasksCompletedWeek}</div>
              <div className="text-sm text-neutral-600">Tasks This Week</div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-orange-100 rounded-lg">
              <Flame className="text-orange-600" size={24} />
            </div>
            <div>
              <div className="text-2xl font-bold text-neutral-900">{avgStreak}</div>
              <div className="text-sm text-neutral-600">Avg Habit Streak</div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Clock className="text-purple-600" size={24} />
            </div>
            <div>
              <div className="text-2xl font-bold text-neutral-900">{focusTimeWeek}</div>
              <div className="text-sm text-neutral-600">Focus Mins/Week</div>
            </div>
          </div>
        </div>
      </div>

      {/* Overdue Tasks */}
      {overdueTasks.length > 0 && (
        <div className="card border-red-200 bg-red-50">
          <div className="flex items-center gap-2 mb-4">
            <AlertCircle className="text-red-600" size={20} />
            <h3 className="font-semibold text-neutral-900">Overdue Tasks ({overdueTasks.length})</h3>
          </div>
          <div className="space-y-2">
            {overdueTasks.slice(0, 5).map(task => (
              <div key={task.task_id} className="flex items-center justify-between p-3 bg-white rounded-lg">
                <span className="text-neutral-900">{task.title}</span>
                <span className="text-sm text-red-600">
                  {format(new Date(task.due_date!), 'MMM d')}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Upcoming Deadlines */}
      <div className="card">
        <h3 className="font-semibold text-neutral-900 mb-4">Upcoming Deadlines</h3>
        {upcomingTasks.length === 0 ? (
          <p className="text-neutral-500 text-center py-4">No upcoming deadlines</p>
        ) : (
          <div className="space-y-2">
            {upcomingTasks.slice(0, 5).map(task => (
              <div key={task.task_id} className="flex items-center justify-between p-3 bg-neutral-50 rounded-lg">
                <span className="text-neutral-900">{task.title}</span>
                <span className="text-sm text-neutral-600">
                  {format(new Date(task.due_date!), 'MMM d')}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Habit Streaks */}
      <div className="card">
        <h3 className="font-semibold text-neutral-900 mb-4">Habit Streaks</h3>
        {habits.length === 0 ? (
          <p className="text-neutral-500 text-center py-4">No habits yet</p>
        ) : (
          <div className="space-y-3">
            {habits.slice(0, 5).map(habit => (
              <div key={habit.habit_id} className="flex items-center justify-between p-3 bg-neutral-50 rounded-lg">
                <span className="text-neutral-900">{habit.title}</span>
                <div className="flex items-center gap-2">
                  <Flame className="text-orange-500" size={16} />
                  <span className="font-medium text-neutral-900">{habit.streak} days</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
