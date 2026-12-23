"use strict";
const $ = (s) => document.querySelector(s),
  $$ = (s) => Array.from(document.querySelectorAll(s));
const KEY = "devpath-v1",
  MIGRATION = "devpath-v1-before-v3";
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
const levels = [
  "Nicht begonnen",
  "Gelernt",
  "Verstanden",
  "Selbstständig angewendet",
  "Übertragen",
  "Sicher gemeistert",
];
const levelDescriptions = [
  "Noch nicht bearbeitet.",
  "Lektion oder Erklärung bearbeitet.",
  "In eigenen Worten erklären.",
  "Ohne Lösung oder KI reproduzieren.",
  "Auf eine neue Anforderung übertragen.",
  "Debuggen, Alternativen begründen und später erneut prüfen.",
];
const labels = {
  dashboard: "Heute",
  roadmap: "Roadmap",
  projects: "Projekte",
  plan: "Lernplan",
  skills: "Skills",
  resources: "Ressourcen",
  progress: "Fortschritt",
  settings: "Einstellungen",
};
const navDivider = (k) => (k === "skills" ? '<span class="nav-divider">Mehr</span>' : "");
const weekGoal = () => state.dailyMinutes * 5;
const weekly = [
  ["Montag", "Neues Konzept + Übungen"],
  ["Dienstag", "Übungen aus dem Gedächtnis"],
  ["Mittwoch", "Eigenes Projekt"],
  ["Donnerstag", "Computer Science / Logik"],
  ["Freitag", "Projekt + Debugging"],
  ["Samstag", "Optional: Projekt oder freie Vertiefung"],
  ["Sonntag", "Optional: Review + Retrieval Test"],
];
const todayIndex = () => (new Date().getDay() + 6) % 7;
// Mittwoch, Freitag und Samstag stehen Projekte an.
const isProjectDay = () => [2, 4, 5].includes(todayIndex());
const paths = {
  dashboard: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  roadmap: "M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z M9 3v15 M15 6v15",
  skills:
    "M9.5 4a3 3 0 0 0-5.3 2 4 4 0 0 0-1.6 6.7 4 4 0 0 0 2.8 6.6A3 3 0 0 0 12 20V7a3 3 0 0 0-2.5-3z M14.5 4a3 3 0 0 1 5.3 2 4 4 0 0 1 1.6 6.7 4 4 0 0 1-2.8 6.6A3 3 0 0 1 12 20V7a3 3 0 0 1 2.5-3z M4 10h3 M17 10h3 M7 15l3 2 M17 15l-3 2",
  projects: "M3 7h7l2 2h9v12H3z M3 7V4h7l2 3h8v2",
  resources: "M12 6C8 3 5 4 3 5v15c3-1 6-1 9 2 3-3 6-3 9-2V5c-2-1-5-2-9 1z M12 6v16",
  plan: "M3 6h18v15H3z M7 3v6 M17 3v6 M3 11h18 M7 15h3 M14 15h3 M7 18h3",
  progress: "M4 20V10 M10 20V4 M16 20v-7 M22 20H2",
  settings:
    "M12 2l2 3 3-1 3 3-1 3 3 2-3 2 1 3-3 3-3-1-2 3-2-3-3 1-3-3 1-3-3-2 3-2-1-3 3-3 3 1 2-3z M12 9a3 3 0 1 0 0 6 3 3 0 1 0 0-6",
  menu: "M4 6h16M4 12h16M4 18h16",
  list: "M8 6h13M8 12h13M8 18h13 M3 6h.01 M3 12h.01 M3 18h.01",
  search: "M10.5 3a7.5 7.5 0 1 0 0 15 7.5 7.5 0 1 0 0-15z M16 16l5 5",
  plus: "M12 5v14 M5 12h14",
  chev: "m9 6 6 6-6 6",
  down: "m6 9 6 6 6-6",
  close: "M6 6l12 12M18 6 6 18",
  check: "m5 12 4 4L19 6",
  book: "M4 4h16v16H4 M8 4v16 M8 8h8",
  code: "m8 6-6 6 6 6 M16 6l6 6-6 6 M14 4l-4 16",
  play: "m8 5 12 7-12 7V5z",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 7v5l3 2",
  flag: "M5 21V4 M5 4h12l-2 4 2 4H5",
  note: "M4 4h16v12l-4 4H4z M16 20v-4h4 M8 9h8 M8 13h5",
  sun: "M12 8a4 4 0 1 0 0 8 4 4 0 1 0 0-8z M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2",
  moon: "M20 15a9 9 0 0 1-11-11 9 9 0 1 0 11 11z",
  download: "M12 3v12m-5-5 5 5 5-5 M4 16v5h16v-5",
  upload: "M12 15V3m-5 5 5-5 5 5 M4 16v5h16v-5",
  external: "M14 4h6v6 M20 4l-9 9 M17 13v7H4V7h7",
  edit: "M4 20l5-1 11-11-5-5L4 14z M13 5l5 5",
  trash: "M4 7h16 M9 7V4h6v3 M6 7l1 14h10l1-14 M10 10v7 M14 10v7",
  info: "M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18z M12 11v5 M12 7h.01",
};
const icon = (n) =>
  '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="' +
  (paths[n] || paths.info) +
  '"/></svg>';
const btn = (label, action, klass = "secondary", ico = "", attrs = "") =>
  '<button type="button" class="btn ' +
  klass +
  '" data-action="' +
  action +
  '" ' +
  attrs +
  ">" +
  (ico ? icon(ico) : "") +
  "<span>" +
  esc(label) +
  "</span></button>";
const tag = (label, cls = "") => '<span class="tag ' + cls + '">' + esc(label) + "</span>";
const chev = () => '<span class="chev">' + icon("chev") + "</span>";
const moduleGroups = (id) => topicGroups.filter((g) => g.module === id);
const groupMap = new Map(topicGroups.map((g) => [g.id, g]));
const legacy = stages.flatMap((s) => s.modules);
const allObjectiveIds = new Set(topicGroups.flatMap((g) => g.objectives.map((o) => o.id)));
const defaultState = () => ({
  version: 3,
  requirements: {},
  finalChecks: {},
  evidence: {},
  reviewHistory: {},
  dailyMinutes: 60,
  sessionPlan: {},
  lastBackup: null,
  checks: {},
  mastery: {},
  topicMastery: {},
  projects: {},
  projectChecks: {},
  sessions: [],
  theme: "light",
  notes: {},
  review: {},
  custom: {},
  lastTopic: null,
});
const obj = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : {});
const cleanText = (v, n) => (typeof v === "string" ? v.slice(0, n) : "");
const dateStr = (d) =>
  [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join(
    "-",
  );
const validDate = (d) => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d);
const between = (n, a, b) => Number.isInteger(n) && n >= a && n <= b;
const uid = () =>
  globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2);
function normalize(raw) {
  const s = defaultState(),
    x = obj(raw);
  s.theme = x.theme === "dark" ? "dark" : "light";
  for (const g of topicGroups) {
    const custom = Array.isArray(obj(x.custom)[g.id]) ? x.custom[g.id] : [];
    s.custom[g.id] = custom
      .filter(
        (o) =>
          o &&
          typeof o.id === "string" &&
          /^custom-[a-zA-Z0-9-]+$/.test(o.id) &&
          typeof o.title === "string" &&
          o.title.trim(),
      )
      .slice(0, 100)
      .map((o) => ({ id: o.id, title: cleanText(o.title, 200) }))
      .filter((o, i, a) => a.findIndex((z) => z.id === o.id) === i);
    if (between(obj(x.topicMastery)[g.id], 0, 5)) s.topicMastery[g.id] = x.topicMastery[g.id];
    if (typeof obj(x.notes)[g.id] === "string") s.notes[g.id] = cleanText(x.notes[g.id], 10000);
    if (validDate(obj(x.review)[g.id])) s.review[g.id] = x.review[g.id];
  }
  const validIds = new Set([
    ...allObjectiveIds,
    ...Object.values(s.custom)
      .flat()
      .map((x) => x.id),
  ]);
  for (const k of validIds) if (obj(x.checks)[k] === true) s.checks[k] = true;
  for (const m of legacy) if (between(obj(x.mastery)[m[0]], 0, 5)) s.mastery[m[0]] = x.mastery[m[0]];
  for (let i = 0; i < projects.length; i++) {
    const v = obj(x.projects)[i];
    if (["todo", "doing", "done"].includes(v)) s.projects[i] = v;
    const milestones = projectDetails[i][3].split(";");
    milestones.forEach((_, n) => {
      if (obj(x.projectChecks)[i + ":" + n] === true) s.projectChecks[i + ":" + n] = true;
    });
  }
  if (Array.isArray(x.sessions))
    s.sessions = x.sessions
      .filter(
        (v) =>
          v &&
          typeof v.id === "string" &&
          typeof v.topic === "string" &&
          validDate(v.date) &&
          between(v.minutes, 1, 1440),
      )
      .map((v) => ({
        id: cleanText(v.id, 100),
        topic: cleanText(v.topic, 120),
        date: v.date,
        minutes: v.minutes,
      }));
  if (groupMap.has(x.lastTopic)) s.lastTopic = x.lastTopic;
  for (const b of briefs) {
    for (let j = 0; j < b.requirements.length; j++) {
      let k = b.id + ":" + j;
      if (obj(x.requirements)[k] === true) s.requirements[k] = true;
    }
    if (obj(x.finalChecks)[b.id] === true) s.finalChecks[b.id] = true;
  }
  for (const g of topicGroups) {
    const e = obj(x.evidence)[g.id];
    if (Array.isArray(e))
      s.evidence[g.id] = e
        .filter((v) => v && between(v.level, 1, 5) && validDate(v.date) && typeof v.note === "string")
        .slice(-100)
        .map((v) => ({ level: v.level, date: v.date, note: cleanText(v.note, 1000) }));
    const h = obj(x.reviewHistory)[g.id];
    if (h && between(h.count, 0, 100) && validDate(h.date))
      s.reviewHistory[g.id] = { count: h.count, date: h.date };
  }
  if (between(x.dailyMinutes, 15, 180)) s.dailyMinutes = x.dailyMinutes;
  if (x.sessionPlan && validDate(x.sessionPlan.date) && groupMap.has(x.sessionPlan.topic))
    s.sessionPlan = {
      date: x.sessionPlan.date,
      topic: x.sessionPlan.topic,
      done: Array.isArray(x.sessionPlan.done) ? x.sessionPlan.done.filter((n) => between(n, 0, 3)) : [],
      logged: x.sessionPlan.logged === true,
    };
  if (validDate(x.lastBackup)) s.lastBackup = x.lastBackup;
  return s;
}
let state = defaultState(),
  storageWarning = false,
  storageBlocked = false;
try {
  const old = localStorage.getItem(KEY);
  if (old) {
    const raw = JSON.parse(old);
    state = normalize(raw);
    if (raw.version !== 3 && !localStorage.getItem(MIGRATION)) localStorage.setItem(MIGRATION, old);
  }
} catch {
  storageWarning = true;
  storageBlocked = true;
}
function save() {
  if (storageBlocked) {
    toast(
      "Speichern pausiert: Originaldaten konnten nicht gelesen werden. Stelle ein gültiges Backup wieder her.",
    );
    return false;
  }
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    return true;
  } catch {
    toast("Lokales Speichern fehlgeschlagen. Exportiere ein Backup.");
    return false;
  }
}
let toastTimer;
function toast(message) {
  $("#toast").textContent = message;
  $("#toast").classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("#toast").classList.remove("show"), 2400);
}
const groupsForModule = (m) => topicGroups.filter((g) => g.module === m);
const objectives = (g) => [...g.objectives, ...(state.custom[g.id] || [])];
const groupsForKey = (k) =>
  k === "all"
    ? topicGroups
    : k.startsWith("p:")
      ? topicGroups.filter((g) => g.phase === Number(k.slice(2)))
      : k.startsWith("m:")
        ? groupsForModule(k.slice(2))
        : k.startsWith("g:")
          ? [groupMap.get(k.slice(2))].filter(Boolean)
          : [];
function stats(gs) {
  const all = gs.flatMap(objectives),
    n = all.filter((o) => state.checks[o.id]).length;
  return { n, t: all.length, p: all.length ? Math.round((n / all.length) * 100) : 0 };
}
const stat = (k) => stats(groupsForKey(k));
const progressBar = (k) =>
  '<div class="progress" role="progressbar" aria-label="Lernziele abgeschlossen" aria-valuenow="' +
  stat(k).p +
  '" aria-valuemin="0" aria-valuemax="100" data-progress-root="' +
  k +
  '"><span data-progress-bar="' +
  k +
  '" style="width:' +
  stat(k).p +
  '%"></span></div>';
