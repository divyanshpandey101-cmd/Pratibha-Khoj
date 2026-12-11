const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/students (with multi-filters & score sorting)
router.get('/', (req, res) => {
  const { sport, age_band, gender, district, date_uploaded, search, sort } = req.query;

  let query = `
    SELECT 
      v.id AS video_id,
      v.sport,
      v.score,
      v.score_label,
      v.date_recorded,
      v.date_uploaded,
      v.video_filename,
      v.verification_badge,
      v.review_notes,
      s.id AS student_id,
      s.name AS student_name,
      s.age,
      s.gender,
      s.height_cm,
      s.weight_kg,
      s.district,
      sc.name AS school_name,
      sc.state,
      u.name AS teacher_name
    FROM videos v
    JOIN students s ON v.student_id = s.id
    JOIN schools sc ON s.school_id = sc.id
    LEFT JOIN users u ON v.teacher_id = u.id
    WHERE 1=1
  `;

  const params = [];

  // Filter: Sport
  if (sport && sport !== 'all') {
    query += ` AND LOWER(v.sport) = LOWER(?)`;
    params.push(sport);
  }

  // Filter: Age Band (under-14 / 14-16 / 16-19)
  if (age_band && age_band !== 'all') {
    if (age_band === 'under-14') {
      query += ` AND s.age < 14`;
    } else if (age_band === '14-16') {
      query += ` AND s.age >= 14 AND s.age <= 16`;
    } else if (age_band === '16-19') {
      query += ` AND s.age > 16 AND s.age <= 19`;
    }
  }

  // Filter: Gender
  if (gender && gender !== 'all') {
    query += ` AND LOWER(s.gender) = LOWER(?)`;
    params.push(gender);
  }

  // Filter: District
  if (district && district !== 'all') {
    query += ` AND LOWER(s.district) = LOWER(?)`;
    params.push(district);
  }

  // Filter: Date Uploaded
  if (date_uploaded && date_uploaded !== 'all') {
    if (date_uploaded === 'today') {
      query += ` AND v.date_uploaded >= DATE('now')`;
    } else if (date_uploaded === 'week') {
      query += ` AND v.date_uploaded >= DATE('now', '-7 days')`;
    } else if (date_uploaded === 'month') {
      query += ` AND v.date_uploaded >= DATE('now', '-30 days')`;
    }
  }

  // Search keyword (student name or school)
  if (search && search.trim() !== '') {
    query += ` AND (LOWER(s.name) LIKE ? OR LOWER(sc.name) LIKE ?)`;
    const term = `%${search.toLowerCase().trim()}%`;
    params.push(term, term);
  }

  // Sort Order: Default is score highest first
  if (sort === 'score_asc') {
    query += ` ORDER BY v.score ASC`;
  } else if (sort === 'recent') {
    query += ` ORDER BY v.date_uploaded DESC, v.id DESC`;
  } else {
    // Default score highest first
    query += ` ORDER BY v.score DESC, v.date_uploaded DESC`;
  }

  db.all(query, params, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({
      count: rows.length,
      students: rows
    });
  });
});

// GET /api/sports (Available sports catalog)
router.get('/sports', (req, res) => {
  const sports = [
    { id: '100m Sprint', name: '100m Sprint', metric: 'Seconds (Lower is faster)', benchmark: 'National: <11.0s' },
    { id: 'Long Jump', name: 'Long Jump', metric: 'Meters (Higher is further)', benchmark: 'National: >6.5m' },
    { id: 'High Jump', name: 'High Jump', metric: 'Meters (Higher is better)', benchmark: 'National: >1.90m' },
    { id: 'Football Dribble', name: 'Football Dribble & Agility', metric: 'Points (Max 100)', benchmark: 'Elite: >85' },
    { id: 'Kabaddi Agility', name: 'Kabaddi Agility & Raid Test', metric: 'Points (Max 100)', benchmark: 'Elite: >85' },
    { id: 'Kho-Kho Speed', name: 'Kho-Kho Speed & Pole Dive', metric: 'Points (Max 100)', benchmark: 'Elite: >85' },
    { id: 'Archery Accuracy', name: 'Archery Target Accuracy', metric: 'Points (Max 100)', benchmark: 'Elite: >90' },
    { id: 'Shot Put', name: 'Shot Put Distance', metric: 'Meters (Higher is further)', benchmark: 'National: >14m' }
  ];
  res.json(sports);
});

// GET /api/districts
router.get('/districts', (req, res) => {
  db.all(`SELECT DISTINCT district FROM schools ORDER BY district ASC`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows.map(r => r.district));
  });
});

module.exports = router;
