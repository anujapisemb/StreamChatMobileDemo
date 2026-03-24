/**
 * Register.tsx — View layer
 *
 * Pure UI: name, email, password, confirm-password form.
 * All state and logic live in useRegisterViewModel().
 */
import React from 'react';
import { View, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppPageTemplate } from '@/components/AppPageTemplate';
import { Spacing } from '@/constants/Spacing';

import { ThemedText } from '@/components/ThemedText';
import { ThemedTextInput } from '@/components/ThemedTextInput';
import { Button } from '@/components/Button';

import { useRegisterViewModel } from './Register.viewmodel';
import { createRegisterStyles } from './Register.styles';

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
        <Pressable
          onPress={handleGoToLogin}
          style={styles.backButton}
          accessibilityRole="button"
          accessibilityLabel={t('auth.register.signIn')}
        >
          <Ionicons name="chevron-back" size={18} color={colors.primary} />
          <ThemedText style={styles.backText}>
            {t('auth.register.signIn')}
          </ThemedText>
        </Pressable>

        {/* Header */}
        <View style={styles.header}>
          <ThemedText variant="title" style={styles.title}>
            {t('auth.register.title')}
          </ThemedText>
          <ThemedText variant="body" muted>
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
          <ThemedText variant="body" muted>
            {t('auth.register.hasAccount')}
          </ThemedText>
          <Pressable
            onPress={handleGoToLogin}
            accessibilityRole="button"
            accessibilityLabel={t('auth.register.signIn')}
          >
            <ThemedText style={styles.footerLink}>
              {t('auth.register.signIn')}
            </ThemedText>
          </Pressable>
        </View>
    </AppPageTemplate>
  );
}
