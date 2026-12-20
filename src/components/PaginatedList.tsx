/**
 * PaginatedList<T>
 *
 * A generic FlatList wrapper that owns all state-rendering branches so
 * feature screens only need to provide data + callbacks.
 *
 * Rendering logic:
 *   isLoading && data.length === 0  → <Loader />       (first-load)
 *   isError                         → <ErrorState />
 *   data.length === 0               → <EmptyState />
 *   otherwise                       → <FlatList> with optional load-more footer
 *
 * @example
 *   <PaginatedList
 *     data={posts}
 *     renderItem={({ item }) => <PostCard post={item} />}
 *     keyExtractor={(item) => item.id}
 *     isLoading={isFetching}
 *     isError={!!error}
 *     onRetry={refetch}
 *     hasMore={hasNextPage}
 *     onLoadMore={fetchNextPage}
 *     emptyProps={{ title: 'No posts yet', icon: 'newspaper-outline' }}
 *   />
 */
import React from 'react';
import { FlatList, ListRenderItem, StyleSheet, View, ViewStyle } from 'react-native';
import { Spacing } from '@/constants/Spacing';
import { useAppTranslation } from '@/hooks/useAppTranslation';
import { EmptyState, type EmptyStateProps } from './EmptyState';
import { ErrorState, type ErrorStateProps } from './ErrorState';
import { Loader } from './Loader';

interface PaginatedListProps<T> {
  // ─── Data ────────────────────────────────────────────────────────────────
  data: T[];
  renderItem: ListRenderItem<T>;
  keyExtractor: (item: T, index: number) => string;

  // ─── State flags ─────────────────────────────────────────────────────────
  /** True while the first page is loading (shows full-screen Loader). */
  isLoading: boolean;
  /** True while a subsequent page is loading (shows footer spinner). */
  isLoadingMore?: boolean;
  /** True when the last fetch failed. Shows ErrorState instead of list. */
  isError?: boolean;

  // ─── Callbacks ───────────────────────────────────────────────────────────
  /** Called when the user taps "Try Again" on the ErrorState. */
  onRetry?: () => void;
  /**
   * Called when the user scrolls near the end of the list.
   * Only fired when `hasMore` is true and `isLoadingMore` is false.
   */
  onLoadMore?: () => void;
  /** Whether there are more pages to load. */
  hasMore?: boolean;

  // ─── Slot overrides ──────────────────────────────────────────────────────
  /** Props forwarded to EmptyState. title defaults to the translated `common.emptyTitle`. */
  emptyProps?: Partial<EmptyStateProps>;
  /** Props forwarded to ErrorState. */
  errorProps?: Partial<ErrorStateProps>;

  // ─── FlatList pass-throughs ──────────────────────────────────────────────
  horizontal?: boolean;
  /** Newest item at the bottom (chat). `onLoadMore` then fires near the top, for older items. */
  inverted?: boolean;
  numColumns?: number;
  contentContainerStyle?: ViewStyle;
  ItemSeparatorComponent?: React.ComponentType;
  ListHeaderComponent?: React.ReactElement;
  style?: ViewStyle;
}

export function PaginatedList<T>({
  data,
  renderItem,
  keyExtractor,
  isLoading,
  isLoadingMore = false,
  isError = false,
  onRetry,
  onLoadMore,
  hasMore = false,
  emptyProps,
  errorProps,
  horizontal,
  inverted,
  numColumns,
  contentContainerStyle,
  ItemSeparatorComponent,
  ListHeaderComponent,
  style,
}: PaginatedListProps<T>): React.ReactElement {
  const { t } = useAppTranslation();

  // ── First-load ─────────────────────────────────────────────────────────
  if (isLoading && data.length === 0) {
    return <Loader />;
  }

  // ── Error ──────────────────────────────────────────────────────────────
  if (isError) {
    return (
      <ErrorState
        onRetry={onRetry}
        {...errorProps}
      />
    );
  }

  // ── Empty ──────────────────────────────────────────────────────────────
  if (!isLoading && data.length === 0) {
    return (
      <EmptyState
        title={t('common.emptyTitle')}
        {...emptyProps}
      />
    );
  }

  // ── List ───────────────────────────────────────────────────────────────
  const handleEndReached = () => {
    if (hasMore && !isLoadingMore && onLoadMore) {
      onLoadMore();
    }
  };

  return (
    <FlatList
      style={style}
      data={data}
      renderItem={renderItem}
      keyExtractor={keyExtractor}
      horizontal={horizontal}
      inverted={inverted}
      numColumns={numColumns}
      contentContainerStyle={[styles.contentContainer, contentContainerStyle]}
      ItemSeparatorComponent={ItemSeparatorComponent}
      ListHeaderComponent={ListHeaderComponent}
      onEndReached={handleEndReached}
      onEndReachedThreshold={0.3}
      showsVerticalScrollIndicator={false}
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      ListFooterComponent={
        isLoadingMore ? (
          <View style={styles.footer}>
            <Loader size="small" />
          </View>
        ) : undefined
      }
    />
  );
}

const styles = StyleSheet.create({
  contentContainer: {
    flexGrow: 1,
  },
  footer: {
    paddingVertical: Spacing.sm + Spacing.xs,
    alignItems: 'center',
  },
});
