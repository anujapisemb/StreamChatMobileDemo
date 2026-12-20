/**
 * ThemedTextInput
 *
 * A reusable, themed text input with optional label and inline error message.
 * Password fields automatically gain a show/hide toggle icon.
 */
import React, { useMemo, useState } from 'react';
import { KeyboardTypeOptions, Pressable, StyleProp, StyleSheet, TextInput, View, ViewStyle } from 'react-native';
import { Radius } from '@/constants/Radius';
import { Spacing } from '@/constants/Spacing';
import { MAX_FONT_SIZE_MULTIPLIER, Typography } from '@/constants/Typography';
import { useAppTranslation } from '@/hooks/useAppTranslation';
import { useThemeColors } from '@/hooks/useThemeColors';
import { AppIcon } from './AppIcon';
import { ThemedText } from './ThemedText';

interface ThemedTextInputProps {
  label?: string;
  placeholder?: string;
  value: string;
  onChangeText: (text: string) => void;
  secureTextEntry?: boolean;
  error?: string;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  returnKeyType?: 'done' | 'go' | 'next' | 'search' | 'send';
  onSubmitEditing?: () => void;
  editable?: boolean;
  /** A taller box that grows with the text and wraps lines; Return adds a new line. */
  multiline?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function ThemedTextInput({
  label,
  placeholder,
  value,
  onChangeText,
  secureTextEntry = false,
  error,
  keyboardType = 'default',
  autoCapitalize = 'none',
  returnKeyType,
  onSubmitEditing,
  editable = true,
  multiline = false,
  style,
}: ThemedTextInputProps): React.ReactElement {
  const { colors } = useThemeColors();
  const { t } = useAppTranslation();
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const dynamicStyles = useMemo(
    () =>
      StyleSheet.create({
        inputContainer: {
          backgroundColor: colors.surface,
          borderColor: error ? colors.danger : colors.border,
        },
        input: {
          color: colors.text,
        },
      }),
    [colors, error],
  );

  return (
    <View style={[styles.wrapper, style]}>
      {label && (
        <ThemedText
          variant="label"
          style={styles.label}
        >
          {label}
        </ThemedText>
      )}
      <View style={[styles.inputContainer, multiline && styles.inputContainerMultiline, dynamicStyles.inputContainer]}>
        <TextInput
          style={[styles.input, multiline && styles.inputMultiline, dynamicStyles.input]}
          multiline={multiline}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          secureTextEntry={secureTextEntry && !isPasswordVisible}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
          editable={editable}
          autoCorrect={false}
          maxFontSizeMultiplier={MAX_FONT_SIZE_MULTIPLIER}
          accessibilityLabel={label ?? placeholder}
          accessibilityHint={error}
          accessibilityState={{ disabled: !editable }}
        />
        {secureTextEntry && (
          <Pressable
            onPress={() => setIsPasswordVisible((prev) => !prev)}
            style={styles.eyeButton}
            accessibilityRole="button"
            accessibilityLabel={t(isPasswordVisible ? 'common.hidePassword' : 'common.showPassword')}
          >
            <AppIcon
              name={isPasswordVisible ? 'eye-off-outline' : 'eye-outline'}
              size={20}
              color={colors.textMuted}
            />
          </Pressable>
        )}
      </View>
      {error ? (
        <ThemedText
          variant="caption"
          style={[styles.errorText, { color: colors.danger }]}
          accessibilityLiveRegion="polite"
        >
          {error}
        </ThemedText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: Spacing.md,
  },
  label: {
    marginBottom: Spacing.xs,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    minHeight: 52,
  },
  inputContainerMultiline: {
    alignItems: 'flex-start',
    minHeight: 84,
  },
  inputMultiline: {
    textAlignVertical: 'top',
    maxHeight: 140,
  },
  input: {
    flex: 1,
    fontSize: Typography.fontSize.md,
    fontFamily: Typography.fontFamily.regular,
    paddingVertical: Spacing.sm,
  },
  eyeButton: {
    paddingLeft: Spacing.sm,
  },
  errorText: {
    marginTop: Spacing.xs,
  },
});
