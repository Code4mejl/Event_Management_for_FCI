import { useState, useEffect } from "react";
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from "recharts";

// ── helpers ──────────────────────────────────────────────────────────────────
const fmt = (n) => n?.toLocaleString() ?? "0";
const today = () => new Date().toISOString().split("T")[0];
const uid = () => Math.random().toString(36).slice(2, 10);

// ── seed data ─────────────────────────────────────────────────────────────────
const SEED_EVENTS = [
  { id: "e1", name: "Digital Literacy Workshop", category: "Education", location: "Mumbai", date: "2025-03-15", seats: 80 },
  { id: "e2", name: "Health & Hygiene Camp", category: "Healthcare", location: "Delhi", date: "2025-04-02", seats: 120 },
  { id: "e3", name: "Vocational Skills Training", category: "Skill Development", location: "Bengaluru", date: "2025-04-20", seats: 60 },
  { id: "e4", name: "Child Rights Awareness Drive", category: "Awareness", location: "Chennai", date: "2025-05-10", seats: 200 },
  { id: "e5", name: "Girls Education Summit", category: "Education", location: "Pune", date: "2025-05-28", seats: 150 },
  { id: "e6", name: "Nutrition & Wellness Fair", category: "Healthcare", location: "Hyderabad", date: "2025-06-05", seats: 90 },
];

const SEED_REGISTRATIONS = [
  { id: uid(), name: "Priya Sharma", email: "priya@college.edu", college: "IIT Bombay", eventId: "e1", date: "2025-03-01" },
  { id: uid(), name: "Arjun Mehta", email: "arjun@univ.edu", college: "Delhi University", eventId: "e1", date: "2025-03-02" },
  { id: uid(), name: "Sneha Patil", email: "sneha@mit.edu", college: "MIT Manipal", eventId: "e2", date: "2025-03-10" },
  { id: uid(), name: "Rahul Kumar", email: "rahul@iit.edu", college: "IIT Delhi", eventId: "e3", date: "2025-03-12" },
  { id: uid(), name: "Ananya Singh", email: "ananya@bits.edu", college: "BITS Pilani", eventId: "e4", date: "2025-03-15" },
  { id: uid(), name: "Vikram Nair", email: "vikram@sym.edu", college: "Symbiosis", eventId: "e5", date: "2025-03-18" },
  { id: uid(), name: "Kavya Reddy", email: "kavya@osmania.edu", college: "Osmania University", eventId: "e2", date: "2025-03-20" },
  { id: uid(), name: "Amit Gupta", email: "amit@du.edu", college: "Delhi University", eventId: "e6", date: "2025-03-22" },
];

const SEED_FEEDBACK = [
  { id: uid(), eventId: "e1", rating: 5, category: "Education", suggestion: "More hands-on sessions needed", date: "2025-03-16" },
  { id: uid(), eventId: "e2", rating: 4, category: "Healthcare", suggestion: "Invite more doctors", date: "2025-04-03" },
  { id: uid(), eventId: "e1", rating: 5, category: "Education", suggestion: "Excellent content!", date: "2025-03-16" },
  { id: uid(), eventId: "e3", rating: 3, category: "Skill Development", suggestion: "Need better resources", date: "2025-04-21" },
  { id: uid(), eventId: "e4", rating: 4, category: "Awareness", suggestion: "Great event, keep it up", date: "2025-05-11" },
  { id: uid(), eventId: "e5", rating: 5, category: "Education", suggestion: "Very impactful", date: "2025-05-29" },
];

const CATEGORIES = ["Education", "Healthcare", "Skill Development", "Awareness", "Environment", "Sports"];
const COLORS = ["#2563eb", "#3b82f6", "#60a5fa", "#93c5fd", "#1d4ed8", "#6366f1"];

