import React from 'react';
import { Pressable, View } from 'react-native';
import { ThemedText } from '@/components';
import { useAppTranslation } from '@/hooks/useAppTranslation';
import { useThemeColors } from '@/hooks/useThemeColors';
import type { MessageItem } from '../chatItems';
import { createChatChannelStyles } from './ChatChannel.styles';

interface MessageBubbleProps {
  message: MessageItem;
  onRetry: (id: string) => void;
}

/** Own messages: right-aligned, time underneath. Others: avatar on the left, "Name · time" underneath. */
export function MessageBubble({ message, onRetry }: MessageBubbleProps): React.ReactElement {
  const { colors } = useThemeColors();
  const { t } = useAppTranslation();
  const styles = createChatChannelStyles(colors);

  const status = message.status === 'sending' ? t('chat.sending') : message.status === 'failed' ? t('chat.failed') : '';
  const caption = message.mine ? status || message.time : [message.author, message.time].filter(Boolean).join(' · ');
  const label = [message.mine ? '' : message.author, message.text, status || message.time].filter(Boolean).join(', ');

  const content = (
    <View style={message.mine ? styles.columnMine : styles.columnTheirs}>
      <View
        accessible
        accessibilityLabel={label}
        style={[styles.bubble, message.mine ? styles.bubbleMine : styles.bubbleTheirs]}
      >
        <ThemedText style={message.mine ? styles.textMine : styles.textTheirs}>{message.text}</ThemedText>
      </View>
      <ThemedText
        variant="caption"
        muted={message.status !== 'failed'}
        style={message.status === 'failed' ? styles.failed : undefined}
      >
        {caption}
      </ThemedText>
      {message.status === 'failed' ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('chat.retry')}
          onPress={() => onRetry(message.id)}
        >
          <ThemedText
            variant="caption"
            style={styles.failed}
          >
            {t('chat.retry')}
          </ThemedText>
        </Pressable>
      ) : null}
    </View>
  );

  if (message.mine) return content;

  return (
    <View style={styles.rowTheirs}>
      <View
        style={styles.avatar}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <ThemedText
          variant="label"
          style={styles.avatarText}
        >
          {(message.author[0] ?? '?').toUpperCase()}
        </ThemedText>
      </View>
      {content}
    </View>
  );
}
