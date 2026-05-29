import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS } from '../utils/theme';
import { formatNumber, timeAgo } from '../utils/formatters';

export default function WhaleAlertCard({ alert }) {
  const isInflow = alert.type === 'exchange_inflow';
  const icon = isInflow ? 'trending-down' : 'trending-up';
  const color = isInflow ? COLORS.sell : COLORS.buy;
  const sentiment = alert.bullish ? 'Bullish' : 'Bearish';

  return (
    <View style={styles.card}>
      <Ionicons name={icon} size={20} color={color} style={styles.icon} />
      <View style={styles.content}>
        <Text style={styles.amount}>
          <Text style={{ color }}>{alert.amount.toLocaleString()} {alert.asset}</Text>
          <Text style={styles.usd}> ({formatNumber(alert.usd_value)})</Text>
        </Text>
        <Text style={styles.route}>{alert.from} → {alert.to}</Text>
      </View>
      <View style={styles.right}>
        <Text style={[styles.sentiment, { color }]}>{sentiment}</Text>
        <Text style={styles.time}>{timeAgo(alert.timestamp)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceLight,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.xs
  },
  icon: { marginRight: SPACING.md },
  content: { flex: 1 },
  amount: { color: COLORS.text, fontSize: 14, fontWeight: '600' },
  usd: { color: COLORS.textSecondary, fontWeight: '400', fontSize: 12 },
  route: { color: COLORS.textSecondary, fontSize: 11, marginTop: 2 },
  right: { alignItems: 'flex-end' },
  sentiment: { fontSize: 12, fontWeight: '700' },
  time: { color: COLORS.textMuted, fontSize: 11, marginTop: 2 }
});
