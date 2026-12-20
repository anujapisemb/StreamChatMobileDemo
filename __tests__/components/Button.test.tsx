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

  it('renders a link without the filled background', async () => {
    const onPress = jest.fn();
    await render(
      <Button
        variant="link"
        icon="chevron-back"
        title="Back"
        onPress={onPress}
      />,
    );

    const link = screen.getByRole('button', { name: 'Back' });
    expect(link).toHaveStyle({ backgroundColor: 'transparent' });
    await fireEvent.press(link);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('lets accessibilityLabel replace the title for screen readers', async () => {
    await render(
      <Button
        title="Edit"
        accessibilityLabel="Edit profile"
        onPress={jest.fn()}
      />,
    );

    expect(screen.getByRole('button', { name: 'Edit profile' })).toBeTruthy();
    expect(screen.getByText('Edit')).toBeTruthy();
  });

  it('tells screen readers it is disabled or busy', async () => {
    await render(
      <Button
        title="Save"
        onPress={jest.fn()}
        loading
      />,
    );

    expect(screen.getByRole('button', { name: 'Save' }).props.accessibilityState).toEqual({
      disabled: true,
      busy: true,
    });
  });
});
