import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';

import { Colors } from '../constants/colors';
import { useApp } from '../store/AppContext';

type Mode = 'set' | 'change' | 'remove' | 'verify';

const PasswordSettingsScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const { settings, updateSettings } = useApp();

  const hasPassword = !!settings.password;
  const [mode, setMode] = useState<Mode>(hasPassword ? 'verify' : 'set');
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [error, setError] = useState('');

  const resetInputs = () => {
    setCurrentPin('');
    setNewPin('');
    setConfirmPin('');
    setError('');
  };

  const handleVerify = () => {
    if (currentPin === settings.password) {
      resetInputs();
      // Show options after verification
      Alert.alert(
        t('settings.password'),
        undefined,
        [
          {
            text: t('settings.passwordChange'),
            onPress: () => setMode('change'),
          },
          {
            text: t('settings.passwordRemove'),
            style: 'destructive',
            onPress: () => setMode('remove'),
          },
          { text: t('common.cancel'), style: 'cancel' },
        ]
      );
    } else {
      setError(t('password.incorrect'));
      setCurrentPin('');
    }
  };

  const handleSetPassword = () => {
    if (newPin.length !== 4) {
      setError(t('settings.passwordDescription'));
      return;
    }

    if (newPin !== confirmPin) {
      setError(t('password.mismatch'));
      return;
    }

    updateSettings({ password: newPin });
    Alert.alert(t('common.ok'), t('password.success'));
    navigation.goBack();
  };

  const handleChangePassword = () => {
    if (newPin.length !== 4) {
      setError(t('settings.passwordDescription'));
      return;
    }

    if (newPin !== confirmPin) {
      setError(t('password.mismatch'));
      return;
    }

    updateSettings({ password: newPin });
    Alert.alert(t('common.ok'), t('password.success'));
    navigation.goBack();
  };

  const handleRemovePassword = () => {
    updateSettings({ password: undefined });
    Alert.alert(t('common.ok'), t('password.removed'));
    navigation.goBack();
  };

  const renderPinInput = (
    label: string,
    value: string,
    onChange: (text: string) => void
  ) => (
    <View style={styles.inputGroup}>
      <Text style={styles.inputLabel}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={(text) => {
          if (text.length <= 4 && /^\d*$/.test(text)) {
            onChange(text);
            setError('');
          }
        }}
        keyboardType="number-pad"
        maxLength={4}
        secureTextEntry
        placeholder="••••"
        placeholderTextColor={Colors.textLight}
      />
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t('settings.password')}</Text>

      {mode === 'verify' && hasPassword && (
        <>
          {renderPinInput(
            t('password.enter'),
            currentPin,
            setCurrentPin
          )}
          <TouchableOpacity
            style={[styles.button, currentPin.length !== 4 && styles.buttonDisabled]}
            onPress={handleVerify}
            disabled={currentPin.length !== 4}
          >
            <Text style={styles.buttonText}>{t('common.next')}</Text>
          </TouchableOpacity>
        </>
      )}

      {mode === 'set' && (
        <>
          <Text style={styles.description}>{t('settings.passwordDescription')}</Text>
          {renderPinInput(t('password.set'), newPin, setNewPin)}
          {renderPinInput(t('password.confirm'), confirmPin, setConfirmPin)}
          <TouchableOpacity
            style={[
              styles.button,
              (newPin.length !== 4 || confirmPin.length !== 4) && styles.buttonDisabled,
            ]}
            onPress={handleSetPassword}
            disabled={newPin.length !== 4 || confirmPin.length !== 4}
          >
            <Text style={styles.buttonText}>{t('common.save')}</Text>
          </TouchableOpacity>
        </>
      )}

      {mode === 'change' && (
        <>
          <Text style={styles.description}>{t('settings.passwordDescription')}</Text>
          {renderPinInput(t('password.set'), newPin, setNewPin)}
          {renderPinInput(t('password.confirm'), confirmPin, setConfirmPin)}
          <TouchableOpacity
            style={[
              styles.button,
              (newPin.length !== 4 || confirmPin.length !== 4) && styles.buttonDisabled,
            ]}
            onPress={handleChangePassword}
            disabled={newPin.length !== 4 || confirmPin.length !== 4}
          >
            <Text style={styles.buttonText}>{t('common.save')}</Text>
          </TouchableOpacity>
        </>
      )}

      {mode === 'remove' && (
        <>
          <Text style={styles.description}>
            {t('settings.passwordRemove')}
          </Text>
          <TouchableOpacity
            style={[styles.button, styles.buttonDanger]}
            onPress={handleRemovePassword}
          >
            <Text style={styles.buttonText}>{t('settings.passwordRemove')}</Text>
          </TouchableOpacity>
        </>
      )}

      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.textPrimary,
    paddingTop: 20,
    paddingBottom: 24,
  },
  description: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 24,
    lineHeight: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.textSecondary,
    marginBottom: 8,
  },
  input: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    fontSize: 24,
    color: Colors.textPrimary,
    textAlign: 'center',
    letterSpacing: 8,
  },
  button: {
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 12,
  },
  buttonDisabled: {
    backgroundColor: Colors.placeholder,
  },
  buttonDanger: {
    backgroundColor: Colors.error,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.textOnPrimary,
  },
  errorText: {
    fontSize: 14,
    color: Colors.error,
    textAlign: 'center',
    marginTop: 16,
  },
});

export default PasswordSettingsScreen;
