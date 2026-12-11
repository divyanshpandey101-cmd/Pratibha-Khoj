import os
import sqlite3
import datetime

db_path = os.path.join(os.path.dirname(__file__), 'pratibha_khoj.db')
uploads_dir = os.path.join(os.path.dirname(__file__), 'uploads')
os.makedirs(uploads_dir, exist_ok=True)

conn = sqlite3.connect(db_path)
cursor = conn.cursor()

cursor.execute("""CREATE TABLE IF NOT EXISTS schools (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    district TEXT NOT NULL,
    state TEXT DEFAULT 'Madhya Pradesh',
    code TEXT UNIQUE
)""")

cursor.execute("""CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('principal', 'teacher', 'organiser')),
    status TEXT NOT NULL DEFAULT 'approved' CHECK(status IN ('pending', 'approved', 'rejected')),
    school_id INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (school_id) REFERENCES schools(id)
)""")

cursor.execute("""CREATE TABLE IF NOT EXISTS students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    age INTEGER NOT NULL,
    gender TEXT NOT NULL CHECK(gender IN ('Male', 'Female', 'Other')),
    height_cm REAL,
    weight_kg REAL,
    district TEXT NOT NULL,
    school_id INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (school_id) REFERENCES schools(id)
)""")

cursor.execute("""CREATE TABLE IF NOT EXISTS videos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER NOT NULL,
    teacher_id INTEGER,
    sport TEXT NOT NULL,
    score REAL NOT NULL,
    score_label TEXT,
    date_recorded DATE NOT NULL,
    date_uploaded DATE DEFAULT (DATE('now')),
    video_filename TEXT NOT NULL,
    guardian_consent INTEGER NOT NULL DEFAULT 1,
    verification_badge TEXT DEFAULT 'Unverified' CHECK(verification_badge IN ('Gold', 'Silver', 'Needs review', 'Unverified')),
    review_notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(id),
    FOREIGN KEY (teacher_id) REFERENCES users(id)
)""")

cursor.execute("""CREATE TABLE IF NOT EXISTS tickets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    school_id INTEGER,
    raised_by_user_id INTEGER,
    subject TEXT NOT NULL,
    description TEXT NOT NULL,
    status TEXT DEFAULT 'Open' CHECK(status IN ('Open', 'In Progress', 'Resolved')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (school_id) REFERENCES schools(id),
    FOREIGN KEY (raised_by_user_id) REFERENCES users(id)
)""")

cursor.execute('DELETE FROM tickets')
cursor.execute('DELETE FROM videos')
cursor.execute('DELETE FROM students')
cursor.execute('DELETE FROM users')
cursor.execute('DELETE FROM schools')

schools = [
    (1, 'Govt Higher Secondary School, Rampur', 'Jabalpur', 'Madhya Pradesh', 'MP-JAB-001'),
    (2, 'Adarsh Balika Vidyalaya, Sonpur', 'Chhindwara', 'Madhya Pradesh', 'MP-CHH-002'),
    (3, 'Vikas Model High School, Bilaspur', 'Hoshangabad', 'Madhya Pradesh', 'MP-HOS-003')
]
cursor.executemany('INSERT INTO schools VALUES (?, ?, ?, ?, ?)', schools)

users = [
    (1, 'Dr. Arvind Saxena', 'principal@rampur.edu', 'password123', 'principal', 'approved', 1),
    (2, 'Ramesh Kumar (PE Teacher)', 'ramesh@rampur.edu', 'password123', 'teacher', 'approved', 1),
    (3, 'Sunita Verma (Sports Coach)', 'sunita@rampur.edu', 'password123', 'teacher', 'approved', 1),
    (4, 'Vikram Rathore (Athletics Coach)', 'vikram@sonpur.edu', 'password123', 'teacher', 'approved', 2),
    (5, 'Pooja Sharma (Physical Trainer)', 'pooja@sonpur.edu', 'password123', 'teacher', 'pending', 2),
    (6, 'Devendra Patel (Sports Incharge)', 'devendra@bilaspur.edu', 'password123', 'teacher', 'approved', 3),
    (7, 'Meena Yadav (Assistant Coach)', 'meena@bilaspur.edu', 'password123', 'teacher', 'pending', 3),
    (8, 'Col. Rajesh Nair (State Talent Scout)', 'scout@sports.gov.in', 'password123', 'organiser', 'approved', None)
]
for u in users:
    cursor.execute('INSERT INTO users (id, name, email, password, role, status, school_id) VALUES (?, ?, ?, ?, ?, ?, ?)', u)

