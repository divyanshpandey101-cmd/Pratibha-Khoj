# Pratibha Khoj (प्रतिभा खोज)
## Rural Sports Talent Discovery Platform - Smart India Hackathon 2026

Pratibha Khoj is a grassroots sports talent discovery prototype designed to identify and verify high-potential student athletes from rural and tribal schools across India.

---

## 👥 Roles & Modules (Built According to Prototype Plan)

1. **Rawar (Backend Core & Hosting)**:
   - Zero-setup SQLite database (`db.js` / `pratibha_khoj.db`)
   - Three-role authentication (`routes/auth.js`)
   - Express server (`server.js`) and standalone Python runner (`server.py`)

2. **Sonit (Upload Page)**:
   - Teacher upload interface (`public/upload.html`)
   - Camera capture directly from phone browser: `<input type="file" accept="video/*" capture="environment">`
   - Fixed sports dropdown menu (prevents filter breakdown)
   - Labeled manual score entry: `"Recorded score (manual entry - Stage 1)"`
   - Mandatory Guardian Consent checkbox with hard block

3. **Divyansh (Upload Backend)**:
   - Multer video upload route (`routes/upload.js` -> `POST /api/upload`)
   - Local `/uploads` video file storage and DB metadata linkage
   - **Hard block**: Upload rejected with HTTP 400 if consent is not confirmed

4. **Chitranshi (Discovery Page - The Core Demo Screen)**:
   - Talent radar (`public/discover.html` -> `GET /api/students`)
   - Filters: Sport, Age band (`<14`, `14-16`, `16-19`), Gender, Date, District
   - Score sorting: Highest first within filtered sports
   - Interactive Video Player modal with student metrics

5. **Aditya (Principal & Organiser Views + Integration)**:
   - Principal control room (`public/principal.html`)
   - Approve/Reject pending teacher accounts
   - Manual performance verification badges: **Gold**, **Silver**, **Needs review** (Labeled *"Verified manually - automated in Stage 2"*)
   - Support tickets management (`routes/tickets.js`)

6. **Aryan (Demo, Data & Pitch)**:
   - Seed script (`seed.js` & `seed.py`) with 25 realistic student athletes across 3 schools and 6 teachers
   - Preloaded demo personas for instant 1-click evaluation

---

## 🚀 How to Run

### Option 1: Run with Python 3.14 (Immediate, Zero Extra Dependencies)
```bash
# In this directory:
python seed.py
python server.py
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### Option 2: Run with Node.js & Express
```bash
# In this directory:
npm install
node seed.js
node server.js
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🔑 Pre-Configured Demo Accounts
| Persona | Email | Password | Role |
|---|---|---|---|
| **Principal** | `principal@rampur.edu` | `password123` | Principal |
| **Teacher (Approved)** | `ramesh@rampur.edu` | `password123` | Teacher |
| **Teacher (Pending Approval)** | `pooja@sonpur.edu` | `password123` | Teacher (Pending) |
| **State Talent Scout** | `scout@sports.gov.in` | `password123` | Organiser |
