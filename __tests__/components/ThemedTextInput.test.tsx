import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { ThemedTextInput } from '@/components';
import { MAX_FONT_SIZE_MULTIPLIER } from '@/constants';
import i18n from '@/i18n';

describe('ThemedTextInput', () => {
  it('caps OS font scaling', async () => {
    await render(
      <ThemedTextInput
        value="hello"
        onChangeText={jest.fn()}
      />,
    );

    expect(screen.getByDisplayValue('hello').props.maxFontSizeMultiplier).toBe(MAX_FONT_SIZE_MULTIPLIER);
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
});
