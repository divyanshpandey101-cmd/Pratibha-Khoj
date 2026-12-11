const express = require('express');
const router = express.Router();
const db = require('../db');

// List schools for dropdowns
router.get('/schools', (req, res) => {
  db.all('SELECT id, name, district, state, code FROM schools ORDER BY name ASC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Register user
router.post('/register', (req, res) => {
  const { name, email, password, role, school_id } = req.body;
  if (!name || !email || !password || !role) {
    return res.status(400).json({ error: 'Name, email, password, and role are required.' });
  }

  // Teacher registers as 'pending', Principal & Organiser register as 'approved'
  const status = (role === 'teacher') ? 'pending' : 'approved';

  const query = `INSERT INTO users (name, email, password, role, status, school_id) VALUES (?, ?, ?, ?, ?, ?)`;
  db.run(query, [name, email.toLowerCase().trim(), password, role, status, school_id || null], function(err) {
    if (err) {
      if (err.message.includes('UNIQUE')) {
        return res.status(400).json({ error: 'Email already registered.' });
      }
      return res.status(500).json({ error: err.message });
    }

    res.json({
      success: true,
      message: status === 'pending'
        ? 'Registration submitted! Your account is pending approval by your School Principal.'
        : 'Account created successfully!',
      userId: this.lastID,
      role,
      status
    });
  });
});

// Login
router.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const query = `
    SELECT u.id, u.name, u.email, u.role, u.status, u.school_id, s.name AS school_name, s.district
    FROM users u
    LEFT JOIN schools s ON u.school_id = s.id
    WHERE LOWER(u.email) = ? AND u.password = ?
  `;

  db.get(query, [email.toLowerCase().trim(), password], (err, user) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    if (user.role === 'teacher' && user.status === 'pending') {
      return res.status(403).json({
        error: 'Your teacher account is currently PENDING approval from your School Principal.',
        status: 'pending'
      });
    }

    if (user.status === 'rejected') {
      return res.status(403).json({
        error: 'Your account access has been rejected or suspended.',
        status: 'rejected'
      });
    }

    res.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        school_id: user.school_id,
        school_name: user.school_name || 'N/A',
        district: user.district || 'N/A'
      }
    });
  });
});

// Demo accounts helper
router.get('/demo-accounts', (req, res) => {
  const query = `
    SELECT u.id, u.name, u.email, u.password, u.role, u.status, s.name AS school_name
    FROM users u
    LEFT JOIN schools s ON u.school_id = s.id
    ORDER BY u.role, u.id
  `;
  db.all(query, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

module.exports = router;
