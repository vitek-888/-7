const { v4: uuidv4 } = require('uuid');

const TRADERS = [
  {
    id: 'trader-001', username: 'CryptoKing_BTC', display_name: 'CryptoKing', source: 'binance',
    avatar: 'https://i.pravatar.cc/150?u=trader001',
    roi_30d: 127.4, roi_7d: 34.2, roi_90d: 312.8,
    win_rate: 78.5, aum: 2450000, followers_count: 45230,
    score: 96, trades_count: 342, avg_hold_hours: 18,
    current_positions: ['BTC', 'ETH', 'SOL'],
    description: 'Professional crypto trader, 8 years experience. Specializes in BTC/ETH swing trading.',
    verified: true, active: true
  },
  {
    id: 'trader-002', username: 'Pentosh1', display_name: 'Pentoshi', source: 'twitter',
    avatar: 'https://i.pravatar.cc/150?u=trader002',
    roi_30d: 89.3, roi_7d: 22.1, roi_90d: 245.6,
    win_rate: 72.3, aum: 1800000, followers_count: 312000,
    score: 91, trades_count: 187, avg_hold_hours: 48,
    current_positions: ['ETH', 'BNB', 'AAPL'],
    description: 'Top crypto influencer and trader. Known for accurate BTC cycle calls.',
    verified: true, active: true
  },
  {
    id: 'trader-003', username: 'WhaleHunter_X', display_name: 'Whale Hunter', source: 'binance',
    avatar: 'https://i.pravatar.cc/150?u=trader003',
    roi_30d: 156.7, roi_7d: 41.5, roi_90d: 428.9,
    win_rate: 81.2, aum: 5200000, followers_count: 78900,
    score: 98, trades_count: 512, avg_hold_hours: 8,
    current_positions: ['BTC', 'SOL', 'NVDA'],
    description: 'Algorithmic trader focused on whale wallet tracking and momentum strategies.',
    verified: true, active: true
  },
  {
    id: 'trader-004', username: 'CryptoCapo_', display_name: 'Crypto Capo', source: 'twitter',
    avatar: 'https://i.pravatar.cc/150?u=trader004',
    roi_30d: 64.8, roi_7d: 15.3, roi_90d: 189.2,
    win_rate: 68.9, aum: 980000, followers_count: 210000,
    score: 84, trades_count: 156, avg_hold_hours: 72,
    current_positions: ['BTC', 'ETH'],
    description: 'Macro analyst and crypto trader. Focus on market structure and DXY correlation.',
    verified: true, active: true
  },
  {
    id: 'trader-005', username: 'EToro_Pro_Max', display_name: 'Max Trader', source: 'etoro',
    avatar: 'https://i.pravatar.cc/150?u=trader005',
    roi_30d: 98.2, roi_7d: 28.7, roi_90d: 267.4,
    win_rate: 75.6, aum: 3100000, followers_count: 89400,
    score: 93, trades_count: 423, avg_hold_hours: 24,
    current_positions: ['TSLA', 'NVDA', 'ETH', 'SOL'],
    description: 'eToro Popular Investor. Mixed portfolio: tech stocks + crypto.',
    verified: true, active: true
  },
  {
    id: 'trader-006', username: 'SOL_Maxi_2024', display_name: 'Sol Maximalist', source: 'binance',
    avatar: 'https://i.pravatar.cc/150?u=trader006',
    roi_30d: 203.5, roi_7d: 67.2, roi_90d: 589.1,
    win_rate: 69.4, aum: 750000, followers_count: 23100,
    score: 87, trades_count: 891, avg_hold_hours: 4,
    current_positions: ['SOL', 'BONK', 'JTO'],
    description: 'Solana ecosystem specialist. High-frequency momentum trader.',
    verified: false, active: true
  },
  {
    id: 'trader-007', username: 'InvestingHunn', display_name: 'InvestingHunn', source: 'twitter',
    avatar: 'https://i.pravatar.cc/150?u=trader007',
    roi_30d: 71.3, roi_7d: 18.9, roi_90d: 198.7,
    win_rate: 73.1, aum: 1200000, followers_count: 145000,
    score: 88, trades_count: 234, avg_hold_hours: 36,
    current_positions: ['BTC', 'MSFT', 'GOOGL'],
    description: 'TradFi + crypto crossover investor. Excellent at identifying macro trends.',
    verified: true, active: true
  },
  {
    id: 'trader-008', username: 'DeFi_Wizard_Pro', display_name: 'DeFi Wizard', source: 'etoro',
    avatar: 'https://i.pravatar.cc/150?u=trader008',
    roi_30d: 143.9, roi_7d: 38.4, roi_90d: 378.2,
    win_rate: 77.8, aum: 2890000, followers_count: 67800,
    score: 95, trades_count: 678, avg_hold_hours: 12,
    current_positions: ['ETH', 'BNB', 'AAVE', 'UNI'],
    description: 'DeFi protocol specialist. Expert in yield farming and liquidity provision signals.',
    verified: true, active: true
  }
];

