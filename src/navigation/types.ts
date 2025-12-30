import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CompositeScreenProps, NavigatorScreenParams } from '@react-navigation/native';

// Root stack params
export type RootStackParamList = {
  Splash: undefined;
  Password: undefined;
  Main: NavigatorScreenParams<MainTabParamList>;
  DiaryEdit: { date: string; diaryId?: string };
  DiaryDetail: { date: string };
  SongSuggestion: { diaryId: string };
  Settings: undefined;
  GenreSettings: undefined;
  FavoriteArtists: undefined;
  Subscription: undefined;
  PasswordSettings: undefined;
  NotificationSettings: undefined;
  ExportImport: undefined;
  PrivacyPolicy: undefined;
  TermsOfService: undefined;
};

// Main tab params
export type MainTabParamList = {
  Calendar: undefined;
  History: undefined;
};

// Screen props types
export type RootStackScreenProps<T extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, T>;

export type MainTabScreenProps<T extends keyof MainTabParamList> =
  CompositeScreenProps<
    BottomTabScreenProps<MainTabParamList, T>,
    NativeStackScreenProps<RootStackParamList>
  >;

// Declare global navigation types
declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
