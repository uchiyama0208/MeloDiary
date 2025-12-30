import { MMKV } from 'react-native-mmkv';
import {
  DiaryEntry,
  SongHistory,
  UserSettings,
  SubscriptionStatus,
  DailySuggestionCount,
} from '../types';

const storage = new MMKV({ id: 'melodiary-storage' });

// Keys
const KEYS = {
  DIARIES: 'diaries',
  SONG_HISTORY: 'songHistory',
  SETTINGS: 'settings',
  SUBSCRIPTION: 'subscription',
  DAILY_SUGGESTION_COUNTS: 'dailySuggestionCounts',
  IS_AUTHENTICATED: 'isAuthenticated',
  DIARY_COUNT: 'diaryCount',
  HAS_SHOWN_REVIEW_PROMPT: 'hasShownReviewPrompt',
} as const;

// Default values
const DEFAULT_SETTINGS: UserSettings = {
  language: 'system',
  password: undefined,
  defaultGenre: 'pop',
  defaultSubGenre: undefined,
  defaultEra: 'any',
  defaultMajorMinor: 'any',
  favoriteArtists: [],
  notificationEnabled: false,
  notificationTime: undefined,
};

const DEFAULT_SUBSCRIPTION: SubscriptionStatus = {
  isSubscribed: false,
  plan: undefined,
  expiresAt: undefined,
  isTrialPeriod: false,
};

// Helper functions
const getJSON = <T>(key: string, defaultValue: T): T => {
  try {
    const value = storage.getString(key);
    return value ? JSON.parse(value) : defaultValue;
  } catch {
    return defaultValue;
  }
};

