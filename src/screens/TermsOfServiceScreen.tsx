import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Colors } from '../constants/colors';

const TermsOfServiceScreen: React.FC = () => {
  const { i18n } = useTranslation();
  const isJapanese = i18n.language === 'ja';

  const contentJa = `
利用規約

最終更新日: 2024年1月1日

本利用規約（以下「本規約」）は、MeloDiary（以下「本アプリ」）の利用条件を定めるものです。本アプリをご利用いただく前に、本規約をよくお読みください。

1. サービスの内容

本アプリは以下のサービスを提供します：
- 日記の作成・保存
- AIによる曲提案
- 音楽ストリーミングサービスへの共有

2. 利用資格

- 本アプリは4歳以上のすべての方がご利用いただけます
- 未成年者は保護者の同意のもとでご利用ください

3. ユーザーの責任

ユーザーは以下について責任を負います：
- 正確な情報の提供
- パスワードの管理
- 本規約の遵守

4. 禁止事項

以下の行為は禁止されています：
- 違法な目的での使用
- 他者の権利を侵害する行為
- 本アプリの改変・リバースエンジニアリング
- 不正アクセスやハッキング

5. 知的財産権

- 本アプリおよびそのコンテンツの知的財産権は当社に帰属します
- ユーザーが作成した日記の著作権はユーザーに帰属します

6. サブスクリプション

6.1 料金
- 月額プラン: 350円
- 年額プラン: 3,500円

6.2 無料トライアル
- 1ヶ月間の無料トライアルを提供しています
- トライアル期間終了後、自動的に課金が開始されます

6.3 キャンセル
- いつでもキャンセル可能です
- キャンセル後も期間終了まで利用可能です
- 返金は行いません

7. 免責事項

- 本アプリは「現状のまま」提供されます
- AIによる曲提案の精度は保証されません
- サービスの中断や停止について責任を負いません
- データの損失について責任を負いません

8. サービスの変更・終了

- 予告なくサービスを変更・終了する場合があります
- 重要な変更がある場合は事前に通知します

9. 準拠法

本規約は日本法に準拠します。

10. 規約の変更

- 本規約は予告なく変更される場合があります
- 変更後も本アプリを継続利用することで、変更に同意したものとみなします

11. お問い合わせ

ご質問は以下までお問い合わせください：
support@melodiary.app
`;

  const contentEn = `
Terms of Service

Last Updated: January 1, 2024

These Terms of Service ("Terms") govern your use of MeloDiary ("the App"). Please read these Terms carefully before using the App.

1. Service Description

The App provides the following services:
- Diary creation and storage
- AI-powered song suggestions
- Sharing to music streaming services

2. Eligibility

- The App is available to all users aged 4 and above
- Minors should use the App with parental consent

3. User Responsibilities

Users are responsible for:
- Providing accurate information
- Managing their password
- Complying with these Terms

4. Prohibited Activities

The following activities are prohibited:
- Use for illegal purposes
- Infringing on others' rights
- Modifying or reverse engineering the App
- Unauthorized access or hacking

5. Intellectual Property

- Intellectual property rights of the App belong to us
- Copyright of user-created diaries belongs to the user

6. Subscription

6.1 Pricing
- Monthly plan: $2.99
- Yearly plan: $29.99

6.2 Free Trial
- We offer a 1-month free trial
- Billing begins automatically after the trial period

6.3 Cancellation
- You may cancel at any time
- Service continues until the end of the billing period
- No refunds are provided

7. Disclaimer

- The App is provided "as is"
- AI song suggestion accuracy is not guaranteed
- We are not responsible for service interruptions
- We are not responsible for data loss

8. Service Changes

- We may change or discontinue the service without notice
- Significant changes will be communicated in advance

9. Governing Law

These Terms are governed by the laws of Japan.

10. Changes to Terms

- These Terms may be updated without notice
- Continued use of the App constitutes acceptance of changes

11. Contact Us

For questions, please contact:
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

export default TermsOfServiceScreen;
