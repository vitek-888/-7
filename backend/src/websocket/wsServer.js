const WebSocket = require('ws');
const { getLivePrices, SIGNALS } = require('../services/mockData');

function setupWebSocket(server) {
  const wss = new WebSocket.Server({ server, path: '/ws' });

  const clients = new Map(); // ws -> { subscriptions }

  wss.on('connection', (ws) => {
    console.log('WebSocket client connected');
    clients.set(ws, { subscriptions: new Set(['prices']) });

    ws.send(JSON.stringify({ type: 'connected', message: 'Trader Analytics WebSocket' }));

    ws.on('message', (data) => {
      try {
        const msg = JSON.parse(data.toString());
        const client = clients.get(ws);
        if (msg.type === 'subscribe' && msg.channel) {
          client.subscriptions.add(msg.channel);
          ws.send(JSON.stringify({ type: 'subscribed', channel: msg.channel }));
        } else if (msg.type === 'unsubscribe' && msg.channel) {
          client.subscriptions.delete(msg.channel);
        } else if (msg.type === 'ping') {
          ws.send(JSON.stringify({ type: 'pong' }));
        }
      } catch (e) {
        ws.send(JSON.stringify({ type: 'error', message: 'Invalid message format' }));
      }
    });

    ws.on('close', () => {
      clients.delete(ws);
      console.log('WebSocket client disconnected');
    });
  });

  // Broadcast price updates every 2 seconds
  setInterval(() => {
    const prices = getLivePrices();
    const payload = JSON.stringify({ type: 'prices', data: prices, timestamp: Date.now() });
    clients.forEach((client, ws) => {
      if (ws.readyState === WebSocket.OPEN && client.subscriptions.has('prices')) {
        ws.send(payload);
      }
    });
  }, 2000);

  // Broadcast signal updates every 30 seconds (simulate new signals)
  setInterval(() => {
    const activeSignals = SIGNALS.filter(s => s.status === 'active');
    const payload = JSON.stringify({ type: 'signals', data: activeSignals, timestamp: Date.now() });
    clients.forEach((client, ws) => {
      if (ws.readyState === WebSocket.OPEN && client.subscriptions.has('signals')) {
        ws.send(payload);
      }
    });
  }, 30000);

  // Periodic new signal alerts (every 45s, simulate a trader opening a position)
  setInterval(() => {
    const assets = ['BTC', 'ETH', 'SOL', 'NVDA', 'AAPL'];
    const randomAsset = assets[Math.floor(Math.random() * assets.length)];
    const alert = {
      type: 'alert',
      data: {
        message: `New signal: ${randomAsset} BUY — 3 top traders just opened long positions`,
        asset: randomAsset,
        severity: 'high',
        timestamp: Date.now()
      }
    };
    const payload = JSON.stringify(alert);
    clients.forEach((client, ws) => {
      if (ws.readyState === WebSocket.OPEN && client.subscriptions.has('alerts')) {
        ws.send(payload);
      }
    });
  }, 45000);

  console.log('WebSocket server initialized');
  return wss;
}

module.exports = { setupWebSocket };
