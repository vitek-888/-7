import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, TextInput, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { tradersAPI } from '../services/api';
import useStore from '../store/useStore';
import TraderCard from '../components/TraderCard';
import { COLORS, SPACING, RADIUS } from '../utils/theme';

const SOURCES = [null, 'binance', 'etoro', 'twitter'];
const SOURCE_LABELS = { null: 'All', binance: 'Binance', etoro: 'eToro', twitter: 'Twitter' };

export default function TradersScreen({ navigation }) {
  const [refreshing, setRefreshing] = useState(false);
  const [selectedSource, setSelectedSource] = useState(null);
  const [search, setSearch] = useState('');
  const { traders, setTraders } = useStore();

  async function loadTraders(source) {
    try {
      const params = {};
      if (source) params.source = source;
      const res = await tradersAPI.list(params);
      setTraders(res.traders || []);
    } catch (e) {
      console.warn('Traders load error:', e.message);
    }
  }

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadTraders(selectedSource);
    setRefreshing(false);
  }, [selectedSource]);

  useEffect(() => { loadTraders(selectedSource); }, [selectedSource]);

  const filtered = traders.filter(t =>
    !search || t.username.toLowerCase().includes(search.toLowerCase()) || t.display_name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <View style={styles.container}>
      <View style={styles.headerArea}>
        <Text style={styles.title}>Top Traders</Text>
        <Text style={styles.subtitle}>Ranked by performance & reliability</Text>
        <View style={styles.searchWrap}>
          <Ionicons name="search" size={18} color={COLORS.textSecondary} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search traders..."
            placeholderTextColor={COLORS.textMuted}
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={18} color={COLORS.textMuted} />
            </TouchableOpacity>
          )}
        </View>
        <View style={styles.filterRow}>
          {SOURCES.map(src => (
            <TouchableOpacity
              key={String(src)}
              style={[styles.filterChip, selectedSource === src && styles.filterChipActive]}
              onPress={() => setSelectedSource(src)}
            >
              <Text style={[styles.filterChipText, selectedSource === src && styles.filterChipTextActive]}>
                {SOURCE_LABELS[String(src)]}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={t => t.id}
        renderItem={({ item, index }) => (
          <TraderCard
            trader={item}
            rank={index + 1}
            onPress={() => navigation.navigate('TraderDetail', { trader: item })}
          />
        )}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
        ListEmptyComponent={<Text style={styles.empty}>No traders found</Text>}
        contentContainerStyle={{ paddingBottom: 80 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  headerArea: { paddingTop: 50, paddingBottom: SPACING.md, borderBottomWidth: 1, borderBottomColor: COLORS.surfaceBorder },
  title: { color: COLORS.text, fontSize: 24, fontWeight: '800', paddingHorizontal: SPACING.lg },
  subtitle: { color: COLORS.textSecondary, fontSize: 13, paddingHorizontal: SPACING.lg, marginBottom: SPACING.md },
  searchWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.surface, borderRadius: RADIUS.md, marginHorizontal: SPACING.lg, paddingHorizontal: SPACING.md, borderWidth: 1, borderColor: COLORS.surfaceBorder, marginBottom: SPACING.md },
  searchIcon: { marginRight: SPACING.sm },
  searchInput: { flex: 1, color: COLORS.text, fontSize: 14, paddingVertical: 10 },
  filterRow: { flexDirection: 'row', gap: SPACING.sm, paddingHorizontal: SPACING.lg },
  filterChip: { paddingHorizontal: SPACING.md, paddingVertical: 6, borderRadius: RADIUS.full, borderWidth: 1, borderColor: COLORS.surfaceBorder, backgroundColor: COLORS.surface },
  filterChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  filterChipText: { color: COLORS.textSecondary, fontSize: 13, fontWeight: '600' },
  filterChipTextActive: { color: '#fff' },
  empty: { color: COLORS.textMuted, textAlign: 'center', marginTop: 60, fontSize: 15 }
});
