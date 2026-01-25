
import { AppState } from './types';

export const ICONS: Record<string, string> = {
  'video': 'M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z',
  'headphones': 'M18 10V8A6 6 0 006 8v2a2 2 0 00-2 2v4a2 2 0 002 2h2a2 2 0 002-2v-4a2 2 0 00-2-2V8a4 4 0 018 0v2a2 2 0 00-2 2v4a2 2 0 002 2h2a2 2 0 002-2v-4a2 2 0 00-2-2z',
  'microphone': 'M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z',
  'book': 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253',
  'code': 'M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4',
  'gym': 'M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z',
  'chart': 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z',
  'chat': 'M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z',
  'shadowing': 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z',
  'lightbulb': 'M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z',
  'star': 'M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z',
  'globe': 'M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
};

export const getLocalDateString = (date: Date = new Date()): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const INITIAL_STATE: AppState = {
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
    },
    {
      id: '3',
      name: 'Daily Reflection',
      type: 'write',
      videoIds: [],
      audioIds: [],
      writeIds: [],
      completedVideoIds: [],
      lastWatchedDate: null,
      streakCount: 0
    },
    {
      id: '4',
      name: 'Voice Diary',
      type: 'audio',
      videoIds: [],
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
