# 🎓 AttendX – Student Attendance System

A full-stack attendance management system built with **React + Flask + SQLite**.

---

## 📁 Project Structure

```
student-attendance/
├── frontend/
│   ├── index.html          # Main HTML entry point
│   ├── styles.css          # Global styles
│   └── src/
│       └── App.jsx         # All React components
├── backend/
│   ├── app.py              # Flask API server
│   └── requirements.txt    # Python dependencies
├── database/
│   └── init_db.py          # Database setup script
└── README.md
```

---

## 🚀 Quick Start

### Step 1 — Initialize the Database

```bash
cd database
python init_db.py
```

This creates `database/attendance.db` with sample data.

### Step 2 — Start the Backend

```bash
cd backend
pip install -r requirements.txt
python app.py
```

Flask runs at: `http://127.0.0.1:5000`

### Step 3 — Open the Frontend

Open `frontend/index.html` directly in your browser.

> **No Node.js required!** The frontend uses Babel standalone + CDN React.

---

## 🔐 Default Credentials

| Role    | Username | Password  |
|---------|----------|-----------|
| Admin   | `admin`  | `admin123`|
| Student | `aanya`  | `pass123` |
| Student | `rohan`  | `pass123` |
| Student | `priya`  | `pass123` |

---

## ✨ Features

### Admin
- 📊 Dashboard with live stats
- 🎓 Add / delete students
- ✅ Mark attendance (Present / Absent) for any date
- 📋 View all attendance records with date filter
- 📈 Attendance percentage per student

### Student
- 📊 Personal dashboard
- 📋 View own attendance history
- 📈 Personal attendance summary

---

## 🛠 Tech Stack

| Layer    | Technology       |
|----------|-----------------|
| Frontend | HTML, CSS, React JS (Babel CDN) |
| Backend  | Python, Flask, Flask-CORS |
| Database | SQLite           |
| HTTP     | Axios (CDN)      |

---

## 🔌 API Endpoints

| Method | Endpoint                    | Description              |
|--------|-----------------------------|--------------------------|
| POST   | `/login`                    | Authenticate user        |
| GET    | `/students`                 | List all students        |
| POST   | `/students`                 | Add a new student        |
| DELETE | `/students/<id>`            | Delete a student         |
| GET    | `/attendance`               | Get attendance records   |
| POST   | `/attendance`               | Mark attendance          |
| GET    | `/stats`                    | Dashboard statistics     |
| GET    | `/attendance/summary`       | Per-student summary      |

---

## 🗄 Database Schema

**students**
| Column   | Type    | Notes         |
|----------|---------|---------------|
| id       | INTEGER | Primary key   |
| name     | TEXT    | Full name     |
| username | TEXT    | Unique        |
| password | TEXT    | SHA-256 hash  |
| email    | TEXT    |               |
| course   | TEXT    |               |

**admins**
| Column   | Type    |
|----------|---------|
| id       | INTEGER |
| name     | TEXT    |
| username | TEXT    |
| password | TEXT    |

**attendance**
| Column     | Type    | Notes                    |
|------------|---------|--------------------------|
| id         | INTEGER | Primary key              |
| student_id | INTEGER | FK → students.id         |
| date       | TEXT    | YYYY-MM-DD format        |
| status     | TEXT    | 'Present' or 'Absent'    |
