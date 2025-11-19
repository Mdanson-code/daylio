import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import AuthPage from './pages/AuthPage';
import HomePage from './pages/HomePage';
import TasksPage from './pages/TasksPage';
import WeeklyPlannerPage from './pages/WeeklyPlannerPage';
import HabitsPage from './pages/HabitsPage';
import NotesPage from './pages/NotesPage';
import ProjectsPage from './pages/ProjectsPage';
import ProjectDetailPage from './pages/ProjectDetailPage';
import FocusTimerPage from './pages/FocusTimerPage';
import DashboardPage from './pages/DashboardPage';
import SettingsPage from './pages/SettingsPage';
import Layout from './components/Layout';
import { useEffect } from 'react';
import { initializeOfflineSync } from './services/syncService';

function App() {
  const { user, initialize } = useAuthStore();

  useEffect(() => {
    initialize();
    
    // Apply dark mode on app load
    const savedDarkMode = localStorage.getItem('daylio_dark_mode') === 'true';
    if (savedDarkMode) {
      document.documentElement.classList.add('dark');
      document.body.classList.add('dark-mode');
    }
  }, []);

  useEffect(() => {
    if (user) {
      initializeOfflineSync();
    }
  }, [user]);

  if (user === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-neutral-500">Loading...</div>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        <Route path="/auth" element={!user ? <AuthPage /> : <Navigate to="/" />} />
        
        <Route element={user ? <Layout /> : <Navigate to="/auth" />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/tasks" element={<TasksPage />} />
          <Route path="/planner" element={<WeeklyPlannerPage />} />
          <Route path="/habits" element={<HabitsPage />} />
          <Route path="/notes" element={<NotesPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/:projectId" element={<ProjectDetailPage />} />
          <Route path="/timer" element={<FocusTimerPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
