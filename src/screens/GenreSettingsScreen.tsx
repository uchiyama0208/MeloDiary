import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';

import { Colors } from '../constants/colors';
import { useApp } from '../store/AppContext';
import { GENRES, ERAS, MAJOR_MINOR_OPTIONS } from '../constants/genres';

const GenreSettingsScreen: React.FC = () => {
  const { t, i18n } = useTranslation();
  const navigation = useNavigation();
  const { settings, updateSettings, isPremium } = useApp();

  const [selectedGenre, setSelectedGenre] = useState(settings.defaultGenre);
  const [selectedSubGenre, setSelectedSubGenre] = useState(settings.defaultSubGenre);
  const [selectedEra, setSelectedEra] = useState(settings.defaultEra || 'any');
  const [selectedMajorMinor, setSelectedMajorMinor] = useState(
    settings.defaultMajorMinor || 'any'
  );
  const [customGenre, setCustomGenre] = useState('');

  const currentGenre = GENRES.find((g) => g.id === selectedGenre);
  const subGenres = currentGenre?.subGenres || [];

  const handleSave = () => {
    updateSettings({
      defaultGenre: selectedGenre,
      defaultSubGenre: isPremium() ? selectedSubGenre : undefined,
      defaultEra: isPremium() ? selectedEra : undefined,
      defaultMajorMinor: isPremium() ? selectedMajorMinor : undefined,
    });
    navigation.goBack();
  };

  const renderGenreButton = (
    genre: typeof GENRES[0],
    isSelected: boolean
  ) => {
    const name = i18n.language === 'ja' ? genre.nameJa : genre.nameEn;
    return (
      <TouchableOpacity
        key={genre.id}
        style={[styles.genreButton, isSelected && styles.genreButtonSelected]}
        onPress={() => {
          setSelectedGenre(genre.id);
          setSelectedSubGenre(undefined);
        }}
      >
        <Text
          style={[
            styles.genreButtonText,
            isSelected && styles.genreButtonTextSelected,
          ]}
        >
          {name}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t('settings.genre')}</Text>

      <ScrollView style={styles.scrollView}>
        {/* Main Genre */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('settings.genreDefault')}</Text>
          <View style={styles.genreGrid}>
            {GENRES.map((genre) =>
              renderGenreButton(genre, selectedGenre === genre.id)
            )}
          </View>
        </View>

        {/* Sub Genre (Premium) */}
        {isPremium() && subGenres.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('settings.genreSubGenre')}</Text>
            <View style={styles.genreGrid}>
              <TouchableOpacity
                style={[
                  styles.genreButton,
                  !selectedSubGenre && styles.genreButtonSelected,
                ]}
                onPress={() => setSelectedSubGenre(undefined)}
              >
                <Text
                  style={[
                    styles.genreButtonText,
                    !selectedSubGenre && styles.genreButtonTextSelected,
                  ]}
                >
                  {i18n.language === 'ja' ? '指定なし' : 'Any'}
                </Text>
              </TouchableOpacity>
              {subGenres.map((sub) => (
                <TouchableOpacity
                  key={sub.id}
                  style={[
                    styles.genreButton,
                    selectedSubGenre === sub.id && styles.genreButtonSelected,
                  ]}
                  onPress={() => setSelectedSubGenre(sub.id)}
                >
                  <Text
                    style={[
                      styles.genreButtonText,
                      selectedSubGenre === sub.id && styles.genreButtonTextSelected,
                    ]}
                  >
                    {i18n.language === 'ja' ? sub.nameJa : sub.nameEn}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Era (Premium) */}
        {isPremium() && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('settings.genreEra')}</Text>
            <View style={styles.genreGrid}>
              {ERAS.map((era) => (
                <TouchableOpacity
                  key={era.id}
                  style={[
                    styles.genreButton,
                    selectedEra === era.id && styles.genreButtonSelected,
                  ]}
                  onPress={() => setSelectedEra(era.id)}
                >
                  <Text
                    style={[
                      styles.genreButtonText,
                      selectedEra === era.id && styles.genreButtonTextSelected,
                    ]}
                  >
                    {i18n.language === 'ja' ? era.nameJa : era.nameEn}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Major/Minor (Premium) */}
        {isPremium() && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('settings.genreMajorMinor')}</Text>
            <View style={styles.genreGrid}>
              {MAJOR_MINOR_OPTIONS.map((opt) => (
                <TouchableOpacity
                  key={opt.id}
                  style={[
                    styles.genreButton,
                    selectedMajorMinor === opt.id && styles.genreButtonSelected,
                  ]}
                  onPress={() => setSelectedMajorMinor(opt.id as 'major' | 'minor' | 'any')}
                >
                  <Text
                    style={[
                      styles.genreButtonText,
                      selectedMajorMinor === opt.id && styles.genreButtonTextSelected,
                    ]}
                  >
                    {i18n.language === 'ja' ? opt.nameJa : opt.nameEn}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Custom Genre (Premium) */}
        {isPremium() && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('settings.genreCustom')}</Text>
            <TextInput
              style={styles.customInput}
              placeholder={t('settings.genreCustomPlaceholder')}
              placeholderTextColor={Colors.textLight}
              value={customGenre}
              onChangeText={setCustomGenre}
            />
          </View>
        )}

        {/* Premium notice for free users */}
        {!isPremium() && (
          <View style={styles.premiumNotice}>
            <Text style={styles.premiumNoticeText}>
              {i18n.language === 'ja'
                ? 'サブジャンル、世代、メジャー/マイナー、カスタムジャンルは有料版でご利用いただけます'
                : 'Sub-genres, eras, major/minor, and custom genres are available in Premium'}
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Save button */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveButtonText}>{t('common.save')}</Text>
        </TouchableOpacity>
      </View>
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
  scrollView: {
    flex: 1,
  },
  section: {
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: 12,
  },
  genreGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  genreButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  genreButtonSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  genreButtonText: {
    fontSize: 14,
    color: Colors.textPrimary,
  },
  genreButtonTextSelected: {
    color: Colors.textOnPrimary,
    fontWeight: '600',
  },
  customInput: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: Colors.textPrimary,
  },
  premiumNotice: {
    marginHorizontal: 20,
    marginBottom: 24,
    padding: 16,
    backgroundColor: Colors.surface,
    borderRadius: 12,
  },
  premiumNoticeText: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  footer: {
    padding: 20,
    backgroundColor: Colors.background,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  saveButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.textOnPrimary,
  },
});

export default GenreSettingsScreen;
