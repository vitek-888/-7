const express = require('express');
const router = express.Router();
const { SIGNALS, TRADERS, WHALE_ALERTS } = require('../services/mockData');

router.get('/', (req, res) => {
  const { asset_type, min_confidence, action, status = 'active' } = req.query;
  let signals = SIGNALS.filter(s => s.status === status);
  if (asset_type) signals = signals.filter(s => s.asset_type === asset_type);
  if (min_confidence) signals = signals.filter(s => s.confidence >= parseInt(min_confidence));
  if (action) signals = signals.filter(s => s.action === action.toUpperCase());
  signals.sort((a, b) => b.confidence - a.confidence);
  res.json({ signals, total: signals.length });
});

router.get('/summary', (req, res) => {
  const active = SIGNALS.filter(s => s.status === 'active');
  const bullish = active.filter(s => s.action === 'BUY').length;
  const bearish = active.filter(s => s.action === 'SELL').length;
  const neutral = active.filter(s => s.action === 'HOLD').length;
  const total = active.length;

  const trending = active
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, 3)
    .map(s => ({ asset: s.asset, action: s.action, confidence: s.confidence }));

  res.json({
    active_signals: total,
    bullish_count: bullish,
    bearish_count: bearish,
    neutral_count: neutral,
    bullish_pct: total ? Math.round((bullish / total) * 100) : 0,
    bearish_pct: total ? Math.round((bearish / total) * 100) : 0,
    trending_assets: trending,
    whale_alerts: WHALE_ALERTS.slice(0, 4)
  });
});

router.get('/:id', (req, res) => {
  const signal = SIGNALS.find(s => s.id === req.params.id);
  if (!signal) return res.status(404).json({ error: 'Signal not found' });

  const traderDetails = signal.traders.map(tid => {
    const t = TRADERS.find(tr => tr.id === tid);
    return t ? { id: t.id, username: t.username, source: t.source, roi_30d: t.roi_30d, win_rate: t.win_rate, score: t.score } : null;
  }).filter(Boolean);

  res.json({ ...signal, trader_details: traderDetails });
});

router.post('/execute', (req, res) => {
  const { signal_id, size, user_id } = req.body;
  if (!signal_id) return res.status(400).json({ error: 'signal_id required' });

  const signal = SIGNALS.find(s => s.id === signal_id);
  if (!signal) return res.status(404).json({ error: 'Signal not found' });

  // Mock execution response
  res.json({
    execution_id: `exec-${Date.now()}`,
    signal_id,
    asset: signal.asset,
    action: signal.action,
    entry_price: signal.entry_price,
    size: size || 0.01,
    stop_loss: signal.stop_loss,
    take_profit: signal.take_profit,
    status: 'executed',
    executed_at: new Date().toISOString(),
    note: 'MOCK EXECUTION - Connect real exchange API for live trading'
  });
});

module.exports = router;
