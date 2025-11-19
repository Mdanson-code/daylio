# Daylio Architecture

## Data Storage Strategy

Daylio uses a **100% local-first** architecture for maximum privacy and offline capability.

### Storage Breakdown

```
┌─────────────────────────────────────────┐
│           User's Browser                │
├─────────────────────────────────────────┤
│                                         │
│  ┌───────────────────────────────┐     │
│  │      IndexedDB (Dexie)        │     │
│  ├───────────────────────────────┤     │
│  │  • Tasks                      │     │
│  │  • Habits & Completions       │     │
│  │  • Notes                      │     │
│  │  • Projects                   │     │
│  │  • Focus Sessions             │     │
│  │  • Daily Quotes (cache)       │     │
│  │  • Calendar Events (cache)    │     │
│  │  • User Settings              │     │
│  └───────────────────────────────┘     │
│                                         │
└─────────────────────────────────────────┘
                  │
                  │ Authentication only
                  ▼
         ┌─────────────────┐
         │    Supabase     │
         │   (Auth Only)   │
         │                 │
         │  Username ←→ ID │
         │  Password hash  │
         └─────────────────┘
```

### Component Responsibilities

**IndexedDB (Primary Storage)**
- ✅ All tasks, habits, notes, projects
- ✅ Focus session history
- ✅ User preferences/settings
- ✅ Cached quotes and calendar events
- ✅ Instant read/write operations
- ✅ Works completely offline
- ✅ Data never leaves device

**Supabase (Authentication Only)**
- ✅ Username to UUID mapping
- ✅ Password authentication
- ✅ Session management
- ❌ NO productivity data stored
- ❌ NO sync functionality
- ❌ NO database tables needed

**Google Calendar API (Optional)**
- ✅ Read-only calendar events
- ✅ Cached locally after fetch
- ✅ Used for weekly planner view
- ❌ Optional - app works without it

### User Data Flow

**First Time User**
```
1. Visit app → Create account
2. Username + Password → Supabase Auth
3. Receive user ID → Store in localStorage
4. Create empty IndexedDB tables
5. Ready to use!
```

**Returning User**
```
1. Visit app → Sign in
2. Username + Password → Supabase Auth
3. Retrieve user ID
4. Load all data from IndexedDB
5. Continue working!
```

**Adding a Task (Example)**
```
1. User creates task
2. Generate UUID
3. Save to IndexedDB immediately
4. UI updates instantly
5. Done! (no network calls)
```

### Privacy Features

- 🔒 **Local-first**: All data on your device
- 🔒 **No cloud storage**: Tasks, habits, notes never uploaded
- 🔒 **Minimal auth**: Only username/password stored externally
- 🔒 **Offline capable**: Full functionality without internet
- 🔒 **No tracking**: No analytics, no telemetry
- 🔒 **GDPR friendly**: You control your data

### Advantages

1. **Speed**: No network latency, instant operations
2. **Privacy**: Your data never leaves your device
3. **Offline**: Works on planes, trains, anywhere
4. **Simple**: No complex sync logic or conflicts
5. **Reliable**: No server downtime issues
6. **Free**: No cloud storage costs

### Trade-offs

- ❌ No multi-device sync (data per browser)
- ❌ Data lost if browser storage cleared
- ❌ No automatic backups

### Future Enhancements (Optional)

Could add later without breaking current architecture:
- Export/import feature for manual backup
- Optional cloud backup to personal storage
- Manual sync between devices
- Browser extension for cross-browser data

---

**Philosophy**: Your productivity data is yours alone. It lives on your device, under your control.
