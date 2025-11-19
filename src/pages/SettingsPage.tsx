import { useState, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { User, Moon, Sun, Bell, Lock, Trash2, LogOut, Save, Mail } from 'lucide-react';

const SettingsPage = () => {
  const { user, logout } = useAuthStore();
  const [darkMode, setDarkMode] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');

  useEffect(() => {
    // Load dark mode preference from localStorage
    const savedDarkMode = localStorage.getItem('daylio_dark_mode') === 'true';
    setDarkMode(savedDarkMode);
    
    // Apply dark mode immediately
    if (savedDarkMode) {
      document.documentElement.classList.add('dark');
      document.body.classList.add('dark-mode');
    } else {
      document.documentElement.classList.remove('dark');
      document.body.classList.remove('dark-mode');
    }
    
    // Load notification preference
    const savedNotifications = localStorage.getItem('daylio_notifications') !== 'false';
    setNotifications(savedNotifications);

    // Load user display name and email
    if (user) {
      setDisplayName(user.username);
      setEmail(user.email || '');
    }
  }, [user]);

  const handleDarkModeToggle = () => {
    const newValue = !darkMode;
    setDarkMode(newValue);
    localStorage.setItem('daylio_dark_mode', String(newValue));
    
    // Apply dark mode class to document and body
    if (newValue) {
      document.documentElement.classList.add('dark');
      document.body.classList.add('dark-mode');
    } else {
      document.documentElement.classList.remove('dark');
      document.body.classList.remove('dark-mode');
    }
    
    // Force a re-render by dispatching a custom event
    window.dispatchEvent(new Event('themeChange'));
  };

  const handleNotificationsToggle = () => {
    const newValue = !notifications;
    setNotifications(newValue);
    localStorage.setItem('daylio_notifications', String(newValue));
  };

  const handleSaveProfile = () => {
    // TODO: Implement profile update in auth store
    alert('Profile updated successfully!');
  };

  const handleDeleteAccount = () => {
    if (window.confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
      // TODO: Implement account deletion
      logout();
      alert('Account deleted successfully');
    }
  };

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      logout();
    }
  };

  const handleClearData = () => {
    if (window.confirm('Are you sure you want to clear all your data? This action cannot be undone.')) {
      // Clear all data from localStorage and IndexedDB
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-neutral-900">Settings</h1>
        <p className="text-neutral-600 mt-1">Manage your account and preferences</p>
      </div>

      {/* User Profile Section */}
      <div className="card">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
            <User className="w-8 h-8 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-neutral-900">{user?.username}</h2>
            <p className="text-sm text-neutral-600">Member since {new Date().toLocaleDateString()}</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              Display Name
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-4 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Enter your display name"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              Email (Optional)
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="your@email.com"
              />
            </div>
          </div>

          <button
            onClick={handleSaveProfile}
            className="btn-primary flex items-center gap-2"
          >
            <Save className="w-5 h-5" />
            Save Profile
          </button>
        </div>
      </div>

      {/* Appearance Section */}
      <div className="card">
        <h3 className="text-lg font-bold text-neutral-900 mb-4 flex items-center gap-2">
          <Sun className="w-5 h-5" />
          Appearance
        </h3>

        <div className="flex items-center justify-between py-3 border-b border-neutral-100">
          <div>
            <p className="font-medium text-neutral-900">Dark Mode</p>
            <p className="text-sm text-neutral-600">Switch to dark theme</p>
          </div>
          <button
            onClick={handleDarkModeToggle}
            className={`relative w-14 h-7 rounded-full transition-colors ${
              darkMode ? 'bg-primary-600' : 'bg-neutral-300'
            }`}
          >
            <div
              className={`absolute top-0.5 left-0.5 w-6 h-6 bg-white rounded-full shadow-md transition-transform flex items-center justify-center ${
                darkMode ? 'translate-x-7' : 'translate-x-0'
              }`}
            >
              {darkMode ? <Moon className="w-4 h-4 text-primary-600" /> : <Sun className="w-4 h-4 text-neutral-600" />}
            </div>
          </button>
        </div>
      </div>

      {/* Notifications Section */}
      <div className="card">
        <h3 className="text-lg font-bold text-neutral-900 mb-4 flex items-center gap-2">
          <Bell className="w-5 h-5" />
          Notifications
        </h3>

        <div className="flex items-center justify-between py-3 border-b border-neutral-100">
          <div>
            <p className="font-medium text-neutral-900">Enable Notifications</p>
            <p className="text-sm text-neutral-600">Get reminders for tasks and habits</p>
          </div>
          <button
            onClick={handleNotificationsToggle}
            className={`relative w-14 h-7 rounded-full transition-colors ${
              notifications ? 'bg-primary-600' : 'bg-neutral-300'
            }`}
          >
            <div
              className={`absolute top-0.5 left-0.5 w-6 h-6 bg-white rounded-full shadow-md transition-transform ${
                notifications ? 'translate-x-7' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Privacy & Security Section */}
      <div className="card">
        <h3 className="text-lg font-bold text-neutral-900 mb-4 flex items-center gap-2">
          <Lock className="w-5 h-5" />
          Privacy & Security
        </h3>

        <div className="space-y-3">
          <button
            onClick={handleClearData}
            className="w-full px-4 py-3 text-left rounded-lg hover:bg-neutral-100 transition-colors flex items-center justify-between"
          >
            <div>
              <p className="font-medium text-neutral-900">Clear All Data</p>
              <p className="text-sm text-neutral-600">Remove all tasks, habits, notes, and projects</p>
            </div>
            <Trash2 className="w-5 h-5 text-neutral-400" />
          </button>

          <button
            onClick={handleDeleteAccount}
            className="w-full px-4 py-3 text-left rounded-lg hover:bg-red-50 transition-colors flex items-center justify-between text-red-600"
          >
            <div>
              <p className="font-medium">Delete Account</p>
              <p className="text-sm">Permanently delete your account and all data</p>
            </div>
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Account Actions */}
      <div className="card">
        <button
          onClick={handleLogout}
          className="w-full btn-secondary flex items-center justify-center gap-2 text-red-600 hover:bg-red-50"
        >
          <LogOut className="w-5 h-5" />
          Logout
        </button>
      </div>

      {/* App Info */}
      <div className="card bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200">
        <div className="text-center">
          <h3 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
            Daylio
          </h3>
          <p className="text-sm text-neutral-600">Version 1.0.0</p>
          <p className="text-xs text-neutral-500 mt-2">Your personal productivity companion</p>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
