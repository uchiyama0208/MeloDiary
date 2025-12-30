import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';

import { RootStackParamList, MainTabParamList } from './types';
import { Colors } from '../constants/colors';
import { useApp } from '../store/AppContext';

// Screens (will be implemented)
import SplashScreen from '../screens/SplashScreen';
import PasswordScreen from '../screens/PasswordScreen';
import CalendarScreen from '../screens/CalendarScreen';
import HistoryScreen from '../screens/HistoryScreen';
import DiaryEditScreen from '../screens/DiaryEditScreen';
import DiaryDetailScreen from '../screens/DiaryDetailScreen';
import SongSuggestionScreen from '../screens/SongSuggestionScreen';
import SettingsScreen from '../screens/SettingsScreen';
import GenreSettingsScreen from '../screens/GenreSettingsScreen';
import FavoriteArtistsScreen from '../screens/FavoriteArtistsScreen';
import SubscriptionScreen from '../screens/SubscriptionScreen';
import PasswordSettingsScreen from '../screens/PasswordSettingsScreen';
import PrivacyPolicyScreen from '../screens/PrivacyPolicyScreen';
import TermsOfServiceScreen from '../screens/TermsOfServiceScreen';
import ExportImportScreen from '../screens/ExportImportScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

// Tab bar icons
const CalendarIcon = ({ focused }: { focused: boolean }) => (
  <View style={styles.iconContainer}>
    <Text style={[styles.icon, focused && styles.iconFocused]}>📅</Text>
  </View>
);

const HistoryIcon = ({ focused }: { focused: boolean }) => (
  <View style={styles.iconContainer}>
    <Text style={[styles.icon, focused && styles.iconFocused]}>🎵</Text>
  </View>
);

// Main tab navigator
const MainTabNavigator = () => {
  const { t } = useTranslation();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: Colors.surface,
          borderTopColor: Colors.border,
          height: 85,
          paddingTop: 10,
          paddingBottom: 25,
        },
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textSecondary,
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
        },
      }}
    >
      <Tab.Screen
        name="Calendar"
        component={CalendarScreen}
        options={{
          tabBarLabel: t('nav.calendar'),
          tabBarIcon: CalendarIcon,
        }}
      />
      <Tab.Screen
        name="History"
        component={HistoryScreen}
        options={{
          tabBarLabel: t('nav.history'),
          tabBarIcon: HistoryIcon,
        }}
      />
    </Tab.Navigator>
  );
};

// Root stack navigator
const AppNavigator = () => {
  const { isAuthenticated, isLoading, settings } = useApp();

  if (isLoading) {
    return <SplashScreen />;
  }

  const needsPassword = settings.password && !isAuthenticated;

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: {
            backgroundColor: Colors.background,
          },
          headerTintColor: Colors.textPrimary,
          headerTitleStyle: {
            fontWeight: '600',
          },
          headerShadowVisible: false,
          contentStyle: {
            backgroundColor: Colors.background,
          },
        }}
      >
        {needsPassword ? (
          <Stack.Screen
            name="Password"
            component={PasswordScreen}
            options={{ headerShown: false }}
          />
        ) : (
          <>
            <Stack.Screen
              name="Main"
              component={MainTabNavigator}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="DiaryEdit"
              component={DiaryEditScreen}
              options={{
                headerTitle: '',
                presentation: 'modal',
              }}
            />
            <Stack.Screen
              name="DiaryDetail"
              component={DiaryDetailScreen}
              options={{
                headerTitle: '',
                headerTransparent: true,
              }}
            />
            <Stack.Screen
              name="SongSuggestion"
              component={SongSuggestionScreen}
              options={{
                headerShown: false,
                presentation: 'fullScreenModal',
              }}
            />
            <Stack.Screen
              name="Settings"
              component={SettingsScreen}
              options={({ }) => ({
                headerTitle: '',
              })}
            />
            <Stack.Screen
              name="GenreSettings"
              component={GenreSettingsScreen}
              options={{
                headerTitle: '',
              }}
            />
            <Stack.Screen
              name="FavoriteArtists"
              component={FavoriteArtistsScreen}
              options={{
                headerTitle: '',
              }}
            />
            <Stack.Screen
              name="Subscription"
              component={SubscriptionScreen}
              options={{
                headerTitle: '',
                presentation: 'modal',
              }}
            />
            <Stack.Screen
              name="PasswordSettings"
              component={PasswordSettingsScreen}
              options={{
                headerTitle: '',
              }}
            />
            <Stack.Screen
              name="PrivacyPolicy"
              component={PrivacyPolicyScreen}
              options={{
                headerTitle: '',
              }}
            />
            <Stack.Screen
              name="TermsOfService"
              component={TermsOfServiceScreen}
              options={{
                headerTitle: '',
              }}
            />
            <Stack.Screen
              name="ExportImport"
              component={ExportImportScreen}
              options={{
                headerTitle: '',
              }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: 24,
    opacity: 0.6,
  },
  iconFocused: {
    opacity: 1,
  },
});

export default AppNavigator;
