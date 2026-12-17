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
import { View } from 'react-native';
import { AppIcon, AppPageTemplate, Button, ThemedText, ThemedTextInput } from '@/components';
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
      <Button
        variant="link"
        icon="chevron-back"
        title={t('auth.forgotPassword.backToLogin')}
        onPress={handleGoToLogin}
        style={styles.backButton}
      />

      {isSuccess ? (
        /* ── Success state ───────────────────────────────────── */
        <View style={styles.successContainer}>
          <View style={styles.successIconCircle}>
            <AppIcon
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
          <Button
            variant="link"
            title={t('auth.forgotPassword.backToLogin')}
            onPress={handleGoToLogin}
            style={styles.footerLink}
          />
        </>
      )}
    </AppPageTemplate>
  );
}