const ASSETS = {
  crypto: [
    { symbol: 'BTC', name: 'Bitcoin', price: 67842.50, change24h: 2.34, volume24h: 28400000000 },
    { symbol: 'ETH', name: 'Ethereum', price: 3521.80, change24h: 3.12, volume24h: 14200000000 },
    { symbol: 'SOL', name: 'Solana', price: 182.45, change24h: 5.67, volume24h: 4100000000 },
    { symbol: 'BNB', name: 'BNB', price: 412.30, change24h: 1.89, volume24h: 1800000000 },
    { symbol: 'ADA', name: 'Cardano', price: 0.8934, change24h: -1.23, volume24h: 890000000 },
    { symbol: 'BONK', name: 'Bonk', price: 0.000024, change24h: 12.45, volume24h: 340000000 },
    { symbol: 'JTO', name: 'Jito', price: 3.42, change24h: 7.89, volume24h: 120000000 },
    { symbol: 'AAVE', name: 'Aave', price: 198.70, change24h: 4.32, volume24h: 280000000 },
    { symbol: 'UNI', name: 'Uniswap', price: 14.23, change24h: 2.87, volume24h: 210000000 }
  ],
  stocks: [
    { symbol: 'AAPL', name: 'Apple Inc', price: 189.25, change24h: 0.87, volume24h: 58000000 },
    { symbol: 'TSLA', name: 'Tesla Inc', price: 248.50, change24h: -1.34, volume24h: 112000000 },
    { symbol: 'NVDA', name: 'NVIDIA Corp', price: 875.30, change24h: 3.45, volume24h: 42000000 },
    { symbol: 'MSFT', name: 'Microsoft Corp', price: 412.80, change24h: 0.62, volume24h: 24000000 },
    { symbol: 'GOOGL', name: 'Alphabet Inc', price: 167.40, change24h: 1.28, volume24h: 28000000 }
  ]
};

