const express = require('express');
const router = express.Router();
const { TRADERS, POSITIONS, TRADE_HISTORY } = require('../services/mockData');

router.get('/', (req, res) => {
  const { source, min_roi, min_win_rate, sort = 'score' } = req.query;
  let traders = [...TRADERS];
  if (source) traders = traders.filter(t => t.source === source);
  if (min_roi) traders = traders.filter(t => t.roi_30d >= parseFloat(min_roi));
  if (min_win_rate) traders = traders.filter(t => t.win_rate >= parseFloat(min_win_rate));
  traders.sort((a, b) => b[sort] - a[sort]);
  res.json({ traders, total: traders.length });
});

router.get('/:id', (req, res) => {
  const trader = TRADERS.find(t => t.id === req.params.id);
  if (!trader) return res.status(404).json({ error: 'Trader not found' });

  const positions = POSITIONS.filter(p => p.trader_id === trader.id);
  const history = TRADE_HISTORY.filter(h => h.trader_id === trader.id);

  const performanceChart = Array.from({ length: 30 }, (_, i) => ({
    day: i + 1,
    value: 10000 * (1 + (trader.roi_30d / 100) * (i / 29) * (0.8 + Math.random() * 0.4))
  }));

  res.json({ ...trader, positions, trade_history: history, performance_chart: performanceChart });
});

router.get('/:id/positions', (req, res) => {
  const positions = POSITIONS.filter(p => p.trader_id === req.params.id);
  res.json({ positions });
});

module.exports = router;
