import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, SPACING, RADIUS } from '../utils/theme';
import { formatPrice, formatPct } from '../utils/formatters';

export default function PriceCard({ asset }) {
  const isPositive = asset.change24h >= 0;
  const changeColor = isPositive ? COLORS.buy : COLORS.sell;

  return (
    <View style={styles.card}>
      <Text style={styles.symbol}>{asset.symbol}</Text>
      <Text style={styles.price}>{formatPrice(asset.price)}</Text>
      <Text style={[styles.change, { color: changeColor }]}>
        {isPositive ? '▲' : '▼'} {Math.abs(asset.change24h).toFixed(2)}%
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginRight: SPACING.sm,
    minWidth: 110,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    alignItems: 'center'
  },
  symbol: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '600', marginBottom: 3 },
  price: { color: COLORS.text, fontSize: 14, fontWeight: '700', marginBottom: 2 },
  change: { fontSize: 12, fontWeight: '600' }
});
