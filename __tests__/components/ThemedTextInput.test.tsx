import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { ThemedTextInput } from '@/components';
import { MAX_FONT_SIZE_MULTIPLIER } from '@/constants';
import i18n from '@/i18n';

describe('ThemedTextInput', () => {
  it('follows the device text size, limited to 1.25x', async () => {
    await render(
      <ThemedTextInput
        value="hello"
        onChangeText={jest.fn()}
      />,
    );

    expect(screen.getByDisplayValue('hello').props.maxFontSizeMultiplier).toBe(MAX_FONT_SIZE_MULTIPLIER);
    // false would ignore the device's text size, including smaller settings
    expect(screen.getByDisplayValue('hello').props.allowFontScaling).not.toBe(false);
  });

  it('toggles password visibility', async () => {
    await render(
      <ThemedTextInput
        value="secret"
        onChangeText={jest.fn()}
        secureTextEntry
      />,
    );
    expect(screen.getByDisplayValue('secret').props.secureTextEntry).toBe(true);

    await fireEvent.press(screen.getByRole('button', { name: i18n.t('common.showPassword') }));

    expect(screen.getByDisplayValue('secret').props.secureTextEntry).toBe(false);
    expect(screen.getByRole('button', { name: i18n.t('common.hidePassword') })).toBeTruthy();
  });

  it('is named by its label and reads the error as a hint', async () => {
    await render(
      <ThemedTextInput
        label="Email"
        value=""
        onChangeText={jest.fn()}
        error="Enter a valid email"
      />,
    );

    const input = screen.getByLabelText('Email');
    expect(input.props.accessibilityHint).toBe('Enter a valid email');
  });
});
