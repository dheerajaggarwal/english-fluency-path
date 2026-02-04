const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { GoogleGenAI } = require("@google/genai");
const { db: firestore } = require('../services/firebase');

const app = express();
const DB_FILE = path.join(__dirname, '..', 'db.json');

// Initialize Gemini (Server-Side)
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- HELPER FUNCTIONS ---
const hashPassword = (password) => {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
};

const verifyPassword = (password, storedPassword) => {
  // Legacy plain text check
  if (!storedPassword.includes(':')) {
    return password === storedPassword;
  }
  const [salt, key] = storedPassword.split(':');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return key === hash;
};

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.static(path.join(__dirname, '..', 'dist')));

app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// --- CONSTANTS ---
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

const createInitialUserData = (role = 'user') => ({
  role,
  activeCategoryIds: ['1', '2', '3', '4'], 
  dailyCompletions: [],
  categoryProgress: {},
  audioEntries: [],
  writeEntries: []
});

// --- DB ABSTRACTION ---

const getContent = async () => {
  if (firestore) {
    const doc = await firestore.collection('global').doc('content').get();
    if (doc.exists) return doc.data();
    // Initialize if empty
    await firestore.collection('global').doc('content').set(INITIAL_CONTENT);
    return INITIAL_CONTENT;
  }
  // Local File Fallback
  const db = readLocalDB();
  return db.content;
};

const saveContent = async (content) => {
  if (firestore) {
    await firestore.collection('global').doc('content').set(content);
    return;
  }
  const db = readLocalDB();
  db.content = content;
  writeLocalDB(db);
};

const getUser = async (userId) => {
  if (firestore) {
    const doc = await firestore.collection('users').doc(userId).get();
    return doc.exists ? doc.data() : null;
  }
  const db = readLocalDB();
  return db.users[userId] || null;
};

const saveUser = async (userId, userData) => {
  if (firestore) {
    await firestore.collection('users').doc(userId).set(userData);
    return;
  }
  const db = readLocalDB();
  db.users[userId] = userData;
  writeLocalDB(db);
};

const getCredentials = async (username) => {
  if (firestore) {
    const doc = await firestore.collection('credentials').doc(username).get();
    return doc.exists ? doc.data() : null;
  }
  const db = readLocalDB();
  return db.credentials[username] || null;
};

const saveCredentials = async (username, password, userId) => {
  if (firestore) {
    await firestore.collection('credentials').doc(username).set({ password, userId });
    return;
  }
  const db = readLocalDB();
  db.credentials[username] = { password, userId };
  writeLocalDB(db);
};

// Local File Helpers (Sync)
const readLocalDB = () => {
  if (!fs.existsSync(DB_FILE)) return { content: INITIAL_CONTENT, users: {}, credentials: {} };
  try {
    const data = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    // Ensure content exists (migration)
    if (!data.content) { 
      // Simplified migration for runtime safety
      return { content: INITIAL_CONTENT, users: {}, credentials: {} };
    }
    return data;
  } catch (e) { return { content: INITIAL_CONTENT, users: {}, credentials: {} }; }
};

const writeLocalDB = (data) => {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
};

// --- ROUTES ---

app.post('/api/signup', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: "Required fields missing" });

  if (password.length < 8) return res.status(400).json({ error: "Password must be at least 8 characters long." });
  if (!/\d/.test(password)) return res.status(400).json({ error: "Password must contain at least one number." });

  try {
    const existing = await getCredentials(username);
    if (existing) return res.status(400).json({ error: "User already exists" });

    const userId = Math.random().toString(36).substr(2, 9);
    const hashedPassword = hashPassword(password);
    await saveCredentials(username, hashedPassword, userId);
    await saveUser(userId, createInitialUserData('user'));

    res.json({ success: true, userId, username, role: 'user' });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Signup failed" });
  }
});

app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;
  try {
    const creds = await getCredentials(username);
    if (creds && verifyPassword(password, creds.password)) {
      
      // Auto-migrate legacy passwords to hash on successful login
      if (!creds.password.includes(':')) {
        const newHash = hashPassword(password);
        await saveCredentials(username, newHash, creds.userId);
        console.log(`Migrated password for user: ${username}`);
      }

      const user = await getUser(creds.userId);
      res.json({ success: true, userId: creds.userId, username, role: user.role });
    } else {
      res.status(401).json({ error: "Invalid credentials" });
    }
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Login failed" });
  }
});

app.get('/api/content', async (req, res) => {
  try {
    const content = await getContent();
    res.json(content);
  } catch (e) {
    res.status(500).json({ error: "Failed to fetch content" });
  }
});

app.post('/api/gemini/generate', async (req, res) => {
  const { contents, config, model } = req.body;
  try {
    const response = await ai.models.generateContent({
      model: model || 'gemini-flash-latest',
      contents,
      config
    });
    res.json({ text: response.text });
  } catch (e) {
    console.error("Gemini Error:", e);
    res.status(500).json({ error: "Gemini generation failed" });
  }
});

app.post('/api/content', async (req, res) => {
  const { userId, content } = req.body;
  try {
    const user = await getUser(userId);
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ error: "Unauthorized" });
    }
    await saveContent(content);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: "Failed to save content" });
  }
});

app.get('/api/user/:userId', async (req, res) => {
  try {
    const user = await getUser(req.params.userId);
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(user);
  } catch (e) {
    res.status(500).json({ error: "Failed to fetch user" });
  }
});

app.post('/api/user/:userId', async (req, res) => {
  const { requesterId, data } = req.body;
  const targetUserId = req.params.userId;

  if (!requesterId || !data) {
    return res.status(400).json({ error: "Missing requesterId or data" });
  }

  try {
    const requester = await getUser(requesterId);
    if (!requester) {
      return res.status(403).json({ error: "Requester not found" });
    }

    // Allow if self-update OR admin
    if (requesterId !== targetUserId && requester.role !== 'admin') {
      return res.status(403).json({ error: "Unauthorized" });
    }

    // Prevent non-admins from escalating privileges
    if (requester.role !== 'admin' && data.role && data.role === 'admin' && requester.role !== 'admin') {
       return res.status(403).json({ error: "Cannot escalate privileges" });
    }

    await saveUser(targetUserId, data);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: "Failed to save user" });
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'dist', 'index.html'));
});

module.exports = app;