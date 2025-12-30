import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Image,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { RichEditor, RichToolbar, actions } from 'react-native-pell-rich-editor';
import { launchImageLibrary, Asset } from 'react-native-image-picker';
import { format } from 'date-fns';
import { ja, enUS } from 'date-fns/locale';
import { v4 as uuidv4 } from 'uuid';

import { Colors } from '../constants/colors';
import { useApp } from '../store/AppContext';
import { DiaryEntry } from '../types';
import { RootStackParamList, RootStackScreenProps } from '../navigation/types';

const MIN_CHARS = 10;
const MAX_CHARS = 1000;

type DiaryEditRouteProp = RouteProp<RootStackParamList, 'DiaryEdit'>;

const DiaryEditScreen: React.FC = () => {
  const { t, i18n } = useTranslation();
  const navigation = useNavigation<RootStackScreenProps<'DiaryEdit'>['navigation']>();
  const route = useRoute<DiaryEditRouteProp>();
  const { date, diaryId } = route.params;

  const { getDiaryByDate, saveDiary, canSuggestToday, isPremium } = useApp();

  const editorRef = useRef<RichEditor>(null);
  const [content, setContent] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [charCount, setCharCount] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const [existingDiary, setExistingDiary] = useState<DiaryEntry | null>(null);

  const locale = i18n.language === 'ja' ? ja : enUS;
  const dateObj = new Date(date);

  useEffect(() => {
    if (diaryId) {
      const diary = getDiaryByDate(date);
      if (diary) {
        setExistingDiary(diary);
        setContent(diary.content);
        setPhotos(diary.photos || []);
        setIsEditing(true);
        // Count characters excluding HTML tags
        const plainText = diary.content.replace(/<[^>]*>/g, '');
        setCharCount(plainText.length);
      }
    }
  }, [date, diaryId, getDiaryByDate]);

  const handleContentChange = (html: string) => {
    setContent(html);
    // Count characters excluding HTML tags
    const plainText = html.replace(/<[^>]*>/g, '');
    setCharCount(plainText.length);
  };

  const handleAddPhoto = async () => {
    const result = await launchImageLibrary({
      mediaType: 'photo',
      quality: 0.8,
      selectionLimit: 0, // Unlimited
    });

    if (result.assets) {
      const newPhotos = result.assets
        .filter((asset): asset is Asset & { uri: string } => !!asset.uri)
        .map((asset) => asset.uri);
      setPhotos([...photos, ...newPhotos]);
    }
  };

  const handleRemovePhoto = (index: number) => {
    const newPhotos = [...photos];
    newPhotos.splice(index, 1);
    setPhotos(newPhotos);
  };

  const handleInsertPhoto = (uri: string) => {
    editorRef.current?.insertImage(uri);
  };

  const canSave = charCount >= MIN_CHARS && charCount <= MAX_CHARS;

  const handleSave = () => {
    if (!canSave) {
      if (charCount < MIN_CHARS) {
        Alert.alert(t('common.error'), t('diary.minLength'));
      } else {
        Alert.alert(t('common.error'), t('diary.maxLength'));
      }
      return;
    }

    const now = new Date().toISOString();
    const diary: DiaryEntry = {
      id: existingDiary?.id || uuidv4(),
      date,
      content,
      photos,
      song: existingDiary?.song,
      createdAt: existingDiary?.createdAt || now,
      updatedAt: now,
    };

    saveDiary(diary);

    // Check if we should navigate to song suggestion
    if (!existingDiary?.song) {
      const isToday = date === format(new Date(), 'yyyy-MM-dd');
      const canSuggest = isToday || isPremium();

      if (canSuggest && canSuggestToday()) {
        navigation.replace('SongSuggestion', { diaryId: diary.id });
        return;
      }
    }

    navigation.goBack();
  };

  const handleCancel = () => {
    if (content !== (existingDiary?.content || '')) {
      Alert.alert(
        t('common.confirm'),
        i18n.language === 'ja' ? '変更を破棄しますか？' : 'Discard changes?',
        [
          { text: t('common.cancel'), style: 'cancel' },
          {
            text: t('common.yes'),
            style: 'destructive',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } else {
      navigation.goBack();
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleCancel} style={styles.headerButton}>
          <Text style={styles.cancelText}>{t('common.cancel')}</Text>
        </TouchableOpacity>
        <Text style={styles.dateText}>
          {format(dateObj, i18n.language === 'ja' ? 'M月d日 (EEE)' : 'EEE, MMM d', { locale })}
        </Text>
        <TouchableOpacity
          onPress={handleSave}
          style={[styles.headerButton, !canSave && styles.headerButtonDisabled]}
          disabled={!canSave}
        >
          <Text style={[styles.saveText, !canSave && styles.saveTextDisabled]}>
            {t('common.save')}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} keyboardShouldPersistTaps="handled">
        {/* Rich Editor */}
        <View style={styles.editorContainer}>
          <RichEditor
            ref={editorRef}
            style={styles.editor}
            initialContentHTML={content}
            onChange={handleContentChange}
            placeholder={t('diary.placeholder')}
            editorStyle={{
              backgroundColor: Colors.surface,
              color: Colors.textPrimary,
              placeholderColor: Colors.textLight,
              contentCSSText: `
                font-size: 16px;
                line-height: 1.6;
                padding: 16px;
              `,
            }}
          />
        </View>

        {/* Character count */}
        <View style={styles.charCountContainer}>
          <Text
            style={[
              styles.charCountText,
              charCount < MIN_CHARS && styles.charCountError,
              charCount > MAX_CHARS && styles.charCountError,
            ]}
          >
            {t('diary.characterCount', { current: charCount, max: MAX_CHARS })}
          </Text>
        </View>

        {/* Photo gallery */}
        {photos.length > 0 && (
          <View style={styles.photoGallery}>
            <Text style={styles.sectionTitle}>
              {i18n.language === 'ja' ? '写真' : 'Photos'}
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {photos.map((uri, index) => (
                <View key={index} style={styles.photoContainer}>
                  <Image source={{ uri }} style={styles.photo} />
                  <TouchableOpacity
                    style={styles.photoInsertButton}
                    onPress={() => handleInsertPhoto(uri)}
                  >
                    <Text style={styles.photoInsertText}>+</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.photoDeleteButton}
                    onPress={() => handleRemovePhoto(index)}
                  >
                    <Text style={styles.photoDeleteText}>×</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>
          </View>
        )}
      </ScrollView>

      {/* Toolbar */}
      <View style={styles.toolbarContainer}>
        <RichToolbar
          editor={editorRef}
          style={styles.toolbar}
          iconTint={Colors.textSecondary}
          selectedIconTint={Colors.primary}
          actions={[
            actions.setBold,
            actions.setItalic,
            actions.setUnderline,
            actions.heading1,
            actions.insertBulletsList,
            actions.insertOrderedList,
          ]}
        />
        <TouchableOpacity style={styles.addPhotoButton} onPress={handleAddPhoto}>
          <Text style={styles.addPhotoText}>📷 {t('diary.addPhoto')}</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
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
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    backgroundColor: Colors.background,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  headerButtonDisabled: {
    opacity: 0.5,
  },
  cancelText: {
    fontSize: 16,
    color: Colors.textSecondary,
  },
  saveText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.primary,
  },
  saveTextDisabled: {
    color: Colors.textLight,
  },
  dateText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  scrollView: {
    flex: 1,
  },
  editorContainer: {
    minHeight: 300,
    backgroundColor: Colors.surface,
    margin: 16,
    borderRadius: 12,
    overflow: 'hidden',
  },
  editor: {
    flex: 1,
    minHeight: 300,
  },
  charCountContainer: {
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  charCountText: {
    fontSize: 12,
    color: Colors.textLight,
    textAlign: 'right',
  },
  charCountError: {
    color: Colors.error,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: 12,
  },
  photoGallery: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  photoContainer: {
    marginRight: 12,
    position: 'relative',
  },
  photo: {
    width: 100,
    height: 100,
    borderRadius: 8,
  },
  photoInsertButton: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoInsertText: {
    fontSize: 18,
    color: Colors.textOnPrimary,
    fontWeight: '600',
  },
  photoDeleteButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoDeleteText: {
    fontSize: 16,
    color: Colors.textOnPrimary,
    fontWeight: '600',
  },
  toolbarContainer: {
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingBottom: 20,
  },
  toolbar: {
    backgroundColor: Colors.surface,
    borderTopWidth: 0,
  },
  addPhotoButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginHorizontal: 16,
    backgroundColor: Colors.background,
    borderRadius: 8,
    alignItems: 'center',
  },
  addPhotoText: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: '500',
  },
});

export default DiaryEditScreen;
