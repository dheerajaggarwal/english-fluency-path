
export type CategoryType = 'listening' | 'speaking' | 'write';
export type UserRole = 'admin' | 'user';

export interface Video {
  id: string;
  youtubeUrl: string;
  youtubeId: string;
  title: string;
  thumbnailUrl: string;
  subcategory?: string;
  customAttributes?: Record<string, string>;
}

export type CEFRLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export interface AudioEntry {
  id: string;
  title: string;
  timestamp: string;
  url: string; 
  feedback?: string;
  imageUrl?: string;
  proficiencyLevel?: CEFRLevel;
}

export interface WriteEntry {
  id: string;
  title: string;
  content: string;
  timestamp: string;
  feedback?: string;
  imageUrl?: string;
  proficiencyLevel?: CEFRLevel;
}

// Global Content (Managed by Admin)
export interface Category {
  id: string;
  name: string;
  description?: string;
  type: CategoryType;
  icon?: string; // Key for the icon
  videoIds: string[]; // For 'video' type, references global videos
}

export interface ContentState {
  categories: Category[];
  videos: Video[];
}

// User Specific Progress
export interface CategoryProgress {
  streakCount: number;
  lastWatchedDate: string | null;
  completedVideoIds: string[];
  audioIds: string[]; // References user's audioEntries
  writeIds: string[]; // References user's writeEntries
}

export interface UserData {
  role: UserRole;
  activeCategoryIds: string[]; // User's selected goals
  dailyCompletions: string[]; // Dates (ISO YYYY-MM-DD) where all active goals were met
  categoryProgress: Record<string, CategoryProgress>; // Keyed by categoryId
  audioEntries: AudioEntry[];
  writeEntries: WriteEntry[];
}

export type View = 'home' | 'category' | 'admin' | 'player';

// Legacy AppState for compatibility during migration (optional, or remove)
export interface AppState {
  content: ContentState;
  userData: UserData;
}

export interface MotivationMessage {
  text: string;
  emoji: string;
}
