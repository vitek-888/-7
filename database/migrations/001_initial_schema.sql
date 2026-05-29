-- Trader Analytics Database Schema
-- Migration 001: Initial schema

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  risk_level VARCHAR(20) DEFAULT 'medium' CHECK (risk_level IN ('low', 'medium', 'high')),
  max_position_size DECIMAL(12, 2) DEFAULT 1000.00,
  binance_api_key VARCHAR(500),
  binance_api_secret VARCHAR(500),
  alpha_vantage_key VARCHAR(255),
  twitter_bearer_token VARCHAR(500),
  notifications_enabled BOOLEAN DEFAULT true,
  auto_follow_signals BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Traders table
CREATE TABLE IF NOT EXISTS traders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  username VARCHAR(100) NOT NULL,
  display_name VARCHAR(150),
  source VARCHAR(50) NOT NULL CHECK (source IN ('binance', 'etoro', 'twitter', 'onchain')),
  avatar_url VARCHAR(500),
  roi_30d DECIMAL(10, 2) DEFAULT 0,
  roi_7d DECIMAL(10, 2) DEFAULT 0,
  roi_90d DECIMAL(10, 2) DEFAULT 0,
  win_rate DECIMAL(5, 2) DEFAULT 0,
  aum DECIMAL(15, 2) DEFAULT 0,
  followers_count INTEGER DEFAULT 0,
  trades_count INTEGER DEFAULT 0,
  avg_hold_hours DECIMAL(8, 2) DEFAULT 24,
  score DECIMAL(5, 2) DEFAULT 0,
  verified BOOLEAN DEFAULT false,
  active BOOLEAN DEFAULT true,
  description TEXT,
  current_positions JSONB DEFAULT '[]',
  last_updated TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_traders_score ON traders(score DESC);
CREATE INDEX idx_traders_source ON traders(source);
CREATE INDEX idx_traders_roi_30d ON traders(roi_30d DESC);

-- Positions table (trader open positions)
CREATE TABLE IF NOT EXISTS positions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  trader_id UUID NOT NULL REFERENCES traders(id) ON DELETE CASCADE,
  asset VARCHAR(20) NOT NULL,
  asset_type VARCHAR(10) DEFAULT 'crypto' CHECK (asset_type IN ('crypto', 'stock')),
  direction VARCHAR(10) NOT NULL CHECK (direction IN ('long', 'short')),
  entry_price DECIMAL(18, 8) NOT NULL,
  current_price DECIMAL(18, 8),
  exit_price DECIMAL(18, 8),
  size DECIMAL(18, 8) NOT NULL,
  pnl DECIMAL(15, 2) DEFAULT 0,
  pnl_pct DECIMAL(8, 4) DEFAULT 0,
  stop_loss DECIMAL(18, 8),
  take_profit DECIMAL(18, 8),
  opened_at TIMESTAMPTZ DEFAULT NOW(),
  closed_at TIMESTAMPTZ,
  status VARCHAR(20) DEFAULT 'open' CHECK (status IN ('open', 'closed', 'cancelled')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_positions_trader ON positions(trader_id);
CREATE INDEX idx_positions_asset ON positions(asset);
CREATE INDEX idx_positions_status ON positions(status);

-- Signals table
CREATE TABLE IF NOT EXISTS signals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  asset VARCHAR(20) NOT NULL,
  asset_type VARCHAR(10) DEFAULT 'crypto',
  action VARCHAR(10) NOT NULL CHECK (action IN ('BUY', 'SELL', 'HOLD')),
  confidence DECIMAL(5, 2) NOT NULL,
  entry_price DECIMAL(18, 8) NOT NULL,
  stop_loss DECIMAL(18, 8),
  take_profit DECIMAL(18, 8),
  traders_count INTEGER DEFAULT 0,
  total_traders INTEGER DEFAULT 50,
  trader_ids JSONB DEFAULT '[]',
  rsi DECIMAL(5, 2),
  macd VARCHAR(20),
  timeframe VARCHAR(10) DEFAULT '4h',
  risk_reward DECIMAL(6, 2),
  reasoning TEXT,
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'expired', 'executed', 'cancelled')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ,
  executed_at TIMESTAMPTZ
);

CREATE INDEX idx_signals_status ON signals(status);
CREATE INDEX idx_signals_asset ON signals(asset);
CREATE INDEX idx_signals_confidence ON signals(confidence DESC);

-- User executions (copy trading history)
CREATE TABLE IF NOT EXISTS executions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id),
  signal_id UUID REFERENCES signals(id),
  asset VARCHAR(20) NOT NULL,
  action VARCHAR(10) NOT NULL,
  entry_price DECIMAL(18, 8) NOT NULL,
  exit_price DECIMAL(18, 8),
  size DECIMAL(18, 8) NOT NULL,
  stop_loss DECIMAL(18, 8),
  take_profit DECIMAL(18, 8),
  pnl DECIMAL(15, 2),
  pnl_pct DECIMAL(8, 4),
  status VARCHAR(20) DEFAULT 'open' CHECK (status IN ('open', 'closed', 'stop_loss_triggered', 'take_profit_triggered')),
  exchange VARCHAR(50) DEFAULT 'binance',
  exchange_order_id VARCHAR(255),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  closed_at TIMESTAMPTZ
);

CREATE INDEX idx_executions_user ON executions(user_id);
CREATE INDEX idx_executions_status ON executions(status);

-- Whale alerts
CREATE TABLE IF NOT EXISTS whale_alerts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  asset VARCHAR(20) NOT NULL,
  amount DECIMAL(24, 8) NOT NULL,
  usd_value DECIMAL(18, 2) NOT NULL,
  transaction_type VARCHAR(30) NOT NULL,
  from_address VARCHAR(255),
  to_address VARCHAR(255),
  from_label VARCHAR(100),
  to_label VARCHAR(100),
  tx_hash VARCHAR(255),
  is_bullish BOOLEAN,
  source VARCHAR(50) DEFAULT 'whale_alert',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_whale_alerts_asset ON whale_alerts(asset);
CREATE INDEX idx_whale_alerts_created ON whale_alerts(created_at DESC);

-- Twitter signals cache
CREATE TABLE IF NOT EXISTS twitter_signals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tweet_id VARCHAR(255) UNIQUE NOT NULL,
  username VARCHAR(100) NOT NULL,
  text TEXT NOT NULL,
  sentiment VARCHAR(20),
  confidence INTEGER,
  assets_mentioned JSONB DEFAULT '[]',
  action_signal VARCHAR(10),
  processed BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Market prices cache
CREATE TABLE IF NOT EXISTS price_snapshots (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  asset VARCHAR(20) NOT NULL,
  price DECIMAL(18, 8) NOT NULL,
  volume_24h DECIMAL(24, 2),
  change_24h DECIMAL(8, 4),
  source VARCHAR(50) DEFAULT 'binance',
  recorded_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_price_snapshots_asset_time ON price_snapshots(asset, recorded_at DESC);

-- Trigger to update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_users_updated_at
BEFORE UPDATE ON users
FOR EACH ROW EXECUTE FUNCTION update_updated_at();
