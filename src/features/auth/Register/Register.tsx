/**
 * Register.tsx — View layer
 *
 * Pure UI: name, email, password, confirm-password form.
 * All state and logic live in useRegisterViewModel().
 */
import React from 'react';
import { View } from 'react-native';
import { AppPageTemplate, Button, ThemedText, ThemedTextInput } from '@/components';
import { Spacing } from '@/constants/Spacing';
import { createRegisterStyles } from './Register.styles';
import { useRegisterViewModel } from './Register.viewmodel';

export function Register(): React.ReactElement {
  const {
    name,
    email,
    password,
    confirmPassword,
    nameError,
    emailError,
    passwordError,
    confirmPasswordError,
    isLoading,
    setName,
    setEmail,
    setPassword,
    setConfirmPassword,
    handleRegister,
    handleGoToLogin,
    colors,
    t,
  } = useRegisterViewModel();

  const styles = createRegisterStyles(colors);

  return (
    <AppPageTemplate
      avoidKeyboard
      contentStyle={{ paddingVertical: Spacing.xxl }}
    >
      {/* Back button */}
      <Button
        variant="link"
        icon="chevron-back"
        title={t('auth.register.signIn')}
        onPress={handleGoToLogin}
        style={styles.backButton}
      />

      {/* Header */}
      <View style={styles.header}>
        <ThemedText
          variant="title"
          style={styles.title}
        >
          {t('auth.register.title')}
        </ThemedText>
        <ThemedText
          variant="body"
          muted
        >
          {t('auth.register.subtitle')}
        </ThemedText>
      </View>

      {/* Form */}
      <View style={styles.form}>
        <ThemedTextInput
          label={t('auth.register.nameLabel')}
          placeholder={t('auth.register.namePlaceholder')}
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
          returnKeyType="next"
          error={nameError}
        />

        <ThemedTextInput
          label={t('auth.register.emailLabel')}
          placeholder={t('auth.register.emailPlaceholder')}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          returnKeyType="next"
          error={emailError}
        />

        <ThemedTextInput
          label={t('auth.register.passwordLabel')}
          placeholder={t('auth.register.passwordPlaceholder')}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          returnKeyType="next"
          error={passwordError}
        />

        <ThemedTextInput
          label={t('auth.register.confirmPasswordLabel')}
          placeholder={t('auth.register.confirmPasswordPlaceholder')}
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry
          returnKeyType="done"
          onSubmitEditing={handleRegister}
          error={confirmPasswordError}
        />
      </View>

      {/* Register button */}
      <Button
        title={t('auth.register.registerButton')}
        onPress={handleRegister}
        loading={isLoading}
      />

      {/* Divider */}
      <View style={styles.divider} />

      {/* Sign In link */}
      <View style={styles.footer}>
        <ThemedText
          variant="body"
          muted
        >
          {t('auth.register.hasAccount')}
        </ThemedText>
        <Button
          variant="link"
          title={t('auth.register.signIn')}
          onPress={handleGoToLogin}
        />
      </View>
    </AppPageTemplate>
  );
}
