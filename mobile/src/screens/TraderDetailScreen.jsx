import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { LineChart } from 'react-native-chart-kit';
import { Dimensions } from 'react-native';
import { tradersAPI } from '../services/api';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../utils/theme';
import { formatPrice, formatPct, formatNumber, formatCount, timeAgo, sourceLabel } from '../utils/formatters';
import LoadingScreen from '../components/LoadingScreen';

const { width } = Dimensions.get('window');

const SOURCE_COLORS = { binance: '#F0B90B', etoro: '#6AC259', twitter: '#1DA1F2', onchain: '#8B5CF6' };

export default function TraderDetailScreen({ route, navigation }) {
  const { trader: initialTrader } = route.params;
  const [trader, setTrader] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    tradersAPI.get(initialTrader.id)
      .then(setTrader)
      .catch(() => setTrader(initialTrader))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingScreen message="Loading trader..." />;
  if (!trader) return null;

  const chartData = trader.performance_chart?.map(d => d.value) || [10000];
  const chartDates = trader.performance_chart?.map((_, i) => i % 7 === 0 ? `d${i + 1}` : '') || [];

  return (
    <ScrollView style={styles.container}>
      <LinearGradient colors={['#111827', COLORS.background]} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color={COLORS.text} />
        </TouchableOpacity>

        <View style={styles.profileSection}>
          <Image source={{ uri: trader.avatar }} style={styles.avatar} />
          <View style={styles.nameSection}>
            <View style={styles.nameRow}>
              <Text style={styles.name}>{trader.display_name}</Text>
              {trader.verified && <Ionicons name="checkmark-circle" size={20} color={COLORS.primary} />}
            </View>
            <Text style={styles.username}>@{trader.username}</Text>
            <View style={[styles.sourceBadge, { backgroundColor: SOURCE_COLORS[trader.source] + '22' }]}>
              <Text style={[styles.sourceText, { color: SOURCE_COLORS[trader.source] }]}>{sourceLabel(trader.source)}</Text>
            </View>
          </View>
        </View>

        <Text style={styles.description}>{trader.description}</Text>
      </LinearGradient>

      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        <StatBox label="30d ROI" value={formatPct(trader.roi_30d)} color={trader.roi_30d >= 0 ? COLORS.buy : COLORS.sell} />
        <StatBox label="7d ROI" value={formatPct(trader.roi_7d)} color={trader.roi_7d >= 0 ? COLORS.buy : COLORS.sell} />
        <StatBox label="Win Rate" value={`${trader.win_rate}%`} color={COLORS.primary} />
        <StatBox label="Score" value={`${trader.score}/100`} color={COLORS.gold} />
        <StatBox label="AUM" value={formatNumber(trader.aum)} color={COLORS.text} />
        <StatBox label="Followers" value={formatCount(trader.followers_count)} color={COLORS.text} />
      </View>

      {/* Performance Chart */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>30-Day Performance</Text>
        {trader.performance_chart?.length > 0 && (
          <LineChart
            data={{ labels: chartDates, datasets: [{ data: chartData }] }}
            width={width - SPACING.lg * 2}
            height={180}
            chartConfig={{
              backgroundColor: COLORS.surface,
              backgroundGradientFrom: COLORS.surface,
              backgroundGradientTo: COLORS.surface,
              decimalPlaces: 0,
              color: () => COLORS.primary,
              labelColor: () => COLORS.textSecondary,
              propsForDots: { r: '3', strokeWidth: '2', stroke: COLORS.primary },
              propsForBackgroundLines: { stroke: COLORS.surfaceBorder, strokeDasharray: '' }
            }}
            bezier
            style={styles.chart}
          />
        )}
      </View>

      {/* Current Positions */}
      {trader.positions?.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Open Positions</Text>
          {trader.positions.map(pos => (
            <View key={pos.id} style={styles.positionCard}>
              <View style={styles.posHeader}>
                <Text style={styles.posAsset}>{pos.asset}</Text>
                <View style={[styles.dirBadge, { backgroundColor: pos.direction === 'long' ? COLORS.buy + '22' : COLORS.sell + '22' }]}>
                  <Text style={[styles.dirText, { color: pos.direction === 'long' ? COLORS.buy : COLORS.sell }]}>
                    {pos.direction.toUpperCase()}
                  </Text>
                </View>
              </View>
              <View style={styles.posStats}>
                <PosItem label="Entry" value={formatPrice(pos.entry_price)} />
                <PosItem label="Current" value={formatPrice(pos.current_price)} />
                <PosItem label="P&L" value={formatPct(pos.pnl_pct)} color={pos.pnl >= 0 ? COLORS.buy : COLORS.sell} />
                <PosItem label="Since" value={timeAgo(pos.opened_at)} />
              </View>
            </View>
          ))}
        </View>
      )}

      {/* Trade History */}
      {trader.trade_history?.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Trades</Text>
          {trader.trade_history.map(t => (
            <View key={t.id} style={styles.historyRow}>
              <View style={[styles.resultDot, { backgroundColor: t.result === 'win' ? COLORS.buy : COLORS.sell }]} />
              <Text style={styles.historyAsset}>{t.asset}</Text>
              <Text style={styles.historyDir}>{t.direction.toUpperCase()}</Text>
              <Text style={[styles.historyPnl, { color: t.pnl >= 0 ? COLORS.buy : COLORS.sell }]}>
                {formatPct(t.pnl_pct)}
              </Text>
              <Text style={styles.historyTime}>{timeAgo(t.closed_at)}</Text>
            </View>
          ))}
        </View>
      )}

      <View style={{ height: 80 }} />
    </ScrollView>
  );
}

