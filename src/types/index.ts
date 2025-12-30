// Core types for MeloDiary

export interface DiaryEntry {
  id: string;
  date: string; // ISO date string YYYY-MM-DD
  content: string; // Rich text HTML content
  photos: string[]; // Array of photo URIs
  song?: SongSuggestion;
  createdAt: string;
  updatedAt: string;
}

export interface SongSuggestion {
  id: string;
  title: string;
  artist: string;
  albumArtUrl?: string;
  previewUrl?: string;
  reason: string;
  suggestedAt: string;
  genre: string;
  subGenre?: string;
  era?: string;
  isRetry: boolean;
  retryCount: number;
}

export interface SongHistory {
  songId: string;
  title: string;
  artist: string;
  albumArtUrl?: string;
  diaryId: string;
  suggestedAt: string;
}

export interface UserSettings {
  language: 'ja' | 'en' | 'system';
  password?: string; // 4 digit PIN
  defaultGenre: string;
  defaultSubGenre?: string;
  defaultEra?: string;
  defaultMajorMinor?: 'major' | 'minor' | 'any';
  favoriteArtists: string[];
  notificationEnabled: boolean;
  notificationTime?: string; // HH:mm format
}

export interface SubscriptionStatus {
  isSubscribed: boolean;
  plan?: 'monthly' | 'yearly';
  expiresAt?: string;
  isTrialPeriod: boolean;
}

export type Genre = {
  id: string;
  nameJa: string;
  nameEn: string;
  subGenres: SubGenre[];
};

export type SubGenre = {
  id: string;
  nameJa: string;
  nameEn: string;
  parentGenreId: string;
};

export type Era = {
  id: string;
  nameJa: string;
  nameEn: string;
  startYear: number;
  endYear?: number;
};

export type DailySuggestionCount = {
  date: string;
  count: number;
};

export interface AppState {
  diaries: DiaryEntry[];
  songHistory: SongHistory[];
  settings: UserSettings;
  subscription: SubscriptionStatus;
  dailySuggestionCounts: DailySuggestionCount[];
  isAuthenticated: boolean;
}
