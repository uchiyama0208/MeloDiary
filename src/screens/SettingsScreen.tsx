import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Linking,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';

import { Colors } from '../constants/colors';
import { useApp } from '../store/AppContext';
import { saveLanguage } from '../i18n';
import { RootStackScreenProps } from '../navigation/types';

const APP_VERSION = '1.0.0';
const CONTACT_EMAIL = 'support@melodiary.app';

const SettingsScreen: React.FC = () => {
  const { t, i18n } = useTranslation();
  const navigation = useNavigation<RootStackScreenProps<'Settings'>['navigation']>();
  const { settings, updateSettings, isPremium, subscription } = useApp();

  const handleLanguageChange = () => {
    const options = [
      { label: t('settings.languageSystem'), value: 'system' },
      { label: '日本語', value: 'ja' },
      { label: 'English', value: 'en' },
    ];

    Alert.alert(
      t('settings.language'),
      undefined,
      [
        ...options.map((opt) => ({
          text: opt.label,
          onPress: () => {
            updateSettings({ language: opt.value as 'ja' | 'en' | 'system' });
            saveLanguage(opt.value as 'ja' | 'en' | 'system');
          },
        })),
        { text: t('common.cancel'), style: 'cancel' },
      ]
    );
  };

  const handleContact = () => {
    const subject = encodeURIComponent('MeloDiary Feedback');
    const url = `mailto:${CONTACT_EMAIL}?subject=${subject}`;
    Linking.openURL(url);
  };

  const getCurrentLanguageLabel = () => {
    switch (settings.language) {
      case 'ja':
        return '日本語';
      case 'en':
        return 'English';
      default:
        return t('settings.languageSystem');
    }
  };

  const renderSection = (title: string, children: React.ReactNode) => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionContent}>{children}</View>
    </View>
  );

  const renderRow = (
    label: string,
    value?: string,
    onPress?: () => void,
    isPremiumFeature?: boolean,
    disabled?: boolean
  ) => (
    <TouchableOpacity
      style={[styles.row, disabled && styles.rowDisabled]}
      onPress={onPress}
      disabled={disabled || !onPress}
    >
      <View style={styles.rowLeft}>
        <Text style={[styles.rowLabel, disabled && styles.rowLabelDisabled]}>
          {label}
        </Text>
        {isPremiumFeature && !isPremium() && (
          <Text style={styles.premiumBadge}>Premium</Text>
        )}
      </View>
      <View style={styles.rowRight}>
        {value && (
          <Text style={styles.rowValue}>{value}</Text>
        )}
        {onPress && <Text style={styles.rowArrow}>›</Text>}
      </View>
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>{t('settings.title')}</Text>

      {/* General */}
      {renderSection(i18n.language === 'ja' ? '一般' : 'General', (
        <>
          {renderRow(
            t('settings.language'),
            getCurrentLanguageLabel(),
            handleLanguageChange
          )}
          {renderRow(
            t('settings.password'),
            settings.password ? '••••' : undefined,
            () => navigation.navigate('PasswordSettings')
          )}
        </>
      ))}

      {/* Genre & Preferences */}
      {renderSection(t('settings.genre'), (
        <>
          {renderRow(
            t('settings.genreDefault'),
            undefined,
            () => navigation.navigate('GenreSettings')
          )}
          {renderRow(
            t('settings.favoriteArtists'),
            settings.favoriteArtists.length > 0
              ? `${settings.favoriteArtists.length}`
              : undefined,
            () => navigation.navigate('FavoriteArtists')
          )}
        </>
      ))}

      {/* Subscription */}
      {renderSection(t('settings.subscription'), (
        <>
          {renderRow(
            t('settings.subscriptionManage'),
            isPremium()
              ? t('subscription.premium')
              : t('subscription.free'),
            () => navigation.navigate('Subscription')
          )}
          {isPremium() && subscription.expiresAt && (
            <Text style={styles.subscriptionExpiry}>
              {t('subscription.expiresAt', {
                date: new Date(subscription.expiresAt).toLocaleDateString(),
              })}
            </Text>
          )}
        </>
      ))}

      {/* Data */}
      {renderSection(i18n.language === 'ja' ? 'データ' : 'Data', (
        <>
          {renderRow(
            t('settings.export'),
            undefined,
            isPremium()
              ? () => navigation.navigate('ExportImport' as never)
              : undefined,
            true,
            !isPremium()
          )}
          {renderRow(
            t('settings.import'),
            undefined,
            isPremium()
              ? () => navigation.navigate('ExportImport' as never)
              : undefined,
            true,
            !isPremium()
          )}
        </>
      ))}

      {/* About */}
      {renderSection(i18n.language === 'ja' ? 'その他' : 'About', (
        <>
          {renderRow(
            t('settings.contact'),
            undefined,
            handleContact
          )}
          {renderRow(
            t('settings.privacy'),
            undefined,
            () => navigation.navigate('PrivacyPolicy')
          )}
          {renderRow(
            t('settings.terms'),
            undefined,
            () => navigation.navigate('TermsOfService')
          )}
          {renderRow(
            t('settings.version'),
            APP_VERSION
          )}
        </>
      ))}
    </ScrollView>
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
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  sectionContent: {
    backgroundColor: Colors.surface,
    marginHorizontal: 16,
    borderRadius: 12,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  rowDisabled: {
    opacity: 0.5,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  rowRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowLabel: {
    fontSize: 16,
    color: Colors.textPrimary,
  },
  rowLabelDisabled: {
    color: Colors.textSecondary,
  },
  rowValue: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginRight: 8,
  },
  rowArrow: {
    fontSize: 20,
    color: Colors.textLight,
  },
  premiumBadge: {
    fontSize: 10,
    fontWeight: '600',
    color: Colors.primary,
    backgroundColor: Colors.backgroundDark,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 8,
    overflow: 'hidden',
  },
  subscriptionExpiry: {
    fontSize: 12,
    color: Colors.textSecondary,
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
});

export default SettingsScreen;
