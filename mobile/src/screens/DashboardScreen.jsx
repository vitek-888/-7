import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, ScrollView, RefreshControl, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { signalsAPI, marketAPI } from '../services/api';
import useStore from '../store/useStore';
import SignalCard from '../components/SignalCard';
import MarketConsensus from '../components/MarketConsensus';
import PriceCard from '../components/PriceCard';
import WhaleAlertCard from '../components/WhaleAlertCard';
import { COLORS, SPACING, RADIUS } from '../utils/theme';
import { formatPct } from '../utils/formatters';

export default function DashboardScreen({ navigation }) {
  const [refreshing, setRefreshing] = useState(false);
  const { signals, setSignals, signalSummary, setSignalSummary, prices, setPrices, portfolio } = useStore();

  async function loadData() {
    try {
      const [signalsRes, summaryRes, pricesRes] = await Promise.all([
        signalsAPI.list({ status: 'active' }),
        signalsAPI.summary(),
        marketAPI.prices()
      ]);
      setSignals(signalsRes.signals || []);
      setSignalSummary(summaryRes);
      setPrices(pricesRes);
    } catch (e) {
      console.warn('Dashboard load error:', e.message);
    }
  }

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, []);

  useEffect(() => { loadData(); }, []);

  const topSignals = signals.slice(0, 6);

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
    >
      {/* Header */}
      <LinearGradient colors={['#111827', '#0A0E1A']} style={styles.header}>
        <View>
          <Text style={styles.greeting}>Good morning 👋</Text>
          <Text style={styles.headerTitle}>Market Overview</Text>
        </View>
        <TouchableOpacity style={styles.notifBtn} onPress={() => {}}>
          <Ionicons name="notifications" size={22} color={COLORS.textSecondary} />
          <View style={styles.notifDot} />
        </TouchableOpacity>
      </LinearGradient>

      {/* Portfolio mini-summary */}
      {portfolio && (
        <View style={styles.portfolioBar}>
          <View style={styles.portfolioItem}>
            <Text style={styles.portfolioLabel}>Portfolio</Text>
            <Text style={styles.portfolioValue}>${portfolio.total_value.toLocaleString('en-US', { minimumFractionDigits: 2 })}</Text>
          </View>
          <View style={styles.portfolioDivider} />
          <View style={styles.portfolioItem}>
            <Text style={styles.portfolioLabel}>P&L Today</Text>
            <Text style={[styles.portfolioValue, { color: portfolio.pnl >= 0 ? COLORS.buy : COLORS.sell }]}>
              {formatPct(portfolio.pnl_pct)}
            </Text>
          </View>
          <View style={styles.portfolioDivider} />
          <View style={styles.portfolioItem}>
            <Text style={styles.portfolioLabel}>Active Trades</Text>
            <Text style={styles.portfolioValue}>{portfolio.positions?.length || 0}</Text>
          </View>
        </View>
      )}

      {/* Live Prices Scroll */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Live Prices</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pricesScroll}>
          {[...(prices.crypto || []), ...(prices.stocks || [])].map(a => (
            <PriceCard key={a.symbol} asset={a} />
          ))}
        </ScrollView>
      </View>

      {/* Market Consensus */}
      <MarketConsensus summary={signalSummary} />

      {/* Top Signals */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Top Signals</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Signals')}>
            <Text style={styles.seeAll}>See all →</Text>
          </TouchableOpacity>
        </View>
        {topSignals.length === 0 ? (
          <Text style={styles.empty}>Loading signals...</Text>
        ) : (
          topSignals.map(s => (
            <SignalCard key={s.id} signal={s} onPress={() => navigation.navigate('SignalDetail', { signal: s })} />
          ))
        )}
      </View>

      {/* Whale Alerts */}
      {signalSummary?.whale_alerts?.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Whale Activity</Text>
          <View style={styles.whalesCard}>
            {signalSummary.whale_alerts.map(a => (
              <WhaleAlertCard key={a.id} alert={a} />
            ))}
          </View>
        </View>
      )}

      <View style={{ height: 80 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: SPACING.xl, paddingTop: 50 },
  greeting: { color: COLORS.textSecondary, fontSize: 13 },
  headerTitle: { color: COLORS.text, fontSize: 24, fontWeight: '800', marginTop: 2 },
  notifBtn: { position: 'relative', padding: SPACING.sm },
  notifDot: { position: 'absolute', top: 8, right: 8, width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.danger },
  portfolioBar: { flexDirection: 'row', backgroundColor: COLORS.surface, marginHorizontal: SPACING.lg, borderRadius: RADIUS.lg, padding: SPACING.md, marginBottom: SPACING.md, borderWidth: 1, borderColor: COLORS.surfaceBorder },
  portfolioItem: { flex: 1, alignItems: 'center' },
  portfolioLabel: { color: COLORS.textSecondary, fontSize: 11, marginBottom: 3 },
  portfolioValue: { color: COLORS.text, fontSize: 15, fontWeight: '700' },
  portfolioDivider: { width: 1, backgroundColor: COLORS.surfaceBorder, marginVertical: 4 },
  section: { marginBottom: SPACING.lg },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: SPACING.lg, marginBottom: SPACING.md },
  sectionTitle: { color: COLORS.text, fontSize: 18, fontWeight: '700', paddingHorizontal: SPACING.lg, marginBottom: SPACING.md },
  seeAll: { color: COLORS.primary, fontSize: 14, fontWeight: '600' },
  pricesScroll: { paddingHorizontal: SPACING.lg },
  empty: { color: COLORS.textMuted, textAlign: 'center', padding: SPACING.xl },
  whalesCard: { backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, marginHorizontal: SPACING.lg, padding: SPACING.md, borderWidth: 1, borderColor: COLORS.surfaceBorder }
});
