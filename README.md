# TraderAnalytics — Copy Top Traders, Not the Noise

A full-stack mobile app that tracks the world's best crypto/stock traders and generates actionable signals based on their actual positions — not lagging indicators.

## What It Does

- **Tracks 50+ top traders** from Binance Copy Trading, eToro, and Twitter/X
- **Generates BUY/SELL signals** with confidence scores based on trader consensus
- **Autonomous stop-losses** triggered when top traders exit positions
- **Real-time WebSocket** price and signal updates
- **On-chain whale alerts** for large transactions
- **Portfolio tracking** with P&L and risk management

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Mobile App (Expo/RN)                 │
│  Dashboard | Traders | Signals | Portfolio | Settings   │
└──────────────────────┬──────────────────────────────────┘
                       │ REST API + WebSocket
┌──────────────────────▼──────────────────────────────────┐
│                 Backend (Node.js/Express)                │
│  Auth | Traders | Signals | Portfolio | Market APIs     │
└────────┬─────────────────────────────────┬──────────────┘
         │                                 │
┌────────▼────────┐              ┌─────────▼────────────┐
│   PostgreSQL    │              │  Python Analytics    │
│  (persistent)   │              │  RSI/MACD/NLP/ML     │
└─────────────────┘              └──────────────────────┘
```

## Quick Start

### Option 1: Docker (Recommended)

```bash
# Clone and start everything
git clone <repo>
cd trader-analytics

# Copy env file
cp backend/.env.example backend/.env

# Start all services
docker-compose up -d

# Check logs
docker-compose logs -f backend
```

Services:
- **Backend API**: http://localhost:3000
- **Analytics API**: http://localhost:8000
- **PostgreSQL**: localhost:5432
- **API Health**: http://localhost:3000/api/health

### Option 2: Manual Setup

#### Backend (Node.js)

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your settings (USE_MOCK_DATA=true for demo)
npm run dev
```

#### Python Analytics Service

```bash
cd analytics
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install fastapi uvicorn httpx pandas numpy scikit-learn python-dotenv pydantic
uvicorn main:app --reload --port 8000
```

#### Mobile App (Expo)

```bash
cd mobile
npm install

# For development (connects to localhost backend)
npx expo start

# Scan QR code with Expo Go app on your phone
# Or press 'a' for Android emulator, 'i' for iOS simulator
```

## Demo Login

```
Email:    demo@trader.com
Password: demo123
```

The app runs fully on **mock data** by default — no API keys needed.

## API Keys (Optional for Live Data)

Add to `backend/.env`:

```env
BINANCE_API_KEY=your_key
BINANCE_API_SECRET=your_secret
ALPHA_VANTAGE_API_KEY=your_key
TWITTER_BEARER_TOKEN=your_token
WHALE_ALERT_API_KEY=your_key
GLASSNODE_API_KEY=your_key
USE_MOCK_DATA=false   # Switch to live data
```

## API Reference

### Traders

```
GET  /api/traders              # List top traders (filterable)
GET  /api/traders/:id          # Trader detail + positions + history
GET  /api/traders/:id/positions
```

### Signals

```
GET  /api/signals              # Active signals (filterable)
GET  /api/signals/summary      # Market consensus + whale alerts
GET  /api/signals/:id          # Signal detail with trader breakdown
POST /api/signals/execute      # Execute a signal (mock/live)
```

### Market

```
GET  /api/market/prices        # All crypto + stock prices
GET  /api/market/prices/:sym   # Single asset price
GET  /api/market/candles/:sym  # OHLCV candlestick data
```

### Portfolio

```
GET  /api/portfolio            # User portfolio + positions
GET  /api/portfolio/performance?period=7d|30d|90d
```

### Auth

```
POST /api/auth/login
POST /api/auth/register
GET  /api/auth/me
```

### WebSocket (`ws://localhost:3000/ws`)

