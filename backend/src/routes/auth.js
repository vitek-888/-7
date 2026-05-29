const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const router = express.Router();

// In-memory user store (replace with DB in production)
const users = new Map();

// Demo user
users.set('demo@trader.com', {
  id: 'user-demo',
  email: 'demo@trader.com',
  password: bcrypt.hashSync('demo123', 10),
  risk_level: 'medium',
  max_position_size: 5000,
  binance_api_key: '',
  notifications_enabled: true
});

router.post('/register', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
  if (users.has(email)) return res.status(409).json({ error: 'User already exists' });

  const hashed = await bcrypt.hash(password, 10);
  const user = { id: uuidv4(), email, password: hashed, risk_level: 'medium', max_position_size: 1000, notifications_enabled: true };
  users.set(email, user);

  const token = jwt.sign({ id: user.id, email }, process.env.JWT_SECRET || 'dev-secret', { expiresIn: '7d' });
  res.status(201).json({ token, user: { id: user.id, email, risk_level: user.risk_level } });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = users.get(email);
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });
  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

  const token = jwt.sign({ id: user.id, email }, process.env.JWT_SECRET || 'dev-secret', { expiresIn: '7d' });
  res.json({ token, user: { id: user.id, email, risk_level: user.risk_level, max_position_size: user.max_position_size } });
});

router.get('/me', (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: 'No token' });
  try {
    const decoded = jwt.verify(authHeader.slice(7), process.env.JWT_SECRET || 'dev-secret');
    const user = users.get(decoded.email);
    if (!user) return res.status(404).json({ error: 'User not found' });
    const { password: _, ...safeUser } = user;
    res.json(safeUser);
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
});

module.exports = router;