const count = (k) => '<span class="count" data-count="' + k + '">' + stat(k).n + "/" + stat(k).t + "</span>";
// Ein Modul-Level ist der abgerundete Durchschnitt seiner Themen.
const level = (scope, id) => {
  if (scope === "g") return Number(state.topicMastery[id] || 0);
  const groups = groupsForModule(id);
  if (!groups.length) return 0;
  return Math.floor(groups.reduce((sum, g) => sum + level("g", g.id), 0) / groups.length);
};
const levelDisplay = (scope, id) => {
  const text = level(scope, id) + " · " + esc(levels[level(scope, id)]);
  if (scope === "m") return '<span class="tag neutral" title="Durchschnitt der Themen">' + text + "</span>";
  return (
    '<button type="button" class="btn secondary selectbtn skill-level" data-levelscope="g" data-levelid="' +
    id +
    '"><span>' +
    text +
    "</span>" +
    icon("down") +
    "</button>"
  );
};
const masteryBar = (scope, id) =>
  '<div class="mastery-bar" aria-hidden="true">' +
  [1, 2, 3, 4, 5]
    .map((i) => '<span class="' + (i <= level(scope, id) ? "filled" : "") + '"></span>')
    .join("") +
  "</div>";
function moduleName(id) {
  return moduleIndex.get(id)?.m[1] || id;
}
function firstGroup(id) {
  return groupsForModule(id)[0];
}
function nextGroup() {
  const last = groupMap.get(state.lastTopic);
  if (last && stats([last]).p < 100) return last;
  if (last) {
    const i = topicGroups.indexOf(last);
    const later = topicGroups.slice(i + 1).find((g) => stats([g]).p < 100);
    if (later) return later;
  }
  return (
    groupsForModule("css").find((g) => stats([g]).p < 100) ||
    topicGroups.find((g) => stats([g]).p < 100) ||
    topicGroups[0]
  );
}
const fmt = (n) =>
  n >= 60 ? Math.floor(n / 60) + " h" + (n % 60 ? " " + (n % 60) + " min" : "") : n + " min";
function weekDays() {
  const now = new Date(),
    start = new Date(now);
  start.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return dateStr(d);
  });
}
function weekMinutes() {
  return state.sessions.filter((s) => weekDays().includes(s.date)).reduce((a, s) => a + s.minutes, 0);
}
const reviews = () =>
  topicGroups.filter((g) => state.review[g.id] && state.review[g.id] <= dateStr(new Date()));
const pageHead = (title, desc, extra = "") =>
  '<div class="page-head"><div class="grow"><h1>' +
  esc(title) +
  "</h1><p>" +
  esc(desc) +
  "</p></div>" +
  extra +
  "</div>";
const section = (label, extra = "") =>
  '<div class="section-head"><h2>' + esc(label) + "</h2>" + extra + "</div>";
const routeLink = (label, dest, klass = "secondary", ico = "") =>
  btn(label, "go", klass, ico, 'data-dest="' + esc(dest) + '"');
const topicLink = (g, label = "Zum Lernen", klass = "secondary") =>
  btn(label, "learn", klass, "play", 'data-id="' + g.id + '"');
let opened = new Set([
  "phase-" + nextGroup().phase,
  "module-" + nextGroup().module,
  "topic-" + nextGroup().id,
]);
let routePage = "dashboard",
  roadSearch = "",
  roadFilter = "all",
  skillSearch = "",
  resourceSearch = "",
  resourceFilter = "all",
  projectSearch = "",
  projectFilter = "all";
