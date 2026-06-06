import { useState, useEffect, useRef, useCallback } from "react";

const DEPARTMENTS = ["All", "Cardiology", "Emergency", "Orthopaedics", "Neurology", "Paediatrics", "Radiology", "General Medicine"];

const STATUS_CONFIG = {
  Active:        { color: "#166534", bg: "#dcfce7", border: "#86efac", dot: "#22c55e", label: "Active"        },
  "In Surgery":  { color: "#92400e", bg: "#fef3c7", border: "#fcd34d", dot: "#f59e0b", label: "In Surgery"   },
  "On Leave":    { color: "#991b1b", bg: "#fee2e2", border: "#fca5a5", dot: "#ef4444", label: "On Leave"      },
  "In Consultation": { color: "#1e40af", bg: "#dbeafe", border: "#93c5fd", dot: "#3b82f6", label: "In Consultation" },
  "On Break":    { color: "#6b21a8", bg: "#f3e8ff", border: "#c4b5fd", dot: "#a855f7", label: "On Break"     },
};

const TRANSITIONS = {
  Active:        ["In Surgery", "In Consultation", "On Break", "On Leave"],
  "In Surgery":  ["Active", "On Leave"],
  "In Consultation": ["Active", "On Break", "On Leave"],
  "On Break":    ["Active", "In Consultation", "On Leave"],
  "On Leave":    ["Active"],
};

const INITIAL_PHYSICIANS = [
  { id: 1,  name: "Dr. Arjun Mehta",      dept: "Cardiology",       specialty: "Interventional Cardiology", status: "Active",           shift: "08:00 – 16:00", room: "CCU-3" },
  { id: 2,  name: "Dr. Priya Sharma",     dept: "Emergency",        specialty: "Emergency Medicine",        status: "In Surgery",       shift: "08:00 – 20:00", room: "OT-1"  },
  { id: 3,  name: "Dr. Kavya Nair",       dept: "Neurology",        specialty: "Stroke & Neurorehab",       status: "Active",           shift: "09:00 – 17:00", room: "N-12"  },
  { id: 4,  name: "Dr. Rohan Gupta",      dept: "Orthopaedics",     specialty: "Joint Replacement",         status: "On Leave",         shift: "Off Today",     room: "—"     },
  { id: 5,  name: "Dr. Sneha Iyer",       dept: "Paediatrics",      specialty: "Neonatology",               status: "In Consultation",  shift: "08:00 – 16:00", room: "PICU-2"},
  { id: 6,  name: "Dr. Vikram Rao",       dept: "Radiology",        specialty: "Interventional Radiology",  status: "Active",           shift: "10:00 – 18:00", room: "RAD-1" },
  { id: 7,  name: "Dr. Ananya Singh",     dept: "General Medicine", specialty: "Internal Medicine",         status: "On Break",         shift: "08:00 – 16:00", room: "GM-5"  },
  { id: 8,  name: "Dr. Rajesh Kumar",     dept: "Cardiology",       specialty: "Electrophysiology",         status: "Active",           shift: "07:00 – 15:00", room: "CCU-1" },
  { id: 9,  name: "Dr. Meera Pillai",     dept: "Emergency",        specialty: "Trauma Surgery",            status: "In Surgery",       shift: "20:00 – 08:00", room: "OT-2"  },
  { id: 10, name: "Dr. Aditya Bose",      dept: "Neurology",        specialty: "Epilepsy & Neurocritical",  status: "Active",           shift: "09:00 – 17:00", room: "N-08"  },
  { id: 11, name: "Dr. Pallavi Desai",    dept: "Orthopaedics",     specialty: "Spine Surgery",             status: "In Consultation",  shift: "08:00 – 16:00", room: "OC-3"  },
  { id: 12, name: "Dr. Siddharth Joshi",  dept: "Paediatrics",      specialty: "Paediatric Oncology",       status: "Active",           shift: "09:00 – 17:00", room: "PCW-4" },
  { id: 13, name: "Dr. Lakshmi Menon",    dept: "Radiology",        specialty: "MRI & CT Diagnostics",      status: "On Break",         shift: "10:00 – 18:00", room: "RAD-2" },
  { id: 14, name: "Dr. Nikhil Tiwari",    dept: "General Medicine", specialty: "Diabetology & Endocrine",   status: "Active",           shift: "08:00 – 16:00", room: "GM-2"  },
  { id: 15, name: "Dr. Divya Krishnan",   dept: "Cardiology",       specialty: "Heart Failure & Devices",   status: "On Leave",         shift: "Off Today",     room: "—"     },
  { id: 16, name: "Dr. Suresh Pandey",    dept: "Emergency",        specialty: "Critical Care",             status: "Active",           shift: "08:00 – 20:00", room: "ICU-6" },
];

