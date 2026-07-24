/**
 * ForgotPassword.tsx — View layer
 *
 * Two states:
 *  - Default: email input + submit button
 *  - Success: confirmation message + back to login
 *
 * All state and logic live in useForgotPasswordViewModel().
 */
import React from 'react';
import { Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppPageTemplate } from '@/components/AppPageTemplate';
import { Button } from '@/components/Button';
import { ThemedText } from '@/components/ThemedText';
import { ThemedTextInput } from '@/components/ThemedTextInput';
import { Spacing } from '@/constants/Spacing';
import { createForgotPasswordStyles } from './ForgotPassword.styles';
import { useForgotPasswordViewModel } from './ForgotPassword.viewmodel';

export function ForgotPassword(): React.ReactElement {
  const { email, emailError, isLoading, isSuccess, setEmail, handleSubmit, handleGoToLogin, colors, t } =
    useForgotPasswordViewModel();

  const styles = createForgotPasswordStyles(colors);

  return (
    <AppPageTemplate
      avoidKeyboard
      contentStyle={{ paddingVertical: Spacing.xxl }}
    >
      {/* Back button */}
      <Pressable
        onPress={handleGoToLogin}
        style={styles.backButton}
        accessibilityRole="button"
        accessibilityLabel={t('auth.forgotPassword.backToLogin')}
      >
        <Ionicons
          name="chevron-back"
          size={18}
          color={colors.primary}
        />
        <ThemedText style={styles.backText}>{t('auth.forgotPassword.backToLogin')}</ThemedText>
      </Pressable>

      {isSuccess ? (
        /* ── Success state ───────────────────────────────────── */
        <View style={styles.successContainer}>
          <View style={styles.successIconCircle}>
            <Ionicons
              name="checkmark-circle-outline"
              size={40}
              color={colors.success}
            />
          </View>
          <ThemedText
            variant="subtitle"
            style={styles.successTitle}
          >
            {t('auth.forgotPassword.successTitle')}
          </ThemedText>
          <ThemedText
            variant="body"
            muted
            style={styles.successMessage}
          >
            {t('auth.forgotPassword.successMessage')}
          </ThemedText>
          <Button
            title={t('auth.forgotPassword.backToLogin')}
            onPress={handleGoToLogin}
            variant="secondary"
          />
        </View>
      ) : (
        /* ── Default (form) state ─────────────────────────────── */
        <>
          {/* Header */}
          <View style={styles.header}>
            <ThemedText
              variant="title"
              style={styles.title}
            >
              {t('auth.forgotPassword.title')}
            </ThemedText>
            <ThemedText
              variant="body"
              muted
            >
              {t('auth.forgotPassword.subtitle')}
            </ThemedText>
          </View>

          {/* Form */}
          <View style={styles.form}>
            <ThemedTextInput
              label={t('auth.forgotPassword.emailLabel')}
              placeholder={t('auth.forgotPassword.emailPlaceholder')}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              returnKeyType="done"
              onSubmitEditing={handleSubmit}
              error={emailError}
            />
          </View>

          {/* Submit button */}
          <Button
            title={t('auth.forgotPassword.submitButton')}
            onPress={handleSubmit}
            loading={isLoading}
          />

          {/* Back link */}
          <Pressable
            onPress={handleGoToLogin}
            accessibilityRole="button"
            accessibilityLabel={t('auth.forgotPassword.backToLogin')}
          >
            <ThemedText style={styles.footerLink}>{t('auth.forgotPassword.backToLogin')}</ThemedText>
          </Pressable>
        </>
      )}
    </AppPageTemplate>
  );
}
