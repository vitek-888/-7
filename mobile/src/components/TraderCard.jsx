import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../utils/theme';
import { formatPct, formatNumber, formatCount, sourceLabel } from '../utils/formatters';

const SOURCE_COLORS = {
  binance: '#F0B90B',
  etoro: '#6AC259',
  twitter: '#1DA1F2',
  onchain: '#8B5CF6'
};

export default function TraderCard({ trader, onPress, rank }) {
  const roiColor = trader.roi_30d >= 0 ? COLORS.buy : COLORS.sell;

  return (
    <TouchableOpacity style={styles.card} onPress={() => onPress?.(trader)} activeOpacity={0.8}>
      <View style={styles.leftRow}>
        {rank && <Text style={styles.rank}>#{rank}</Text>}
        <View style={styles.avatarWrap}>
          <Image source={{ uri: trader.avatar }} style={styles.avatar} />
          {trader.verified && (
            <View style={styles.verifiedBadge}>
              <Ionicons name="checkmark" size={8} color="#fff" />
            </View>
          )}
        </View>
        <View style={styles.info}>
          <View style={styles.nameRow}>
            <Text style={styles.name}>{trader.display_name}</Text>
            <View style={[styles.sourceBadge, { backgroundColor: SOURCE_COLORS[trader.source] + '22' }]}>
              <Text style={[styles.sourceText, { color: SOURCE_COLORS[trader.source] }]}>
                {sourceLabel(trader.source)}
              </Text>
            </View>
          </View>
          <Text style={styles.username}>@{trader.username}</Text>
          <View style={styles.statsRow}>
            <Text style={styles.stat}>Win: <Text style={styles.statValue}>{trader.win_rate}%</Text></Text>
            <Text style={styles.statDot}>·</Text>
            <Text style={styles.stat}>AUM: <Text style={styles.statValue}>{formatNumber(trader.aum)}</Text></Text>
            <Text style={styles.statDot}>·</Text>
            <Text style={styles.stat}><Ionicons name="people" size={11} color={COLORS.textSecondary} /> {formatCount(trader.followers_count)}</Text>
          </View>
        </View>
      </View>

      <View style={styles.rightCol}>
        <Text style={[styles.roi, { color: roiColor }]}>{formatPct(trader.roi_30d)}</Text>
        <Text style={styles.roiLabel}>30d ROI</Text>
        <View style={styles.scoreWrap}>
          <Text style={styles.score}>{trader.score}</Text>
          <Text style={styles.scoreLabel}>/100</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    ...SHADOWS.sm
  },
  leftRow: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  rank: { color: COLORS.textMuted, fontSize: 13, fontWeight: '700', width: 28 },
  avatarWrap: { position: 'relative', marginRight: SPACING.md },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.surfaceBorder },
  verifiedBadge: { position: 'absolute', bottom: 0, right: 0, backgroundColor: COLORS.primary, borderRadius: 8, width: 14, height: 14, justifyContent: 'center', alignItems: 'center' },
  info: { flex: 1 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: 2 },
  name: { color: COLORS.text, fontSize: 15, fontWeight: '700' },
  sourceBadge: { borderRadius: RADIUS.sm, paddingHorizontal: 6, paddingVertical: 2 },
  sourceText: { fontSize: 10, fontWeight: '700' },
  username: { color: COLORS.textSecondary, fontSize: 12, marginBottom: 4 },
  statsRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs },
  stat: { color: COLORS.textSecondary, fontSize: 11 },
  statValue: { color: COLORS.text, fontWeight: '600' },
  statDot: { color: COLORS.textMuted },
  rightCol: { alignItems: 'flex-end' },
  roi: { fontSize: 20, fontWeight: '800' },
  roiLabel: { color: COLORS.textSecondary, fontSize: 10, marginBottom: 4 },
  scoreWrap: { flexDirection: 'row', alignItems: 'baseline' },
  score: { color: COLORS.gold, fontSize: 18, fontWeight: '800' },
  scoreLabel: { color: COLORS.textMuted, fontSize: 11 }
});
