import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { CustomImage } from '@/components';

const source = { uri: 'https://example.com/image.png' };

describe('CustomImage', () => {
  it('names a meaningful image for screen readers', async () => {
    await render(
      <CustomImage
        source={source}
        accessibilityLabel="Sample photo"
        testID="image"
      />,
    );

    expect(screen.getByTestId('image').props.accessibilityLabel).toBe('Sample photo');
    expect(screen.getByTestId('image').props.importantForAccessibility).toBeUndefined();
  });

  it('hides a decorative image from screen readers', async () => {
    await render(
      <CustomImage
        source={source}
        decorative
        testID="image"
      />,
    );

    // Queries skip what screen readers can't reach, so a hidden image is only found on request.
    expect(screen.queryByTestId('image')).toBeNull();
    expect(screen.getByTestId('image', { includeHiddenElements: true })).toBeTruthy();
  });
});
