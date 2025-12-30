import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  Image,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useFocusEffect } from '@react-navigation/native';
import { format } from 'date-fns';
import { ja, enUS } from 'date-fns/locale';

import { Colors } from '../constants/colors';
import { useApp } from '../store/AppContext';
import { SongHistory } from '../types';

const HistoryScreen: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { songHistory, removeSongFromHistory, diaries } = useApp();
  const [history, setHistory] = useState<SongHistory[]>([]);

  const locale = i18n.language === 'ja' ? ja : enUS;

  useFocusEffect(
    useCallback(() => {
      // Sort by suggested date, newest first
      const sorted = [...songHistory].sort(
        (a, b) => new Date(b.suggestedAt).getTime() - new Date(a.suggestedAt).getTime()
      );
      setHistory(sorted);
    }, [songHistory])
  );

  const getDiaryDate = (diaryId: string): string | undefined => {
    const diary = diaries.find((d) => d.id === diaryId);
    return diary?.date;
  };

  const handleDelete = (item: SongHistory) => {
    Alert.alert(
      t('common.confirm'),
      t('history.deleteConfirm'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: () => removeSongFromHistory(item.songId),
        },
      ]
    );
  };

  const renderItem = ({ item }: { item: SongHistory }) => {
    const diaryDate = getDiaryDate(item.diaryId);
    const suggestedDate = new Date(item.suggestedAt);

    return (
      <View style={styles.itemContainer}>
        <View style={styles.albumArt}>
          {item.albumArtUrl ? (
            <Image
              source={{ uri: item.albumArtUrl }}
              style={styles.albumImage}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.albumPlaceholder}>
              <Text style={styles.albumEmoji}>🎵</Text>
            </View>
          )}
        </View>

        <View style={styles.itemContent}>
          <Text style={styles.songTitle} numberOfLines={1}>
            {item.title}
          </Text>
          <Text style={styles.artistName} numberOfLines={1}>
            {item.artist}
          </Text>
          <Text style={styles.dateText}>
            {diaryDate
              ? format(new Date(diaryDate), i18n.language === 'ja' ? 'yyyy/MM/dd' : 'MMM d, yyyy', { locale })
              : format(suggestedDate, i18n.language === 'ja' ? 'yyyy/MM/dd' : 'MMM d, yyyy', { locale })}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleDelete(item)}
        >
          <Text style={styles.deleteIcon}>×</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('history.title')}</Text>
      </View>

      <FlatList
        data={history}
        renderItem={renderItem}
        keyExtractor={(item) => item.songId}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEmoji}>🎵</Text>
            <Text style={styles.emptyText}>{t('history.empty')}</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  itemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  albumArt: {
    marginRight: 12,
  },
  albumImage: {
    width: 56,
    height: 56,
    borderRadius: 8,
  },
  albumPlaceholder: {
    width: 56,
    height: 56,
    borderRadius: 8,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  albumEmoji: {
    fontSize: 24,
  },
  itemContent: {
    flex: 1,
  },
  songTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  artistName: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  dateText: {
    fontSize: 12,
    color: Colors.textLight,
  },
  deleteButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteIcon: {
    fontSize: 24,
    color: Colors.textLight,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 100,
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: 16,
    opacity: 0.5,
  },
  emptyText: {
    fontSize: 16,
    color: Colors.textSecondary,
  },
});

export default HistoryScreen;
