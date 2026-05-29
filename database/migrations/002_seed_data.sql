-- Seed data for development/demo
-- Migration 002: Seed top traders

INSERT INTO traders (id, username, display_name, source, roi_30d, roi_7d, win_rate, aum, followers_count, trades_count, avg_hold_hours, score, verified, description, current_positions) VALUES
  ('trader-001', 'CryptoKing_BTC', 'CryptoKing', 'binance', 127.4, 34.2, 78.5, 2450000, 45230, 342, 18, 96, true, 'Professional crypto trader, 8 years experience. Specializes in BTC/ETH swing trading.', '["BTC","ETH","SOL"]'),
  ('trader-002', 'Pentosh1', 'Pentoshi', 'twitter', 89.3, 22.1, 72.3, 1800000, 312000, 187, 48, 91, true, 'Top crypto influencer and trader. Known for accurate BTC cycle calls.', '["ETH","BNB","AAPL"]'),
  ('trader-003', 'WhaleHunter_X', 'Whale Hunter', 'binance', 156.7, 41.5, 81.2, 5200000, 78900, 512, 8, 98, true, 'Algorithmic trader focused on whale wallet tracking and momentum strategies.', '["BTC","SOL","NVDA"]'),
  ('trader-004', 'CryptoCapo_', 'Crypto Capo', 'twitter', 64.8, 15.3, 68.9, 980000, 210000, 156, 72, 84, true, 'Macro analyst and crypto trader. Focus on market structure and DXY correlation.', '["BTC","ETH"]'),
  ('trader-005', 'EToro_Pro_Max', 'Max Trader', 'etoro', 98.2, 28.7, 75.6, 3100000, 89400, 423, 24, 93, true, 'eToro Popular Investor. Mixed portfolio: tech stocks + crypto.', '["TSLA","NVDA","ETH","SOL"]')
ON CONFLICT (id) DO NOTHING;

-- Seed initial signals
INSERT INTO signals (id, asset, asset_type, action, confidence, entry_price, stop_loss, take_profit, traders_count, total_traders, rsi, macd, timeframe, risk_reward, reasoning, status, expires_at) VALUES
  ('sig-001', 'BTC', 'crypto', 'BUY', 92, 67500, 64200, 74800, 18, 50, 58, 'bullish', '4h', 2.8, '18/50 top traders opened long BTC. Whale accumulation detected. Breaking key resistance.', 'active', NOW() + INTERVAL '22 hours'),
  ('sig-002', 'ETH', 'crypto', 'BUY', 87, 3480, 3280, 3950, 14, 50, 62, 'bullish', '1d', 2.35, 'ETH consolidation breakout. 14 top traders accumulating. DeFi TVL rising.', 'active', NOW() + INTERVAL '20 hours'),
  ('sig-003', 'SOL', 'crypto', 'BUY', 78, 178, 165, 215, 11, 50, 55, 'bullish', '4h', 2.85, 'Solana network activity surge. Top Solana traders adding positions.', 'active', NOW() + INTERVAL '23 hours'),
  ('sig-004', 'NVDA', 'stock', 'BUY', 84, 860, 820, 960, 8, 30, 61, 'bullish', '1d', 2.5, 'AI chip demand thesis intact. 8 stock traders increasing NVDA exposure pre-earnings.', 'active', NOW() + INTERVAL '18 hours'),
  ('sig-005', 'TSLA', 'stock', 'SELL', 73, 252, 265, 220, 9, 30, 71, 'bearish', '1d', 2.15, '9 top traders reducing TSLA exposure. Overbought RSI. EV demand concerns.', 'active', NOW() + INTERVAL '21 hours')
ON CONFLICT (id) DO NOTHING;
