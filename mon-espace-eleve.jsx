import React, { useState, useMemo, useRef, useEffect } from "react";
import {
  Home, Calendar, GraduationCap, BookOpen, Timer, Plus, Trash2, Pencil,
  Play, Pause, RotateCcw, Settings, CheckCircle2, AlertCircle, Clock,
  MapPin, User, ChevronRight, Brain, FileText, FolderOpen, TrendingUp,
  Award, X, ArrowRight, Menu,
} from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";

/* ---------- design tokens ---------- */
const C = {
  paper: "#F6F1E6",
  paperDeep: "#EFE7D5",
  ink: "#2B2E27",
  inkSoft: "#5B5C50",
  board: "#33473E",
  boardLight: "#4F6B5C",
  chalk: "#F1ECDD",
  coral: "#C1502E",
  gold: "#B8923F",
  line: "#DCD3BE",
};

const SUBJECT_PALETTE = [
  { dot: "#33473E", bg: "#E3E9E1", text: "#2E4137" },
  { dot: "#C1502E", bg: "#F3E2DA", text: "#9C3F24" },
  { dot: "#B8923F", bg: "#F0E7CE", text: "#8A6C2E" },
  { dot: "#3E6B7E", bg: "#DFE7EA", text: "#2F5461" },
  { dot: "#6B4E71", bg: "#E9DFEC", text: "#553D59" },
  { dot: "#5A7A3D", bg: "#E5EBD9", text: "#42592C" },
  { dot: "#A85C3B", bg: "#EFE0D6", text: "#7C4229" },
];
function hash(str) {
  let h = 0;
  for (let i = 0; i < (str || "").length; i++) h = (str.charCodeAt(i) + ((h << 5) - h)) | 0;
  return Math.abs(h);
}
function subjectColor(s) { return SUBJECT_PALETTE[hash(s) % SUBJECT_PALETTE.length]; }

const DAYS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi"];
const SUBJECTS = ["Français", "Mathématiques", "Histoire-Géo", "SES", "Anglais", "Physique-Chimie", "SVT", "EPS", "Espagnol"];

function pad(n) { return String(n).padStart(2, "0"); }
function isoDaysFromNow(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}
function daysUntil(dateStr) {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const target = new Date(dateStr + "T00:00:00");
  return Math.round((target - today) / 86400000);
}
function formatDateShort(dateStr) {
  return new Date(dateStr + "T00:00:00").toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
}
function todayDayName() {
  const names = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
  return names[new Date().getDay()];
}
function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Bonjour";
  if (h < 18) return "Bon après-midi";
  return "Bonsoir";
}
let _id = 1000;
function uid() { return String(_id++); }

/* ---------- seed data ---------- */
const seedCourses = [
  { id: uid(), day: "Lundi", subject: "Mathématiques", start: "08:00", end: "09:00", room: "204", teacher: "M. Diallo" },
  { id: uid(), day: "Lundi", subject: "Français", start: "09:00", end: "10:00", room: "112", teacher: "Mme Faye" },
  { id: uid(), day: "Lundi", subject: "SVT", start: "10:15", end: "11:15", room: "Labo 1", teacher: "M. Ndiaye" },
  { id: uid(), day: "Mardi", subject: "Anglais", start: "08:00", end: "09:00", room: "301", teacher: "Mrs Johnson" },
  { id: uid(), day: "Mardi", subject: "Histoire-Géo", start: "09:00", end: "10:00", room: "205", teacher: "Mme Sow" },
  { id: uid(), day: "Mardi", subject: "EPS", start: "14:00", end: "16:00", room: "Gymnase", teacher: "M. Ba" },
  { id: uid(), day: "Mercredi", subject: "Physique-Chimie", start: "08:00", end: "10:00", room: "Labo 2", teacher: "Mme Diop" },
  { id: uid(), day: "Jeudi", subject: "Mathématiques", start: "10:15", end: "11:15", room: "204", teacher: "M. Diallo" },
  { id: uid(), day: "Jeudi", subject: "SES", start: "13:00", end: "14:00", room: "108", teacher: "M. Fall" },
  { id: uid(), day: "Vendredi", subject: "Français", start: "09:00", end: "10:00", room: "112", teacher: "Mme Faye" },
  { id: uid(), day: "Vendredi", subject: "Espagnol", start: "11:15", end: "12:15", room: "310", teacher: "Sra. Gomez" },
];
const seedHomework = [
  { id: uid(), subject: "Mathématiques", description: "Exercices 12 à 18 p.64 — fonctions affines", dueDate: isoDaysFromNow(1), status: "todo" },
  { id: uid(), subject: "Français", description: "Lecture du chapitre 3, Les Misérables", dueDate: isoDaysFromNow(2), status: "in_progress" },
  { id: uid(), subject: "SVT", description: "Contrôle sur la reproduction cellulaire", dueDate: isoDaysFromNow(5), status: "todo" },
  { id: uid(), subject: "Anglais", description: "Vocabulaire unit 4 à apprendre", dueDate: isoDaysFromNow(0), status: "todo" },
  { id: uid(), subject: "Histoire-Géo", description: "Fiche de révision sur la Renaissance", dueDate: isoDaysFromNow(-1), status: "done" },
];
const seedGrades = [
  { id: uid(), subject: "Mathématiques", name: "DS n°1", score: 14, max: 20, coef: 2, date: isoDaysFromNow(-20) },
  { id: uid(), subject: "Mathématiques", name: "Interro", score: 16, max: 20, coef: 1, date: isoDaysFromNow(-8) },
  { id: uid(), subject: "Français", name: "Dissertation", score: 12, max: 20, coef: 2, date: isoDaysFromNow(-15) },
  { id: uid(), subject: "Français", name: "Oral", score: 15, max: 20, coef: 1, date: isoDaysFromNow(-6) },
  { id: uid(), subject: "Anglais", name: "Listening test", score: 17, max: 20, coef: 1, date: isoDaysFromNow(-10) },
];
const seedSheets = [
  { id: uid(), subject: "Mathématiques", chapter: "Fonctions affines", title: "Définition et coefficient directeur", content: "Une fonction affine s'écrit f(x) = ax + b.\n• a est le coefficient directeur (pente)\n• b est l'ordonnée à l'origine\nSi a > 0, la fonction est croissante." },
  { id: uid(), subject: "SVT", chapter: "Reproduction cellulaire", title: "Les phases de la mitose", content: "Prophase → Métaphase → Anaphase → Télophase.\nChaque phase a un rôle précis dans la séparation des chromosomes." },
];
const seedQuizzes = [
  { id: uid(), subject: "Mathématiques", chapter: "Fonctions affines", title: "Quiz — bases", questions: [
    { q: "Que représente 'a' dans f(x) = ax + b ?", choices: ["L'ordonnée à l'origine", "Le coefficient directeur", "La variable"], correct: 1 },
    { q: "Si a > 0, la fonction est :", choices: ["Croissante", "Décroissante", "Constante"], correct: 0 },
  ]},
];