function getInitials(name) {
  return name.replace("Dr. ", "").split(" ").map(w => w[0]).slice(0, 2).join("");
}

function getAvatarColor(id) {
  const palettes = [
    { bg: "#dbeafe", color: "#1e40af" },
    { bg: "#dcfce7", color: "#166534" },
    { bg: "#f3e8ff", color: "#6b21a8" },
    { bg: "#fef3c7", color: "#92400e" },
    { bg: "#ffe4e6", color: "#9f1239" },
    { bg: "#ccfbf1", color: "#134e4a" },
    { bg: "#fef9c3", color: "#713f12" },
    { bg: "#e0e7ff", color: "#3730a3" },
  ];
  return palettes[id % palettes.length];
}

function Clock() {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <span style={{ fontVariantNumeric: "tabular-nums" }}>
      {time.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
    </span>
  );
}

function StatusBadge({ status, size = "sm" }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG["Active"];
  const pad = size === "lg" ? "6px 14px" : "3px 10px";
  const fs = size === "lg" ? "13px" : "11px";
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 5,
      background: cfg.bg, border: `1px solid ${cfg.border}`,
      borderRadius: 20, padding: pad, fontSize: fs, fontWeight: 600,
      color: cfg.color, whiteSpace: "nowrap", letterSpacing: "0.01em"
    }}>
      <span style={{ width: size === "lg" ? 8 : 6, height: size === "lg" ? 8 : 6, borderRadius: "50%", background: cfg.dot, flexShrink: 0 }} />
      {cfg.label}
    </span>
  );
}