Subscribe to channels:
```json
{ "type": "subscribe", "channel": "prices" }
{ "type": "subscribe", "channel": "signals" }
{ "type": "subscribe", "channel": "alerts" }
```

Events received:
```json
{ "type": "prices", "data": { "crypto": [...], "stocks": [...] } }
{ "type": "signals", "data": [...] }
{ "type": "alert", "data": { "message": "...", "asset": "BTC", "severity": "high" } }
```

### Python Analytics (`http://localhost:8000`)

```
POST /indicators/rsi           # { prices: [...], period: 14 }
POST /indicators/macd          # { prices: [...] }
POST /indicators/bollinger     # { prices: [...] }
POST /indicators/all           # All indicators at once
POST /traders/score            # ML scorer for a trader
POST /nlp/sentiment            # Analyze tweet sentiment
POST /nlp/batch                # Batch tweet analysis
```

## Data Sources

| Source | Data | Status |
|--------|------|--------|
| Binance API | Crypto prices, positions | Mock (→ Live with API key) |
| Alpha Vantage | Stock prices | Mock (→ Live with API key) |
| eToro | Popular investor portfolios | Mock (web scraping with key) |
| Twitter/X | Trader sentiment | Mock (→ Live with Bearer Token) |
| Whale Alert | Large transactions | Mock (→ Live with API key) |
| Glassnode | On-chain metrics | Mock (→ Live with API key) |

## Tracked Twitter Traders

- @Pentosh1 — BTC cycle analyst
- @CrashSmithcrypto — Technical analysis
- @InvestingHunn — Macro + crypto
- @CryptoCapo_ — Market structure
- @WhaleAlert — Large transactions

## Project Structure

```
/
├── backend/                   # Node.js + Express API
│   ├── src/
│   │   ├── index.js           # Entry point
│   │   ├── routes/            # API route handlers
│   │   ├── services/
│   │   │   └── mockData.js    # Mock data (8 traders, 6 signals, prices)
│   │   ├── middleware/
│   │   │   └── auth.js        # JWT middleware
│   │   └── websocket/
│   │       └── wsServer.js    # WebSocket server
│   ├── Dockerfile
│   └── package.json
│
├── mobile/                    # React Native (Expo)
│   ├── App.js                 # Entry point
│   ├── src/
│   │   ├── navigation/        # React Navigation setup
│   │   ├── screens/           # 7 screens
│   │   │   ├── LoginScreen
│   │   │   ├── DashboardScreen
│   │   │   ├── TradersScreen
│   │   │   ├── TraderDetailScreen
│   │   │   ├── SignalsScreen
│   │   │   ├── SignalDetailScreen
│   │   │   ├── PortfolioScreen
│   │   │   └── SettingsScreen
│   │   ├── components/        # Reusable UI components
│   │   ├── services/          # API + WebSocket clients
│   │   ├── store/             # Zustand state management
│   │   └── utils/             # Theme + formatters
│   └── package.json
│
├── analytics/                 # Python FastAPI service
│   ├── main.py                # RSI, MACD, Bollinger, ML scoring, NLP
│   ├── Dockerfile
│   └── requirements.txt
│
├── database/
│   └── migrations/
│       ├── 001_initial_schema.sql
│       └── 002_seed_data.sql
│
├── docker-compose.yml
└── README.md
```

## Signal Generation Logic

Signals are generated when:
1. ≥3 top traders (score > 80) open the same position in the same direction
2. Confidence = (matching_traders / total_tracked_traders) × 100
3. Stop loss = average entry × (1 - trader's historical max drawdown)
4. Take profit = average entry × (1 + trader's historical avg gain)
5. Signal expires when top traders start closing their positions

## Roadmap

- [ ] Real Binance WebSocket integration
- [ ] eToro scraper (Playwright)
- [ ] Twitter streaming API integration
- [ ] Glassnode on-chain metrics
- [ ] Push notifications (Expo)
- [ ] Backtesting engine
- [ ] Paper trading mode
- [ ] Multi-exchange support (Bybit, OKX)
