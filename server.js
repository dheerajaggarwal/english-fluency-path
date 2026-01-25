
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = 3003;
const DB_FILE = path.join(__dirname, 'db.json');

// Improved CORS configuration
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '50mb' }));

// Serve static files from the 'dist' directory
app.use(express.static(path.join(__dirname, 'dist')));

// Logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// Default Global Content (Templates)
const INITIAL_CONTENT = {
  categories: [
    {
      id: '1',
      name: 'Web Development',
      description: 'Master modern web technologies through curated video tutorials.',
      type: 'video',
      icon: 'code',
      videoIds: ['v1', 'v2'],
    },
    {
      id: '2',
      name: 'Fitness & Health',
      description: 'Daily workout routines and health tips for a balanced life.',
      type: 'video',
      icon: 'gym',
      videoIds: ['v3'],
    },
    {
      id: '3',
      name: 'Daily Reflection',
      description: 'Journal your thoughts and track your personal growth journey.',
      type: 'write',
      icon: 'book',
      videoIds: [],
    },
    {
      id: '4',
      name: 'Voice Diary',
      description: 'Practice speaking and improve your pronunciation daily.',
      type: 'audio',
      icon: 'microphone',
      videoIds: [],
    }
  ],
  videos: [
    {
      id: 'v1',
      youtubeUrl: 'https://www.youtube.com/watch?v=kUMe1FH4CHE',
      youtubeId: 'kUMe1FH4CHE',
      title: 'Learn React in 10 Minutes',
      thumbnailUrl: 'https://img.youtube.com/vi/kUMe1FH4CHE/hqdefault.jpg'
    },
    {
      id: 'v2',
      youtubeUrl: 'https://www.youtube.com/watch?v=SqcY0GlETPk',
      youtubeId: 'SqcY0GlETPk',
      title: 'React Hooks Explained',
      thumbnailUrl: 'https://img.youtube.com/vi/SqcY0GlETPk/hqdefault.jpg'
    },
    {
      id: 'v3',
      youtubeUrl: 'https://www.youtube.com/watch?v=v7AYKMP6rOE',
      youtubeId: 'v7AYKMP6rOE',
      title: '15 Min Full Body Workout',
      thumbnailUrl: 'https://img.youtube.com/vi/v7AYKMP6rOE/hqdefault.jpg'
    }
  ]
};

// Default User Data
const createInitialUserData = (role = 'user') => ({
  role,
  activeCategoryIds: ['1', '2', '3', '4'], // Default active
  dailyCompletions: [],
  categoryProgress: {},
  audioEntries: [],
  writeEntries: []
});