const SIGNALS = [
  {
    id: 'sig-001', asset: 'BTC', asset_type: 'crypto', action: 'BUY',
    confidence: 92, entry_price: 67500, stop_loss: 64200, take_profit: 74800,
    traders_count: 18, total_traders: 50,
    traders: ['trader-001', 'trader-003', 'trader-004'],
    rsi: 58, macd: 'bullish', timeframe: '4h',
    risk_reward: 2.8, reasoning: '18/50 top traders opened long BTC. Whale accumulation detected. Breaking key resistance.',
    created_at: new Date(Date.now() - 2 * 3600000).toISOString(),
    expires_at: new Date(Date.now() + 22 * 3600000).toISOString(),
    status: 'active'
  },
  {
    id: 'sig-002', asset: 'ETH', asset_type: 'crypto', action: 'BUY',
    confidence: 87, entry_price: 3480, stop_loss: 3280, take_profit: 3950,
    traders_count: 14, total_traders: 50,
    traders: ['trader-002', 'trader-005', 'trader-008'],
    rsi: 62, macd: 'bullish', timeframe: '1d',
    risk_reward: 2.35, reasoning: 'ETH consolidation breakout. 14 top traders accumulating. DeFi TVL rising.',
    created_at: new Date(Date.now() - 4 * 3600000).toISOString(),
    expires_at: new Date(Date.now() + 20 * 3600000).toISOString(),
    status: 'active'
  },
  {
    id: 'sig-003', asset: 'SOL', asset_type: 'crypto', action: 'BUY',
    confidence: 78, entry_price: 178, stop_loss: 165, take_profit: 215,
    traders_count: 11, total_traders: 50,
    traders: ['trader-003', 'trader-006'],
    rsi: 55, macd: 'bullish', timeframe: '4h',
    risk_reward: 2.85, reasoning: 'Solana network activity surge. Top Solana traders adding positions.',
    created_at: new Date(Date.now() - 1 * 3600000).toISOString(),
    expires_at: new Date(Date.now() + 23 * 3600000).toISOString(),
    status: 'active'
  },
  {
    id: 'sig-004', asset: 'NVDA', asset_type: 'stock', action: 'BUY',
    confidence: 84, entry_price: 860, stop_loss: 820, take_profit: 960,
    traders_count: 8, total_traders: 30,
    traders: ['trader-003', 'trader-005'],
    rsi: 61, macd: 'bullish', timeframe: '1d',
    risk_reward: 2.5, reasoning: 'AI chip demand thesis intact. 8 stock traders increasing NVDA exposure pre-earnings.',
    created_at: new Date(Date.now() - 6 * 3600000).toISOString(),
    expires_at: new Date(Date.now() + 18 * 3600000).toISOString(),
    status: 'active'
  },
  {
    id: 'sig-005', asset: 'BNB', asset_type: 'crypto', action: 'HOLD',
    confidence: 61, entry_price: 408, stop_loss: 385, take_profit: 450,
    traders_count: 6, total_traders: 50,
    traders: ['trader-002', 'trader-008'],
    rsi: 49, macd: 'neutral', timeframe: '4h',
    risk_reward: 1.8, reasoning: 'Mixed signals on BNB. Some traders taking profit, others holding. Wait for breakout confirmation.',
    created_at: new Date(Date.now() - 8 * 3600000).toISOString(),
    expires_at: new Date(Date.now() + 16 * 3600000).toISOString(),
    status: 'active'
  },
  {
    id: 'sig-006', asset: 'TSLA', asset_type: 'stock', action: 'SELL',
    confidence: 73, entry_price: 252, stop_loss: 265, take_profit: 220,
    traders_count: 9, total_traders: 30,
    traders: ['trader-005', 'trader-007'],
    rsi: 71, macd: 'bearish', timeframe: '1d',
    risk_reward: 2.15, reasoning: '9 top traders reducing TSLA exposure. Overbought RSI. EV demand concerns.',
    created_at: new Date(Date.now() - 3 * 3600000).toISOString(),
    expires_at: new Date(Date.now() + 21 * 3600000).toISOString(),
    status: 'active'
  }
];

const WHALE_ALERTS = [
  { id: 'whale-001', asset: 'BTC', amount: 1250, usd_value: 84802500, type: 'exchange_outflow', from: 'Binance', to: 'Unknown Wallet', timestamp: new Date(Date.now() - 1800000).toISOString(), bullish: true },
  { id: 'whale-002', asset: 'ETH', amount: 15000, usd_value: 52827000, type: 'transfer', from: 'Unknown Wallet', to: 'Coinbase', timestamp: new Date(Date.now() - 3600000).toISOString(), bullish: false },
  { id: 'whale-003', asset: 'BTC', amount: 500, usd_value: 33921250, type: 'exchange_outflow', from: 'Kraken', to: 'Unknown Wallet', timestamp: new Date(Date.now() - 7200000).toISOString(), bullish: true },
  { id: 'whale-004', asset: 'SOL', amount: 250000, usd_value: 45612500, type: 'transfer', from: 'Unknown Wallet', to: 'Unknown Wallet', timestamp: new Date(Date.now() - 10800000).toISOString(), bullish: true }
];

const POSITIONS = [
  { id: 'pos-001', trader_id: 'trader-001', asset: 'BTC', direction: 'long', entry_price: 65200, current_price: 67842.50, size: 12.5, pnl: 33031.25, pnl_pct: 4.05, opened_at: new Date(Date.now() - 72 * 3600000).toISOString() },
  { id: 'pos-002', trader_id: 'trader-001', asset: 'ETH', direction: 'long', entry_price: 3350, current_price: 3521.80, size: 45.2, pnl: 7765.36, pnl_pct: 5.13, opened_at: new Date(Date.now() - 48 * 3600000).toISOString() },
  { id: 'pos-003', trader_id: 'trader-003', asset: 'BTC', direction: 'long', entry_price: 66100, current_price: 67842.50, size: 28.0, pnl: 48790, pnl_pct: 2.64, opened_at: new Date(Date.now() - 24 * 3600000).toISOString() },
  { id: 'pos-004', trader_id: 'trader-003', asset: 'SOL', direction: 'long', entry_price: 170, current_price: 182.45, size: 1200, pnl: 14940, pnl_pct: 7.32, opened_at: new Date(Date.now() - 36 * 3600000).toISOString() },
  { id: 'pos-005', trader_id: 'trader-006', asset: 'SOL', direction: 'long', entry_price: 165, current_price: 182.45, size: 5000, pnl: 87250, pnl_pct: 10.58, opened_at: new Date(Date.now() - 96 * 3600000).toISOString() }
];

