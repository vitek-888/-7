require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const http = require('http');
const { setupWebSocket } = require('./websocket/wsServer');

const tradersRouter = require('./routes/traders');
const signalsRouter = require('./routes/signals');
const portfolioRouter = require('./routes/portfolio');
const marketRouter = require('./routes/market');
const authRouter = require('./routes/auth');

const app = express();
const server = http.createServer(app);

app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 200 });
app.use('/api/', limiter);

app.use('/api/auth', authRouter);
app.use('/api/traders', tradersRouter);
app.use('/api/signals', signalsRouter);
app.use('/api/portfolio', portfolioRouter);
app.use('/api/market', marketRouter);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), mockMode: process.env.USE_MOCK_DATA === 'true' });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

setupWebSocket(server);

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Trader Analytics API running on port ${PORT}`);
  console.log(`Mock data mode: ${process.env.USE_MOCK_DATA !== 'false'}`);
});

module.exports = { app, server };
