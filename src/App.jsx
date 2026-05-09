import { useState, useEffect, useRef, useCallback } from "react";

const SUBJECTS = [
  { id: "em", name: "Engineering Mathematics", emoji: "📐", color: "#00e5a0", weight: 13, topics: ["Linear Algebra", "Calculus", "Probability & Statistics", "Discrete Mathematics", "Graph Theory", "Set Theory & Logic"] },
  { id: "dl", name: "Digital Logic", emoji: "💡", color: "#fbbf24", weight: 3, topics: ["Boolean Algebra", "Combinational Circuits", "Sequential Circuits", "Number Systems", "K-Map Minimization"] },
  { id: "coa", name: "Computer Organization & Architecture", emoji: "🖥️", color: "#f97316", weight: 8, topics: ["Machine Instructions & Addressing", "ALU & CPU Design", "Memory Hierarchy", "Cache Memory", "Pipelining", "I/O Organization"] },
  { id: "pds", name: "Programming & Data Structures", emoji: "🔗", color: "#22d3ee", weight: 10, topics: ["C Programming", "Arrays & Strings", "Linked Lists", "Stacks & Queues", "Trees (BST, AVL, Heaps)", "Graphs", "Hashing"] },
  { id: "algo", name: "Algorithms", emoji: "⚡", color: "#a78bfa", weight: 10, topics: ["Time & Space Complexity", "Sorting Algorithms", "Graph Algorithms (BFS/DFS/Dijkstra)", "Dynamic Programming", "Greedy", "Divide & Conquer"] },
  { id: "toc", name: "Theory of Computation", emoji: "🔄", color: "#fb7185", weight: 8, topics: ["Regular Languages & FA", "Context Free Grammar", "Pushdown Automata", "Turing Machines", "Decidability", "P & NP"] },
  { id: "cd", name: "Compiler Design", emoji: "🔧", color: "#86efac", weight: 5, topics: ["Lexical Analysis", "Syntax Analysis", "Semantic Analysis", "Intermediate Code", "Code Optimization", "Code Generation"] },
  { id: "os", name: "Operating Systems", emoji: "⚙️", color: "#67e8f9", weight: 9, topics: ["Processes & Threads", "CPU Scheduling", "Synchronization", "Deadlocks", "Memory Management", "Virtual Memory", "File Systems"] },
  { id: "db", name: "Databases", emoji: "🗄️", color: "#fcd34d", weight: 9, topics: ["ER Model", "Relational Algebra", "SQL", "Normalization", "Transactions & Concurrency", "Indexing & B-Trees"] },
  { id: "cn", name: "Computer Networks", emoji: "🌐", color: "#60a5fa", weight: 9, topics: ["OSI & TCP/IP Model", "Data Link Layer", "Network Layer & Routing", "Transport Layer", "Application Layer Protocols"] },
  { id: "ga", name: "General Aptitude", emoji: "🧠", color: "#f0abfc", weight: 15, topics: ["Verbal Ability", "Numerical Ability", "Logical Reasoning", "Analytical Aptitude", "Spatial Aptitude"] },
];

const LEVELS = [
  { level: 1, name: "Fresher", minXP: 0 },
  { level: 2, name: "Code Apprentice", minXP: 200 },
  { level: 3, name: "Algorithm Padawan", minXP: 500 },
  { level: 4, name: "DS Expert", minXP: 1000 },
  { level: 5, name: "OS Wizard", minXP: 2000 },
  { level: 6, name: "Network Ninja", minXP: 3500 },
  { level: 7, name: "Compiler Sage", minXP: 5500 },
  { level: 8, name: "TOC Master", minXP: 8000 },
  { level: 9, name: "GATE Scholar", minXP: 12000 },
  { level: 10, name: "GATE Topper", minXP: 18000 },
];

const BADGES = [
  { id: "first", name: "First Step", emoji: "🚀", desc: "Complete first session", ok: (s) => s.totalSessions >= 1 },
  { id: "s3", name: "On a Roll", emoji: "🔥", desc: "3-day streak", ok: (s) => s.streak >= 3 },
  { id: "s7", name: "Week Warrior", emoji: "⚔️", desc: "7-day streak", ok: (s) => s.streak >= 7 },
  { id: "h10", name: "Dedicated", emoji: "📚", desc: "10 hours studied", ok: (s) => s.totalMinutes >= 600 },
  { id: "h50", name: "Grinder", emoji: "💪", desc: "50 hours studied", ok: (s) => s.totalMinutes >= 3000 },
  { id: "p50", name: "Consistent", emoji: "🎯", desc: "50 sessions done", ok: (s) => s.totalSessions >= 50 },
  { id: "all", name: "Well Rounded", emoji: "🌟", desc: "Study all 11 subjects", ok: (s) => Object.keys(s.subjectMinutes || {}).length >= 11 },
  { id: "s30", name: "GATE Mode", emoji: "👑", desc: "30-day streak", ok: (s) => s.streak >= 30 },
];

