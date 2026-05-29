const WS_URL = process.env.EXPO_PUBLIC_WS_URL || 'ws://localhost:3000/ws';

class WebSocketService {
  constructor() {
    this.ws = null;
    this.listeners = new Map();
    this.reconnectDelay = 2000;
    this.maxReconnects = 5;
    this.reconnectCount = 0;
    this.connected = false;
  }

  connect() {
    if (this.ws?.readyState === WebSocket.OPEN) return;
    try {
      this.ws = new WebSocket(WS_URL);

      this.ws.onopen = () => {
        console.log('WS connected');
        this.connected = true;
        this.reconnectCount = 0;
        this.subscribe('prices');
        this.subscribe('signals');
        this.subscribe('alerts');
        this.emit('connection', { status: 'connected' });
      };

      this.ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          this.emit(msg.type, msg.data || msg);
        } catch (e) {}
      };

      this.ws.onclose = () => {
        this.connected = false;
        this.emit('connection', { status: 'disconnected' });
        if (this.reconnectCount < this.maxReconnects) {
          this.reconnectCount++;
          setTimeout(() => this.connect(), this.reconnectDelay * this.reconnectCount);
        }
      };

      this.ws.onerror = () => {
        this.ws?.close();
      };
    } catch (e) {
      console.log('WS connection failed, using mock data');
      this.startMockUpdates();
    }
  }

  startMockUpdates() {
    // Simulate price updates when no WS available
    setInterval(() => {
      this.emit('prices', { crypto: [], stocks: [] });
    }, 5000);
  }

  subscribe(channel) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'subscribe', channel }));
    }
  }

  on(event, callback) {
    if (!this.listeners.has(event)) this.listeners.set(event, new Set());
    this.listeners.get(event).add(callback);
    return () => this.listeners.get(event)?.delete(callback);
  }

  emit(event, data) {
    this.listeners.get(event)?.forEach(cb => cb(data));
  }

  disconnect() {
    this.ws?.close();
    this.ws = null;
  }
}

export default new WebSocketService();
