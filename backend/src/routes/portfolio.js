const express = require('express');
const router = express.Router();
const { USER_PORTFOLIO } = require('../services/mockData');

router.get('/', (req, res) => {
  res.json(USER_PORTFOLIO);
});

router.get('/performance', (req, res) => {
  const { period = '7d' } = req.query;
  const days = period === '30d' ? 30 : period === '90d' ? 90 : 7;

  const performance = Array.from({ length: days }, (_, i) => {
    const base = USER_PORTFOLIO.invested;
    const progress = i / (days - 1);
    const value = base * (1 + (USER_PORTFOLIO.pnl_pct / 100) * progress * (0.7 + Math.random() * 0.6));
    return {
      day: i + 1,
      date: new Date(Date.now() - (days - 1 - i) * 24 * 3600000).toISOString().split('T')[0],
      value: parseFloat(value.toFixed(2))
    };
  });

  res.json({ performance, period, total_return: USER_PORTFOLIO.pnl_pct });
});

module.exports = router;
