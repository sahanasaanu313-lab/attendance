import sqlite3
import hashlib
import os

DB_PATH = os.path.join(os.path.dirname(__file__), 'attendance.db')

def hash_password(password):
    return hashlib.sha256(password.encode()).hexdigest()

def init_db():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()

    # Students table
    c.execute('''
        CREATE TABLE IF NOT EXISTS students (
            id       INTEGER PRIMARY KEY AUTOINCREMENT,
            name     TEXT    NOT NULL,
            username TEXT    NOT NULL UNIQUE,
            password TEXT    NOT NULL,
            email    TEXT,
            course   TEXT
        )
    ''')

    # Admins table
    c.execute('''
        CREATE TABLE IF NOT EXISTS admins (
            id       INTEGER PRIMARY KEY AUTOINCREMENT,
            name     TEXT NOT NULL,
            username TEXT NOT NULL UNIQUE,
            password TEXT NOT NULL
        )
    ''')

    # Attendance table
    c.execute('''
        CREATE TABLE IF NOT EXISTS attendance (
            id         INTEGER PRIMARY KEY AUTOINCREMENT,
            student_id INTEGER NOT NULL,
            date       TEXT    NOT NULL,
            status     TEXT    NOT NULL DEFAULT 'Absent',
            FOREIGN KEY (student_id) REFERENCES students(id)
        )
    ''')

    # Seed admin
    try:
        c.execute(
            'INSERT INTO admins (name, username, password) VALUES (?, ?, ?)',
            ('Administrator', 'admin', hash_password('admin123'))
        )
    except sqlite3.IntegrityError:
        pass

    # Seed sample students
    students = [
        ('Aanya Sharma',    'aanya',   'pass123', 'aanya@school.edu',   'Computer Science'),
        ('Rohan Verma',     'rohan',   'pass123', 'rohan@school.edu',   'Mathematics'),
        ('Priya Nair',      'priya',   'pass123', 'priya@school.edu',   'Physics'),
        ('Karan Mehta',     'karan',   'pass123', 'karan@school.edu',   'Computer Science'),
        ('Divya Patel',     'divya',   'pass123', 'divya@school.edu',   'Chemistry'),
        ('Arjun Singh',     'arjun',   'pass123', 'arjun@school.edu',   'Mathematics'),
        ('Sneha Iyer',      'sneha',   'pass123', 'sneha@school.edu',   'Biology'),
        ('Vikram Rao',      'vikram',  'pass123', 'vikram@school.edu',  'Physics'),
    ]
    for name, username, password, email, course in students:
        try:
            c.execute(
                'INSERT INTO students (name, username, password, email, course) VALUES (?, ?, ?, ?, ?)',
                (name, username, hash_password(password), email, course)
            )
        except sqlite3.IntegrityError:
            pass

    # Seed sample attendance (last 7 days)
    from datetime import date, timedelta
    import random
    random.seed(42)
    c.execute('SELECT id FROM students')
    student_ids = [row[0] for row in c.fetchall()]
    for days_ago in range(6, -1, -1):
        d = str(date.today() - timedelta(days=days_ago))
        for sid in student_ids:
            status = 'Present' if random.random() > 0.25 else 'Absent'
            try:
                c.execute(
                    'INSERT INTO attendance (student_id, date, status) VALUES (?, ?, ?)',
                    (sid, d, status)
                )
            except Exception:
                pass

    conn.commit()
    conn.close()
    print(f"Database initialized at: {DB_PATH}")
    print("Admin credentials: admin / admin123")
    print("Student credentials: e.g. aanya / pass123")

if __name__ == '__main__':
    init_db()
