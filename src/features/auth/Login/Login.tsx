/**
 * Login.tsx — View layer
 *
 * Pure UI: email/password form, sign-in button, links to Register and
 * ForgotPassword. All state and logic live in useLoginViewModel().
 */
import React from 'react';
import { View } from 'react-native';
import { AppIcon, AppPageTemplate, Button, ThemedText, ThemedTextInput } from '@/components';
import { Spacing } from '@/constants/Spacing';
import { createLoginStyles } from './Login.styles';
import { useLoginViewModel } from './Login.viewmodel';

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
          <AppIcon
            name="lock-closed-outline"
            size={32}
            color={colors.primary}
          />
        </View>
      </View>

      {/* Header */}
      <View style={styles.header}>
        <ThemedText
          variant="title"
          style={styles.title}
        >
          {t('auth.login.title')}
        </ThemedText>
        <ThemedText
          variant="body"
          muted
        >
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
        <Button
          variant="link"
          title={t('auth.login.forgotPassword')}
          onPress={handleGoToForgotPassword}
          style={styles.forgotPassword}
        />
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
        <ThemedText
          variant="body"
          muted
        >
          {t('auth.login.noAccount')}
        </ThemedText>
        <Button
          variant="link"
          title={t('auth.login.signUp')}
          onPress={handleGoToRegister}
        />
      </View>
    </AppPageTemplate>
  );
}
