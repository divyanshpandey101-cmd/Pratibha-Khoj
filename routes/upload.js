const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const db = require('../db');

// Multer Storage Configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadPath = path.join(__dirname, '..', 'uploads');
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname) || '.mp4';
    const cleanName = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9]/g, '_');
    cb(null, `talent_${Date.now()}_${cleanName}${ext}`);
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 100 * 1024 * 1024 } // 100 MB max
});

// POST /api/upload
router.post('/', upload.single('video'), (req, res) => {
  const {
    name,
    age,
    gender,
    height_cm,
    weight_kg,
    sport,
    score,
    score_label,
    date_recorded,
    district,
    school_id,
    teacher_id,
    guardian_consent
  } = req.body;

  // HARD BLOCK: Consent is mandatory
  const hasConsent = guardian_consent === 'true' || guardian_consent === '1' || guardian_consent === true || guardian_consent === 'on';
  if (!hasConsent) {
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    return res.status(400).json({
      error: 'Upload rejected: Guardian consent checkbox is not ticked. This is a mandatory safety block.'
    });
  }

  // Validate required student info
  if (!name || !age || !gender || !sport || score === undefined || score === '') {
    return res.status(400).json({
      error: 'Please fill in all mandatory fields (Name, Age, Gender, Sport, Score).'
    });
  }

  const filename = req.file ? req.file.filename : 'sample_sprint.mp4';
  const recordedDate = date_recorded || new Date().toISOString().split('T')[0];
  const athleteDistrict = district || 'Jabalpur';
  const athleteSchool = school_id ? parseInt(school_id, 10) : 1;
  const numScore = parseFloat(score);

  // Insert or find student
  const studentInsert = `
    INSERT INTO students (name, age, gender, height_cm, weight_kg, district, school_id)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;

  db.run(studentInsert, [
    name.trim(),
    parseInt(age, 10),
    gender,
    parseFloat(height_cm) || 0,
    parseFloat(weight_kg) || 0,
    athleteDistrict,
    athleteSchool
  ], function(studentErr) {
    if (studentErr) {
      return res.status(500).json({ error: 'Failed to record student: ' + studentErr.message });
    }

    const studentId = this.lastID;

    // Insert Video record
    const videoInsert = `
      INSERT INTO videos (
        student_id, teacher_id, sport, score, score_label,
        date_recorded, date_uploaded, video_filename,
        guardian_consent, verification_badge
      ) VALUES (?, ?, ?, ?, ?, ?, DATE('now'), ?, 1, 'Unverified')
    `;

    db.run(videoInsert, [
      studentId,
      teacher_id ? parseInt(teacher_id, 10) : 1,
      sport,
      numScore,
      score_label || `${numScore} (${sport})`,
      recordedDate,
      filename
    ], function(videoErr) {
      if (videoErr) {
        return res.status(500).json({ error: 'Failed to record video performance: ' + videoErr.message });
      }

      res.json({
        success: true,
        message: 'Student athlete talent profile and performance video uploaded successfully!',
        student_id: studentId,
        video_id: this.lastID,
        video_filename: filename
      });
    });
  });
});

module.exports = router;
