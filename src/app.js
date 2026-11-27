const path = require('path');
const express = require('express');
const pkg = require('../package.json');
const { calcTotal, withDelivery } = require('./pricing');

// build-info.json is written by the CI build step. Locally it does not exist.
let buildInfo = { version: pkg.version, build: 'local', commit: 'dev' };
try {
  buildInfo = require('../build-info.json');
} catch (_) { /* running locally */ }

const MENU = [
  { id: 1, name: 'Chicken biryani', price: 650 },
  { id: 2, name: 'Beef seekh kebab', price: 780 },
  { id: 3, name: 'Chicken karahi (half)', price: 1450 },
  { id: 4, name: 'Garlic naan', price: 90 },
  { id: 5, name: 'Mango lassi', price: 280 },
  { id: 6, name: 'Kheer', price: 220 }
];

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

app.get('/health', (_req, res) => res.json({ status: 'ok' }));
app.get('/api/version', (_req, res) => res.json(buildInfo));
app.get('/api/menu', (_req, res) => res.json(MENU));

// Prices come from the server menu, never from the client.
app.post('/api/order', (req, res) => {
  try {
    const lines = (req.body && req.body.items) || [];
    const items = lines.map((l) => {
      const m = MENU.find((x) => x.id === l.id);
      if (!m) throw new Error('unknown item');
      return { price: m.price, qty: l.qty };
    });
    const subtotal = calcTotal(items);
    if (subtotal === 0) return res.status(400).json({ error: 'empty order' });
    res.status(201).json({ subtotal, total: withDelivery(subtotal) });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

module.exports = app;