function updateCounts() {
  $$("[data-count]").forEach((el) => {
    const p = stat(el.dataset.count);
    el.textContent = p.n + "/" + p.t;
  });
  $$("[data-progress-bar]").forEach((el) => (el.style.width = stat(el.dataset.progressBar).p + "%"));
  $$("[data-progress-root]").forEach((el) =>
    el.setAttribute("aria-valuenow", stat(el.dataset.progressRoot).p),
  );
  $$("[data-percent]").forEach((el) => (el.textContent = stat(el.dataset.percent).p + " %"));
}
function navigate(dest) {
  if (location.hash === "#" + dest) {
    render();
    return;
  }
  location.hash = dest;
}
function openAncestors(id) {
  const el = document.getElementById(id);
  if (!el) return;
  let cur = el;
  while (cur) {
    if (cur.tagName === "DETAILS") {
      cur.open = true;
      if (cur.id) opened.add(cur.id);
    }
    cur = cur.parentElement;
  }
  requestAnimationFrame(() => {
    el.scrollIntoView({
      block: "start",
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
    el.classList.add("highlight");
    setTimeout(() => el.classList.remove("highlight"), 1400);
  });
}
function rememberTopic(g) {
  if (groupMap.has(g)) {
    state.lastTopic = g;
    save();
  }
}
function learn(id) {
  const g = groupMap.get(id);
  if (!g) return;
  roadSearch = "";
  roadFilter = "all";
  opened.add("phase-" + g.phase);
  opened.add("module-" + g.module);
  opened.add("topic-" + g.id);
  closeModal();
  navigate("roadmap/topic-" + id);
}
function resourceButton(id) {
  const r = catalog[id];
  if (!r) return "";
  return (
    '<button type="button" class="resource-row" data-action="resource" data-id="' +
    id +
    '">' +
    icon(r.type.includes("Buch") ? "book" : "resources") +
    '<span class="grow"><span class="resource-title">' +
    esc(r.name) +
    '</span><span class="meta" style="display:block">' +
    esc(r.role) +
    " · " +
    esc(r.type) +
    "</span></span>" +
    icon("chev") +
    "</button>"
  );
}
function groupChecklist(g) {
  return objectives(g)
    .map(
      (o) =>
        '<div class="checkrow ' +
        (state.checks[o.id] ? "done" : "") +
        '"><label><input type="checkbox" data-check="' +
        esc(o.id) +
        '" ' +
        (state.checks[o.id] ? "checked" : "") +
        '><span class="checktext">' +
        esc(o.title) +
        "</span></label>" +
        (o.id.startsWith("custom-")
          ? '<button type="button" class="btn flat small" data-action="edit-objective" data-id="' +
            g.id +
            '" data-objective="' +
            esc(o.id) +
            '" aria-label="Lernziel bearbeiten">' +
            icon("edit") +
            "</button>"
          : "") +
        "</div>",
    )
    .join("");
}
function topicCard(g, force = false) {
  let meta = moduleMeta[g.module];
  const id = "topic-" + g.id,
    open = force || opened.has(id);
  return (
    '<details class="topic" id="' +
    id +
    '" data-detail="' +
    id +
    '" ' +
    (open ? "open" : "") +
    "><summary>" +
    chev() +
    '<div class="grow"><h3>' +
    esc(g.title) +
    '</h3><span class="meta topic-summary-meta">Level ' +
    level("g", g.id) +
    "/5" +
    (state.review[g.id] ? " · Wiederholung " + esc(state.review[g.id]) : "") +
    "</span></div>" +
    count("g:" + g.id) +
    '</summary><div class="topic-body"><p class="description">' +
    esc(g.description) +
    '</p><div class="row wrap gap8">' +
    tag("Voraussetzung: " + (topicPrereq[g.id] || meta[1]), "neutral") +
    tag("Ziel: Level 3", "neutral") +
    '</div><div><div class="row between"><h4>Lernziele</h4>' +
    btn("Hinzufügen", "add-objective", "flat small", "plus", 'data-id="' + g.id + '"') +
    '</div><div class="checklist">' +
    groupChecklist(g) +
    "</div>" +
    progressBar("g:" + g.id) +
    '</div><div class="inline-panel assessment"><b>Übung</b><p>' +
    esc(g.exercise) +
    "</p><b>Verständnisprüfung</b><p>" +
    esc(g.assessment) +
    '</p><span class="meta">Dokumentation erlaubt. Erst selbst lösen, KI anschließend als Review.</span></div><details class="hint" id="more-' +
    g.id +
    '" data-detail="more-' +
    g.id +
    '" ' +
    (opened.has("more-" + g.id) ? "open" : "") +
    '><summary>Ressourcen, Projekte & Niveau</summary><div class="stack"><div><h4>Passende Ressourcen</h4>' +
    (g.resources.length
      ? '<div class="resource-links">' + g.resources.map(resourceButton).join("") + "</div>"
      : '<p class="meta">Eigene Recherche und Notizen genügen für diesen Abschnitt.</p>') +
    "</div>" +
    topicExtras(g) +
    '<div><div class="row between mastery-row"><h4>Dein Kompetenzniveau</h4>' +
    levelDisplay("g", g.id) +
    "</div>" +
    masteryBar("g", g.id) +
    '<p class="tiny">Checklisten sind Lernfortschritt; Level 3–5 müssen durch eigene Praxis nachgewiesen werden.</p></div></div></details><details class="inline-panel"><summary class="row between"><h4>Notizen & Wiederholung</h4>' +
    icon("down") +
    '</summary><div class="stack" style="margin-top:10px"><label class="field">Deine Notizen<textarea class="detail-note" data-note="' +
    g.id +
    '" placeholder="Was habe ich verstanden? Was muss ich wiederholen?">' +
    esc(state.notes[g.id] || "") +
    '</textarea></label><div class="topic-actions">' +
    btn(
      state.review[g.id] ? "Wiederholung ändern" : "Wiederholung planen",
      "review",
      "secondary",
      "flag",
      'data-id="' + g.id + '"',
    ) +
    (state.review[g.id] ? btn("Erledigt", "clear-review", "flat", "check", 'data-id="' + g.id + '"') : "") +
    '</div></div></details><div class="topic-actions">' +
    btn("Hier weiterlernen", "remember", "primary small", "play", 'data-id="' + g.id + '"') +
    routeLink("Skill ansehen", "skills/skill-" + g.module, "flat small", "skills") +
    "</div></div></details>"
  );
}
function moduleCard(m, groups, force = false) {
  const id = "module-" + m[0],
    k = "m:" + m[0],
    meta = moduleMeta[m[0]];
  return (
    '<details class="module" id="' +
    id +
    '" data-detail="' +
    id +
    '" ' +
    (force || opened.has(id) ? "open" : "") +
    "><summary>" +
    chev() +
    '<div class="grow"><h3>' +
    esc(m[1]) +
    '</h3><span class="meta">' +
    esc(m[2]) +
    "</span></div>" +
    count(k) +
    '</summary><div class="module-body"><div class="module-summary"><p class="muted" style="font-size:.9rem">' +
    esc(meta[0]) +
    " · Voraussetzung: " +
    esc(meta[1]) +
    "</p>" +
    progressBar(k) +
    "</div>" +
    groups.map((g) => topicCard(g, false)).join("") +
    "</div></details>"
  );
}
function phaseCard(s, i, ms, force) {
  const id = "phase-" + i;
  return (
    '<details class="phase" id="' +
    id +
    '" data-detail="' +
    id +
    '" ' +
    (force || opened.has(id) ? "open" : "") +
    "><summary>" +
    chev() +
    '<div class="phase-title"><h2>' +
    esc(s.title) +
    '</h2><span class="meta">' +
    esc(s.age) +
    "</span>" +
    progressBar("p:" + i) +
    "</div>" +
    count("p:" + i) +
    '</summary><div class="phase-body"><div class="row wrap">' +
    tag(s.hours, "neutral") +
    '</div><p class="phase-goal">' +
    esc(s.goal) +
    "</p>" +
    ms.map((x) => moduleCard(x.m, x.groups, force)).join("") +
    "</div></details>"
  );
}
const searchBar = (id, value, placeholder) =>
  '<div class="searchbox">' +
  icon("search") +
  '<input type="search" id="' +
  id +
  '" value="' +
  esc(value) +
  '" placeholder="' +
  esc(placeholder) +
  '" aria-label="' +
  esc(placeholder) +
  '"></div>';
const filterBar = (pairs, active, target) =>
  '<div class="filterbar" aria-label="Filter">' +
  pairs
    .map(
      ([v, t]) =>
        '<button type="button" class="btn secondary ' +
        (active === v ? "selected" : "") +
        '" aria-pressed="' +
        (active === v) +
        '" data-action="filter" data-filter="' +
        target +
        '" data-value="' +
        v +
        '">' +
        esc(t) +
        "</button>",
    )
    .join("") +
  "</div>";
function filterChoice(pairs, active, target) {
  return (
    '<label class="filter-select"><span class="meta">Filter</span><select data-filter-choice="' +
    target +
    '">' +
    pairs
      .map(
        ([v, t]) =>
          '<option value="' + esc(v) + '" ' + (active === v ? "selected" : "") + ">" + esc(t) + "</option>",
      )
      .join("") +
    "</select></label>"
  );
}
function roadResults() {
  const q = roadSearch.trim().toLowerCase();
  return (
    stages
      .map((s, i) => {
        const ms = s.modules
          .map((m) => ({
            m,
            groups: groupsForModule(m[0]).filter((g) => {
              const complete = stats([g]).p === 100;
              return (
                (!q ||
                  [s.title, m[1], g.title, g.description, ...objectives(g).map((o) => o.title)]
                    .join(" ")
                    .toLowerCase()
                    .includes(q)) &&
                (roadFilter === "all" ||
                  (roadFilter === "open" && !complete) ||
                  (roadFilter === "done" && complete) ||
                  (roadFilter === "review" && !!state.review[g.id]))
              );
            }),
          }))
          .filter((x) => x.groups.length);
        return ms.length ? phaseCard(s, i, ms, !!q || roadFilter !== "all") : "";
      })
      .join("") || '<div class="empty">Keine passenden Themen.</div>'
  );
}
function roadmap() {
  return (
    pageHead(
      "Deine Roadmap",
      "Alle Lernphasen in sinnvoller Reihenfolge. Öffne ein Modul, dann das konkrete Thema.",
    ) +
    '<div class="toolbar">' +
    searchBar("road-search", roadSearch, "Themen suchen …") +
    "</div>" +
    filterBar(
      [
        ["all", "Alle"],
        ["open", "Offen"],
        ["done", "Abgeschlossen"],
        ["review", "Wiederholen"],
      ],
      roadFilter,
      "road",
    ) +
    '<div id="road-results">' +
    roadResults() +
    "</div>"
  );
}
function fold(id, title, body, note = "") {
  return (
    '<details class="card plan-collapse" id="' +
    id +
    '" data-detail="' +
    id +
    '" ' +
    (opened.has(id) ? "open" : "") +
    "><summary><h2>" +
    esc(title) +
    "</h2>" +
    (note ? '<span class="meta">' + esc(note) + "</span>" : "") +
    icon("down") +
    "</summary>" +
    body +
    "</details>"
  );
}
function backupReminder() {
  const hasData =
    state.sessions.length || Object.keys(state.checks).length || Object.values(state.notes).some(Boolean);
  const limit = new Date();
  limit.setDate(limit.getDate() - 14);
  if (!hasData || (state.lastBackup && state.lastBackup >= dateStr(limit))) return "";
  return (
    '<div class="card row wrap between reminder"><span class="grow">' +
    (state.lastBackup
      ? "Dein letztes Backup ist älter als zwei Wochen."
      : "Du hast noch kein Backup deines Fortschritts.") +
    "</span>" +
    btn("Jetzt sichern", "export", "secondary small", "download") +
    "</div>"
  );
}
function currentProject() {
  let i = projects.findIndex((_, j) => state.projects[j] === "doing");
  if (i < 0)
    i = projects.findIndex(
      (_, j) => state.projects[j] !== "done" && readiness(j).ready === readiness(j).total,
    );
  return i < 0
    ? Math.max(
        0,
        projects.findIndex((_, j) => state.projects[j] !== "done"),
      )
    : i;
}
function projectToday() {
  const i = currentProject(),
    b = briefs[i],
    next = b.requirements.find((_, j) => !state.requirements[b.id + ":" + j]),
    logged = state.sessions.some((x) => x.date === dateStr(new Date()));
  return (
    '<section class="card stack daily-panel"><div><span class="meta">Projekttag</span><h2 class="daily-title">' +
    esc(projects[i][0]) +
    "</h2></div><p>" +
    esc(b.brief) +
    '</p><div class="inline-panel"><h4>Nächste Aufgabe</h4><p>' +
    esc(next || "Tests durchgehen und die Abschlussprüfung machen.") +
    '</p></div><div class="row wrap">' +
    projectLink(i, "Projekt öffnen", "primary") +
    (logged
      ? '<span class="meta">Heute ist Lernzeit gespeichert.</span>'
      : btn(state.dailyMinutes + " Minuten speichern", "log-project", "secondary", "plus")) +
    "</div></section>"
  );
}
function dashboard() {
  const g = nextGroup(),
    p = stat("all"),
    done = projects.filter((_, i) => state.projects[i] === "done").length,
    i = topicGroups.indexOf(g),
    next = topicGroups
      .slice(i + 1)
      .filter((t) => stats([t]).p < 100)
      .slice(0, 3),
    due = reviews();
  const numbers = [
    ["Diese Woche", fmt(weekMinutes()) + " / " + fmt(weekGoal())],
    ["Lernziele", p.n + " / " + p.t],
    ["Projekte", done + " / " + projects.length],
  ];
  return (
    pageHead("Heute", "Ein Schritt nach dem anderen.") +
    backupReminder() +
    '<p class="meta day-line">' +
    weekly[todayIndex()][0] +
    ": " +
    esc(weekly[todayIndex()][1]) +
    "</p>" +
    (isProjectDay() ? projectToday() + fold("home-steps", "Lernschritte", dailyPanel(g)) : dailyPanel(g)) +
    '<div class="card summary-strip">' +
    numbers
      .map(
        ([label, value]) =>
          '<div><span class="meta">' + label + "</span><strong>" + value + "</strong></div>",
      )
      .join("") +
    "</div>" +
    (due.length
      ? section("Wiederholung fällig") +
        '<div class="card">' +
        due
          .slice(0, 3)
          .map(
            (t) =>
              '<div class="listrow row"><div class="grow"><h3>' +
              esc(t.title) +
              '</h3><span class="meta">' +
              esc(state.review[t.id]) +
              "</span></div>" +
              topicLink(t, "Wiederholen", "small secondary") +
              "</div>",
          )
          .join("") +
        "</div>"
      : "") +
    (isProjectDay() ? "" : fold("home-project", "Dein Projekt", projectNextPanel())) +
    fold(
      "home-next",
      "Danach",
      next.length
        ? next
            .map(
              (t) =>
                '<div class="next-row"><div class="grow"><h3>' +
                esc(t.title) +
                '</h3><span class="meta">' +
                esc(moduleName(t.module)) +
                " · " +
                count("g:" + t.id) +
                "</span></div>" +
                topicLink(t, "Öffnen", "secondary small") +
                "</div>",
            )
            .join("")
        : '<p class="muted">Wiederhole deine bisherigen Themen.</p>',
    ) +
    fold(
      "home-ai",
      "So nutzt du KI",
      '<p class="muted">Erst selbst versuchen. Hole Hinweise statt Lösungen. Nach der Umsetzung Code erklären, testen und verändern.</p>',
    )
  );
}
function skillCard(m, force) {
  let id = "skill-" + m[0],
    groups = groupsForModule(m[0]);
  return (
    '<details class="skill-card" id="' +
    id +
    '" data-detail="' +
    id +
    '" ' +
    (opened.has(id) || force ? "open" : "") +
    "><summary>" +
    chev() +
    '<div class="grow"><h3>' +
    esc(m[1]) +
    '</h3><span class="meta">' +
    esc(m[2]) +
    " · " +
    count("m:" + m[0]) +
    "</span></div>" +
    tag("Level " + level("m", m[0]) + "/5", "neutral") +
    '</summary><div class="skill-body"><div class="stack gap8"><p class="muted" style="font-size:.9rem">' +
    esc(moduleMeta[m[0]][0]) +
    ". Voraussetzung: " +
    esc(moduleMeta[m[0]][1]) +
    '.</p><div class="row between mastery-row"><span class="meta">Gesamtkompetenz</span>' +
    levelDisplay("m", m[0]) +
    "</div>" +
    masteryBar("m", m[0]) +
    progressBar("m:" + m[0]) +
    '</div><h4 style="margin-top:17px">Unterthemen</h4>' +
    groups
      .map(
        (g) =>
          '<div class="skill-topic"><div class="grow"><h3>' +
          esc(g.title) +
          '</h3><span class="meta">' +
          count("g:" + g.id) +
          " Lernziele · Level " +
          level("g", g.id) +
          "/5</span></div>" +
          levelDisplay("g", g.id) +
          topicLink(g, "Lernen", "small flat") +
          "</div>",
      )
      .join("") +
    "</div></details>"
  );
}
function skillResults() {
  const q = skillSearch.trim().toLowerCase();
  return (
    stages
      .map((s, i) => {
        const ms = s.modules.filter(
          (m) =>
            !q ||
            [m[1], m[3], s.title, ...groupsForModule(m[0]).map((g) => g.title)]
              .join(" ")
              .toLowerCase()
              .includes(q),
        );
        if (!ms.length) return "";
        return (
          '<section class="group-section" id="skillphase-' +
          i +
          '"><div class="section-head group-head"><h2>' +
          esc(s.title) +
          '</h2><span class="meta">' +
          ms.length +
          " Module</span></div>" +
          ms.map((m) => skillCard(m, !!q)).join("") +
          "</section>"
        );
      })
      .join("") || '<div class="empty">Keine passenden Skills.</div>'
  );
}
function skills() {
  return (
    pageHead(
      "Skills & Mastery",
      "Dein Kompetenzniveau und die zugehörigen Unterthemen. Ein Kurs-Häkchen ist kein Kompetenznachweis.",
    ) +
    '<div class="toolbar">' +
    searchBar("skill-search", skillSearch, "Skills suchen …") +
    '</div><div class="card row wrap between"><div class="grow"><h3>Kompetenzstufen 0–5</h3><span class="meta">Verstehen → reproduzieren → anwenden → sicher beherrschen</span></div>' +
    btn("Stufen erklären", "levels", "secondary", "info") +
    '</div><div id="skill-results">' +
    skillResults() +
    '</div><div class="card"><h2>Sprachstrategie</h2><p class="muted" style="margin-top:8px">JavaScript/TypeScript tief, Python und C stark, SQL sehr gut; später eine Spezialisierung. Nicht alle Sprachen gleichzeitig lernen.</p><div class="stack gap6" style="margin-top:12px">' +
    languages
      .map(
        (l) =>
          '<div class="listrow row wrap"><strong class="grow">' +
          esc(l[0]) +
          '</strong><span class="meta">' +
          esc(l[1]) +
          " · " +
          esc(l[2]) +
          "</span></div>",
      )
      .join("") +
    "</div></div>"
  );
}
const projectStatus = { todo: "Offen", doing: "In Arbeit", done: "Abgeschlossen" };
const projectPhases = [
  { name: "Web & JavaScript", start: 0, end: 10 },
  { name: "Programming & Full Stack", start: 10, end: 18 },
  { name: "Systems & Computer Science", start: 18, end: 28 },
  { name: "Spezialisierung & Capstone", start: 28, end: 30 },
];
function readiness(i) {
  const gs = briefs[i].prereq.map((id) => groupMap.get(id)).filter(Boolean);
  return { total: gs.length, ready: gs.filter((g) => level("g", g.id) >= 3 || stats([g]).p === 100).length };
}
function projectCard(p, i) {
  const d = projectDetails[i],
    status = state.projects[i] || "todo";
  return (
    '<button class="v3-project-row card" data-action="go" data-dest="projects/project-' +
    i +
    '" id="project-' +
    i +
    '">' +
    '<div class="grow"><h3>' +
    esc(p[0]) +
    '</h3><span class="meta">' +
    esc(d[0]) +
    " · " +
    esc(d[1]) +
    "</span></div>" +
    (status === "todo" ? "" : tag(projectStatus[status], status === "done" ? "green" : "neutral")) +
    icon("chev") +
    "</button>"
  );
}
function projectResults() {
  const q = projectSearch.trim().toLowerCase();
  return (
    projectPhases
      .map((group, k) => {
        let cards = projects
          .map((p, i) => ({ p, i }))
          .slice(group.start, group.end)
          .filter(
            ({ p, i }) =>
              (projectFilter === "all" ||
                (projectFilter === "ready"
                  ? readiness(i).ready === readiness(i).total && state.projects[i] !== "done"
                  : projectFilter === "later"
                    ? readiness(i).ready < readiness(i).total
                    : (state.projects[i] || "todo") === projectFilter)) &&
              (!q ||
                [...p, ...projectDetails[i], briefs[i].brief, ...briefs[i].prereq]
                  .join(" ")
                  .toLowerCase()
                  .includes(q)),
          );
        return cards.length
          ? '<details class="v3-project-group" id="projectphase-' +
              k +
              '" ' +
              (k === 0 || q || projectFilter !== "all" ? "open" : "") +
              "><summary><h2>" +
              esc(group.name) +
              "</h2>" +
              tag(cards.length, "neutral") +
              '</summary><div class="project-list">' +
              cards.map(({ p, i }) => projectCard(p, i)).join("") +
              "</div></details>"
          : "";
      })
      .join("") ||
    '<div class="empty">Keine passenden Projekte. Du kannst jederzeit auch spätere Projekte ansehen.</div>'
  );
}
const projectLink = (i, label = "Projekt ansehen", klass = "secondary") =>
  routeLink(label, "projects/project-" + i, klass, "projects");
function relatedProjects(g) {
  return briefs
    .map((b, i) => ({ b, i }))
    .filter(({ b }) => b.prereq.includes(g.id))
    .map(({ i }) => i);
}
function projectPreview(i) {
  const b = briefs[i];
  let sample = "";
  if (i === 0)
    sample =
      '<div class="mock-nav">Alex <span>Über mich · Interessen · Projekte</span></div><div class="mock-hero"><div class="mock-avatar">A</div><div><h3>Alex – Entwickler</h3><p>Ich lerne Programmieren.</p></div></div><div class="mock-content"><b>Interessen</b><p>Code · Sport · Musik</p><b>Meine Projekte</b><p>Profilseite · Lernplan</p><small>Kontakt · Footer</small></div>';
  if (i === 1)
    sample =
      '<div class="mock-nav">FocusLab <span>Home · Features</span></div><div class="mock-center"><h2>Learn smarter.</h2><p>Plane deine Lernziele.</p><span class="mock-cta">Jetzt starten</span></div><div class="mock-tiles"><b>Planung</b><b>Lernziele</b><b>Fortschritt</b></div><small>FocusLab · Footer</small>';
  if (i === 2)
    sample =
      '<div class="mock-nav">DevDesk <span>Übersicht</span></div><div class="mock-dash"><div>Heute<br>Skills<br>Projekte</div><div><h3>Heute: CSS</h3><div class="mock-tiles"><b>35 %</b><b>60 min</b></div><p>□ Üben<br>□ Wiederholen</p></div></div>';
  if (i === 5)
    sample =
      '<div class="mock-nav">Quiz <span>2 / 5</span></div><div class="mock-content"><h3>Was beschreibt HTML?</h3><div class="mock-option">A · Struktur</div><div class="mock-option">B · Stil</div><div class="mock-option">C · Logik</div><p>Richtig! +1 Punkt</p></div>';
  if (i === 3)
    sample =
      '<div class="mock-nav">Calculator</div><h2 class="mock-result">15</h2><div class="mock-keys">' +
      ["7", "8", "9", "÷", "4", "5", "6", "×", "1", "2", "3", "+", "C", "0", ".", "="]
        .map((x) => "<b>" + x + "</b>")
        .join("") +
      "</div>";
  if (i === 4)
    sample =
      '<div class="mock-nav">Zahlenraten</div><div class="mock-center"><h2>1–100</h2><div class="mock-option">25</div><span class="mock-cta">Raten</span><p>Höher! Versuch 1</p></div>';
  if (i === 6 || i === 15 || i === 28)
    sample =
      '<div class="mock-nav">Meine Aufgaben <span>Heute</span></div><div class="mock-content"><div class="mock-option">+ Neuer Eintrag</div><p>□ CSS üben</p><p>✓ HTML wiederholen</p><p>□ Projekt beginnen</p></div>';
  if (i === 7)
    sample =
      '<div class="mock-nav">Weather</div><div class="mock-content"><div class="mock-option">Berlin</div><h2>18 °C</h2><p>Bewölkt · fiktive Daten</p></div>';
  if (i === 8 || i === 9)
    sample =
      '<div class="mock-nav">Spielbrett</div><div class="mock-keys game">' +
      (i === 8
        ? ["X", "X", "X", "O", "O", "·", "·", "·", "·"]
        : ["·", "×", "·", "·", "·", "≈", "·", "·", "×"]
      )
        .map((x) => "<b>" + x + "</b>")
        .join("") +
      "</div>";
  const dual = sample && [0, 1, 2].includes(i),
    mobile = previewModes[i] === "mobile";
  return (
    '<div class="reference" id="reference">' +
    (sample
      ? '<div class="preview-head"><span class="meta">' +
        (i === 0 ? "Strukturbeispiel · kein CSS erforderlich" : "Designbeispiel · keine Lösung") +
        "</span>" +
        (dual
          ? '<div class="segmented" aria-label="Ansicht">' +
            ["desktop", "mobile"]
              .map(
                (mode) =>
                  '<button data-action="preview-mode" data-id="' +
                  i +
                  '" data-value="' +
                  mode +
                  '" aria-pressed="' +
                  (mobile === (mode === "mobile")) +
                  '">' +
                  (mode === "desktop" ? "Desktop" : "Mobil") +
                  "</button>",
              )
              .join("") +
            "</div>"
          : "") +
        '</div><div class="preview-stage"><div class="mock-frame ' +
        (dual && mobile ? "mobile-ref" : "desktop-ref") +
        '">' +
        sample +
        "</div></div>"
      : "") +
    '<div class="example-output"><span class="meta">Beispielverhalten</span><p>' +
    esc(b.example) +
    "</p></div></div>"
  );
}
const projectTabs = [
  ["brief", "Auftrag"],
  ["tasks", "Aufgaben"],
  ["tests", "Tests"],
  ["help", "Hilfe"],
];
const activeProjectTabs = {},
  previewModes = {};
function projectTab(i) {
  return activeProjectTabs[i] || "brief";
}
function setProjectTab(i, key) {
  if (!briefs[i] || !projectTabs.some((t) => t[0] === key)) return;
  activeProjectTabs[i] = key;
  render({ jump: false });
  document.getElementById("project-tab-" + key)?.focus({ preventScroll: true });
  document.getElementById("project-tabs")?.scrollIntoView({ block: "nearest", behavior: "auto" });
}
function projectDetail(i) {
  const b = briefs[i],
    p = projects[i],
    d = projectDetails[i],
    r = readiness(i),
    st = state.projects[i] || "todo",
    g = groupMap.get(projectTopicIds[i]),
    resources = [...new Set(b.prereq.flatMap((id) => groupMap.get(id)?.resources || []))],
    n = b.requirements.filter((_, j) => state.requirements[b.id + ":" + j]).length,
    active = projectTab(i);
  const check = (key, label, done, attr) =>
    '<div class="checkrow ' +
    (done ? "done" : "") +
    '"><label><input type="checkbox" ' +
    attr +
    '="' +
    esc(key) +
    '" ' +
    (done ? "checked" : "") +
    '><span class="checktext">' +
    esc(label) +
    "</span></label></div>";
  const tabBtn = (key, label, style = "primary") =>
    btn(label, "project-tab", style, "", 'data-id="' + i + '" data-value="' + key + '"');
  const panel = (key, content) =>
    '<section role="tabpanel" class="project-panel stack" id="project-panel-' +
    key +
    '" aria-labelledby="project-tab-' +
    key +
    '" ' +
    (active === key ? "" : "hidden") +
    ">" +
    content +
    "</section>";
  const prereqs =
    '<details class="card project-prereqs" id="project-prereqs"><summary><h2>Voraussetzungen</h2>' +
    tag(r.ready + "/" + r.total, "neutral") +
    icon("down") +
    '</summary><div class="stack">' +
    b.prereq
      .map((id) => groupMap.get(id))
      .filter(Boolean)
      .map(
        (g) =>
          '<div class="row wrap listrow"><div class="grow"><h3>' +
          esc(g.title) +
          '</h3><span class="meta">Level ' +
          level("g", g.id) +
          " · " +
          count("g:" + g.id) +
          "</span></div>" +
          topicLink(g, "Thema ansehen", "secondary small") +
          "</div>",
      )
      .join("") +
    '<p class="meta">Empfehlung, keine Sperre. Abgehakte Ziele sind noch kein Kompetenznachweis.</p></div></details>';
  const brief =
    '<div class="card stack project-brief" id="project-brief"><h2>Dein Auftrag</h2><p>' +
    esc(b.brief) +
    '</p><p class="muted">Lernziel: ' +
    esc(p[1]) +
    '. Entwickle deine eigene Lösung.</p><div class="row wrap">' +
    (st === "todo"
      ? btn("Projekt starten", "set-project", "primary", "play", 'data-id="' + i + '" data-value="doing"')
      : tabBtn("tasks", "Zu den Aufgaben")) +
    "</div></div>" +
    section("Beispielergebnis") +
    projectPreview(i) +
    prereqs;
  const oldDone = d[3].split(";").filter((_, j) => state.projectChecks[i + ":" + j]).length;
  const tasks =
    '<div class="card stack" id="project-requirements"><h2>Pflichtanforderungen</h2><p class="meta">Hake ab, was dein Ergebnis tatsächlich erfüllt.</p><div class="checklist">' +
    b.requirements
      .map((t, j) => check(b.id + ":" + j, t, state.requirements[b.id + ":" + j], "data-requirement"))
      .join("") +
    '</div></div><details class="card project-prereqs"><summary><h2>Meilensteine · Orientierung</h2>' +
    icon("down") +
    '</summary><div class="stack">' +
    milestoneOutcomes[i].map((t) => '<div class="listrow">' + esc(t) + "</div>").join("") +
    (oldDone
      ? '<details class="hint"><summary>Bisherige Meilenstein-Häkchen · ' +
        oldDone +
        "/" +
        d[3].split(";").length +
        '</summary><div class="checklist">' +
        d[3]
          .split(";")
          .map((t, j) => check(i + ":" + j, t.trim(), state.projectChecks[i + ":" + j], "data-projectcheck"))
          .join("") +
        "</div></details>"
      : "") +
    '</div></details><div class="card stack"><h2>Optionale Erweiterung</h2><p>' +
    esc(projectExtensions[i]) +
    '</p></div><div class="row wrap project-next">' +
    tabBtn("tests", "Zu den Tests") +
    "</div>";
  const tests =
    '<div class="card stack" id="project-tests"><h2>Testfälle</h2>' +
    b.tests
      .map((t) => '<div class="test-case">' + icon("check") + "<span>" + esc(t) + "</span></div>")
      .join("") +
    '<p class="meta">Führe die Tests selbst aus; DevPath prüft deinen Code nicht automatisch.</p></div><div class="card stack" id="project-final"><h2>Abschlussprüfung</h2><p>' +
    esc(b.final) +
    '</p><p class="meta">Erkläre dein Ergebnis und löse die neue Aufgabe ohne Musterlösung.</p>' +
    check(
      b.id,
      "Ich habe die unabhängige Abschlussprüfung selbst durchgeführt.",
      state.finalChecks[b.id],
      "data-final",
    ) +
    (st === "done"
      ? '<p class="completed-note">' + icon("check") + " Projekt abgeschlossen</p>"
      : btn(
          "Als abgeschlossen markieren",
          "finish-project",
          "primary",
          "check",
          'data-id="' + i + '" ' + (n === b.requirements.length && state.finalChecks[b.id] ? "" : "disabled"),
        )) +
    (st !== "done" && n !== b.requirements.length
      ? '<p class="meta">Noch ' +
        (b.requirements.length - n) +
        " Pflichtanforderungen offen.</p>" +
        tabBtn("tasks", "Aufgaben ansehen", "secondary")
      : "") +
    "</div>";
  const help =
    '<div class="card stack" id="project-hints"><h2>Hinweise</h2><p class="muted">Versuche es zunächst selbst. Öffne nur so viel Hilfe, wie du brauchst.</p>' +
    [
      ["Denkfrage", esc(b.question)],
      ["Konzept", esc(b.concept)],
      ["Dokumentation", resources.slice(0, 3).map(resourceButton).join("")],
      [
        "Unabhängige Mini-Übung",
        esc(g?.exercise || "Teste das Konzept an einem kleineren, unabhängigen Problem."),
      ],
    ]
      .map(
        ([label, body], n) =>
          '<details class="hint"><summary>Hinweis ' +
          (n + 1) +
          " · " +
          label +
          "</summary><div>" +
          body +
          "</div></details>",
      )
      .join("") +
    '</div><div class="card stack"><h2>Passende Ressourcen</h2><div class="resource-links">' +
    resources.map(resourceButton).join("") +
    "</div></div>";
  return (
    '<div class="project-top"><div class="row wrap">' +
    routeLink("Alle Projekte", "projects", "flat", "projects") +
    "</div>" +
    pageHead(
      p[0],
      d[0] +
        " · " +
        d[1] +
        " · " +
        (i < 3 ? "Anfänger" : i < 10 ? "Aufbau" : i < 18 ? "Fortgeschritten" : "Später"),
      btn(projectStatus[st], "project-status", "secondary", "down", 'data-id="' + i + '"'),
    ) +
    '<div class="card project-progress"><div class="row between"><strong>' +
    n +
    "/" +
    b.requirements.length +
    ' Anforderungen</strong><span class="meta">' +
    Math.round((n / b.requirements.length) * 100) +
    ' %</span></div><div class="progress" role="progressbar" aria-label="Projektanforderungen" aria-valuemin="0" aria-valuemax="' +
    b.requirements.length +
    '" aria-valuenow="' +
    n +
    '"><span style="width:' +
    (n / b.requirements.length) * 100 +
    '%"></span></div></div></div><div class="project-tabs" id="project-tabs" role="tablist" aria-label="Projektbereiche">' +
    projectTabs
      .map(
        ([key, label]) =>
          '<button role="tab" id="project-tab-' +
          key +
          '" aria-controls="project-panel-' +
          key +
          '" aria-selected="' +
          (active === key) +
          '" tabindex="' +
          (active === key ? "0" : "-1") +
          '" data-action="project-tab" data-id="' +
          i +
          '" data-value="' +
          key +
          '">' +
          label +
          (key === "tasks" ? " <small>" + n + "/" + b.requirements.length + "</small>" : "") +
          "</button>",
      )
      .join("") +
    "</div>" +
    panel("brief", brief) +
    panel("tasks", tasks) +
    panel("tests", tests) +
    panel("help", help)
  );
}
function projectsView() {
  const t = routeParts()[1],
    i = Number(t.replace("project-", ""));
  if (/^project-\d+$/.test(t) && briefs[i]) return projectDetail(i);
  const next = projects.findIndex((_, j) => state.projects[j] === "doing"),
    rec =
      next >= 0
        ? next
        : projects.findIndex(
            (_, j) => state.projects[j] !== "done" && readiness(j).ready === readiness(j).total,
          );
  return (
    pageHead(
      "Deine Projekte",
      "Baue eigenständig. Anforderungen, Beispiele und Tests – keine fertigen Lösungen.",
    ) +
    (rec >= 0
      ? '<div class="card stack"><span class="meta">' +
        (next >= 0 ? "In Arbeit" : "Passend zu deinem Stand") +
        "</span><h2>" +
        esc(projects[rec][0]) +
        "</h2><p>" +
        esc(briefs[rec].brief) +
        "</p>" +
        projectLink(rec, "Projekt öffnen", "primary") +
        "</div>"
      : "") +
    '<div class="toolbar">' +
    searchBar("project-search", projectSearch, "Projekte suchen …") +
    "</div>" +
    filterChoice(
      [
        ["all", "Alle"],
        ["ready", "Für mich geeignet"],
        ["doing", "In Arbeit"],
        ["done", "Abgeschlossen"],
        ["later", "Später"],
      ],
      projectFilter,
      "projects",
    ) +
    '<div id="project-results">' +
    projectResults() +
    "</div>"
  );
}
const resBuckets = [
  ["now", "Jetzt relevant"],
  ["next", "Als Nächstes"],
  ["later", "In späteren Phasen"],
  ["special", "Spezialisierung & optional"],
];
function bucket(r) {
  return r.stage.startsWith("Jetzt")
    ? "now"
    : r.stage.startsWith("Als Nächstes") || r.stage.startsWith("Phase 3")
      ? "next"
      : r.stage.includes("optional") || r.stage.includes("Spezialisierung") || r.stage === "Laufend"
        ? "special"
        : "later";
}
function resourceTopics(id) {
  return topicGroups.filter((g) => g.resources.includes(id));
}
function resourceResults() {
  const q = resourceSearch.toLowerCase().trim();
  return (
    resBuckets
      .map(([key, title]) => {
        if (resourceFilter !== "all" && resourceFilter !== key) return "";
        const rs = Object.values(catalog).filter(
          (r) =>
            bucket(r) === key &&
            (!q ||
              [r.name, r.type, r.why, r.chapters, ...resourceTopics(r.id).map((t) => t.title)]
                .join(" ")
                .toLowerCase()
                .includes(q)),
        );
        return rs.length
          ? '<section class="group-section" id="rescat-' +
              key +
              '"><div class="section-head group-head"><h2>' +
              title +
              '</h2><span class="meta">' +
              rs.length +
              '</span></div><div class="resource-list">' +
              rs
                .map(
                  (r) =>
                    '<button type="button" class="resource-card" data-action="resource" data-id="' +
                    r.id +
                    '" id="resource-' +
                    r.id +
                    '"><div class="section-icon">' +
                    icon(r.type === "Praxis" ? "code" : "resources") +
                    '</div><div class="card-title"><h3>' +
                    esc(r.name) +
                    '</h3><div class="meta">' +
                    esc(r.type) +
                    " · " +
                    esc(r.role) +
                    '</div><p class="resource-purpose">' +
                    esc(r.why) +
                    "</p></div>" +
                    tag(r.role, r.role === "Hauptkurs" ? "" : "neutral") +
                    icon("chev") +
                    "</button>",
                )
                .join("") +
              "</div></section>"
          : "";
      })
      .join("") || '<div class="empty">Keine passenden Ressourcen.</div>'
  );
}
function allResources() {
  return (
    '<div class="toolbar">' +
    searchBar("resource-search", resourceSearch, "Kurse, Themen und Dokumentation suchen …") +
    "</div>" +
    filterChoice([["all", "Alle"], ...resBuckets], resourceFilter, "resources") +
    '<div id="resource-results">' +
    resourceResults() +
    '</div><div class="card stack"><h3>So wählst du Ressourcen</h3><p class="muted">Mach nicht mehrere vollständige Kurse zum gleichen Thema. Überspringe Wiederholungen, wenn du das Thema selbstständig reproduzieren kannst. Behalte freeCodeCamp V9 für den aktuellen HTML-/CSS-Pfad.</p><span class="meta">Kurse und Kapitel sind aus beiden Forschungsberichten zusammengeführt. Spätere Kurse bei Bedarf auf Aktualität prüfen.</span></div>'
  );
}
function resourcesView() {
  const g = nextGroup(),
    open = opened.has("all-resources") || resourceSearch || resourceFilter !== "all";
  return (
    pageHead("Lernressourcen", "Zuerst das, was zu deinem aktuellen Thema passt.") +
    section("Für dein Thema: " + g.title) +
    '<div class="resource-links">' +
    g.resources.slice(0, 3).map(resourceButton).join("") +
    '</div><details class="card plan-collapse" id="all-resources" data-detail="all-resources" ' +
    (open ? "open" : "") +
    "><summary><h2>Alle Ressourcen</h2>" +
    icon("down") +
    "</summary>" +
    allResources() +
    "</details>"
  );
}
function stageDuration(hours) {
  const h = hours.match(/\d+/g);
  if (!h) return hours;
  return "ca. " + Math.ceil((Number(h[h.length - 1]) * 60) / weekGoal()) + " Wochen";
}
function stageCard(p, i, current) {
  const id = "plan-" + p[0];
  return (
    '<details class="card plan-collapse ' +
    (i === current ? "current-stage" : "") +
    '" id="' +
    id +
    '" data-detail="' +
    id +
    '" ' +
    (i === current || opened.has(id) ? "open" : "") +
    "><summary><h2>" +
    (i + 1) +
    ". " +
    esc(p[2]) +
    "</h2>" +
    (i === current ? tag("Du bist hier") : "") +
    icon("down") +
    '</summary><div class="stack gap8"><span class="meta">' +
    esc(stageDuration(p[3])) +
    '</span><p class="muted">' +
    esc(p[4]) +
    '</p><div class="inline-panel"><h4>Meilenstein</h4><p>' +
    esc(p[5]) +
    "</p></div>" +
    topicLink(firstGroup(p[6]), "Zum Lernmodul", "secondary small") +
    "</div></details>"
  );
}
function plan() {
  const current = studyPlan.findIndex((p) => stats(groupsForModule(p[6])).p < 100);
  return (
    pageHead("Dein Lernplan", "Deine flexible Lernzeit und langfristige Orientierung.") +
    '<details class="card plan-collapse" open><summary><h2>Deine Lernwoche</h2>' +
    icon("down") +
    '</summary><div class="schedule">' +
    weekly
      .map(
        (r, i) =>
          '<div class="row wrap between ' +
          (i === (new Date().getDay() + 6) % 7 ? "today" : "") +
          '"><strong>' +
          r[0] +
          (i === (new Date().getDay() + 6) % 7 ? " · heute" : "") +
          '</strong><span class="muted">' +
          r[1] +
          "</span></div>",
      )
      .join("") +
    '</div><p class="meta" style="margin-top:14px">' +
    fmt(weekGoal()) +
    " pro Woche als Richtwert. Pausen sind jederzeit möglich.</p></details>" +
    section("Deine Etappen") +
    studyPlan.map((p, i) => stageCard(p, i, current)).join("") +
    '<details class="card plan-collapse"><summary><h2>Langfristige Orientierung</h2>' +
    icon("down") +
    '</summary><div class="stack">' +
    stages
      .map(
        (s) =>
          '<div class="listrow"><h3>' +
          esc(s.title) +
          '</h3><span class="meta">' +
          esc(s.age) +
          '</span><p class="muted">' +
          esc(s.goal) +
          "</p></div>",
      )
      .join("") +
    "</div></details>"
  );
}
function progressView() {
  const p = stat("all"),
    days = weekDays(),
    daily = days.map((d) => state.sessions.filter((s) => s.date === d).reduce((a, s) => a + s.minutes, 0)),
    max = Math.max(60, ...daily),
    total = state.sessions.reduce((a, s) => a + s.minutes, 0);
  const learned = topicGroups.filter((g) => level("g", g.id) >= 1).length,
    independent = topicGroups.filter((g) => level("g", g.id) >= 3).length,
    applied = topicGroups.filter((g) => level("g", g.id) >= 4).length;
  return (
    pageHead("Fortschritt", "Lernzeit, abgeschlossene Ziele und tatsächlich nachgewiesene Kompetenz.") +
    '<div class="cards3"><div class="card"><span class="meta">Gesamte Lernzeit</span><div class="metric">' +
    fmt(total) +
    '</div></div><div class="card"><span class="meta">Lernziele</span><div class="metric">' +
    p.n +
    "/" +
    p.t +
    "</div>" +
    progressBar("all") +
    '</div><div class="card"><span class="meta">Diese Woche</span><div class="metric">' +
    fmt(weekMinutes()) +
    '</div><div class="progress"><span style="width:' +
    Math.min(100, (weekMinutes() / weekGoal()) * 100) +
    '%"></span></div></div></div>' +
    (learned
      ? section("Kompetenz · Selbsteinschätzung") +
        '<div class="cards3"><div class="card"><div class="meta">Kennengelernt (1+)</div><div class="metric">' +
        learned +
        '</div><div class="meta">von ' +
        topicGroups.length +
        ' Themen</div></div><div class="card"><div class="meta">Selbstständig (3+)</div><div class="metric">' +
        independent +
        '</div><div class="meta">nicht nur Lektionen</div></div><div class="card"><div class="meta">Anwendbar (4+)</div><div class="metric">' +
        applied +
        '</div><div class="meta">in neuen Situationen</div></div></div>'
      : "") +
    (Object.values(state.evidence).flat().length
      ? section("Dokumentierte Nachweise") +
        '<div class="card"><div class="metric">' +
        Object.values(state.evidence).flat().length +
        '</div><p class="meta">Selbst dokumentierte Prüfungen, getrennt von Kurs-Häkchen.</p></div>'
      : "") +
    (weekMinutes()
      ? section("Lernzeit in dieser Woche", btn("Erfassen", "log", "secondary small", "plus")) +
        '<div class="card"><div class="chart">' +
        daily
          .map(
            (n, i) =>
              '<div class="chart-day"><span>' +
              n +
              'm</span><div class="chart-bar" style="height:' +
              Math.max(3, (105 * n) / max) +
              'px"></div><span>' +
              ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"][i] +
              "</span></div>",
          )
          .join("") +
        "</div></div>"
      : "") +
    (Object.keys(state.review).length
      ? section("Wiederholungen") +
        '<div class="card">' +
        (topicGroups
          .filter((g) => state.review[g.id])
          .sort((a, b) => state.review[a.id].localeCompare(state.review[b.id]))
          .map(
            (g) =>
              '<div class="listrow row wrap"><div class="grow"><h3>' +
              esc(g.title) +
              '</h3><span class="meta">' +
              esc(state.review[g.id]) +
              (state.review[g.id] <= dateStr(new Date()) ? " · fällig" : "") +
              "</span></div>" +
              topicLink(g, "Öffnen", "secondary small") +
              btn("Erledigt", "clear-review", "flat small", "check", 'data-id="' + g.id + '"') +
              "</div>",
          )
          .join("") || '<p class="muted">Du kannst direkt bei jedem Thema eine Wiederholung planen.</p>') +
        "</div>"
      : "") +
    (state.sessions.length
      ? section("Lernverlauf") +
        '<div class="card">' +
        ([...state.sessions]
          .sort((a, b) => b.date.localeCompare(a.date))
          .map(
            (s) =>
              '<div class="listrow row"><div class="grow"><h3>' +
              esc(s.topic) +
              '</h3><span class="meta">' +
              esc(s.date) +
              " · " +
              s.minutes +
              " min</span></div>" +
              btn("Löschen", "delete-session", "flat small", "trash", 'data-id="' + esc(s.id) + '"') +
              "</div>",
          )
          .join("") || '<p class="muted">Noch keine Lernzeiten erfasst.</p>') +
        "</div>"
      : "") +
    (!state.sessions.length && !learned
      ? '<p class="muted">Sobald du lernst und Zeit speicherst, erscheinen hier mehr Details.</p>'
      : "") +
    section("Roadmap nach Phase") +
    '<div class="card">' +
    stages
      .map(
        (s, i) =>
          '<div class="listrow"><div class="row between"><strong>' +
          esc(s.title) +
          "</strong>" +
          count("p:" + i) +
          "</div>" +
          progressBar("p:" + i) +
          "</div>",
      )
      .join("") +
    "</div>"
  );
}
function settings() {
  return (
    pageHead(
      "Einstellungen",
      "DevPath bleibt persönlich. Dein Fortschritt wird in diesem Browser gespeichert.",
    ) +
    '<div class="card"><div class="setting"><div class="grow"><h3>Farbschema</h3><p class="meta">Hell oder dunkel; gilt für die gesamte Website.</p></div>' +
    btn(
      state.theme === "dark" ? "Dunkel" : "Hell",
      "theme",
      "secondary",
      state.theme === "dark" ? "moon" : "sun",
    ) +
    '</div><div class="setting"><div class="grow"><h3>Backup exportieren</h3><p class="meta">Alle Checklisten, Notizen, Kompetenzstufen, Projekte und Lernzeiten.</p></div>' +
    btn("Exportieren", "export", "secondary", "download") +
    '</div><div class="setting"><div class="grow"><h3>Backup wiederherstellen</h3><p class="meta">V1-, V2- und V3-Backups werden unterstützt. Import ersetzt lokale Daten nach Bestätigung.</p></div>' +
    btn("Importieren", "import", "secondary", "upload") +
    '</div><div class="setting"><div class="grow"><h3>Datenspeicherung</h3><p class="meta">Keine automatische Synchronisierung über Geräte. Regelmäßige Backups empfohlen.</p></div>' +
    tag("Lokal", "neutral") +
    "</div></div>" +
    section("Lernpräferenzen") +
    durationPanel() +
    section("Über DevPath") +
    '<div class="card stack"><h3>Version 3.1</h3><p class="muted">6 Lernphasen, ' +
    moduleIndex.size +
    " Module, " +
    topicGroups.length +
    " Themengruppen, " +
    allObjectiveIds.size +
    ' Lernziele und 30 Projekte. Inhalte aus beiden Deep-Research-Berichten und ergänzenden offiziellen Ressourcen.</p><p class="meta">Die alten 258 Lernziel-IDs und Projektstatus wurden unverändert übernommen. Neue Themen erweitern den Lehrplan, deshalb kann die Prozentanzeige trotz erhaltenem Fortschritt niedriger sein.</p></div>'
  );
}
const views = {
  dashboard,
  roadmap,
  skills,
  projects: projectsView,
  resources: resourcesView,
  plan,
  progress: progressView,
  settings,
};
function routeParts() {
  let [p, t] = location.hash.slice(1).split("/");
  return [views[p] ? p : "dashboard", t || ""];
}
function prepareOpen(target) {
  if (target.startsWith("topic-")) {
    const g = groupMap.get(target.slice(6));
    if (g) {
      opened.add("phase-" + g.phase);
      opened.add("module-" + g.module);
      opened.add(target);
    }
  } else if (target.startsWith("module-")) {
    const m = moduleIndex.get(target.slice(7));
    if (m) {
      opened.add("phase-" + m.si);
      opened.add(target);
    }
  } else if (target) opened.add(target);
}
function render({ jump = true } = {}) {
  const [page, target] = routeParts();
  routePage = page;
  if (target) prepareOpen(target);
  document.documentElement.dataset.theme = state.theme;
  $("#nav").innerHTML = Object.entries(labels)
    .map(
      ([k, t]) =>
        navDivider(k) +
        '<a href="#' +
        k +
        '" class="' +
        (k === page ? "active" : "") +
        '" ' +
        (k === page ? 'aria-current="page"' : "") +
        ">" +
        icon(k) +
        "<span>" +
        t +
        "</span></a>",
    )
    .join("");
  $("#theme").innerHTML =
    icon(state.theme === "dark" ? "sun" : "moon") +
    "<span>" +
    (state.theme === "dark" ? "Hellmodus" : "Dunkelmodus") +
    "</span>";
  $(".mobile-menu").innerHTML = icon("menu");
  $(".search-trigger").innerHTML = icon("search") + "<span>Suche</span>";
  $(".topic-trigger").innerHTML = icon("list") + "<span>Themen</span>";
  $(".log-trigger").innerHTML = icon("plus") + "<span>Lernzeit</span>";
  $(".topic-trigger").hidden = !["roadmap", "skills", "projects", "resources", "plan"].includes(page);
  $("#breadcrumb").textContent = labels[page];
  document.title = labels[page] + " · DevPath";
  $("#view").innerHTML = views[page]();
  if (target && jump) {
    if (page === "projects" && /^project-\d+$/.test(target)) window.scrollTo(0, 0);
    else openAncestors(target);
  }
}
function refreshResults(id, html) {
  let el = document.getElementById(id);
  if (el) el.innerHTML = html;
}
function closeModal() {
  if ($("#modal").open) $("#modal").close();
}
function modal(title, content, cls = "") {
  const d = $("#modal");
  d.className = cls;
  d.innerHTML =
    '<div class="dialog-inner"><div class="dialog-head"><h2 id="modal-title">' +
    esc(title) +
    '</h2><button class="iconbtn" data-action="close" aria-label="Schließen">' +
    icon("close") +
    "</button></div>" +
    content +
    "</div>";
  if (!d.open) d.showModal();
}
function showResource(id) {
  const r = catalog[id];
  if (!r) return;
  const topics = resourceTopics(id);
  modal(
    r.name,
    '<div class="row wrap gap6">' +
      tag(r.role) +
      tag(r.stage, "neutral") +
      tag(r.type, "neutral") +
      '</div><div class="stack gap6"><h3>Was ist das und warum?</h3><p>' +
      esc(r.why) +
      '</p></div><dl class="description-list"><div><dt>Sprache</dt><dd>' +
      esc(r.language) +
      "</dd></div><div><dt>Kosten</dt><dd>" +
      esc(r.cost) +
      "</dd></div><div><dt>Voraussetzung</dt><dd>" +
      esc(r.prereq) +
      "</dd></div><div><dt>Bearbeiten</dt><dd>" +
      esc(r.chapters) +
      '</dd></div></dl><div class="inline-panel"><h4>So nutzt du diese Ressource</h4><p>' +
      (r.role === "Hauptkurs"
        ? "Arbeite die passenden Kapitel in Reihenfolge ab. Kannst du ein Thema bereits selbstständig erklären und umsetzen, überspringe wiederholte Übungen."
        : "Nutze die Ressource gezielt für ein Thema oder eine Übung, nicht als zusätzlichen kompletten Pflichtkurs.") +
      '</p></div><div><h3>Verknüpfte Lernziele</h3><div class="resource-mapping">' +
      (topics.length
        ? topics
            .map(
              (g) =>
                '<button class="btn flat" data-action="learn" data-id="' +
                g.id +
                '"><span class="grow">' +
                esc(moduleName(g.module) + " · " + g.title) +
                "</span>" +
                icon("chev") +
                "</button>",
            )
            .join("")
        : '<p class="meta">Ergänzende Ressource für deinen späteren Schwerpunkt.</p>') +
      '</div></div><a class="btn primary" href="' +
      esc(r.url) +
      '" target="_blank" rel="noopener noreferrer">Ressource öffnen ' +
      icon("external") +
      "</a>",
    "resource-dialog",
  );
}
function showLevels(scope, id) {
  const isSelect = !!scope;
  const current = isSelect ? level(scope, id) : 0;
  modal(
    isSelect ? "Kompetenzniveau wählen" : "Kompetenzstufen",
    '<p class="muted">Kursabschluss und Kompetenz sind getrennt. Wähle eine Stufe erst, wenn du den Nachweis tatsächlich erbringen kannst.</p><div class="level-list">' +
      levels
        .map((l, i) =>
          isSelect
            ? '<button class="level-option ' +
              (i === current ? "current" : "") +
              '" data-action="set-level" data-scope="' +
              scope +
              '" data-id="' +
              id +
              '" data-value="' +
              i +
              '"><span class="level-number">' +
              i +
              '</span><div class="grow"><strong>' +
              esc(l) +
              '</strong><div class="meta">' +
              esc(levelDescriptions[i]) +
              "</div></div>" +
              (i === current ? icon("check") : "") +
              "</button>"
            : '<div class="level-option"><span class="level-number">' +
              i +
              '</span><div class="grow"><strong>' +
              esc(l) +
              '</strong><div class="meta">' +
              esc(levelDescriptions[i]) +
              "</div></div></div>",
        )
        .join("") +
      "</div>" +
      (scope === "g"
        ? '<div class="inline-panel"><h4>Dein Nachweis</h4><p>' +
          esc(groupMap.get(id)?.assessment) +
          "</p></div>"
        : ""),
    "level-dialog",
  );
}
function tocItem(label, target, ico = "chev") {
  return (
    '<button type="button" class="toc-item" data-action="jump" data-id="' +
    esc(target) +
    '">' +
    icon(ico) +
    '<span class="grow">' +
    esc(label) +
    "</span></button>"
  );
}
function showToc() {
  const page = routePage;
  let content = "";
  if (page === "roadmap" || page === "skills") {
    content = stages
      .map(
        (s, i) =>
          '<details class="toc-block" ' +
          (i === nextGroup().phase ? "open" : "") +
          '><summary class="row"><span class="grow strong">' +
          esc(s.title) +
          "</span>" +
          chev() +
          '</summary><div class="toc-sub">' +
          tocItem("Zum Abschnitt", page === "roadmap" ? "phase-" + i : "skillphase-" + i, "roadmap") +
          s.modules
            .map((m) =>
              page === "skills"
                ? tocItem(m[1], "skill-" + m[0])
                : '<details class="toc-block"><summary class="row"><span class="grow">' +
                  esc(m[1]) +
                  "</span>" +
                  chev() +
                  '</summary><div class="toc-sub">' +
                  tocItem("Zum Modul", "module-" + m[0]) +
                  groupsForModule(m[0])
                    .map((g) => tocItem(g.title, "topic-" + g.id))
                    .join("") +
                  "</div></details>",
            )
            .join("") +
          "</div></details>",
      )
      .join("");
  }
  if (page === "projects" && /^project-\d+$/.test(routeParts()[1])) {
    const i = Number(routeParts()[1].slice(8));
    content =
      '<div class="stack">' +
      projectTabs
        .map(([key, label]) =>
          btn(label, "project-tab", "flat", "list", 'data-id="' + i + '" data-value="' + key + '"'),
        )
        .join("") +
      routeLink("Alle Projekte", "projects") +
      "</div>";
  } else if (page === "projects")
    content = projectPhases
      .map(
        (s, i) =>
          '<details class="toc-block" ' +
          (i === 0 ? "open" : "") +
          '><summary class="row"><span class="grow strong">' +
          esc(s.name) +
          "</span>" +
          chev() +
          '</summary><div class="toc-sub">' +
          tocItem("Zum Abschnitt", "projectphase-" + i) +
          projects
            .slice(s.start, s.end)
            .map((p, j) => tocItem(p[0], "project-" + (j + s.start)))
            .join("") +
          "</div></details>",
      )
      .join("");
  if (page === "resources")
    content = resBuckets
      .map(
        ([k, t]) =>
          '<details class="toc-block" ' +
          (k === "now" ? "open" : "") +
          '><summary class="row"><span class="grow strong">' +
          esc(t) +
          "</span>" +
          chev() +
          '</summary><div class="toc-sub">' +
          tocItem("Zum Abschnitt", "rescat-" + k) +
          Object.values(catalog)
            .filter((r) => bucket(r) === k)
            .map(
              (r) =>
                '<button class="toc-item" data-action="resource" data-id="' +
                r.id +
                '">' +
                icon("resources") +
                '<span class="grow">' +
                esc(r.name) +
                "</span></button>",
            )
            .join("") +
          "</div></details>",
      )
      .join("");
  if (page === "plan") content = studyPlan.map((p) => tocItem(p[2], "plan-" + p[0])).join("");
  if (page === "progress")
    content =
      '<p class="muted">Nutze die Roadmap oder Skills zur gezielten Navigation.</p>' +
      routeLink("Roadmap", "roadmap") +
      routeLink("Skills", "skills");
  modal("Springe zu", '<div class="toc-list">' + content + "</div>", "toc-dialog");
}
function showNavigation() {
  modal(
    "DevPath",
    '<div class="toc-list">' +
      Object.entries(labels)
        .map(
          ([k, v]) =>
            navDivider(k) +
            '<button class="toc-item" data-action="go" data-dest="' +
            k +
            '">' +
            icon(k) +
            '<span class="grow">' +
            esc(v) +
            "</span>" +
            (k === routePage ? icon("check") : "") +
            "</button>",
        )
        .join("") +
      "</div>" +
      btn(
        state.theme === "dark" ? "Hellmodus" : "Dunkelmodus",
        "theme",
        "secondary",
        state.theme === "dark" ? "sun" : "moon",
      ),
    "menu-dialog",
  );
}
function searchResults(q) {
  q = q.toLowerCase().trim();
  if (!q) return '<p class="muted">Suche nach einem Skill, Lernthema, Kurs oder Projekt.</p>';
  let results = [];
  topicGroups.forEach((g) => {
    if (
      [g.title, moduleName(g.module), g.description, ...objectives(g).map((o) => o.title)]
        .join(" ")
        .toLowerCase()
        .includes(q)
    )
      results.push({ label: g.title, sub: moduleName(g.module) + " · Lernziel", action: "learn", id: g.id });
  });
  Object.values(catalog).forEach((r) => {
    if ([r.name, r.chapters, r.why].join(" ").toLowerCase().includes(q))
      results.push({ label: r.name, sub: "Ressource", action: "resource", id: r.id });
  });
  projects.forEach((p, i) => {
    if (
      [p.join(" "), briefs[i].brief, ...briefs[i].prereq.map((id) => groupMap.get(id)?.title || "")]
        .join(" ")
        .toLowerCase()
        .includes(q)
    )
      results.push({ label: p[0], sub: "Projekt · " + p[1], action: "go", dest: "projects/project-" + i });
  });
  return results.length
    ? results
        .slice(0, 40)
        .map(
          (r) =>
            '<button class="search-result" data-action="' +
            r.action +
            '" ' +
            (r.id ? 'data-id="' + esc(r.id) + '"' : 'data-dest="' + esc(r.dest) + '"') +
            ">" +
            icon(r.action === "resource" ? "resources" : r.action === "learn" ? "code" : "projects") +
            '<span class="grow"><strong>' +
            esc(r.label) +
            '</strong><span class="meta" style="display:block">' +
            esc(r.sub) +
            "</span></span>" +
            icon("chev") +
            "</button>",
        )
        .join("")
    : '<p class="muted">Keine Ergebnisse.</p>';
}
function showSearch() {
  modal(
    "Alles durchsuchen",
    searchBar("global-search", "", "Flexbox, CS50, Todo …") +
      '<div class="stack gap6" id="global-results">' +
      searchResults("") +
      "</div>",
  );
  $("#global-search").focus();
}
function showLog() {
  modal(
    "Lernzeit erfassen",
    '<form class="form-grid" id="log-form"><label class="field">Datum<input name="date" type="date" value="' +
      dateStr(new Date()) +
      '" required></label><label class="field">Thema<input name="topic" type="text" maxlength="120" value="' +
      esc(nextGroup().title) +
      '" required></label><label class="field">Minuten<input name="minutes" type="number" value="' +
      state.dailyMinutes +
      '" min="1" max="1440" required></label><div class="dialog-footer">' +
      btn("Abbrechen", "close", "secondary") +
      '<button type="submit" class="btn primary">Speichern</button></div></form>',
  );
}
function showObjective(gid, oid) {
  const g = groupMap.get(gid),
    old = (state.custom[gid] || []).find((o) => o.id === oid);
  if (!g) return;
  modal(
    old ? "Lernziel bearbeiten" : "Eigenes Lernziel hinzufügen",
    '<p class="muted">' +
      esc(g.title) +
      '</p><form class="form-grid" id="objective-form" data-id="' +
      gid +
      '" data-objective="' +
      esc(oid || "") +
      '"><label class="field">Lernziel<input name="title" type="text" maxlength="200" value="' +
      esc(old?.title || "") +
      '" placeholder="Was möchtest du können?" required></label><div class="dialog-footer">' +
      (old
        ? btn(
            "Löschen",
            "delete-objective",
            "danger",
            "trash",
            'data-id="' + gid + '" data-objective="' + oid + '"',
          )
        : "") +
      btn("Abbrechen", "close", "secondary") +
      '<button type="submit" class="btn primary">Speichern</button></div></form>',
  );
}
function showReview(id) {
  const g = groupMap.get(id);
  if (!g) return;
  let d = new Date();
  d.setDate(d.getDate() + 7);
  modal(
    "Wiederholung planen",
    '<p class="muted">' +
      esc(g.title) +
      ' · Wiederhole das Thema aus dem Gedächtnis und prüfe die selbstständige Anwendung.</p><form class="form-grid" id="review-form" data-id="' +
      id +
      '"><label class="field">Datum<input type="date" name="date" value="' +
      esc(state.review[id] || dateStr(d)) +
      '" required></label><div class="dialog-footer">' +
      btn("Abbrechen", "close", "secondary") +
      '<button class="btn primary" type="submit">Speichern</button></div></form>',
  );
}
function showProjectStatus(i) {
  modal(
    projects[i][0],
    '<div class="level-list">' +
      Object.entries(projectStatus)
        .map(
          ([v, t]) =>
            '<button class="level-option ' +
            ((state.projects[i] || "todo") === v ? "current" : "") +
            '" data-action="set-project" data-id="' +
            i +
            '" data-value="' +
            v +
            '"><span class="grow strong">' +
            t +
            "</span>" +
            ((state.projects[i] || "todo") === v ? icon("check") : "") +
            "</button>",
        )
        .join("") +
      "</div>",
  );
}
function exportBackup() {
  state.lastBackup = dateStr(new Date());
  save();
  const a = document.createElement("a"),
    url = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: "application/json" }));
  a.href = url;
  a.download = "devpath-backup-" + dateStr(new Date()) + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1200);
  toast("Backup erstellt");
  if (routePage === "dashboard" && !$("#modal").open) render({ jump: false });
}
function showImport() {
  modal(
    "Backup wiederherstellen",
    '<p>Wähle ein DevPath V1-, V2- oder V3-Backup. Die aktuellen Fortschrittsdaten werden erst nach deiner Bestätigung ersetzt. Exportiere vorher ein zusätzliches Backup.</p><label class="field">JSON-Backup<input id="import-file" type="file" accept=".json,application/json"></label>' +
      btn("Aktuelles Backup exportieren", "export", "secondary", "download"),
  );
}
function toggleTheme() {
  state.theme = state.theme === "dark" ? "light" : "dark";
  save();
  closeModal();
  render({ jump: false });
}
function resetFilters(page) {
  if (page === "roadmap") {
    roadSearch = "";
    roadFilter = "all";
  } else if (page === "skills") {
    skillSearch = "";
  } else if (page === "resources") {
    resourceSearch = "";
    resourceFilter = "all";
  } else if (page === "projects") {
    projectSearch = "";
    projectFilter = "all";
  }
}
function handleAction(t) {
  const a = t.dataset.action,
    id = t.dataset.id;
  if (a === "skip") {
    document.getElementById("content").focus();
    document.getElementById("content").scrollIntoView();
  } else if (a === "close") closeModal();
  else if (a === "navigation") showNavigation();
  else if (a === "toc") showToc();
  else if (a === "search") showSearch();
  else if (a === "go") {
    closeModal();
    const dest = t.dataset.dest;
    if (dest.includes("/")) resetFilters(dest.split("/")[0]);
    navigate(dest);
  } else if (a === "jump") {
    closeModal();
    resetFilters(routePage);
    prepareOpen(id);
    navigate(routePage + "/" + id);
  } else if (a === "learn") learn(id);
  else if (a === "remember") {
    rememberTopic(id);
    toast("Als aktuelles Lernthema gespeichert");
    render({ jump: false });
  } else if (a === "resource") showResource(id);
  else if (a === "levels") showLevels();
  else if (a === "log-today") {
    const g = nextGroup();
    ensureSession(g);
    if (!state.sessionPlan.logged && state.sessionPlan.done.length === 4) {
      state.sessions.push({
        id: uid(),
        date: dateStr(new Date()),
        minutes: state.dailyMinutes,
        topic: g.title,
      });
      state.sessionPlan.logged = true;
      save();
      render({ jump: false });
      toast("Lernzeit gespeichert");
    }
  } else if (a === "log-project") {
    state.sessions.push({
      id: uid(),
      date: dateStr(new Date()),
      minutes: state.dailyMinutes,
      topic: projects[currentProject()][0],
    });
    save();
    render({ jump: false });
    toast("Lernzeit gespeichert");
  } else if (a === "duration") {
    state.dailyMinutes = Number(t.dataset.value);
    save();
    render({ jump: false });
  } else if (a === "log") showLog();
  else if (a === "theme") toggleTheme();
  else if (a === "export") exportBackup();
  else if (a === "import") showImport();
  else if (a === "review") showReview(id);
  else if (a === "clear-review") {
    showReviewResult(id);
  } else if (a === "add-objective") showObjective(id);
  else if (a === "edit-objective") showObjective(id, t.dataset.objective);
  else if (a === "delete-objective") {
    if (confirm("Eigenes Lernziel löschen?")) {
      state.custom[id] = (state.custom[id] || []).filter((o) => o.id !== t.dataset.objective);
      delete state.checks[t.dataset.objective];
      save();
      closeModal();
      render({ jump: false });
      toast("Lernziel gelöscht");
    }
  } else if (a === "set-level") {
    if (t.dataset.scope === "g" && Number(t.dataset.value) >= 3) {
      showEvidence(id, Number(t.dataset.value));
      return;
    }
    const n = Number(t.dataset.value);
    if (between(n, 0, 5)) {
      (t.dataset.scope === "g" ? state.topicMastery : state.mastery)[id] = n;
      save();
      closeModal();
      render({ jump: false });
      toast("Kompetenz gespeichert");
    }
  } else if (a === "project-status") showProjectStatus(Number(id));
  else if (a === "set-project") {
    if (t.dataset.value === "done" && state.projects[id] !== "done") {
      closeModal();
      navigate("projects/project-" + id);
      toast("Erfülle die Anforderungen und die Abschlussprüfung.");
      return;
    }
    state.projects[id] = t.dataset.value;
    if (t.dataset.value === "doing" && routeParts()[1] === "project-" + id) activeProjectTabs[id] = "tasks";
    save();
    closeModal();
    render({ jump: false });
    toast("Projektstatus gespeichert");
  } else if (a === "delete-session") {
    if (confirm("Lerneintrag löschen?")) {
      state.sessions = state.sessions.filter((s) => s.id !== id);
      save();
      render({ jump: false });
    }
  } else if (a === "project-tab") {
    closeModal();
    setProjectTab(Number(id), t.dataset.value);
  } else if (a === "preview-mode") {
    previewModes[Number(id)] = t.dataset.value;
    render({ jump: false });
    document
      .querySelector('[data-action="preview-mode"][data-value="' + t.dataset.value + '"]')
      ?.focus({ preventScroll: true });
  } else if (a === "finish-project") {
    const i = Number(id),
      b = briefs[i];
    if (b && b.requirements.every((_, j) => state.requirements[b.id + ":" + j]) && state.finalChecks[b.id]) {
      state.projects[i] = "done";
      save();
      render({ jump: false });
      toast("Projekt abgeschlossen. Mastery bleibt separat.");
    }
  } else if (a === "review-result") {
    const pass = t.dataset.value === "pass",
      old = state.reviewHistory[id]?.count || 0;
    state.reviewHistory[id] = { count: pass ? Math.min(100, old + 1) : 0, date: dateStr(new Date()) };
    scheduleReview(id, pass ? [3, 7, 14, 30, 60][Math.min(old, 4)] : 1);
    save();
    closeModal();
    render({ jump: false });
    toast("Nächste Wiederholung geplant");
  } else if (a === "filter") {
    const v = t.dataset.value,
      k = t.dataset.filter;
    if (k === "road") roadFilter = v;
    if (k === "projects") projectFilter = v;
    if (k === "resources") resourceFilter = v;
    render({ jump: false });
  }
}
function scheduleReview(id, days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  state.review[id] = dateStr(d);
}
function showReviewResult(id) {
  const g = groupMap.get(id);
  if (!g) return;
  modal(
    "Wiederholung prüfen",
    "<p>" +
      esc(g.assessment) +
      '</p><p class="muted">Löse die Aufgabe ohne Vorlage. Wie lief es?</p><div class="row wrap">' +
      btn(
        "Selbstständig geschafft",
        "review-result",
        "primary",
        "check",
        'data-id="' + id + '" data-value="pass"',
      ) +
      btn("Noch unsicher", "review-result", "secondary", "flag", 'data-id="' + id + '" data-value="retry"') +
      "</div>",
  );
}
function showEvidence(id, n) {
  const g = groupMap.get(id);
  modal(
    "Kompetenznachweis · Level " + n,
    "<p>" +
      esc(levelDescriptions[n]) +
      '</p><div class="inline-panel"><h4>Prüfaufgabe</h4><p>' +
      esc(g.assessment) +
      '</p></div><p class="meta">Eigene Einschätzung, kein automatisierter Code-Test. Level 5 setzt Transfer und spätere Wiederholung voraus.</p><form id="evidence-form" data-id="' +
      id +
      '" data-level="' +
      n +
      '" class="form-grid"><label class="field">Was hast du selbst umgesetzt und geprüft?<textarea name="note" required maxlength="1000" placeholder="Beschreibe dein Ergebnis oder notiere einen lokalen Projektlink"></textarea></label><button class="btn primary" type="submit">Nachweis speichern</button></form>',
  );
}
function topicExtras(g) {
  const ps = relatedProjects(g),
    ev = state.evidence[g.id] || [];
  return (
    '<div class="v3-topic-extra"><h4>Praxisprojekte</h4>' +
    (ps.length
      ? '<div class="row wrap">' +
        ps.map((i) => projectLink(i, projects[i][0], "secondary small")).join("") +
        "</div>"
      : '<p class="meta">Nutze die Übung und die Verständnisprüfung dieses Themas.</p>') +
    '<details class="hint"><summary>Kompetenznachweise (' +
    ev.length +
    ")</summary>" +
    (ev.length
      ? ev
          .map(
            (e) =>
              '<p class="evidence-item"><b>Level ' +
              e.level +
              " · " +
              esc(e.date) +
              "</b><br>" +
              esc(e.note) +
              "</p>",
          )
          .join("")
      : '<p class="meta">Wähle Level 3 oder höher, um einen eigenen Nachweis zu dokumentieren.</p>') +
    "</details></div>"
  );
}
function ensureSession(g) {
  let date = dateStr(new Date());
  if (state.sessionPlan.date !== date || state.sessionPlan.topic !== g.id)
    state.sessionPlan = { date, topic: g.id, done: [] };
}
function dailyPanel(g) {
  ensureSession(g);
  const n = state.dailyMinutes,
    review = Math.round(n * 0.15),
    theory = Math.round(n * 0.35),
    practice = Math.round(n * 0.4),
    finish = n - review - theory - practice,
    due = reviews()[0],
    rs = g.resources[0];
  const steps = [
    due || Object.keys(state.checks).length
      ? [review, "Wiederholen", due ? due.title : "Erkläre das zuletzt gelernte Konzept ohne Vorlage."]
      : [review, "Einstieg", "Notiere kurz, was du über " + g.title + " schon weißt."],
    [theory, "Lernen", objectives(g).find((o) => !state.checks[o.id])?.title || g.title],
    [practice, "Selbst üben", g.exercise],
    [finish, "Prüfen", g.assessment],
  ];
  const current = steps.findIndex((_, i) => !state.sessionPlan.done.includes(i));
  const step = ([min, title, desc], i) =>
    '<div class="daily-step"><label><input type="checkbox" data-daily="' +
    i +
    '" ' +
    (state.sessionPlan.done.includes(i) ? "checked" : "") +
    "><span><b>" +
    title +
    " · " +
    min +
    " min</b><small>" +
    esc(desc) +
    "</small></span></label></div>";
  const times =
    '<div class="row wrap gap6" role="group" aria-label="Zeit für heute"><span class="meta">Zeit:</span>' +
    [15, 30, 60]
      .map(
        (m) =>
          '<button type="button" class="btn secondary small ' +
          (n === m ? "selected" : "") +
          '" aria-pressed="' +
          (n === m) +
          '" data-action="duration" data-value="' +
          m +
          '">' +
          m +
          " min</button>",
      )
      .join("") +
    "</div>";
  return (
    '<section class="card stack daily-panel"><div><span class="meta">' +
    esc(moduleName(g.module)) +
    '</span><h2 class="daily-title">' +
    esc(g.title) +
    "</h2></div>" +
    times +
    '<div class="row between"><span class="meta">' +
    state.sessionPlan.done.length +
    " von 4 Schritten erledigt</span></div>" +
    (current < 0
      ? '<p class="completed-note">Für heute geschafft.</p>' +
        (state.sessionPlan.logged
          ? '<p class="meta">Lernzeit ist gespeichert.</p>'
          : btn(n + " Minuten speichern", "log-today", "primary", "plus"))
      : '<div class="daily-next">' + step(steps[current], current) + "</div>") +
    '<div class="row wrap">' +
    topicLink(g, "Thema öffnen", "primary") +
    (due ? topicLink(due, "Fällige Wiederholung", "secondary") : "") +
    "</div>" +
    '<details class="hint" id="today-steps" data-detail="today-steps" ' +
    (opened.has("today-steps") ? "open" : "") +
    '><summary>Alle Schritte & Material</summary><div class="stack"><p class="muted">' +
    esc(g.description) +
    '</p><div class="daily-steps">' +
    steps.map(step).join("") +
    "</div>" +
    (rs ? resourceButton(rs) : "") +
    "</div></details></section>"
  );
}
function projectNextPanel() {
  let i = projects.findIndex((_, j) => state.projects[j] === "doing");
  if (i < 0)
    i = projects.findIndex(
      (_, j) => state.projects[j] !== "done" && readiness(j).ready === readiness(j).total,
    );
  if (i < 0) i = 0;
  return (
    '<section class="card stack"><div class="row wrap between"><div class="grow"><span class="meta">Praktische Anwendung</span><h2>' +
    esc(projects[i][0]) +
    "</h2><p>" +
    esc(briefs[i].brief) +
    "</p></div>" +
    projectLink(i, "Projekt ansehen") +
    "</div></section>"
  );
}
function durationPanel() {
  return (
    '<div class="card stack"><label class="field">Lernzeit pro Tag<select id="daily-duration">' +
    [15, 30, 45, 60, 90, 120, 180]
      .map(
        (n) =>
          '<option value="' +
          n +
          '" ' +
          (state.dailyMinutes === n ? "selected" : "") +
          ">" +
          n +
          " Minuten</option>",
      )
      .join("") +
    '</select></label><p class="meta">Letztes Backup: ' +
    esc(state.lastBackup || "noch nicht erfasst") +
    "</p></div>"
  );
}
document.addEventListener("click", (e) => {
  const t = e.target.closest("button");
  if (!t) return;
  if (t.id === "theme") {
    toggleTheme();
    return;
  }
  if (t.dataset.levelscope) {
    showLevels(t.dataset.levelscope, t.dataset.levelid);
    return;
  }
  if (t.dataset.action) handleAction(t);
});
document.addEventListener(
  "toggle",
  (e) => {
    const el = e.target;
    if (el.tagName !== "DETAILS" || !el.dataset.detail || !el.isConnected) return;
    if (el.open) opened.add(el.id);
    else opened.delete(el.id);
  },
  true,
);
document.addEventListener("change", async (e) => {
  const t = e.target;
  if (t.dataset.filterChoice) {
    if (t.dataset.filterChoice === "projects") {
      projectFilter = t.value;
      refreshResults("project-results", projectResults());
    } else if (t.dataset.filterChoice === "resources") {
      resourceFilter = t.value;
      refreshResults("resource-results", resourceResults());
    }
    return;
  }
  if (t.dataset.requirement || t.dataset.final) {
    const attr = t.dataset.requirement ? "data-requirement" : "data-final",
      key = t.dataset.requirement || t.dataset.final;
    if (t.dataset.requirement) state.requirements[key] = t.checked;
    else state.finalChecks[key] = t.checked;
    save();
    render({ jump: false });
    document.querySelector("[" + attr + '="' + key + '"]')?.focus({ preventScroll: true });
  } else if (t.dataset.daily !== undefined) {
    const n = Number(t.dataset.daily);
    const g = nextGroup();
    ensureSession(g);
    state.sessionPlan.done = t.checked
      ? [...new Set([...state.sessionPlan.done, n])]
      : state.sessionPlan.done.filter((x) => x !== n);
    save();
    render({ jump: false });
  } else if (t.id === "daily-duration") {
    state.dailyMinutes = Number(t.value);
    save();
    render({ jump: false });
  } else if (t.dataset.check) {
    state.checks[t.dataset.check] = t.checked;
    save();
    t.closest(".checkrow").classList.toggle("done", t.checked);
    updateCounts();
    const g = topicGroups.find((x) => objectives(x).some((o) => o.id === t.dataset.check));
    if (t.checked && g && stats([g]).p === 100 && !state.review[g.id] && !state.reviewHistory[g.id]) {
      scheduleReview(g.id, 3);
      save();
      toast("Thema fertig. Wiederholung in 3 Tagen geplant.");
    }
  } else if (t.dataset.projectcheck) {
    state.projectChecks[t.dataset.projectcheck] = t.checked;
    save();
    t.closest(".checkrow").classList.toggle("done", t.checked);
  } else if (t.id === "import-file" && t.files[0]) {
    try {
      const raw = JSON.parse(await t.files[0].text());
      if (
        !raw ||
        typeof raw.checks !== "object" ||
        typeof raw.mastery !== "object" ||
        typeof raw.projects !== "object" ||
        !Array.isArray(raw.sessions)
      )
        throw Error("Ungültiges DevPath-Backup");
      const next = normalize(raw);
      if (!confirm("Lokalen Fortschritt durch dieses Backup ersetzen?")) return;
      localStorage.setItem("devpath-before-restore", localStorage.getItem(KEY) || JSON.stringify(state));
      state = next;
      storageBlocked = false;
      save();
      closeModal();
      render({ jump: false });
      toast("Backup importiert; vorheriger Stand gesichert");
    } catch {
      toast("Ungültiges DevPath-Backup");
    }
  }
});
document.addEventListener("input", (e) => {
  const t = e.target;
  if (t.dataset.note) {
    state.notes[t.dataset.note] = t.value;
    save();
    return;
  }
  if (t.id === "road-search") {
    roadSearch = t.value;
    refreshResults("road-results", roadResults());
  } else if (t.id === "skill-search") {
    skillSearch = t.value;
    refreshResults("skill-results", skillResults());
  } else if (t.id === "project-search") {
    projectSearch = t.value;
    refreshResults("project-results", projectResults());
  } else if (t.id === "resource-search") {
    resourceSearch = t.value;
    refreshResults("resource-results", resourceResults());
  } else if (t.id === "global-search") refreshResults("global-results", searchResults(t.value));
});
document.addEventListener("submit", (e) => {
  const f = e.target;
  if (!["log-form", "objective-form", "review-form", "evidence-form"].includes(f.id)) return;
  e.preventDefault();
  const x = new FormData(f);
  if (f.id === "evidence-form") {
    const id = f.dataset.id,
      n = Number(f.dataset.level),
      note = String(x.get("note")).trim();
    if (!groupMap.has(id) || !between(n, 3, 5) || !note) return;
    state.evidence[id] ||= [];
    if (
      n === 5 &&
      (!state.evidence[id].some((e) => e.level === 4 && e.date < (state.reviewHistory[id]?.date || "")) ||
        !(state.reviewHistory[id]?.count > 0))
    ) {
      toast("Für Level 5 brauchst du Transfer-Nachweis und eine spätere Wiederholungsprüfung.");
      return;
    }
    state.evidence[id].push({ level: n, date: dateStr(new Date()), note: note.slice(0, 1000) });
    state.topicMastery[id] = n;
    if (!state.review[id]) scheduleReview(id, 3);
    save();
    closeModal();
    render({ jump: false });
    toast("Selbstnachweis gespeichert");
  }
  if (f.id === "log-form") {
    const date = String(x.get("date")),
      minutes = Number(x.get("minutes")),
      topic = String(x.get("topic")).trim();
    if (!validDate(date) || !between(minutes, 1, 1440) || !topic) return;
    state.sessions.push({ id: uid(), date, minutes, topic: topic.slice(0, 120) });
    save();
    closeModal();
    render({ jump: false });
    toast("Lernzeit gespeichert");
  }
  if (f.id === "objective-form") {
    const id = f.dataset.id,
      oid = f.dataset.objective,
      title = String(x.get("title")).trim();
    if (!title || !groupMap.has(id)) return;
    state.custom[id] ||= [];
    if (oid) {
      const o = state.custom[id].find((o) => o.id === oid);
      if (o) o.title = title.slice(0, 200);
    } else state.custom[id].push({ id: "custom-" + uid(), title: title.slice(0, 200) });
    save();
    closeModal();
    render({ jump: false });
    toast("Lernziel gespeichert");
  }
  if (f.id === "review-form") {
    const date = String(x.get("date")),
      id = f.dataset.id;
    if (!validDate(date) || !groupMap.has(id)) return;
    state.review[id] = date;
    save();
    closeModal();
    render({ jump: false });
    toast("Wiederholung eingeplant");
  }
});
window.addEventListener("hashchange", () => {
  const [, target] = routeParts();
  if (!target) window.scrollTo(0, 0);
  render();
});
document.addEventListener("keydown", (e) => {
  const t = e.target.closest?.("[role=tab]");
  if (t && ["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) {
    e.preventDefault();
    const i = projectTabs.findIndex((x) => x[0] === t.dataset.value),
      j = e.key === "Home" ? 0 : e.key === "End" ? 3 : (i + (e.key === "ArrowLeft" ? 3 : 1)) % 4;
    setProjectTab(Number(t.dataset.id), projectTabs[j][0]);
    return;
  }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    showSearch();
  }
});
render();
if ("serviceWorker" in navigator && location.protocol !== "file:")
  navigator.serviceWorker.register("sw.js").catch(() => {});
if (storageWarning) toast("Lokale Daten konnten nicht gelesen werden. Prüfe dein Backup.");
