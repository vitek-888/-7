import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, SPACING, RADIUS } from '../utils/theme';

export default function MarketConsensus({ summary }) {
  if (!summary) return null;
  const { bullish_pct, bearish_pct, active_signals, trending_assets } = summary;
  const neutral_pct = 100 - bullish_pct - bearish_pct;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Market Consensus</Text>
      <View style={styles.bar}>
        <View style={[styles.barSegment, { flex: bullish_pct, backgroundColor: COLORS.buy }]} />
        <View style={[styles.barSegment, { flex: neutral_pct, backgroundColor: COLORS.warning }]} />
        <View style={[styles.barSegment, { flex: bearish_pct, backgroundColor: COLORS.sell }]} />
      </View>
      <View style={styles.legend}>
        <LegendItem color={COLORS.buy} label="Bullish" pct={bullish_pct} />
        <LegendItem color={COLORS.warning} label="Neutral" pct={neutral_pct} />
        <LegendItem color={COLORS.sell} label="Bearish" pct={bearish_pct} />
      </View>
      <Text style={styles.activeSignals}>{active_signals} active signals from top traders</Text>
    </View>
  );
}

function LegendItem({ color, label, pct }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text style={styles.legendLabel}>{label}</Text>
      <Text style={[styles.legendPct, { color }]}>{pct}%</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder
  },
  title: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '600', marginBottom: SPACING.sm, textTransform: 'uppercase', letterSpacing: 0.8 },
  bar: { flexDirection: 'row', height: 8, borderRadius: RADIUS.full, overflow: 'hidden', marginBottom: SPACING.sm },
  barSegment: { height: '100%' },
  legend: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: SPACING.sm },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  legendLabel: { color: COLORS.textSecondary, fontSize: 12 },
  legendPct: { fontSize: 13, fontWeight: '700' },
  activeSignals: { color: COLORS.textMuted, fontSize: 11, textAlign: 'center' }
});
