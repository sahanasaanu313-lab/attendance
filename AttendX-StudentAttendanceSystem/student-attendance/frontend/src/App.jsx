// ─────────────────────────────────────────────────────────
//  AttendX – Student Attendance System
//  Single-file React app (Babel standalone)
// ─────────────────────────────────────────────────────────

const { useState, useEffect, useCallback } = React;
const API = window.location.origin;

// ── helpers ──────────────────────────────────────────────
const fmt = d => new Date(d).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' });
const todayStr = () => new Date().toISOString().slice(0,10);
const initials = name => name ? name.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase() : '??';
const last7Days = () => {
  return Array.from({length:7}, (_,i) => {
    const d = new Date(); d.setDate(d.getDate()-i);
    return d.toISOString().slice(0,10);
  });
};

// ── Alert ────────────────────────────────────────────────
function Alert({ msg, type='success' }) {
  if (!msg) return null;
  return (
    <div className={`alert alert-${type}`}>
      {type==='success' ? '✓' : '✕'} {msg}
    </div>
  );
}

// ── Login ────────────────────────────────────────────────
function Login({ onLogin }) {
  const [form, setForm] = useState({ username:'', password:'' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!form.username || !form.password) { setError('All fields are required'); return; }
    setLoading(true); setError('');
    try {
      const res = await axios.post(`${API}/login`, form);
      onLogin(res.data);
    } catch(e) {
      setError(e.response?.data?.error || 'Login failed. Check credentials.');
    } finally { setLoading(false); }
  };

  const handleKey = e => { if (e.key === 'Enter') handleSubmit(); };

  return (
    <div className="login-wrap">
      <div className="login-left">
        <div className="login-left-inner">
          <div className="brand-mark">AX</div>
          <div className="login-headline">Track<br/><em>Attendance</em><br/>Precisely.</div>
          <p className="login-sub">
            A modern, real-time attendance management system built for schools and institutions.
          </p>
          <div className="pill-row">
            <span className="pill">⚡ Real-time</span>
            <span className="pill">📊 Analytics</span>
            <span className="pill">🔐 Secure</span>
            <span className="pill">📱 Responsive</span>
          </div>
        </div>
      </div>
      <div className="login-right">
        <div className="login-card">
          <h2>Welcome back</h2>
          <p>Sign in to your account to continue</p>
          <Alert msg={error} type="error" />
          <div className="field">
            <label>Username</label>
            <input type="text" placeholder="e.g. admin or aanya"
              value={form.username}
              onChange={e=>setForm({...form, username:e.target.value})}
              onKeyDown={handleKey}
            />
          </div>
          <div className="field">
            <label>Password</label>
            <input type="password" placeholder="Your password"
              value={form.password}
              onChange={e=>setForm({...form, password:e.target.value})}
              onKeyDown={handleKey}
            />
          </div>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
            {loading ? 'Signing in…' : 'Sign In →'}
          </button>
          <p style={{marginTop:'20px',fontSize:'12px',color:'#9ca3af',textAlign:'center'}}>
            Admin: <strong>admin / admin123</strong> &nbsp;|&nbsp; Student: <strong>aanya / pass123</strong>
          </p>
        </div>
      </div>
    </div>
  );
}