const FLOW_SECTIONS = [
  { cat: "Before Session", color: "#00e5a0", tips: ["Set ONE clear goal — 'I will finish BFS & DFS today'", "Close all social media, put phone face-down or in another room", "Have water and snacks ready — no interruptions allowed", "Write on paper: what you will study + expected outcome", "Set a specific timer — ambiguity kills focus"] },
  { cat: "Entering Flow", color: "#fbbf24", tips: ["Start with a 2-min warm-up — review last session's notes", "Do NOT start with the hardest topic — ease in first", "First 10-15 mins are hardest — push through, flow comes after", "Use lo-fi or brown noise if environment is noisy", "One tab, one topic, one goal — no multitasking"] },
  { cat: "Staying in Flow", color: "#22d3ee", tips: ["If stuck, write the problem in your own words — don't just stare", "Take notes by hand — pen-to-paper activates deeper processing", "Explain concept aloud to yourself — Feynman Technique", "Watch GO Classes lectures actively — pause, predict, then verify", "After every concept: solve 2-3 GATE PYQs immediately"] },
  { cat: "Breaks & Recovery", color: "#a78bfa", tips: ["After 25-min session: 5-min break — walk, stretch, look outside", "After 4 sessions: 20-30 min break — eat, nap, go outside", "NO social media during breaks — it completely resets your flow", "Drink water every break — dehydration kills concentration", "Review what you just studied during break — spaced reinforcement"] },
  { cat: "GO Classes Strategy", color: "#fb7185", tips: ["Watch at 1.25x speed, 1x for hard concepts", "Pause before Sachin sir solves — attempt yourself first!", "Maintain a doubt register — note confusing parts, revisit later", "After every lecture: solve GO Classroom practice problems", "Revise GO notes at least 3 times before GATE exam"] },
  { cat: "GATE 2027 Planning", color: "#60a5fa", tips: ["High weightage: Aptitude(15%) + Algo + PDS + OS + DB + Networks", "Solve GATE PYQs 2010-2024 — patterns repeat every year!", "Start full mock tests from Jan 2027 — every weekend", "Weak subject = 2x study time, never skip it", "65 marks total — even 1-mark topics matter a lot"] },
];

const QUOTES = [
  "GATE is not about talent, it's about consistency.",
  "Sachin sir explains it, you practice it — that's the formula.",
  "One more session closer to AIR 1.",
  "Every PYQ you solve is a question you won't miss in GATE.",
  "The grind today is the rank tomorrow.",
  "GO Classes + discipline = GATE success.",
  "Your future self will thank you for studying today.",
  "CSE is logic. You've got this.",
];

const PRESETS = [{ label: "25/5", work: 25, brk: 5 }, { label: "50/10", work: 50, brk: 10 }, { label: "90/15", work: 90, brk: 15 }];
const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
const getLevel = (xp) => { let lv = LEVELS[0]; for (const l of LEVELS) { if (xp >= l.minXP) lv = l; else break; } return lv; };
const getNextLevel = (xp) => { for (const l of LEVELS) { if (xp < l.minXP) return l; } return null; };
const defaultStats = { totalSessions: 0, totalMinutes: 0, xp: 0, streak: 0, lastStudyDate: null, subjectMinutes: {}, subjectSessions: {}, dailyMinutes: {}, earnedBadges: [] };

// ── FAA MEME SOUND ───────────────────────────────────────────────────
function playFaaSound() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const makeCurve = () => {
      const c = new Float32Array(256);
      for (let i = 0; i < 256; i++) { const x = (i * 2) / 256 - 1; c[i] = ((Math.PI + 300) * x) / (Math.PI + 300 * Math.abs(x)); }
      return c;
    };
    const tone = (freq, start, dur, vol = 0.45, type = "sawtooth") => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const dist = ctx.createWaveShaper();
      dist.curve = makeCurve();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime + start);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.55, ctx.currentTime + start + dur);
      gain.gain.setValueAtTime(0, ctx.currentTime + start);
      gain.gain.linearRampToValueAtTime(vol, ctx.currentTime + start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + dur);
      osc.connect(dist); dist.connect(gain); gain.connect(ctx.destination);
      osc.start(ctx.currentTime + start);
      osc.stop(ctx.currentTime + start + dur + 0.05);
    };
    // F - A - A  descending brassy honk
    tone(349, 0.00, 0.18); tone(220, 0.00, 0.18, 0.12, "square");
    tone(440, 0.22, 0.20); tone(220, 0.22, 0.20, 0.12, "square");
    tone(330, 0.46, 0.50); tone(165, 0.46, 0.50, 0.10, "square");
    setTimeout(() => ctx.close(), 1600);
  } catch (e) { console.log("Audio error:", e); }
}

// ── DING for break over ──────────────────────────────────────────────
function playDingSound() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const note = (freq, start, dur, vol = 0.3) => {
      const osc = ctx.createOscillator(); const gain = ctx.createGain();
      osc.type = "sine"; osc.frequency.setValueAtTime(freq, ctx.currentTime + start);
      gain.gain.setValueAtTime(vol, ctx.currentTime + start);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + dur);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(ctx.currentTime + start); osc.stop(ctx.currentTime + start + dur);
    };
    note(880, 0, 0.3); note(1100, 0.15, 0.3); note(1320, 0.3, 0.5);
    setTimeout(() => ctx.close(), 1200);
  } catch (e) {}
}

