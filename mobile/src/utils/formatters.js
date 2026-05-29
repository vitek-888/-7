export function formatPrice(price, decimals) {
  if (price === undefined || price === null) return '$0.00';
  if (price >= 1000) return `$${price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  if (price >= 1) return `$${price.toFixed(decimals ?? 4)}`;
  return `$${price.toFixed(8)}`;
}

export function formatPct(pct, decimals = 2) {
  if (pct === undefined || pct === null) return '0.00%';
  const sign = pct >= 0 ? '+' : '';
  return `${sign}${pct.toFixed(decimals)}%`;
}

export function formatNumber(n) {
  if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `$${(n / 1e3).toFixed(1)}K`;
  return `$${n}`;
}

export function formatCount(n) {
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(1)}K`;
  return `${n}`;
}

export function timeAgo(isoString) {
  const diff = Date.now() - new Date(isoString).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export function sourceLabel(source) {
  const map = { binance: 'Binance', etoro: 'eToro', twitter: 'Twitter/X', onchain: 'On-Chain' };
  return map[source] || source;
}

export function actionColor(action, colors) {
  if (action === 'BUY') return colors.buy;
  if (action === 'SELL') return colors.sell;
  return colors.hold;
}
