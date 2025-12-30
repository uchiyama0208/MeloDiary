import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';

import { Colors } from '../constants/colors';
import { useApp } from '../store/AppContext';

const SubscriptionScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const { subscription, updateSubscription, isPremium } = useApp();
  const [isLoading, setIsLoading] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'yearly'>('yearly');

  const handleSubscribe = async () => {
    setIsLoading(true);
    try {
      // TODO: Implement actual IAP
      // For now, simulate subscription
      const expiresAt = new Date();
      expiresAt.setMonth(expiresAt.getMonth() + (selectedPlan === 'yearly' ? 12 : 1));

      updateSubscription({
        isSubscribed: true,
        plan: selectedPlan,
        expiresAt: expiresAt.toISOString(),
        isTrialPeriod: true,
      });

      Alert.alert(t('common.ok'), t('settings.subscriptionRestored'));
      navigation.goBack();
    } catch (error) {
      Alert.alert(t('common.error'), t('errors.unknown'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleRestore = async () => {
    setIsLoading(true);
    try {
      // TODO: Implement actual restore
      Alert.alert(t('common.ok'), t('settings.subscriptionRestored'));
    } catch (error) {
      Alert.alert(t('common.error'), t('errors.unknown'));
    } finally {
      setIsLoading(false);
    }
  };

  const features = [
    t('subscription.featureUnlimitedSuggestions'),
    t('subscription.featureRetry'),
    t('subscription.featureSubGenre'),
    t('subscription.featureEra'),
    t('subscription.featureCustomGenre'),
    t('subscription.featureNotification'),
    t('subscription.featureExportImport'),
  ];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>MeloDiary</Text>
        <Text style={styles.subtitle}>{t('subscription.premium')}</Text>
      </View>

      {isPremium() ? (
        <View style={styles.currentPlan}>
          <Text style={styles.currentPlanLabel}>{t('subscription.current')}</Text>
          <Text style={styles.currentPlanValue}>
            {subscription.plan === 'yearly'
              ? t('subscription.yearly')
              : t('subscription.monthly')}
          </Text>
          {subscription.expiresAt && (
            <Text style={styles.expiryText}>
              {t('subscription.expiresAt', {
                date: new Date(subscription.expiresAt).toLocaleDateString(),
              })}
            </Text>
          )}
        </View>
      ) : (
        <>
          {/* Trial banner */}
          <View style={styles.trialBanner}>
            <Text style={styles.trialText}>{t('subscription.trial')}</Text>
          </View>

          {/* Features */}
          <View style={styles.featuresSection}>
            <Text style={styles.featuresTitle}>{t('subscription.features')}</Text>
            {features.map((feature, index) => (
              <View key={index} style={styles.featureRow}>
                <Text style={styles.featureCheck}>✓</Text>
                <Text style={styles.featureText}>{feature}</Text>
              </View>
            ))}
          </View>

          {/* Plans */}
          <View style={styles.plansSection}>
            <TouchableOpacity
              style={[
                styles.planCard,
                selectedPlan === 'yearly' && styles.planCardSelected,
              ]}
              onPress={() => setSelectedPlan('yearly')}
            >
              <View style={styles.planBadge}>
                <Text style={styles.planBadgeText}>{t('subscription.yearlySave')}</Text>
              </View>
              <Text style={styles.planName}>{t('subscription.yearly')}</Text>
              <Text style={styles.planPrice}>{t('subscription.yearlyPrice')}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.planCard,
                selectedPlan === 'monthly' && styles.planCardSelected,
              ]}
              onPress={() => setSelectedPlan('monthly')}
            >
              <Text style={styles.planName}>{t('subscription.monthly')}</Text>
              <Text style={styles.planPrice}>{t('subscription.monthlyPrice')}</Text>
            </TouchableOpacity>
          </View>

          {/* Subscribe button */}
          <TouchableOpacity
            style={styles.subscribeButton}
            onPress={handleSubscribe}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color={Colors.textOnPrimary} />
            ) : (
              <Text style={styles.subscribeButtonText}>
                {t('subscription.subscribe')}
              </Text>
            )}
          </TouchableOpacity>

          {/* Restore */}
          <TouchableOpacity
            style={styles.restoreButton}
            onPress={handleRestore}
            disabled={isLoading}
          >
            <Text style={styles.restoreButtonText}>
              {t('settings.subscriptionRestore')}
            </Text>
          </TouchableOpacity>
        </>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    alignItems: 'center',
    paddingTop: 40,
    paddingBottom: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: Colors.primary,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 18,
    color: Colors.textSecondary,
  },
  currentPlan: {
    backgroundColor: Colors.surface,
    margin: 20,
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
  },
  currentPlanLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 8,
  },
  currentPlanValue: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.primary,
    marginBottom: 8,
  },
  expiryText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  trialBanner: {
    backgroundColor: Colors.primary,
    marginHorizontal: 20,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 24,
  },
  trialText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.textOnPrimary,
  },
  featuresSection: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  featuresTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: 16,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  featureCheck: {
    fontSize: 16,
    color: Colors.success,
    marginRight: 12,
    fontWeight: '700',
  },
  featureText: {
    fontSize: 15,
    color: Colors.textPrimary,
    flex: 1,
  },
  plansSection: {
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 24,
  },
  planCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 20,
    borderWidth: 2,
    borderColor: Colors.border,
  },
  planCardSelected: {
    borderColor: Colors.primary,
  },
  planBadge: {
    backgroundColor: Colors.primary,
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 8,
  },
  planBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textOnPrimary,
  },
  planName: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  planPrice: {
    fontSize: 16,
    color: Colors.textSecondary,
  },
  subscribeButton: {
    backgroundColor: Colors.primary,
    marginHorizontal: 20,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  subscribeButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.textOnPrimary,
  },
  restoreButton: {
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 40,
  },
  restoreButtonText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
});

export default SubscriptionScreen;