athletes = [
    ('Aakash Gond', 15, 'Male', 168, 58, 'Jabalpur', 1, '100m Sprint', 11.2, '11.2s (100m)', 2, 'Gold', 'Verified manually - automated in Stage 2'),
    ('Priya Dhurve', 14, 'Female', 155, 46, 'Jabalpur', 1, '100m Sprint', 12.1, '12.1s (100m)', 3, 'Gold', 'Verified manually - automated in Stage 2'),
    ('Rohan Baiga', 13, 'Male', 150, 42, 'Jabalpur', 1, 'Long Jump', 5.85, '5.85m (Long Jump)', 2, 'Silver', 'Verified manually - automated in Stage 2'),
    ('Kavita Maravi', 16, 'Female', 162, 52, 'Jabalpur', 1, 'High Jump', 1.68, '1.68m (High Jump)', 3, 'Gold', 'Verified manually - automated in Stage 2'),
    ('Deepak Uike', 17, 'Male', 174, 64, 'Jabalpur', 1, 'Football Dribble', 94.0, '94 pts (Football)', 2, 'Gold', 'Verified manually - automated in Stage 2'),
    ('Anjali Tekam', 12, 'Female', 144, 38, 'Jabalpur', 1, 'Kabaddi Agility', 88.0, '88 pts (Kabaddi)', 3, 'Silver', 'Verified manually - automated in Stage 2'),
    ('Sanjay Korku', 18, 'Male', 178, 70, 'Jabalpur', 1, 'Shot Put', 13.9, '13.9m (Shot Put)', 2, 'Silver', 'Verified manually - automated in Stage 2'),
    ('Sunil Sahariya', 15, 'Male', 166, 56, 'Jabalpur', 1, 'Archery Accuracy', 95.0, '95 pts (Archery)', 3, 'Gold', 'Verified manually - automated in Stage 2'),

    ('Ritu Markam', 15, 'Female', 158, 49, 'Chhindwara', 2, '100m Sprint', 11.8, '11.8s (100m)', 4, 'Gold', 'Verified manually - automated in Stage 2'),
    ('Vikash Netam', 16, 'Male', 170, 60, 'Chhindwara', 2, '100m Sprint', 11.4, '11.4s (100m)', 4, 'Gold', 'Verified manually - automated in Stage 2'),
    ('Monika Parteti', 13, 'Female', 148, 40, 'Chhindwara', 2, 'Kho-Kho Speed', 92.0, '92 pts (Kho-Kho)', 5, 'Silver', 'Verified manually - automated in Stage 2'),
    ('Suraj Kumre', 17, 'Male', 176, 67, 'Chhindwara', 2, 'Long Jump', 6.42, '6.42m (Long Jump)', 4, 'Gold', 'Verified manually - automated in Stage 2'),
    ('Mamta Urethi', 14, 'Female', 153, 44, 'Chhindwara', 2, 'Football Dribble', 86.0, '86 pts (Football)', 5, 'Needs review', 'Camera angle slightly tilted - Stage 2 check'),
    ('Arjun Pandram', 12, 'Male', 142, 36, 'Chhindwara', 2, 'High Jump', 1.54, '1.54m (High Jump)', 4, 'Silver', 'Verified manually - automated in Stage 2'),
    ('Chanda Bhalavi', 16, 'Female', 160, 51, 'Chhindwara', 2, 'Kabaddi Agility', 96.0, '96 pts (Kabaddi)', 5, 'Gold', 'Verified manually - automated in Stage 2'),
    ('Rahul Kol', 15, 'Male', 165, 57, 'Chhindwara', 2, 'Archery Accuracy', 91.0, '91 pts (Archery)', 4, 'Silver', 'Verified manually - automated in Stage 2'),
    ('Laxmi Armo', 17, 'Female', 164, 55, 'Chhindwara', 2, 'Shot Put', 12.4, '12.4m (Shot Put)', 5, 'Silver', 'Verified manually - automated in Stage 2'),

    ('Manoj Bhil', 16, 'Male', 172, 62, 'Hoshangabad', 3, '100m Sprint', 11.1, '11.1s (100m)', 6, 'Gold', 'Verified manually - automated in Stage 2'),
    ('Sapna Barela', 15, 'Female', 156, 47, 'Hoshangabad', 3, '100m Sprint', 12.3, '12.3s (100m)', 7, 'Silver', 'Verified manually - automated in Stage 2'),
    ('Kishan Tadvi', 14, 'Male', 159, 50, 'Hoshangabad', 3, 'Long Jump', 5.72, '5.72m (Long Jump)', 6, 'Silver', 'Verified manually - automated in Stage 2'),
    ('Pooja Katara', 13, 'Female', 146, 39, 'Hoshangabad', 3, 'Kho-Kho Speed', 89.0, '89 pts (Kho-Kho)', 7, 'Silver', 'Verified manually - automated in Stage 2'),
    ('Dharmendra Damor', 18, 'Male', 180, 72, 'Hoshangabad', 3, 'Shot Put', 14.5, '14.5m (Shot Put)', 6, 'Gold', 'Verified manually - automated in Stage 2'),
    ('Geeta Vasave', 17, 'Female', 165, 53, 'Hoshangabad', 3, 'High Jump', 1.72, '1.72m (High Jump)', 7, 'Gold', 'Verified manually - automated in Stage 2'),
    ('Vijay Pardi', 15, 'Male', 167, 59, 'Hoshangabad', 3, 'Football Dribble', 91.0, '91 pts (Football)', 6, 'Gold', 'Verified manually - automated in Stage 2'),
    ('Sunita Meena', 14, 'Female', 152, 43, 'Hoshangabad', 3, 'Archery Accuracy', 98.0, '98 pts (Archery)', 7, 'Gold', 'Verified manually - automated in Stage 2')
]

