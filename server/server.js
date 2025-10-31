// server/server.js  (only the top part changes)

const path = require('path');
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { connectDB, User } = require('./db');   // ← NEW
const app = express();

// Middlewares
app.use(cors());
app.use(bodyParser.json({ limit: '10mb' }));

// Serve client static files (public/) and model files (models/)
// Public folder contains index.html, script.js, etc.
app.use(express.static(path.join(__dirname, '..', 'public')));
// Models are stored at the repository root `models/` — expose them at /models
app.use('/models', express.static(path.join(__dirname, '..', 'models')));

// Connect DB **before** starting server
connectDB();

// ----- REST OF YOUR ROUTES (replace old User model) -----
app.post('/verify', async (req, res) => {
  const { descriptor } = req.body;
  const users = await User.find();
  for (const u of users) {
    const distance = euclidean(descriptor, u.descriptor);
    if (distance < 0.45) return res.json({ match: true, email: u.email });
  }
  res.json({ match: false });
});

app.post('/register', async (req, res) => {
  const { email, descriptor } = req.body;
  try {
    // defensive check: if the email already exists, return a friendly error
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ error: 'Email already registered' });

    const user = new User({ email, descriptor });
    await user.save();
    res.json({ success: true });
  } catch (e) {
    // Mongoose duplicate-key error code is 11000 — return a friendly message
    if (e && e.code === 11000) {
      return res.status(400).json({ error: 'Email already registered' });
    }
    res.status(400).json({ error: e.message });
  }
});

function euclidean(a, b) {
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += (a[i] - b[i]) ** 2;
  return Math.sqrt(sum);
}

app.listen(3000, () => console.log('Server on http://localhost:3000'));