const setJSON = <T>(key: string, value: T): void => {
  try {
    storage.set(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Failed to save ${key}:`, error);
  }
};

// Diary functions
export const getDiaries = (): DiaryEntry[] => {
  return getJSON<DiaryEntry[]>(KEYS.DIARIES, []);
};

export const saveDiaries = (diaries: DiaryEntry[]): void => {
  setJSON(KEYS.DIARIES, diaries);
};

export const getDiaryByDate = (date: string): DiaryEntry | undefined => {
  const diaries = getDiaries();
  return diaries.find((d) => d.date === date);
};

export const saveDiary = (diary: DiaryEntry): void => {
  const diaries = getDiaries();
  const existingIndex = diaries.findIndex((d) => d.id === diary.id);

  if (existingIndex >= 0) {
    diaries[existingIndex] = diary;
  } else {
    diaries.push(diary);
    incrementDiaryCount();
  }

  saveDiaries(diaries);
};

export const deleteDiary = (diaryId: string): void => {
  const diaries = getDiaries();
  const filtered = diaries.filter((d) => d.id !== diaryId);
  saveDiaries(filtered);
};

// Song history functions
export const getSongHistory = (): SongHistory[] => {
  return getJSON<SongHistory[]>(KEYS.SONG_HISTORY, []);
};

export const saveSongHistory = (history: SongHistory[]): void => {
  setJSON(KEYS.SONG_HISTORY, history);
};

export const addSongToHistory = (song: SongHistory): void => {
  const history = getSongHistory();
  history.push(song);
  saveSongHistory(history);
};

export const removeSongFromHistory = (songId: string): void => {
  const history = getSongHistory();
  const filtered = history.filter((s) => s.songId !== songId);
  saveSongHistory(filtered);
};

export const isSongInHistory = (title: string, artist: string): boolean => {
  const history = getSongHistory();
  return history.some(
    (s) =>
      s.title.toLowerCase() === title.toLowerCase() &&
      s.artist.toLowerCase() === artist.toLowerCase()
  );
};

// Settings functions
export const getSettings = (): UserSettings => {
  return getJSON<UserSettings>(KEYS.SETTINGS, DEFAULT_SETTINGS);
};

export const saveSettings = (settings: UserSettings): void => {
  setJSON(KEYS.SETTINGS, settings);
};

export const updateSettings = (partial: Partial<UserSettings>): void => {
  const current = getSettings();
  saveSettings({ ...current, ...partial });
};

// Subscription functions
export const getSubscription = (): SubscriptionStatus => {
  return getJSON<SubscriptionStatus>(KEYS.SUBSCRIPTION, DEFAULT_SUBSCRIPTION);
};

export const saveSubscription = (subscription: SubscriptionStatus): void => {
  setJSON(KEYS.SUBSCRIPTION, subscription);
};

export const isPremium = (): boolean => {
  const sub = getSubscription();
  if (!sub.isSubscribed) return false;
  if (sub.expiresAt && new Date(sub.expiresAt) < new Date()) return false;
  return true;
};

// Daily suggestion count functions
export const getDailySuggestionCounts = (): DailySuggestionCount[] => {
  return getJSON<DailySuggestionCount[]>(KEYS.DAILY_SUGGESTION_COUNTS, []);
};

export const getTodaySuggestionCount = (): number => {
  const today = new Date().toISOString().split('T')[0];
  const counts = getDailySuggestionCounts();
  const todayCount = counts.find((c) => c.date === today);
  return todayCount?.count || 0;
};

export const incrementTodaySuggestionCount = (): void => {
  const today = new Date().toISOString().split('T')[0];
  const counts = getDailySuggestionCounts();
  const todayIndex = counts.findIndex((c) => c.date === today);

  if (todayIndex >= 0) {
    counts[todayIndex].count += 1;
  } else {
    counts.push({ date: today, count: 1 });
  }

  // Keep only last 30 days
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const filtered = counts.filter(
    (c) => new Date(c.date) >= thirtyDaysAgo
  );

  setJSON(KEYS.DAILY_SUGGESTION_COUNTS, filtered);
};

export const canSuggestToday = (): boolean => {
  if (isPremium()) return true;
  const count = getTodaySuggestionCount();
  return count < 1;
};

export const getRemainingRetries = (diaryId: string): number => {
  const diary = getDiaries().find((d) => d.id === diaryId);
  if (!diary?.song) return isPremium() ? 2 : 0;
  return Math.max(0, 2 - diary.song.retryCount);
};

// Authentication
export const isAuthenticated = (): boolean => {
  return storage.getBoolean(KEYS.IS_AUTHENTICATED) ?? true;
};

export const setAuthenticated = (value: boolean): void => {
  storage.set(KEYS.IS_AUTHENTICATED, value);
};

// Diary count for review prompt
export const getDiaryCount = (): number => {
  return storage.getNumber(KEYS.DIARY_COUNT) ?? 0;
};

export const incrementDiaryCount = (): void => {
  const count = getDiaryCount();
  storage.set(KEYS.DIARY_COUNT, count + 1);
};

export const hasShownReviewPrompt = (): boolean => {
  return storage.getBoolean(KEYS.HAS_SHOWN_REVIEW_PROMPT) ?? false;
};

export const setHasShownReviewPrompt = (value: boolean): void => {
  storage.set(KEYS.HAS_SHOWN_REVIEW_PROMPT, value);
};

export const shouldShowReviewPrompt = (): boolean => {
  if (hasShownReviewPrompt()) return false;
  return getDiaryCount() >= 7;
};

// Export/Import
export const exportData = (): string => {
  const data = {
    diaries: getDiaries(),
    songHistory: getSongHistory(),
    settings: getSettings(),
    exportedAt: new Date().toISOString(),
    version: 1,
  };
  return JSON.stringify(data, null, 2);
};

export const importData = (jsonString: string): boolean => {
  try {
    const data = JSON.parse(jsonString);
    if (data.diaries) saveDiaries(data.diaries);
    if (data.songHistory) saveSongHistory(data.songHistory);
    if (data.settings) saveSettings(data.settings);
    return true;
  } catch (error) {
    console.error('Import failed:', error);
    return false;
  }
};

// Clear all data (for testing)
export const clearAllData = (): void => {
  storage.clearAll();
};