today = datetime.date.today().isoformat()
two_days_ago = (datetime.date.today() - datetime.timedelta(days=2)).isoformat()

for idx, a in enumerate(athletes):
    s_id = idx + 1
    cursor.execute("""INSERT INTO students (id, name, age, gender, height_cm, weight_kg, district, school_id)
                      VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
                   (s_id, a[0], a[1], a[2], a[3], a[4], a[5], a[6]))
    clean_sport = a[7].lower().replace(' ', '_').replace('-', '_')
    v_file = f"demo_{clean_sport}_{s_id}.mp4"
    cursor.execute("""INSERT INTO videos (student_id, teacher_id, sport, score, score_label, date_recorded, date_uploaded, video_filename, guardian_consent, verification_badge, review_notes)
                      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)""",
                   (s_id, a[10], a[7], a[8], a[9], two_days_ago, today, v_file, a[11], a[12]))

tickets = [
    (1, 1, 'Request for official timing laser gates', 'Our school athletics track needs standardized timer gates for Stage 2 sprint trials.', 'Open'),
    (2, 4, 'Inquiry on Archery target paper specifications', 'Please confirm if 80cm target face is accepted for Under-16 archery trials.', 'In Progress')
]
for t in tickets:
    cursor.execute('INSERT INTO tickets (school_id, raised_by_user_id, subject, description, status) VALUES (?, ?, ?, ?, ?)', t)

conn.commit()
conn.close()
print("Seeded database with 3 schools, 8 users, 25 student athletes, and tickets!")
