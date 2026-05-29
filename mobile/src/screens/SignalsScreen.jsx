import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, RefreshControl } from 'react-native';
import { signalsAPI } from '../services/api';
import useStore from '../store/useStore';
import SignalCard from '../components/SignalCard';
import { COLORS, SPACING, RADIUS } from '../utils/theme';

const ACTION_FILTERS = [null, 'BUY', 'SELL', 'HOLD'];
const TYPE_FILTERS = [null, 'crypto', 'stock'];
const CONF_FILTERS = [0, 70, 80, 90];

export default function SignalsScreen({ navigation }) {
  const [refreshing, setRefreshing] = useState(false);
  const [actionFilter, setActionFilter] = useState(null);
  const [typeFilter, setTypeFilter] = useState(null);
  const [confFilter, setConfFilter] = useState(0);
  const { signals, setSignals } = useStore();

  async function load() {
    try {
      const params = {};
      if (actionFilter) params.action = actionFilter;
      if (typeFilter) params.asset_type = typeFilter;
      if (confFilter > 0) params.min_confidence = confFilter;
      const res = await signalsAPI.list(params);
      setSignals(res.signals || []);
    } catch (e) {
      console.warn('Signals load error:', e.message);
    }
  }

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [actionFilter, typeFilter, confFilter]);

  useEffect(() => { load(); }, [actionFilter, typeFilter, confFilter]);

  return (
    <View style={styles.container}>
      <View style={styles.headerArea}>
        <Text style={styles.title}>Signals</Text>
        <Text style={styles.subtitle}>{signals.length} active signals from top traders</Text>

        <View style={styles.filterSection}>
          <FilterRow
            label="Action"
            options={ACTION_FILTERS}
            labels={{ null: 'All', BUY: 'BUY', SELL: 'SELL', HOLD: 'HOLD' }}
            colors={{ BUY: COLORS.buy, SELL: COLORS.sell, HOLD: COLORS.warning }}
            selected={actionFilter}
            onSelect={setActionFilter}
          />
          <FilterRow
            label="Market"
            options={TYPE_FILTERS}
            labels={{ null: 'All', crypto: 'Crypto', stock: 'Stocks' }}
            selected={typeFilter}
            onSelect={setTypeFilter}
          />
          <FilterRow
            label="Min Confidence"
            options={CONF_FILTERS}
            labels={{ 0: 'Any', 70: '70%+', 80: '80%+', 90: '90%+' }}
            selected={confFilter}
            onSelect={setConfFilter}
          />
        </View>
      </View>

      <FlatList
        data={signals}
        keyExtractor={s => s.id}
        renderItem={({ item }) => (
          <SignalCard signal={item} onPress={() => navigation.navigate('SignalDetail', { signal: item })} />
        )}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
        ListEmptyComponent={<Text style={styles.empty}>No signals match your filters</Text>}
        contentContainerStyle={{ paddingBottom: 80 }}
      />
    </View>
  );
}

function FilterRow({ label, options, labels, colors = {}, selected, onSelect }) {
  return (
    <View style={styles.filterRow}>
      <Text style={styles.filterLabel}>{label}:</Text>
      {options.map(opt => {
        const isActive = selected === opt;
        const clr = colors[String(opt)];
        return (
          <TouchableOpacity
            key={String(opt)}
            style={[styles.chip, isActive && { backgroundColor: clr || COLORS.primary, borderColor: clr || COLORS.primary }]}
            onPress={() => onSelect(isActive ? (typeof opt === 'number' ? 0 : null) : opt)}
          >
            <Text style={[styles.chipText, isActive && { color: '#fff' }]}>{labels[String(opt)]}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  headerArea: { paddingTop: 50, paddingBottom: SPACING.md, borderBottomWidth: 1, borderBottomColor: COLORS.surfaceBorder },
  title: { color: COLORS.text, fontSize: 24, fontWeight: '800', paddingHorizontal: SPACING.lg },
  subtitle: { color: COLORS.textSecondary, fontSize: 13, paddingHorizontal: SPACING.lg, marginBottom: SPACING.md },
  filterSection: { paddingHorizontal: SPACING.lg, gap: SPACING.sm },
  filterRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, flexWrap: 'wrap' },
  filterLabel: { color: COLORS.textSecondary, fontSize: 12, width: 90 },
  chip: { paddingHorizontal: SPACING.md, paddingVertical: 5, borderRadius: RADIUS.full, borderWidth: 1, borderColor: COLORS.surfaceBorder, backgroundColor: COLORS.surface },
  chipText: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '600' },
  empty: { color: COLORS.textMuted, textAlign: 'center', marginTop: 60, fontSize: 15 }
});
