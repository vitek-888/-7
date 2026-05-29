import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { signalsAPI } from '../services/api';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../utils/theme';
import { formatPrice, formatPct, timeAgo, actionColor, sourceLabel } from '../utils/formatters';
import LoadingScreen from '../components/LoadingScreen';

export default function SignalDetailScreen({ route, navigation }) {
  const { signal: initial } = route.params;
  const [signal, setSignal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [executing, setExecuting] = useState(false);

  useEffect(() => {
    signalsAPI.get(initial.id)
      .then(setSignal)
      .catch(() => setSignal(initial))
      .finally(() => setLoading(false));
  }, []);

  async function handleExecute() {
    Alert.alert(
      'Execute Signal',
      `Place a ${signal.action} order for ${signal.asset} at $${signal.entry_price}?\n\nStop Loss: $${signal.stop_loss}\nTake Profit: $${signal.take_profit}`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Execute', style: 'default',
          onPress: async () => {
            setExecuting(true);
            try {
              const res = await signalsAPI.execute({ signal_id: signal.id });
              Alert.alert('Signal Executed', `${res.action} ${res.asset} order placed!\n\nMock execution — connect Binance API for live trading.`);
            } catch (e) {
              Alert.alert('Error', e.message);
            } finally {
              setExecuting(false);
            }
          }
        }
      ]
    );
  }

  if (loading) return <LoadingScreen message="Loading signal..." />;
  if (!signal) return null;

  const actionClr = actionColor(signal.action, COLORS);
  const reward = signal.take_profit - signal.entry_price;
  const risk = signal.entry_price - signal.stop_loss;
  const rrRatio = signal.action === 'SELL' ? (signal.entry_price - signal.take_profit) / (signal.stop_loss - signal.entry_price) : reward / risk;

  return (
    <ScrollView style={styles.container}>
      <LinearGradient colors={['#111827', COLORS.background]} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color={COLORS.text} />
        </TouchableOpacity>

        <View style={styles.titleRow}>
          <Text style={styles.asset}>{signal.asset}</Text>
          <View style={[styles.actionBadge, { backgroundColor: actionClr }]}>
            <Text style={styles.actionText}>{signal.action}</Text>
          </View>
        </View>
        <Text style={styles.assetType}>{signal.asset_type?.toUpperCase()} · {signal.timeframe} chart</Text>

        <View style={styles.confidenceRow}>
          <View style={styles.confItem}>
            <Text style={[styles.confValue, {
              color: signal.confidence >= 80 ? COLORS.buy : signal.confidence >= 65 ? COLORS.warning : COLORS.sell
            }]}>{signal.confidence}%</Text>
            <Text style={styles.confLabel}>Confidence</Text>
          </View>
          <View style={styles.confDivider} />
          <View style={styles.confItem}>
            <Text style={styles.confValue}>{signal.traders_count}/{signal.total_traders}</Text>
            <Text style={styles.confLabel}>Top Traders</Text>
          </View>
          <View style={styles.confDivider} />
          <View style={styles.confItem}>
            <Text style={styles.confValue}>1:{rrRatio.toFixed(1)}</Text>
            <Text style={styles.confLabel}>Risk/Reward</Text>
          </View>
        </View>
      </LinearGradient>

      {/* Price Levels */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Price Levels</Text>
        <View style={styles.levelsCard}>
          <LevelRow label="Entry Price" value={formatPrice(signal.entry_price)} color={COLORS.text} icon="enter" />
          <LevelRow label="Stop Loss" value={formatPrice(signal.stop_loss)} color={COLORS.sell} icon="shield-half" />
          <LevelRow label="Take Profit" value={formatPrice(signal.take_profit)} color={COLORS.buy} icon="trending-up" />
        </View>

        <View style={styles.riskCard}>
          <View style={styles.riskItem}>
            <Text style={styles.riskLabel}>Max Risk</Text>
            <Text style={[styles.riskValue, { color: COLORS.sell }]}>{formatPrice(Math.abs(risk))} ({Math.abs(risk / signal.entry_price * 100).toFixed(1)}%)</Text>
          </View>
          <View style={styles.riskItem}>
            <Text style={styles.riskLabel}>Potential Gain</Text>
            <Text style={[styles.riskValue, { color: COLORS.buy }]}>{formatPrice(Math.abs(reward))} ({Math.abs(reward / signal.entry_price * 100).toFixed(1)}%)</Text>
          </View>
        </View>
      </View>

      {/* Technical Indicators */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Technical Indicators</Text>
        <View style={styles.indicatorsCard}>
          <IndicatorRow label="RSI (14)" value={signal.rsi} note={signal.rsi > 70 ? 'Overbought' : signal.rsi < 30 ? 'Oversold' : 'Neutral'} color={signal.rsi > 70 ? COLORS.sell : signal.rsi < 30 ? COLORS.buy : COLORS.warning} />
          <IndicatorRow label="MACD" value={signal.macd?.toUpperCase()} note="Signal line cross" color={signal.macd === 'bullish' ? COLORS.buy : signal.macd === 'bearish' ? COLORS.sell : COLORS.warning} />
          <IndicatorRow label="Timeframe" value={signal.timeframe} note="Analysis period" color={COLORS.primary} />
        </View>
      </View>

      {/* Reasoning */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Signal Reasoning</Text>
        <View style={styles.reasoningCard}>
          <Ionicons name="analytics" size={20} color={COLORS.primary} style={{ marginBottom: SPACING.sm }} />
          <Text style={styles.reasoningText}>{signal.reasoning}</Text>
        </View>
      </View>

      {/* Traders who triggered */}
      {signal.trader_details?.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Triggered by</Text>
          {signal.trader_details.map(t => (
            <View key={t.id} style={styles.traderRow}>
              <View style={styles.traderDot} />
              <Text style={styles.traderName}>{t.username}</Text>
              <Text style={styles.traderSource}>{sourceLabel(t.source)}</Text>
              <Text style={[styles.traderRoi, { color: COLORS.buy }]}>ROI: {formatPct(t.roi_30d)}</Text>
              <Text style={styles.traderScore}>{t.score}/100</Text>
            </View>
          ))}
        </View>
      )}

      {/* Time info */}
      <View style={styles.section}>
        <Text style={styles.timeInfo}>Signal created {timeAgo(signal.created_at)}</Text>
        <Text style={styles.timeInfo}>Expires {timeAgo(signal.expires_at).replace('ago', 'from now')}</Text>
      </View>

      {/* Execute Button */}
      <View style={styles.executeWrap}>
        <TouchableOpacity onPress={handleExecute} disabled={executing} style={styles.executeBtn} activeOpacity={0.85}>
          <LinearGradient colors={[actionClr, actionClr + 'CC']} style={styles.executeGradient}>
            <Ionicons name={signal.action === 'BUY' ? 'trending-up' : 'trending-down'} size={20} color="#fff" />
            <Text style={styles.executeText}>{executing ? 'Executing...' : `Execute ${signal.action} Signal`}</Text>
          </LinearGradient>
        </TouchableOpacity>
        <Text style={styles.mockWarning}>⚠️ Mock mode — connect exchange API for live trading</Text>
      </View>

      <View style={{ height: 80 }} />
    </ScrollView>
  );
}

function LevelRow({ label, value, color, icon }) {
  return (
    <View style={styles.levelRow}>
      <Ionicons name={icon} size={16} color={color} />
      <Text style={styles.levelLabel}>{label}</Text>
      <Text style={[styles.levelValue, { color }]}>{value}</Text>
    </View>
  );
}

function IndicatorRow({ label, value, note, color }) {
  return (
    <View style={styles.indRow}>
      <Text style={styles.indLabel}>{label}</Text>
      <Text style={[styles.indValue, { color }]}>{value}</Text>
      <Text style={styles.indNote}>{note}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { padding: SPACING.xl, paddingTop: 50 },
  backBtn: { marginBottom: SPACING.lg },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, marginBottom: SPACING.xs },
  asset: { color: COLORS.text, fontSize: 32, fontWeight: '900' },
  actionBadge: { borderRadius: RADIUS.sm, paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs },
  actionText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  assetType: { color: COLORS.textSecondary, fontSize: 13, marginBottom: SPACING.xl },
  confidenceRow: { flexDirection: 'row', backgroundColor: COLORS.surface + 'AA', borderRadius: RADIUS.lg, padding: SPACING.lg, borderWidth: 1, borderColor: COLORS.surfaceBorder },
  confItem: { flex: 1, alignItems: 'center' },
  confValue: { color: COLORS.text, fontSize: 22, fontWeight: '800', marginBottom: 3 },
  confLabel: { color: COLORS.textSecondary, fontSize: 11 },
  confDivider: { width: 1, backgroundColor: COLORS.surfaceBorder },
  section: { padding: SPACING.lg, borderTopWidth: 1, borderTopColor: COLORS.surfaceBorder },
  sectionTitle: { color: COLORS.text, fontSize: 17, fontWeight: '700', marginBottom: SPACING.md },
  levelsCard: { backgroundColor: COLORS.surface, borderRadius: RADIUS.md, padding: SPACING.md, borderWidth: 1, borderColor: COLORS.surfaceBorder, gap: SPACING.md, marginBottom: SPACING.md },
  levelRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  levelLabel: { color: COLORS.textSecondary, flex: 1, fontSize: 14 },
  levelValue: { fontSize: 16, fontWeight: '700' },
  riskCard: { flexDirection: 'row', gap: SPACING.md },
  riskItem: { flex: 1, backgroundColor: COLORS.surface, borderRadius: RADIUS.md, padding: SPACING.md, borderWidth: 1, borderColor: COLORS.surfaceBorder },
  riskLabel: { color: COLORS.textSecondary, fontSize: 12, marginBottom: 4 },
  riskValue: { fontSize: 14, fontWeight: '700' },
  indicatorsCard: { backgroundColor: COLORS.surface, borderRadius: RADIUS.md, padding: SPACING.md, borderWidth: 1, borderColor: COLORS.surfaceBorder, gap: SPACING.md },
  indRow: { flexDirection: 'row', alignItems: 'center' },
  indLabel: { color: COLORS.textSecondary, fontSize: 14, width: 100 },
  indValue: { fontSize: 14, fontWeight: '700', width: 80 },
  indNote: { color: COLORS.textMuted, fontSize: 12, flex: 1 },
  reasoningCard: { backgroundColor: COLORS.surface, borderRadius: RADIUS.md, padding: SPACING.lg, borderWidth: 1, borderColor: COLORS.surfaceBorder, borderLeftWidth: 3, borderLeftColor: COLORS.primary },
  reasoningText: { color: COLORS.textSecondary, fontSize: 14, lineHeight: 22 },
  traderRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: SPACING.sm, borderBottomWidth: 1, borderBottomColor: COLORS.surfaceBorder, gap: SPACING.sm },
  traderDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.primary },
  traderName: { color: COLORS.text, fontSize: 14, fontWeight: '600', flex: 1 },
  traderSource: { color: COLORS.textMuted, fontSize: 11, width: 60 },
  traderRoi: { fontSize: 13, fontWeight: '600', width: 80 },
  traderScore: { color: COLORS.gold, fontSize: 13, fontWeight: '700' },
  timeInfo: { color: COLORS.textMuted, fontSize: 12, marginBottom: 4 },
  executeWrap: { padding: SPACING.lg },
  executeBtn: { borderRadius: RADIUS.lg, overflow: 'hidden', marginBottom: SPACING.sm },
  executeGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 16, gap: SPACING.sm },
  executeText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  mockWarning: { color: COLORS.textMuted, fontSize: 12, textAlign: 'center' }
});
