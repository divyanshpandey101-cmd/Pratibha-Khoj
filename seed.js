const db = require('./db');
const fs = require('fs');
const path = require('path');

console.log('Starting seed process for Pratibha Khoj SIH 2026...');

// Ensure uploads folder exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// 3 Schools
const schoolsData = [
  { name: 'Govt Higher Secondary School, Rampur', district: 'Jabalpur', state: 'Madhya Pradesh', code: 'MP-JAB-001' },
  { name: 'Adarsh Balika Vidyalaya, Sonpur', district: 'Chhindwara', state: 'Madhya Pradesh', code: 'MP-CHH-002' },
  { name: 'Vikas Model High School, Bilaspur', district: 'Hoshangabad', state: 'Madhya Pradesh', code: 'MP-HOS-003' }
];

// Users: 1 Principal, 6 Teachers, 1 Organiser
const usersData = [
  { name: 'Dr. Arvind Saxena', email: 'principal@rampur.edu', password: 'password123', role: 'principal', status: 'approved', school_id: 1 },
  { name: 'Ramesh Kumar (PE Teacher)', email: 'ramesh@rampur.edu', password: 'password123', role: 'teacher', status: 'approved', school_id: 1 },
  { name: 'Sunita Verma (Sports Coach)', email: 'sunita@rampur.edu', password: 'password123', role: 'teacher', status: 'approved', school_id: 1 },
  { name: 'Vikram Rathore (Athletics Coach)', email: 'vikram@sonpur.edu', password: 'password123', role: 'teacher', status: 'approved', school_id: 2 },
  { name: 'Pooja Sharma (Physical Trainer)', email: 'pooja@sonpur.edu', password: 'password123', role: 'teacher', status: 'pending', school_id: 2 },
  { name: 'Devendra Patel (Sports Incharge)', email: 'devendra@bilaspur.edu', password: 'password123', role: 'teacher', status: 'approved', school_id: 3 },
  { name: 'Meena Yadav (Assistant Coach)', email: 'meena@bilaspur.edu', password: 'password123', role: 'teacher', status: 'pending', school_id: 3 },
  { name: 'Col. Rajesh Nair (State Talent Scout)', email: 'scout@sports.gov.in', password: 'password123', role: 'organiser', status: 'approved', school_id: null }
];

