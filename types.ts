
export type CategoryType = 'video' | 'audio' | 'write';

export interface Video {
  id: string;
  youtubeUrl: string;
  youtubeId: string;
  title: string;
  thumbnailUrl: string;
}

export interface AudioEntry {
  id: string;
  timestamp: string;
  url: string; // Base64 or Blob URL
  feedback?: string;
}

export interface WriteEntry {
  id: string;
  title: string;
  content: string;
  timestamp: string;
  feedback?: string;
}

export interface Category {
  id: string;
  name: string;
  type: CategoryType;
  videoIds: string[]; // Only for 'video' type
  audioIds: string[]; // Only for 'audio' type
  writeIds: string[]; // Only for 'write' type
  completedVideoIds: string[]; // Track individual watched videos
  lastWatchedDate: string | null; // ISO string for the last date an action was completed
  streakCount: number;
}

export type View = 'home' | 'category' | 'admin' | 'player';

export interface AppState {
  categories: Category[];
  videos: Video[];
  audioEntries: AudioEntry[];
  writeEntries: WriteEntry[];
}

export interface MotivationMessage {
  text: string;
  emoji: string;
}
