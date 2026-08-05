import React from 'react';
import { render } from '@testing-library/react-native';
import { ThemedText } from './ThemedText';

describe('ThemedText', () => {
  it('renders its children', async () => {
    const { getByText } = await render(<ThemedText>Hello</ThemedText>);
    expect(getByText('Hello')).toBeTruthy();
  });
});
