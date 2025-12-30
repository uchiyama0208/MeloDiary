export default {
  // Common
  common: {
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    edit: 'Edit',
    done: 'Done',
    back: 'Back',
    next: 'Next',
    retry: 'Retry',
    close: 'Close',
    confirm: 'Confirm',
    yes: 'Yes',
    no: 'No',
    ok: 'OK',
    success: 'Success',
    error: 'Error',
    loading: 'Loading...',
    noData: 'No data',
  },

  // Navigation
  nav: {
    calendar: 'Calendar',
    list: 'List',
    history: 'History',
    settings: 'Settings',
  },

  // Calendar Screen
  calendar: {
    title: 'MeloDiary',
    today: 'Today',
    newEntry: 'New Entry',
  },

  // Diary
  diary: {
    title: 'Diary',
    placeholder: 'Write about your day...',
    minLength: 'Minimum 10 characters required',
    maxLength: 'Maximum 1000 characters',
    addPhoto: 'Add Photo',
    suggestSong: 'Suggest a Song',
    noSong: 'No song yet',
    editDiary: 'Edit Diary',
    deleteDiary: 'Delete Diary',
    deleteConfirm: 'Are you sure you want to delete this diary?',
    characterCount: '{{current}} / {{max}} characters',
  },

  // Song Suggestion
  song: {
    suggesting: 'Finding the perfect song...',
    suggested: 'Recommended for you',
    reason: 'Why this song',
    playPreview: 'Play Preview',
    stopPreview: 'Stop',
    shareOn: 'Listen on {{service}}',
    notFound: 'This song was not found on {{service}}. Please try another service.',
    retry: 'Try Again',
    retryCount: 'Retries remaining: {{count}}',
    noRetryLeft: 'No retries remaining',
    dailyLimitReached: 'Daily AI suggestion limit reached',
    pastDateLimit: 'Premium required for past date suggestions',
  },

  // History
  history: {
    title: 'Suggestion History',
    empty: 'No songs suggested yet',
    deleteConfirm: 'Remove this song from history?',
  },

  // Settings
  settings: {
    title: 'Settings',
    language: 'Language',
    languageSystem: 'Follow system',
    password: 'Password',
    passwordSet: 'Set Password',
    passwordChange: 'Change Password',
    passwordRemove: 'Remove Password',
    passwordDescription: '4-digit PIN',
    genre: 'Genre Settings',
    genreDefault: 'Default Genre',
    genreSubGenre: 'Sub-genre',
    genreEra: 'Era',
    genreMajorMinor: 'Major / Minor',
    genreCustom: 'Custom Genre',
    genreCustomPlaceholder: 'Enter custom genre',
    favoriteArtists: 'Favorite Artists',
    favoriteArtistsAdd: 'Add Artist',
    favoriteArtistsPlaceholder: 'Enter artist name',
    notification: 'Notifications',
    notificationEnable: 'Reminder Notification',
    notificationTime: 'Notification Time',
    notificationPremium: 'Premium feature',
    export: 'Export',
    import: 'Import',
    exportImportPremium: 'Premium feature',
    exportSuccess: 'Export completed',
    importSuccess: 'Import completed',
    importConfirm: 'Overwrite current data and import?',
    subscription: 'Subscription',
    subscriptionManage: 'Manage Subscription',
    subscriptionRestore: 'Restore Purchase',
    subscriptionRestored: 'Purchase restored',
    contact: 'Contact Us',
    privacy: 'Privacy Policy',
    terms: 'Terms of Service',
    version: 'Version',
  },

  // Subscription
  subscription: {
    free: 'Free',
    premium: 'Premium',
    monthly: 'Monthly Plan',
    yearly: 'Yearly Plan',
    monthlyPrice: '$2.99 / month',
    yearlyPrice: '$29.99 / year',
    yearlySave: 'Save ~17%',
    trial: '1 Month Free Trial',
    features: 'Premium Features',
    featureUnlimitedSuggestions: 'AI suggestions for past dates',
    featureRetry: 'Up to 2 retries',
    featureSubGenre: 'Sub-genre selection',
    featureEra: 'Era selection',
    featureCustomGenre: 'Custom genre input',
    featureNotification: 'Reminder notifications',
    featureExportImport: 'Export / Import',
    subscribe: 'Subscribe',
    current: 'Current Plan',
    expiresAt: 'Expires: {{date}}',
  },

  // Password
  password: {
    enter: 'Enter Password',
    set: 'Set Password',
    confirm: 'Confirm Password',
    incorrect: 'Incorrect password',
    mismatch: 'Passwords do not match',
    success: 'Password set successfully',
    removed: 'Password removed',
  },

  // Review prompt
  review: {
    title: 'Are you enjoying MeloDiary?',
    yes: 'Yes',
    no: 'No',
    rateApp: 'Rate the App',
  },

  // Errors
  errors: {
    network: 'Network error occurred',
    unknown: 'An unexpected error occurred',
    suggestionFailed: 'Failed to suggest a song',
  },
};
