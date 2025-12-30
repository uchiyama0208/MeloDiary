import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from 'react';
import {
  DiaryEntry,
  SongHistory,
  UserSettings,
  SubscriptionStatus,
} from '../types';
import * as Storage from './storage';

interface AppContextType {
  // State
  diaries: DiaryEntry[];
  songHistory: SongHistory[];
  settings: UserSettings;
  subscription: SubscriptionStatus;
  isAuthenticated: boolean;
  isLoading: boolean;

  // Diary actions
  loadDiaries: () => void;
  saveDiary: (diary: DiaryEntry) => void;
  deleteDiary: (diaryId: string) => void;
  getDiaryByDate: (date: string) => DiaryEntry | undefined;

  // Song history actions
  loadSongHistory: () => void;
  addSongToHistory: (song: SongHistory) => void;
  removeSongFromHistory: (songId: string) => void;
  isSongInHistory: (title: string, artist: string) => boolean;

  // Settings actions
  loadSettings: () => void;
  updateSettings: (partial: Partial<UserSettings>) => void;

  // Subscription actions
  updateSubscription: (subscription: SubscriptionStatus) => void;
  isPremium: () => boolean;

  // Auth actions
  authenticate: () => void;
  logout: () => void;

  // Suggestion limits
  canSuggestToday: () => boolean;
  incrementSuggestionCount: () => void;
  getRemainingRetries: (diaryId: string) => number;

  // Review prompt
  shouldShowReviewPrompt: () => boolean;
  markReviewPromptShown: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [diaries, setDiaries] = useState<DiaryEntry[]>([]);
  const [songHistory, setSongHistory] = useState<SongHistory[]>([]);
  const [settings, setSettings] = useState<UserSettings>(Storage.getSettings());
  const [subscription, setSubscription] = useState<SubscriptionStatus>(
    Storage.getSubscription()
  );
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Initial load
  useEffect(() => {
    const loadData = () => {
      setDiaries(Storage.getDiaries());
      setSongHistory(Storage.getSongHistory());
      setSettings(Storage.getSettings());
      setSubscription(Storage.getSubscription());

      // Check if password is set
      const storedSettings = Storage.getSettings();
      if (storedSettings.password) {
        setIsAuthenticated(false);
      }

      setIsLoading(false);
    };

    loadData();
  }, []);

  // Diary actions
  const loadDiaries = useCallback(() => {
    setDiaries(Storage.getDiaries());
  }, []);

  const saveDiary = useCallback((diary: DiaryEntry) => {
    Storage.saveDiary(diary);
    setDiaries(Storage.getDiaries());
  }, []);

  const deleteDiary = useCallback((diaryId: string) => {
    Storage.deleteDiary(diaryId);
    setDiaries(Storage.getDiaries());
  }, []);

  const getDiaryByDate = useCallback(
    (date: string) => {
      return diaries.find((d) => d.date === date);
    },
    [diaries]
  );

  // Song history actions
  const loadSongHistory = useCallback(() => {
    setSongHistory(Storage.getSongHistory());
  }, []);

  const addSongToHistory = useCallback((song: SongHistory) => {
    Storage.addSongToHistory(song);
    setSongHistory(Storage.getSongHistory());
  }, []);

  const removeSongFromHistory = useCallback((songId: string) => {
    Storage.removeSongFromHistory(songId);
    setSongHistory(Storage.getSongHistory());
  }, []);

  const isSongInHistory = useCallback((title: string, artist: string) => {
    return Storage.isSongInHistory(title, artist);
  }, []);

  // Settings actions
  const loadSettings = useCallback(() => {
    setSettings(Storage.getSettings());
  }, []);

  const updateSettings = useCallback((partial: Partial<UserSettings>) => {
    Storage.updateSettings(partial);
    setSettings(Storage.getSettings());
  }, []);

  // Subscription actions
  const updateSubscription = useCallback((sub: SubscriptionStatus) => {
    Storage.saveSubscription(sub);
    setSubscription(sub);
  }, []);

  const isPremium = useCallback(() => {
    return Storage.isPremium();
  }, []);

  // Auth actions
  const authenticate = useCallback(() => {
    setIsAuthenticated(true);
    Storage.setAuthenticated(true);
  }, []);

  const logout = useCallback(() => {
    setIsAuthenticated(false);
    Storage.setAuthenticated(false);
  }, []);

  // Suggestion limits
  const canSuggestToday = useCallback(() => {
    return Storage.canSuggestToday();
  }, []);

  const incrementSuggestionCount = useCallback(() => {
    Storage.incrementTodaySuggestionCount();
  }, []);

  const getRemainingRetries = useCallback((diaryId: string) => {
    return Storage.getRemainingRetries(diaryId);
  }, []);

  // Review prompt
  const shouldShowReviewPrompt = useCallback(() => {
    return Storage.shouldShowReviewPrompt();
  }, []);

  const markReviewPromptShown = useCallback(() => {
    Storage.setHasShownReviewPrompt(true);
  }, []);

  const value: AppContextType = {
    diaries,
    songHistory,
    settings,
    subscription,
    isAuthenticated,
    isLoading,
    loadDiaries,
    saveDiary,
    deleteDiary,
    getDiaryByDate,
    loadSongHistory,
    addSongToHistory,
    removeSongFromHistory,
    isSongInHistory,
    loadSettings,
    updateSettings,
    updateSubscription,
    isPremium,
    authenticate,
    logout,
    canSuggestToday,
    incrementSuggestionCount,
    getRemainingRetries,
    shouldShowReviewPrompt,
    markReviewPromptShown,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
