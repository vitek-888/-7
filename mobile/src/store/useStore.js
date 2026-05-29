import { create } from 'zustand';

const useStore = create((set, get) => ({
  // Auth
  user: null,
  token: null,
  setAuth: (user, token) => set({ user, token }),
  logout: () => set({ user: null, token: null }),

  // Prices
  prices: { crypto: [], stocks: [] },
  setPrices: (prices) => set({ prices }),

  // Signals
  signals: [],
  signalSummary: null,
  setSignals: (signals) => set({ signals }),
  setSignalSummary: (signalSummary) => set({ signalSummary }),

  // Traders
  traders: [],
  selectedTrader: null,
  setTraders: (traders) => set({ traders }),
  setSelectedTrader: (selectedTrader) => set({ selectedTrader }),

  // Portfolio
  portfolio: null,
  setPortfolio: (portfolio) => set({ portfolio }),

  // UI
  loading: {},
  errors: {},
  setLoading: (key, val) => set(s => ({ loading: { ...s.loading, [key]: val } })),
  setError: (key, val) => set(s => ({ errors: { ...s.errors, [key]: val } })),

  // Filters
  signalFilter: { asset_type: null, min_confidence: 0, action: null },
  setSignalFilter: (f) => set(s => ({ signalFilter: { ...s.signalFilter, ...f } })),

  traderFilter: { source: null, min_roi: 0, min_win_rate: 0 },
  setTraderFilter: (f) => set(s => ({ traderFilter: { ...s.traderFilter, ...f } })),

  // Settings
  settings: {
    riskLevel: 'medium',
    maxPositionSize: 5000,
    stopLossPct: 5,
    takeProfitPct: 15,
    notifications: true,
    autoFollowSignals: false,
    apiKeys: { binance: '', alphaVantage: '', twitter: '', whaleAlert: '' }
  },
  updateSettings: (patch) => set(s => ({ settings: { ...s.settings, ...patch } }))
}));

export default useStore;
