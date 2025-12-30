# MeloDiary

A music diary app that suggests songs based on your diary entries using AI.

## Features

- **Diary Writing**: Write diary entries with a rich text editor
- **AI Song Suggestions**: Get personalized song recommendations based on your diary content
- **Album Art Display**: View album artwork in calendar and history views
- **Music Preview**: Listen to 30-second song previews
- **Share to Music Services**: Open suggested songs in Spotify, Apple Music, or YouTube Music
- **Calendar & List Views**: Browse your diary entries in calendar grid or list format
- **Song History**: Track all your suggested songs
- **Bilingual Support**: Japanese and English
- **Password Lock**: Optional 4-digit PIN protection
- **Export/Import**: Backup and restore your data (Premium)

## Tech Stack

- React Native
- TypeScript
- React Navigation
- MMKV (Local Storage)
- react-native-track-player (Audio Preview)
- react-native-pell-rich-editor (Rich Text)
- i18next (Internationalization)
- Claude API (AI Song Suggestions)
- iTunes Search API (Album Art & Preview URLs)

## Getting Started

### Prerequisites

- Node.js >= 20
- React Native development environment set up
- Xcode (for iOS)
- Android Studio (for Android)

### Installation

1. Clone the repository
```bash
git clone https://github.com/your-username/MeloDiary.git
cd MeloDiary
```

2. Install dependencies
```bash
npm install
```

3. Install iOS dependencies
```bash
cd ios && pod install && cd ..
```

4. Set up environment variables
```bash
cp .env.example .env
# Edit .env and add your API keys
```

5. Run the app
```bash
# iOS
npm run ios

# Android
npm run android
```

## Environment Variables

Create a `.env` file in the root directory:

```
CLAUDE_API_KEY=your_claude_api_key_here
```

**Note**: In production, API calls should be made through a backend server to keep API keys secure.

## Project Structure

```
src/
├── components/       # Reusable components
├── constants/        # Colors, genres, etc.
├── i18n/            # Translations (ja, en)
├── navigation/      # React Navigation setup
├── screens/         # Screen components
├── services/        # API services (AI, iTunes)
├── store/           # State management (Context, MMKV)
└── types/           # TypeScript types
```

## Subscription Plans

### Free
- 1 AI suggestion per day (today only)
- Basic genre selection
- Calendar and list views

### Premium
- Unlimited AI suggestions
- Past date suggestions
- Sub-genre and era selection
- 2 retry attempts per suggestion
- Favorite artists preference
- Export/Import functionality
- Reminder notifications

## License

MIT

## Author

Your Name