/* ---------- small building blocks ---------- */
function Chip({ subject }) {
  const c = subjectColor(subject);
  return (
    <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium" style={{ background: c.bg, color: c.text }}>
      {subject}
    </span>
  );
}
function Card({ children, className = "", style = {} }) {
  return (
    <div className={`rounded-xl border ${className}`} style={{ borderColor: C.line, background: "#FFFDF8", ...style }}>
      {children}
    </div>
  );
}
function Btn({ children, onClick, variant = "solid", size = "md", className = "", type = "button" }) {
  const base = "inline-flex items-center justify-center gap-1.5 font-medium transition-colors rounded-lg disabled:opacity-50";
  const sizes = { sm: "text-xs px-2.5 py-1.5", md: "text-sm px-3.5 py-2", icon: "h-8 w-8 p-0" };
  const variants = {
    solid: { background: C.board, color: C.chalk },
    outline: { background: "transparent", color: C.board, border: `1px solid ${C.board}` },
    ghost: { background: "transparent", color: C.inkSoft },
    danger: { background: "transparent", color: C.coral },
  };
  return (
    <button type={type} onClick={onClick} className={`${base} ${sizes[size]} ${className}`} style={variants[variant]}>
      {children}
    </button>
  );
}
function Field({ label, children }) {
  return (
    <label className="block space-y-1">
      <span className="text-xs font-medium" style={{ color: C.inkSoft }}>{label}</span>
      {children}
    </label>
  );
}
const inputStyle = { borderColor: C.line, background: "#FFFDF8", color: C.ink };
function TextInput(props) {
  return <input {...props} className="w-full rounded-lg border px-3 py-2 text-sm outline-none" style={inputStyle} />;
}
function Select({ value, onChange, children }) {
  return <select value={value} onChange={onChange} className="w-full rounded-lg border px-3 py-2 text-sm outline-none" style={inputStyle}>{children}</select>;
}
function Modal({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(43,46,39,0.45)" }} onClick={onClose}>
      <div className="w-full max-w-md rounded-2xl p-5 space-y-4 max-h-[85vh] overflow-y-auto" style={{ background: C.paper }} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-lg" style={{ color: C.ink, fontFamily: "Georgia, serif" }}>{title}</h3>
          <button onClick={onClose}><X className="h-4 w-4" style={{ color: C.inkSoft }} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}
function Empty({ icon: Icon, label }) {
  return (
    <div className="text-center py-10" style={{ color: C.inkSoft }}>
      <Icon className="h-7 w-7 mx-auto mb-2 opacity-40" />
      <p className="text-sm">{label}</p>
    </div>
  );
}

/* ---------- Accueil ---------- */
function Home_({ courses, homework, setTab }) {
  const today = todayDayName();
  const todayCourses = courses.filter((c) => c.day === today).sort((a, b) => a.start.localeCompare(b.start));
  const urgent = homework.filter((h) => h.status !== "done" && daysUntil(h.dueDate) <= 2).sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm" style={{ color: C.inkSoft }}>
          {new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}
        </p>
        <h1 className="mt-1 text-3xl font-bold" style={{ color: C.ink, fontFamily: "Georgia, serif" }}>{greeting()} 👋</h1>
        <p className="mt-1" style={{ color: C.inkSoft }}>Voici ton programme.</p>
      </div>

      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold flex items-center gap-2" style={{ color: C.ink }}>
            <Calendar className="h-4 w-4" style={{ color: C.board }} /> Cours du jour
          </h2>
          <button onClick={() => setTab("schedule")} className="text-xs flex items-center gap-1" style={{ color: C.board }}>
            Emploi du temps <ArrowRight className="h-3 w-3" />
          </button>
        </div>
        {todayCourses.length === 0 ? (
          <Card><Empty icon={Calendar} label="Pas de cours aujourd'hui. Profite-en pour réviser 📚" /></Card>
        ) : (
          <div className="space-y-2">
            {todayCourses.map((c) => {
              const col = subjectColor(c.subject);
              return (
                <Card key={c.id} className="flex items-center gap-4 p-3" style={{ borderLeft: `4px solid ${col.dot}` }}>
                  <div className="text-sm font-mono w-16 shrink-0" style={{ color: C.ink }}>
                    <div className="font-semibold">{c.start}</div>
                    <div className="text-xs" style={{ color: C.inkSoft }}>{c.end}</div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate" style={{ color: C.ink }}>{c.subject}</p>
                    <p className="text-xs" style={{ color: C.inkSoft }}>{c.room && `Salle ${c.room}`}{c.room && c.teacher && " · "}{c.teacher}</p>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold flex items-center gap-2" style={{ color: C.ink }}>
            <AlertCircle className="h-4 w-4" style={{ color: C.coral }} /> Devoirs urgents
          </h2>
          <button onClick={() => setTab("schedule")} className="text-xs flex items-center gap-1" style={{ color: C.board }}>
            Tous les devoirs <ArrowRight className="h-3 w-3" />
          </button>
        </div>
        {urgent.length === 0 ? (
          <Card><Empty icon={CheckCircle2} label="Aucun devoir urgent. Tu es à jour 🎉" /></Card>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2">
            {urgent.map((h) => {
              const days = daysUntil(h.dueDate);
              return (
                <Card key={h.id} className="p-3">
                  <div className="flex items-start justify-between gap-2">
                    <Chip subject={h.subject} />
                    <span className="text-xs font-semibold" style={{ color: days <= 0 ? C.coral : C.gold }}>
                      {days <= 0 ? "Aujourd'hui" : days === 1 ? "Demain" : `Dans ${days} j`}
                    </span>
                  </div>
                  <p className="mt-2 text-sm" style={{ color: C.ink }}>{h.description}</p>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      <button onClick={() => setTab("focus")} className="w-full text-left">
        <Card className="flex items-center gap-4 p-4" style={{ background: C.board }}>
          <div className="flex h-10 w-10 items-center justify-center rounded-lg" style={{ background: "rgba(255,255,255,0.15)" }}>
            <Timer className="h-5 w-5" style={{ color: C.chalk }} />
          </div>
          <div className="flex-1">
            <p className="font-semibold" style={{ color: C.chalk }}>Prêt à te concentrer ?</p>
            <p className="text-sm" style={{ color: "rgba(241,236,221,0.75)" }}>Lance une session Pomodoro.</p>
          </div>
          <ArrowRight className="h-5 w-5" style={{ color: C.chalk }} />
        </Card>
      </button>
    </div>
  );
}

/* ---------- Emploi du temps & devoirs ---------- */
function Schedule_({ courses, setCourses, homework, setHomework }) {
  const [tab, setTab] = useState("courses");
  const [courseModal, setCourseModal] = useState(null);
  const [hwModal, setHwModal] = useState(null);
  const STATUS_LABELS = { todo: "À faire", in_progress: "En cours", done: "Fait" };
  const STATUS_ORDER = ["todo", "in_progress", "done"];
  const STATUS_STYLE = {
    todo: { background: "#F0E7CE", color: "#8A6C2E" },
    in_progress: { background: "#DFE7EA", color: "#2F5461" },
    done: { background: "#E3E9E1", color: "#2E4137" },
  };

  const sortedHw = [...homework].sort((a, b) => {
    if ((a.status === "done") !== (b.status === "done")) return a.status === "done" ? 1 : -1;
    return a.dueDate.localeCompare(b.dueDate);
  });

  function cycleStatus(h) {
    const next = STATUS_ORDER[(STATUS_ORDER.indexOf(h.status) + 1) % 3];
    setHomework(homework.map((x) => (x.id === h.id ? { ...x, status: next } : x)));
  }
  function saveCourse(data) {
    if (courseModal.course) setCourses(courses.map((c) => (c.id === courseModal.course.id ? { ...c, ...data } : c)));
    else setCourses([...courses, { id: uid(), ...data }]);
    setCourseModal(null);
  }
  function saveHw(data) {
    if (hwModal.hw) setHomework(homework.map((h) => (h.id === hwModal.hw.id ? { ...h, ...data } : h)));
    else setHomework([...homework, { id: uid(), status: "todo", ...data }]);
    setHwModal(null);
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-bold" style={{ color: C.ink, fontFamily: "Georgia, serif" }}>Emploi du temps</h1>
        <p className="mt-1" style={{ color: C.inkSoft }}>Tes cours de la semaine et tes devoirs à faire.</p>
      </div>

      <div className="flex gap-2 border-b" style={{ borderColor: C.line }}>
        {[["courses", "Cours"], ["homework", "Devoirs"]].map(([k, label]) => (
          <button key={k} onClick={() => setTab(k)} className="px-3 py-2 text-sm font-medium -mb-px border-b-2"
            style={{ borderColor: tab === k ? C.board : "transparent", color: tab === k ? C.board : C.inkSoft }}>
            {label}
          </button>
        ))}
      </div>

      {tab === "courses" ? (
        <div className="space-y-3">
          <div className="flex justify-end">
            <Btn onClick={() => setCourseModal({ course: null })}><Plus className="h-4 w-4" /> Ajouter un cours</Btn>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {DAYS.map((day) => {
              const dayCourses = courses.filter((c) => c.day === day).sort((a, b) => a.start.localeCompare(b.start));
              return (
                <div key={day} className="space-y-2">
                  <h3 className="text-sm font-semibold text-center pb-1 border-b" style={{ color: C.inkSoft, borderColor: C.line }}>{day}</h3>
                  {dayCourses.length === 0 ? (
                    <p className="text-xs text-center py-4 opacity-40" style={{ color: C.inkSoft }}>—</p>
                  ) : dayCourses.map((c) => {
                    const col = subjectColor(c.subject);
                    return (
                      <Card key={c.id} className="group p-2.5" style={{ borderLeft: `4px solid ${col.dot}` }}>
                        <div className="flex items-start justify-between gap-1">
                          <div className="min-w-0">
                            <p className="font-medium text-sm truncate" style={{ color: C.ink }}>{c.subject}</p>
                            <p className="text-xs font-mono" style={{ color: C.inkSoft }}>{c.start}–{c.end}</p>
                          </div>
                          <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => setCourseModal({ course: c })}><Pencil className="h-3 w-3" style={{ color: C.inkSoft }} /></button>
                            <button onClick={() => setCourses(courses.filter((x) => x.id !== c.id))}><Trash2 className="h-3 w-3" style={{ color: C.coral }} /></button>
                          </div>
                        </div>
                        {(c.room || c.teacher) && (
                          <div className="mt-1 space-y-0.5 text-xs" style={{ color: C.inkSoft }}>
                            {c.room && <p className="flex items-center gap-1"><MapPin className="h-3 w-3" />{c.room}</p>}
                            {c.teacher && <p className="flex items-center gap-1"><User className="h-3 w-3" />{c.teacher}</p>}
                          </div>
                        )}
                      </Card>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex justify-end">
            <Btn onClick={() => setHwModal({ hw: null })}><Plus className="h-4 w-4" /> Ajouter un devoir</Btn>
          </div>
          {sortedHw.length === 0 ? <Card><Empty icon={CheckCircle2} label="Aucun devoir pour le moment." /></Card> : (
            <div className="space-y-2">
              {sortedHw.map((h) => {
                const days = daysUntil(h.dueDate);
                const urgent = days <= 2 && h.status !== "done";
                return (
                  <Card key={h.id} className="group flex items-center gap-3 p-3" style={urgent ? { boxShadow: `0 0 0 1px ${C.gold}` } : {}}>
                    <button onClick={() => cycleStatus(h)} className="shrink-0 rounded-full px-2.5 py-1 text-xs font-medium" style={STATUS_STYLE[h.status]}>
                      {STATUS_LABELS[h.status]}
                    </button>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Chip subject={h.subject} />
                        {urgent && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold" style={{ color: C.coral }}>
                            <AlertCircle className="h-3 w-3" />
                            {days <= 0 ? "À rendre aujourd'hui" : days === 1 ? "Demain" : `Dans ${days} jours`}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-sm" style={{ color: C.ink }}>{h.description}</p>
                      <p className="mt-0.5 text-xs flex items-center gap-1" style={{ color: C.inkSoft }}>
                        <Clock className="h-3 w-3" /> {formatDateShort(h.dueDate)}
                      </p>
                    </div>
                    <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => setHwModal({ hw: h })}><Pencil className="h-3.5 w-3.5" style={{ color: C.inkSoft }} /></button>
                      <button onClick={() => setHomework(homework.filter((x) => x.id !== h.id))}><Trash2 className="h-3.5 w-3.5" style={{ color: C.coral }} /></button>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      <Modal open={!!courseModal} onClose={() => setCourseModal(null)} title={courseModal?.course ? "Modifier le cours" : "Nouveau cours"}>
        <CourseForm initial={courseModal?.course} onSave={saveCourse} />
      </Modal>
      <Modal open={!!hwModal} onClose={() => setHwModal(null)} title={hwModal?.hw ? "Modifier le devoir" : "Nouveau devoir"}>
        <HomeworkForm initial={hwModal?.hw} onSave={saveHw} />
      </Modal>
    </div>
  );
}
function CourseForm({ initial, onSave }) {
  const [f, setF] = useState(initial || { day: "Lundi", subject: SUBJECTS[0], start: "08:00", end: "09:00", room: "", teacher: "" });
  return (
    <div className="space-y-3">
      <Field label="Jour"><Select value={f.day} onChange={(e) => setF({ ...f, day: e.target.value })}>{DAYS.map((d) => <option key={d} value={d}>{d}</option>)}</Select></Field>
      <Field label="Matière"><Select value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })}>{SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}</Select></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Début"><TextInput type="time" value={f.start} onChange={(e) => setF({ ...f, start: e.target.value })} /></Field>
        <Field label="Fin"><TextInput type="time" value={f.end} onChange={(e) => setF({ ...f, end: e.target.value })} /></Field>
      </div>
      <Field label="Salle"><TextInput value={f.room} onChange={(e) => setF({ ...f, room: e.target.value })} /></Field>
      <Field label="Professeur"><TextInput value={f.teacher} onChange={(e) => setF({ ...f, teacher: e.target.value })} /></Field>
      <Btn className="w-full" onClick={() => onSave(f)}>Enregistrer</Btn>
    </div>
  );
}
function HomeworkForm({ initial, onSave }) {
  const [f, setF] = useState(initial ? { subject: initial.subject, description: initial.description, dueDate: initial.dueDate } : { subject: SUBJECTS[0], description: "", dueDate: isoDaysFromNow(1) });
  return (
    <div className="space-y-3">
      <Field label="Matière"><Select value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })}>{SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}</Select></Field>
      <Field label="Description"><TextInput value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} placeholder="Ex : Exercices p.42" /></Field>
      <Field label="À rendre le"><TextInput type="date" value={f.dueDate} onChange={(e) => setF({ ...f, dueDate: e.target.value })} /></Field>
      <Btn className="w-full" onClick={() => f.description.trim() && onSave(f)}>Enregistrer</Btn>
    </div>
  );
}

/* ---------- Notes ---------- */
function Grades_({ grades, setGrades }) {
  const [modal, setModal] = useState(null);
  const { bySubject, general } = useMemo(() => {
    const map = {};
    grades.forEach((g) => { (map[g.subject] ||= []).push(g); });
    let tw = 0, tc = 0;
    Object.keys(map).forEach((subj) => {
      let sw = 0, sc = 0;
      map[subj].forEach((g) => { const n = (g.score / g.max) * 20; sw += n * g.coef; sc += g.coef; });
      const avg = sc ? sw / sc : 0;
      map[subj] = { list: map[subj].sort((a, b) => a.date.localeCompare(b.date)), avg, coef: sc };
      tw += avg * sc; tc += sc;
    });
    return { bySubject: map, general: tc ? tw / tc : 0 };
  }, [grades]);

  const chartData = useMemo(() => {
    const dates = [...new Set(grades.map((g) => g.date))].sort();
    return dates.map((date) => {
      const point = { date: formatDateShort(date) };
      Object.keys(bySubject).forEach((subj) => {
        const same = bySubject[subj].list.filter((g) => g.date === date);
        if (same.length) point[subj] = +((same.reduce((a, g) => a + (g.score / g.max) * 20, 0) / same.length).toFixed(2));
      });
      return point;
    });
  }, [grades, bySubject]);

  function save(data) {
    if (modal.grade) setGrades(grades.map((g) => (g.id === modal.grade.id ? { ...g, ...data } : g)));
    else setGrades([...grades, { id: uid(), ...data }]);
    setModal(null);
  }
  const subjects = Object.keys(bySubject).sort();

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold" style={{ color: C.ink, fontFamily: "Georgia, serif" }}>Mes notes</h1>
          <p className="mt-1" style={{ color: C.inkSoft }}>Suis tes résultats et tes moyennes.</p>
        </div>
        <Btn onClick={() => setModal({ grade: null })}><Plus className="h-4 w-4" /> Ajouter une note</Btn>
      </div>

      {grades.length === 0 ? <Card><Empty icon={Award} label="Ajoute ta première note pour commencer le suivi." /></Card> : (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <Card className="p-4" style={{ background: C.board }}>
              <p className="text-xs" style={{ color: "rgba(241,236,221,0.75)" }}>Moyenne générale</p>
              <p className="mt-1 text-2xl font-bold" style={{ color: C.chalk }}>{general.toFixed(2)}<span className="text-sm font-normal"> /20</span></p>
            </Card>
            <Card className="p-4"><p className="text-xs" style={{ color: C.inkSoft }}>Matières suivies</p><p className="mt-1 text-2xl font-bold" style={{ color: C.ink }}>{subjects.length}</p></Card>
            <Card className="p-4"><p className="text-xs" style={{ color: C.inkSoft }}>Notes saisies</p><p className="mt-1 text-2xl font-bold" style={{ color: C.ink }}>{grades.length}</p></Card>
          </div>

          {chartData.length > 1 && (
            <Card className="p-4">
              <h2 className="text-sm font-semibold flex items-center gap-2 mb-3" style={{ color: C.ink }}><TrendingUp className="h-4 w-4" style={{ color: C.board }} /> Évolution (/20)</h2>
              <ResponsiveContainer width="100%" height={240}>
                <LineChart data={chartData} margin={{ top: 5, right: 10, left: -15, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={C.line} />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: C.inkSoft }} />
                  <YAxis domain={[0, 20]} tick={{ fontSize: 11, fill: C.inkSoft }} />
                  <Tooltip />
                  {subjects.map((s) => <Line key={s} type="monotone" dataKey={s} stroke={subjectColor(s).dot} strokeWidth={2} dot={{ r: 3 }} connectNulls />)}
                </LineChart>
              </ResponsiveContainer>
            </Card>
          )}

          <div className="space-y-3">
            {subjects.map((subj) => {
              const data = bySubject[subj]; const col = subjectColor(subj);
              return (
                <Card key={subj} className="overflow-hidden">
                  <div className="flex items-center justify-between p-3 border-b" style={{ borderColor: C.line }}>
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: col.dot }} />
                      <h3 className="font-semibold" style={{ color: C.ink }}>{subj}</h3>
                      <span className="text-xs" style={{ color: C.inkSoft }}>coef. total {data.coef}</span>
                    </div>
                    <div className="text-right"><span className="text-xl font-bold" style={{ color: C.ink }}>{data.avg.toFixed(2)}</span><span className="text-sm" style={{ color: C.inkSoft }}>/20</span></div>
                  </div>
                  <div>
                    {data.list.map((g) => (
                      <div key={g.id} className="group flex items-center gap-3 px-3 py-2 border-b last:border-0" style={{ borderColor: C.line }}>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate" style={{ color: C.ink }}>{g.name}</p>
                          <p className="text-xs" style={{ color: C.inkSoft }}>{formatDateShort(g.date)} · coef. {g.coef}</p>
                        </div>
                        <div className="text-right"><span className="font-semibold" style={{ color: C.ink }}>{g.score}</span><span className="text-sm" style={{ color: C.inkSoft }}>/{g.max}</span></div>
                        <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => setModal({ grade: g })}><Pencil className="h-3.5 w-3.5" style={{ color: C.inkSoft }} /></button>
                          <button onClick={() => setGrades(grades.filter((x) => x.id !== g.id))}><Trash2 className="h-3.5 w-3.5" style={{ color: C.coral }} /></button>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              );
            })}
          </div>
        </>
      )}

      <Modal open={!!modal} onClose={() => setModal(null)} title={modal?.grade ? "Modifier la note" : "Nouvelle note"}>
        <GradeForm initial={modal?.grade} onSave={save} />
      </Modal>
    </div>
  );
}
function GradeForm({ initial, onSave }) {
  const [f, setF] = useState(initial || { subject: SUBJECTS[0], name: "", score: 15, max: 20, coef: 1, date: isoDaysFromNow(0) });
  return (
    <div className="space-y-3">
      <Field label="Matière"><Select value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })}>{SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}</Select></Field>
      <Field label="Intitulé"><TextInput value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Ex : DS n°2" /></Field>
      <div className="grid grid-cols-3 gap-3">
        <Field label="Note"><TextInput type="number" value={f.score} onChange={(e) => setF({ ...f, score: +e.target.value })} /></Field>
        <Field label="Sur"><TextInput type="number" value={f.max} onChange={(e) => setF({ ...f, max: +e.target.value })} /></Field>
        <Field label="Coef."><TextInput type="number" value={f.coef} onChange={(e) => setF({ ...f, coef: +e.target.value })} /></Field>
      </div>
      <Field label="Date"><TextInput type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></Field>
      <Btn className="w-full" onClick={() => f.name.trim() && onSave(f)}>Enregistrer</Btn>
    </div>
  );
}

/* ---------- Fiches & Quiz ---------- */
function Revision_({ sheets, setSheets, quizzes, setQuizzes }) {
  const [tab, setTab] = useState("sheets");
  const [sheetModal, setSheetModal] = useState(null);
  const [quizModal, setQuizModal] = useState(null);
  const [study, setStudy] = useState(null);
  const [play, setPlay] = useState(null);

  function group(list) {
    const map = {};
    list.forEach((s) => { const subj = s.subject || "Autre"; const ch = s.chapter || "Sans chapitre"; ((map[subj] ||= {})[ch] ||= []).push(s); });
    return map;
  }
  const groupedSheets = useMemo(() => group(sheets), [sheets]);
  const groupedQuizzes = useMemo(() => group(quizzes), [quizzes]);

  function saveSheet(data) {
    if (sheetModal.sheet) setSheets(sheets.map((s) => (s.id === sheetModal.sheet.id ? { ...s, ...data } : s)));
    else setSheets([...sheets, { id: uid(), ...data }]);
    setSheetModal(null);
  }
  function saveQuiz(data) {
    if (quizModal.quiz) setQuizzes(quizzes.map((q) => (q.id === quizModal.quiz.id ? { ...q, ...data } : q)));
    else setQuizzes([...quizzes, { id: uid(), ...data }]);
    setQuizModal(null);
  }

  if (study) return <StudyMode data={study} onExit={() => setStudy(null)} />;
  if (play) return <QuizPlay quiz={play} onExit={() => setPlay(null)} />;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-bold" style={{ color: C.ink, fontFamily: "Georgia, serif" }}>Fiches & Quiz</h1>
        <p className="mt-1" style={{ color: C.inkSoft }}>Crée tes fiches de révision et teste-toi.</p>
      </div>
      <div className="flex gap-2 border-b" style={{ borderColor: C.line }}>
        {[["sheets", "Fiches", BookOpen], ["quiz", "Quiz", Brain]].map(([k, label, Icon]) => (
          <button key={k} onClick={() => setTab(k)} className="px-3 py-2 text-sm font-medium -mb-px border-b-2 flex items-center gap-1.5"
            style={{ borderColor: tab === k ? C.board : "transparent", color: tab === k ? C.board : C.inkSoft }}>
            <Icon className="h-3.5 w-3.5" /> {label}
          </button>
        ))}
      </div>

      {tab === "sheets" ? (
        <div className="space-y-3">
          <div className="flex justify-end"><Btn onClick={() => setSheetModal({ sheet: null })}><Plus className="h-4 w-4" /> Nouvelle fiche</Btn></div>
          {sheets.length === 0 ? <Card><Empty icon={BookOpen} label="Aucune fiche pour l'instant." /></Card> : (
            <div className="space-y-4">
              {Object.entries(groupedSheets).map(([subject, chapters]) => {
                const col = subjectColor(subject); const all = Object.values(chapters).flat();
                return (
                  <div key={subject} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ background: col.dot }} />
                        <h3 className="font-semibold" style={{ color: C.ink }}>{subject}</h3>
                        <span className="text-xs" style={{ color: C.inkSoft }}>{all.length} fiche{all.length > 1 ? "s" : ""}</span>
                      </div>
                      <Btn size="sm" variant="outline" onClick={() => setStudy({ subject, sheets: all })}><BookOpen className="h-3.5 w-3.5" /> Réviser</Btn>
                    </div>
                    {Object.entries(chapters).map(([chapter, chSheets]) => (
                      <div key={chapter} className="ml-4 pl-3 space-y-1.5 border-l-2" style={{ borderColor: C.line }}>
                        <p className="text-xs font-medium flex items-center gap-1" style={{ color: C.inkSoft }}><FolderOpen className="h-3 w-3" /> {chapter}</p>
                        {chSheets.map((s) => (
                          <Card key={s.id} className="group flex items-center gap-2 p-2.5">
                            <FileText className="h-4 w-4 shrink-0" style={{ color: C.inkSoft }} />
                            <p className="flex-1 text-sm font-medium truncate" style={{ color: C.ink }}>{s.title}</p>
                            <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button onClick={() => setSheetModal({ sheet: s })}><Pencil className="h-3.5 w-3.5" style={{ color: C.inkSoft }} /></button>
                              <button onClick={() => setSheets(sheets.filter((x) => x.id !== s.id))}><Trash2 className="h-3.5 w-3.5" style={{ color: C.coral }} /></button>
                            </div>
                          </Card>
                        ))}
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex justify-end"><Btn onClick={() => setQuizModal({ quiz: null })}><Plus className="h-4 w-4" /> Nouveau quiz</Btn></div>
          {quizzes.length === 0 ? <Card><Empty icon={Brain} label="Aucun quiz pour l'instant." /></Card> : (
            <div className="space-y-4">
              {Object.entries(groupedQuizzes).map(([subject, chapters]) => {
                const col = subjectColor(subject);
                return (
                  <div key={subject} className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: col.dot }} />
                      <h3 className="font-semibold" style={{ color: C.ink }}>{subject}</h3>
                    </div>
                    {Object.entries(chapters).map(([chapter, chQuizzes]) => (
                      <div key={chapter} className="ml-4 pl-3 space-y-1.5 border-l-2" style={{ borderColor: C.line }}>
                        <p className="text-xs font-medium flex items-center gap-1" style={{ color: C.inkSoft }}><FolderOpen className="h-3 w-3" /> {chapter}</p>
                        {chQuizzes.map((q) => (
                          <Card key={q.id} className="group flex items-center gap-2 p-2.5">
                            <Brain className="h-4 w-4 shrink-0" style={{ color: C.inkSoft }} />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium truncate" style={{ color: C.ink }}>{q.title}</p>
                              <p className="text-xs" style={{ color: C.inkSoft }}>{q.questions.length} question{q.questions.length > 1 ? "s" : ""}</p>
                            </div>
                            <Btn size="sm" variant="outline" onClick={() => setPlay(q)}>Jouer</Btn>
                            <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button onClick={() => setQuizzes(quizzes.filter((x) => x.id !== q.id))}><Trash2 className="h-3.5 w-3.5" style={{ color: C.coral }} /></button>
                            </div>
                          </Card>
                        ))}
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      <Modal open={!!sheetModal} onClose={() => setSheetModal(null)} title={sheetModal?.sheet ? "Modifier la fiche" : "Nouvelle fiche"}>
        <SheetForm initial={sheetModal?.sheet} onSave={saveSheet} />
      </Modal>
      <Modal open={!!quizModal} onClose={() => setQuizModal(null)} title="Nouveau quiz">
        <QuizForm onSave={saveQuiz} />
      </Modal>
    </div>
  );
}
function SheetForm({ initial, onSave }) {
  const [f, setF] = useState(initial || { subject: SUBJECTS[0], chapter: "", title: "", content: "" });
  return (
    <div className="space-y-3">
      <Field label="Matière"><Select value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })}>{SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}</Select></Field>
      <Field label="Chapitre"><TextInput value={f.chapter} onChange={(e) => setF({ ...f, chapter: e.target.value })} placeholder="Ex : Fonctions affines" /></Field>
      <Field label="Titre"><TextInput value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field>
      <Field label="Contenu">
        <textarea value={f.content} onChange={(e) => setF({ ...f, content: e.target.value })} rows={5}
          className="w-full rounded-lg border px-3 py-2 text-sm outline-none" style={inputStyle} />
      </Field>
      <Btn className="w-full" onClick={() => f.title.trim() && onSave(f)}>Enregistrer</Btn>
    </div>
  );
}
function QuizForm({ onSave }) {
  const [subject, setSubject] = useState(SUBJECTS[0]);
  const [chapter, setChapter] = useState("");
  const [title, setTitle] = useState("");
  const [questions, setQuestions] = useState([{ q: "", choices: ["", "", ""], correct: 0 }]);
  function updateQ(i, patch) { setQuestions(questions.map((q, idx) => (idx === i ? { ...q, ...patch } : q))); }
  function updateChoice(qi, ci, val) { setQuestions(questions.map((q, idx) => (idx === qi ? { ...q, choices: q.choices.map((c, cidx) => (cidx === ci ? val : c)) } : q))); }
  return (
    <div className="space-y-3">
      <Field label="Matière"><Select value={subject} onChange={(e) => setSubject(e.target.value)}>{SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}</Select></Field>
      <Field label="Chapitre"><TextInput value={chapter} onChange={(e) => setChapter(e.target.value)} /></Field>
      <Field label="Titre du quiz"><TextInput value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
      <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
        {questions.map((q, i) => (
          <div key={i} className="rounded-lg border p-2.5 space-y-2" style={{ borderColor: C.line }}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium" style={{ color: C.inkSoft }}>Question {i + 1}</span>
              {questions.length > 1 && <button onClick={() => setQuestions(questions.filter((_, idx) => idx !== i))}><Trash2 className="h-3.5 w-3.5" style={{ color: C.coral }} /></button>}
            </div>
            <TextInput value={q.q} onChange={(e) => updateQ(i, { q: e.target.value })} placeholder="Intitulé de la question" />
            {q.choices.map((c, ci) => (
              <div key={ci} className="flex items-center gap-2">
                <input type="radio" checked={q.correct === ci} onChange={() => updateQ(i, { correct: ci })} />
                <TextInput value={c} onChange={(e) => updateChoice(i, ci, e.target.value)} placeholder={`Réponse ${ci + 1}`} />
              </div>
            ))}
          </div>
        ))}
      </div>
      <Btn variant="outline" className="w-full" onClick={() => setQuestions([...questions, { q: "", choices: ["", "", ""], correct: 0 }])}>
        <Plus className="h-4 w-4" /> Ajouter une question
      </Btn>
      <Btn className="w-full" onClick={() => title.trim() && questions.every((q) => q.q.trim()) && onSave({ subject, chapter, title, questions })}>
        Enregistrer le quiz
      </Btn>
    </div>
  );
}
function StudyMode({ data, onExit }) {
  const [i, setI] = useState(0);
  const s = data.sheets[i];
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold" style={{ color: C.ink, fontFamily: "Georgia, serif" }}>Révision : {data.subject}</h1>
        <Btn variant="ghost" onClick={onExit}><X className="h-4 w-4" /> Quitter</Btn>
      </div>
      <Card className="p-6">
        <Chip subject={data.subject} />
        <h2 className="mt-3 text-xl font-semibold" style={{ color: C.ink }}>{s.title}</h2>
        <p className="mt-3 whitespace-pre-line text-sm leading-relaxed" style={{ color: C.ink }}>{s.content}</p>
      </Card>
      <div className="flex items-center justify-between">
        <Btn variant="outline" onClick={() => setI(Math.max(0, i - 1))}>Précédent</Btn>
        <span className="text-sm" style={{ color: C.inkSoft }}>{i + 1} / {data.sheets.length}</span>
        <Btn onClick={() => setI(Math.min(data.sheets.length - 1, i + 1))}>Suivant</Btn>
      </div>
    </div>
  );
}
function QuizPlay({ quiz, onExit }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const q = quiz.questions[i];

  function choose(ci) {
    if (picked !== null) return;
    setPicked(ci);
    if (ci === q.correct) setScore((s) => s + 1);
  }
  function next() {
    if (i + 1 >= quiz.questions.length) setDone(true);
    else { setI(i + 1); setPicked(null); }
  }

  if (done) {
    return (
      <div className="space-y-4 text-center py-10">
        <Award className="h-10 w-10 mx-auto" style={{ color: C.gold }} />
        <h1 className="text-2xl font-bold" style={{ color: C.ink, fontFamily: "Georgia, serif" }}>Score : {score}/{quiz.questions.length}</h1>
        <Btn onClick={onExit}>Retour aux fiches</Btn>
      </div>
    );
  }
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold" style={{ color: C.ink, fontFamily: "Georgia, serif" }}>Quiz : {quiz.title}</h1>
        <Btn variant="ghost" onClick={onExit}><X className="h-4 w-4" /> Quitter</Btn>
      </div>
      <p className="text-xs" style={{ color: C.inkSoft }}>Question {i + 1} / {quiz.questions.length}</p>
      <Card className="p-6 space-y-3">
        <h2 className="font-semibold" style={{ color: C.ink }}>{q.q}</h2>
        {q.choices.map((c, ci) => {
          let style = { borderColor: C.line, color: C.ink };
          if (picked !== null) {
            if (ci === q.correct) style = { borderColor: C.board, background: "#E3E9E1", color: C.board };
            else if (ci === picked) style = { borderColor: C.coral, background: "#F3E2DA", color: C.coral };
          }
          return (
            <button key={ci} onClick={() => choose(ci)} className="w-full text-left rounded-lg border px-3 py-2.5 text-sm transition-colors" style={style}>
              {c}
            </button>
          );
        })}
      </Card>
      {picked !== null && <Btn className="w-full" onClick={next}>{i + 1 >= quiz.questions.length ? "Voir le score" : "Question suivante"}</Btn>}
    </div>
  );
}

/* ---------- Focus ---------- */
const POMO_DEFAULTS = { work: 25, short: 5, long: 15, cycles: 4 };
const PHASE_LABEL = { work: "Travail", short: "Pause courte", long: "Pause longue" };
function playBeep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [0, 0.3, 0.6].forEach((delay) => {
      const osc = ctx.createOscillator(); const gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      osc.frequency.value = delay === 0.6 ? 1000 : 800;
      gain.gain.setValueAtTime(0.3, ctx.currentTime + delay);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + delay + 0.3);
      osc.start(ctx.currentTime + delay); osc.stop(ctx.currentTime + delay + 0.3);
    });
  } catch (e) {}
}
function Focus_({ sessions, setSessions }) {
  const [settings, setSettings] = useState(POMO_DEFAULTS);
  const [showSettings, setShowSettings] = useState(false);
  const [subject, setSubject] = useState(SUBJECTS[0]);
  const [task, setTask] = useState("");
  const [phase, setPhase] = useState("work");
  const [secondsLeft, setSecondsLeft] = useState(POMO_DEFAULTS.work * 60);
  const [running, setRunning] = useState(false);
  const [cycle, setCycle] = useState(0);
  const ref = useRef(null);

  useEffect(() => {
    if (!running) return;
    ref.current = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) { onComplete(); return 0; }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(ref.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  function onComplete() {
    playBeep();
    setRunning(false);
    if (phase === "work") {
      setSessions((prev) => [{ id: uid(), subject, task, minutes: settings.work, date: new Date().toISOString() }, ...prev]);
      setTask("");
      const nc = cycle + 1; setCycle(nc);
      const nextPhase = nc % settings.cycles === 0 ? "long" : "short";
      setPhase(nextPhase);
      setSecondsLeft((nextPhase === "long" ? settings.long : settings.short) * 60);
    } else {
      setPhase("work");
      setSecondsLeft(settings.work * 60);
    }
  }
  function reset() { setRunning(false); setPhase("work"); setSecondsLeft(settings.work * 60); setCycle(0); }
  function applySettings() { setShowSettings(false); if (!running) { setPhase("work"); setSecondsLeft(settings.work * 60); } }

  const total = phase === "work" ? settings.work : phase === "short" ? settings.short : settings.long;
  const progress = 1 - secondsLeft / (total * 60);
  const circumference = 2 * Math.PI * 110;
  const offset = circumference * (1 - progress);

  const today = new Date().toISOString().slice(0, 10);
  const weekAgo = isoDaysFromNow(-7);
  const todayMin = sessions.filter((s) => s.date.slice(0, 10) === today).reduce((a, s) => a + s.minutes, 0);
  const weekMin = sessions.filter((s) => s.date.slice(0, 10) >= weekAgo).reduce((a, s) => a + s.minutes, 0);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-bold" style={{ color: C.ink, fontFamily: "Georgia, serif" }}>Focus</h1>
        <p className="mt-1" style={{ color: C.inkSoft }}>Concentre-toi avec la méthode Pomodoro.</p>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="p-6 flex flex-col items-center">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-sm font-semibold" style={{ color: phase === "work" ? C.board : C.gold }}>{PHASE_LABEL[phase]}</span>
            {phase === "work" && cycle > 0 && <span className="text-xs" style={{ color: C.inkSoft }}>· Cycle {cycle + 1}</span>}
          </div>
          <div className="relative w-56 h-56 my-3">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 240 240">
              <circle cx="120" cy="120" r="110" fill="none" strokeWidth="12" stroke={C.paperDeep} />
              <circle cx="120" cy="120" r="110" fill="none" strokeWidth="12" stroke={C.board} strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round" style={{ transition: "stroke-dashoffset 1s linear" }} />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-bold font-mono" style={{ color: C.ink }}>{pad(Math.floor(secondsLeft / 60))}:{pad(secondsLeft % 60)}</span>
              <span className="text-xs mt-1" style={{ color: C.inkSoft }}>{running ? "En cours…" : "En pause"}</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => setRunning((r) => !r)} className="rounded-full w-12 h-12 flex items-center justify-center" style={{ background: C.board, color: C.chalk }}>
              {running ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 ml-0.5" />}
            </button>
            <button onClick={reset} className="rounded-full w-10 h-10 flex items-center justify-center border" style={{ borderColor: C.line, color: C.inkSoft }}><RotateCcw className="h-4 w-4" /></button>
            <button onClick={() => setShowSettings((s) => !s)} className="rounded-full w-10 h-10 flex items-center justify-center border" style={{ borderColor: C.line, color: C.inkSoft }}><Settings className="h-4 w-4" /></button>
          </div>

          {showSettings ? (
            <div className="w-full mt-5 space-y-2.5 p-3 rounded-lg" style={{ background: C.paperDeep }}>
              <Field label="Durée travail (min)"><TextInput type="number" min="1" value={settings.work} onChange={(e) => setSettings({ ...settings, work: +e.target.value })} /></Field>
              <div className="grid grid-cols-3 gap-2">
                <Field label="Pause courte"><TextInput type="number" min="1" value={settings.short} onChange={(e) => setSettings({ ...settings, short: +e.target.value })} /></Field>
                <Field label="Pause longue"><TextInput type="number" min="1" value={settings.long} onChange={(e) => setSettings({ ...settings, long: +e.target.value })} /></Field>
                <Field label="Cycles"><TextInput type="number" min="1" value={settings.cycles} onChange={(e) => setSettings({ ...settings, cycles: +e.target.value })} /></Field>
              </div>
              <Btn className="w-full" onClick={applySettings}>Appliquer</Btn>
            </div>
          ) : phase === "work" && (
            <div className="w-full mt-5 space-y-2">
              <Field label="Matière"><Select value={subject} onChange={(e) => setSubject(e.target.value)}>{SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}</Select></Field>
              <Field label="Tâche (optionnel)"><TextInput value={task} onChange={(e) => setTask(e.target.value)} placeholder="Ex : Réviser les fonctions" /></Field>
            </div>
          )}
        </Card>

        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Card className="p-4"><p className="text-xs" style={{ color: C.inkSoft }}>Aujourd'hui</p><p className="mt-1 text-2xl font-bold" style={{ color: C.board }}>{todayMin}<span className="text-sm" style={{ color: C.inkSoft }}> min</span></p></Card>
            <Card className="p-4"><p className="text-xs" style={{ color: C.inkSoft }}>Cette semaine</p><p className="mt-1 text-2xl font-bold" style={{ color: C.board }}>{weekMin}<span className="text-sm" style={{ color: C.inkSoft }}> min</span></p></Card>
          </div>
          <Card className="p-4">
            <h2 className="text-sm font-semibold flex items-center gap-2 mb-3" style={{ color: C.ink }}><Clock className="h-4 w-4" style={{ color: C.board }} /> Historique</h2>
            {sessions.length === 0 ? <Empty icon={Timer} label="Aucune session pour l'instant." /> : (
              <div className="space-y-1.5 max-h-72 overflow-y-auto">
                {sessions.map((s) => {
                  const col = subjectColor(s.subject);
                  return (
                    <div key={s.id} className="flex items-center gap-3 p-2 rounded-lg">
                      <span className="h-2 w-2 rounded-full" style={{ background: col.dot }} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate" style={{ color: C.ink }}>{s.subject}{s.task ? ` — ${s.task}` : ""}</p>
                        <p className="text-xs" style={{ color: C.inkSoft }}>{new Date(s.date).toLocaleDateString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</p>
                      </div>
                      <span className="text-sm font-semibold" style={{ color: C.ink }}>{s.minutes} min</span>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

/* ---------- App ---------- */
const TABS = [
  { key: "home", label: "Accueil", icon: Home },
  { key: "schedule", label: "Cours", icon: Calendar },
  { key: "grades", label: "Notes", icon: GraduationCap },
  { key: "revision", label: "Fiches", icon: BookOpen },
  { key: "focus", label: "Focus", icon: Timer },
];
export default function App() {
  const [tab, setTab] = useState("home");
  const [navOpen, setNavOpen] = useState(false);
  const [courses, setCourses] = useState(seedCourses);
  const [homework, setHomework] = useState(seedHomework);
  const [grades, setGrades] = useState(seedGrades);
  const [sheets, setSheets] = useState(seedSheets);
  const [quizzes, setQuizzes] = useState(seedQuizzes);
  const [sessions, setSessions] = useState([]);

  return (
    <div className="min-h-screen w-full flex" style={{ background: C.paper }}>
      {/* sidebar (desktop) */}
      <aside className="hidden md:flex w-56 shrink-0 flex-col p-5 border-r" style={{ borderColor: C.line }}>
        <div className="mb-8">
          <p className="text-xs tracking-widest uppercase" style={{ color: C.inkSoft }}>Mon Espace</p>
          <p className="text-xl font-bold" style={{ color: C.ink, fontFamily: "Georgia, serif" }}>Élève</p>
        </div>
        <nav className="space-y-1">
          {TABS.map(({ key, label, icon: Icon }) => (
            <button key={key} onClick={() => setTab(key)} className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors"
              style={{ background: tab === key ? C.board : "transparent", color: tab === key ? C.chalk : C.inkSoft }}>
              <Icon className="h-4 w-4" /> {label}
            </button>
          ))}
        </nav>
      </aside>

      {/* mobile top bar */}
      <div className="md:hidden fixed top-0 inset-x-0 z-40 flex items-center justify-between px-4 py-3 border-b" style={{ background: C.paper, borderColor: C.line }}>
        <p className="font-bold" style={{ color: C.ink, fontFamily: "Georgia, serif" }}>Mon Espace Élève</p>
        <button onClick={() => setNavOpen((v) => !v)}><Menu className="h-5 w-5" style={{ color: C.ink }} /></button>
      </div>
      {navOpen && (
        <div className="md:hidden fixed top-12 inset-x-0 z-40 border-b p-2 flex gap-2 overflow-x-auto" style={{ background: C.paper, borderColor: C.line }}>
          {TABS.map(({ key, label, icon: Icon }) => (
            <button key={key} onClick={() => { setTab(key); setNavOpen(false); }} className="shrink-0 flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium"
              style={{ background: tab === key ? C.board : C.paperDeep, color: tab === key ? C.chalk : C.inkSoft }}>
              <Icon className="h-3.5 w-3.5" /> {label}
            </button>
          ))}
        </div>
      )}

      <main className="flex-1 p-5 md:p-8 pt-16 md:pt-8 max-w-4xl mx-auto w-full">
        {tab === "home" && <Home_ courses={courses} homework={homework} setTab={setTab} />}
        {tab === "schedule" && <Schedule_ courses={courses} setCourses={setCourses} homework={homework} setHomework={setHomework} />}
        {tab === "grades" && <Grades_ grades={grades} setGrades={setGrades} />}
        {tab === "revision" && <Revision_ sheets={sheets} setSheets={setSheets} quizzes={quizzes} setQuizzes={setQuizzes} />}
        {tab === "focus" && <Focus_ sessions={sessions} setSessions={setSessions} />}
      </main>
    </div>
  );
}