// ── CONFETTI ─────────────────────────────────────────────────────────
function Confetti() {
  const colors = ["#00e5a0", "#fbbf24", "#fb7185", "#a78bfa", "#60a5fa", "#f97316"];
  const pieces = Array.from({ length: 40 }, (_, i) => ({
    id: i, color: colors[i % colors.length],
    left: `${Math.random() * 100}%`,
    delay: `${(Math.random() * 0.7).toFixed(2)}s`,
    size: `${6 + Math.floor(Math.random() * 8)}px`,
    dur: `${(1.8 + Math.random() * 1.2).toFixed(1)}s`,
    round: Math.random() > 0.5 ? "50%" : "2px",
  }));
  return (
    <>
      <style>{`@keyframes cfFall{0%{transform:translateY(-20px) rotate(0deg);opacity:1}100%{transform:translateY(105vh) rotate(720deg);opacity:0}}`}</style>
      <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 9997, overflow: "hidden" }}>
        {pieces.map((p) => (
          <div key={p.id} style={{ position: "absolute", top: 0, left: p.left, width: p.size, height: p.size, background: p.color, borderRadius: p.round, animation: `cfFall ${p.dur} ${p.delay} ease-in forwards` }} />
        ))}
      </div>
    </>
  );
}

// ── SESSION POPUP ────────────────────────────────────────────────────
function SessionPopup({ data, onClose, onStartBreak }) {
  const [ready, setReady] = useState(false);
  useEffect(() => { requestAnimationFrame(() => setReady(true)); }, []);

  const C = { card: "#18181f", border: "#252535", text: "#e2e2f0", muted: "#5a5a80", accent: "#00e5a0", amber: "#fbbf24", red: "#fb7185" };

  return (
    <>
      {!data.isBreak && <Confetti />}
      <style>{`@keyframes popBounce{0%{transform:scale(0.4);opacity:0}60%{transform:scale(1.08)}100%{transform:scale(1);opacity:1}} @keyframes emojiJump{0%,100%{transform:translateY(0)}50%{transform:translateY(-14px)}}`}</style>
      <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.78)", zIndex: 9998, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div onClick={(e) => e.stopPropagation()} style={{
          background: C.card, border: `2px solid ${data.isBreak ? C.amber : C.accent}44`,
          borderRadius: "18px", padding: "28px 28px 22px", width: "min(92vw,370px)",
          textAlign: "center", boxShadow: `0 0 80px ${data.isBreak ? "#fbbf2418" : "#00e5a018"}`,
          animation: ready ? "popBounce 0.4s cubic-bezier(0.34,1.56,0.64,1) forwards" : "none",
          opacity: ready ? 1 : 0,
        }}>
          {/* Big emoji */}
          <div style={{ fontSize: "3.8rem", animation: "emojiJump 0.9s ease-in-out infinite", marginBottom: "10px" }}>
            {data.isBreak ? "☕" : "🔥"}
          </div>

          <div style={{ fontFamily: "monospace", fontSize: "1.05rem", fontWeight: 700, color: data.isBreak ? C.amber : C.accent, letterSpacing: "0.08em", marginBottom: "4px" }}>
            {data.isBreak ? "BREAK OVER!" : "SESSION COMPLETE!"}
          </div>
          <div style={{ color: C.muted, fontSize: "0.76rem", marginBottom: "18px" }}>
            {data.isBreak ? "Back to the grind 💪" : `Crushed it on ${data.subject}!`}
          </div>

          {/* Stats row */}
          {!data.isBreak && (
            <div style={{ background: "#09090f", borderRadius: "10px", padding: "12px 14px", marginBottom: "14px", border: `1px solid ${C.border}`, display: "flex", flexDirection: "column", gap: "8px" }}>
              {[
                { label: "XP EARNED", value: `+${data.xp} XP`, color: C.amber },
                { label: "STREAK", value: `🔥 ${data.streak} days`, color: C.red },
                { label: "TOTAL SESSIONS", value: data.sessions, color: C.text },
              ].map((r) => (
                <div key={r.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ color: C.muted, fontSize: "0.68rem", fontFamily: "monospace" }}>{r.label}</span>
                  <span style={{ color: r.color, fontFamily: "monospace", fontWeight: 700, fontSize: "0.9rem" }}>{r.value}</span>
                </div>
              ))}
            </div>
          )}

          {/* Badges */}
          {data.newBadges && data.newBadges.length > 0 && (
            <div style={{ background: "#fbbf2410", border: "1px solid #fbbf2428", borderRadius: "10px", padding: "10px", marginBottom: "14px" }}>
              <div style={{ color: C.amber, fontSize: "0.68rem", fontFamily: "monospace", marginBottom: "6px" }}>🏅 BADGE UNLOCKED!</div>
              {data.newBadges.map((b) => (
                <div key={b.id} style={{ color: C.text, fontSize: "0.82rem" }}>{b.emoji} {b.name}</div>
              ))}
            </div>
          )}

          {/* Quote */}
          {!data.isBreak && (
            <div style={{ color: C.muted, fontSize: "0.7rem", fontStyle: "italic", marginBottom: "16px", lineHeight: 1.55, padding: "0 8px" }}>
              "{data.quote}"
            </div>
          )}

          {/* Replay sound */}
          <button onClick={() => data.isBreak ? playDingSound() : playFaaSound()}
            style={{ background: "none", border: `1px solid ${C.border}`, borderRadius: "6px", color: C.muted, padding: "5px 14px", fontSize: "0.7rem", cursor: "pointer", fontFamily: "inherit", marginBottom: "14px" }}>
            🔊 Replay FAA Sound
          </button>

          {/* Action buttons */}
          <div style={{ display: "flex", gap: "8px" }}>
            {!data.isBreak && (
              <button onClick={onStartBreak} style={{ flex: 1, padding: "11px 8px", background: "#fbbf2414", border: "1px solid #fbbf2438", borderRadius: "8px", color: C.amber, cursor: "pointer", fontSize: "0.8rem", fontWeight: 600, fontFamily: "inherit" }}>
                ☕ Take Break
              </button>
            )}
            <button onClick={onClose} style={{ flex: 1, padding: "11px 8px", background: `${data.isBreak ? C.amber : C.accent}14`, border: `1px solid ${data.isBreak ? C.amber : C.accent}38`, borderRadius: "8px", color: data.isBreak ? C.amber : C.accent, cursor: "pointer", fontSize: "0.8rem", fontWeight: 600, fontFamily: "inherit" }}>
              {data.isBreak ? "▶ Start Focus" : "⚡ Keep Going"}
            </button>
          </div>

          <div style={{ color: C.muted, fontSize: "0.6rem", marginTop: "12px" }}>click outside to dismiss</div>
        </div>
      </div>
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────
export default function GateFlow() {
  const [tab, setTab] = useState("timer");
  const [stats, setStats] = useState(defaultStats);
  const [loaded, setLoaded] = useState(false);

  const [mode, setMode] = useState("work");
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [workMin, setWorkMin] = useState(25);
  const [brkMin, setBrkMin] = useState(5);
  const [subject, setSubject] = useState(SUBJECTS[4]);
  const [sessionCount, setSessionCount] = useState(0);
  const [popup, setPopup] = useState(null);

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const chatEnd = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => {
    try { const r = localStorage.getItem("gf-stats"); if (r) setStats(JSON.parse(r)); } catch (_) {}
    setLoaded(true);
  }, []);
  useEffect(() => {
    if ("Notification" in window) {
      Notification.requestPermission();
    }
  }, []);

  const save = useCallback((s) => {
    try { localStorage.setItem("gf-stats", JSON.stringify(s)); } catch (_) {}
  }, []);

  const checkStreak = (s) => {
    const today = new Date().toDateString();
    if (!s.lastStudyDate) return { ...s, streak: 1, lastStudyDate: today };
    const diff = Math.floor((new Date(today) - new Date(s.lastStudyDate)) / 86400000);
    if (diff === 0) return s;
    if (diff === 1) return { ...s, streak: s.streak + 1, lastStudyDate: today };
    return { ...s, streak: 1, lastStudyDate: today };
  };

  const totalDur = (mode === "work" ? workMin : brkMin) * 60;
  const progress = Math.round(((totalDur - timeLeft) / totalDur) * 100);

  useEffect(() => {
    if (!running) { clearInterval(timerRef.current); return; }
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          setRunning(false);
          if (mode === "work") {
            playFaaSound();
            if ("Notification" in window && Notification.permission === "granted") {
  new Notification("🔥 Session Complete!", {
    body: `+${xpGain} XP earned! Great work on ${subject.name}. Time for a break ☕`,
    icon: "https://emojicdn.elk.sh/🎓",
  });
}
            const xpGain = workMin * 2;
            const quote = QUOTES[Math.floor(Math.random() * QUOTES.length)];
            setStats((ps) => {
              const today = new Date().toDateString();
              const base = {
                ...ps,
                totalSessions: ps.totalSessions + 1,
                totalMinutes: ps.totalMinutes + workMin,
                xp: ps.xp + xpGain,
                subjectMinutes: { ...ps.subjectMinutes, [subject.id]: (ps.subjectMinutes[subject.id] || 0) + workMin },
                subjectSessions: { ...ps.subjectSessions, [subject.id]: (ps.subjectSessions[subject.id] || 0) + 1 },
                dailyMinutes: { ...ps.dailyMinutes, [today]: (ps.dailyMinutes[today] || 0) + workMin },
              };
              const ws = checkStreak(base);
              const newBadges = BADGES.filter((b) => !ws.earnedBadges.includes(b.id) && b.ok(ws));
              const final = { ...ws, earnedBadges: [...ws.earnedBadges, ...newBadges.map((b) => b.id)] };
              save(final);
              setPopup({ isBreak: false, subject: subject.name, xp: xpGain, streak: final.streak, sessions: final.totalSessions, newBadges, quote });
              return final;
            });
            setSessionCount((c) => c + 1);
            setMode("break");
            return brkMin * 60;
          } else {
            playDingSound();
            if ("Notification" in window && Notification.permission === "granted") {
  new Notification("☕ Break Over!", {
    body: "Back to the grind! Start your next focus session 💪",
    icon: "https://emojicdn.elk.sh/⚡",
  });
}
            setPopup({ isBreak: true });
            setMode("work");
            return workMin * 60;
          }
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [running, mode, workMin, brkMin, subject, save]);

  useEffect(() => { chatEnd.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const reset = () => { setRunning(false); clearInterval(timerRef.current); setMode("work"); setTimeLeft(workMin * 60); };
  const applyPreset = (p) => { setWorkMin(p.work); setBrkMin(p.brk); setTimeLeft(p.work * 60); setMode("work"); setRunning(false); };

  const askClaude = async () => {
    if (!input.trim() || aiLoading) return;
    const msg = { role: "user", content: input.trim() };
    const hist = [...messages, msg];
    setMessages(hist); setInput(""); setAiLoading(true);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514", max_tokens: 1000,
          system: "You are a GATE CSE expert tutor for a student preparing for GATE CSE 2027 using GO Classes by Sachin Sir. Answer questions about Algorithms, Data Structures, OS, DBMS, CN, TOC, Compiler Design, COA, Digital Logic, Engineering Mathematics, General Aptitude. Be concise, use examples, highlight GATE relevance, show step-by-step for numericals.",
          messages: hist.map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json();
      setMessages((p) => [...p, { role: "assistant", content: data.content?.[0]?.text || "Error." }]);
    } catch { setMessages((p) => [...p, { role: "assistant", content: "Connection error. Try again." }]); }
    setAiLoading(false);
  };

  const lv = getLevel(stats.xp);
  const nlv = getNextLevel(stats.xp);
  const xpPct = nlv ? Math.round(((stats.xp - lv.minXP) / (nlv.minXP - lv.minXP)) * 100) : 100;
  const last7 = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (6 - i)); return { day: d.toLocaleDateString("en", { weekday: "short" }), mins: stats.dailyMinutes?.[d.toDateString()] || 0 }; });
  const maxMins = Math.max(...last7.map((d) => d.mins), 60);

  if (!loaded) return <div style={{ background: "#09090f", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", color: "#00e5a0", fontFamily: "monospace", fontSize: "1.2rem" }}>Loading...</div>;

  const C = { bg: "#09090f", surface: "#111118", card: "#18181f", border: "#252535", text: "#e2e2f0", muted: "#5a5a80", accent: "#00e5a0", amber: "#fbbf24", red: "#fb7185", purple: "#a78bfa" };
  const S = {
    wrap: { background: C.bg, minHeight: "100vh", color: C.text, fontFamily: "'Segoe UI', system-ui, sans-serif", display: "flex", flexDirection: "column", fontSize: "14px" },
    header: { background: C.surface, borderBottom: `1px solid ${C.border}`, padding: "10px 16px", display: "flex", justifyContent: "space-between", alignItems: "center" },
    nav: { display: "flex", background: C.surface, borderBottom: `1px solid ${C.border}`, padding: "0 8px", overflowX: "auto", gap: "2px" },
    navBtn: (a) => ({ padding: "10px 14px", background: "none", border: "none", borderBottom: `2px solid ${a ? C.accent : "transparent"}`, color: a ? C.accent : C.muted, cursor: "pointer", fontSize: "0.78rem", fontFamily: "inherit", whiteSpace: "nowrap" }),
    main: { flex: 1, overflowY: "auto" },
    sec: { padding: "16px", maxWidth: "720px", margin: "0 auto" },
    secTitle: { fontFamily: "monospace", color: C.muted, fontSize: "0.7rem", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: "16px" },
    card: { background: C.card, border: `1px solid ${C.border}`, borderRadius: "10px", padding: "14px", marginBottom: "12px" },
    chip: (a, col) => ({ padding: "4px 10px", background: a ? col + "1a" : C.card, border: `1px solid ${a ? col : C.border}`, borderRadius: "20px", color: a ? col : C.muted, cursor: "pointer", fontSize: "0.68rem", whiteSpace: "nowrap", fontFamily: "inherit" }),
    btn: (col) => ({ padding: "10px 22px", background: col + "15", border: `1px solid ${col}`, borderRadius: "8px", color: col, cursor: "pointer", fontSize: "0.85rem", fontWeight: 600, fontFamily: "inherit" }),
  };

  const TabTimer = () => {
    const circ = 2 * Math.PI * 88;
    const dashOff = circ - (progress / 100) * circ;
    const rc = mode === "work" ? C.accent : C.amber;
    return (
      <div style={{ ...S.sec, display: "flex", flexDirection: "column", alignItems: "center", gap: "16px" }}>
        <div style={{ width: "100%" }}>
          <div style={{ color: C.muted, fontSize: "0.68rem", marginBottom: "8px", fontFamily: "monospace" }}>STUDYING</div>
          <div style={{ display: "flex", gap: "6px", overflowX: "auto", paddingBottom: "6px" }}>
            {SUBJECTS.map((s) => <button key={s.id} onClick={() => setSubject(s)} style={S.chip(subject.id === s.id, s.color)}>{s.emoji} {s.name.split(" ").slice(0, 2).join(" ")}</button>)}
          </div>
        </div>

        <div style={{ position: "relative", width: "210px", height: "210px", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width="210" height="210" style={{ position: "absolute" }}>
            <circle cx="105" cy="105" r="88" fill="none" stroke={C.border} strokeWidth="8" />
            <circle cx="105" cy="105" r="88" fill="none" stroke={rc} strokeWidth="8" strokeDasharray={circ} strokeDashoffset={dashOff} strokeLinecap="round" transform="rotate(-90 105 105)" style={{ transition: "stroke-dashoffset 0.9s linear" }} />
          </svg>
          <div style={{ textAlign: "center" }}>
            <div style={{ color: C.muted, fontSize: "0.62rem", fontFamily: "monospace", letterSpacing: "0.15em", marginBottom: "4px" }}>{mode === "work" ? "FOCUS" : "BREAK"}</div>
            <div style={{ color: rc, fontSize: "2.6rem", fontFamily: "monospace", fontWeight: 700 }}>{fmt(timeLeft)}</div>
            <div style={{ color: C.muted, fontSize: "0.62rem", marginTop: "4px" }}>Session #{sessionCount + 1}</div>
          </div>
        </div>

        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          <button onClick={reset} style={{ padding: "10px 16px", background: "none", border: `1px solid ${C.border}`, borderRadius: "8px", color: C.muted, cursor: "pointer", fontSize: "0.82rem", fontFamily: "inherit" }}>↺ Reset</button>
          <button onClick={() => setRunning((r) => !r)} style={S.btn(running ? C.red : C.accent)}>{running ? "⏸ Pause" : "▶ Start"}</button>
          <button onClick={() => { playFaaSound(); }} title="Test FAA sound" style={{ padding: "10px 13px", background: "none", border: `1px solid ${C.border}`, borderRadius: "8px", color: C.muted, cursor: "pointer", fontSize: "0.85rem", fontFamily: "inherit" }}>🔊</button>
        </div>

        <div style={{ color: C.muted, fontSize: "0.68rem", fontFamily: "monospace" }}>Complete session → +{workMin * 2} XP · {sessionCount} done today</div>

        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap", justifyContent: "center" }}>
          <span style={{ color: C.muted, fontSize: "0.68rem" }}>PRESETS:</span>
          {PRESETS.map((p) => <button key={p.label} onClick={() => applyPreset(p)} style={S.chip(workMin === p.work && brkMin === p.brk, C.accent)}>{p.label}</button>)}
          <span style={{ color: C.muted, fontSize: "0.68rem" }}>Custom:</span>
          <input type="number" value={workMin} min="1" max="120" onChange={(e) => { const v = +e.target.value; setWorkMin(v); setTimeLeft(v * 60); setMode("work"); setRunning(false); }} style={{ width: "44px", padding: "4px 6px", background: C.card, border: `1px solid ${C.border}`, borderRadius: "4px", color: C.text, fontSize: "0.78rem", textAlign: "center", fontFamily: "monospace" }} />
          <span style={{ color: C.muted, fontSize: "0.68rem" }}>min</span>
        </div>
      </div>
    );
  };

  const TabSubjects = () => (
    <div style={S.sec}>
      <div style={S.secTitle}>GATE CSE 2027 Syllabus — GO Classes</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "10px" }}>
        {SUBJECTS.map((s) => {
          const m = stats.subjectMinutes[s.id] || 0;
          const pct = Math.min(100, Math.round((m / 300) * 100));
          return (
            <div key={s.id} style={{ ...S.card, borderColor: s.color + "33" }}>
              <div style={{ display: "flex", gap: "10px", alignItems: "flex-start", marginBottom: "10px" }}>
                <span style={{ fontSize: "1.4rem" }}>{s.emoji}</span>
                <div>
                  <div style={{ color: s.color, fontWeight: 600, fontSize: "0.82rem", marginBottom: "4px" }}>{s.name}</div>
                  <div style={{ display: "flex", gap: "6px" }}>
                    <span style={{ padding: "2px 8px", background: s.color + "20", border: `1px solid ${s.color}40`, borderRadius: "20px", color: s.color, fontSize: "0.62rem" }}>~{s.weight}% weight</span>
                    <span style={{ padding: "2px 8px", background: C.muted + "18", borderRadius: "20px", color: C.muted, fontSize: "0.62rem" }}>{(stats.subjectSessions[s.id] || 0)} sessions</span>
                  </div>
                </div>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "4px", marginBottom: "10px" }}>
                {s.topics.map((t) => <span key={t} style={{ padding: "2px 7px", background: C.surface, borderRadius: "4px", fontSize: "0.62rem", color: C.muted, border: `1px solid ${C.border}` }}>{t}</span>)}
              </div>
              <div style={{ height: "3px", background: C.border, borderRadius: "2px" }}>
                <div style={{ width: `${pct}%`, height: "100%", background: s.color, borderRadius: "2px" }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  const TabFlow = () => (
    <div style={S.sec}>
      <div style={S.secTitle}>Flow State Guide — GATE Prep</div>
      {FLOW_SECTIONS.map((sec) => (
        <div key={sec.cat} style={{ ...S.card, borderColor: sec.color + "30" }}>
          <div style={{ color: sec.color, fontFamily: "monospace", fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.1em", marginBottom: "12px", paddingBottom: "8px", borderBottom: `1px solid ${sec.color}28` }}>{sec.cat.toUpperCase()}</div>
          <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "7px" }}>
            {sec.tips.map((tip, i) => <li key={i} style={{ color: C.text, fontSize: "0.82rem", lineHeight: 1.55, display: "flex", gap: "8px" }}><span style={{ color: sec.color, fontFamily: "monospace", flexShrink: 0 }}>→</span>{tip}</li>)}
          </ul>
        </div>
      ))}
    </div>
  );

  const TabStats = () => {
    const hrs = Math.floor(stats.totalMinutes / 60); const mins = stats.totalMinutes % 60;
    return (
      <div style={S.sec}>
        <div style={S.secTitle}>Your Stats</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: "10px", marginBottom: "14px" }}>
          {[{ label: "Study Time", val: `${hrs}h ${mins}m`, color: C.accent }, { label: "Sessions", val: stats.totalSessions, color: C.amber }, { label: "Streak", val: `${stats.streak} days`, color: C.red }, { label: "XP", val: `${stats.xp} XP`, color: C.purple }].map((item) => (
            <div key={item.label} style={{ ...S.card, textAlign: "center" }}>
              <div style={{ color: item.color, fontSize: "1.4rem", fontFamily: "monospace", fontWeight: 700 }}>{item.val}</div>
              <div style={{ color: C.muted, fontSize: "0.68rem", marginTop: "4px" }}>{item.label}</div>
            </div>
          ))}
        </div>
        <div style={S.card}>
          <div style={{ color: C.muted, fontSize: "0.68rem", fontFamily: "monospace", marginBottom: "10px" }}>LEVEL — Lv.{lv.level} {lv.name}</div>
          {nlv && <div style={{ color: C.muted, fontSize: "0.68rem", marginBottom: "6px" }}>{nlv.minXP - stats.xp} XP to {nlv.name}</div>}
          <div style={{ background: C.border, borderRadius: "4px", height: "6px" }}>
            <div style={{ width: `${xpPct}%`, height: "100%", background: `linear-gradient(90deg,${C.amber},${C.red})`, borderRadius: "4px" }} />
          </div>
        </div>
        <div style={S.card}>
          <div style={{ color: C.muted, fontSize: "0.68rem", fontFamily: "monospace", marginBottom: "14px" }}>LAST 7 DAYS</div>
          <div style={{ display: "flex", gap: "8px", alignItems: "flex-end", height: "80px" }}>
            {last7.map((d, i) => (
              <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", height: "100%" }}>
                <div style={{ flex: 1, width: "100%", display: "flex", alignItems: "flex-end" }}>
                  <div style={{ width: "100%", height: `${Math.max(4, (d.mins / maxMins) * 100)}%`, background: d.mins > 0 ? C.accent : C.border, borderRadius: "3px 3px 0 0" }} />
                </div>
                <div style={{ color: C.muted, fontSize: "0.6rem" }}>{d.day}</div>
              </div>
            ))}
          </div>
        </div>
        <div style={S.card}>
          <div style={{ color: C.muted, fontSize: "0.68rem", fontFamily: "monospace", marginBottom: "12px" }}>SUBJECT BREAKDOWN</div>
          {SUBJECTS.map((s) => { const m = stats.subjectMinutes?.[s.id] || 0; const pct = stats.totalMinutes > 0 ? Math.round((m / stats.totalMinutes) * 100) : 0; return (
            <div key={s.id} style={{ marginBottom: "8px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "3px" }}>
                <span style={{ color: C.text, fontSize: "0.72rem" }}>{s.emoji} {s.name}</span>
                <span style={{ color: s.color, fontSize: "0.7rem", fontFamily: "monospace" }}>{Math.floor(m / 60)}h {m % 60}m</span>
              </div>
              <div style={{ background: C.border, borderRadius: "2px", height: "3px" }}><div style={{ width: `${pct}%`, height: "100%", background: s.color, borderRadius: "2px" }} /></div>
            </div>
          ); })}
        </div>
        <div style={S.card}>
          <div style={{ color: C.muted, fontSize: "0.68rem", fontFamily: "monospace", marginBottom: "12px" }}>BADGES</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(110px,1fr))", gap: "8px" }}>
            {BADGES.map((b) => { const e = stats.earnedBadges?.includes(b.id); return (
              <div key={b.id} style={{ background: C.surface, borderRadius: "8px", padding: "10px 8px", textAlign: "center", border: `1px solid ${e ? C.accent + "30" : C.border}`, opacity: e ? 1 : 0.35 }}>
                <div style={{ fontSize: "1.3rem" }}>{e ? b.emoji : "🔒"}</div>
                <div style={{ color: e ? C.accent : C.muted, fontSize: "0.65rem", fontWeight: 600, marginTop: "4px" }}>{b.name}</div>
                <div style={{ color: C.muted, fontSize: "0.58rem", marginTop: "2px" }}>{b.desc}</div>
              </div>
            ); })}
          </div>
        </div>
        <button onClick={() => { setStats(defaultStats); save(defaultStats); }} style={{ ...S.btn(C.red), width: "100%", opacity: 0.7, marginTop: "8px" }}>↺ Reset All Stats</button>
      </div>
    );
  };

  const TabAsk = () => (
    <div style={{ display: "flex", flexDirection: "column", height: "calc(100vh - 128px)" }}>
      <div style={{ flex: 1, overflowY: "auto", padding: "16px", display: "flex", flexDirection: "column", gap: "10px" }}>
        {messages.length === 0 && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", flex: 1, gap: "14px" }}>
            <div style={{ fontSize: "2rem" }}>🎓</div>
            <div style={{ color: C.muted, fontSize: "0.82rem", textAlign: "center", lineHeight: 1.6 }}>Ask any GATE CSE doubt!<br /><span style={{ fontSize: "0.72rem" }}>Algorithms · OS · DBMS · Networks · TOC · COA · Maths</span></div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", justifyContent: "center" }}>
              {["Explain Deadlock with Banker's Algorithm", "Time complexity of Dijkstra?", "Process vs thread in OS", "2NF and 3NF normalization?"].map((q) => (
                <button key={q} onClick={() => setInput(q)} style={{ padding: "6px 12px", background: C.card, border: `1px solid ${C.border}`, borderRadius: "20px", color: C.muted, cursor: "pointer", fontSize: "0.7rem", fontFamily: "inherit" }}>{q}</button>
              ))}
            </div>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start" }}>
            <div style={{ maxWidth: "85%", padding: "10px 14px", borderRadius: "10px", background: m.role === "user" ? C.card : C.surface, border: `1px solid ${m.role === "user" ? C.border : C.accent + "20"}` }}>
              <div style={{ color: m.role === "user" ? C.muted : C.accent, fontSize: "0.6rem", fontFamily: "monospace", marginBottom: "5px" }}>{m.role === "user" ? "YOU" : "GATE AI TUTOR"}</div>
              <div style={{ color: C.text, fontSize: "0.8rem", lineHeight: 1.65, whiteSpace: "pre-wrap" }}>{m.content}</div>
            </div>
          </div>
        ))}
        {aiLoading && <div style={{ display: "flex" }}><div style={{ padding: "10px 14px", borderRadius: "10px", background: C.surface, border: `1px solid ${C.accent}20` }}><div style={{ color: C.accent, fontSize: "0.6rem", fontFamily: "monospace", marginBottom: "5px" }}>GATE AI TUTOR</div><div style={{ color: C.muted, fontSize: "0.8rem" }}>Thinking...</div></div></div>}
        <div ref={chatEnd} />
      </div>
      <div style={{ display: "flex", gap: "8px", padding: "12px 16px", background: C.surface, borderTop: `1px solid ${C.border}` }}>
        <textarea value={input} rows={2} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); askClaude(); } }} placeholder="Ask any GATE doubt... (Enter to send)" style={{ flex: 1, background: C.card, border: `1px solid ${C.border}`, borderRadius: "8px", color: C.text, padding: "8px 12px", fontSize: "0.8rem", resize: "none", fontFamily: "inherit", outline: "none" }} />
        <button onClick={askClaude} disabled={aiLoading || !input.trim()} style={{ padding: "0 18px", background: C.accent + "18", border: `1px solid ${C.accent}`, borderRadius: "8px", color: C.accent, cursor: "pointer", fontSize: "1.1rem", fontFamily: "monospace", fontWeight: 700, opacity: (!input.trim() || aiLoading) ? 0.4 : 1 }}>→</button>
      </div>
    </div>
  );

  return (
    <div style={S.wrap}>
      {popup && (
        <SessionPopup data={popup} onClose={() => setPopup(null)}
          onStartBreak={() => { setPopup(null); setMode("break"); setTimeLeft(brkMin * 60); setRunning(true); }} />
      )}

      <header style={S.header}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <span style={{ fontFamily: "monospace", color: C.accent, fontWeight: 700, fontSize: "1rem", letterSpacing: "0.12em" }}>GATE FLOW</span>
          <span style={{ color: C.muted, fontSize: "0.68rem" }}>CSE 2027 · GO Classes</span>
        </div>
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: "6px", padding: "5px 10px", display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "1px" }}>
          <span style={{ color: C.amber, fontSize: "0.62rem" }}>Lv.{lv.level} — {lv.name}</span>
          <span style={{ color: C.accent, fontSize: "0.62rem", fontFamily: "monospace" }}>{stats.xp} XP &nbsp;|&nbsp; 🔥 {stats.streak}d</span>
        </div>
      </header>

      <div style={{ height: "2px", background: C.border }}>
        <div style={{ width: `${xpPct}%`, height: "100%", background: `linear-gradient(90deg,${C.amber},${C.red})`, transition: "width 0.5s" }} />
      </div>

      <nav style={S.nav}>
        {[["timer", "⏱ Timer"], ["subjects", "📚 Subjects"], ["flow", "🧘 Flow Guide"], ["stats", "📊 Stats"], ["ask", "🤖 Ask AI"]].map(([t, label]) => (
          <button key={t} onClick={() => setTab(t)} style={S.navBtn(tab === t)}>{label}</button>
        ))}
      </nav>

      <main style={S.main}>
        {tab === "timer" && <TabTimer />}
        {tab === "subjects" && <TabSubjects />}
        {tab === "flow" && <TabFlow />}
        {tab === "stats" && <TabStats />}
        {tab === "ask" && <TabAsk />}
      </main>
    </div>
  );
}
