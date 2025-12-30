import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Share,
  Platform,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import DocumentPicker from 'react-native-document-picker';
import RNFS from 'react-native-fs';

import { Colors } from '../constants/colors';
import { useApp } from '../store/AppContext';
import { exportData, importData } from '../store/storage';

const ExportImportScreen: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { loadDiaries, loadSongHistory, loadSettings } = useApp();
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const data = exportData();
      const fileName = `melodiary_backup_${new Date().toISOString().split('T')[0]}.json`;

      if (Platform.OS === 'ios') {
        // Use Share on iOS
        await Share.share({
          message: data,
          title: fileName,
        });
      } else {
        // Save to Downloads on Android
        const path = `${RNFS.DownloadDirectoryPath}/${fileName}`;
        await RNFS.writeFile(path, data, 'utf8');
        Alert.alert(
          t('common.success'),
          i18n.language === 'ja'
            ? `バックアップを保存しました: ${fileName}`
            : `Backup saved: ${fileName}`
        );
      }
    } catch (error) {
      console.error('Export error:', error);
      Alert.alert(
        t('common.error'),
        i18n.language === 'ja'
          ? 'エクスポートに失敗しました'
          : 'Export failed'
      );
    } finally {
      setIsExporting(false);
    }
  };

  const handleImport = async () => {
    Alert.alert(
      t('common.confirm'),
      i18n.language === 'ja'
        ? '現在のデータが上書きされます。続けますか？'
        : 'This will overwrite your current data. Continue?',
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.confirm'),
          onPress: performImport,
        },
      ]
    );
  };

  const performImport = async () => {
    setIsImporting(true);
    try {
      const result = await DocumentPicker.pick({
        type: [DocumentPicker.types.json, DocumentPicker.types.allFiles],
      });

      const file = result[0];
      if (!file.uri) {
        throw new Error('No file selected');
      }

      const content = await RNFS.readFile(file.uri, 'utf8');
      const success = importData(content);

      if (success) {
        // Reload data in context
        loadDiaries();
        loadSongHistory();
        loadSettings();

        Alert.alert(
          t('common.success'),
          i18n.language === 'ja'
            ? 'データをインポートしました'
            : 'Data imported successfully'
        );
      } else {
        throw new Error('Import failed');
      }
    } catch (error: unknown) {
      if (DocumentPicker.isCancel(error as Error)) {
        // User cancelled
        return;
      }
      console.error('Import error:', error);
      Alert.alert(
        t('common.error'),
        i18n.language === 'ja'
          ? 'インポートに失敗しました。ファイルを確認してください。'
          : 'Import failed. Please check the file.'
      );
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        {i18n.language === 'ja' ? 'データ管理' : 'Data Management'}
      </Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          {i18n.language === 'ja' ? 'エクスポート' : 'Export'}
        </Text>
        <Text style={styles.description}>
          {i18n.language === 'ja'
            ? '日記と設定をJSON形式でバックアップします。写真は含まれません。'
            : 'Backup your diaries and settings in JSON format. Photos are not included.'}
        </Text>
        <TouchableOpacity
          style={[styles.button, isExporting && styles.buttonDisabled]}
          onPress={handleExport}
          disabled={isExporting}
        >
          {isExporting ? (
            <ActivityIndicator color={Colors.textOnPrimary} />
          ) : (
            <Text style={styles.buttonText}>
              {i18n.language === 'ja' ? 'エクスポート' : 'Export'}
            </Text>
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          {i18n.language === 'ja' ? 'インポート' : 'Import'}
        </Text>
        <Text style={styles.description}>
          {i18n.language === 'ja'
            ? 'バックアップファイルからデータを復元します。現在のデータは上書きされます。'
            : 'Restore data from a backup file. Your current data will be overwritten.'}
        </Text>
        <TouchableOpacity
          style={[styles.button, styles.buttonSecondary, isImporting && styles.buttonDisabled]}
          onPress={handleImport}
          disabled={isImporting}
        >
          {isImporting ? (
            <ActivityIndicator color={Colors.primary} />
          ) : (
            <Text style={[styles.buttonText, styles.buttonTextSecondary]}>
              {i18n.language === 'ja' ? 'インポート' : 'Import'}
            </Text>
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.noteSection}>
        <Text style={styles.noteTitle}>
          {i18n.language === 'ja' ? '注意事項' : 'Notes'}
        </Text>
        <Text style={styles.noteText}>
          {i18n.language === 'ja'
            ? '• エクスポートされるデータ: 日記、曲提案履歴、設定\n• 写真はエクスポートに含まれません\n• 定期的にバックアップを取ることをお勧めします'
            : '• Exported data: Diaries, song history, settings\n• Photos are not included in exports\n• We recommend backing up regularly'}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 24,
  },
  section: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
    marginBottom: 16,
  },
  button: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  buttonSecondary: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.textOnPrimary,
  },
  buttonTextSecondary: {
    color: Colors.primary,
  },
  noteSection: {
    marginTop: 8,
    padding: 16,
  },
  noteTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: 8,
  },
  noteText: {
    fontSize: 13,
    color: Colors.textLight,
    lineHeight: 20,
  },
});

export default ExportImportScreen;