// 25 Realistic Student Athletes
const athletes = [
  { name: 'Aakash Gond', age: 15, gender: 'Male', height: 168, weight: 58, district: 'Jabalpur', school_id: 1, sport: '100m Sprint', score: 11.2, score_label: '11.2s (100m)', teacher_id: 2, badge: 'Gold', notes: 'Verified manually - automated in Stage 2' },
  { name: 'Priya Dhurve', age: 14, gender: 'Female', height: 155, weight: 46, district: 'Jabalpur', school_id: 1, sport: '100m Sprint', score: 12.1, score_label: '12.1s (100m)', teacher_id: 3, badge: 'Gold', notes: 'Verified manually - automated in Stage 2' },
  { name: 'Rohan Baiga', age: 13, gender: 'Male', height: 150, weight: 42, district: 'Jabalpur', school_id: 1, sport: 'Long Jump', score: 5.85, score_label: '5.85m (Long Jump)', teacher_id: 2, badge: 'Silver', notes: 'Verified manually - automated in Stage 2' },
  { name: 'Kavita Maravi', age: 16, gender: 'Female', height: 162, weight: 52, district: 'Jabalpur', school_id: 1, sport: 'High Jump', score: 1.68, score_label: '1.68m (High Jump)', teacher_id: 3, badge: 'Gold', notes: 'Verified manually - automated in Stage 2' },
  { name: 'Deepak Uike', age: 17, gender: 'Male', height: 174, weight: 64, district: 'Jabalpur', school_id: 1, sport: 'Football Dribble', score: 94, score_label: '94 pts (Football)', teacher_id: 2, badge: 'Gold', notes: 'Verified manually - automated in Stage 2' },
  { name: 'Anjali Tekam', age: 12, gender: 'Female', height: 144, weight: 38, district: 'Jabalpur', school_id: 1, sport: 'Kabaddi Agility', score: 88, score_label: '88 pts (Kabaddi)', teacher_id: 3, badge: 'Silver', notes: 'Verified manually - automated in Stage 2' },
  { name: 'Sanjay Korku', age: 18, gender: 'Male', height: 178, weight: 70, district: 'Jabalpur', school_id: 1, sport: 'Shot Put', score: 13.9, score_label: '13.9m (Shot Put)', teacher_id: 2, badge: 'Silver', notes: 'Verified manually - automated in Stage 2' },
  { name: 'Sunil Sahariya', age: 15, gender: 'Male', height: 166, weight: 56, district: 'Jabalpur', school_id: 1, sport: 'Archery Accuracy', score: 95, score_label: '95 pts (Archery)', teacher_id: 3, badge: 'Gold', notes: 'Verified manually - automated in Stage 2' },

  { name: 'Ritu Markam', age: 15, gender: 'Female', height: 158, weight: 49, district: 'Chhindwara', school_id: 2, sport: '100m Sprint', score: 11.8, score_label: '11.8s (100m)', teacher_id: 4, badge: 'Gold', notes: 'Verified manually - automated in Stage 2' },
  { name: 'Vikash Netam', age: 16, gender: 'Male', height: 170, weight: 60, district: 'Chhindwara', school_id: 2, sport: '100m Sprint', score: 11.4, score_label: '11.4s (100m)', teacher_id: 4, badge: 'Gold', notes: 'Verified manually - automated in Stage 2' },
  { name: 'Monika Parteti', age: 13, gender: 'Female', height: 148, weight: 40, district: 'Chhindwara', school_id: 2, sport: 'Kho-Kho Speed', score: 92, score_label: '92 pts (Kho-Kho)', teacher_id: 5, badge: 'Silver', notes: 'Verified manually - automated in Stage 2' },
  { name: 'Suraj Kumre', age: 17, gender: 'Male', height: 176, weight: 67, district: 'Chhindwara', school_id: 2, sport: 'Long Jump', score: 6.42, score_label: '6.42m (Long Jump)', teacher_id: 4, badge: 'Gold', notes: 'Verified manually - automated in Stage 2' },
  { name: 'Mamta Urethi', age: 14, gender: 'Female', height: 153, weight: 44, district: 'Chhindwara', school_id: 2, sport: 'Football Dribble', score: 86, score_label: '86 pts (Football)', teacher_id: 5, badge: 'Needs review', notes: 'Camera angle slightly tilted - Stage 2 check' },
  { name: 'Arjun Pandram', age: 12, gender: 'Male', height: 142, weight: 36, district: 'Chhindwara', school_id: 2, sport: 'High Jump', score: 1.54, score_label: '1.54m (High Jump)', teacher_id: 4, badge: 'Silver', notes: 'Verified manually - automated in Stage 2' },
  { name: 'Chanda Bhalavi', age: 16, gender: 'Female', height: 160, weight: 51, district: 'Chhindwara', school_id: 2, sport: 'Kabaddi Agility', score: 96, score_label: '96 pts (Kabaddi)', teacher_id: 5, badge: 'Gold', notes: 'Verified manually - automated in Stage 2' },
  { name: 'Rahul Kol', age: 15, gender: 'Male', height: 165, weight: 57, district: 'Chhindwara', school_id: 2, sport: 'Archery Accuracy', score: 91, score_label: '91 pts (Archery)', teacher_id: 4, badge: 'Silver', notes: 'Verified manually - automated in Stage 2' },
  { name: 'Laxmi Armo', age: 17, gender: 'Female', height: 164, weight: 55, district: 'Chhindwara', school_id: 2, sport: 'Shot Put', score: 12.4, score_label: '12.4m (Shot Put)', teacher_id: 5, badge: 'Silver', notes: 'Verified manually - automated in Stage 2' },

  { name: 'Manoj Bhil', age: 16, gender: 'Male', height: 172, weight: 62, district: 'Hoshangabad', school_id: 3, sport: '100m Sprint', score: 11.1, score_label: '11.1s (100m)', teacher_id: 6, badge: 'Gold', notes: 'Verified manually - automated in Stage 2' },
  { name: 'Sapna Barela', age: 15, gender: 'Female', height: 156, weight: 47, district: 'Hoshangabad', school_id: 3, sport: '100m Sprint', score: 12.3, score_label: '12.3s (100m)', teacher_id: 7, badge: 'Silver', notes: 'Verified manually - automated in Stage 2' },
  { name: 'Kishan Tadvi', age: 14, gender: 'Male', height: 159, weight: 50, district: 'Hoshangabad', school_id: 3, sport: 'Long Jump', score: 5.72, score_label: '5.72m (Long Jump)', teacher_id: 6, badge: 'Silver', notes: 'Verified manually - automated in Stage 2' },
  { name: 'Pooja Katara', age: 13, gender: 'Female', height: 146, weight: 39, district: 'Hoshangabad', school_id: 3, sport: 'Kho-Kho Speed', score: 89, score_label: '89 pts (Kho-Kho)', teacher_id: 7, badge: 'Silver', notes: 'Verified manually - automated in Stage 2' },
  { name: 'Dharmendra Damor', age: 18, gender: 'Male', height: 180, weight: 72, district: 'Hoshangabad', school_id: 3, sport: 'Shot Put', score: 14.5, score_label: '14.5m (Shot Put)', teacher_id: 6, badge: 'Gold', notes: 'Verified manually - automated in Stage 2' },
  { name: 'Geeta Vasave', age: 17, gender: 'Female', height: 165, weight: 53, district: 'Hoshangabad', school_id: 3, sport: 'High Jump', score: 1.72, score_label: '1.72m (High Jump)', teacher_id: 7, badge: 'Gold', notes: 'Verified manually - automated in Stage 2' },
  { name: 'Vijay Pardi', age: 15, gender: 'Male', height: 167, weight: 59, district: 'Hoshangabad', school_id: 3, sport: 'Football Dribble', score: 91, score_label: '91 pts (Football)', teacher_id: 6, badge: 'Gold', notes: 'Verified manually - automated in Stage 2' },
  { name: 'Sunita Meena', age: 14, gender: 'Female', height: 152, weight: 43, district: 'Hoshangabad', school_id: 3, sport: 'Archery Accuracy', score: 98, score_label: '98 pts (Archery)', teacher_id: 7, badge: 'Gold', notes: 'Verified manually - automated in Stage 2' }
];