const TRADE_HISTORY = [
  { id: 'th-001', trader_id: 'trader-001', asset: 'BTC', direction: 'long', entry: 58200, exit: 67100, size: 5.0, pnl: 44500, pnl_pct: 15.29, duration_hours: 168, closed_at: new Date(Date.now() - 7 * 24 * 3600000).toISOString(), result: 'win' },
  { id: 'th-002', trader_id: 'trader-001', asset: 'ETH', direction: 'long', entry: 3100, exit: 3450, size: 30, pnl: 10500, pnl_pct: 11.29, duration_hours: 96, closed_at: new Date(Date.now() - 14 * 24 * 3600000).toISOString(), result: 'win' },
  { id: 'th-003', trader_id: 'trader-001', asset: 'SOL', direction: 'long', entry: 195, exit: 180, size: 500, pnl: -7500, pnl_pct: -7.69, duration_hours: 48, closed_at: new Date(Date.now() - 21 * 24 * 3600000).toISOString(), result: 'loss' },
  { id: 'th-004', trader_id: 'trader-003', asset: 'BTC', direction: 'long', entry: 52000, exit: 64800, size: 15.0, pnl: 192000, pnl_pct: 24.62, duration_hours: 336, closed_at: new Date(Date.now() - 10 * 24 * 3600000).toISOString(), result: 'win' },
  { id: 'th-005', trader_id: 'trader-003', asset: 'NVDA', direction: 'long', entry: 820, exit: 875, size: 200, pnl: 11000, pnl_pct: 6.71, duration_hours: 120, closed_at: new Date(Date.now() - 5 * 24 * 3600000).toISOString(), result: 'win' }
];

const USER_PORTFOLIO = {
  user_id: 'user-demo',
  total_value: 24850.75,
  invested: 20000,
  pnl: 4850.75,
  pnl_pct: 24.25,
  positions: [
    { asset: 'BTC', size: 0.15, entry_price: 64500, current_price: 67842.50, value: 10176.38, pnl: 501.38, pnl_pct: 5.19, stop_loss: 61200, take_profit: 74800 },
    { asset: 'ETH', size: 2.5, entry_price: 3350, current_price: 3521.80, value: 8804.50, pnl: 429.50, pnl_pct: 5.13, stop_loss: 3150, take_profit: 3950 },
    { asset: 'SOL', size: 30, entry_price: 168, current_price: 182.45, value: 5473.50, pnl: 433.50, pnl_pct: 8.60, stop_loss: 158, take_profit: 215 },
    { asset: 'NVDA', size: 1, entry_price: 850, current_price: 875.30, value: 875.30, pnl: 25.30, pnl_pct: 2.98, stop_loss: 820, take_profit: 960 }
  ],
  performance_7d: [18500, 19200, 20100, 21300, 22800, 23900, 24850],
  benchmark_7d: [18500, 18700, 19100, 19800, 20500, 21200, 21900]
};

function addPriceNoise(price, pct = 0.005) {
  const noise = (Math.random() - 0.5) * 2 * pct;
  return parseFloat((price * (1 + noise)).toFixed(price > 100 ? 2 : price > 1 ? 4 : 8));
}

function getLivePrices() {
  return {
    crypto: ASSETS.crypto.map(a => ({ ...a, price: addPriceNoise(a.price) })),
    stocks: ASSETS.stocks.map(a => ({ ...a, price: addPriceNoise(a.price) }))
  };
}

module.exports = { TRADERS, ASSETS, SIGNALS, WHALE_ALERTS, POSITIONS, TRADE_HISTORY, USER_PORTFOLIO, getLivePrices };
