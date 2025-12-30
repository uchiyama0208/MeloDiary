export default {
  // Common
  common: {
    save: '保存',
    cancel: 'キャンセル',
    delete: '削除',
    edit: '編集',
    done: '完了',
    back: '戻る',
    next: '次へ',
    retry: 'リトライ',
    close: '閉じる',
    confirm: '確認',
    yes: 'はい',
    no: 'いいえ',
    ok: 'OK',
    success: '成功',
    error: 'エラー',
    loading: '読み込み中...',
    noData: 'データがありません',
  },

  // Navigation
  nav: {
    calendar: 'カレンダー',
    list: 'リスト',
    history: '履歴',
    settings: '設定',
  },

  // Calendar Screen
  calendar: {
    title: 'MeloDiary',
    today: '今日',
    newEntry: '新しい日記',
  },

  // Diary
  diary: {
    title: '日記',
    placeholder: '今日の出来事を書いてみましょう...',
    minLength: '最低10文字必要です',
    maxLength: '最大1000文字まで',
    addPhoto: '写真を追加',
    suggestSong: '曲を提案する',
    noSong: 'まだ曲がありません',
    editDiary: '日記を編集',
    deleteDiary: '日記を削除',
    deleteConfirm: 'この日記を削除してもよいですか？',
    characterCount: '{{current}} / {{max}} 文字',
  },

  // Song Suggestion
  song: {
    suggesting: '曲を選んでいます...',
    suggested: 'あなたにおすすめの曲',
    reason: '選曲理由',
    playPreview: 'プレビュー再生',
    stopPreview: '停止',
    shareOn: '{{service}}で聴く',
    notFound: 'この曲は{{service}}で見つかりませんでした。他のサービスをお試しください。',
    retry: 'もう一度提案',
    retryCount: '残りやり直し回数: {{count}}回',
    noRetryLeft: 'やり直し回数を使い切りました',
    dailyLimitReached: '本日のAI提案回数に達しました',
    pastDateLimit: 'この日付への提案は有料版が必要です',
  },

  // History
  history: {
    title: '提案履歴',
    empty: 'まだ提案された曲がありません',
    deleteConfirm: 'この曲を履歴から削除しますか？',
  },

  // Settings
  settings: {
    title: '設定',
    language: '言語',
    languageSystem: '端末設定に従う',
    password: 'パスワード',
    passwordSet: 'パスワードを設定',
    passwordChange: 'パスワードを変更',
    passwordRemove: 'パスワードを解除',
    passwordDescription: '4桁の数字で設定',
    genre: 'ジャンル設定',
    genreDefault: 'デフォルトジャンル',
    genreSubGenre: 'サブジャンル',
    genreEra: '世代',
    genreMajorMinor: 'メジャー / マイナー',
    genreCustom: 'カスタムジャンル',
    genreCustomPlaceholder: '自由にジャンルを入力',
    favoriteArtists: 'お気に入りアーティスト',
    favoriteArtistsAdd: 'アーティストを追加',
    favoriteArtistsPlaceholder: 'アーティスト名を入力',
    notification: '通知',
    notificationEnable: 'リマインダー通知',
    notificationTime: '通知時刻',
    notificationPremium: '有料版でのみ利用可能',
    export: 'エクスポート',
    import: 'インポート',
    exportImportPremium: '有料版でのみ利用可能',
    exportSuccess: 'エクスポートが完了しました',
    importSuccess: 'インポートが完了しました',
    importConfirm: '現在のデータを上書きしてインポートしますか？',
    subscription: 'サブスクリプション',
    subscriptionManage: 'サブスクリプション管理',
    subscriptionRestore: '購入を復元',
    subscriptionRestored: '購入を復元しました',
    contact: 'お問い合わせ',
    privacy: 'プライバシーポリシー',
    terms: '利用規約',
    version: 'バージョン',
  },

  // Subscription
  subscription: {
    free: '無料版',
    premium: 'プレミアム',
    monthly: '月額プラン',
    yearly: '年額プラン',
    monthlyPrice: '¥350 / 月',
    yearlyPrice: '¥3,500 / 年',
    yearlySave: '約17%お得',
    trial: '1ヶ月無料トライアル',
    features: 'プレミアム機能',
    featureUnlimitedSuggestions: '日をまたいでもAI提案可能',
    featureRetry: 'やり直し2回まで',
    featureSubGenre: 'サブジャンル選択',
    featureEra: '世代選択',
    featureCustomGenre: 'カスタムジャンル入力',
    featureNotification: 'リマインダー通知',
    featureExportImport: 'エクスポート / インポート',
    subscribe: '購読する',
    current: '現在のプラン',
    expiresAt: '有効期限: {{date}}',
  },

  // Password
  password: {
    enter: 'パスワードを入力',
    set: 'パスワードを設定',
    confirm: 'パスワードを確認',
    incorrect: 'パスワードが正しくありません',
    mismatch: 'パスワードが一致しません',
    success: 'パスワードを設定しました',
    removed: 'パスワードを解除しました',
  },

  // Review prompt
  review: {
    title: 'MeloDiaryを気に入っていただけましたか？',
    yes: 'はい',
    no: 'いいえ',
    rateApp: 'アプリを評価する',
  },

  // Errors
  errors: {
    network: 'ネットワークエラーが発生しました',
    unknown: '予期せぬエラーが発生しました',
    suggestionFailed: '曲の提案に失敗しました',
  },
};
