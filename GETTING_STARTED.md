# Getting Started with Daylio

## Quick Start Guide

### 1. Install Dependencies

```bash
npm install
```

This will install all necessary packages including:
- React 18 & React DOM
- TypeScript
- Vite (build tool)
- Zustand (state management)
- Dexie (IndexedDB wrapper)
- Supabase client
- TailwindCSS & RadixUI components
- Lucide icons
- date-fns for date handling

### 2. Set Up Environment Variables (Required for Auth)

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Then fill in your Supabase credentials in `.env`:

```env
# Required: For username/password authentication only
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

#### Getting Supabase Credentials (Authentication Only):

1. Go to [supabase.com](https://supabase.com) and create a free account
2. Create a new project (choose any region)
3. Go to Project Settings → API
4. Copy the Project URL → `VITE_SUPABASE_URL`
5. Copy the `anon` public key → `VITE_SUPABASE_ANON_KEY`

#### Enable Authentication:

1. In Supabase dashboard, go to Authentication → Providers
2. Make sure "Email" provider is enabled
3. That's it! No database setup needed - all data is stored locally

**Important**: Supabase is ONLY used for authentication (username/password). All your productivity data (tasks, habits, notes, etc.) is stored locally in your browser's IndexedDB and never leaves your device.

### 3. Run the Development Server

```bash
npm run dev
```

The app will start at `http://localhost:3000`

### 4. Create Your First Account

1. Open `http://localhost:3000` in your browser
2. Click "First time? Create Account"
3. Choose a username (e.g., "john", "sarah", etc.)
4. Enter a password (minimum 6 characters)
5. You'll be automatically logged in!
### 5. Start Being Productive!

You're all set! You can now:
- ✅ Add tasks with priorities and due dates
- ✅ Create habits and build streaks
- ✅ Take quick notes
- ✅ Start focus timer sessions
- ✅ Track your productivity in the dashboard

### Data Storage & Privacy

**Where is my data stored?**
- ✅ All productivity data is stored **locally** in your browser's IndexedDB
- ✅ Data never leaves your device
- ✅ Works completely offline
- ✅ Supabase only stores your username/password for login

**Can I use this without internet?**
- ✅ Yes! After initial setup, works 100% offline
- ✅ Only need internet for first-time login/signup
- ✅ Take quick notes
- ✅ Start focus timer sessions
- ✅ Track your productivity in the dashboard

## Troubleshooting

### Dependencies not installing?

Try:
```bash
npm install --legacy-peer-deps
```

### Supabase connection issues?

1. Verify your `.env` file has correct credentials
2. Make sure you've created the Supabase project
3. Check that you ran the SQL schema in Supabase SQL Editor
4. Restart the dev server after changing `.env`

### TypeScript errors?

These are normal during development. The app will still run. To check:
```bash
npm run build
```

### Port 3000 already in use?

Change the port in `vite.config.ts`:
```ts
server: {
  port: 3001, // or any available port
}
```

## Project Structure Overview

```
src/
├── components/       # Reusable UI components
├── config/          # Database & Supabase config
├── pages/           # Page components (routes)
├── services/        # Business logic & API calls
├── store/           # Zustand state stores
├── types/           # TypeScript types
├── utils/           # Helper functions
├── App.tsx          # Main app with routing
├── main.tsx         # App entry point
└── index.css        # Global styles
```

## Next Steps

### Optional: Google Calendar Integration

To enable Google Calendar integration in the weekly planner:

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project
3. Enable Google Calendar API
4. Create credentials (API Key + OAuth 2.0 Client ID)
5. Add credentials to `.env`

### Building for Production

```bash
npm run build
```

Built files will be in the `dist/` folder. Deploy to:
- Vercel
- Netlify
- Cloudflare Pages
- Any static hosting service

### Customizing the Design

All colors and styles are defined in:
- `tailwind.config.js` - Color palette and theme
- `src/index.css` - Global styles and utility classes

## Features to Explore

### Quick Add Menu
Press the "Quick Add" button in the sidebar to quickly:
- Add a task
- Create a habit
- Take a note

### Offline Mode
The app works 100% offline! All your productivity data is stored locally in IndexedDB. Only authentication requires internet on first login.

### Focus Timer
Use the Pomodoro technique with customizable work and break durations.

### Dashboard Analytics
View your productivity metrics:
- Tasks completed today/this week
- Average habit streaks
- Focus time summary
- Overdue tasks alert

## Need Help?

Check the main `README.md` for:
- Full feature documentation
- Architecture details
- Database schema reference
- Deployment guide

---

**from meerqatt**

Happy productivity! 🚀
