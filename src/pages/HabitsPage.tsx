import { useEffect, useState } from 'react';
import { useAuthStore } from '../store/authStore';
import { useHabitStore } from '../store/habitStore';
import { CheckCircle2, Circle, Flame, Plus, X, Trash2 } from 'lucide-react';

const HabitsPage = () => {
  const { user } = useAuthStore();
  const { habits, fetchHabits, completeHabit, addHabit, deleteHabit } = useHabitStore();
  const [showModal, setShowModal] = useState(false);
  const [habitTitle, setHabitTitle] = useState('');
  const [habitDescription, setHabitDescription] = useState('');
  const [habitFrequency, setHabitFrequency] = useState<'daily' | 'weekly' | 'custom'>('daily');

  useEffect(() => {
    if (user) {
      fetchHabits(user.id);
    }
  }, [user, fetchHabits]);

  const handleCompleteHabit = async (habitId: string) => {
    if (!user) return;
    console.log('Completing habit:', habitId);
    try {
      await completeHabit(habitId, user.id);
      console.log('Habit completed successfully');
      // Force re-fetch to ensure UI updates
      await fetchHabits(user.id);
    } catch (error) {
      console.error('Error completing habit:', error);
    }
  };

  const handleAddHabit = async () => {
    if (!habitTitle.trim() || !user) return;

    await addHabit({
      user_id: user.id,
      title: habitTitle,
      description: habitDescription,
      frequency: habitFrequency,
    });

    setHabitTitle('');
    setHabitDescription('');
    setHabitFrequency('daily');
    setShowModal(false);
    await fetchHabits(user.id);
  };

  const handleDeleteHabit = async (habitId: string) => {
    if (!user) return;
    if (window.confirm('Are you sure you want to delete this habit?')) {
      await deleteHabit(habitId);
      await fetchHabits(user.id);
    }
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-neutral-900">Habits</h1>
          <p className="text-neutral-600 mt-1">Build consistent routines</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          New Habit
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {habits.map(habit => {
          const isCompletedToday = habit.last_completed === today;

          return (
            <div key={habit.habit_id} className="card group relative">
              <div className="flex items-start justify-between mb-4">
                <h3 className="font-semibold text-neutral-900">{habit.title}</h3>
                <div className="flex items-center gap-2">
                  {isCompletedToday ? (
                    <div className="text-primary-600 cursor-default">
                      <CheckCircle2 size={24} />
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        console.log('Button clicked for habit:', habit.habit_id);
                        handleCompleteHabit(habit.habit_id);
                      }}
                      className="text-neutral-400 hover:text-primary-600 hover:scale-110 cursor-pointer transition-all focus:outline-none"
                    >
                      <Circle size={24} />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleDeleteHabit(habit.habit_id);
                    }}
                    className="opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-700 hover:scale-110 cursor-pointer transition-all focus:outline-none"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              </div>

              {habit.description && (
                <p className="text-sm text-neutral-600 mb-4">{habit.description}</p>
              )}

              <div className="flex items-center justify-between pt-4 border-t border-neutral-100">
                <div className="flex items-center gap-2">
                  <Flame className="text-orange-500" size={20} />
                  <span className="font-semibold text-neutral-900">{habit.streak} days</span>
                </div>
                <span className="text-xs text-neutral-500">Best: {habit.best_streak}</span>
              </div>
            </div>
          );
        })}
      </div>

      {habits.length === 0 && (
        <div className="card text-center py-12">
          <p className="text-neutral-500">No habits yet. Click "New Habit" to create one!</p>
        </div>
      )}

      {/* Habit Creation Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 bg-gradient-to-r from-purple-500 to-pink-500 text-white p-6 rounded-t-2xl flex justify-between items-center">
              <h2 className="text-2xl font-bold">New Habit</h2>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 hover:bg-white/20 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {/* Title */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Habit Name *
                </label>
                <input
                  type="text"
                  value={habitTitle}
                  onChange={(e) => setHabitTitle(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all outline-none"
                  placeholder="e.g., Morning Exercise, Read Daily"
                  autoFocus
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  value={habitDescription}
                  onChange={(e) => setHabitDescription(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all outline-none resize-none"
                  placeholder="What's this habit about?"
                  rows={3}
                />
              </div>

              {/* Frequency */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Frequency
                </label>
                <select
                  value={habitFrequency}
                  onChange={(e) => setHabitFrequency(e.target.value as 'daily' | 'weekly' | 'custom')}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all outline-none"
                >
                  <option value="daily">📅 Daily</option>
                  <option value="weekly">📆 Weekly</option>
                  <option value="custom">⚙️ Custom</option>
                </select>
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-6 py-3 rounded-xl font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddHabit}
                  disabled={!habitTitle.trim()}
                  className="flex-1 px-6 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Create Habit
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HabitsPage;
