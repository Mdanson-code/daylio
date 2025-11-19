import { Outlet, Link, useLocation } from 'react-router-dom';
import { 
  Home, 
  CheckSquare, 
  Calendar, 
  Target, 
  FileText, 
  Briefcase, 
  Timer, 
  BarChart3,
  LogOut,
  Plus,
  Settings
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import QuickAddMenu from './QuickAddMenu';
import MeerqattLogo from './MeerqattLogo';
import { useState } from 'react';

const Layout = () => {
  const location = useLocation();
  const { signOut, username } = useAuthStore();
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);

  const navItems = [
    { path: '/', icon: Home, label: 'Home' },
    { path: '/tasks', icon: CheckSquare, label: 'Tasks' },
    { path: '/habits', icon: Target, label: 'Habits' },
    { path: '/timer', icon: Timer, label: 'Timer' },
    { path: '/dashboard', icon: BarChart3, label: 'Stats' },
  ];

  const moreItems = [
    { path: '/planner', icon: Calendar, label: 'Planner' },
    { path: '/notes', icon: FileText, label: 'Notes' },
    { path: '/projects', icon: Briefcase, label: 'Projects' },
    { path: '/settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:left-0 lg:top-0 lg:h-full lg:w-72 lg:flex lg:flex-col bg-white/80 backdrop-blur-xl border-r border-neutral-200/50 p-6 shadow-xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary-600 to-accent-purple bg-clip-text text-transparent">Daylio</h1>
          <p className="text-sm text-neutral-500 mt-1">Productivity Made Simple</p>
          {username && (
            <div className="mt-4 p-3 bg-gradient-to-r from-primary-50 to-purple-50 rounded-2xl">
              <p className="text-sm font-semibold text-primary-700">👋 Hello, {username}!</p>
            </div>
          )}
        </div>

        <nav className="flex-1 space-y-2">
          {[...navItems, ...moreItems].map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-primary-600 to-accent-purple text-white shadow-lg scale-105'
                    : 'text-neutral-600 hover:bg-white hover:shadow-md'
                }`}
              >
                <Icon size={20} />
                <span className="font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <button
          onClick={() => setShowQuickAdd(true)}
          className="btn-primary w-full flex items-center justify-center gap-2 mb-4"
        >
          <Plus size={20} />
          Quick Add
        </button>

        <button
          onClick={signOut}
          className="flex items-center gap-3 px-4 py-3 text-neutral-600 hover:bg-red-50 hover:text-red-600 rounded-2xl transition-all duration-200"
        >
          <LogOut size={20} />
          <span className="font-medium">Sign Out</span>
        </button>

        <div className="mt-4 pt-4 border-t border-neutral-200 text-center text-xs text-neutral-400">
          <div className="flex items-center justify-center gap-2">
            <span>from</span>
            <MeerqattLogo size={20} />
            <span className="font-semibold text-orange-600">meerqatt</span>
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="lg:hidden fixed top-0 left-0 right-0 bg-white/90 backdrop-blur-xl border-b border-neutral-200/50 px-4 py-4 z-40 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-primary-600 to-accent-purple bg-clip-text text-transparent">Daylio</h1>
            {username && <p className="text-xs text-neutral-500">Hi, {username}!</p>}
          </div>
          <button
            onClick={() => setShowSidebar(!showSidebar)}
            className="p-2 rounded-xl hover:bg-neutral-100"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </header>

      {/* Mobile Sidebar Overlay */}
      {showSidebar && (
        <>
          <div className="lg:hidden fixed inset-0 bg-black/50 z-40" onClick={() => setShowSidebar(false)} />
          <aside className="lg:hidden fixed right-0 top-0 h-full w-64 bg-white z-50 p-6 shadow-2xl transform transition-transform">
            <nav className="space-y-2">
              {moreItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setShowSidebar(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-2xl transition-all ${
                      isActive
                        ? 'bg-gradient-to-r from-primary-600 to-accent-purple text-white'
                        : 'text-neutral-600 hover:bg-neutral-50'
                    }`}
                  >
                    <Icon size={20} />
                    <span className="font-medium">{item.label}</span>
                  </Link>
                );
              })}
            </nav>
            <button
              onClick={signOut}
              className="mt-6 flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-2xl transition-all w-full"
            >
              <LogOut size={20} />
              <span className="font-medium">Sign Out</span>
            </button>
          </aside>
        </>
      )}

      {/* Main Content */}
      <main className="lg:ml-72 pt-20 lg:pt-8 pb-24 lg:pb-8 px-4 sm:px-6 lg:px-8 min-h-screen">
        <div className="max-w-7xl mx-auto w-full">
          <Outlet />
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-xl border-t border-neutral-200/50 px-2 py-2 z-40 shadow-lg">
        <div className="flex items-center justify-around">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex flex-col items-center gap-1 px-3 py-2 rounded-2xl transition-all ${
                  isActive
                    ? 'text-primary-600 bg-primary-50'
                    : 'text-neutral-500'
                }`}
              >
                <Icon size={22} strokeWidth={isActive ? 2.5 : 2} />
                <span className="text-xs font-medium">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Floating Quick Add Button (Mobile) */}
      <button
        onClick={() => setShowQuickAdd(true)}
        className="lg:hidden fixed bottom-20 right-4 w-14 h-14 bg-gradient-to-r from-primary-600 to-accent-purple text-white rounded-full shadow-2xl flex items-center justify-center z-30 transform hover:scale-110 transition-all duration-200"
      >
        <Plus size={24} strokeWidth={3} />
      </button>

      {/* Quick Add Modal */}
      {showQuickAdd && <QuickAddMenu onClose={() => setShowQuickAdd(false)} />}
    </div>
  );
};

export default Layout;
