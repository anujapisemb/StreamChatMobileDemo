/**
 * ChatList.tsx — View layer
 *
 * The user's conversations, a dev-only user picker (to test two users on two devices), and shortcuts to start a
 * direct or group chat. All logic lives in useChatListViewModel().
 */
import React from 'react';
import { View } from 'react-native';
import { AppPageTemplate, Button, PaginatedList, SegmentedControl, ThemedText } from '@/components';
import { useThemeColors } from '@/hooks/useThemeColors';
import { ChannelRow } from './ChannelRow';
import { createChatListStyles } from './ChatList.styles';
import { useChatListViewModel } from './ChatList.viewmodel';

export function ChatList(): React.ReactElement {
  const { colors } = useThemeColors();
  const styles = createChatListStyles(colors);
  const {
    currentUser,
    userOptions,
    switchUser,
    otherUsers,
    channels,
    isLoading,
    error,
    refetch,
    isStarting,
    openChannel,
    startDirectChat,
    startGroupChat,
    t,
  } = useChatListViewModel();

  return (
    <AppPageTemplate
      scrollable={false}
      title={t('chat.title')}
      contentStyle={styles.content}
      constrainWidthOnTablet={false}
    >
      <View style={styles.section}>
        <ThemedText variant="caption">{t('chat.signedInAs', { name: currentUser.name })}</ThemedText>
        <SegmentedControl
          options={userOptions}
          value={currentUser.id}
          onChange={switchUser}
        />
        {otherUsers.map((other) => (
          <Button
            key={other.id}
            title={t('chat.chatWith', { name: other.name })}
            variant="secondary"
            disabled={isStarting}
            onPress={() => void startDirectChat(other)}
          />
        ))}
        <Button
          title={t('chat.newGroup')}
          variant="secondary"
          disabled={isStarting}
          onPress={() => void startGroupChat()}
        />
      </View>
      <PaginatedList
        data={channels}
        renderItem={({ item }) => (
          <ChannelRow
            channel={item}
            onPress={openChannel}
          />
        )}
        keyExtractor={(item) => item.cid}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        isLoading={isLoading}
        isError={error !== null}
        onRetry={refetch}
        emptyProps={{ title: t('chat.empty'), icon: 'chatbubbles-outline' }}
        errorProps={{ message: error ?? undefined }}
        style={styles.list}
      />
    </AppPageTemplate>
  );
}