function PhysicianCard({ physician, onStatusChange, isReception }) {
  const [open, setOpen] = useState(false);
  const av = getAvatarColor(physician.id);
  const cfg = STATUS_CONFIG[physician.status];

  return (
    <div style={{
      background: "#fff", border: `1px solid ${open ? cfg.border : "#e5e7eb"}`,
      borderRadius: 14, padding: "18px 20px", display: "flex", flexDirection: "column",
      gap: 12, cursor: "default", transition: "border-color 0.2s, box-shadow 0.2s",
      boxShadow: open ? `0 0 0 3px ${cfg.bg}` : "none",
      borderLeft: `4px solid ${cfg.dot}`,
    }}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
        <div style={{
          width: 44, height: 44, borderRadius: "50%", background: av.bg,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 14, fontWeight: 700, color: av.color, flexShrink: 0, letterSpacing: "0.05em"
        }}>
          {getInitials(physician.name)}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: "#111827", marginBottom: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {physician.name}
          </div>
          <div style={{ fontSize: 12, color: "#6b7280", marginBottom: 6 }}>{physician.specialty}</div>
          <StatusBadge status={physician.status} />
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px 12px", fontSize: 12 }}>
        <div>
          <div style={{ color: "#9ca3af", marginBottom: 2 }}>Department</div>
          <div style={{ color: "#374151", fontWeight: 500 }}>{physician.dept}</div>
        </div>
        <div>
          <div style={{ color: "#9ca3af", marginBottom: 2 }}>Room / Location</div>
          <div style={{ color: "#374151", fontWeight: 500 }}>{physician.room}</div>
        </div>
        <div>
          <div style={{ color: "#9ca3af", marginBottom: 2 }}>Shift</div>
          <div style={{ color: "#374151", fontWeight: 500, fontVariantNumeric: "tabular-nums" }}>{physician.shift}</div>
        </div>
      </div>

      {isReception && (
        <div style={{ borderTop: "1px solid #f3f4f6", paddingTop: 10 }}>
          {!open ? (
            <button onClick={() => setOpen(true)} style={{
              fontSize: 12, color: "#6b7280", background: "#f9fafb", border: "1px solid #e5e7eb",
              borderRadius: 8, padding: "5px 12px", cursor: "pointer", width: "100%",
              fontWeight: 500, transition: "background 0.15s"
            }}>
              Override status
            </button>
          ) : (
            <div>
              <div style={{ fontSize: 11, color: "#9ca3af", marginBottom: 6, fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em" }}>Change to</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {TRANSITIONS[physician.status]?.map(s => {
                  const sc = STATUS_CONFIG[s];
                  return (
                    <button key={s} onClick={() => { onStatusChange(physician.id, s); setOpen(false); }} style={{
                      fontSize: 11, fontWeight: 600, background: sc.bg, color: sc.color,
                      border: `1px solid ${sc.border}`, borderRadius: 20, padding: "4px 10px",
                      cursor: "pointer", transition: "opacity 0.15s"
                    }}>
                      {sc.label}
                    </button>
                  );
                })}
                <button onClick={() => setOpen(false)} style={{
                  fontSize: 11, color: "#9ca3af", background: "none", border: "1px solid #e5e7eb",
                  borderRadius: 20, padding: "4px 10px", cursor: "pointer"
                }}>
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function StatChip({ label, value, color }) {
  return (
    <div style={{ textAlign: "center", padding: "10px 16px", background: "#fff", borderRadius: 10, border: "1px solid #e5e7eb", minWidth: 80 }}>
      <div style={{ fontSize: 22, fontWeight: 700, color, lineHeight: 1.2 }}>{value}</div>
      <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 3, fontWeight: 500 }}>{label}</div>
    </div>
  );
}

function ActivityLog({ events }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {events.length === 0 && (
        <div style={{ fontSize: 13, color: "#9ca3af", padding: "12px 0", textAlign: "center" }}>No overrides yet</div>
      )}
      {events.map((ev, i) => {
        const cfg = STATUS_CONFIG[ev.to];
        return (
          <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 10, padding: "8px 12px", background: cfg.bg, borderRadius: 8, border: `1px solid ${cfg.border}` }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: cfg.dot, flexShrink: 0, marginTop: 5 }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: "#111827" }}>{ev.name}</div>
              <div style={{ fontSize: 11, color: "#6b7280" }}>{ev.from} → <strong style={{ color: cfg.color }}>{ev.to}</strong></div>
            </div>
            <div style={{ fontSize: 10, color: "#9ca3af", flexShrink: 0, fontVariantNumeric: "tabular-nums" }}>{ev.time}</div>
          </div>
        );
      })}
    </div>
  );
}

