import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { ThemedText } from '@/components';
import { MAX_FONT_SIZE_MULTIPLIER } from '@/constants';

describe('ThemedText', () => {
  it('renders its children', async () => {
    await render(<ThemedText>Hello</ThemedText>);
    expect(screen.getByText('Hello')).toBeTruthy();
  });

  it('follows the device text size, limited to 1.25x', async () => {
    await render(<ThemedText>Hello</ThemedText>);

    expect(MAX_FONT_SIZE_MULTIPLIER).toBe(1.25);
    expect(screen.getByText('Hello').props.maxFontSizeMultiplier).toBe(MAX_FONT_SIZE_MULTIPLIER);
    // false would ignore the device's text size, including smaller settings
    expect(screen.getByText('Hello').props.allowFontScaling).not.toBe(false);
  });
});
