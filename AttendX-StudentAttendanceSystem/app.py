from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3
import hashlib
import os
from datetime import datetime, date

static_folder = os.path.join(os.path.dirname(__file__), 'student-attendance', 'frontend')
app = Flask(__name__, static_folder=static_folder, static_url_path='/static')
CORS(app)

@app.route('/')
def index():
    return app.send_static_file('index.html')

DB_PATH = os.path.join(os.path.dirname(__file__), 'student-attendance', 'database', 'attendance.db')

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def hash_password(password):
    return hashlib.sha256(password.encode()).hexdigest()

# ────────────────────────────────────────────
# AUTH
# ────────────────────────────────────────────

@app.route('/login', methods=['POST'])
def login():
    data = request.json
    username = data.get('username', '').strip()
    password = data.get('password', '').strip()

    if not username or not password:
        return jsonify({'error': 'Username and password are required'}), 400

    conn = get_db()
    user = conn.execute(
        'SELECT * FROM students WHERE username = ? AND password = ?',
        (username, hash_password(password))
    ).fetchone()
    admin = conn.execute(
        'SELECT * FROM admins WHERE username = ? AND password = ?',
        (username, hash_password(password))
    ).fetchone()
    conn.close()

    if admin:
        return jsonify({'success': True, 'role': 'admin', 'name': admin['name'], 'username': username})
    elif user:
        return jsonify({'success': True, 'role': 'student', 'name': user['name'],
                        'username': username, 'student_id': user['id']})
    else:
        return jsonify({'error': 'Invalid credentials'}), 401

# ────────────────────────────────────────────
# STUDENTS
# ────────────────────────────────────────────

@app.route('/students', methods=['GET'])
def get_students():
    conn = get_db()
    rows = conn.execute('SELECT id, name, username, email, course FROM students ORDER BY name').fetchall()
    conn.close()
    return jsonify([dict(r) for r in rows])

@app.route('/students', methods=['POST'])
def add_student():
    data = request.json
    required = ['name', 'username', 'password', 'email', 'course']
    for field in required:
        if not data.get(field):
            return jsonify({'error': f'{field} is required'}), 400

    conn = get_db()
    try:
        conn.execute(
            'INSERT INTO students (name, username, password, email, course) VALUES (?, ?, ?, ?, ?)',
            (data['name'], data['username'], hash_password(data['password']),
             data['email'], data['course'])
        )
        conn.commit()
        conn.close()
        return jsonify({'success': True, 'message': 'Student added successfully'})
    except sqlite3.IntegrityError:
        conn.close()
        return jsonify({'error': 'Username already exists'}), 409

@app.route('/students/<int:student_id>', methods=['DELETE'])
def delete_student(student_id):
    conn = get_db()
    conn.execute('DELETE FROM students WHERE id = ?', (student_id,))
    conn.execute('DELETE FROM attendance WHERE student_id = ?', (student_id,))
    conn.commit()
    conn.close()
    return jsonify({'success': True, 'message': 'Student deleted'})

# ────────────────────────────────────────────
# ATTENDANCE
# ────────────────────────────────────────────

@app.route('/attendance', methods=['GET'])
def get_attendance():
    student_id = request.args.get('student_id')
    date_filter = request.args.get('date')
    conn = get_db()

    query = '''
        SELECT a.id, s.name as student_name, s.course, a.date, a.status, a.student_id
        FROM attendance a JOIN students s ON a.student_id = s.id
    '''
    params = []
    conditions = []
    if student_id:
        conditions.append('a.student_id = ?')
        params.append(student_id)
    if date_filter:
        conditions.append('a.date = ?')
        params.append(date_filter)
    if conditions:
        query += ' WHERE ' + ' AND '.join(conditions)
    query += ' ORDER BY a.date DESC, s.name'

    rows = conn.execute(query, params).fetchall()
    conn.close()
    return jsonify([dict(r) for r in rows])

@app.route('/attendance', methods=['POST'])
def mark_attendance():
    data = request.json
    records = data.get('records', [])
    att_date = data.get('date', str(date.today()))

    if not records:
        return jsonify({'error': 'No attendance records provided'}), 400

    conn = get_db()
    for record in records:
        student_id = record.get('student_id')
        status = record.get('status', 'Absent')
        existing = conn.execute(
            'SELECT id FROM attendance WHERE student_id = ? AND date = ?',
            (student_id, att_date)
        ).fetchone()
        if existing:
            conn.execute(
                'UPDATE attendance SET status = ? WHERE student_id = ? AND date = ?',
                (status, student_id, att_date)
            )
        else:
            conn.execute(
                'INSERT INTO attendance (student_id, date, status) VALUES (?, ?, ?)',
                (student_id, att_date, status)
            )
    conn.commit()
    conn.close()
    return jsonify({'success': True, 'message': 'Attendance marked successfully'})

# ────────────────────────────────────────────
# STATS / DASHBOARD
# ────────────────────────────────────────────

@app.route('/stats', methods=['GET'])
def get_stats():
    conn = get_db()
    total_students = conn.execute('SELECT COUNT(*) as c FROM students').fetchone()['c']
    today_str = str(date.today())
    today_present = conn.execute(
        "SELECT COUNT(*) as c FROM attendance WHERE date = ? AND status = 'Present'", (today_str,)
    ).fetchone()['c']
    today_absent = conn.execute(
        "SELECT COUNT(*) as c FROM attendance WHERE date = ? AND status = 'Absent'", (today_str,)
    ).fetchone()['c']
    total_records = conn.execute('SELECT COUNT(*) as c FROM attendance').fetchone()['c']
    conn.close()
    return jsonify({
        'total_students': total_students,
        'today_present': today_present,
        'today_absent': today_absent,
        'total_records': total_records,
        'today': today_str
    })

@app.route('/attendance/summary', methods=['GET'])
def get_summary():
    student_id = request.args.get('student_id')
    conn = get_db()
    query = '''
        SELECT s.name, s.course,
               COUNT(*) as total,
               SUM(CASE WHEN a.status='Present' THEN 1 ELSE 0 END) as present,
               SUM(CASE WHEN a.status='Absent' THEN 1 ELSE 0 END) as absent
        FROM attendance a JOIN students s ON a.student_id = s.id
    '''
    params = []
    if student_id:
        query += ' WHERE a.student_id = ?'
        params.append(student_id)
    query += ' GROUP BY a.student_id ORDER BY s.name'
    rows = conn.execute(query, params).fetchall()
    conn.close()
    result = []
    for r in rows:
        d = dict(r)
        d['percentage'] = round((d['present'] / d['total']) * 100, 1) if d['total'] > 0 else 0
        result.append(d)
    return jsonify(result)

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    app.run(debug=False, host='127.0.0.1', port=port)
