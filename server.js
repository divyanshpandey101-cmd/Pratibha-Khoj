const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./db');

const authRoutes = require('./routes/auth');
const uploadRoutes = require('./routes/upload');
const discoverRoutes = require('./routes/discover');
const ticketRoutes = require('./routes/tickets');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve Uploads & Static Frontend
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(express.static(path.join(__dirname, 'public')));

// Ping check
app.get('/api/ping', (req, res) => {
  res.json({
    ok: true,
    platform: 'Pratibha Khoj - Rural Sports Talent Discovery Platform',
    sih_year: 2026,
    status: 'online',
    timestamp: new Date().toISOString()
  });
});

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/students', discoverRoutes);
app.use('/api', ticketRoutes);

// Fallback to index.html for root navigation
app.get('*', (req, res) => {
  if (req.path.startsWith('/api')) {
    return res.status(404).json({ error: 'API endpoint not found' });
  }
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start listening
app.listen(PORT, () => {
  console.log('====================================================');
  console.log('  PRATIBHA KHOJ - RURAL SPORTS TALENT DISCOVERY');
  console.log(`  Live at: http://localhost:${PORT}`);
  console.log('====================================================');
});
