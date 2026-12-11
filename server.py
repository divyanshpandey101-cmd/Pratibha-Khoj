import os
import sys
import json
import sqlite3
import urllib.parse
from http.server import HTTPServer, BaseHTTPRequestHandler
import mimetypes
import datetime
import re

PORT = int(os.environ.get('PORT', 3000))
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, 'pratibha_khoj.db')
PUBLIC_DIR = os.path.join(BASE_DIR, 'public')
UPLOADS_DIR = os.path.join(BASE_DIR, 'uploads')

os.makedirs(UPLOADS_DIR, exist_ok=True)
os.makedirs(PUBLIC_DIR, exist_ok=True)

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

class PratibhaKhojHandler(BaseHTTPRequestHandler):
    def send_json(self, data, status=200):
        body = json.dumps(data).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
        self.end_headers()

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        query = urllib.parse.parse_qs(parsed.query)

        # 1. API: Ping
        if path == '/api/ping':
            return self.send_json({
                'ok': True,
                'platform': 'Pratibha Khoj - Rural Sports Talent Discovery Platform',
                'sih_year': 2026,
                'status': 'online',
                'timestamp': datetime.datetime.now().isoformat()
            })

        # 2. API: Schools list
        if path == '/api/auth/schools' or path == '/api/schools':
            conn = get_db()
            rows = conn.execute('SELECT id, name, district, state, code FROM schools ORDER BY name ASC').fetchall()
            conn.close()
            return self.send_json([dict(r) for r in rows])

        # 3. API: Demo Accounts
        if path == '/api/auth/demo-accounts':
            conn = get_db()
            rows = conn.execute("""SELECT u.id, u.name, u.email, u.password, u.role, u.status, s.name AS school_name
                                   FROM users u LEFT JOIN schools s ON u.school_id = s.id
                                   ORDER BY u.role, u.id""").fetchall()
            conn.close()
            return self.send_json([dict(r) for r in rows])

        # 4. API: Sports catalog
        if path == '/api/sports':
            sports = [
                { 'id': '100m Sprint', 'name': '100m Sprint', 'metric': 'Seconds (Lower is faster)', 'benchmark': 'National: <11.0s' },
                { 'id': 'Long Jump', 'name': 'Long Jump', 'metric': 'Meters (Higher is further)', 'benchmark': 'National: >6.5m' },
                { 'id': 'High Jump', 'name': 'High Jump', 'metric': 'Meters (Higher is better)', 'benchmark': 'National: >1.90m' },
                { 'id': 'Football Dribble', 'name': 'Football Dribble & Agility', 'metric': 'Points (Max 100)', 'benchmark': 'Elite: >85' },
                { 'id': 'Kabaddi Agility', 'name': 'Kabaddi Agility & Raid Test', 'metric': 'Points (Max 100)', 'benchmark': 'Elite: >85' },
                { 'id': 'Kho-Kho Speed', 'name': 'Kho-Kho Speed & Pole Dive', 'metric': 'Points (Max 100)', 'benchmark': 'Elite: >85' },
                { 'id': 'Archery Accuracy', 'name': 'Archery Target Accuracy', 'metric': 'Points (Max 100)', 'benchmark': 'Elite: >90' },
                { 'id': 'Shot Put', 'name': 'Shot Put Distance', 'metric': 'Meters (Higher is further)', 'benchmark': 'National: >14m' }
            ]
            return self.send_json(sports)

        # 5. API: Districts list
        if path == '/api/districts':
            conn = get_db()
            rows = conn.execute('SELECT DISTINCT district FROM schools ORDER BY district ASC').fetchall()
            conn.close()
            return self.send_json([r['district'] for r in rows])

        # 6. API: Discovery Students
        if path == '/api/students':
            sport_val = query.get('sport', [''])[0]
            age_band = query.get('age_band', [''])[0]
            gender_val = query.get('gender', [''])[0]
            district_val = query.get('district', [''])[0]
            date_up = query.get('date_uploaded', [''])[0]
            search_val = query.get('search', [''])[0]
            sort_val = query.get('sort', ['score_desc'])[0]

            sql = """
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
            """
            params = []

            if sport_val and sport_val != 'all':
                sql += ' AND LOWER(v.sport) = LOWER(?)'
                params.append(sport_val)

            if age_band and age_band != 'all':
                if age_band == 'under-14':
                    sql += ' AND s.age < 14'
                elif age_band == '14-16':
                    sql += ' AND s.age >= 14 AND s.age <= 16'
                elif age_band == '16-19':
                    sql += ' AND s.age > 16 AND s.age <= 19'

            if gender_val and gender_val != 'all':
                sql += ' AND LOWER(s.gender) = LOWER(?)'
                params.append(gender_val)

            if district_val and district_val != 'all':
                sql += ' AND LOWER(s.district) = LOWER(?)'
                params.append(district_val)

            if date_up and date_up != 'all':
                if date_up == 'today':
                    sql += " AND v.date_uploaded >= DATE('now')"
                elif date_up == 'week':
                    sql += " AND v.date_uploaded >= DATE('now', '-7 days')"
                elif date_up == 'month':
                    sql += " AND v.date_uploaded >= DATE('now', '-30 days')"

            if search_val and search_val.strip():
                sql += ' AND (LOWER(s.name) LIKE ? OR LOWER(sc.name) LIKE ?)'
                term = f"%{search_val.strip().lower()}%"
                params.extend([term, term])

            if sort_val == 'score_asc':
                sql += ' ORDER BY v.score ASC'
            elif sort_val == 'recent':
                sql += ' ORDER BY v.date_uploaded DESC, v.id DESC'
            else:
                sql += ' ORDER BY v.score DESC, v.date_uploaded DESC'

            conn = get_db()
            rows = conn.execute(sql, params).fetchall()
            conn.close()
            return self.send_json({ 'count': len(rows), 'students': [dict(r) for r in rows] })

        # 7. API: Principal Teachers list
        if path == '/api/principal/teachers':
            school_id = query.get('school_id', [''])[0]
            sql = """SELECT u.id, u.name, u.email, u.role, u.status, u.created_at, s.name AS school_name
                     FROM users u JOIN schools s ON u.school_id = s.id
                     WHERE u.role = 'teacher' """
            params = []
            if school_id:
                sql += ' AND u.school_id = ?'
                params.append(school_id)
            sql += ' ORDER BY u.status DESC, u.created_at DESC'
            conn = get_db()
            rows = conn.execute(sql, params).fetchall()
            conn.close()
            return self.send_json([dict(r) for r in rows])

        # 8. API: Principal Uploads list
        if path == '/api/principal/uploads':
            school_id = query.get('school_id', [''])[0]
            sql = """SELECT v.id AS video_id, v.sport, v.score, v.score_label, v.date_recorded, v.date_uploaded,
                            v.video_filename, v.verification_badge, v.review_notes,
                            s.name AS student_name, s.age, s.gender, s.height_cm, s.weight_kg, s.district,
                            u.name AS teacher_name
                     FROM videos v
                     JOIN students s ON v.student_id = s.id
                     JOIN schools sc ON s.school_id = sc.id
                     LEFT JOIN users u ON v.teacher_id = u.id"""
            params = []
            if school_id:
                sql += ' WHERE s.school_id = ?'
                params.append(school_id)
            sql += ' ORDER BY v.date_uploaded DESC, v.id DESC'
            conn = get_db()
            rows = conn.execute(sql, params).fetchall()
            conn.close()
            return self.send_json([dict(r) for r in rows])

        # 9. API: Tickets list
        if path == '/api/tickets':
            school_id = query.get('school_id', [''])[0]
            sql = """SELECT t.id, t.subject, t.description, t.status, t.created_at,
                            s.name AS school_name, u.name AS raised_by_name, u.role AS raised_by_role
                     FROM tickets t
                     LEFT JOIN schools s ON t.school_id = s.id
                     LEFT JOIN users u ON t.raised_by_user_id = u.id"""
            params = []
            if school_id:
                sql += ' WHERE t.school_id = ?'
                params.append(school_id)
            sql += ' ORDER BY t.created_at DESC'
            conn = get_db()
            rows = conn.execute(sql, params).fetchall()
            conn.close()
            return self.send_json([dict(r) for r in rows])

        # Static files serving
        if path.startswith('/uploads/'):
            filename = os.path.basename(path)
            file_path = os.path.join(UPLOADS_DIR, filename)
            if os.path.exists(file_path):
                return self.serve_static_file(file_path)

        # Fallback to public folder files
        rel_path = path.lstrip('/')
        if not rel_path:
            rel_path = 'index.html'

        file_path = os.path.join(PUBLIC_DIR, rel_path)
        if os.path.exists(file_path) and os.path.isfile(file_path):
            return self.serve_static_file(file_path)

        if os.path.exists(file_path + '.html'):
            return self.serve_static_file(file_path + '.html')

        index_path = os.path.join(PUBLIC_DIR, 'index.html')
        if os.path.exists(index_path):
            return self.serve_static_file(index_path)

        self.send_error(404, "File not found")

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        content_type = self.headers.get('Content-Type', '')

        # 1. API: Login
        if path == '/api/auth/login':
            length = int(self.headers.get('Content-Length', 0))
            data = json.loads(self.rfile.read(length).decode('utf-8'))
            email = data.get('email', '').strip().lower()
            password = data.get('password', '')

            conn = get_db()
            user = conn.execute("""SELECT u.id, u.name, u.email, u.role, u.status, u.school_id, s.name AS school_name, s.district
                                   FROM users u LEFT JOIN schools s ON u.school_id = s.id
                                   WHERE LOWER(u.email) = ? AND u.password = ?""", (email, password)).fetchone()
            conn.close()

            if not user:
                return self.send_json({'error': 'Invalid email or password.'}, 401)

            if user['role'] == 'teacher' and user['status'] == 'pending':
                return self.send_json({'error': 'Your teacher account is currently PENDING approval from your School Principal.', 'status': 'pending'}, 403)

            if user['status'] == 'rejected':
                return self.send_json({'error': 'Your account access has been rejected or suspended.', 'status': 'rejected'}, 403)

            return self.send_json({
                'success': True,
                'user': dict(user)
            })

        # 2. API: Register
        if path == '/api/auth/register':
            length = int(self.headers.get('Content-Length', 0))
            data = json.loads(self.rfile.read(length).decode('utf-8'))
            name = data.get('name', '').strip()
            email = data.get('email', '').strip().lower()
            password = data.get('password', '')
            role = data.get('role', 'teacher')
            school_id = data.get('school_id')

            if not name or not email or not password or not role:
                return self.send_json({'error': 'Name, email, password, and role are required.'}, 400)

            status = 'pending' if role == 'teacher' else 'approved'

            conn = get_db()
            try:
                cur = conn.cursor()
                cur.execute('INSERT INTO users (name, email, password, role, status, school_id) VALUES (?, ?, ?, ?, ?, ?)',
                            (name, email, password, role, status, school_id if school_id else None))
                user_id = cur.lastrowid
                conn.commit()
                conn.close()
                return self.send_json({
                    'success': True,
                    'message': 'Registration submitted! Your account is pending approval by your School Principal.' if status == 'pending' else 'Account created successfully!',
                    'userId': user_id,
                    'role': role,
                    'status': status
                })
            except sqlite3.IntegrityError:
                conn.close()
                return self.send_json({'error': 'Email already registered.'}, 400)

        # 3. API: Upload Video & Student Info (Divyansh's Upload Route)
        if path == '/api/upload':
            length = int(self.headers.get('Content-Length', 0))
            body_bytes = self.rfile.read(length)

            form_fields = {}
            saved_filename = 'sample_sprint.mp4'

            if 'multipart/form-data' in content_type:
                boundary_match = re.search(r'boundary=([^;]+)', content_type)
                boundary = boundary_match.group(1).strip('"') if boundary_match else None
                if boundary:
                    delimiter = ('--' + boundary).encode('latin-1')
                    parts = body_bytes.split(delimiter)
                    for part in parts:
                        if b'Content-Disposition:' in part:
                            sep = b'\r\n\r\n' if b'\r\n\r\n' in part else b'\n\n'
                            header_end = part.find(sep)
                            if header_end != -1:
                                headers_str = part[:header_end].decode('latin-1', errors='ignore')
                                data_content = part[header_end + len(sep):].rstrip(b'\r\n')

                                name_match = re.search(r'name="([^"]+)"', headers_str)
                                file_match = re.search(r'filename="([^"]+)"', headers_str)

                                if file_match and data_content:
                                    orig_filename = file_match.group(1)
                                    ext = os.path.splitext(orig_filename)[1] or '.mp4'
                                    clean_name = re.sub(r'[^a-zA-Z0-9]', '_', os.path.splitext(orig_filename)[0])
                                    saved_filename = f"talent_{int(datetime.datetime.now().timestamp()*1000)}_{clean_name}{ext}"
                                    file_target = os.path.join(UPLOADS_DIR, saved_filename)
                                    with open(file_target, 'wb') as f_out:
                                        f_out.write(data_content)
                                elif name_match:
                                    form_fields[name_match.group(1)] = data_content.decode('utf-8', errors='ignore').strip()
            else:
                try:
                    form_fields = json.loads(body_bytes.decode('utf-8'))
                except:
                    form_fields = urllib.parse.parse_qs(body_bytes.decode('utf-8'))
                    form_fields = {k: v[0] for k, v in form_fields.items()}

            # MANDATORY CONSENT HARD BLOCK
            guardian_consent = form_fields.get('guardian_consent')
            if str(guardian_consent).lower() not in ['true', '1', 'on']:
                return self.send_json({
                    'error': 'Upload rejected: Guardian consent checkbox is not ticked. This is a mandatory safety block.'
                }, 400)

            name = form_fields.get('name')
            age = form_fields.get('age')
            gender = form_fields.get('gender')
            sport = form_fields.get('sport')
            score = form_fields.get('score')
            height_cm = form_fields.get('height_cm', 0)
            weight_kg = form_fields.get('weight_kg', 0)
            district = form_fields.get('district', 'Jabalpur')
            school_id = form_fields.get('school_id', 1)
            teacher_id = form_fields.get('teacher_id', 1)
            date_recorded = form_fields.get('date_recorded') or datetime.date.today().isoformat()
            score_label = form_fields.get('score_label') or f"{score} ({sport})"

            if not name or not age or not gender or not sport or score is None:
                return self.send_json({'error': 'Please fill in all mandatory fields (Name, Age, Gender, Sport, Score).'}, 400)

            conn = get_db()
            cur = conn.cursor()
            cur.execute("""INSERT INTO students (name, age, gender, height_cm, weight_kg, district, school_id)
                           VALUES (?, ?, ?, ?, ?, ?, ?)""",
                        (name.strip(), int(age), gender, float(height_cm or 0), float(weight_kg or 0), district, int(school_id)))
            student_id = cur.lastrowid

            cur.execute("""INSERT INTO videos (student_id, teacher_id, sport, score, score_label, date_recorded, date_uploaded, video_filename, guardian_consent, verification_badge)
                           VALUES (?, ?, ?, ?, ?, ?, DATE('now'), ?, 1, 'Unverified')""",
                        (student_id, int(teacher_id), sport, float(score), score_label, date_recorded, saved_filename))
            video_id = cur.lastrowid
            conn.commit()
            conn.close()

            return self.send_json({
                'success': True,
                'message': 'Student athlete talent profile and performance video uploaded successfully!',
                'student_id': student_id,
                'video_id': video_id,
                'video_filename': saved_filename
            })

        # 4. API: Principal Approve Teacher
        match_approve = re.match(r'/api/principal/teachers/(\d+)/approve', path)
        if match_approve:
            t_id = match_approve.group(1)
            conn = get_db()
            cur = conn.cursor()
            cur.execute("UPDATE users SET status = 'approved' WHERE id = ? AND role = 'teacher'", (t_id,))
            conn.commit()
            conn.close()
            return self.send_json({'success': True, 'message': 'Teacher successfully approved!'})

        # 5. API: Principal Reject Teacher
        match_reject = re.match(r'/api/principal/teachers/(\d+)/reject', path)
        if match_reject:
            t_id = match_reject.group(1)
            conn = get_db()
            cur = conn.cursor()
            cur.execute("UPDATE users SET status = 'rejected' WHERE id = ? AND role = 'teacher'", (t_id,))
            conn.commit()
            conn.close()
            return self.send_json({'success': True, 'message': 'Teacher registration rejected.'})

        # 6. API: Video Review (Gold / Silver / Needs review)
        match_review = re.match(r'/api/videos/(\d+)/review', path)
        if match_review:
            v_id = match_review.group(1)
            length = int(self.headers.get('Content-Length', 0))
            data = json.loads(self.rfile.read(length).decode('utf-8'))
            badge = data.get('badge', 'Gold')
            notes = data.get('notes', 'Verified manually - automated in Stage 2')

            if badge not in ['Gold', 'Silver', 'Needs review', 'Unverified']:
                return self.send_json({'error': 'Invalid badge.'}, 400)

            conn = get_db()
            cur = conn.cursor()
            cur.execute('UPDATE videos SET verification_badge = ?, review_notes = ? WHERE id = ?', (badge, notes, v_id))
            conn.commit()
            conn.close()
            return self.send_json({
                'success': True,
                'message': f'Performance marked as {badge} ({notes})',
                'badge': badge,
                'notes': notes
            })

        # 7. API: Raise Ticket
        if path == '/api/tickets':
            length = int(self.headers.get('Content-Length', 0))
            data = json.loads(self.rfile.read(length).decode('utf-8'))
            subject = data.get('subject', '').strip()
            description = data.get('description', '').strip()
            school_id = data.get('school_id', 1)
            raised_by = data.get('raised_by_user_id', 1)

            if not subject or not description:
                return self.send_json({'error': 'Subject and description are required.'}, 400)

            conn = get_db()
            cur = conn.cursor()
            cur.execute('INSERT INTO tickets (school_id, raised_by_user_id, subject, description, status) VALUES (?, ?, ?, ?, "Open")',
                        (school_id, raised_by, subject, description))
            t_id = cur.lastrowid
            conn.commit()
            conn.close()
            return self.send_json({
                'success': True,
                'message': 'Ticket raised successfully. Selection committee has been notified.',
                'ticketId': t_id
            })

        self.send_error(404, "Endpoint not found")

    def serve_static_file(self, filepath):
        try:
            with open(filepath, 'rb') as f:
                content = f.read()
            mime, _ = mimetypes.guess_type(filepath)
            self.send_response(200)
            self.send_header('Content-Type', mime or 'application/octet-stream')
            self.send_header('Content-Length', str(len(content)))
            self.end_headers()
            self.wfile.write(content)
        except Exception as e:
            self.send_error(500, f"Error reading file: {str(e)}")

def run():
    if not os.path.exists(DB_PATH):
        print("Database not found. Running seed...")
        import subprocess
        subprocess.run([sys.executable, os.path.join(BASE_DIR, 'seed.py')])

    server_address = ('', PORT)
    httpd = HTTPServer(server_address, PratibhaKhojHandler)
    print("====================================================")
    print("  PRATIBHA KHOJ - RURAL SPORTS TALENT DISCOVERY")
    print(f"  Live prototype at: http://localhost:{PORT}")
    print("  Smart India Hackathon 2026")
    print("====================================================")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nServer stopped.")

if __name__ == '__main__':
    run()
