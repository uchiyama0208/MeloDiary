import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useTranslation } from 'react-i18next';

import { Colors } from '../constants/colors';
import { useApp } from '../store/AppContext';

const FavoriteArtistsScreen: React.FC = () => {
  const { t } = useTranslation();
  const { settings, updateSettings } = useApp();
  const [newArtist, setNewArtist] = useState('');

  const handleAdd = () => {
    const trimmed = newArtist.trim();
    if (!trimmed) return;

    if (settings.favoriteArtists.includes(trimmed)) {
      Alert.alert(
        t('common.error'),
        t('common.error') // Artist already exists
      );
      return;
    }

    updateSettings({
      favoriteArtists: [...settings.favoriteArtists, trimmed],
    });
    setNewArtist('');
  };

  const handleRemove = (artist: string) => {
    updateSettings({
      favoriteArtists: settings.favoriteArtists.filter((a) => a !== artist),
    });
  };

  const renderItem = ({ item }: { item: string }) => (
    <View style={styles.artistItem}>
      <Text style={styles.artistName}>{item}</Text>
      <TouchableOpacity
        style={styles.removeButton}
        onPress={() => handleRemove(item)}
      >
        <Text style={styles.removeButtonText}>×</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t('settings.favoriteArtists')}</Text>

      {/* Add input */}
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder={t('settings.favoriteArtistsPlaceholder')}
          placeholderTextColor={Colors.textLight}
          value={newArtist}
          onChangeText={setNewArtist}
          onSubmitEditing={handleAdd}
          returnKeyType="done"
        />
        <TouchableOpacity
          style={[styles.addButton, !newArtist.trim() && styles.addButtonDisabled]}
          onPress={handleAdd}
          disabled={!newArtist.trim()}
        >
          <Text style={styles.addButtonText}>+</Text>
        </TouchableOpacity>
      </View>

      {/* Artist list */}
      <FlatList
        data={settings.favoriteArtists}
        renderItem={renderItem}
        keyExtractor={(item) => item}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              {t('settings.favoriteArtistsAdd')}
            </Text>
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
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.textPrimary,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 24,
  },
  inputContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 20,
    gap: 12,
  },
  input: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: Colors.textPrimary,
  },
  addButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonDisabled: {
    backgroundColor: Colors.placeholder,
  },
  addButtonText: {
    fontSize: 28,
    color: Colors.textOnPrimary,
    fontWeight: '300',
  },
  listContainer: {
    paddingHorizontal: 20,
  },
  artistItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 8,
  },
  artistName: {
    fontSize: 16,
    color: Colors.textPrimary,
  },
  removeButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeButtonText: {
    fontSize: 24,
    color: Colors.textLight,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingTop: 40,
  },
  emptyText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
});

export default FavoriteArtistsScreen;
