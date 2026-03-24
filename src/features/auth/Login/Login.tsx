/**
 * Login.tsx — View layer
 *
 * Pure UI: email/password form, sign-in button, links to Register and
 * ForgotPassword. All state and logic live in useLoginViewModel().
 */
import React from 'react';
import { View, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppPageTemplate } from '@/components/AppPageTemplate';
import { Spacing } from '@/constants/Spacing';

import { ThemedText } from '@/components/ThemedText';
import { ThemedTextInput } from '@/components/ThemedTextInput';
import { Button } from '@/components/Button';

import { useLoginViewModel } from './Login.viewmodel';
import { createLoginStyles } from './Login.styles';

export function Login(): React.ReactElement {
  const {
    email,
    password,
    emailError,
    passwordError,
    isLoading,
    setEmail,
    setPassword,
    handleLogin,
    handleGoToRegister,
    handleGoToForgotPassword,
    colors,
    t,
  } = useLoginViewModel();

  const styles = createLoginStyles(colors);

  return (
    <AppPageTemplate
      avoidKeyboard
      centered
      contentStyle={{ paddingVertical: Spacing.xxl }}
    >
        {/* Logo */}
        <View style={styles.logoContainer}>
          <View style={styles.logoCircle}>
            <Ionicons name="lock-closed-outline" size={32} color={colors.primary} />
          </View>
        </View>

        {/* Header */}
        <View style={styles.header}>
          <ThemedText variant="title" style={styles.title}>
            {t('auth.login.title')}
          </ThemedText>
          <ThemedText variant="body" muted>
            {t('auth.login.subtitle')}
          </ThemedText>
        </View>

        {/* Form */}
        <View style={styles.form}>
          <ThemedTextInput
            label={t('auth.login.emailLabel')}
            placeholder={t('auth.login.emailPlaceholder')}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            returnKeyType="next"
            error={emailError}
          />

          <ThemedTextInput
            label={t('auth.login.passwordLabel')}
            placeholder={t('auth.login.passwordPlaceholder')}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            returnKeyType="done"
            onSubmitEditing={handleLogin}
            error={passwordError}
          />

          {/* Forgot Password link */}
          <Pressable
            onPress={handleGoToForgotPassword}
            style={styles.forgotPasswordRow}
            accessibilityRole="button"
            accessibilityLabel={t('auth.login.forgotPassword')}
          >
            <ThemedText style={styles.forgotPasswordText}>
              {t('auth.login.forgotPassword')}
            </ThemedText>
          </Pressable>
        </View>

        {/* Sign In button */}
        <Button
          title={t('auth.login.loginButton')}
          onPress={handleLogin}
          loading={isLoading}
        />

        {/* Divider */}
        <View style={styles.divider} />

        {/* Register link */}
        <View style={styles.footer}>
          <ThemedText variant="body" muted>
            {t('auth.login.noAccount')}
          </ThemedText>
          <Pressable
            onPress={handleGoToRegister}
            accessibilityRole="button"
            accessibilityLabel={t('auth.login.signUp')}
          >
            <ThemedText style={styles.footerLink}>
              {t('auth.login.signUp')}
            </ThemedText>
          </Pressable>
        </View>
    </AppPageTemplate>
  );
}