export default function App() {
  const [physicians, setPhysicians] = useState(INITIAL_PHYSICIANS);
  const [dept, setDept] = useState("All");
  const [search, setSearch] = useState("");
  const [view, setView] = useState("reception");
  const [log, setLog] = useState([]);
  const tickRef = useRef(null);

  const filteredPhysicians = physicians.filter(p => {
    const matchDept = dept === "All" || p.dept === dept;
    const q = search.toLowerCase();
    const matchSearch = !q || p.name.toLowerCase().includes(q) || p.dept.toLowerCase().includes(q) || p.specialty.toLowerCase().includes(q) || p.status.toLowerCase().includes(q);
    return matchDept && matchSearch;
  });

  const counts = {
    active: physicians.filter(p => p.status === "Active").length,
    surgery: physicians.filter(p => p.status === "In Surgery").length,
    consult: physicians.filter(p => p.status === "In Consultation").length,
    leave: physicians.filter(p => p.status === "On Leave").length,
    break: physicians.filter(p => p.status === "On Break").length,
  };

  const physiciansRef = useRef(physicians);
  useEffect(() => {
    physiciansRef.current = physicians;
  }, [physicians]);

  const handleStatusChange = useCallback((id, newStatus) => {
    const target = physiciansRef.current.find(p => p.id === id);
    if (!target) return;

    setPhysicians(prev => prev.map(p => p.id === id ? { ...p, status: newStatus } : p));
    setLog(l => [{
      name: target.name,
      from: target.status,
      to: newStatus,
      time: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })
    }, ...l.slice(0, 9)]);
  }, []);

  useEffect(() => {
    tickRef.current = setInterval(() => {
      const currentPhysicians = physiciansRef.current;
      if (!currentPhysicians || currentPhysicians.length === 0) return;

      const idx = Math.floor(Math.random() * currentPhysicians.length);
      const p = currentPhysicians[idx];
      const available = TRANSITIONS[p.status];
      if (available && available.length > 0 && Math.random() < 0.35) {
        const newStatus = available[Math.floor(Math.random() * available.length)];
        setPhysicians(prev => prev.map((ph, i) => i === idx ? { ...ph, status: newStatus } : ph));
        setLog(l => [{
          name: p.name,
          from: p.status,
          to: newStatus,
          time: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })
        }, ...l.slice(0, 9)]);
      }
    }, 4500);
    return () => clearInterval(tickRef.current);
  }, []);

  const isReception = view === "reception";

  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc", fontFamily: "'DM Sans', 'Segoe UI', system-ui, sans-serif" }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />

      {/* Header */}
      <div style={{ background: "#0f172a", color: "#fff", padding: "0 28px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 60, maxWidth: 1400, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ background: "#1e40af", borderRadius: 8, width: 32, height: 32, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="#93c5fd" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, letterSpacing: "-0.01em" }}>Project Raya — Module 4</div>
              <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 1 }}>Physician Availability Matrix · Oxway Private Limited</div>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <div style={{ display: "flex", gap: 2, background: "#1e293b", borderRadius: 8, padding: 3 }}>
              {[["reception", "Reception"], ["kiosk", "Patient Kiosk"]].map(([v, l]) => (
                <button key={v} onClick={() => setView(v)} style={{
                  padding: "5px 14px", borderRadius: 6, border: "none", cursor: "pointer", fontSize: 12, fontWeight: 600,
                  background: view === v ? "#fff" : "transparent",
                  color: view === v ? "#0f172a" : "#94a3b8",
                  transition: "all 0.15s"
                }}>{l}</button>
              ))}
            </div>
            <div style={{ fontSize: 13, color: "#94a3b8", fontVariantNumeric: "tabular-nums", display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#22c55e", display: "inline-block" }} />
              Live · <Clock />
            </div>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 1400, margin: "0 auto", padding: "24px 28px", display: "flex", gap: 24 }}>

        {/* Main content */}
        <div style={{ flex: 1, minWidth: 0 }}>

          {/* Stats row */}
          <div style={{ display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap" }}>
            <StatChip label="Active" value={counts.active} color="#22c55e" />
            <StatChip label="In Surgery" value={counts.surgery} color="#f59e0b" />
            <StatChip label="Consulting" value={counts.consult} color="#3b82f6" />
            <StatChip label="On Break" value={counts.break} color="#a855f7" />
            <StatChip label="On Leave" value={counts.leave} color="#ef4444" />
            <div style={{ flex: 1 }} />
            <div style={{ padding: "10px 16px", background: "#fff", borderRadius: 10, border: "1px solid #e5e7eb", display: "flex", alignItems: "center" }}>
              <span style={{ fontSize: 11, color: "#9ca3af", fontWeight: 500 }}>Total staff</span>
              <span style={{ fontSize: 22, fontWeight: 700, color: "#111827", marginLeft: 10 }}>{physicians.length}</span>
            </div>
          </div>

          {/* Filters */}
          {isReception && (
            <div style={{ display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap", alignItems: "center" }}>
              <div style={{ position: "relative", flex: "0 0 240px" }}>
                <svg style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", opacity: 0.4 }} width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
                </svg>
                <input
                  value={search} onChange={e => setSearch(e.target.value)}
                  placeholder="Search physician, dept, status…"
                  style={{ width: "100%", padding: "8px 10px 8px 30px", fontSize: 13, border: "1px solid #e5e7eb", borderRadius: 8, outline: "none", background: "#fff", boxSizing: "border-box" }}
                />
              </div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {DEPARTMENTS.map(d => (
                  <button key={d} onClick={() => setDept(d)} style={{
                    padding: "6px 12px", borderRadius: 20, border: `1px solid ${dept === d ? "#1e40af" : "#e5e7eb"}`,
                    background: dept === d ? "#1e40af" : "#fff", color: dept === d ? "#fff" : "#374151",
                    fontSize: 12, fontWeight: 500, cursor: "pointer", transition: "all 0.15s"
                  }}>{d}</button>
                ))}
              </div>
            </div>
          )}

          {/* Kiosk header banner */}
          {!isReception && (
            <div style={{ background: "#0f172a", color: "#fff", borderRadius: 14, padding: "20px 24px", marginBottom: 20, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>Physician Availability</div>
                <div style={{ fontSize: 14, color: "#94a3b8" }}>Updated live — please check with reception for appointments</div>
              </div>
              <div style={{ fontSize: 32, fontWeight: 700, color: "#38bdf8", fontVariantNumeric: "tabular-nums" }}><Clock /></div>
            </div>
          )}

          {/* Grid */}
          {filteredPhysicians.length === 0 ? (
            <div style={{ textLines: "center", padding: "60px 0", color: "#9ca3af", fontSize: 14 }}>
              No physicians match your search
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: isReception ? "repeat(auto-fill, minmax(280px, 1fr))" : "repeat(auto-fill, minmax(240px, 1fr))", gap: 14 }}>
              {filteredPhysicians.map(p => (
                <PhysicianCard key={p.id} physician={p} onStatusChange={handleStatusChange} isReception={isReception} />
              ))}
            </div>
          )}
        </div>

        {/* Sidebar — reception only */}
        {isReception && (
          <div style={{ width: 280, flexShrink: 0, display: "flex", flexDirection: "column", gap: 16 }}>

            {/* Legend */}
            <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: "16px 18px" }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: "#374151", marginBottom: 12, textTransform: "uppercase", letterSpacing: "0.06em" }}>Status Legend</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
                  <div key={key} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ width: 8, height: 8, borderRadius: "50%", background: cfg.dot, flexShrink: 0 }} />
                    <span style={{ fontSize: 12, color: "#374151" }}>{cfg.label}</span>
                    <span style={{ fontSize: 11, color: "#9ca3af", marginLeft: "auto" }}>{physicians.filter(p => p.status === key).length}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Activity log */}
            <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: "16px 18px", flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: "#374151", textTransform: "uppercase", letterSpacing: "0.06em" }}>Activity Log</div>
                <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: "#6b7280" }}>
                  <span style={{ width: 5, height: 5, borderRadius: "50%", background: "#22c55e", animation: "pulse 1.5s infinite" }} />
                  Live
                </div>
              </div>
              <ActivityLog events={log} />
            </div>

            {/* Info note */}
            <div style={{ background: "#eff6ff", border: "1px solid #bfdbfe", borderRadius: 10, padding: "12px 14px" }}>
              <div style={{ fontSize: 11, color: "#1e40af", fontWeight: 600, marginBottom: 4 }}>Module 4 — R&D Demo</div>
              <div style={{ fontSize: 11, color: "#3b82f6", lineHeight: 1.5 }}>
                Statuses auto-update every ~4.5s via the simulated shift poller. Use override buttons to manually change any physician's status.
              </div>
            </div>

          </div>
        )}
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
        button:hover { opacity: 0.88; }
        * { box-sizing: border-box; }
      `}</style>
    </div>
  );
}
