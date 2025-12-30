import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Colors } from '../constants/colors';

const PrivacyPolicyScreen: React.FC = () => {
  const { i18n } = useTranslation();
  const isJapanese = i18n.language === 'ja';

  const contentJa = `
プライバシーポリシー

最終更新日: 2024年1月1日

MeloDiary（以下「本アプリ」）は、ユーザーのプライバシーを尊重し、個人情報の保護に努めています。本プライバシーポリシーは、本アプリがどのように情報を収集、使用、保護するかについて説明します。

1. 収集する情報

1.1 ユーザーが提供する情報
- 日記の内容（テキスト、写真）
- ジャンル設定
- お気に入りアーティスト
- パスワード（設定した場合）

1.2 自動的に収集される情報
- 本アプリは、分析ツールやトラッキングツールを使用していません
- 本アプリは、ユーザーの位置情報を収集しません

2. 情報の保存

- すべてのデータはユーザーの端末内にのみ保存されます
- サーバーへのデータ送信は行いません（AI曲提案時のテキスト送信を除く）
- エクスポート機能を使用した場合、データはユーザーが選択した場所に保存されます

3. 情報の使用

収集した情報は以下の目的で使用されます：
- 日記の保存と表示
- AIによる曲提案（日記の内容をAI APIに送信します）
- ユーザー設定の保存

4. 第三者への情報提供

- AI曲提案機能を使用する際、日記の内容がAI APIプロバイダー（Anthropic等）に送信されます
- その他の第三者への情報提供は行いません

5. データの削除

- ユーザーは、アプリ内から日記やデータを削除できます
- アプリをアンインストールすると、すべてのデータが削除されます

6. セキュリティ

- パスワード機能により、アプリへのアクセスを制限できます
- データは端末内に暗号化されて保存されます

7. お子様のプライバシー

- 本アプリは4歳以上のすべての年齢層を対象としています
- 13歳未満のお子様の個人情報を意図的に収集することはありません

8. プライバシーポリシーの変更

- 本ポリシーは予告なく変更される場合があります
- 重要な変更がある場合は、アプリ内で通知します

9. お問い合わせ

プライバシーに関するご質問は、以下までお問い合わせください：
support@melodiary.app
`;

  const contentEn = `
Privacy Policy

Last Updated: January 1, 2024

MeloDiary ("the App") respects your privacy and is committed to protecting your personal information. This Privacy Policy explains how the App collects, uses, and protects your information.

1. Information We Collect

1.1 Information You Provide
- Diary content (text, photos)
- Genre settings
- Favorite artists
- Password (if set)

1.2 Automatically Collected Information
- The App does not use any analytics or tracking tools
- The App does not collect location data

2. Data Storage

- All data is stored locally on your device only
- No data is transmitted to servers (except diary text for AI song suggestions)
- When using the export feature, data is saved to a location you choose

3. Use of Information

The information collected is used for:
- Storing and displaying your diary entries
- AI-powered song suggestions (diary content is sent to AI API)
- Saving your preferences

4. Third-Party Sharing

- When using the AI song suggestion feature, diary content is sent to AI API providers (such as Anthropic)
- No other information is shared with third parties

5. Data Deletion

- You can delete diaries and data within the app
- Uninstalling the app will delete all data

6. Security

- Password feature allows you to restrict access to the app
- Data is stored encrypted on your device

7. Children's Privacy

- The App is intended for all ages 4+
- We do not knowingly collect personal information from children under 13

8. Changes to This Policy

- This policy may be updated without notice
- Significant changes will be notified within the app

9. Contact Us

For privacy-related questions, please contact:
support@melodiary.app
`;

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.content}>{isJapanese ? contentJa : contentEn}</Text>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingHorizontal: 20,
  },
  content: {
    fontSize: 14,
    color: Colors.textPrimary,
    lineHeight: 24,
    paddingTop: 20,
    paddingBottom: 40,
  },
});

export default PrivacyPolicyScreen;
