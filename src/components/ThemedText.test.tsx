import React from 'react';
import { render } from '@testing-library/react-native';
import { ThemedText } from './ThemedText';

describe('ThemedText', () => {
  it('renders its children', () => {
    const { getByText } = render(<ThemedText>Hello</ThemedText>);
    expect(getByText('Hello')).toBeTruthy();
  });
});