function StatBox({ label, value, color }) {
  return (
    <View style={styles.statBox}>
      <Text style={[styles.statValue, { color: color || COLORS.text }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function PosItem({ label, value, color }) {
  return (
    <View style={styles.posItem}>
      <Text style={styles.posLabel}>{label}</Text>
      <Text style={[styles.posValue, color && { color }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { padding: SPACING.xl, paddingTop: 50 },
  backBtn: { marginBottom: SPACING.lg },
  profileSection: { flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.md },
  avatar: { width: 72, height: 72, borderRadius: 36, marginRight: SPACING.lg, borderWidth: 2, borderColor: COLORS.primary },
  nameSection: { flex: 1 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: 4 },
  name: { color: COLORS.text, fontSize: 22, fontWeight: '800' },
  username: { color: COLORS.textSecondary, fontSize: 14, marginBottom: SPACING.sm },
  sourceBadge: { alignSelf: 'flex-start', borderRadius: RADIUS.sm, paddingHorizontal: SPACING.sm, paddingVertical: 3 },
  sourceText: { fontSize: 11, fontWeight: '700' },
  description: { color: COLORS.textSecondary, fontSize: 14, lineHeight: 20, marginTop: SPACING.sm },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: SPACING.md, marginBottom: SPACING.md },
  statBox: { width: '33.33%', padding: SPACING.md, alignItems: 'center', backgroundColor: COLORS.surface, borderWidth: 0.5, borderColor: COLORS.surfaceBorder },
  statValue: { fontSize: 18, fontWeight: '800', marginBottom: 3 },
  statLabel: { color: COLORS.textSecondary, fontSize: 11 },
  section: { padding: SPACING.lg, borderTopWidth: 1, borderTopColor: COLORS.surfaceBorder },
  sectionTitle: { color: COLORS.text, fontSize: 17, fontWeight: '700', marginBottom: SPACING.md },
  chart: { borderRadius: RADIUS.lg },
  positionCard: { backgroundColor: COLORS.surface, borderRadius: RADIUS.md, padding: SPACING.md, marginBottom: SPACING.sm, borderWidth: 1, borderColor: COLORS.surfaceBorder },
  posHeader: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: SPACING.sm },
  posAsset: { color: COLORS.text, fontSize: 17, fontWeight: '700' },
  dirBadge: { borderRadius: RADIUS.sm, paddingHorizontal: SPACING.sm, paddingVertical: 3 },
  dirText: { fontSize: 11, fontWeight: '700' },
  posStats: { flexDirection: 'row', justifyContent: 'space-between' },
  posItem: { alignItems: 'center' },
  posLabel: { color: COLORS.textSecondary, fontSize: 10, marginBottom: 2 },
  posValue: { color: COLORS.text, fontSize: 13, fontWeight: '600' },
  historyRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: SPACING.sm, borderBottomWidth: 1, borderBottomColor: COLORS.surfaceBorder, gap: SPACING.sm },
  resultDot: { width: 8, height: 8, borderRadius: 4 },
  historyAsset: { color: COLORS.text, fontSize: 14, fontWeight: '600', width: 50 },
  historyDir: { color: COLORS.textSecondary, fontSize: 12, width: 40 },
  historyPnl: { flex: 1, fontSize: 14, fontWeight: '600' },
  historyTime: { color: COLORS.textMuted, fontSize: 12 },
  gold: { color: COLORS.gold }
});
