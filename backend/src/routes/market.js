const express = require('express');
const router = express.Router();
const { getLivePrices, ASSETS } = require('../services/mockData');

router.get('/prices', (req, res) => {
  res.json(getLivePrices());
});

router.get('/prices/:symbol', (req, res) => {
  const symbol = req.params.symbol.toUpperCase();
  const allAssets = [...ASSETS.crypto, ...ASSETS.stocks];
  const asset = allAssets.find(a => a.symbol === symbol);
  if (!asset) return res.status(404).json({ error: 'Asset not found' });
  res.json({ ...asset, price: asset.price * (1 + (Math.random() - 0.5) * 0.01) });
});

router.get('/candles/:symbol', (req, res) => {
  const { period = '1h', limit = 50 } = req.query;
  const allAssets = [...ASSETS.crypto, ...ASSETS.stocks];
  const asset = allAssets.find(a => a.symbol === req.params.symbol.toUpperCase());
  const basePrice = asset ? asset.price : 100;

  const candles = Array.from({ length: parseInt(limit) }, (_, i) => {
    const time = Date.now() - (limit - i) * 3600000;
    const open = basePrice * (0.92 + Math.random() * 0.16);
    const close = open * (0.97 + Math.random() * 0.06);
    const high = Math.max(open, close) * (1 + Math.random() * 0.02);
    const low = Math.min(open, close) * (1 - Math.random() * 0.02);
    return { time, open: +open.toFixed(4), high: +high.toFixed(4), low: +low.toFixed(4), close: +close.toFixed(4), volume: Math.floor(Math.random() * 1000000) };
  });
  res.json({ symbol: req.params.symbol.toUpperCase(), period, candles });
});

module.exports = router;
