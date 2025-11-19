# Daylio - Productivity Web App

A modern, ultra-minimal productivity web application built with React, TypeScript, and Supabase. Zero mood tracking, zero wellness features—pure productivity focus.

## Features

### Core Modules
- **Tasks**: Professional task management with priorities, tags, due dates, subtasks, and recurring tasks
- **Weekly Planner**: Drag-and-drop weekly scheduling system with Google Calendar integration
- **Habits**: Simple habit tracker with streak system and daily check-ins
- **Focus Timer**: Customizable Pomodoro timer with session history and task linking
- **Notes**: Minimal text notes with tags and search functionality
- **Projects**: Project management with milestones and automatic progress tracking
- **Dashboard**: Clean analytics panel with productivity metrics

### Technical Features
- **Offline-First**: Local-first architecture with IndexedDB
- **Background Sync**: Automatic sync with Supabase when online
- **Authentication**: Email/password auth via Supabase
- **Modern UI**: Ultra-clean design with TailwindCSS and RadixUI
- **Daily Quotes**: Productivity quotes from ZenQuotes API (cached for 24h)

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **State Management**: Zustand
- **Local Storage**: IndexedDB (via Dexie)
- **Authentication**: Local password hashing (PBKDF2 with 100,000 iterations)
- **UI Components**: RadixUI + TailwindCSS
- **Icons**: Lucide React
- **Date Handling**: date-fns

### Data Storage Architecture

- **Primary Storage**: IndexedDB (via Dexie) - All data stored locally
- **Authentication**: localStorage with PBKDF2 password hashing (100,000 iterations)
- **100% Offline**: No external services, works completely offline
- **Privacy**: All data stays on your device, nothing is sent anywhere

## Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn

### Installation

1. **Clone and install dependencies:**

```bash
cd daylio_web
npm install
```

2. **Run the development server:**

```bash
npm run dev
```

The app will be available at `http://localhost:3000`

**Note**: No environment variables or external services required! All data is stored locally in your browser's IndexedDB.

## Building for Production

```bash
npm run build
npm run preview
```

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Layout.tsx
│   └── QuickAddMenu.tsx
├── config/             # Configuration files
│   └── database.ts     # Dexie/IndexedDB setup
├── pages/              # Page components
│   ├── AuthPage.tsx
│   ├── HomePage.tsx
│   ├── TasksPage.tsx
│   ├── WeeklyPlannerPage.tsx
│   ├── HabitsPage.tsx
│   ├── NotesPage.tsx
│   ├── ProjectsPage.tsx
│   ├── FocusTimerPage.tsx
│   └── DashboardPage.tsx
├── services/           # Business logic services
├── services/           # Business logic services
│   ├── localAuthService.ts  # Local authentication
│   ├── syncService.ts       # Placeholder for future sync
│   └── quoteService.ts      # Daily quotes
├── store/              # Zustand state management
│   ├── taskStore.ts
│   ├── habitStore.ts
│   ├── noteStore.ts
│   ├── projectStore.ts
│   └── timerStore.ts
├── types/              # TypeScript type definitions
│   └── index.ts
├── App.tsx             # Main app component
├── main.tsx            # App entry point
└── index.css           # Global styles
```

## Local-First Architecture

Daylio uses a **100% local-first** approach:

1. **All data stored in IndexedDB** - Tasks, habits, notes, projects, focus sessions
2. **Instant responses** - No network latency
3. **Works completely offline** - Full functionality without internet
4. **Privacy-first** - Your data stays on your device
5. **Supabase only for auth** - Just username/password login, nothing else
6. **Optional calendar sync** - Read-only Google Calendar events if configured

### Data Storage Breakdown

- ✅ **IndexedDB (Local)**: Tasks, Habits, Notes, Projects, Focus Sessions, Settings
- ✅ **localStorage**: Username and hashed password for authentication
- ✅ **100% Local**: Everything stays on your device, complete privacy

## Design Philosophy

- **Ultra-minimal**: Clean, modern, professional UI
- **Productivity-only**: No mood tracking, emotions, or wellness features
## Local-First Architecture

Daylio uses a **100% local-first** approach:

1. **All data stored in IndexedDB** - Tasks, habits, notes, projects, focus sessions
2. **Instant responses** - No network latency
3. **Works completely offline** - Full functionality without internet
4. **Privacy-first** - Your data stays on your device
5. **Local authentication** - Secure PBKDF2 password hashing with 100,000 iterations
6. **No external services** - No sign-up, no cloud, no tracking

### Data Storage Breakdown

- ✅ **IndexedDB (Local)**: Tasks, Habits, Notes, Projects, Focus Sessions, Settings
- ✅ **localStorage**: Username and securely hashed password (PBKDF2)
- ✅ **100% Local**: Everything stays on your device, complete privacy
- ✅ **No Cloud**: No external services, APIs, or data transmission