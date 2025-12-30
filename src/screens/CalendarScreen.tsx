import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  FlatList,
  Image,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday, addMonths, subMonths } from 'date-fns';
import { ja, enUS } from 'date-fns/locale';

import { Colors } from '../constants/colors';
import { useApp } from '../store/AppContext';
import { DiaryEntry } from '../types';
import { RootStackScreenProps } from '../navigation/types';

const SCREEN_WIDTH = Dimensions.get('window').width;
const CELL_SIZE = (SCREEN_WIDTH - 48) / 7;

type ViewMode = 'calendar' | 'list';
type SortOrder = 'newest' | 'oldest';

const CalendarScreen: React.FC = () => {
  const { t, i18n } = useTranslation();
  const navigation = useNavigation<RootStackScreenProps<'Main'>['navigation']>();
  const { diaries, loadDiaries } = useApp();

  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [viewMode, setViewMode] = useState<ViewMode>('calendar');
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');

  const locale = i18n.language === 'ja' ? ja : enUS;

  useFocusEffect(
    useCallback(() => {
      loadDiaries();
    }, [loadDiaries])
  );

  const getDiaryForDate = useCallback(
    (dateStr: string): DiaryEntry | undefined => {
      return diaries.find((d) => d.date === dateStr);
    },
    [diaries]
  );

  const calendarDays = useMemo(() => {
    const start = startOfMonth(currentMonth);
    const end = endOfMonth(currentMonth);
    const days = eachDayOfInterval({ start, end });

    // Add padding for the start of the week
    const startDay = start.getDay();
    const paddingStart = Array(startDay).fill(null);

    return [...paddingStart, ...days];
  }, [currentMonth]);

  const sortedDiaries = useMemo(() => {
    return [...diaries].sort((a, b) => {
      const dateA = new Date(a.date).getTime();
      const dateB = new Date(b.date).getTime();
      return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
    });
  }, [diaries, sortOrder]);

  const handleDayPress = (date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    const diary = getDiaryForDate(dateStr);

    if (diary) {
      navigation.navigate('DiaryDetail', { date: dateStr });
    } else {
      navigation.navigate('DiaryEdit', { date: dateStr });
    }
  };

  const handlePrevMonth = () => {
    setCurrentMonth(subMonths(currentMonth, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(addMonths(currentMonth, 1));
  };

  const handleToday = () => {
    setCurrentMonth(new Date());
  };

  const handleAddPress = () => {
    const today = format(new Date(), 'yyyy-MM-dd');
    navigation.navigate('DiaryEdit', { date: today });
  };

  const handleSettingsPress = () => {
    navigation.navigate('Settings');
  };

  const renderCalendarDay = (day: Date | null, index: number) => {
    if (!day) {
      return <View key={`empty-${index}`} style={styles.dayCell} />;
    }

    const dateStr = format(day, 'yyyy-MM-dd');
    const diary = getDiaryForDate(dateStr);
    const isCurrentMonth = isSameMonth(day, currentMonth);
    const isTodayDate = isToday(day);

    return (
      <TouchableOpacity
        key={dateStr}
        style={[
          styles.dayCell,
          isTodayDate && styles.todayCell,
        ]}
        onPress={() => handleDayPress(day)}
        disabled={!isCurrentMonth}
      >
        {diary?.song?.albumArtUrl ? (
          <View style={styles.albumArtContainer}>
            <Image
              source={{ uri: diary.song.albumArtUrl }}
              style={styles.albumArtImage}
              resizeMode="cover"
            />
            <Text style={[styles.dayNumber, styles.dayNumberOnArt]}>
              {format(day, 'd')}
            </Text>
          </View>
        ) : (
          <View style={styles.emptyDayContent}>
            <Text
              style={[
                styles.dayNumber,
                !isCurrentMonth && styles.dayNumberInactive,
                isTodayDate && styles.dayNumberToday,
              ]}
            >
              {format(day, 'd')}
            </Text>
            {diary && !diary.song && (
              <View style={styles.diaryIndicator} />
            )}
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const renderListItem = ({ item }: { item: DiaryEntry }) => {
    const date = new Date(item.date);

    return (
      <TouchableOpacity
        style={styles.listItem}
        onPress={() => navigation.navigate('DiaryDetail', { date: item.date })}
      >
        <View style={styles.listItemArt}>
          {item.song?.albumArtUrl ? (
            <Image
              source={{ uri: item.song.albumArtUrl }}
              style={styles.listAlbumImage}
              resizeMode="cover"
            />
          ) : (
            <View style={[styles.listAlbumPlaceholder, { backgroundColor: Colors.placeholder }]}>
              <Text style={styles.listAlbumEmoji}>📝</Text>
            </View>
          )}
        </View>
        <View style={styles.listItemContent}>
          <Text style={styles.listItemDate}>
            {format(date, 'yyyy/MM/dd (EEE)', { locale })}
          </Text>
          <Text style={styles.listItemPreview} numberOfLines={2}>
            {item.content.replace(/<[^>]*>/g, '')}
          </Text>
          {item.song && (
            <Text style={styles.listItemSong} numberOfLines={1}>
              🎵 {item.song.title} - {item.song.artist}
            </Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const weekDays = i18n.language === 'ja'
    ? ['日', '月', '火', '水', '木', '金', '土']
    : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>MeloDiary</Text>
        <TouchableOpacity onPress={handleSettingsPress} style={styles.settingsButton}>
          <Text style={styles.settingsIcon}>⚙️</Text>
        </TouchableOpacity>
      </View>

      {/* View mode toggle */}
      <View style={styles.viewToggle}>
        <TouchableOpacity
          style={[styles.toggleButton, viewMode === 'calendar' && styles.toggleButtonActive]}
          onPress={() => setViewMode('calendar')}
        >
          <Text style={[styles.toggleText, viewMode === 'calendar' && styles.toggleTextActive]}>
            {t('nav.calendar')}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.toggleButton, viewMode === 'list' && styles.toggleButtonActive]}
          onPress={() => setViewMode('list')}
        >
          <Text style={[styles.toggleText, viewMode === 'list' && styles.toggleTextActive]}>
            {t('nav.list')}
          </Text>
        </TouchableOpacity>
      </View>

      {viewMode === 'calendar' ? (
        <>
          {/* Month navigation */}
          <View style={styles.monthNav}>
            <TouchableOpacity onPress={handlePrevMonth} style={styles.navButton}>
              <Text style={styles.navButtonText}>←</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleToday}>
              <Text style={styles.monthTitle}>
                {format(currentMonth, i18n.language === 'ja' ? 'yyyy年 M月' : 'MMMM yyyy', { locale })}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleNextMonth} style={styles.navButton}>
              <Text style={styles.navButtonText}>→</Text>
            </TouchableOpacity>
          </View>

          {/* Week days header */}
          <View style={styles.weekDaysRow}>
            {weekDays.map((day, index) => (
              <View key={day} style={styles.weekDayCell}>
                <Text
                  style={[
                    styles.weekDayText,
                    index === 0 && styles.weekDaySunday,
                    index === 6 && styles.weekDaySaturday,
                  ]}
                >
                  {day}
                </Text>
              </View>
            ))}
          </View>

          {/* Calendar grid */}
          <ScrollView style={styles.calendarContainer}>
            <View style={styles.calendarGrid}>
              {calendarDays.map((day, index) => renderCalendarDay(day, index))}
            </View>
          </ScrollView>
        </>
      ) : (
        <>
          {/* Sort toggle */}
          <View style={styles.sortToggle}>
            <TouchableOpacity
              style={[styles.sortButton, sortOrder === 'newest' && styles.sortButtonActive]}
              onPress={() => setSortOrder('newest')}
            >
              <Text style={[styles.sortText, sortOrder === 'newest' && styles.sortTextActive]}>
                {i18n.language === 'ja' ? '新しい順' : 'Newest'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.sortButton, sortOrder === 'oldest' && styles.sortButtonActive]}
              onPress={() => setSortOrder('oldest')}
            >
              <Text style={[styles.sortText, sortOrder === 'oldest' && styles.sortTextActive]}>
                {i18n.language === 'ja' ? '古い順' : 'Oldest'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* List view */}
          <FlatList
            data={sortedDiaries}
            renderItem={renderListItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContainer}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>{t('common.noData')}</Text>
              </View>
            }
          />
        </>
      )}

      {/* FAB */}
      <TouchableOpacity style={styles.fab} onPress={handleAddPress}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.primary,
  },
  settingsButton: {
    padding: 8,
  },
  settingsIcon: {
    fontSize: 24,
  },
  viewToggle: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 16,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 4,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 10,
  },
  toggleButtonActive: {
    backgroundColor: Colors.primary,
  },
  toggleText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  toggleTextActive: {
    color: Colors.textOnPrimary,
  },
  monthNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  navButton: {
    padding: 12,
  },
  navButtonText: {
    fontSize: 20,
    color: Colors.primary,
  },
  monthTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  weekDaysRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  weekDayCell: {
    width: CELL_SIZE,
    alignItems: 'center',
  },
  weekDayText: {
    fontSize: 12,
    fontWeight: '500',
    color: Colors.textSecondary,
  },
  weekDaySunday: {
    color: Colors.error,
  },
  weekDaySaturday: {
    color: Colors.primary,
  },
  calendarContainer: {
    flex: 1,
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 20,
  },
  dayCell: {
    width: CELL_SIZE,
    height: CELL_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  todayCell: {
    borderRadius: 8,
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  emptyDayContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayNumber: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.textPrimary,
  },
  dayNumberInactive: {
    color: Colors.textLight,
  },
  dayNumberToday: {
    color: Colors.primary,
    fontWeight: '700',
  },
  dayNumberOnArt: {
    position: 'absolute',
    bottom: 2,
    right: 4,
    fontSize: 10,
    color: Colors.textOnPrimary,
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 4,
  },
  diaryIndicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.primary,
    marginTop: 4,
  },
  albumArtContainer: {
    width: CELL_SIZE - 4,
    height: CELL_SIZE - 4,
    borderRadius: 6,
    overflow: 'hidden',
  },
  albumArtImage: {
    width: '100%',
    height: '100%',
    borderRadius: 6,
  },
  sortToggle: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 16,
    gap: 8,
  },
  sortButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.surface,
  },
  sortButtonActive: {
    backgroundColor: Colors.primary,
  },
  sortText: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  sortTextActive: {
    color: Colors.textOnPrimary,
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  listItem: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  listItemArt: {
    marginRight: 12,
  },
  listAlbumImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
  },
  listAlbumPlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listAlbumEmoji: {
    fontSize: 24,
  },
  listItemContent: {
    flex: 1,
    justifyContent: 'center',
  },
  listItemDate: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  listItemPreview: {
    fontSize: 14,
    color: Colors.textPrimary,
    lineHeight: 20,
  },
  listItemSong: {
    fontSize: 12,
    color: Colors.primary,
    marginTop: 4,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 60,
  },
  emptyText: {
    fontSize: 16,
    color: Colors.textSecondary,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 100,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  fabText: {
    fontSize: 28,
    color: Colors.textOnPrimary,
    fontWeight: '300',
  },
});

export default CalendarScreen;
