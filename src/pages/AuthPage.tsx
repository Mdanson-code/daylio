import { useState, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import MeerqattLogo from '../components/MeerqattLogo';

const AuthPage = () => {
  const { signIn, signUp, loading, error, isFirstTime, user } = useAuthStore();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showSignUp, setShowSignUp] = useState(false);

  console.log('AuthPage: Rendering. User:', user, 'Loading:', loading);

  useEffect(() => {
    // Show signup form automatically on first visit
    setShowSignUp(isFirstTime);
  }, [isFirstTime]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (showSignUp || isFirstTime) {
        console.log('Signing up with:', username);
        await signUp(username, password);
        console.log('Signup successful!');
      } else {
        console.log('Signing in with:', username);
        await signIn(username, password);
        console.log('Sign in successful!');
      }
    } catch (err) {
      console.error('Auth error:', err);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-100 via-pink-100 to-blue-100 p-4">
      <div className="bg-white rounded-3xl md:rounded-4xl shadow-2xl p-6 md:p-10 w-full max-w-md relative overflow-hidden">
        {/* Decorative background elements */}
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-gradient-to-br from-primary-400/20 to-accent-purple/20 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-gradient-to-br from-accent-pink/20 to-accent-orange/20 rounded-full blur-2xl"></div>
        
        <div className="relative z-10">
          <div className="text-center mb-8">
            <div className="text-6xl mb-4">✨</div>
            <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-primary-600 to-accent-purple bg-clip-text text-transparent mb-3">
              Daylio
            </h1>
            <p className="text-neutral-600 text-sm md:text-base">
              {showSignUp || isFirstTime ? '✨ Welcome! Let\'s get you started' : 'Productivity Made Simple 🚀'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="label">
                {showSignUp || isFirstTime ? '👤 Choose a Username' : '👤 Username'}
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="input"
                placeholder="Enter your username"
                required
                autoFocus
                minLength={2}
              />
              {(showSignUp || isFirstTime) && (
                <p className="text-xs text-neutral-500 mt-2 ml-1">At least 2 characters</p>
              )}
            </div>

            <div>
              <label className="label">🔒 Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input"
                placeholder="Enter your password"
                required
                minLength={4}
              />
              {(showSignUp || isFirstTime) && (
                <p className="text-xs text-neutral-500 mt-2 ml-1">At least 4 characters</p>
              )}
            </div>

            {error && (
              <div className="bg-red-50 border-2 border-red-200 text-red-700 px-4 py-3 rounded-2xl text-sm font-medium">
                ⚠️ {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full text-lg"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Loading...
                </span>
              ) : (showSignUp || isFirstTime) ? '🎉 Create Account' : '🚀 Sign In'}
            </button>
          </form>

          {!isFirstTime && (
            <div className="mt-6 text-center">
              <button
                onClick={() => setShowSignUp(!showSignUp)}
                className="text-primary-600 hover:text-primary-700 text-sm font-semibold px-4 py-2 rounded-xl hover:bg-primary-50 transition-all"
              >
                {showSignUp ? '← Already have an account? Sign In' : "✨ First time? Create Account"}
              </button>
            </div>
          )}

          <div className="mt-8 text-center space-y-2">
            <p className="text-xs text-neutral-400 flex items-center justify-center gap-2">
              <span className="text-lg">🔒</span>
              All data stored locally on your device
            </p>
            <div className="flex items-center justify-center gap-2 text-xs text-neutral-400">
              <span>from</span>
              <MeerqattLogo size={18} />
              <span className="font-semibold text-orange-600">meerqatt</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
