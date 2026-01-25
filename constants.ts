
import { AppState } from './types';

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