// Helper to read DB with MIGRATION logic
const readDB = () => {
  if (!fs.existsSync(DB_FILE)) {
    return { content: INITIAL_CONTENT, users: {}, credentials: {} };
  }
  try {
    const rawData = fs.readFileSync(DB_FILE, 'utf8');
    const data = JSON.parse(rawData);

    // MIGRATION 1: Legacy (Single User) -> Multi User
    // Handled in previous step, but let's be safe.
    
    // MIGRATION 2: Multi User (Full State) -> Global Content + User Progress
    if (!data.content) {
      console.log("⚠️ Detected old multi-user format. Migrating to Global Content model...");
      
      const newDB = {
        content: INITIAL_CONTENT, // Reset content to default for consistency, or extract from admin
        users: {},
        credentials: data.credentials || {}
      };

      // Try to extract content from 'admin' or 'legacy_user' if available to preserve custom categories
      // For simplicity in this prototype, we'll use INITIAL_CONTENT + preserve user progress
      // In a real app, we'd merge all unique categories/videos from all users into global content.

      Object.keys(data.users || {}).forEach(userId => {
        const oldState = data.users[userId];
        const role = (data.credentials['admin'] && data.credentials['admin'].userId === userId) ? 'admin' : 'user';
        
        const newUserData = {
          role,
          activeCategoryIds: oldState.categories.map(c => c.id),
          categoryProgress: {},
          audioEntries: oldState.audioEntries || [],
          writeEntries: oldState.writeEntries || []
        };

        oldState.categories.forEach(cat => {
          newUserData.categoryProgress[cat.id] = {
            streakCount: cat.streakCount,
            lastWatchedDate: cat.lastWatchedDate,
            completedVideoIds: cat.completedVideoIds || [],
            audioIds: cat.audioIds || [],
            writeIds: cat.writeIds || []
          };
        });

        newDB.users[userId] = newUserData;
      });

      // Ensure at least one admin exists
      if (Object.keys(newDB.credentials).length === 0) {
         // Create default admin if completely empty
         const adminId = "admin_id";
         newDB.credentials['admin'] = { password: 'admin', userId: adminId };
         newDB.users[adminId] = createInitialUserData('admin');
      }

      writeDB(newDB);
      console.log("✅ Migration to Global Content model complete.");
      return newDB;
    }

    // PATCH: Backfill descriptions if missing (for existing deployments)
    let contentUpdated = false;
    data.content.categories = data.content.categories.map(cat => {
      const initialCat = INITIAL_CONTENT.categories.find(c => c.id === cat.id);
      if (initialCat && initialCat.description && !cat.description) {
        contentUpdated = true;
        return { ...cat, description: initialCat.description };
      }
      return cat;
    });

    if (contentUpdated) {
      console.log("✅ Backfilled missing category descriptions.");
      writeDB(data);
    }

    return data;
  } catch (error) {
    console.error("Read DB Error:", error);
    return { content: INITIAL_CONTENT, users: {}, credentials: {} };
  }
};

const writeDB = (data) => {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
};

// --- AUTH ROUTES ---

app.post('/api/signup', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: "Username and password required" });

  const db = readDB();
  if (db.credentials[username]) {
    return res.status(400).json({ error: "User already exists" });
  }

  const userId = Math.random().toString(36).substr(2, 9);
  db.credentials[username] = { password, userId }; 
  // New users default to 'user' role
  db.users[userId] = createInitialUserData('user'); 
  
  writeDB(db);
  console.log(`✅ New user signed up: ${username} (${userId})`);
  res.json({ success: true, userId, username, role: 'user' });
});

app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  const db = readDB();
  const creds = db.credentials[username];

  if (creds && creds.password === password) {
    const user = db.users[creds.userId];
    console.log(`✅ User logged in: ${username} (${user.role})`);
    res.json({ success: true, userId: creds.userId, username, role: user.role });
  } else {
    res.status(401).json({ error: "Invalid credentials" });
  }
});

// --- DATA ROUTES ---

// Get Global Content (Categories & Videos)
app.get('/api/content', (req, res) => {
  const db = readDB();
  res.json(db.content);
});

// Update Global Content (Admin Only)
app.post('/api/content', (req, res) => {
  const { userId, content } = req.body; // In real app, check token/session
  const db = readDB();
  
  if (!db.users[userId] || db.users[userId].role !== 'admin') {
    return res.status(403).json({ error: "Unauthorized: Admin access required" });
  }

  db.content = content;
  writeDB(db);
  console.log(`✅ Global content updated by admin: ${userId}`);
  res.json({ success: true });
});

// Get User Data (Progress & Preferences)
app.get('/api/user/:userId', (req, res) => {
  const { userId } = req.params;
  const db = readDB();
  
  if (!db.users[userId]) {
    return res.status(404).json({ error: "User not found" });
  }
  
  res.json(db.users[userId]);
});

// Update User Data
app.post('/api/user/:userId', (req, res) => {
  const { userId } = req.params;
  const newUserData = req.body;
  const db = readDB();

  if (!db.users[userId]) {
    return res.status(404).json({ error: "User not found" });
  }

  // Merging strategy or full replace? Full replace of userData object is safer for consistency here
  db.users[userId] = newUserData;
  writeDB(db);
  res.json({ success: true });
});

// For any other request, serve the index.html from the dist folder
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

// Start HTTP server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 English Fluency Tracker Backend running at http://127.0.0.1:${PORT}`);
  console.log(`📂 Database file: ${DB_FILE}`);
  console.log(`📡 CORS enabled`);
});