// Tickets Data
const ticketsData = [
  { school_id: 1, raised_by_user_id: 1, subject: 'Request for official timing laser gates', description: 'Our school athletics track needs standardized timer gates for Stage 2 sprint trials.', status: 'Open' },
  { school_id: 2, raised_by_user_id: 4, subject: 'Inquiry on Archery target paper specifications', description: 'Please confirm if 80cm target face is accepted for Under-16 archery trials.', status: 'In Progress' }
];

db.serialize(() => {
  // Clear existing
  db.run('DELETE FROM tickets');
  db.run('DELETE FROM videos');
  db.run('DELETE FROM students');
  db.run('DELETE FROM users');
  db.run('DELETE FROM schools');

  // Insert Schools
  const schoolStmt = db.prepare('INSERT INTO schools (id, name, district, state, code) VALUES (?, ?, ?, ?, ?)');
  schoolsData.forEach((s, idx) => schoolStmt.run(idx + 1, s.name, s.district, s.state, s.code));
  schoolStmt.finalize();
  console.log('Seeded 3 schools.');

  // Insert Users
  const userStmt = db.prepare('INSERT INTO users (id, name, email, password, role, status, school_id) VALUES (?, ?, ?, ?, ?, ?, ?)');
  usersData.forEach((u, idx) => userStmt.run(idx + 1, u.name, u.email, u.password, u.role, u.status, u.school_id));
  userStmt.finalize();
  console.log('Seeded 8 users (1 Principal, 6 Teachers, 1 Organiser).');

  // Insert Athletes and Videos
  const studentStmt = db.prepare('INSERT INTO students (id, name, age, gender, height_cm, weight_kg, district, school_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
  const videoStmt = db.prepare(`INSERT INTO videos (
    student_id, teacher_id, sport, score, score_label, date_recorded, date_uploaded, video_filename, guardian_consent, verification_badge, review_notes
  ) VALUES (?, ?, ?, ?, ?, DATE('now', '-2 days'), DATE('now'), ?, 1, ?, ?)`);

  athletes.forEach((a, idx) => {
    const studentId = idx + 1;
    studentStmt.run(studentId, a.name, a.age, a.gender, a.height, a.weight, a.district, a.school_id);
    const videoFile = `demo_${a.sport.toLowerCase().replace(/[^a-z0-9]/g, '_')}_${studentId}.mp4`;
    videoStmt.run(studentId, a.teacher_id, a.sport, a.score, a.score_label, videoFile, a.badge, a.notes);
  });

  studentStmt.finalize();
  videoStmt.finalize();
  console.log('Seeded 25 realistic student athletes across 8 sports with verified score records.');

  // Insert Tickets
  const ticketStmt = db.prepare('INSERT INTO tickets (school_id, raised_by_user_id, subject, description, status) VALUES (?, ?, ?, ?, ?)');
  ticketsData.forEach(t => ticketStmt.run(t.school_id, t.raised_by_user_id, t.subject, t.description, t.status));
  ticketStmt.finalize();
  console.log('Seeded initial support tickets.');

  console.log('====================================================');
  console.log('  SEED COMPLETE: PRATIBHA KHOJ IS READY FOR DEMO!   ');
  console.log('====================================================');
});
