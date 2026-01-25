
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

const INITIAL_DATA = {
  categories: [
    {
      id: '1',
      name: 'Web Development',
      type: 'video',
      videoIds: ['v1', 'v2'],
      audioIds: [],
      writeIds: [],
      completedVideoIds: [],
      lastWatchedDate: null,
      streakCount: 0
    },
    {
      id: '2',
      name: 'Fitness & Health',
      type: 'video',
      videoIds: ['v3'],
      audioIds: [],
      writeIds: [],
      completedVideoIds: [],
      lastWatchedDate: null,
      streakCount: 0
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
  ],
  audioEntries: [],
  writeEntries: []
};

app.get('/api/state', (req, res) => {
  try {
    if (!fs.existsSync(DB_FILE)) {
      return res.json(INITIAL_DATA);
    }
    const data = fs.readFileSync(DB_FILE, 'utf8');
    res.json(JSON.parse(data));
  } catch (error) {
    console.error("Read error:", error);
    res.status(500).json({ error: "Failed to read database" });
  }
});

app.post('/api/state', (req, res) => {
  try {
    const newState = req.body;
    fs.writeFileSync(DB_FILE, JSON.stringify(newState, null, 2), 'utf8');
    console.log("✅ State saved successfully");
    res.json({ success: true });
  } catch (error) {
    console.error("Save error:", error);
    res.status(500).json({ error: "Failed to save data" });
  }
});

// For any other request, serve the index.html from the dist folder
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

// Start HTTP server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 TubeGoal Backend running at http://127.0.0.1:${PORT}`);
  console.log(`📂 Database file: ${DB_FILE}`);
  console.log(`📡 CORS enabled`);
});
