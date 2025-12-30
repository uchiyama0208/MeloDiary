import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Linking,
  Alert,
  Dimensions,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation, useRoute, RouteProp, useFocusEffect } from '@react-navigation/native';
import { format } from 'date-fns';
import { ja, enUS } from 'date-fns/locale';
import TrackPlayer, { State, usePlaybackState } from 'react-native-track-player';

import { Colors } from '../constants/colors';
import { useApp } from '../store/AppContext';
import { DiaryEntry } from '../types';
import { RootStackParamList, RootStackScreenProps } from '../navigation/types';

const SCREEN_WIDTH = Dimensions.get('window').width;

type DiaryDetailRouteProp = RouteProp<RootStackParamList, 'DiaryDetail'>;

const DiaryDetailScreen: React.FC = () => {
  const { t, i18n } = useTranslation();
  const navigation = useNavigation<RootStackScreenProps<'DiaryDetail'>['navigation']>();
  const route = useRoute<DiaryDetailRouteProp>();
  const { date } = route.params;

  const { getDiaryByDate, deleteDiary, canSuggestToday, isPremium, loadDiaries } = useApp();
  const playbackState = usePlaybackState();

  const [diary, setDiary] = useState<DiaryEntry | null>(null);
  const [showReason, setShowReason] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const locale = i18n.language === 'ja' ? ja : enUS;

  useFocusEffect(
    useCallback(() => {
      loadDiaries();
      const foundDiary = getDiaryByDate(date);
      setDiary(foundDiary || null);
    }, [date, getDiaryByDate, loadDiaries])
  );

  useEffect(() => {
    setIsPlaying(playbackState.state === State.Playing);
  }, [playbackState]);

  const handleEdit = () => {
    navigation.navigate('DiaryEdit', { date, diaryId: diary?.id });
  };

  const handleDelete = () => {
    Alert.alert(
      t('common.confirm'),
      t('diary.deleteConfirm'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: () => {
            if (diary) {
              deleteDiary(diary.id);
              navigation.goBack();
            }
          },
        },
      ]
    );
  };

  const handleSuggestSong = () => {
    if (!diary) return;

    const isToday = date === format(new Date(), 'yyyy-MM-dd');
    if (!isToday && !isPremium()) {
      Alert.alert(t('common.error'), t('song.pastDateLimit'));
      return;
    }

    if (!canSuggestToday()) {
      Alert.alert(t('common.error'), t('song.dailyLimitReached'));
      return;
    }

    navigation.navigate('SongSuggestion', { diaryId: diary.id });
  };

  const handlePlayPreview = async () => {
    if (!diary?.song?.previewUrl) return;

    try {
      if (isPlaying) {
        await TrackPlayer.pause();
      } else {
        await TrackPlayer.reset();
        await TrackPlayer.add({
          id: diary.song.id,
          url: diary.song.previewUrl,
          title: diary.song.title,
          artist: diary.song.artist,
        });
        await TrackPlayer.play();
      }
    } catch (error) {
      console.error('Failed to play preview:', error);
    }
  };

  const handleShare = async (service: 'spotify' | 'appleMusic' | 'youtubeMusic') => {
    if (!diary?.song) return;

    const query = encodeURIComponent(`${diary.song.title} ${diary.song.artist}`);
    let url = '';

    switch (service) {
      case 'spotify':
        url = `https://open.spotify.com/search/${query}`;
        break;
      case 'appleMusic':
        url = `https://music.apple.com/search?term=${query}`;
        break;
      case 'youtubeMusic':
        url = `https://music.youtube.com/search?q=${query}`;
        break;
    }

    try {
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) {
        await Linking.openURL(url);
      } else {
        Alert.alert(
          t('common.error'),
          t('song.notFound', { service: service === 'appleMusic' ? 'Apple Music' : service === 'youtubeMusic' ? 'YouTube Music' : 'Spotify' })
        );
      }
    } catch (error) {
      console.error('Failed to open URL:', error);
    }
  };

  const renderHtmlContent = (html: string) => {
    // Simple HTML to text conversion for display
    // In a real app, you might want to use a proper HTML renderer
    const text = html
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/p>/gi, '\n\n')
      .replace(/<[^>]*>/g, '');
    return text.trim();
  };

  if (!diary) {
    return (
      <View style={styles.container}>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>{t('common.noData')}</Text>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Date header */}
      <View style={styles.dateHeader}>
        <Text style={styles.dateText}>
          {format(new Date(date), i18n.language === 'ja' ? 'yyyy年 M月d日 (EEE)' : 'EEEE, MMMM d, yyyy', { locale })}
        </Text>
      </View>

      {/* Song section (music player style) */}
      {diary.song ? (
        <View style={styles.songSection}>
          {/* Album art */}
          <View style={styles.albumArtContainer}>
            {diary.song.albumArtUrl ? (
              <Image
                source={{ uri: diary.song.albumArtUrl }}
                style={styles.albumArt}
              />
            ) : (
              <View style={styles.albumArtPlaceholder}>
                <Text style={styles.albumArtEmoji}>🎵</Text>
              </View>
            )}
          </View>

          {/* Song info */}
          <Text style={styles.songTitle}>{diary.song.title}</Text>
          <Text style={styles.artistName}>{diary.song.artist}</Text>

          {/* Preview player */}
          {diary.song.previewUrl && (
            <TouchableOpacity
              style={styles.playButton}
              onPress={handlePlayPreview}
            >
              <Text style={styles.playButtonText}>
                {isPlaying ? '⏸ ' + t('song.stopPreview') : '▶ ' + t('song.playPreview')}
              </Text>
            </TouchableOpacity>
          )}

          {/* Share buttons */}
          <View style={styles.shareButtons}>
            <TouchableOpacity
              style={[styles.shareButton, { backgroundColor: Colors.spotify }]}
              onPress={() => handleShare('spotify')}
            >
              <Text style={styles.shareButtonText}>Spotify</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.shareButton, { backgroundColor: Colors.appleMusic }]}
              onPress={() => handleShare('appleMusic')}
            >
              <Text style={styles.shareButtonText}>Apple</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.shareButton, { backgroundColor: Colors.youtubeMusic }]}
              onPress={() => handleShare('youtubeMusic')}
            >
              <Text style={styles.shareButtonText}>YouTube</Text>
            </TouchableOpacity>
          </View>

          {/* Reason toggle */}
          <TouchableOpacity
            style={styles.reasonToggle}
            onPress={() => setShowReason(!showReason)}
          >
            <Text style={styles.reasonToggleText}>
              {t('song.reason')} {showReason ? '▲' : '▼'}
            </Text>
          </TouchableOpacity>
          {showReason && (
            <View style={styles.reasonContainer}>
              <Text style={styles.reasonText}>{diary.song.reason}</Text>
            </View>
          )}
        </View>
      ) : (
        <View style={styles.noSongSection}>
          <Text style={styles.noSongEmoji}>🎵</Text>
          <Text style={styles.noSongText}>{t('diary.noSong')}</Text>
          <TouchableOpacity
            style={styles.suggestButton}
            onPress={handleSuggestSong}
          >
            <Text style={styles.suggestButtonText}>{t('diary.suggestSong')}</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Diary content (lyrics style) */}
      <View style={styles.diarySection}>
        <Text style={styles.diaryContent}>
          {renderHtmlContent(diary.content)}
        </Text>

        {/* Photos */}
        {diary.photos && diary.photos.length > 0 && (
          <View style={styles.photosContainer}>
            {diary.photos.map((uri, index) => (
              <Image
                key={index}
                source={{ uri }}
                style={styles.diaryPhoto}
                resizeMode="cover"
              />
            ))}
          </View>
        )}
      </View>

      {/* Action buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity style={styles.actionButton} onPress={handleEdit}>
          <Text style={styles.actionButtonText}>{t('diary.editDiary')}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.deleteButton]}
          onPress={handleDelete}
        >
          <Text style={[styles.actionButtonText, styles.deleteButtonText]}>
            {t('diary.deleteDiary')}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  contentContainer: {
    paddingTop: 100,
    paddingBottom: 40,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: Colors.textSecondary,
  },
  dateHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  dateText: {
    fontSize: 16,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  songSection: {
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 32,
  },
  albumArtContainer: {
    width: SCREEN_WIDTH - 80,
    height: SCREEN_WIDTH - 80,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 24,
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
  playButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
    marginBottom: 24,
  },
  playButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.textOnPrimary,
  },
  shareButtons: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  shareButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  shareButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textOnPrimary,
  },
  reasonToggle: {
    paddingVertical: 12,
  },
  reasonToggleText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  reasonContainer: {
    backgroundColor: Colors.surface,
    padding: 16,
    borderRadius: 12,
    marginTop: 8,
    width: '100%',
  },
  reasonText: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  noSongSection: {
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  noSongEmoji: {
    fontSize: 64,
    marginBottom: 16,
    opacity: 0.5,
  },
  noSongText: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginBottom: 20,
  },
  suggestButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 24,
  },
  suggestButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.textOnPrimary,
  },
  diarySection: {
    paddingHorizontal: 24,
    marginBottom: 32,
  },
  diaryContent: {
    fontSize: 16,
    color: Colors.textPrimary,
    lineHeight: 28,
    textAlign: 'center',
  },
  photosContainer: {
    marginTop: 24,
    gap: 16,
  },
  diaryPhoto: {
    width: '100%',
    height: 200,
    borderRadius: 12,
  },
  actionButtons: {
    paddingHorizontal: 20,
    gap: 12,
  },
  actionButton: {
    backgroundColor: Colors.surface,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  actionButtonText: {
    fontSize: 16,
    color: Colors.textPrimary,
    fontWeight: '500',
  },
  deleteButton: {
    backgroundColor: 'transparent',
  },
  deleteButtonText: {
    color: Colors.error,
  },
});

export default DiaryDetailScreen;
