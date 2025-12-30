import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Easing,
  Alert,
  Dimensions,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { v4 as uuidv4 } from 'uuid';

import { Colors } from '../constants/colors';
import { useApp } from '../store/AppContext';
import { SongSuggestion, DiaryEntry } from '../types';
import { RootStackParamList, RootStackScreenProps } from '../navigation/types';
import { suggestSong } from '../services/aiService';
import { searchSong } from '../services/itunesService';

const SCREEN_WIDTH = Dimensions.get('window').width;

type SongSuggestionRouteProp = RouteProp<RootStackParamList, 'SongSuggestion'>;

const SongSuggestionScreen: React.FC = () => {
  const { t, i18n } = useTranslation();
  const navigation = useNavigation<RootStackScreenProps<'SongSuggestion'>['navigation']>();
  const route = useRoute<SongSuggestionRouteProp>();
  const { diaryId } = route.params;

  const {
    diaries,
    saveDiary,
    addSongToHistory,
    isSongInHistory,
    settings,
    isPremium,
    incrementSuggestionCount,
    getRemainingRetries,
  } = useApp();

  const [isLoading, setIsLoading] = useState(true);
  const [suggestion, setSuggestion] = useState<SongSuggestion | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const rotateAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

  const diary = diaries.find((d) => d.id === diaryId);
  const maxRetries = isPremium() ? 2 : 0;
  const remainingRetries = maxRetries - retryCount;

  useEffect(() => {
    startRecordAnimation();
    fetchSuggestion();
  }, []);

  const startRecordAnimation = () => {
    Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 3000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();
  };

  const stopRecordAnimation = () => {
    rotateAnim.stopAnimation();
  };

  const showSuggestionAnimation = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const fetchSuggestion = async () => {
    if (!diary) {
      setError(t('errors.unknown'));
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Get genre preferences
      const genrePrefs = {
        genre: settings.defaultGenre,
        subGenre: isPremium() ? settings.defaultSubGenre : undefined,
        era: isPremium() ? settings.defaultEra : undefined,
        majorMinor: isPremium() ? settings.defaultMajorMinor : undefined,
        favoriteArtists: settings.favoriteArtists,
      };

      // Get suggestion from AI
      const aiResult = await suggestSong(
        diary.content,
        genrePrefs,
        (title, artist) => isSongInHistory(title, artist),
        i18n.language as 'ja' | 'en'
      );

      if (!aiResult) {
        throw new Error('No suggestion received');
      }

      // Get album art from iTunes
      const itunesResult = await searchSong(aiResult.title, aiResult.artist);

      const songSuggestion: SongSuggestion = {
        id: uuidv4(),
        title: aiResult.title,
        artist: aiResult.artist,
        albumArtUrl: itunesResult?.artworkUrl100?.replace('100x100', '600x600'),
        previewUrl: itunesResult?.previewUrl,
        reason: aiResult.reason,
        suggestedAt: new Date().toISOString(),
        genre: settings.defaultGenre,
        subGenre: settings.defaultSubGenre,
        era: settings.defaultEra,
        isRetry: retryCount > 0,
        retryCount,
      };

      setSuggestion(songSuggestion);
      stopRecordAnimation();
      showSuggestionAnimation();

      // Increment suggestion count (for free users)
      if (!isPremium()) {
        incrementSuggestionCount();
      }
    } catch (err) {
      console.error('Suggestion error:', err);
      setError(t('errors.suggestionFailed'));
      stopRecordAnimation();
    } finally {
      setIsLoading(false);
    }
  };

  const handleRetry = () => {
    if (remainingRetries <= 0) {
      Alert.alert(t('common.error'), t('song.noRetryLeft'));
      return;
    }

    setRetryCount((prev) => prev + 1);
    setSuggestion(null);
    fadeAnim.setValue(0);
    scaleAnim.setValue(0.8);
    startRecordAnimation();
    fetchSuggestion();
  };

  const handleAccept = () => {
    if (!diary || !suggestion) return;

    // Save song to diary
    const updatedDiary: DiaryEntry = {
      ...diary,
      song: suggestion,
      updatedAt: new Date().toISOString(),
    };
    saveDiary(updatedDiary);

    // Add to history
    addSongToHistory({
      songId: suggestion.id,
      title: suggestion.title,
      artist: suggestion.artist,
      albumArtUrl: suggestion.albumArtUrl,
      diaryId: diary.id,
      suggestedAt: suggestion.suggestedAt,
    });

    navigation.goBack();
  };

  const handleClose = () => {
    navigation.goBack();
  };

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={styles.container}>
      {/* Close button */}
      <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
        <Text style={styles.closeButtonText}>×</Text>
      </TouchableOpacity>

      {isLoading ? (
        // Loading state with spinning record
        <View style={styles.loadingContainer}>
          <Animated.View
            style={[
              styles.recordContainer,
              { transform: [{ rotate: spin }] },
            ]}
          >
            <View style={styles.record}>
              <View style={styles.recordInner}>
                <View style={styles.recordHole} />
              </View>
            </View>
          </Animated.View>
          <Text style={styles.loadingText}>{t('song.suggesting')}</Text>
        </View>
      ) : error ? (
        // Error state
        <View style={styles.errorContainer}>
          <Text style={styles.errorEmoji}>😢</Text>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchSuggestion}>
            <Text style={styles.retryButtonText}>{t('common.retry')}</Text>
          </TouchableOpacity>
        </View>
      ) : suggestion ? (
        // Suggestion result
        <Animated.View
          style={[
            styles.resultContainer,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <Text style={styles.suggestedLabel}>{t('song.suggested')}</Text>

          {/* Album art */}
          <View style={styles.albumArtContainer}>
            {suggestion.albumArtUrl ? (
              <Animated.Image
                source={{ uri: suggestion.albumArtUrl }}
                style={[styles.albumArt]}
              />
            ) : (
              <View style={styles.albumArtPlaceholder}>
                <Text style={styles.albumArtEmoji}>🎵</Text>
              </View>
            )}
          </View>

          {/* Song info */}
          <Text style={styles.songTitle}>{suggestion.title}</Text>
          <Text style={styles.artistName}>{suggestion.artist}</Text>

          {/* Reason */}
          <View style={styles.reasonContainer}>
            <Text style={styles.reasonLabel}>{t('song.reason')}</Text>
            <Text style={styles.reasonText}>{suggestion.reason}</Text>
          </View>

          {/* Actions */}
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={styles.acceptButton}
              onPress={handleAccept}
            >
              <Text style={styles.acceptButtonText}>{t('common.done')}</Text>
            </TouchableOpacity>

            {isPremium() && remainingRetries > 0 && (
              <TouchableOpacity
                style={styles.retryLinkButton}
                onPress={handleRetry}
              >
                <Text style={styles.retryLinkText}>
                  {t('song.retry')} ({t('song.retryCount', { count: remainingRetries })})
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </Animated.View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  closeButton: {
    position: 'absolute',
    top: 60,
    right: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  closeButtonText: {
    fontSize: 28,
    color: Colors.textSecondary,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recordContainer: {
    marginBottom: 40,
  },
  record: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: '#1a1a1a',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  recordInner: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recordHole: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#1a1a1a',
  },
  loadingText: {
    fontSize: 18,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  errorEmoji: {
    fontSize: 64,
    marginBottom: 20,
  },
  errorText: {
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 24,
  },
  retryButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 24,
  },
  retryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.textOnPrimary,
  },
  resultContainer: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 100,
    paddingHorizontal: 24,
  },
  suggestedLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 24,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  albumArtContainer: {
    width: SCREEN_WIDTH - 100,
    height: SCREEN_WIDTH - 100,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 32,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  albumArt: {
    width: '100%',
    height: '100%',
  },
  albumArtPlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  albumArtEmoji: {
    fontSize: 80,
  },
  songTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: 8,
  },
  artistName: {
    fontSize: 18,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 24,
  },
  reasonContainer: {
    backgroundColor: Colors.surface,
    padding: 16,
    borderRadius: 12,
    width: '100%',
    marginBottom: 32,
  },
  reasonLabel: {
    fontSize: 12,
    color: Colors.textLight,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  reasonText: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  actionButtons: {
    alignItems: 'center',
    gap: 16,
  },
  acceptButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 48,
    paddingVertical: 16,
    borderRadius: 28,
    minWidth: 200,
    alignItems: 'center',
  },
  acceptButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.textOnPrimary,
  },
  retryLinkButton: {
    paddingVertical: 12,
  },
  retryLinkText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
});

export default SongSuggestionScreen;
