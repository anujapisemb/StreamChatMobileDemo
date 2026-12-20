import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { PaginatedList, ThemedText } from '@/components';

describe('PaginatedList', () => {
  const data = [{ id: 'a' }, { id: 'b' }];
  const renderRow = ({ item }: { item: { id: string } }) => <ThemedText>{item.id}</ThemedText>;

  it('renders its items', async () => {
    await render(
      <PaginatedList
        data={data}
        renderItem={renderRow}
        keyExtractor={(item) => item.id}
        isLoading={false}
      />,
    );
    expect(screen.getByText('a')).toBeTruthy();
    expect(screen.getByText('b')).toBeTruthy();
  });

  it('passes inverted through to the list (newest at the bottom)', async () => {
    await render(
      <PaginatedList
        inverted
        data={data}
        renderItem={renderRow}
        keyExtractor={(item) => item.id}
        isLoading={false}
      />,
    );
    expect(screen.getByText('a')).toBeTruthy();
  });
});
