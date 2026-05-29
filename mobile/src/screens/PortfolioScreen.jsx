import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, ScrollView, RefreshControl, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { LineChart } from 'react-native-chart-kit';
import { Ionicons } from '@expo/vector-icons';
import { portfolioAPI } from '../services/api';
import useStore from '../store/useStore';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../utils/theme';
import { formatPrice, formatPct } from '../utils/formatters';

const { width } = Dimensions.get('window');

export default function PortfolioScreen() {
  const [refreshing, setRefreshing] = useState(false);
  const [perfPeriod, setPerfPeriod] = useState('7d');
  const [perfData, setPerfData] = useState(null);
  const { portfolio, setPortfolio } = useStore();

  async function loadData() {
    try {
      const [port, perf] = await Promise.all([
        portfolioAPI.get(),
        portfolioAPI.performance(perfPeriod)
      ]);
      setPortfolio(port);
      setPerfData(perf);
    } catch (e) {
      console.warn('Portfolio load error:', e.message);
    }
  }

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, [perfPeriod]);

  useEffect(() => { loadData(); }, [perfPeriod]);

  const chartValues = perfData?.performance?.map(d => d.value) || [20000];
  const chartLabels = perfData?.performance?.filter((_, i, arr) => i % Math.max(1, Math.floor(arr.length / 5)) === 0).map(d => d.date.slice(5)) || [];

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
    >
      {/* Header */}
      <LinearGradient colors={['#111827', COLORS.background]} style={styles.header}>
        <Text style={styles.headerLabel}>Total Portfolio Value</Text>
        <Text style={styles.totalValue}>
          ${portfolio?.total_value?.toLocaleString('en-US', { minimumFractionDigits: 2 }) || '0.00'}
        </Text>
        <View style={styles.pnlRow}>
          <View style={[styles.pnlBadge, { backgroundColor: (portfolio?.pnl || 0) >= 0 ? COLORS.buy + '22' : COLORS.sell + '22' }]}>
            <Ionicons
              name={(portfolio?.pnl || 0) >= 0 ? 'trending-up' : 'trending-down'}
              size={14}
              color={(portfolio?.pnl || 0) >= 0 ? COLORS.buy : COLORS.sell}
            />
            <Text style={[styles.pnlText, { color: (portfolio?.pnl || 0) >= 0 ? COLORS.buy : COLORS.sell }]}>
              {formatPct(portfolio?.pnl_pct || 0)} (${Math.abs(portfolio?.pnl || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })})
            </Text>
          </View>
          <Text style={styles.pnlSub}>vs ${portfolio?.invested?.toLocaleString()} invested</Text>
        </View>
      </LinearGradient>

      {/* Performance Chart */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Performance</Text>
          <View style={styles.periodRow}>
            {['7d', '30d', '90d'].map(p => (
              <TouchableOpacity key={p} onPress={() => setPerfPeriod(p)}>
                <Text style={[styles.periodChip, perfPeriod === p && styles.periodChipActive]}>{p}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        {chartValues.length > 1 && (
          <LineChart
            data={{ labels: chartLabels, datasets: [{ data: chartValues }] }}
            width={width - SPACING.lg * 2}
            height={200}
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
            formatYLabel={v => `$${(parseInt(v) / 1000).toFixed(0)}k`}
          />
        )}
      </View>

      {/* Positions */}
      {portfolio?.positions?.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Open Positions</Text>
          {portfolio.positions.map(pos => (
            <PositionRow key={pos.asset} pos={pos} />
          ))}
        </View>
      )}

      {/* Stats */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Portfolio Stats</Text>
        <View style={styles.statsGrid}>
          <StatCard label="Total Return" value={formatPct(portfolio?.pnl_pct)} color={COLORS.buy} icon="trending-up" />
          <StatCard label="Open Positions" value={portfolio?.positions?.length || 0} color={COLORS.primary} icon="layers" />
          <StatCard label="Invested" value={`$${(portfolio?.invested || 0).toLocaleString()}`} color={COLORS.text} icon="wallet" />
          <StatCard label="Free Cash" value={`$${Math.max(0, (portfolio?.total_value || 0) - (portfolio?.invested || 0)).toFixed(0)}`} color={COLORS.accent} icon="cash" />
        </View>
      </View>

      <View style={{ height: 80 }} />
    </ScrollView>
  );
}

function PositionRow({ pos }) {
  const pnlColor = pos.pnl >= 0 ? COLORS.buy : COLORS.sell;

  return (
    <View style={styles.posCard}>
      <View style={styles.posTop}>
        <Text style={styles.posAsset}>{pos.asset}</Text>
        <Text style={[styles.posPnl, { color: pnlColor }]}>{formatPct(pos.pnl_pct)}</Text>
      </View>
      <View style={styles.posBottom}>
        <PosDetail label="Size" value={String(pos.size)} />
        <PosDetail label="Entry" value={formatPrice(pos.entry_price)} />
        <PosDetail label="Current" value={formatPrice(pos.current_price)} />
        <PosDetail label="Value" value={`$${pos.value?.toFixed(2) || '0.00'}`} />
      </View>
      <View style={styles.posLevels}>
        <View style={styles.slBadge}>
          <Ionicons name="shield-half" size={12} color={COLORS.sell} />
          <Text style={[styles.slText, { color: COLORS.sell }]}>SL: {formatPrice(pos.stop_loss)}</Text>
        </View>
        <View style={styles.tpBadge}>
          <Ionicons name="flag" size={12} color={COLORS.buy} />
          <Text style={[styles.slText, { color: COLORS.buy }]}>TP: {formatPrice(pos.take_profit)}</Text>
        </View>
      </View>
    </View>
  );
}

function PosDetail({ label, value }) {
  return (
    <View style={styles.posDetail}>
      <Text style={styles.posDetailLabel}>{label}</Text>
      <Text style={styles.posDetailValue}>{value}</Text>
    </View>
  );
}

function StatCard({ label, value, color, icon }) {
  return (
    <View style={styles.statCard}>
      <Ionicons name={icon} size={20} color={color} style={{ marginBottom: SPACING.sm }} />
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { padding: SPACING.xl, paddingTop: 50, alignItems: 'center' },
  headerLabel: { color: COLORS.textSecondary, fontSize: 13, marginBottom: SPACING.sm },
  totalValue: { color: COLORS.text, fontSize: 40, fontWeight: '900', marginBottom: SPACING.sm },
  pnlRow: { alignItems: 'center', gap: SPACING.sm },
  pnlBadge: { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs, borderRadius: RADIUS.full, paddingHorizontal: SPACING.md, paddingVertical: 5 },
  pnlText: { fontSize: 15, fontWeight: '700' },
  pnlSub: { color: COLORS.textMuted, fontSize: 12 },
  section: { padding: SPACING.lg, borderTopWidth: 1, borderTopColor: COLORS.surfaceBorder },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.md },
  sectionTitle: { color: COLORS.text, fontSize: 18, fontWeight: '700' },
  periodRow: { flexDirection: 'row', gap: SPACING.sm },
  periodChip: { color: COLORS.textSecondary, fontSize: 13, paddingHorizontal: SPACING.md, paddingVertical: 5, borderRadius: RADIUS.full, borderWidth: 1, borderColor: COLORS.surfaceBorder },
  periodChipActive: { color: '#fff', backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chart: { borderRadius: RADIUS.lg },
  posCard: { backgroundColor: COLORS.surface, borderRadius: RADIUS.md, padding: SPACING.md, marginBottom: SPACING.sm, borderWidth: 1, borderColor: COLORS.surfaceBorder },
  posTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: SPACING.sm },
  posAsset: { color: COLORS.text, fontSize: 17, fontWeight: '700' },
  posPnl: { fontSize: 17, fontWeight: '700' },
  posBottom: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: SPACING.sm },
  posDetail: { alignItems: 'center' },
  posDetailLabel: { color: COLORS.textSecondary, fontSize: 10, marginBottom: 2 },
  posDetailValue: { color: COLORS.text, fontSize: 13, fontWeight: '600' },
  posLevels: { flexDirection: 'row', gap: SPACING.md },
  slBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: COLORS.sell + '11', borderRadius: RADIUS.sm, paddingHorizontal: SPACING.sm, paddingVertical: 3 },
  tpBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: COLORS.buy + '11', borderRadius: RADIUS.sm, paddingHorizontal: SPACING.sm, paddingVertical: 3 },
  slText: { fontSize: 12, fontWeight: '600' },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  statCard: { flex: 1, minWidth: '45%', backgroundColor: COLORS.surface, borderRadius: RADIUS.md, padding: SPACING.lg, borderWidth: 1, borderColor: COLORS.surfaceBorder, alignItems: 'center' },
  statValue: { fontSize: 20, fontWeight: '800', marginBottom: 4 },
  statLabel: { color: COLORS.textSecondary, fontSize: 12 }
});
