import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../utils/theme';
import { formatPrice, formatPct, timeAgo, actionColor } from '../utils/formatters';

export default function SignalCard({ signal, onPress }) {
  const actionClr = actionColor(signal.action, COLORS);
  const confidencePct = signal.confidence;

  return (
    <TouchableOpacity style={styles.card} onPress={() => onPress?.(signal)} activeOpacity={0.8}>
      <View style={styles.header}>
        <View style={styles.assetRow}>
          <View style={[styles.badge, { backgroundColor: actionClr + '22' }]}>
            <Text style={[styles.action, { color: actionClr }]}>{signal.action}</Text>
          </View>
          <Text style={styles.asset}>{signal.asset}</Text>
          <Text style={styles.assetType}>{signal.asset_type?.toUpperCase()}</Text>
        </View>
        <View style={styles.confidenceWrap}>
          <Text style={styles.confidenceLabel}>Confidence</Text>
          <Text style={[styles.confidence, { color: confidencePct >= 80 ? COLORS.buy : confidencePct >= 65 ? COLORS.warning : COLORS.sell }]}>
            {confidencePct}%
          </Text>
        </View>
      </View>

      <View style={styles.tradersRow}>
        <Ionicons name="people" size={14} color={COLORS.textSecondary} />
        <Text style={styles.tradersText}>
          {signal.traders_count} of {signal.total_traders} top traders
        </Text>
        <Text style={styles.timeAgo}>{timeAgo(signal.created_at)}</Text>
      </View>

      <View style={styles.pricesGrid}>
        <PriceItem label="Entry" value={formatPrice(signal.entry_price)} color={COLORS.text} />
        <PriceItem label="Stop Loss" value={formatPrice(signal.stop_loss)} color={COLORS.sell} />
        <PriceItem label="Take Profit" value={formatPrice(signal.take_profit)} color={COLORS.buy} />
        <PriceItem label="R/R" value={`1:${signal.risk_reward}`} color={COLORS.primary} />
      </View>

      <View style={styles.confidenceBar}>
        <View style={[styles.confidenceFill, { width: `${confidencePct}%`, backgroundColor: actionClr }]} />
      </View>

      <Text style={styles.reasoning} numberOfLines={2}>{signal.reasoning}</Text>
    </TouchableOpacity>
  );
}

function PriceItem({ label, value, color }) {
  return (
    <View style={styles.priceItem}>
      <Text style={styles.priceLabel}>{label}</Text>
      <Text style={[styles.priceValue, { color }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    ...SHADOWS.md
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.sm },
  assetRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  badge: { borderRadius: RADIUS.sm, paddingHorizontal: SPACING.sm, paddingVertical: 3 },
  action: { fontWeight: '800', fontSize: 13, letterSpacing: 0.5 },
  asset: { color: COLORS.text, fontSize: 20, fontWeight: '700' },
  assetType: { color: COLORS.textMuted, fontSize: 11, borderWidth: 1, borderColor: COLORS.textMuted, borderRadius: RADIUS.sm, paddingHorizontal: 5, paddingVertical: 1 },
  confidenceWrap: { alignItems: 'flex-end' },
  confidenceLabel: { color: COLORS.textSecondary, fontSize: 11 },
  confidence: { fontSize: 22, fontWeight: '800' },
  tradersRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs, marginBottom: SPACING.md },
  tradersText: { color: COLORS.textSecondary, fontSize: 12, flex: 1 },
  timeAgo: { color: COLORS.textMuted, fontSize: 11 },
  pricesGrid: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: SPACING.md },
  priceItem: { alignItems: 'center', flex: 1 },
  priceLabel: { color: COLORS.textSecondary, fontSize: 10, marginBottom: 2 },
  priceValue: { fontSize: 13, fontWeight: '600' },
  confidenceBar: { height: 3, backgroundColor: COLORS.surfaceBorder, borderRadius: RADIUS.full, marginBottom: SPACING.sm, overflow: 'hidden' },
  confidenceFill: { height: '100%', borderRadius: RADIUS.full },
  reasoning: { color: COLORS.textSecondary, fontSize: 12, lineHeight: 17 }
});
