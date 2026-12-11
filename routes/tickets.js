const express = require('express');
const router = express.Router();
const db = require('../db');

// Principal: List teachers for a school
router.get('/principal/teachers', (req, res) => {
  const schoolId = req.query.school_id;
  let query = `
    SELECT u.id, u.name, u.email, u.role, u.status, u.created_at, s.name AS school_name
    FROM users u
    JOIN schools s ON u.school_id = s.id
    WHERE u.role = 'teacher'
  `;
  const params = [];
  if (schoolId) {
    query += ` AND u.school_id = ?`;
    params.push(schoolId);
  }
  query += ` ORDER BY u.status DESC, u.created_at DESC`;

  db.all(query, params, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Principal: Approve teacher
router.post('/principal/teachers/:id/approve', (req, res) => {
  const teacherId = req.params.id;
  db.run(`UPDATE users SET status = 'approved' WHERE id = ? AND role = 'teacher'`, [teacherId], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: 'Teacher not found.' });
    res.json({ success: true, message: 'Teacher successfully approved!' });
  });
});

// Principal: Reject teacher
router.post('/principal/teachers/:id/reject', (req, res) => {
  const teacherId = req.params.id;
  db.run(`UPDATE users SET status = 'rejected' WHERE id = ? AND role = 'teacher'`, [teacherId], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: 'Teacher not found.' });
    res.json({ success: true, message: 'Teacher registration rejected.' });
  });
});

// Principal: List school uploads for review
router.get('/principal/uploads', (req, res) => {
  const schoolId = req.query.school_id;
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
      s.name AS student_name,
      s.age,
      s.gender,
      s.height_cm,
      s.weight_kg,
      s.district,
      u.name AS teacher_name
    FROM videos v
    JOIN students s ON v.student_id = s.id
    JOIN schools sc ON s.school_id = sc.id
    LEFT JOIN users u ON v.teacher_id = u.id
  `;
  const params = [];
  if (schoolId) {
    query += ` WHERE s.school_id = ?`;
    params.push(schoolId);
  }
  query += ` ORDER BY v.date_uploaded DESC, v.id DESC`;

  db.all(query, params, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Principal: Manual Video Review Badge
// Mark Gold, Silver, or Needs review against the six checks
// Label: "Verified manually - automated in Stage 2"
router.post('/videos/:id/review', (req, res) => {
  const videoId = req.params.id;
  const { badge, notes } = req.body;

  if (!['Gold', 'Silver', 'Needs review', 'Unverified'].includes(badge)) {
    return res.status(400).json({ error: 'Invalid verification badge. Must be Gold, Silver, or Needs review.' });
  }

  const noteText = notes || 'Verified manually - automated in Stage 2';

  db.run(`UPDATE videos SET verification_badge = ?, review_notes = ? WHERE id = ?`, [badge, noteText, videoId], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: 'Video not found.' });
    res.json({
      success: true,
      message: `Performance marked as ${badge} (${noteText})`,
      badge,
      notes: noteText
    });
  });
});

// Tickets: List tickets
router.get('/tickets', (req, res) => {
  const schoolId = req.query.school_id;
  let query = `
    SELECT t.id, t.subject, t.description, t.status, t.created_at,
           s.name AS school_name, u.name AS raised_by_name, u.role AS raised_by_role
    FROM tickets t
    LEFT JOIN schools s ON t.school_id = s.id
    LEFT JOIN users u ON t.raised_by_user_id = u.id
  `;
  const params = [];
  if (schoolId) {
    query += ` WHERE t.school_id = ?`;
    params.push(schoolId);
  }
  query += ` ORDER BY t.created_at DESC`;

  db.all(query, params, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Tickets: Raise ticket
router.post('/tickets', (req, res) => {
  const { subject, description, school_id, raised_by_user_id } = req.body;
  if (!subject || !description) {
    return res.status(400).json({ error: 'Subject and description are required.' });
  }

  db.run(
    `INSERT INTO tickets (school_id, raised_by_user_id, subject, description, status) VALUES (?, ?, ?, ?, 'Open')`,
    [school_id || 1, raised_by_user_id || 1, subject.trim(), description.trim()],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({
        success: true,
        message: 'Ticket raised successfully. Selection committee has been notified.',
        ticketId: this.lastID
      });
    }
  );
});

module.exports = router;