// ── Dashboard ────────────────────────────────────────────
function Dashboard({ user }) {
  const [stats, setStats] = useState(null);
  const [summary, setSummary] = useState([]);

  useEffect(() => {
    axios.get(`${API}/stats`).then(r => setStats(r.data));
    const url = user.role === 'student'
      ? `${API}/attendance/summary?student_id=${user.student_id}`
      : `${API}/attendance/summary`;
    axios.get(url).then(r => setSummary(r.data));
  }, []);

  return (
    <div>
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Welcome back, {user.name} — here's today's overview</p>
      </div>

      {stats && (
        <div className="stats-grid">
          <div className="stat-card" style={{'--card-color':'#3d5afe'}}>
            <div className="stat-icon">🎓</div>
            <div className="stat-label">Total Students</div>
            <div className="stat-value">{stats.total_students}</div>
          </div>
          <div className="stat-card" style={{'--card-color':'#00c48c'}}>
            <div className="stat-icon">✅</div>
            <div className="stat-label">Present Today</div>
            <div className="stat-value">{stats.today_present}</div>
          </div>
          <div className="stat-card" style={{'--card-color':'#ff4d6a'}}>
            <div className="stat-icon">❌</div>
            <div className="stat-label">Absent Today</div>
            <div className="stat-value">{stats.today_absent}</div>
          </div>
          <div className="stat-card" style={{'--card-color':'#ffb703'}}>
            <div className="stat-icon">📋</div>
            <div className="stat-label">Total Records</div>
            <div className="stat-value">{stats.total_records}</div>
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <span className="card-title">Attendance Summary</span>
        </div>
        {summary.length === 0
          ? <div className="empty-state"><div className="empty-icon">📭</div><p>No records yet</p></div>
          : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Course</th>
                  <th>Present</th>
                  <th>Absent</th>
                  <th>Attendance %</th>
                </tr>
              </thead>
              <tbody>
                {summary.map((s,i) => {
                  const pct = s.percentage;
                  const cls = pct >= 75 ? '' : pct >= 50 ? 'medium' : 'low';
                  return (
                    <tr key={i}>
                      <td className="td-name">{s.name}</td>
                      <td><span className="badge badge-blue">{s.course}</span></td>
                      <td><span className="badge badge-green">✓ {s.present}</span></td>
                      <td><span className="badge badge-red">✕ {s.absent}</span></td>
                      <td style={{minWidth:160}}>
                        <div style={{display:'flex',alignItems:'center',gap:10}}>
                          <span style={{fontWeight:600,fontSize:13,width:44}}>{pct}%</span>
                          <div className="progress-bar" style={{flex:1}}>
                            <div className={`progress-fill ${cls}`} style={{width:`${pct}%`}}/>
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Students (admin only) ─────────────────────────────────
function Students() {
  const [students, setStudents] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name:'', username:'', password:'', email:'', course:'' });
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [deleting, setDeleting] = useState(null);

  const load = () => axios.get(`${API}/students`).then(r => setStudents(r.data));
  useEffect(() => { load(); }, []);

  const handleAdd = async () => {
    setMsg(''); setErr('');
    try {
      await axios.post(`${API}/students`, form);
      setMsg('Student added successfully!');
      setShowModal(false);
      setForm({ name:'', username:'', password:'', email:'', course:'' });
      load();
    } catch(e) { setErr(e.response?.data?.error || 'Failed to add student'); }
  };

  const handleDelete = async id => {
    if (!window.confirm('Delete this student and all their records?')) return;
    setDeleting(id);
    await axios.delete(`${API}/students/${id}`);
    setDeleting(null);
    load();
  };

  return (
    <div>
      <div className="page-header">
        <h1>Students</h1>
        <p>Manage enrolled students</p>
      </div>
      <Alert msg={msg} type="success" />
      <Alert msg={err} type="error" />
      <div className="card">
        <div className="card-header">
          <span className="card-title">All Students ({students.length})</span>
          <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)}>+ Add Student</button>
        </div>
        {students.length === 0
          ? <div className="empty-state"><div className="empty-icon">🎓</div><p>No students enrolled yet.</p></div>
          : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>#</th><th>Name</th><th>Username</th><th>Email</th><th>Course</th><th>Action</th></tr></thead>
              <tbody>
                {students.map((s,i) => (
                  <tr key={s.id}>
                    <td style={{color:'#9ca3af'}}>{i+1}</td>
                    <td>
                      <div style={{display:'flex',alignItems:'center',gap:10}}>
                        <div style={{
                          width:30,height:30,borderRadius:'50%',background:'#3d5afe',
                          display:'flex',alignItems:'center',justifyContent:'center',
                          fontSize:11,fontWeight:700,color:'#fff',fontFamily:'Syne'
                        }}>{initials(s.name)}</div>
                        <span className="td-name">{s.name}</span>
                      </div>
                    </td>
                    <td><code style={{background:'#f4f3ef',padding:'2px 8px',borderRadius:4,fontSize:12}}>{s.username}</code></td>
                    <td style={{color:'#6b7280'}}>{s.email}</td>
                    <td><span className="badge badge-blue">{s.course}</span></td>
                    <td>
                      <button className="btn btn-danger btn-sm"
                        disabled={deleting===s.id}
                        onClick={() => handleDelete(s.id)}>
                        {deleting===s.id ? '…' : 'Delete'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>Add New Student</h3>
            <Alert msg={err} type="error" />
            <div className="input-row">
              <div className="field"><label>Full Name</label>
                <input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Aanya Sharma" />
              </div>
              <div className="field"><label>Username</label>
                <input value={form.username} onChange={e=>setForm({...form,username:e.target.value})} placeholder="aanya" />
              </div>
            </div>
            <div className="input-row">
              <div className="field"><label>Password</label>
                <input type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="••••••" />
              </div>
              <div className="field"><label>Email</label>
                <input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="aanya@school.edu" />
              </div>
            </div>
            <div className="field"><label>Course</label>
              <select value={form.course} onChange={e=>setForm({...form,course:e.target.value})}>
                <option value="">Select course…</option>
                {['Computer Science','Mathematics','Physics','Chemistry','Biology','Commerce','Humanities'].map(c =>
                  <option key={c} value={c}>{c}</option>
                )}
              </select>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" style={{width:'auto'}} onClick={handleAdd}>Add Student</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Mark Attendance (admin only) ──────────────────────────
function MarkAttendance() {
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [date, setDate] = useState(todayStr());
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);
  const days = last7Days();

  useEffect(() => {
    axios.get(`${API}/students`).then(r => {
      setStudents(r.data);
      const init = {};
      r.data.forEach(s => { init[s.id] = 'Present'; });
      setAttendance(init);
    });
  }, []);

  // When date changes, load existing attendance for that date
  useEffect(() => {
    axios.get(`${API}/attendance?date=${date}`).then(r => {
      const loaded = {};
      r.data.forEach(rec => { loaded[rec.student_id] = rec.status; });
      setAttendance(prev => {
        const merged = {...prev};
        students.forEach(s => { merged[s.id] = loaded[s.id] || 'Present'; });
        return merged;
      });
    });
  }, [date, students.length]);

  const toggle = (id, status) => setAttendance(prev => ({...prev, [id]: status}));

  const handleSave = async () => {
    setSaving(true); setMsg(''); setErr('');
    try {
      const records = students.map(s => ({ student_id: s.id, status: attendance[s.id] || 'Present' }));
      await axios.post(`${API}/attendance`, { records, date });
      setMsg('Attendance saved successfully!');
    } catch(e) { setErr('Failed to save attendance'); }
    finally { setSaving(false); }
  };

  const presentCount = Object.values(attendance).filter(v=>v==='Present').length;
  const absentCount  = Object.values(attendance).filter(v=>v==='Absent').length;

  return (
    <div>
      <div className="page-header">
        <h1>Mark Attendance</h1>
        <p>Select a date and toggle each student's status</p>
      </div>
      <Alert msg={msg} type="success" />
      <Alert msg={err} type="error" />

      <div className="card">
        <div className="card-header">
          <span className="card-title">Select Date</span>
          <div style={{display:'flex',gap:8}}>
            <span className="badge badge-green">✓ Present: {presentCount}</span>
            <span className="badge badge-red">✕ Absent: {absentCount}</span>
          </div>
        </div>
        <div className="date-strip">
          {days.map(d => (
            <button key={d} className={`date-chip ${date===d?'selected':''}`} onClick={() => setDate(d)}>
              {d === todayStr() ? 'Today' : fmt(d)}
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title">Students — {fmt(date)}</span>
          <div style={{display:'flex',gap:8}}>
            <button className="btn btn-ghost btn-sm" onClick={() => {
              const all = {}; students.forEach(s => all[s.id]='Present'); setAttendance(all);
            }}>All Present</button>
            <button className="btn btn-ghost btn-sm" onClick={() => {
              const all = {}; students.forEach(s => all[s.id]='Absent'); setAttendance(all);
            }}>All Absent</button>
          </div>
        </div>

        {students.length === 0
          ? <div className="empty-state"><div className="empty-icon">🎓</div><p>No students found</p></div>
          : (
          <div className="attendance-grid">
            {students.map(s => {
              const status = attendance[s.id] || 'Present';
              return (
                <div key={s.id} className={`att-student-card ${status.toLowerCase()}`}>
                  <div style={{display:'flex',alignItems:'center',gap:12,flex:1}}>
                    <div style={{
                      width:36,height:36,borderRadius:'50%',
                      background: status==='Present' ? '#00c48c' : '#ff4d6a',
                      display:'flex',alignItems:'center',justifyContent:'center',
                      fontSize:13,fontWeight:700,color:'#fff',fontFamily:'Syne'
                    }}>{initials(s.name)}</div>
                    <div className="att-student-info">
                      <div className="att-student-name">{s.name}</div>
                      <div className="att-student-course">{s.course}</div>
                    </div>
                  </div>
                  <div className="toggle-row">
                    <button className={`toggle-btn ${status==='Present'?'active-present':''}`}
                      onClick={() => toggle(s.id, 'Present')}>P</button>
                    <button className={`toggle-btn ${status==='Absent'?'active-absent':''}`}
                      onClick={() => toggle(s.id, 'Absent')}>A</button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div style={{marginTop:24,display:'flex',justifyContent:'flex-end'}}>
          <button className="btn btn-green" style={{width:180}} onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : '💾 Save Attendance'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── View Attendance ────────────────────────────────────────
function ViewAttendance({ user }) {
  const [records, setRecords] = useState([]);
  const [dateFilter, setDateFilter] = useState('');
  const [loading, setLoading] = useState(false);
  const days = last7Days();

  const load = useCallback(async () => {
    setLoading(true);
    let url = `${API}/attendance`;
    const params = [];
    if (user.role === 'student') params.push(`student_id=${user.student_id}`);
    if (dateFilter) params.push(`date=${dateFilter}`);
    if (params.length) url += '?' + params.join('&');
    const r = await axios.get(url);
    setRecords(r.data);
    setLoading(false);
  }, [dateFilter, user]);

  useEffect(() => { load(); }, [load]);

  return (
    <div>
      <div className="page-header">
        <h1>Attendance Records</h1>
        <p>{user.role === 'student' ? 'Your personal attendance history' : 'All attendance records'}</p>
      </div>

      <div className="card">
        <div className="card-header"><span className="card-title">Filter by Date</span></div>
        <div className="date-strip">
          <button className={`date-chip ${!dateFilter?'selected':''}`} onClick={() => setDateFilter('')}>All</button>
          {days.map(d => (
            <button key={d} className={`date-chip ${dateFilter===d?'selected':''}`} onClick={() => setDateFilter(d)}>
              {d === todayStr() ? 'Today' : fmt(d)}
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title">Records ({records.length})</span>
          {loading && <span style={{fontSize:12,color:'#9ca3af'}}>Loading…</span>}
        </div>
        {records.length === 0
          ? <div className="empty-state"><div className="empty-icon">📋</div><p>No records found for the selected filter.</p></div>
          : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  {user.role === 'admin' && <th>Student</th>}
                  {user.role === 'admin' && <th>Course</th>}
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {records.map(r => (
                  <tr key={r.id}>
                    {user.role === 'admin' && <td className="td-name">{r.student_name}</td>}
                    {user.role === 'admin' && <td><span className="badge badge-blue">{r.course}</span></td>}
                    <td>{fmt(r.date)}</td>
                    <td>
                      {r.status === 'Present'
                        ? <span className="badge badge-green">✓ Present</span>
                        : <span className="badge badge-red">✕ Absent</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Sidebar ───────────────────────────────────────────────
function Sidebar({ user, page, setPage, onLogout }) {
  const adminNav = [
    { id:'dashboard',   icon:'⊞', label:'Dashboard' },
    { id:'students',    icon:'🎓', label:'Students' },
    { id:'mark',        icon:'✅', label:'Mark Attendance' },
    { id:'records',     icon:'📋', label:'Records' },
  ];
  const studentNav = [
    { id:'dashboard',   icon:'⊞', label:'Dashboard' },
    { id:'records',     icon:'📋', label:'My Attendance' },
  ];
  const nav = user.role === 'admin' ? adminNav : studentNav;

  return (
    <nav className="sidebar">
      <div className="sidebar-brand">
        <div className="mark">AX</div>
        <span>AttendX</span>
      </div>
      <div className="sidebar-section-label">Navigation</div>
      {nav.map(item => (
        <div key={item.id} className={`nav-item ${page===item.id?'active':''}`}
          onClick={() => setPage(item.id)}>
          <span className="nav-icon">{item.icon}</span>
          {item.label}
        </div>
      ))}
      <div className="sidebar-footer">
        <div className="user-chip">
          <div className="user-avatar">{initials(user.name)}</div>
          <div className="user-info">
            <div className="user-name">{user.name}</div>
            <div className="user-role">{user.role}</div>
          </div>
          <button className="logout-btn" title="Logout" onClick={onLogout}>⏻</button>
        </div>
      </div>
    </nav>
  );
}

// ── App ───────────────────────────────────────────────────
function App() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState('dashboard');

  const handleLogin = data => { setUser(data); setPage('dashboard'); };
  const handleLogout = () => { setUser(null); setPage('dashboard'); };

  if (!user) return <Login onLogin={handleLogin} />;

  const renderPage = () => {
    switch(page) {
      case 'dashboard': return <Dashboard user={user} />;
      case 'students':  return user.role==='admin' ? <Students /> : null;
      case 'mark':      return user.role==='admin' ? <MarkAttendance /> : null;
      case 'records':   return <ViewAttendance user={user} />;
      default:          return <Dashboard user={user} />;
    }
  };

  return (
    <div className="app-layout">
      <Sidebar user={user} page={page} setPage={setPage} onLogout={handleLogout} />
      <main className="main-content">
        {renderPage()}
      </main>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
