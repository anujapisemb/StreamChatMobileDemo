import React from 'react';
import { View } from 'react-native';
import { Card, ThemedText } from '@/components';
import { useAppTranslation } from '@/hooks/useAppTranslation';
import { useThemeColors } from '@/hooks/useThemeColors';
import type { ChannelItem } from '../chatItems';
import { createChatListStyles } from './ChatList.styles';

interface ChannelRowProps {
  channel: ChannelItem;
  onPress: (cid: string) => void;
}

export function ChannelRow({ channel, onPress }: ChannelRowProps): React.ReactElement {
  const { colors } = useThemeColors();
  const { t } = useAppTranslation();
  const styles = createChatListStyles(colors);
  // The label carries everything the row says: a label on a container silences its children.
  const label = [
    channel.title,
    channel.unread > 0 ? t('chat.unreadCount', { count: channel.unread }) : '',
    channel.preview,
    channel.time,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <Card
      padding="md"
      onPress={() => onPress(channel.cid)}
      accessibilityLabel={label}
    >
      <View style={styles.row}>
        <View style={styles.rowText}>
          <ThemedText variant="label">{channel.title}</ThemedText>
          <ThemedText
            variant="caption"
            muted
          >
            {channel.preview}
          </ThemedText>
        </View>
        <View style={styles.rowMeta}>
          <ThemedText
            variant="caption"
            muted
          >
            {channel.time}
          </ThemedText>
          {channel.unread > 0 ? (
            <View style={styles.badge}>
              <ThemedText
                variant="caption"
                style={styles.badgeText}
              >
                {channel.unread}
              </ThemedText>
            </View>
          ) : null}
        </View>
      </View>
    </Card>
  );
}
