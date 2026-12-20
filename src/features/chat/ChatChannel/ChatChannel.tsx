/**
 * ChatChannel.tsx — View layer
 *
 * One conversation: message bubbles (newest at the bottom) and a composer. All logic lives in
 * useChatChannelViewModel().
 */
import React from 'react';
import { View } from 'react-native';
import { AppPageTemplate, PaginatedList, ThemedText, ThemedTextInput } from '@/components';
import { useThemeColors } from '@/hooks/useThemeColors';
import { createChatChannelStyles } from './ChatChannel.styles';
import { useChatChannelViewModel } from './ChatChannel.viewmodel';
import { ChatIconButton } from './ChatIconButton';
import { MessageBubble } from './MessageBubble';

export function ChatChannel(): React.ReactElement {
  const { colors } = useThemeColors();
  const styles = createChatChannelStyles(colors);
  const {
    title,
    subtitle,
    messages,
    draft,
    setDraft,
    canSend,
    send,
    retry,
    loadOlder,
    hasMore,
    isLoadingMore,
    goBack,
    isLoading,
    error,
    t,
  } = useChatChannelViewModel();

  return (
    <AppPageTemplate
      scrollable={false}
      avoidKeyboard
      constrainWidthOnTablet={false}
      contentStyle={styles.content}
    >
      <View style={styles.header}>
        <ChatIconButton
          icon="arrow-back"
          label={t('chat.back')}
          onPress={goBack}
        />
        <View style={styles.headerText}>
          <ThemedText
            variant="subtitle"
            accessibilityRole="header"
          >
            {title}
          </ThemedText>
          {subtitle ? (
            <ThemedText
              variant="caption"
              muted
            >
              {subtitle}
            </ThemedText>
          ) : null}
        </View>
      </View>
      <PaginatedList
        inverted
        data={messages}
        renderItem={({ item }) => (
          <MessageBubble
            message={item}
            onRetry={(id) => void retry(id)}
          />
        )}
        keyExtractor={(item) => item.id}
        isLoading={isLoading}
        isError={error !== null}
        isLoadingMore={isLoadingMore}
        hasMore={hasMore}
        onLoadMore={() => void loadOlder()}
        emptyProps={{ title: t('chat.emptyConversation'), icon: 'chatbubble-outline' }}
        errorProps={{ message: error ?? undefined }}
        style={styles.messages}
        contentContainerStyle={styles.messagesContent}
      />
      <View style={styles.composer}>
        <ThemedTextInput
          multiline
          value={draft}
          onChangeText={setDraft}
          placeholder={t('chat.messagePlaceholder')}
          autoCapitalize="sentences"
          style={styles.input}
        />
        <View style={styles.sendButton}>
          <ChatIconButton
            variant="filled"
            icon="send"
            label={t('chat.send')}
            disabled={!canSend || error !== null}
            onPress={() => void send()}
          />
        </View>
      </View>
    </AppPageTemplate>
  );
}
