import { useState, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { useTimerStore } from '../store/timerStore';
import { Play, Pause, Square } from 'lucide-react';

const FocusTimerPage = () => {
  const { user } = useAuthStore();
  const { 
    currentSession, 
    isRunning, 
    isPaused,
    timeRemaining,
    isBreak,
    startSession,
    pauseSession,
    resumeSession,
    stopSession,
    tick
  } = useTimerStore();

  const [workDuration, setWorkDuration] = useState(25);
  const [breakDuration, setBreakDuration] = useState(5);

  // Countdown timer effect
  useEffect(() => {
    if (!isRunning || isPaused) return;

    const interval = setInterval(() => {
      tick();
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning, isPaused, tick]);

  const handleStart = () => {
    if (user) {
      startSession(user.id, null, workDuration, breakDuration);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-2xl md:text-3xl font-bold text-neutral-900">Focus Timer ⏱️</h1>
        <p className="text-neutral-600 mt-1">Deep work sessions with Pomodoro</p>
      </div>

      {/* Main Timer Card */}
      <div className="card bg-gradient-to-br from-primary-500 via-accent-purple to-accent-pink text-white relative overflow-hidden">
        {/* Decorative circles */}
        <div className="absolute -right-20 -top-20 w-60 h-60 bg-white/10 rounded-full blur-3xl"></div>
        <div className="absolute -left-20 -bottom-20 w-60 h-60 bg-white/10 rounded-full blur-3xl"></div>
        
        <div className="relative z-10 text-center py-8">
          {/* Status Badge */}
          {isBreak && (
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full text-sm font-semibold mb-6">
              <span>☕</span>
              <span>Break Time!</span>
            </div>
          )}
          {isRunning && !isBreak && (
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full text-sm font-semibold mb-6">
              <span className="w-2 h-2 bg-white rounded-full animate-pulse"></span>
              <span>Focus Mode</span>
            </div>
          )}

          {/* Countdown Timer */}
          <div className="text-7xl md:text-9xl font-bold mb-8 tracking-tight">
            {currentSession ? formatTime(timeRemaining) : `${workDuration}:00`}
          </div>

          {/* Progress Ring */}
          {currentSession && (
            <div className="flex justify-center mb-8">
              <svg className="transform -rotate-90 w-32 h-32">
                <circle
                  cx="64"
                  cy="64"
                  r="56"
                  stroke="currentColor"
                  strokeWidth="8"
                  fill="none"
                  className="text-white/20"
                />
                <circle
                  cx="64"
                  cy="64"
                  r="56"
                  stroke="currentColor"
                  strokeWidth="8"
                  fill="none"
                  strokeDasharray={`${2 * Math.PI * 56}`}
                  strokeDashoffset={`${2 * Math.PI * 56 * (1 - timeRemaining / ((isBreak ? breakDuration : workDuration) * 60))}`}
                  className="text-white"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          )}

          {/* Control Buttons */}
          <div className="flex justify-center gap-4">
            {!currentSession ? (
              <button
                onClick={handleStart}
                className="bg-white text-primary-600 hover:bg-white/90 px-8 py-4 rounded-2xl font-bold text-lg shadow-2xl flex items-center gap-3 transform hover:scale-105 transition-all"
              >
                <Play size={24} fill="currentColor" />
                Start Session
              </button>
            ) : (
              <>
                {isRunning && !isPaused ? (
                  <button
                    onClick={pauseSession}
                    className="bg-white text-orange-600 hover:bg-white/90 px-6 py-4 rounded-2xl font-bold shadow-2xl flex items-center gap-2 transform hover:scale-105 transition-all"
                  >
                    <Pause size={20} fill="currentColor" />
                    Pause
                  </button>
                ) : (
                  <button
                    onClick={resumeSession}
                    className="bg-white text-green-600 hover:bg-white/90 px-6 py-4 rounded-2xl font-bold shadow-2xl flex items-center gap-2 transform hover:scale-105 transition-all"
                  >
                    <Play size={20} fill="currentColor" />
                    Resume
                  </button>
                )}
                <button
                  onClick={stopSession}
                  className="bg-white/20 backdrop-blur-sm text-white hover:bg-white/30 px-6 py-4 rounded-2xl font-bold shadow-lg flex items-center gap-2 transform hover:scale-105 transition-all"
                >
                  <Square size={20} fill="currentColor" />
                  Stop
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Settings */}
      {!currentSession && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="card bg-gradient-to-br from-accent-blue/10 to-accent-purple/10">
            <label className="label text-primary-700 flex items-center gap-2 mb-3">
              <span className="text-2xl">💼</span>
              Work Duration
            </label>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setWorkDuration(Math.max(1, workDuration - 5))}
                className="w-10 h-10 rounded-xl bg-white hover:bg-neutral-100 flex items-center justify-center font-bold text-neutral-700 shadow-sm"
              >
                −
              </button>
              <div className="flex-1 text-center">
                <div className="text-4xl font-bold text-primary-600">{workDuration}</div>
                <div className="text-sm text-neutral-600">minutes</div>
              </div>
              <button
                onClick={() => setWorkDuration(Math.min(120, workDuration + 5))}
                className="w-10 h-10 rounded-xl bg-white hover:bg-neutral-100 flex items-center justify-center font-bold text-neutral-700 shadow-sm"
              >
                +
              </button>
            </div>
          </div>

          <div className="card bg-gradient-to-br from-accent-green/10 to-accent-yellow/10">
            <label className="label text-green-700 flex items-center gap-2 mb-3">
              <span className="text-2xl">☕</span>
              Break Duration
            </label>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setBreakDuration(Math.max(1, breakDuration - 5))}
                className="w-10 h-10 rounded-xl bg-white hover:bg-neutral-100 flex items-center justify-center font-bold text-neutral-700 shadow-sm"
              >
                −
              </button>
              <div className="flex-1 text-center">
                <div className="text-4xl font-bold text-green-600">{breakDuration}</div>
                <div className="text-sm text-neutral-600">minutes</div>
              </div>
              <button
                onClick={() => setBreakDuration(Math.min(60, breakDuration + 5))}
                className="w-10 h-10 rounded-xl bg-white hover:bg-neutral-100 flex items-center justify-center font-bold text-neutral-700 shadow-sm"
              >
                +
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Session History (Optional - can add later) */}
      {currentSession && (
        <div className="card">
          <h3 className="font-bold text-lg mb-2">Current Session</h3>
          <p className="text-neutral-600">Stay focused! {isBreak ? "Enjoy your break" : "You're doing great!"}</p>
        </div>
      )}
    </div>
  );
};

export default FocusTimerPage;