// ── CSS (injected once) ───────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=Sora:wght@400;600;700&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Plus Jakarta Sans', sans-serif; background: #f0f4ff; color: #1e293b; }
  ::-webkit-scrollbar { width: 6px; height: 6px; }
  ::-webkit-scrollbar-track { background: #e2e8f0; }
  ::-webkit-scrollbar-thumb { background: #3b82f6; border-radius: 3px; }
  .card { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; box-shadow: 0 1px 6px rgba(37,99,235,0.06); }
  .btn-primary { background: linear-gradient(135deg,#2563eb,#1d4ed8); color: white; border: none; border-radius: 10px; padding: 10px 20px; font-family: 'Plus Jakarta Sans',sans-serif; font-weight: 600; cursor: pointer; transition: all .2s; }
  .btn-primary:hover { transform: translateY(-1px); box-shadow: 0 4px 20px rgba(37,99,235,0.35); }
  .btn-outline { background: transparent; color: #2563eb; border: 1.5px solid #2563eb; border-radius: 10px; padding: 9px 18px; font-family: 'Plus Jakarta Sans',sans-serif; font-weight: 600; cursor: pointer; transition: all .2s; }
  .btn-outline:hover { background: rgba(37,99,235,0.06); }
  .btn-sm { padding: 6px 12px; font-size: 13px; border-radius: 8px; }
  .badge { display: inline-block; padding: 3px 10px; border-radius: 20px; font-size: 11px; font-weight: 700; letter-spacing: .5px; }
  .input { background: #f8faff; border: 1.5px solid #cbd5e1; border-radius: 10px; padding: 10px 14px; color: #1e293b; font-family: 'Plus Jakarta Sans',sans-serif; font-size: 14px; width: 100%; transition: border-color .2s; }
  .input:focus { outline: none; border-color: #3b82f6; box-shadow: 0 0 0 3px rgba(59,130,246,0.12); }
  .input option { background: #ffffff; color: #1e293b; }
  select.input { cursor: pointer; }
  .table-wrap { overflow-x: auto; border-radius: 12px; }
  table { width: 100%; border-collapse: collapse; font-size: 14px; }
  th { background: #f1f5f9; color: #64748b; font-weight: 700; font-size: 12px; text-transform: uppercase; letter-spacing: .6px; padding: 12px 16px; text-align: left; border-bottom: 1px solid #e2e8f0; }
  td { padding: 12px 16px; border-bottom: 1px solid #f1f5f9; color: #334155; }
  tr:hover td { background: #eff6ff; }
  .ai-box { background: linear-gradient(135deg,#eff6ff,#f0f9ff); border: 1px solid #bfdbfe; border-radius: 16px; padding: 20px; white-space: pre-wrap; font-size: 14px; line-height: 1.8; color: #1e293b; }
  .ai-loader { display: flex; align-items: center; gap: 10px; color: #2563eb; font-weight: 600; }
  .dot-pulse { width: 8px; height: 8px; border-radius: 50%; background: #3b82f6; animation: pulse 1.4s infinite; }
  @keyframes pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.4;transform:scale(.8)} }
  .stat-card { position: relative; overflow: hidden; }
  .stat-card::before { content:''; position:absolute; top:-30px; right:-30px; width:100px; height:100px; border-radius:50%; background: radial-gradient(circle, rgba(59,130,246,0.1), transparent 70%); }
  .nav-item { display: flex; align-items: center; gap: 10px; padding: 10px 16px; border-radius: 10px; cursor: pointer; color: rgba(255,255,255,0.6); font-weight: 500; transition: all .2s; font-size: 14px; }
  .nav-item:hover { background: rgba(255,255,255,0.1); color: #ffffff; }
  .nav-item.active { background: rgba(255,255,255,0.18); color: #ffffff; font-weight: 600; }
  .page-enter { animation: fadeIn .3s ease; }
  @keyframes fadeIn { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
  .modal-overlay { position:fixed; inset:0; background:rgba(15,23,42,0.5); backdrop-filter:blur(4px); z-index:100; display:flex; align-items:center; justify-content:center; padding:20px; }
  .modal { background:#ffffff; border:1px solid #e2e8f0; border-radius:20px; padding:28px; max-width:520px; width:100%; max-height:90vh; overflow-y:auto; box-shadow: 0 20px 60px rgba(37,99,235,0.15); }
  .star-btn { background:none; border:none; cursor:pointer; font-size:24px; transition:transform .1s; }
  .star-btn:hover { transform:scale(1.2); }
  .progress-bar { height:8px; background:#e2e8f0; border-radius:4px; overflow:hidden; }
  .progress-fill { height:100%; background:linear-gradient(90deg,#3b82f6,#2563eb); border-radius:4px; transition:width .6s ease; }
  .chip { display:inline-flex; align-items:center; gap:6px; padding:4px 12px; border-radius:20px; font-size:12px; font-weight:600; background:#eff6ff; color:#2563eb; border:1px solid #bfdbfe; }
  label { font-size:13px; color:#64748b; font-weight:600; display:block; margin-bottom:6px; letter-spacing:.3px; }
  .form-group { margin-bottom:16px; }
  .toast { position:fixed; bottom:24px; right:24px; background:linear-gradient(135deg,#2563eb,#1d4ed8); color:white; padding:14px 20px; border-radius:12px; font-weight:600; z-index:200; animation:slideUp .3s ease; }
  @keyframes slideUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
`;

// ── App ───────────────────────────────────────────────────────────────────────
export default function App() {
  const [authed, setAuthed] = useState(false);
  const [page, setPage] = useState("dashboard");
  const [events, setEvents] = useState(SEED_EVENTS);
  const [registrations, setRegistrations] = useState(SEED_REGISTRATIONS);
  const [feedback, setFeedback] = useState(SEED_FEEDBACK);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = CSS;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  if (!authed) return <Login onLogin={() => setAuthed(true)} />;

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f0f4ff" }}>
      <Sidebar page={page} setPage={setPage} />
      <main style={{ flex: 1, padding: "28px", overflowY: "auto", maxHeight: "100vh", background: "#f0f4ff" }}>
        {page === "dashboard" && <Dashboard events={events} registrations={registrations} feedback={feedback} />}
        {page === "events" && <EventsPage events={events} setEvents={setEvents} registrations={registrations} showToast={showToast} />}
        {page === "registrations" && <RegistrationsPage events={events} registrations={registrations} setRegistrations={setRegistrations} showToast={showToast} />}
        {page === "feedback" && <FeedbackPage events={events} feedback={feedback} setFeedback={setFeedback} showToast={showToast} />}
        {page === "reports" && <ReportsPage events={events} registrations={registrations} feedback={feedback} showToast={showToast} />}
        {page === "ai" && <AIPage events={events} registrations={registrations} feedback={feedback} />}

      </main>
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

// ── Login ─────────────────────────────────────────────────────────────────────
function Login({ onLogin }) {
  const [email, setEmail] = useState("admin@fundachild.org");
  const [password, setPassword] = useState("NGO@2025");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const handle = () => {
    setLoading(true);
    setTimeout(() => {
      if (email === "admin@fundachild.org" && password === "NGO@2025") {
        onLogin();
      } else {
        setErr("Invalid credentials. Use admin@fundachild.org / NGO@2025");
        setLoading(false);
      }
    }, 900);
  };

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #eff6ff 0%, #dbeafe 50%, #f0f4ff 100%)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: 420 }}>
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <div style={{ width: 64, height: 64, borderRadius: "50%", background: "linear-gradient(135deg,#2563eb,#1d4ed8)", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 28, marginBottom: 16, boxShadow: "0 0 40px rgba(37,99,235,0.3)" }}>👧</div>
          <h1 style={{ fontFamily: "Sora", fontSize: 26, fontWeight: 700, color: "#1e293b" }}>Fund a Child India</h1>
          <p style={{ color: "#64748b", fontSize: 14, marginTop: 6 }}>Event Reporting & Outcome Management</p>
        </div>
        <div className="card" style={{ padding: 32 }}>
          <div className="form-group">
            <label>Email Address</label>
            <input className="input" value={email} onChange={e => setEmail(e.target.value)} placeholder="your@email.com" />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input className="input" type="password" value={password} onChange={e => setPassword(e.target.value)} onKeyDown={e => e.key === "Enter" && handle()} />
          </div>
          {err && <p style={{ color: "#ef4444", fontSize: 13, marginBottom: 12 }}>{err}</p>}
          <button className="btn-primary" style={{ width: "100%", padding: 14, fontSize: 16 }} onClick={handle} disabled={loading}>
            {loading ? "Signing in…" : "Sign In →"}
          </button>

        </div>
      </div>
    </div>
  );
}

// ── Sidebar ───────────────────────────────────────────────────────────────────
function Sidebar({ page, setPage }) {
  const nav = [
    { id: "dashboard", icon: "📊", label: "Dashboard" },
    { id: "events", icon: "📅", label: "Events (Team 1)" },
    { id: "registrations", icon: "📝", label: "Registrations" },
    { id: "feedback", icon: "💬", label: "Feedback" },
    { id: "reports", icon: "📄", label: "Reports" },
    { id: "ai", icon: "🤖", label: "AI Insights" },

  ];
  return (
    <aside style={{ width: 220, background: "#1e40af", borderRight: "1px solid #1d4ed8", padding: "24px 12px", display: "flex", flexDirection: "column", gap: 4, position: "sticky", top: 0, height: "100vh" }}>
      <div style={{ padding: "0 8px 20px", borderBottom: "1px solid rgba(255,255,255,0.12)", marginBottom: 8 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 34, height: 34, borderRadius: 8, background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>👧</div>
          <div>
            <div style={{ fontFamily: "Sora", fontWeight: 700, fontSize: 13, color: "#ffffff" }}>FundAChild</div>
            <div style={{ fontSize: 10, color: "#93c5fd", fontWeight: 600 }}>NGO PORTAL</div>
          </div>
        </div>
      </div>
      {nav.map(n => (
        <div key={n.id} className={`nav-item ${page === n.id ? "active" : ""}`} onClick={() => setPage(n.id)}>
          <span>{n.icon}</span><span>{n.label}</span>
        </div>
      ))}
      <div style={{ marginTop: "auto", padding: "16px 8px 0", borderTop: "1px solid rgba(255,255,255,0.12)" }}>
        <div style={{ fontSize: 12, color: "#93c5fd" }}>Logged in as</div>
        <div style={{ fontSize: 13, color: "#ffffff", fontWeight: 600, marginTop: 2 }}>Admin Staff</div>
      </div>
    </aside>
  );
}

// ── Dashboard ─────────────────────────────────────────────────────────────────
function Dashboard({ events, registrations, feedback }) {
  const beneficiaries = registrations.reduce((a, r) => {
    if (!a.includes(r.email)) a.push(r.email);
    return a;
  }, []).length;

  const regByEvent = events.map(e => ({
    name: e.name.split(" ").slice(0, 3).join(" "),
    registrations: registrations.filter(r => r.eventId === e.id).length,
  }));

  const feedbackByCat = CATEGORIES.map(c => ({
    name: c,
    value: feedback.filter(f => f.category === c).length,
  })).filter(x => x.value > 0);

  const avgRating = feedback.length
    ? (feedback.reduce((s, f) => s + f.rating, 0) / feedback.length).toFixed(1)
    : "N/A";

  const recentEvents = [...events].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 4);

  return (
    <div className="page-enter">
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: "Sora", fontSize: 24, fontWeight: 700, color: "#1e293b" }}>Dashboard</h1>
        <p style={{ color: "#64748b", fontSize: 14, marginTop: 4 }}>Overview of all events and outcomes</p>
      </div>

      {/* Stat Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 28 }}>
        {[
          { label: "Total Events", value: events.length, icon: "📅", color: "#2563eb" },
          { label: "Registrations", value: registrations.length, icon: "📝", color: "#1d4ed8" },
          { label: "Beneficiaries", value: beneficiaries, icon: "👧", color: "#7c3aed" },
          { label: "Avg Feedback", value: avgRating + " ⭐", icon: "💬", color: "#0891b2" },
        ].map(s => (
          <div key={s.label} className="card stat-card" style={{ padding: 20 }}>
            <div style={{ fontSize: 28, marginBottom: 8 }}>{s.icon}</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: s.color, fontFamily: "Sora" }}>{fmt(s.value)}</div>
            <div style={{ fontSize: 13, color: "#64748b", marginTop: 4, fontWeight: 500 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 16, marginBottom: 28 }}>
        <div className="card" style={{ padding: 20 }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: "#1e293b", marginBottom: 16 }}>Registrations per Event</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={regByEvent}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="name" tick={{ fill: "#64748b", fontSize: 11 }} />
              <YAxis tick={{ fill: "#64748b", fontSize: 11 }} />
              <Tooltip contentStyle={{ background: "#ffffff", border: "1px solid #bfdbfe", borderRadius: 8, color: "#1e293b" }} />
              <Bar dataKey="registrations" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card" style={{ padding: 20 }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: "#1e293b", marginBottom: 16 }}>Interest by Category</div>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={feedbackByCat} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, value }) => `${value}`}>
                {feedbackByCat.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: "#ffffff", border: "1px solid #bfdbfe", borderRadius: 8, color: "#1e293b" }} />
              <Legend wrapperStyle={{ fontSize: 12, color: "#64748b" }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Events */}
      <div className="card" style={{ padding: 20 }}>
        <div style={{ fontSize: 15, fontWeight: 700, color: "#1e293b", marginBottom: 16 }}>Recent Events</div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Event</th><th>Category</th><th>Location</th><th>Date</th><th>Registrations</th></tr></thead>
            <tbody>
              {recentEvents.map(e => (
                <tr key={e.id}>
                  <td style={{ fontWeight: 600, color: "#1e293b" }}>{e.name}</td>
                  <td><span className="badge" style={{ background: "#eff6ff", color: "#2563eb" }}>{e.category}</span></td>
                  <td>{e.location}</td>
                  <td>{e.date}</td>
                  <td style={{ color: "#2563eb", fontWeight: 700 }}>{registrations.filter(r => r.eventId === e.id).length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ── Events Page ───────────────────────────────────────────────────────────────
function EventsPage({ events, setEvents, registrations, showToast }) {
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: "", category: "Education", location: "", date: today(), seats: 100 });

  const addEvent = () => {
    if (!form.name || !form.location) return;
    setEvents(prev => [...prev, { ...form, id: "e" + uid(), seats: Number(form.seats) }]);
    setShowAdd(false);
    setForm({ name: "", category: "Education", location: "", date: today(), seats: 100 });
    showToast("Event added successfully!");
  };

  return (
    <div className="page-enter">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <h1 style={{ fontFamily: "Sora", fontSize: 22, fontWeight: 700, color: "#1e293b" }}>Events (Fetched from Team 1)</h1>
          <p style={{ color: "#64748b", fontSize: 13, marginTop: 3 }}>Events synced from Team 1's Event Management System</p>
        </div>
        <button className="btn-primary" onClick={() => setShowAdd(true)}>+ Add Event</button>
      </div>

      <div className="card" style={{ padding: "0 0 4px" }}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th><th>Event Name</th><th>Category</th><th>Location</th><th>Date</th><th>Seats</th><th>Registered</th><th>Attendance</th>
              </tr>
            </thead>
            <tbody>
              {events.map((e, i) => (
                <tr key={e.id}>
                  <td style={{ color: "#475569" }}>{i + 1}</td>
                  <td style={{ fontWeight: 600, color: "#1e293b" }}>{e.name}</td>
                  <td><span className="badge" style={{ background: "#eff6ff", color: "#2563eb" }}>{e.category}</span></td>
                  <td>{e.location}</td>
                  <td>{e.date}</td>
                  <td>{e.seats}</td>
                  <td style={{ color: "#2563eb", fontWeight: 700 }}>{registrations.filter(r => r.eventId === e.id).length}</td>
                  <td>
                    <button
                      className="btn-outline btn-sm"
                      onClick={() => { showToast("Redirecting to Team 1 Smart Attendance System…"); setTimeout(() => alert("🔗 Redirecting to Team 1's Smart Attendance System\n\nURL: https://team1-attendance.fundachild.org/attendance/" + e.id), 400); }}
                    >
                      📸 Smart Attendance
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showAdd && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowAdd(false)}>
          <div className="modal">
            <h2 style={{ fontFamily: "Sora", fontSize: 18, fontWeight: 700, color: "#1e293b", marginBottom: 20 }}>Add New Event</h2>
            <div className="form-group"><label>Event Name</label><input className="input" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} /></div>
            <div className="form-group"><label>Category</label>
              <select className="input" value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group"><label>Location</label><input className="input" value={form.location} onChange={e => setForm(p => ({ ...p, location: e.target.value }))} /></div>
            <div className="form-group"><label>Date</label><input className="input" type="date" value={form.date} onChange={e => setForm(p => ({ ...p, date: e.target.value }))} /></div>
            <div className="form-group"><label>Seats</label><input className="input" type="number" value={form.seats} onChange={e => setForm(p => ({ ...p, seats: e.target.value }))} /></div>
            <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
              <button className="btn-primary" style={{ flex: 1 }} onClick={addEvent}>Add Event</button>
              <button className="btn-outline" style={{ flex: 1 }} onClick={() => setShowAdd(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Registrations Page ────────────────────────────────────────────────────────
function RegistrationsPage({ events, registrations, setRegistrations, showToast }) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", college: "", eventId: events[0]?.id || "" });
  const [search, setSearch] = useState("");

  const register = () => {
    if (!form.name || !form.email || !form.college || !form.eventId) return;
    setRegistrations(prev => [...prev, { ...form, id: uid(), date: today() }]);
    setShowForm(false);
    setForm({ name: "", email: "", college: "", eventId: events[0]?.id || "" });
    showToast("Registration successful!");
  };

  const filtered = registrations.filter(r =>
    r.name.toLowerCase().includes(search.toLowerCase()) ||
    r.college.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page-enter">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <h1 style={{ fontFamily: "Sora", fontSize: 22, fontWeight: 700, color: "#1e293b" }}>Registrations</h1>
          <p style={{ color: "#64748b", fontSize: 13, marginTop: 3 }}>{registrations.length} total registrations</p>
        </div>
        <button className="btn-primary" onClick={() => setShowForm(true)}>+ Register Participant</button>
      </div>

      <div style={{ marginBottom: 16 }}>
        <input className="input" style={{ maxWidth: 320 }} placeholder="Search by name or college…" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead><tr><th>#</th><th>Name</th><th>Email</th><th>College</th><th>Event</th><th>Date</th></tr></thead>
            <tbody>
              {filtered.map((r, i) => {
                const ev = events.find(e => e.id === r.eventId);
                return (
                  <tr key={r.id}>
                    <td style={{ color: "#475569" }}>{i + 1}</td>
                    <td style={{ fontWeight: 600, color: "#1e293b" }}>{r.name}</td>
                    <td style={{ color: "#64748b" }}>{r.email}</td>
                    <td>{r.college}</td>
                    <td><span className="chip">{ev?.name?.split(" ").slice(0, 3).join(" ") || r.eventId}</span></td>
                    <td style={{ color: "#64748b" }}>{r.date}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowForm(false)}>
          <div className="modal">
            <h2 style={{ fontFamily: "Sora", fontSize: 18, fontWeight: 700, color: "#1e293b", marginBottom: 20 }}>Register Participant</h2>
            <div className="form-group"><label>Full Name</label><input className="input" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} /></div>
            <div className="form-group"><label>Email</label><input className="input" type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} /></div>
            <div className="form-group"><label>College / Institution</label><input className="input" value={form.college} onChange={e => setForm(p => ({ ...p, college: e.target.value }))} /></div>
            <div className="form-group"><label>Event</label>
              <select className="input" value={form.eventId} onChange={e => setForm(p => ({ ...p, eventId: e.target.value }))}>
                {events.map(ev => <option key={ev.id} value={ev.id}>{ev.name}</option>)}
              </select>
            </div>
            <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
              <button className="btn-primary" style={{ flex: 1 }} onClick={register}>Register</button>
              <button className="btn-outline" style={{ flex: 1 }} onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Feedback Page ─────────────────────────────────────────────────────────────
function FeedbackPage({ events, feedback, setFeedback, showToast }) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ eventId: events[0]?.id || "", rating: 0, category: "Education", suggestion: "" });

  const submit = () => {
    if (!form.rating) return;
    setFeedback(prev => [...prev, { ...form, id: uid(), date: today() }]);
    setShowForm(false);
    setForm({ eventId: events[0]?.id || "", rating: 0, category: "Education", suggestion: "" });
    showToast("Feedback submitted!");
  };

  const catData = CATEGORIES.map(c => ({ name: c, count: feedback.filter(f => f.category === c).length })).filter(x => x.count > 0);
  const ratingDist = [1, 2, 3, 4, 5].map(r => ({ label: r + "★", count: feedback.filter(f => f.rating === r).length }));
  const maxCount = Math.max(...ratingDist.map(r => r.count), 1);

  return (
    <div className="page-enter">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <h1 style={{ fontFamily: "Sora", fontSize: 22, fontWeight: 700, color: "#1e293b" }}>Feedback System</h1>
          <p style={{ color: "#64748b", fontSize: 13, marginTop: 3 }}>{feedback.length} responses collected</p>
        </div>
        <button className="btn-primary" onClick={() => setShowForm(true)}>+ Submit Feedback</button>
      </div>

      {/* Analytics */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 }}>
        <div className="card" style={{ padding: 20 }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: "#1e293b", marginBottom: 16 }}>Rating Distribution</div>
          {ratingDist.map(r => (
            <div key={r.label} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
              <span style={{ width: 28, fontSize: 13, color: "#94a3b8", textAlign: "right" }}>{r.label}</span>
              <div className="progress-bar" style={{ flex: 1 }}>
                <div className="progress-fill" style={{ width: `${(r.count / maxCount) * 100}%` }} />
              </div>
              <span style={{ width: 20, fontSize: 13, color: "#64748b" }}>{r.count}</span>
            </div>
          ))}
        </div>
        <div className="card" style={{ padding: 20 }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: "#1e293b", marginBottom: 16 }}>Interest by Category</div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={catData} layout="vertical">
              <XAxis type="number" tick={{ fill: "#64748b", fontSize: 11 }} />
              <YAxis type="category" dataKey="name" tick={{ fill: "#64748b", fontSize: 12 }} width={110} />
              <Tooltip contentStyle={{ background: "#ffffff", border: "1px solid #bfdbfe", borderRadius: 8, color: "#1e293b" }} />
              <Bar dataKey="count" fill="#3b82f6" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Feedback Table */}
      <div className="card">
        <div className="table-wrap">
          <table>
            <thead><tr><th>#</th><th>Event</th><th>Rating</th><th>Category</th><th>Suggestion</th><th>Date</th></tr></thead>
            <tbody>
              {feedback.map((f, i) => {
                const ev = events.find(e => e.id === f.eventId);
                return (
                  <tr key={f.id}>
                    <td style={{ color: "#475569" }}>{i + 1}</td>
                    <td style={{ fontWeight: 600, color: "#1e293b" }}>{ev?.name?.split(" ").slice(0, 3).join(" ") || f.eventId}</td>
                    <td>{"⭐".repeat(f.rating)}</td>
                    <td><span className="badge" style={{ background: "#eff6ff", color: "#2563eb" }}>{f.category}</span></td>
                    <td style={{ color: "#64748b", maxWidth: 220, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{f.suggestion}</td>
                    <td style={{ color: "#64748b" }}>{f.date}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowForm(false)}>
          <div className="modal">
            <h2 style={{ fontFamily: "Sora", fontSize: 18, fontWeight: 700, color: "#1e293b", marginBottom: 20 }}>Submit Feedback</h2>
            <div className="form-group"><label>Event</label>
              <select className="input" value={form.eventId} onChange={e => setForm(p => ({ ...p, eventId: e.target.value }))}>
                {events.map(ev => <option key={ev.id} value={ev.id}>{ev.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Rating</label>
              <div style={{ display: "flex", gap: 4, marginTop: 4 }}>
                {[1, 2, 3, 4, 5].map(n => (
                  <button key={n} className="star-btn" onClick={() => setForm(p => ({ ...p, rating: n }))}>
                    {n <= form.rating ? "⭐" : "☆"}
                  </button>
                ))}
              </div>
            </div>
            <div className="form-group"><label>Event Interest Category</label>
              <select className="input" value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group"><label>Suggestions</label>
              <textarea className="input" rows={3} value={form.suggestion} onChange={e => setForm(p => ({ ...p, suggestion: e.target.value }))} style={{ resize: "vertical" }} />
            </div>
            <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
              <button className="btn-primary" style={{ flex: 1 }} onClick={submit}>Submit</button>
              <button className="btn-outline" style={{ flex: 1 }} onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Reports Page ──────────────────────────────────────────────────────────────
function ReportsPage({ events, registrations, feedback, showToast }) {
  const buildReport = () => events.map(e => ({
    event: e.name,
    category: e.category,
    location: e.location,
    date: e.date,
    seats: e.seats,
    registrations: registrations.filter(r => r.eventId === e.id).length,
    feedbackCount: feedback.filter(f => f.eventId === e.id).length,
    avgRating: (() => {
      const fb = feedback.filter(f => f.eventId === e.id);
      return fb.length ? (fb.reduce((s, f) => s + f.rating, 0) / fb.length).toFixed(1) : "N/A";
    })(),
  }));

  const downloadCSV = (data, filename) => {
    const keys = Object.keys(data[0]);
    const csv = [keys.join(","), ...data.map(row => keys.map(k => `"${row[k]}"`).join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
    showToast(`Downloaded ${filename}`);
  };

  const report = buildReport();

  return (
    <div className="page-enter">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <h1 style={{ fontFamily: "Sora", fontSize: 22, fontWeight: 700, color: "#1e293b" }}>Report Generation</h1>
          <p style={{ color: "#64748b", fontSize: 13, marginTop: 3 }}>Download event, registration and feedback reports</p>
        </div>
      </div>

      {/* Quick Download Buttons */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14, marginBottom: 24 }}>
        {[
          { label: "📊 Event Report", sub: "All events with stats", action: () => downloadCSV(report, "event_report.csv") },
          { label: "📝 Registrations", sub: "All participant data", action: () => downloadCSV(registrations.map(r => ({ ...r, event: events.find(e => e.id === r.eventId)?.name || r.eventId })), "registrations.csv") },
          { label: "💬 Feedback Data", sub: "All feedback responses", action: () => downloadCSV(feedback.map(f => ({ ...f, event: events.find(e => e.id === f.eventId)?.name || f.eventId })), "feedback.csv") },
        ].map(btn => (
          <div key={btn.label} className="card" style={{ padding: 20, cursor: "pointer", transition: "all .2s", border: "1px solid rgba(16,185,129,0.12)" }}
            onClick={btn.action}
            onMouseEnter={e => e.currentTarget.style.borderColor = "#2563eb"}
            onMouseLeave={e => e.currentTarget.style.borderColor = "#e2e8f0"}
          >
            <div style={{ fontSize: 18, fontWeight: 700, color: "#1e293b", marginBottom: 4 }}>{btn.label}</div>
            <div style={{ fontSize: 13, color: "#64748b", marginBottom: 14 }}>{btn.sub}</div>
            <button className="btn-primary btn-sm">⬇ Download CSV</button>
          </div>
        ))}
      </div>

      {/* Report Preview */}
      <div className="card" style={{ padding: 20 }}>
        <div style={{ fontSize: 15, fontWeight: 700, color: "#1e293b", marginBottom: 16 }}>Event Report Preview</div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Event</th><th>Category</th><th>Date</th><th>Seats</th><th>Registered</th><th>Feedback</th><th>Avg Rating</th></tr>
            </thead>
            <tbody>
              {report.map((r, i) => (
                <tr key={i}>
                  <td style={{ fontWeight: 600, color: "#1e293b" }}>{r.event}</td>
                  <td><span className="badge" style={{ background: "#eff6ff", color: "#2563eb" }}>{r.category}</span></td>
                  <td>{r.date}</td>
                  <td>{r.seats}</td>
                  <td style={{ color: "#2563eb", fontWeight: 700 }}>{r.registrations}</td>
                  <td>{r.feedbackCount}</td>
                  <td style={{ color: "#f59e0b", fontWeight: 700 }}>{r.avgRating} ⭐</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ── AI Page ───────────────────────────────────────────────────────────────────
function AIPage({ events, registrations, feedback }) {
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState("impact");

  const PROMPTS = {
    impact: `You are an NGO data analyst for "Fund a Child India". Analyze the following data and write a concise Event Impact Summary with 3-5 bullet points highlighting reach, engagement, and outcomes.\n\nEvents: ${JSON.stringify(events.map(e => ({ name: e.name, category: e.category, location: e.location })))}\nRegistrations: ${registrations.length} total across ${events.length} events\nFeedback avg rating: ${feedback.length ? (feedback.reduce((s, f) => s + f.rating, 0) / feedback.length).toFixed(1) : "N/A"}\nTop interest categories: ${JSON.stringify(CATEGORIES.map(c => ({ cat: c, count: feedback.filter(f => f.category === c).length })).sort((a, b) => b.count - a.count).slice(0, 3))}\n\nWrite in a professional NGO reporting style.`,

    suggestions: `You are a program strategist for "Fund a Child India" NGO. Based on this data, generate 4-5 actionable suggestions for future NGO programs.\n\nCurrent events: ${events.map(e => e.name).join(", ")}\nStudent feedback themes: ${[...new Set(feedback.map(f => f.category))].join(", ")}\nHigh interest: ${CATEGORIES.find(c => feedback.filter(f => f.category === c).length === Math.max(...CATEGORIES.map(c => feedback.filter(f => f.category === c).length)))}\n\nFocus on child welfare, education, and healthcare.`,

    categories: `You are a data-driven NGO analyst. Based on student registration and feedback data, recommend the top event categories for the next quarter.\n\nRegistration by event type: ${JSON.stringify(events.map(e => ({ type: e.category, regs: registrations.filter(r => r.eventId === e.id).length })))}\nFeedback interest: ${JSON.stringify(CATEGORIES.map(c => ({ cat: c, interest: feedback.filter(f => f.category === c).length })))}\n\nProvide a ranked list with reasoning.`,
  };

  const run = async () => {
    setLoading(true);
    setOutput("");
    try {
      const apiRes = await fetch("http://localhost:3001/api/ai/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "gemini-2.0-flash",
          max_tokens: 1000,
          messages: [{ role: "user", content: PROMPTS[mode] }],
        }),
      });
      const data = await apiRes.json();
      const text = data.content?.map(b => b.text || "").join("") || "No response received.";
      setOutput(text);
    } catch (e) {
      setOutput("Error calling AI: " + e.message);
    }
    setLoading(false);
  };

  return (
    <div className="page-enter">
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: "Sora", fontSize: 22, fontWeight: 700, color: "#1e293b" }}>AI Outcome Suggestions</h1>
        <p style={{ color: "#64748b", fontSize: 13, marginTop: 3 }}>Powered by Claude — analyzes your event, registration & feedback data</p>
      </div>

      <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
        {[
          { id: "impact", label: "📈 Impact Summary" },
          { id: "suggestions", label: "💡 Program Suggestions" },
          { id: "categories", label: "🏷️ Recommended Categories" },
        ].map(b => (
          <button key={b.id} className={mode === b.id ? "btn-primary" : "btn-outline"} onClick={() => { setMode(b.id); setOutput(""); }}>
            {b.label}
          </button>
        ))}
      </div>

      {/* Data Summary */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14, marginBottom: 20 }}>
        {[
          { label: "Events", value: events.length, icon: "📅" },
          { label: "Registrations", value: registrations.length, icon: "📝" },
          { label: "Feedback Entries", value: feedback.length, icon: "💬" },
        ].map(s => (
          <div key={s.label} className="card" style={{ padding: 16, display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontSize: 24 }}>{s.icon}</span>
            <div>
              <div style={{ fontSize: 22, fontWeight: 800, color: "#2563eb", fontFamily: "Sora" }}>{s.value}</div>
              <div style={{ fontSize: 12, color: "#64748b" }}>{s.label} in analysis</div>
            </div>
          </div>
        ))}
      </div>

      <button className="btn-primary" style={{ fontSize: 15, padding: "12px 32px", marginBottom: 20 }} onClick={run} disabled={loading}>
        {loading ? "Analyzing…" : "🤖 Run AI Analysis"}
      </button>

      {loading && (
        <div className="ai-box" style={{ marginBottom: 20 }}>
          <div className="ai-loader">
            <div className="dot-pulse" />
            <div className="dot-pulse" style={{ animationDelay: ".2s" }} />
            <div className="dot-pulse" style={{ animationDelay: ".4s" }} />
            <span style={{ marginLeft: 4 }}>Claude is analyzing your data…</span>
          </div>
        </div>
      )}

      {output && !loading && (
        <div>
          <div style={{ fontSize: 13, color: "#64748b", marginBottom: 8, fontWeight: 600 }}>AI ANALYSIS OUTPUT</div>
          <div className="ai-box">{output}</div>
        </div>
      )}
    </div>
  );
}

// ── Schema Page ───────────────────────────────────────────────────────────────
function SchemaPage() {
  const schema = `-- ============================================================
-- Fund a Child India — PostgreSQL Database Schema
-- Backend: Node.js + Supabase
-- ============================================================

-- 1. NGO Staff (Authentication)
CREATE TABLE ngo_staff (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email       TEXT UNIQUE NOT NULL,
  password    TEXT NOT NULL,          -- bcrypt hashed
  full_name   TEXT NOT NULL,
  role        TEXT DEFAULT 'staff',  -- 'admin' | 'staff'
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Events (fetched / synced from Team 1)
CREATE TABLE events (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL,
  category    TEXT NOT NULL,
  location    TEXT NOT NULL,
  date        DATE NOT NULL,
  seats       INTEGER DEFAULT 100,
  team1_id    TEXT,                   -- original ID from Team 1 system
  created_at  TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_events_date ON events(date);
CREATE INDEX idx_events_category ON events(category);

-- 3. Registrations (core feature of this team)
CREATE TABLE registrations (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL,
  email       TEXT NOT NULL,
  college     TEXT NOT NULL,
  event_id    UUID REFERENCES events(id) ON DELETE CASCADE,
  reg_date    DATE DEFAULT CURRENT_DATE,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(email, event_id)            -- prevent duplicate registrations
);
CREATE INDEX idx_reg_event ON registrations(event_id);
CREATE INDEX idx_reg_email ON registrations(email);

-- 4. Feedback
CREATE TABLE feedback (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id    UUID REFERENCES events(id) ON DELETE CASCADE,
  rating      SMALLINT CHECK (rating BETWEEN 1 AND 5),
  category    TEXT NOT NULL,
  suggestion  TEXT,
  submitted_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_feedback_event ON feedback(event_id);
CREATE INDEX idx_feedback_category ON feedback(category);

-- ============================================================
-- Backend REST API Endpoints (Node.js / Express)
-- ============================================================

-- AUTH
-- POST   /api/auth/login        { email, password } → JWT token

-- EVENTS
-- GET    /api/events             List all events (synced from Team 1)
-- POST   /api/events             Add new event (admin only)
-- GET    /api/events/:id         Single event + registration count

-- REGISTRATIONS
-- GET    /api/registrations      List all (with event info)
-- POST   /api/registrations      Register participant
-- GET    /api/registrations/event/:eventId   Per-event list

-- FEEDBACK
-- GET    /api/feedback           All feedback
-- POST   /api/feedback           Submit feedback
-- GET    /api/feedback/analytics Category counts + avg ratings

-- REPORTS
-- GET    /api/reports/events.csv     Download event CSV
-- GET    /api/reports/registrations.csv
-- GET    /api/reports/feedback.csv

-- DASHBOARD
-- GET    /api/dashboard          Aggregated stats for dashboard

-- AI
-- POST   /api/ai/analyze        { mode: 'impact'|'suggestions'|'categories' }
--                                Calls LLM with aggregated data

-- ============================================================
-- Supabase Row Level Security Policies
-- ============================================================

ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedback ENABLE ROW LEVEL SECURITY;

-- Only authenticated NGO staff can read/write
CREATE POLICY staff_all ON events TO authenticated USING (true);
CREATE POLICY staff_all ON registrations TO authenticated USING (true);
CREATE POLICY staff_all ON feedback TO authenticated USING (true);`;

  const copy = () => { navigator.clipboard.writeText(schema); };

  return (
    <div className="page-enter">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <h1 style={{ fontFamily: "Sora", fontSize: 22, fontWeight: 700, color: "#1e293b" }}>Database Schema & API Docs</h1>
          <p style={{ color: "#64748b", fontSize: 13, marginTop: 3 }}>PostgreSQL schema + Node.js API reference</p>
        </div>
        <button className="btn-outline" onClick={copy}>📋 Copy SQL</button>
      </div>
      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        <div style={{ background: "#1e293b", padding: "10px 20px", borderBottom: "1px solid #334155", display: "flex", gap: 8 }}>
          <span style={{ width: 12, height: 12, borderRadius: "50%", background: "#ef4444", display: "inline-block" }} />
          <span style={{ width: 12, height: 12, borderRadius: "50%", background: "#f59e0b", display: "inline-block" }} />
          <span style={{ width: 12, height: 12, borderRadius: "50%", background: "#22c55e", display: "inline-block" }} />
          <span style={{ marginLeft: 8, fontSize: 12, color: "#94a3b8" }}>schema.sql</span>
        </div>
        <pre style={{ padding: 24, fontSize: 12.5, lineHeight: 1.75, color: "#334155", background: "#f8faff", overflowX: "auto", fontFamily: "'Courier New', monospace" }}>
          {schema}
        </pre>
      </div>
    </div>
  );
}