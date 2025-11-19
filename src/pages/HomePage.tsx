import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { useAuthStore } from '../store/authStore';
import { useTaskStore } from '../store/taskStore';
import { getDailyQuote } from '../services/quoteService';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import MeerqattLogo from '../components/MeerqattLogo';
import type { DailyQuote } from '../types';

const HomePage = () => {
  const { user, username } = useAuthStore();
  const { tasks, fetchTasks, toggleComplete } = useTaskStore();
  const [quote, setQuote] = useState<DailyQuote | null>(null);

  // Fetch tasks initially and poll for updates
  useEffect(() => {
    if (user) {
      const fetchData = () => {
        fetchTasks(user.id);
      };

      // Initial fetch
      fetchData();

      // Poll every 5 seconds for realtime updates
      const interval = setInterval(fetchData, 5000);

      return () => clearInterval(interval);
    }
  }, [user, fetchTasks]);

  useEffect(() => {
    getDailyQuote().then(setQuote);
  }, []);

  const today = new Date();
  const todayStr = format(today, 'EEEE, MMMM d, yyyy');

  // Filter out project tasks
  const todayTasks = tasks.filter(task => {
    if (task.project_id) return false; // Exclude project tasks
    if (!task.due_date) return false;
    return format(new Date(task.due_date), 'yyyy-MM-dd') === format(today, 'yyyy-MM-dd');
  });

  const incompleteTasks = todayTasks.filter(t => !t.is_completed);
  const completedCount = todayTasks.length - incompleteTasks.length;

  return (
    <div className="space-y-4 sm:space-y-6 md:space-y-8 animate-fade-in-up">
      {/* Header with Illustration */}
      <div className="card bg-gradient-to-br from-primary-500 via-accent-purple to-accent-pink text-white relative overflow-hidden animate-scale-in">
        <div className="relative z-10">
          <div className="text-4xl sm:text-5xl mb-3 sm:mb-4 animate-float">👋</div>
          <h1 className="text-xl sm:text-2xl md:text-4xl font-bold mb-2">
            Welcome Back{username ? `, ${username}` : ''}!
          </h1>
          <p className="text-white/90 text-xs sm:text-sm md:text-base">{todayStr}</p>
        </div>
        {/* Decorative elements */}
        <div className="absolute -right-10 -bottom-10 w-32 h-32 sm:w-40 sm:h-40 bg-white/10 rounded-full blur-3xl animate-float-slow"></div>
        <div className="absolute -left-10 top-0 w-24 h-24 sm:w-32 sm:h-32 bg-white/10 rounded-full blur-2xl animate-float"></div>
      </div>

      {/* Progress Card */}
      <div className="card bg-gradient-to-br from-accent-green/10 to-accent-blue/10 border-2 border-accent-green/20 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-xs sm:text-sm text-neutral-600 mb-1">Today's Progress</h3>
            <div className="text-2xl sm:text-3xl font-bold text-neutral-900">
              {completedCount}/{todayTasks.length}
            </div>
          </div>
          <div className="relative w-16 h-16 sm:w-20 sm:h-20">
            {/* Progress ring */}
            <svg className="transform -rotate-90 w-full h-full">
              <circle
                cx="50%"
                cy="50%"
                r="28"
                stroke="currentColor"
                strokeWidth="5"
                fill="none"
                className="text-neutral-200"
              />
              <circle
                cx="50%"
                cy="50%"
                r="28"
                stroke="currentColor"
                strokeWidth="5"
                fill="none"
                strokeDasharray={`${(completedCount / (todayTasks.length || 1)) * 175} 175`}
                className="text-accent-green transition-all duration-500"
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center text-xs sm:text-sm font-bold text-accent-green">
              {todayTasks.length > 0 ? Math.round((completedCount / todayTasks.length) * 100) : 0}%
            </div>
          </div>
        </div>
        <p className="text-xs sm:text-sm text-neutral-600">
          {incompleteTasks.length === 0 
            ? "🎉 All done for today!" 
            : `${incompleteTasks.length} task${incompleteTasks.length === 1 ? '' : 's'} remaining`
          }
        </p>
      </div>

      {/* Daily Quote */}
      {quote && (
        <div className="card bg-gradient-to-br from-accent-yellow/20 to-accent-orange/20 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
          <div className="text-3xl sm:text-4xl mb-2 sm:mb-3 animate-float">💡</div>
          <p className="text-sm sm:text-base md:text-lg font-medium text-neutral-800 mb-2 sm:mb-3 leading-relaxed">
            "{quote.quote}"
          </p>
          <p className="text-xs sm:text-sm text-neutral-600 font-medium">— {quote.author}</p>
        </div>
      )}

      {/* Today's Tasks */}
      <div className="card animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
        <div className="flex items-center justify-between mb-4 sm:mb-6">
          <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-neutral-900">Today's Tasks</h2>
          <Link 
            to="/tasks" 
            className="text-primary-600 hover:text-primary-700 text-xs sm:text-sm font-semibold flex items-center gap-1"
          >
            View All <ArrowRight size={14} className="sm:w-4 sm:h-4" />
          </Link>
        </div>

        {todayTasks.length === 0 ? (
          <div className="text-center py-8 sm:py-12">
            <div className="text-5xl sm:text-6xl mb-3 sm:mb-4 animate-float">📝</div>
            <p className="text-neutral-500 mb-3 sm:mb-4 text-sm sm:text-base">No tasks scheduled for today</p>
            <Link to="/tasks" className="btn-primary inline-block text-sm sm:text-base">
              Add Your First Task
            </Link>
          </div>
        ) : (
          <div className="space-y-2 sm:space-y-3">
            {incompleteTasks.slice(0, 5).map((task, index) => (
              <div
                key={task.task_id}
                className="flex items-start gap-2 sm:gap-3 p-3 sm:p-4 bg-gradient-to-r from-neutral-50 to-transparent rounded-xl sm:rounded-2xl hover:shadow-md transition-all duration-200 border border-neutral-100 animate-fade-in-up"
                style={{ animationDelay: `${0.4 + index * 0.1}s` }}
              >
                <button
                  onClick={async () => {
                    await toggleComplete(task.task_id);
                    if (user) fetchTasks(user.id);
                  }}
                  className="mt-0.5 flex-shrink-0 w-5 h-5 sm:w-6 sm:h-6 rounded-full border-2 border-neutral-300 hover:border-primary-500 hover:bg-primary-50 transition-all"
                >
                  {task.is_completed && <CheckCircle2 size={16} className="sm:w-5 sm:h-5 text-primary-600" />}
                </button>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-neutral-900 mb-1 text-sm sm:text-base">{task.title}</p>
                  {task.description && (
                    <p className="text-xs sm:text-sm text-neutral-600 line-clamp-2">{task.description}</p>
                  )}
                </div>
                <span className={`flex-shrink-0 text-[10px] sm:text-xs px-2 sm:px-3 py-1 sm:py-1.5 rounded-full font-semibold ${
                  task.priority === 'high' ? 'bg-gradient-to-r from-red-100 to-accent-pink/30 text-red-700' :
                  task.priority === 'medium' ? 'bg-gradient-to-r from-yellow-100 to-accent-yellow/30 text-yellow-700' :
                  'bg-neutral-100 text-neutral-600'
                }`}>
                  {task.priority}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        <Link to="/planner" className="card bg-gradient-to-br from-accent-purple/10 to-accent-blue/10 hover:scale-105 transform transition-all duration-200 animate-fade-in-up" style={{ animationDelay: '0.5s' }}>
          <div className="text-3xl sm:text-4xl mb-2 sm:mb-3 animate-float">📅</div>
          <h3 className="font-bold text-neutral-900 mb-1 sm:mb-2 text-base sm:text-lg">Weekly Planner</h3>
          <p className="text-xs sm:text-sm text-neutral-600 mb-3 sm:mb-4">Organize your week ahead</p>
          <div className="flex items-center text-primary-600 font-semibold text-xs sm:text-sm">
            Open <ArrowRight size={14} className="ml-1 sm:w-4 sm:h-4" />
          </div>
        </Link>

        <Link to="/timer" className="card bg-gradient-to-br from-accent-orange/10 to-accent-yellow/10 hover:scale-105 transform transition-all duration-200 animate-fade-in-up" style={{ animationDelay: '0.6s' }}>
          <div className="text-3xl sm:text-4xl mb-2 sm:mb-3 animate-float-slow">⏱️</div>
          <h3 className="font-bold text-neutral-900 mb-1 sm:mb-2 text-base sm:text-lg">Focus Timer</h3>
          <p className="text-xs sm:text-sm text-neutral-600 mb-3 sm:mb-4">Start a Pomodoro session</p>
          <div className="flex items-center text-primary-600 font-semibold text-xs sm:text-sm">
            Start <ArrowRight size={14} className="ml-1 sm:w-4 sm:h-4" />
          </div>
        </Link>

        <Link to="/dashboard" className="card bg-gradient-to-br from-accent-pink/10 to-accent-purple/10 hover:scale-105 transform transition-all duration-200 sm:col-span-2 lg:col-span-1 animate-fade-in-up" style={{ animationDelay: '0.7s' }}>
          <div className="text-3xl sm:text-4xl mb-2 sm:mb-3 animate-float">📊</div>
          <h3 className="font-bold text-neutral-900 mb-1 sm:mb-2 text-base sm:text-lg">Analytics</h3>
          <p className="text-xs sm:text-sm text-neutral-600 mb-3 sm:mb-4">Track your productivity</p>
          <div className="flex items-center text-primary-600 font-semibold text-xs sm:text-sm">
            View Stats <ArrowRight size={14} className="ml-1 sm:w-4 sm:h-4" />
          </div>
        </Link>
      </div>

      {/* Footer */}
      <div className="mt-12 pt-8 border-t border-neutral-200 text-center">
        <div className="flex items-center justify-center gap-2 text-sm text-neutral-400">
          <span>Made with ❤️ by</span>
          <MeerqattLogo size={24} />
          <span className="font-semibold text-orange-600">meerqatt</span>
        </div>
        <p className="text-xs text-neutral-400 mt-2">🔒 All your data is stored locally on your device</p>
      </div>
    </div>
  );
};

export default HomePage;
