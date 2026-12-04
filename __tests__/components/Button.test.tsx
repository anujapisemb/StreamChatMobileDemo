import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Button } from '@/components';

describe('Button', () => {
  it('renders the title and fires onPress', async () => {
    const onPress = jest.fn();
    await render(
      <Button
        title="Save"
        onPress={onPress}
      />,
    );

    await fireEvent.press(screen.getByRole('button', { name: 'Save' }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('does not fire onPress when disabled', async () => {
    const onPress = jest.fn();
    await render(
      <Button
        title="Save"
        onPress={onPress}
        disabled
      />,
    );

    await fireEvent.press(screen.getByRole('button', { name: 'Save' }));

    expect(onPress).not.toHaveBeenCalled();
  });

  it('hides the title and blocks presses while loading', async () => {
    const onPress = jest.fn();
    await render(
      <Button
        title="Save"
        onPress={onPress}
        loading
      />,
    );

    expect(screen.queryByText('Save')).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Save' }));
    expect(onPress).not.toHaveBeenCalled();
  });
});
