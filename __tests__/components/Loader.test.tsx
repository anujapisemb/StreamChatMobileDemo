import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { Loader } from '@/components';
import { Colors } from '@/constants';

describe('Loader', () => {
  it('shows an inline message in the readable muted colour', async () => {
    await render(<Loader message="Loading" />);

    expect(screen.getByText('Loading')).toHaveStyle({ color: Colors.light.textMuted });
  });

  it('shows a full-screen message in the overlay colour', async () => {
    await render(
      <Loader
        fullScreen
        message="Loading"
      />,
    );

    expect(screen.getByText('Loading')).toHaveStyle({ color: Colors.light.overlayForeground });
  });
});
