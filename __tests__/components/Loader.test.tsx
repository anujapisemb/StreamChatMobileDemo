import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { Loader } from '@/components';
import { Colors } from '@/constants';
import i18n from '@/i18n';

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

  it('announces itself as loading, with or without a message', async () => {
    await render(<Loader />);
    expect(screen.getByRole('progressbar', { name: i18n.t('common.loading') })).toBeTruthy();

    await render(<Loader message="Fetching records" />);
    expect(screen.getByRole('progressbar', { name: 'Fetching records' })).toBeTruthy();
  });
});
