// Summit: a personal work board.
// Plan the day on a timeline, run tasks through a board, get reminders, focus, and track what gets done.
(() => {
  'use strict';

  const KEY = 'summit:v2';
  const OLD_KEY = 'summit:v1';
  const DEMO = new URLSearchParams(location.search).has('demo'); // ?demo loads sample data in memory only

  // ---------- helpers ----------
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const pad = (n) => String(n).padStart(2, '0');
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  const I = {
    check: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.2 4.2L19 7"/></svg>',
    plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
    x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    more: '<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/></svg>',
    trash: '<svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
    clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
    cal: '<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
    bell: '<svg viewBox="0 0 24 24"><path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M7 5l12 7-12 7z"/></svg>',
    pause: '<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg>',
    stop: '<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>',
    target: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8"/></svg>',
    subs: '<svg viewBox="0 0 24 24"><path d="M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/></svg>',
    chat: '<svg viewBox="0 0 24 24"><path d="M5 18.5V6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H8z"/></svg>',
    activity: '<svg viewBox="0 0 24 24"><path d="M3 12h4l3-7 4 14 3-7h4"/></svg>',
    arrow: '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    left: '<svg viewBox="0 0 24 24"><path d="m15 6-6 6 6 6"/></svg>',
    right: '<svg viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg>',
    sun: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    moon: '<svg viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
    board: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="5" height="16" rx="1.5"/><rect x="10" y="4" width="5" height="11" rx="1.5"/><rect x="17" y="4" width="4" height="7" rx="1.5"/></svg>',
    list: '<svg viewBox="0 0 24 24"><path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/></svg>',
    chart: '<svg viewBox="0 0 24 24"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
    gear: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/></svg>',
    copy: '<svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>',
    inbox: '<svg viewBox="0 0 24 24"><path d="M3 13h5l1.5 3h5L16 13h5M5 5h14l2 8v6H3v-6z"/></svg>',
    flag: '<svg viewBox="0 0 24 24"><path d="M5 21V4M5 4h11l-2 4 2 4H5"/></svg>',
    undo: '<svg viewBox="0 0 24 24"><path d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/></svg>',
    download: '<svg viewBox="0 0 24 24"><path d="M12 4v12M7 11l5 5 5-5M4 20h16"/></svg>',
    upload: '<svg viewBox="0 0 24 24"><path d="M12 20V8M7 13l5-5 5 5M4 4h16"/></svg>',
    folder: '<svg viewBox="0 0 24 24"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>',
    edit: '<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16zM14 6l4 4"/></svg>',
    repeat: '<svg viewBox="0 0 24 24"><path d="M17 2.5l3 3-3 3M4 11V9.5a4 4 0 0 1 4-4h12M7 21.5l-3-3 3-3M20 13v1.5a4 4 0 0 1-4 4H4"/></svg>',
    flame: '<svg viewBox="0 0 24 24"><path d="M12 21.5c3.9 0 6.5-2.6 6.5-6.2 0-3.6-2.7-5.4-3.7-8.8-.3-1-1.6-1.2-2.1-.3-.8 1.6-1.1 3.3-2.6 4.3-.4-1-.9-1.6-1.6-2.1-.5-.3-1.1 0-1.2.5-.5 2.4-1.8 3.4-1.8 6.4 0 3.6 2.6 6.2 6.5 6.2z"/></svg>',
    quote: '<svg viewBox="0 0 24 24"><path d="M4 18v-5.5C4 8.4 6 6 9.5 5.5M14 18v-5.5c0-4.1 2-6.5 5.5-7M4 12.5h5V18H4zM14 12.5h5V18h-5z"/></svg>',
    shuffle: '<svg viewBox="0 0 24 24"><path d="M3 7h3.5c5 0 6 10 11 10H21M18 14l3 3-3 3M3 17h3.5c1.7 0 2.9-1.2 3.9-2.7M13.6 9.7C14.6 8.2 15.8 7 17.5 7H21M18 4l3 3-3 3"/></svg>',
    sunset: '<svg viewBox="0 0 24 24"><path d="M3 18h18M5.5 14.5a6.5 6.5 0 0 1 13 0M12 3v4M9 5.5l3 3 3-3M3.5 10.5l1.4 1M20.5 10.5l-1.4 1M8 21.5h8"/></svg>',
    calplus: '<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4M12 13v5M9.5 15.5h5"/></svg>',
    external: '<svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
    music: '<svg viewBox="0 0 24 24"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/></svg>',
    wave: '<svg viewBox="0 0 24 24"><path d="M3 12h2M7 8v8M11 5v14M15 9v6M19 7v10M21 12h0"/></svg>',
    commit: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.5"/><path d="M2.5 12h6M15.5 12h6"/></svg>',
    cloud: '<svg viewBox="0 0 24 24"><path d="M7 18.5h10.5a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.6 9.1 4.75 4.75 0 0 0 7 18.5z"/></svg>',
    down: '<svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>',
    expand: '<svg viewBox="0 0 24 24"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg>',
    trophy: '<svg viewBox="0 0 24 24"><path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4.5a3 3 0 0 0 3.6 4M16 6h3.5a3 3 0 0 1-3.6 4M12 13v4M8.5 20.5h7M10 17h4"/></svg>',
  };
  function icon(name) {
    const t = document.createElement('template');
    t.innerHTML = I[name];
    return t.content.firstChild;
  }

  // Tiny DOM helper. Text children are always inserted as text, never as HTML.
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'html') el.innerHTML = v; // only used with static strings built in this file
      else if (k === 'dataset') Object.assign(el.dataset, v);
      else if (k === 'style' && typeof v === 'object') for (const [sk, sv] of Object.entries(v)) { if (sk.startsWith('--')) el.style.setProperty(sk, sv); else el.style[sk] = sv; }
      else if (k === 'value') el.value = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const kid of kids.flat()) {
      if (kid == null || kid === false) continue;
      el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
    }
    return el;
  }

  // ---------- dates & times ----------
  const dkey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const today = () => dkey(new Date());
  const addDays = (k, n) => { const d = parse(k); d.setDate(d.getDate() + n); return dkey(d); };
  const mondayOf = (k) => { const d = parse(k); return addDays(k, -((d.getDay() + 6) % 7)); };
  const dayOf = (ms) => dkey(new Date(ms));
  const toMin = (t) => { const [a, b] = t.split(':').map(Number); return a * 60 + b; };
  const fromMin = (m) => `${pad(Math.floor(m / 60) % 24)}:${pad(m % 60)}`;
  const nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };

  function fmtTime(t, short) {
    if (!t) return '';
    if (S.settings.clock === '24') return t;
    const [H, M] = t.split(':').map(Number);
    const ap = H < 12 ? 'AM' : 'PM';
    const hh = H % 12 || 12;
    return short && M === 0 ? `${hh} ${ap}` : `${hh}:${pad(M)} ${ap}`;
  }
  function fmtDur(m) {
    if (!m) return '0m';
    const H = Math.floor(m / 60), M = Math.round(m % 60);
    return H ? (M ? `${H}h ${M}m` : `${H}h`) : `${M}m`;
  }
  function dateLabel(k) {
    if (!k) return '';
    const t = today();
    if (k === t) return 'Today';
    if (k === addDays(t, 1)) return 'Tomorrow';
    if (k === addDays(t, -1)) return 'Yesterday';
    const d = parse(k), diff = Math.round((d - parse(t)) / 864e5);
    if (diff > 1 && diff < 7) return d.toLocaleDateString('en-US', { weekday: 'long' });
    const opts = { month: 'short', day: 'numeric' };
    if (d.getFullYear() !== new Date().getFullYear()) opts.year = 'numeric';
    return d.toLocaleDateString('en-US', opts);
  }
  function ago(ms) {
    const s = (Date.now() - ms) / 1000;
    if (s < 60) return 'just now';
    if (s < 3600) return `${Math.floor(s / 60)}m ago`;
    if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
    if (s < 86400 * 7) return `${Math.floor(s / 86400)}d ago`;
    return new Date(ms).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  // ---------- model ----------
  // Statuses are configurable (Configure columns). Each one belongs to a category, which is what the
  // rest of the app reasons about: backlog, todo (to do), doing (in progress) or done.
  // The four built-in statuses always exist; their ids double as the default status of each category.
  const CATS = { backlog: { name: 'Backlog', c: 'var(--s-backlog)' }, todo: { name: 'To do', c: 'var(--s-todo)' }, doing: { name: 'In progress', c: 'var(--s-doing)' }, done: { name: 'Done', c: 'var(--s-done)' } };
  const BUILTIN = ['backlog', 'todo', 'doing', 'done'];
  const defaultStatuses = () => [
    { id: 'backlog', name: 'Backlog', cat: 'backlog' },
    { id: 'todo', name: 'To Do', cat: 'todo' },
    { id: 'doing', name: 'In Progress', cat: 'doing' },
    { id: 'done', name: 'Done', cat: 'done' },
  ];
  let ST = {};
  let STATUSES = [];
  function syncStatuses() {
    STATUSES = S.statuses.map((x) => ({ ...x, c: CATS[x.cat].c }));
    ST = Object.fromEntries(STATUSES.map((x) => [x.id, x]));
  }
  const catOf = (sid) => ST[sid]?.cat || (BUILTIN.includes(sid) ? sid : 'todo');
  const stOf = (sid) => ST[sid] || ST.todo;
  const isDone = (t) => catOf(t.status) === 'done';
  const isDoing = (t) => catOf(t.status) === 'doing';
  const isBacklog = (t) => catOf(t.status) === 'backlog';
  const PRIOS = [
    { id: 'urgent', name: 'Urgent' }, { id: 'high', name: 'High' },
    { id: 'medium', name: 'Medium' }, { id: 'low', name: 'Low' },
  ];
  const PR = { urgent: 0, high: 1, medium: 2, low: 3 };
  const PRIO_NAME = Object.fromEntries(PRIOS.map((p) => [p.id, p.name]));
  const COLORS = ['#7c6cff', '#3ecf8e', '#f5b942', '#f0506e', '#3fb5f0', '#e66cd1', '#ff8a4c', '#8a94a6'];
  const DURS = [15, 30, 45, 60, 90, 120, 180, 240];
  const REMINDS = [[-1, 'No reminder'], [0, 'At start time'], [5, '5 min before'], [10, '10 min before'], [15, '15 min before'], [30, '30 min before'], [60, '1 hour before']];

  const defaultSettings = () => ({ theme: 'system', clock: '12', dayStart: 7, dayEnd: 23, remind: 10, dur: 30, focusMin: 25, notify: false, sound: true, ambient: true, scene: 'space', rituals: true, planTime: '09:00', reviewTime: '18:00', missed: true });
  const defaultProjects = () => [
    { id: 'p-work', name: 'Work', key: 'WRK', color: COLORS[0] },
    { id: 'p-personal', name: 'Personal', key: 'PER', color: COLORS[1] },
    { id: 'p-learn', name: 'Learning', key: 'LRN', color: COLORS[2] },
  ];
  const fresh = () => ({ v: 2, seq: 0, tasks: [], projects: defaultProjects(), statuses: defaultStatuses(), focus: [], settings: defaultSettings(), timer: null, lastBrief: null, rituals: {}, miles: {}, deleted: {}, music: { sources: [], current: null, auto: true }, github: { logins: [] } });

  function normalize(s) {
    const out = { ...fresh(), ...s };
    out.settings = { ...defaultSettings(), ...(s.settings || {}) };
    if (!Array.isArray(out.projects)) out.projects = defaultProjects();
    if (!Array.isArray(out.focus)) out.focus = [];
    if (!out.rituals || typeof out.rituals !== 'object') out.rituals = {};
    if (!out.miles || typeof out.miles !== 'object') out.miles = {};
    if (!out.deleted || typeof out.deleted !== 'object') out.deleted = {};
    out.music = { sources: [], current: null, auto: true, ...(s.music || {}) };
    if (!Array.isArray(out.music.sources)) out.music.sources = [];
    out.music.sources = out.music.sources.filter((x) => x && ['youtube', 'ytm'].includes(x.kind)).map((x) => ({ ...x, kind: 'ytm' }));
    const OLD = { 'yt-1am': 'ytm-1am', 'yt-coffee': 'ytm-coffee', 'yt-best': 'ytm-best', 'yt-compilations': 'ytm-compilations', 'ytm-cornfield': 'yt-cornfield' };
    if (OLD[out.music.current]) out.music.current = OLD[out.music.current];
    if (out.music.current && /^sp-/.test(out.music.current)) out.music.current = null;
    if (out.music.current && /^u-/.test(out.music.current) && !out.music.sources.some((x) => x.id === out.music.current)) out.music.current = null;
    out.github = { logins: [], ...(s.github || {}) };
    if (!Array.isArray(out.statuses)) out.statuses = defaultStatuses();
    out.statuses = out.statuses.filter((x) => x && x.id && x.name && CATS[x.cat]);
    for (const b of defaultStatuses()) if (!out.statuses.some((x) => x.id === b.id)) out.statuses.push(b);
    for (const x of out.statuses) if (BUILTIN.includes(x.id)) x.cat = x.id; // built-ins keep their category
    const known = new Set(out.statuses.map((x) => x.id));
    out.tasks = out.tasks.filter((t) => t && t.id && typeof t.title === 'string').map((t) => ({
      desc: '', status: 'todo', priority: 'medium', project: '', labels: [], date: null, time: null, dur: null,
      remind: out.settings.remind, subs: [], spent: 0, order: 0, createdAt: Date.now(), updatedAt: Date.now(),
      doneAt: null, log: [], remindedKey: null, repeat: null, series: null, spawned: null, missedKey: null, flag: false, ...t,
    }));
    for (const t of out.tasks) if (!known.has(t.status)) t.status = 'todo';
    out.seq = Math.max(out.seq || 0, ...out.tasks.map((t) => t.num || 0));
    return out;
  }

  // Bring tasks over from the old climbing to-do list (summit:v1). The old data is left untouched.
  function migrate() {
    let old;
    try { old = JSON.parse(localStorage.getItem(OLD_KEY)); } catch { return null; }
    if (!old || !Array.isArray(old.tasks) || !old.tasks.length) return null;
    const s = fresh();
    old.tasks.forEach((o, i) => {
      if (!o || typeof o.title !== 'string') return;
      s.tasks.push({
        id: o.id || uid(), num: ++s.seq, title: o.title, desc: '',
        status: o.done ? 'done' : 'todo', priority: o.crux ? 'high' : 'medium', project: 'p-personal',
        labels: [], date: o.day || null, time: null, dur: null, remind: s.settings.remind, subs: [], spent: 0,
        order: i, createdAt: o.createdAt || Date.now(), updatedAt: Date.now(),
        doneAt: o.done ? (o.doneAt || (o.doneOn ? parse(o.doneOn).getTime() + 12 * 36e5 : Date.now())) : null,
        log: [{ at: Date.now(), text: 'Imported from the old Summit list' }], remindedKey: null,
      });
    });
    return s;
  }

  // Your data lives only in this browser, so loading and saving are careful:
  // unreadable data is never overwritten, and a snapshot from an earlier day is kept to fall back on.
  const SNAP_KEY = `${KEY}:snapshot`;
  const readJSON = (k) => { const raw = localStorage.getItem(k); return raw ? JSON.parse(raw) : null; };
  function load() {
    if (DEMO) return normalize(demoState());
    let raw = null;
    try {
      raw = localStorage.getItem(KEY);
      const s = raw && JSON.parse(raw);
      if (s && Array.isArray(s.tasks)) return normalize(s);
    } catch { /* unreadable: handled below */ }
    if (raw) {
      // Something is stored but can't be read. Keep it aside instead of overwriting it, then try the snapshot.
      try { localStorage.setItem(`${KEY}:unreadable-${Date.now()}`, raw); } catch { /* full */ }
      try {
        const snap = readJSON(SNAP_KEY);
        if (snap && Array.isArray(snap.data?.tasks)) {
          setTimeout(() => toast('Your saved data could not be read', { sub: `Restored the snapshot from ${dateLabel(snap.day)}.`, ic: 'undo', ms: 12000 }), 800);
          try { localStorage.setItem(KEY, JSON.stringify(snap.data)); } catch { /* full */ }
          return normalize(snap.data);
        }
      } catch { /* no usable snapshot */ }
    }
    const m = migrate();
    if (m) { setTimeout(() => toast(`Brought over ${m.tasks.length} task${m.tasks.length === 1 ? '' : 's'} from your old list`, { sub: 'They are in the Personal project.' }), 600); return m; }
    return fresh();
  }
  let saveFailed = false;
  function save() {
    if (DEMO) return;
    try {
      // Once a day, before the first change, keep a copy of how things stood.
      const t = today();
      const snap = localStorage.getItem(SNAP_KEY);
      if (!snap || !snap.startsWith(`{"day":"${t}"`)) {
        const prev = localStorage.getItem(KEY);
        let ok = false;
        try { ok = Array.isArray(JSON.parse(prev)?.tasks); } catch { /* never snapshot unreadable data */ }
        if (ok) localStorage.setItem(SNAP_KEY, `{"day":"${t}","at":${Date.now()},"data":${prev}}`);
      }
      const mh = metaOf(S);
      if (metaHash !== null && mh !== metaHash) S.metaAt = Date.now();
      metaHash = mh;
      localStorage.setItem(KEY, JSON.stringify(S));
      saveFailed = false;
      syncSoon();
    } catch {
      if (!saveFailed) {
        saveFailed = true;
        setTimeout(() => toast('Couldn’t save your changes', { sub: 'Browser storage is full or blocked. Export a backup now.', ic: 'x', kind: 'remind', ms: 20000, action: { label: 'Export', fn: exportData } }), 0);
      }
    }
  }

  let S = load();
  syncStatuses();
  const byId = (id) => S.tasks.find((t) => t.id === id);
  const proj = (id) => S.projects.find((p) => p.id === id);
  const keyOf = (t) => `${proj(t.project)?.key || 'SUM'}-${t.num}`;
  const colorOf = (t) => proj(t.project)?.color || 'var(--text-3)';
  const isOpen = (t) => !isDone(t);
  const isOverdue = (t) => isOpen(t) && t.date && t.date < today();
  const byPrio = (a, b) => PR[a.priority] - PR[b.priority] || a.order - b.order;
  const byTime = (a, b) => (a.time ? 0 : 1) - (b.time ? 0 : 1) || (a.time || '').localeCompare(b.time || '') || byPrio(a, b);
  const nextOrder = (status) => Math.max(0, ...S.tasks.filter((t) => t.status === status).map((t) => t.order)) + 1;

  function makeTask(p = {}) {
    const status = p.status || 'todo';
    return {
      id: uid(), num: ++S.seq, title: '', desc: '', status, priority: 'medium',
      project: S.projects[0]?.id || '', labels: [], date: null, time: null, dur: null,
      remind: S.settings.remind, subs: [], spent: 0, order: nextOrder(status),
      createdAt: Date.now(), updatedAt: Date.now(), doneAt: catOf(status) === 'done' ? Date.now() : null,
      log: [{ at: Date.now(), text: 'Created' }], remindedKey: null, repeat: null, series: null, spawned: null, missedKey: null, flag: false, ...p,
    };
  }
  function create(p) {
    const t = makeTask(p);
    if (t.time && !t.dur) t.dur = S.settings.dur;
    if (t.date && isBacklog(t)) t.status = 'todo';
    S.tasks.push(t);
    save(); render();
    return t;
  }

  // ---------- repeating tasks (habits) ----------
  const REPEATS = [['', 'Does not repeat'], ['daily', 'Every day'], ['weekdays', 'Every weekday'], ['weekly', 'Every week'], ['monthly', 'Every month']];
  const REPEAT_NAME = Object.fromEntries(REPEATS);
  function stepDate(k, rule) {
    if (rule === 'daily') return addDays(k, 1);
    if (rule === 'weekly') return addDays(k, 7);
    if (rule === 'monthly') { const d = parse(k), day = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + 1); d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); return dkey(d); }
    if (rule === 'weekdays') { let n = addDays(k, 1); while ([0, 6].includes(parse(n).getDay())) n = addDays(n, 1); return n; }
    return null;
  }
  function nextOccurrence(t) {
    const base = t.date || today();
    let n = stepDate(base, t.repeat);
    while (n && n < today()) n = stepDate(n, t.repeat);
    return n;
  }
  // When a repeating task is completed, its next occurrence is created right away.
  function spawnNext(t) {
    if (!t.repeat || t.spawned) return;
    const series = t.series || t.id;
    t.series = series;
    const n = makeTask({
      title: t.title, desc: t.desc, priority: t.priority, project: t.project, labels: [...t.labels],
      date: nextOccurrence(t), time: t.time, dur: t.dur, remind: t.remind, repeat: t.repeat, series,
      subs: t.subs.map((x) => ({ ...x, id: uid(), done: false })), status: 'todo',
      log: [{ at: Date.now(), text: `Repeats ${REPEAT_NAME[t.repeat].toLowerCase()}` }],
    });
    n.createdAt = n.updatedAt = Date.now();
    S.tasks.push(n);
    t.spawned = n.id;
  }
  // Undoing a completion removes the next occurrence again, as long as it hasn't been touched.
  function unspawn(t) {
    const n = t.spawned && byId(t.spawned);
    if (n && n.status === 'todo' && n.updatedAt === n.createdAt) { S.tasks.splice(S.tasks.indexOf(n), 1); S.deleted[n.id] = Date.now(); }
    t.spawned = null;
  }
  // Consecutive completed occurrences of a habit, newest first.
  function habitStreak(series) {
    const list = S.tasks.filter((x) => (x.series || x.id) === series && x.date).sort((a, b) => b.date.localeCompare(a.date));
    let n = 0;
    for (const x of list) {
      if (!isDone(x) && x.date >= today()) continue;
      if (!isDone(x)) break;
      n++;
    }
    return n;
  }

  const LOGGED = {
    status: (a, b) => `Moved from ${ST[a]?.name || a} to ${ST[b]?.name || b}`,
    flag: (a, b) => (b ? 'Flagged' : 'Flag removed'),
    priority: (a, b) => `Priority changed to ${PRIO_NAME[b]}`,
    date: (a, b) => (b ? `Scheduled for ${dateLabel(b)}` : 'Date cleared'),
    time: (a, b) => (b ? `Time set to ${fmtTime(b)}` : 'Time cleared'),
    project: (a, b) => `Moved to ${proj(b)?.name || 'No project'}`,
    title: () => 'Renamed',
    repeat: (a, b) => (b ? `Set to repeat ${REPEAT_NAME[b].toLowerCase()}` : 'Stopped repeating'),
  };

  // Apply a change to a task, log it, save and re-render.
  function update(id, patch, { log = true, drawer = true } = {}) {
    const t = byId(id);
    if (!t) return;
    const notes = [];
    let changed = false;
    for (const [k, v] of Object.entries(patch)) {
      if (same(t[k], v)) continue;
      if (log && LOGGED[k]) notes.push(LOGGED[k](t[k], v));
      t[k] = v;
      changed = true;
    }
    if (!changed) return;
    const becameDone = 'status' in patch && isDone(t) && !t.doneAt;
    if ('status' in patch) t.doneAt = isDone(t) ? (t.doneAt || Date.now()) : null;
    if (becameDone) spawnNext(t);
    if ('status' in patch && !isDone(t) && t.spawned) unspawn(t);
    if ('repeat' in patch && t.repeat && !t.series) t.series = t.id;
    if (patch.date && isBacklog(t)) { notes.push(`Moved from ${stOf(t.status).name} to ${ST.todo.name}`); t.status = 'todo'; }
    if (patch.time && !t.dur) t.dur = S.settings.dur;
    t.updatedAt = Date.now();
    for (const n of notes) t.log.push({ at: Date.now(), text: n });
    save();
    render({ drawer });
    if (becameDone) setTimeout(checkMilestones, 350);
  }

  function setDone(id, done, doneStatus = 'done') {
    const t = byId(id);
    if (!t) return;
    const prev = t.status;
    update(id, { status: done ? doneStatus : (catOf(prev) === 'done' ? 'todo' : prev) });
    if (done) {
      const { left } = dayStats();
      const nxt = t.spawned && byId(t.spawned);
      toast(`Done: ${t.title}`, {
        sub: [left ? `${left} left today` : 'Nothing left today', nxt ? `Next: ${dateLabel(nxt.date)}` : ''].filter(Boolean).join(' · '),
        action: { label: 'Undo', fn: () => update(id, { status: prev }) },
      });
      if (S.timer && S.timer.id === id) stopFocus(true);
    }
  }

  function moveTo(id, sid) {
    const t = byId(id);
    if (!t || t.status === sid) return;
    if (catOf(sid) === 'done' && !isDone(t)) setDone(id, true, sid);
    else update(id, { status: sid });
  }

  function removeTask(id) {
    const i = S.tasks.findIndex((t) => t.id === id);
    if (i < 0) return;
    const [t] = S.tasks.splice(i, 1);
    S.deleted[t.id] = Date.now();
    if (drawerId === id) closeDrawer();
    if (S.timer && S.timer.id === id) S.timer = null;
    save(); render();
    toast(`Deleted ${keyOf(t)}`, { sub: t.title, ic: 'trash', action: { label: 'Undo', fn: () => { delete S.deleted[t.id]; t.updatedAt = Date.now(); S.tasks.splice(i, 0, t); save(); render(); } } });
  }

  function duplicate(id) {
    const t = byId(id);
    if (!t) return;
    const c = create({
      title: `${t.title} (copy)`, desc: t.desc, priority: t.priority, project: t.project, labels: [...t.labels],
      date: t.date, time: t.time, dur: t.dur, remind: t.remind, repeat: t.repeat, status: isDone(t) ? 'todo' : t.status,
      subs: t.subs.map((s) => ({ ...s, id: uid(), done: false })),
    });
    openTask(c.id);
  }

  const todayOpen = () => { const t = today(); return S.tasks.filter((x) => isOpen(x) && x.date && x.date <= t); };

  // ---------- quick-add parsing ----------
  const WEEKDAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const PRIO_TOKENS = { 1: 'urgent', u: 'urgent', urgent: 'urgent', 2: 'high', h: 'high', high: 'high', 3: 'medium', m: 'medium', med: 'medium', medium: 'medium', 4: 'low', l: 'low', low: 'low' };
  function findProject(q) {
    q = q.toLowerCase();
    return S.projects.find((p) => p.key.toLowerCase() === q || p.name.toLowerCase() === q)
      || S.projects.find((p) => p.name.toLowerCase().startsWith(q));
  }
  function parseTime(w) {
    let m = /^(\d{1,2})(?::(\d{2}))?(am|pm|a|p)$/i.exec(w);
    if (m) {
      let H = +m[1] % 12; const M = +(m[2] || 0);
      if (/p/i.test(m[3])) H += 12;
      if (M < 60 && +m[1] <= 12 && +m[1] > 0) return fromMin(H * 60 + M);
    }
    m = /^(\d{1,2}):(\d{2})$/.exec(w);
    if (m && +m[1] < 24 && +m[2] < 60) return fromMin(+m[1] * 60 + +m[2]);
    return null;
  }
  function parseQuick(str) {
    const out = { title: '', priority: null, project: null, date: undefined, time: null, dur: null, labels: [], status: null, repeat: null };
    const words = str.trim().split(/\s+/).filter(Boolean);
    const keep = [];
    for (let i = 0; i < words.length; i++) {
      const w = words[i], lw = w.toLowerCase();
      let m;
      if ((m = /^!(\w+)$/.exec(lw)) && PRIO_TOKENS[m[1]]) { out.priority = PRIO_TOKENS[m[1]]; continue; }
      if (w[0] === '#' && w.length > 1) { const p = findProject(w.slice(1)); if (p) { out.project = p.id; continue; } }
      if (w[0] === '+' && w.length > 1) { out.labels.push(lw.slice(1)); continue; }
      if (lw === 'today' || lw === 'tod') { out.date = today(); continue; }
      if (['tomorrow', 'tmr', 'tmrw', 'tom'].includes(lw)) { out.date = addDays(today(), 1); continue; }
      if (lw === 'backlog') { out.status = 'backlog'; continue; }
      if (['daily', 'everyday'].includes(lw)) { out.repeat = 'daily'; continue; }
      if (['weekly', 'weekdays', 'monthly'].includes(lw)) { out.repeat = lw; continue; }
      if (lw === 'every' && /^(day|weekday|week|month)$/i.test(words[i + 1] || '')) {
        out.repeat = { day: 'daily', weekday: 'weekdays', week: 'weekly', month: 'monthly' }[words[i + 1].toLowerCase()]; i++; continue;
      }
      if (lw === 'next' && /^week$/i.test(words[i + 1] || '')) { out.date = addDays(mondayOf(today()), 7); i++; continue; }
      const wd = WEEKDAYS.findIndex((d) => d === lw || d.slice(0, 3) === lw);
      if (wd >= 0) { const t = today(); const diff = (wd - parse(t).getDay() + 7) % 7; out.date = addDays(t, diff); continue; }
      if (/^\d{4}-\d{2}-\d{2}$/.test(w) && !isNaN(parse(w))) { out.date = w; continue; }
      if (lw === 'at' && parseTime(words[i + 1] || '')) continue;
      const tm = parseTime(w);
      if (tm) { out.time = tm; continue; }
      if ((m = /^(\d+(?:\.\d+)?)(m|min|mins|h|hr|hrs|hour|hours)$/i.exec(w))) {
        const n = parseFloat(m[1]) * (/^h/i.test(m[2]) ? 60 : 1);
        if (n > 0 && n <= 720) { out.dur = Math.round(n); continue; }
      }
      keep.push(w);
    }
    out.title = keep.join(' ');
    if ((out.time || out.repeat) && out.date === undefined) out.date = today();
    return out;
  }

  // ---------- routing & filters ----------
  const VIEWS = { today: 'My Day', board: 'Board', week: 'Week', list: 'All tasks', reports: 'Reports' };
  let route = 'today';
  const F = { project: '', prio: '', text: '' };
  let weekOffset = 0;
  let listTab = 'open';
  let listSort = { k: 'date', dir: 1 };
  let showAllDone = false;

  const VIEW = $('#view');
  const DR = $('#drawer');

  function filtered(list) {
    const q = F.text.trim().toLowerCase();
    return list.filter((t) =>
      (!F.project || t.project === F.project)
      && (!F.prio || t.priority === F.prio)
      && (!q || t.title.toLowerCase().includes(q) || keyOf(t).toLowerCase().includes(q) || t.labels.some((l) => l.includes(q))));
  }

  function go(r) {
    if (!VIEWS[r]) r = 'today';
    if (r !== 'board') { composer = null; renamingCol = null; }
    if (location.hash !== `#${r}`) history.replaceState(null, '', `${location.pathname}${location.search}#${r}`);
    const changed = route !== r;
    route = r;
    if (changed) { VIEW.scrollTop = 0; VIEW.style.animation = 'none'; void VIEW.offsetWidth; VIEW.style.animation = ''; }
    render({ reset: changed });
  }
  addEventListener('hashchange', () => go(location.hash.slice(1)));

  // ---------- rendering ----------
  let pendingRender = false;
  function render({ drawer = true, reset = false } = {}) {
    if (D.active) { pendingRender = true; return; }
    const keep = {};
    if (!reset) $$('[data-keep-scroll]').forEach((el) => { keep[el.dataset.keepScroll] = [el.scrollTop, el.scrollLeft]; });
    const vs = VIEW.scrollTop;
    document.documentElement.dataset.view = route;
    renderSide();
    renderFilters();
    VIEW.replaceChildren();
    RENDER[route]();
    if (!reset) VIEW.scrollTop = vs;
    $$('[data-keep-scroll]').forEach((el) => {
      const k = keep[el.dataset.keepScroll];
      if (k) { el.scrollTop = k[0]; el.scrollLeft = k[1]; } else if (el.dataset.initScroll) el.scrollTop = +el.dataset.initScroll;
    });
    if (drawer && drawerId) renderDrawer();
    setTitle();
    renderHud();
    if (reset) stagger();
    if (composer?.focus && route === 'board') {
      composer.focus = false;
      const ta = $('.composer-in');
      if (ta) { ta.focus({ preventScroll: true }); ta.setSelectionRange(ta.value.length, ta.value.length); ta.closest('.composer').scrollIntoView({ block: 'nearest' }); }
    }
    if (renamingCol) { const inp = $('.col-rename'); if (inp && document.activeElement !== inp) { inp.focus(); inp.select(); } }
  }

  function setTitle() {
    const { left } = dayStats();
    try { if (left) navigator.setAppBadge?.(left); else navigator.clearAppBadge?.(); } catch { /* unsupported */ }
    if (S.timer && S.timer.endAt) return; // the focus timer owns the title while it runs
    document.title = `${left ? `(${left}) ` : ''}${VIEWS[route]} · Summit`;
  }

  function renderSide() {
    $('#viewTitle').textContent = VIEWS[route];
    $$('[data-view]').forEach((a) => a.classList.toggle('on', a.dataset.view === route));
    const open = todayOpen();
    const c = $('[data-count="today"]');
    c.textContent = open.length || '';
    c.classList.toggle('alert', open.some(isOverdue));
    const ul = $('#projectList');
    ul.replaceChildren(...S.projects.map((p) => h('li', {},
      h('button', { class: F.project === p.id ? 'on' : '', 'data-act': 'proj-filter', 'data-id': p.id },
        h('span', { class: 'dot', style: { background: p.color } }), p.name,
        h('span', { class: 'pcount' }, S.tasks.filter((t) => t.project === p.id && isOpen(t)).length || '')),
      h('button', { class: 'icon-btn sm p-edit', 'data-act': 'edit-project', 'data-id': p.id, 'aria-label': `Edit ${p.name}`, title: 'Edit project' }, icon('more')))));
  }

  function renderFilters() {
    const show = ['board', 'week', 'list'].includes(route);
    $('#filters').hidden = !show;
    if (!show) return;
    $('#projectFilter').replaceChildren(
      h('button', { class: F.project ? '' : 'on', 'data-act': 'proj-filter', 'data-id': '' }, 'All'),
      ...S.projects.map((p) => h('button', { class: F.project === p.id ? 'on' : '', 'data-act': 'proj-filter', 'data-id': p.id },
        h('span', { class: 'dot', style: { background: p.color } }), p.name)));
    $('#configureBtn').hidden = route !== 'board';
    $('#prioFilter').value = F.prio;
    if ($('#textFilter').value !== F.text) $('#textFilter').value = F.text;
  }

  // small pieces
  const PRIO_SVG = {
    urgent: '<svg viewBox="0 0 16 16"><path d="M3.5 8 8 3.5 12.5 8M3.5 12.5 8 8l4.5 4.5"/></svg>',
    high: '<svg viewBox="0 0 16 16"><path d="M3.5 10.5 8 6l4.5 4.5"/></svg>',
    medium: '<svg viewBox="0 0 16 16"><path d="M3 6.25h10M3 9.75h10"/></svg>',
    low: '<svg viewBox="0 0 16 16"><path d="M3.5 5.5 8 10l4.5-4.5"/></svg>',
  };
  const prioEl = (p) => h('span', { class: 'prio', 'data-p': p, title: `${PRIO_NAME[p]} priority`, 'aria-label': `${PRIO_NAME[p]} priority`, role: 'img', html: PRIO_SVG[p] || PRIO_SVG.medium });
  const statusDot = (s) => h('span', { class: 'status-dot', 'data-s': catOf(s), style: { '--c': stOf(s).c } });
  const statusPill = (s) => h('span', { class: 'status-pill', style: { '--c': stOf(s).c } }, statusDot(s), stOf(s).name);
  const projChip = (t) => { const p = proj(t.project); return p ? h('span', { class: 'chip' }, h('span', { class: 'dot', style: { background: p.color } }), p.name) : null; };
  function dateChip(t, withTime = true) {
    if (!t.date) return null;
    const cls = isOverdue(t) ? 'chip overdue' : t.date === today() && isOpen(t) ? 'chip today' : 'chip';
    return h('span', { class: cls }, icon('cal'), dateLabel(t.date), withTime && t.time ? ` · ${fmtTime(t.time, true)}` : '');
  }
  function subChip(t) {
    if (!t.subs.length) return null;
    const d = t.subs.filter((s) => s.done).length;
    return h('span', { class: 'sub-prog', title: 'Subtasks' }, icon('subs'), `${d}/${t.subs.length}`);
  }
  function repeatChip(t) {
    if (!t.repeat) return null;
    const n = habitStreak(t.series || t.id);
    return h('span', { class: `chip${n > 1 ? ' flame' : ''}`, title: `${REPEAT_NAME[t.repeat]}${n ? ` · ${n} in a row` : ''}` }, icon(n > 1 ? 'flame' : 'repeat'), n > 1 ? n : REPEAT_NAME[t.repeat].replace('Every ', ''));
  }
  const checkBtn = (t) => h('button', { class: `check${isDone(t) ? ' on' : ''}`, 'data-check': t.id, 'aria-label': isDone(t) ? 'Mark not done' : 'Mark done', title: isDone(t) ? 'Mark not done' : 'Mark done' }, icon('check'));
  const empty = (ic, title, text, btn) => h('div', { class: 'empty' }, icon(ic), h('b', {}, title), text, btn || null);

  // ---------- My Day ----------
  function greeting() {
    const H = new Date().getHours();
    return H < 5 ? 'Working late' : H < 12 ? 'Good morning' : H < 17 ? 'Good afternoon' : 'Good evening';
  }

  // Everything My Day, the nudges and the milestones agree on.
  function dayStats() {
    const t = today();
    const overdue = S.tasks.filter(isOverdue).sort(byPrio);
    const todays = S.tasks.filter((x) => x.date === t && isOpen(x)).sort(byTime);
    const doing = S.tasks.filter((x) => isDoing(x) && x.date !== t && !isOverdue(x)).sort(byPrio);
    const doneToday = S.tasks.filter((x) => isDone(x) && x.doneAt && dayOf(x.doneAt) === t).sort((a, b) => b.doneAt - a.doneAt);
    const left = overdue.length + todays.length + doing.length;
    const total = left + doneToday.length;
    const focus = S.focus.filter((f) => dayOf(f.at) === t).reduce((a, f) => a + f.min, 0);
    return { t, overdue, todays, doing, doneToday, left, total, focus, pct: total ? Math.round((doneToday.length / total) * 100) : 0 };
  }
  function doneByDay() {
    const by = {};
    for (const x of S.tasks) if (x.doneAt) { const k = dayOf(x.doneAt); by[k] = (by[k] || 0) + 1; }
    return by;
  }
  function streakCount() {
    const by = doneByDay(), t = today();
    let n = 0;
    for (let k = by[t] ? t : addDays(t, -1); by[k]; k = addDays(k, -1)) n++;
    return n;
  }

  let lastRing = 0;
  function ringEl(pct) {
    const C = 2 * Math.PI * 42;
    const el = h('div', { class: 'ring', html: `<svg viewBox="0 0 100 100"><defs><linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--accent)"/><stop offset="1" style="stop-color:#c56cff"/></linearGradient></defs><circle cx="50" cy="50" r="42" class="ring-bg"/><circle cx="50" cy="50" r="42" class="ring-fg" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - lastRing / 100)}"/></svg><b>${pct}<small>%</small></b>` });
    const fg = $('.ring-fg', el);
    requestAnimationFrame(() => requestAnimationFrame(() => { fg.style.strokeDashoffset = C * (1 - pct / 100); }));
    lastRing = pct;
    return el;
  }
  const quoteFig = (q, cls = 'quote-card') => h('figure', { class: cls },
    h('blockquote', {}, q.text), h('figcaption', {}, q.author || 'Summit'));

  function renderToday() {
    const { t, overdue, todays, doing, doneToday, left, total, focus, pct } = dayStats();
    const streak = streakCount();
    const planned = S.rituals.plan === t;

    const nm = nowMin();
    const next = todays.find((x) => x.time && toMin(x.time) + (x.dur || 0) > nm);
    let line;
    if (!total) line = 'Nothing planned yet. Plan your day or pull something in from “Up next”.';
    else if (!left) line = 'Everything planned for today is done. You reached the summit.';
    else if (next) {
      const mins = toMin(next.time) - nm;
      line = mins > 0 ? `${left} to go. Next up: “${next.title}” at ${fmtTime(next.time)}, in ${fmtDur(mins)}.` : `${left} to go. Right now: “${next.title}”.`;
    } else line = `${left} task${left === 1 ? '' : 's'} to go today. Start with the hardest one.`;

    const q = quoteOfDay();
    VIEW.append(h('div', { class: 'hero' },
      h('div', { class: 'hero-main' },
        h('div', { class: 'eyebrow' }, new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })),
        h('h2', { class: 'display' }, `${greeting()}.`),
        h('p', { class: 'hero-line' }, line),
        h('div', { class: 'hero-actions' },
          h('button', { class: `btn sm${planned ? '' : ' primary'}`, 'data-act': 'plan' }, icon('sun'), planned ? 'Re-plan day' : 'Plan my day'),
          h('button', { class: 'btn sm', 'data-act': 'review' }, icon('sunset'), 'Daily review'),
          h('button', { class: 'btn ghost sm', 'data-act': 'nudges' }, icon('calplus'), 'Calendar & nudges'))),
      h('div', { class: 'hero-ring glass' },
        ringEl(pct),
        h('div', { class: 'ring-meta' },
          h('b', {}, total ? `${doneToday.length} of ${total} done` : 'No plan yet'),
          h('span', { class: 'muted' }, left ? `${left} left today` : total ? 'Day cleared' : 'Plan your day to start'),
          h('div', { class: 'mini' },
            h('span', { class: `chip${streak ? ' flame' : ''}`, title: 'Days in a row you finished something' }, icon('flame'), `${streak} day${streak === 1 ? '' : 's'}`),
            h('span', { class: 'chip', title: 'Focus time today' }, icon('target'), fmtDur(focus)),
            ghLogins().length && GHP.data ? h('button', { class: `chip gh-chip${GHP.data.todayCount ? ' on' : ''}`, 'data-act': 'go-reports', title: 'GitHub contributions today' }, icon('commit'), `${GHP.data.todayCount} today`) : null,
            overdue.length ? h('span', { class: 'chip overdue' }, `${overdue.length} overdue`) : null))),
      h('div', { class: 'hero-quote glass' }, icon('quote'), quoteFig(q, 'q'),
        h('button', { class: 'icon-btn sm', 'data-act': 'quote-next', title: 'Another quote', 'aria-label': 'Show another quote' }, icon('shuffle')))));

    const groups = [];
    if (overdue.length) groups.push(group('Overdue', overdue, { alert: true, extra: h('button', { class: 'btn ghost sm', 'data-act': 'overdue-today' }, icon('arrow'), 'Move all to today') }));
    if (doing.length) groups.push(group('In progress', doing));
    groups.push(group('Today', todays, { emptyText: total ? 'Nothing else scheduled for today.' : null }));
    const suggestions = S.tasks.filter((x) => isOpen(x) && !x.date).sort((a, b) => isBacklog(a) - isBacklog(b) || byPrio(a, b)).slice(0, 5);
    if (suggestions.length) groups.push(group('Up next · not scheduled', suggestions, { suggest: true }));
    if (doneToday.length) groups.push(group('Completed today', doneToday));

    if (ghLogins().length) refreshGitHub();
    VIEW.append(h('div', { class: 'day-grid' },
      h('div', { class: 'day-left' }, h('div', { class: 'panel' },
        h('div', { class: 'panel-head' }, h('h2', {}, 'Tasks'), h('span', { class: 'sub' }, 'Drag a task onto the timeline to time-block it'),
          h('div', { class: 'right' }, h('button', { class: 'btn sm', 'data-act': 'new', 'data-date': t }, icon('plus'), 'Add'))),
        ...groups),
        ghLogins().length ? githubPanel() : null),
      h('div', { class: 'timeline-wrap' }, h('div', { class: 'panel' },
        h('div', { class: 'panel-head' }, h('h2', {}, 'Schedule'), h('span', { class: 'sub' }, 'Click a slot to add'),
          h('div', { class: 'right' }, h('span', { class: 'chip' }, icon('clock'), fmtDur(todays.concat(doneToday.filter((x) => x.date === t)).reduce((a, x) => a + (x.time ? x.dur || 0 : 0), 0)), ' blocked'))),
        timeline(t)))));
  }

  function group(title, list, { alert, extra, suggest, emptyText } = {}) {
    return h('div', { class: 'group' },
      h('div', { class: `group-head${alert ? ' alert' : ''}` }, title, h('span', { class: 'n' }, list.length), extra && h('span', { class: 'right' }, extra)),
      list.length || !emptyText
        ? h('ul', { class: 'rows' }, list.map((x) => rowEl(x, { suggest, overdue: alert })))
        : h('div', { class: 'empty', style: { padding: '14px' } }, emptyText));
  }

  function rowEl(x, { suggest, overdue } = {}) {
    return h('li', { class: `row${isDone(x) ? ' done' : ''}`, 'data-drag': x.id, 'data-open': x.id },
      checkBtn(x),
      x.time ? h('span', { class: 'time' }, fmtTime(x.time, true)) : null,
      prioEl(x.priority),
      h('span', { class: 'title' }, x.title),
      h('span', { class: 'meta' },
        repeatChip(x),
        subChip(x),
        x.flag ? h('span', { class: 'flag-ic', title: 'Flagged' }, icon('flag')) : null,
        isDoing(x) ? h('span', { class: 'chip', style: { color: 'var(--s-doing)' } }, stOf(x.status).name) : null,
        overdue ? dateChip(x, false) : null,
        h('span', { class: 'key' }, keyOf(x)),
        suggest || overdue ? h('button', { class: 'btn sm', 'data-act': 'to-today', 'data-id': x.id, title: 'Plan for today' }, icon('plus'), 'Today') : null));
  }

  // The hour-by-hour schedule for a day.
  const HOUR = 56;
  const PXM = HOUR / 60;
  function timeline(day) {
    const { dayStart: s, dayEnd: e } = S.settings;
    const inner = h('div', { class: 'tl-inner', 'data-drop': 'time', 'data-day': day, style: { height: `${(e - s) * HOUR}px` } });
    for (let H = s; H < e; H++) {
      inner.append(h('div', { class: 'tl-hour' }, h('span', {}, fmtTime(fromMin(H * 60), true))));
      for (const half of [0, 30]) {
        const tm = fromMin(H * 60 + half);
        inner.append(h('div', { class: 'tl-slot', 'data-act': 'slot', 'data-time': tm, 'data-label': fmtTime(tm), style: { top: `${(H - s) * HOUR + half * PXM}px` } }));
      }
    }
    const blocks = S.tasks.filter((x) => x.date === day && x.time).sort((a, b) => a.time.localeCompare(b.time));
    // lay out overlapping blocks side by side
    const lanes = [];
    const placed = blocks.map((x) => {
      const a = toMin(x.time), b = a + Math.max(x.dur || 30, 15);
      let lane = lanes.findIndex((end) => end <= a);
      if (lane < 0) { lane = lanes.length; lanes.push(b); } else lanes[lane] = b;
      return { x, a, b, lane };
    });
    for (const p of placed) {
      const cluster = placed.filter((q) => q.a < p.b && q.b > p.a);
      const n = Math.max(...cluster.map((q) => q.lane)) + 1;
      const top = clamp((p.a - s * 60) * PXM, 0, (e - s) * HOUR - 20);
      const height = Math.max((p.b - p.a) * PXM - 3, 22);
      inner.append(h('div', {
        class: `tl-block${isDone(p.x) ? ' done' : ''}`, 'data-drag': p.x.id, 'data-open': p.x.id,
        style: { top: `${top}px`, height: `${height}px`, '--c': colorOf(p.x), left: `calc(4px + ${p.lane} * (100% - 8px) / ${n})`, width: `calc((100% - 8px) / ${n} - 4px)`, right: 'auto' },
      }, h('b', {}, p.x.title), h('small', {}, `${fmtTime(p.x.time, true)} – ${fmtTime(fromMin(p.b), true)}`)));
    }
    let init = 0;
    if (day === today()) {
      const nm = nowMin();
      if (nm >= s * 60 && nm <= e * 60) inner.append(h('div', { class: 'tl-now', style: { top: `${(nm - s * 60) * PXM}px` } }));
      init = Math.max(0, (nm - s * 60 - 90) * PXM);
    }
    return h('div', { class: 'timeline', 'data-keep-scroll': `tl-${day}`, 'data-init-scroll': init }, inner);
  }

  // ---------- Board (Jira-style) ----------
  let composer = null; // { status, text, project, focus } while the inline "What needs to be done?" card is open
  let renamingCol = null;

  function textOn(hex) {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
    if (!m) return '#fff';
    const n = parseInt(m[1], 16);
    return (0.299 * (n >> 16 & 255) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) / 255 > 0.62 ? '#1d2433' : '#fff';
  }
  const lozenge = (text, color) => h('span', { class: `lozenge${color ? '' : ' plain'}`, style: color ? { background: color, color: textOn(color) } : null }, text);
  const typeIcon = (t) => h('span', { class: 'type-ic', style: { '--c': colorOf(t) }, title: t.repeat ? 'Repeating task' : 'Task' }, icon(t.repeat ? 'repeat' : 'check'));

  function renderBoard() {
    const list = filtered(S.tasks);
    const cutoff = Date.now() - 14 * 864e5;
    const cols = STATUSES.filter((s) => !s.hidden);
    VIEW.append(h('div', { class: 'board' }, cols.map((s) => {
      let items = list.filter((t) => t.status === s.id).sort((a, b) => a.order - b.order);
      let older = 0;
      if (s.cat === 'done') {
        items.sort((a, b) => (b.doneAt || 0) - (a.doneAt || 0));
        if (!showAllDone) { const all = items.length; items = items.filter((t) => (t.doneAt || 0) > cutoff); older = all - items.length; }
      }
      const composing = composer?.status === s.id;
      return h('div', { class: 'col', 'data-drop': `status:${s.id}`, 'data-cat': s.cat },
        h('div', { class: 'col-head' },
          renamingCol === s.id
            ? h('input', { class: 'col-rename', value: s.name, maxlength: 30, 'aria-label': 'Column name',
              onkeydown: (e) => { if (e.key === 'Enter') e.target.blur(); if (e.key === 'Escape') { e.stopPropagation(); renamingCol = null; render(); } },
              onblur: (e) => renameStatus(s.id, e.target.value) })
            : h('button', { class: 'col-name', 'data-act': 'col-rename', 'data-id': s.id, title: 'Rename column' }, s.name),
          h('span', { class: 'n' }, items.length),
          s.cat === 'done' ? h('span', { class: 'col-done', title: 'Tasks here count as done' }, icon('check')) : null,
          h('span', { class: 'right' },
            s.cat === 'done' && (older || showAllDone) ? h('button', { class: 'col-link', 'data-act': 'toggle-done' }, showAllDone ? 'Recent only' : `+${older} older`) : null,
            h('button', { class: 'icon-btn sm col-more', 'data-act': 'col-menu', 'data-id': s.id, 'aria-label': `${s.name} column options`, title: 'Column options' }, icon('more')))),
        h('div', { class: 'col-body', 'data-keep-scroll': `col-${s.id}` },
          items.map(cardEl),
          composing ? composerEl() : null),
        composing ? null : h('button', { class: 'col-create', 'data-act': 'compose', 'data-status': s.id }, icon('plus'), 'Create'));
    }), h('button', { class: 'col-new', 'data-act': 'configure', 'data-add': '1', title: 'Add a column', 'aria-label': 'Add a column' }, icon('plus'))));
  }

  function cardEl(t) {
    const p = proj(t.project);
    const doneSubs = t.subs.filter((x) => x.done).length;
    const due = t.date && !isDone(t)
      ? h('span', { class: `jc-due${isOverdue(t) ? ' over' : t.date === today() ? ' today' : ''}`, title: `Due ${dateLabel(t.date)}` }, icon('cal'), dateLabel(t.date), t.time ? ` · ${fmtTime(t.time, true)}` : '')
      : null;
    return h('div', { class: `jcard${isDone(t) ? ' done' : ''}${t.flag ? ' flagged' : ''}${S.timer?.id === t.id ? ' is-focus' : ''}`, 'data-drag': t.id, 'data-open': t.id },
      h('div', { class: 'jc-title' }, t.title),
      p || t.labels.length ? h('div', { class: 'jc-tags' }, p ? lozenge(p.name, p.color) : null, t.labels.slice(0, 2).map((l) => lozenge(l))) : null,
      h('div', { class: 'jc-foot' },
        typeIcon(t),
        h('span', { class: 'jc-key' }, keyOf(t)),
        due,
        h('span', { class: 'sp' }),
        t.flag ? h('span', { class: 'flag-ic', title: 'Flagged' }, icon('flag')) : null,
        S.timer?.id === t.id ? h('span', { class: 'jc-focus', title: 'Focusing on this now' }, icon('target')) : null,
        t.subs.length ? h('span', { class: 'jc-badge', title: `${doneSubs} of ${t.subs.length} subtasks done` }, `${doneSubs}/${t.subs.length}`) : null,
        prioEl(t.priority)));
  }

  // Inline create, like Jira: type, Enter, and the box stays open for the next one.
  function openComposer(status) {
    composer = { status, text: '', project: F.project || S.projects[0]?.id || '', focus: true };
    if (route !== 'board') go('board'); else render();
  }
  function composerEl() {
    const c = composer;
    const ta = h('textarea', { class: 'composer-in', rows: 2, placeholder: 'What needs to be done?', 'aria-label': 'New task', value: c.text,
      oninput: (e) => { c.text = e.target.value; autosize(e.target); },
      onkeydown: (e) => {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submitComposer(); }
        else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); composer = null; render(); }
      },
      onblur: () => setTimeout(() => {
        if (composer !== c || c.text.trim() || document.activeElement?.closest?.('.composer')) return;
        composer = null; render();
      }, 120) });
    const pr = proj(c.project);
    return h('div', { class: 'composer' }, ta,
      h('div', { class: 'composer-foot' },
        h('span', { class: 'type-ic', style: { '--c': pr?.color || 'var(--text-3)' } }, icon('check')),
        h('select', { class: 'composer-proj', 'aria-label': 'Project', onchange: (e) => { c.project = e.target.value; c.focus = true; render(); } },
          [['', 'No project'], ...S.projects.map((p) => [p.id, p.name])].map(([v, l]) => h('option', { value: v, selected: v === c.project }, l))),
        h('span', { class: 'sp' }),
        h('span', { class: 'hint' }, h('kbd', {}, '↵'), ' to create'),
        h('button', { type: 'button', class: 'btn primary sm', onpointerdown: (e) => e.preventDefault(), onclick: submitComposer }, 'Create')));
  }
  function submitComposer() {
    const c = composer;
    if (!c) return;
    const p = parseQuick(c.text);
    if (!p.title) { c.focus = true; render(); return; }
    c.text = '';
    c.focus = true;
    create({ title: p.title, status: p.status || c.status, project: p.project ?? c.project, priority: p.priority || 'medium',
      date: p.date ?? null, time: p.time, dur: p.dur, labels: p.labels, repeat: p.repeat });
  }

  // ---------- columns (statuses) ----------
  function renameStatus(id, name) {
    renamingCol = null;
    const st = S.statuses.find((x) => x.id === id);
    name = (name || '').trim();
    if (st && name && name !== st.name) { st.name = name; syncStatuses(); save(); }
    render();
  }
  function moveStatus(id, dir) {
    const arr = S.statuses, i = arr.findIndex((x) => x.id === id);
    let j = i + dir;
    while (arr[j] && arr[j].hidden) j += dir;
    if (!arr[j]) return;
    [arr[i], arr[j]] = [arr[j], arr[i]];
    syncStatuses(); save(); render();
  }
  function hideStatus(id) {
    if (S.statuses.filter((x) => !x.hidden).length <= 1) { toast('Keep at least one column on the board', { ic: 'board' }); return; }
    const st = S.statuses.find((x) => x.id === id);
    st.hidden = true;
    syncStatuses(); save(); render();
    toast(`Column “${st.name}” hidden`, { sub: 'Its tasks keep their status.', ic: 'board', action: { label: 'Undo', fn: () => { st.hidden = false; syncStatuses(); save(); render(); } } });
  }
  function colMenu(id, el) {
    const s = ST[id];
    if (!s) return;
    const vis = STATUSES.filter((x) => !x.hidden), vi = vis.findIndex((x) => x.id === id);
    menu(el, [
      { label: 'Rename', icon: 'edit', run: () => { renamingCol = id; render(); } },
      { label: 'Create task here', icon: 'plus', run: () => openComposer(id) },
      'hr',
      vi > 0 ? { label: 'Move left', icon: 'left', run: () => moveStatus(id, -1) } : null,
      vi < vis.length - 1 ? { label: 'Move right', icon: 'right', run: () => moveStatus(id, 1) } : null,
      { label: 'Hide column', icon: 'x', run: () => hideStatus(id) },
      'hr',
      { label: 'Configure columns…', icon: 'board', run: () => openConfigure() },
    ]);
  }

  // Configure columns: a Jira-style editor. Drag columns to reorder, drop on Hidden to hide, add your own statuses.
  function openConfigure({ add } = {}) {
    const draft = S.statuses.map((x) => ({ ...x }));
    const count = (id) => S.tasks.filter((t) => t.status === id).length;
    let focusId = null, dragId = null;
    // New columns go in just before the first Done column, where most workflow steps belong.
    const addCol = () => {
      const n = { id: `s-${uid()}`, name: 'New status', cat: 'doing' };
      const i = draft.findIndex((x) => !x.hidden && x.cat === 'done');
      if (i < 0) draft.push(n); else draft.splice(i, 0, n);
      focusId = n.id;
    };
    if (add) addCol();
    const CAT_OPTS = [['todo', 'To do'], ['doing', 'In progress'], ['done', 'Done']];

    const draw = () => {
      const sx = $('.cfg-cols', MODAL)?.scrollLeft || 0;
      const visible = draft.filter((x) => !x.hidden), hidden = draft.filter((x) => x.hidden);
      const clearMarks = () => $$('.cfg-col.ins-l, .cfg-col.ins-r, .cfg-hidden.over', MODAL).forEach((n) => n.classList.remove('ins-l', 'ins-r', 'over'));
      const moveInto = (id, beforeId, hide) => {
        const i = draft.findIndex((x) => x.id === id);
        if (i < 0) return;
        const [x] = draft.splice(i, 1);
        if (hide) {
          if (!x.hidden && draft.filter((y) => !y.hidden).length < 1) { draft.splice(i, 0, x); toast('Keep at least one column on the board', { ic: 'board' }); return; }
          x.hidden = true; draft.push(x);
        } else {
          x.hidden = false;
          const j = beforeId ? draft.findIndex((y) => y.id === beforeId) : -1;
          if (j < 0) draft.push(x); else draft.splice(j, 0, x);
        }
        draw();
      };
      const grip = (x, box) => h('span', { class: 'cfg-grip', draggable: 'true', title: 'Drag to move', 'aria-hidden': 'true',
        ondragstart: (e) => { dragId = x.id; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', x.id); if (box()) e.dataTransfer.setDragImage(box(), 24, 20); setTimeout(() => box()?.classList.add('dragging')); },
        ondragend: () => { dragId = null; clearMarks(); $$('.dragging', MODAL).forEach((n) => n.classList.remove('dragging')); } },
      h('i'), h('i'), h('i'), h('i'), h('i'), h('i'));
      const boxMenu = (x, btn) => {
        const vi = visible.indexOf(x);
        menu(btn, [
          vi > 0 ? { label: 'Move left', icon: 'left', run: () => moveInto(x.id, visible[vi - 1].id) } : null,
          vi < visible.length - 1 ? { label: 'Move right', icon: 'right', run: () => moveInto(x.id, visible[vi + 2]?.id) } : null,
          { label: 'Hide from board', icon: 'x', run: () => moveInto(x.id, null, true) },
          BUILTIN.includes(x.id) ? null : 'hr',
          BUILTIN.includes(x.id) ? null : { label: count(x.id) ? `Delete (its ${count(x.id)} tasks move to ${draft.find((y) => y.id === x.cat)?.name || 'To Do'})` : 'Delete status', icon: 'trash', danger: true, run: () => { draft.splice(draft.indexOf(x), 1); draw(); } },
        ]);
      };
      const colBox = (x) => {
        let box;
        const loz = h('span', { class: `st-loz cat-${x.cat}` }, x.name || 'Untitled');
        const nameIn = h('input', { class: 'cfg-name', value: x.name, maxlength: 30, 'aria-label': 'Column name', 'data-id': x.id,
          oninput: (e) => { x.name = e.target.value; loz.textContent = e.target.value || 'Untitled'; } });
        const n = count(x.id);
        box = h('div', { class: 'cfg-col', 'data-id': x.id,
          ondragover: (e) => {
            if (!dragId || dragId === x.id) return;
            e.preventDefault();
            const r = box.getBoundingClientRect(), left = e.clientX < r.left + r.width / 2;
            clearMarks(); box.classList.add(left ? 'ins-l' : 'ins-r');
          },
          ondrop: (e) => {
            e.preventDefault();
            if (!dragId || dragId === x.id) return;
            const r = box.getBoundingClientRect(), left = e.clientX < r.left + r.width / 2;
            const vi = visible.indexOf(x);
            moveInto(dragId, left ? x.id : visible[vi + 1]?.id || null);
          } },
        h('div', { class: 'cfg-head' }, grip(x, () => box), nameIn,
          h('button', { type: 'button', class: 'icon-btn sm', 'aria-label': `Options for ${x.name}`, onclick: (e) => boxMenu(x, e.currentTarget) }, icon('more'))),
        h('div', { class: 'cfg-card' },
          loz,
          h('div', { class: 'cfg-meta' }, h('span', {}, `${n} task${n === 1 ? '' : 's'}`), BUILTIN.includes(x.id) ? h('span', { class: 'muted' }, 'Built-in') : null)),
        BUILTIN.includes(x.id)
          ? h('div', { class: 'cfg-cat fixed' }, 'Counts as ', h('b', {}, CATS[x.cat].name.toLowerCase()))
          : h('div', { class: 'cfg-cat' }, h('span', {}, 'Counts as'),
            h('div', { class: 'seg' }, CAT_OPTS.map(([v, l]) => h('button', { type: 'button', class: x.cat === v ? 'on' : '', onclick: () => { x.cat = v; draw(); } }, l)))));
        return box;
      };
      const hiddenZone = h('div', { class: 'cfg-hidden',
        ondragover: (e) => { if (!dragId) return; e.preventDefault(); clearMarks(); hiddenZone.classList.add('over'); },
        ondragleave: () => hiddenZone.classList.remove('over'),
        ondrop: (e) => { e.preventDefault(); if (dragId) moveInto(dragId, null, true); } },
      h('b', {}, 'Hidden statuses'),
      h('p', {}, 'Tasks with these statuses won’t show on the board. Drag a column here to hide it.'),
      hidden.map((x) => h('div', { class: 'cfg-chip', draggable: 'true',
        ondragstart: (e) => { dragId = x.id; e.dataTransfer.setData('text/plain', x.id); },
        ondragend: () => { dragId = null; clearMarks(); } },
      h('span', { class: `st-loz cat-${x.cat}` }, x.name), h('span', { class: 'muted' }, count(x.id)),
      h('button', { type: 'button', class: 'col-link', onclick: () => moveInto(x.id, null) }, 'Show'))));

      openModal('Configure columns', [
        h('div', { class: 'cfg-banner' },
          h('div', { class: 'cfg-art', 'aria-hidden': 'true' }, h('i'), h('i'), h('i')),
          h('div', {}, h('b', {}, 'Your workflow'), h('p', {}, 'Each column is a status. Rename them, drag to reorder, add your own (like Planning or In Review) and choose whether each counts as to do, in progress or done. My Day, reminders and reports follow those choices.'))),
        h('div', { class: 'cfg-wrap' }, hiddenZone,
          h('div', { class: 'cfg-cols' }, visible.map(colBox),
            h('button', { type: 'button', class: 'cfg-add', onclick: () => { addCol(); draw(); } }, icon('plus'), 'Add column'))),
      ], [
        h('button', { type: 'button', class: 'btn ghost', onclick: closeModal }, 'Cancel'),
        h('button', { type: 'submit', class: 'btn primary' }, 'Save'),
      ], { wide: 'x', focus: false, onSubmit: () => {
        for (const x of draft) x.name = (x.name || '').trim() || 'Untitled';
        if (!draft.some((x) => !x.hidden)) { toast('Keep at least one column on the board', { ic: 'board' }); return; }
        const keep = new Set(draft.map((x) => x.id));
        for (const t of S.tasks) {
          if (!keep.has(t.status)) { const old = S.statuses.find((x) => x.id === t.status); t.status = old?.cat || 'todo'; t.log.push({ at: Date.now(), text: `Status “${old?.name}” was removed; moved to ${draft.find((x) => x.id === t.status)?.name}` }); }
        }
        S.statuses = draft.map(({ id, name, cat, hidden: hd }) => ({ id, name, cat, ...(hd ? { hidden: true } : {}) }));
        syncStatuses();
        for (const t of S.tasks) {
          if (isDone(t) && !t.doneAt) t.doneAt = Date.now();
          if (!isDone(t) && t.doneAt) t.doneAt = null;
        }
        save(); closeModal(); render();
        toast('Board updated', { ic: 'board' });
      } });
      const cols = $('.cfg-cols', MODAL);
      if (cols) cols.scrollLeft = sx;
      if (focusId) {
        const inp = $(`.cfg-name[data-id="${focusId}"]`, MODAL);
        focusId = null;
        if (inp) { inp.scrollIntoView({ block: 'nearest', inline: 'nearest' }); inp.focus(); inp.select(); }
      }
    };
    draw();
  }

  // ---------- Week ----------
  function renderWeek() {
    const t = today();
    const mon = addDays(mondayOf(t), weekOffset * 7);
    const days = Array.from({ length: 7 }, (_, i) => addDays(mon, i));
    const a = parse(days[0]), b = parse(days[6]);
    const range = `${a.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${b.toLocaleDateString('en-US', a.getMonth() === b.getMonth() ? { day: 'numeric' } : { month: 'short', day: 'numeric' })}, ${b.getFullYear()}`;
    const list = filtered(S.tasks);

    VIEW.append(h('div', { class: 'week-nav' },
      h('h2', {}, range),
      h('button', { class: 'icon-btn', 'data-act': 'week', 'data-d': -1, 'aria-label': 'Previous week' }, icon('left')),
      h('button', { class: 'btn sm', 'data-act': 'week', 'data-d': 0 }, 'This week'),
      h('button', { class: 'icon-btn', 'data-act': 'week', 'data-d': 1, 'aria-label': 'Next week' }, icon('right'))));

    VIEW.append(h('div', { class: 'week' }, days.map((k) => {
      const items = list.filter((x) => x.date === k).sort((x, y) => isDone(x) - isDone(y) || byTime(x, y));
      const load = items.filter(isOpen).reduce((s, x) => s + (x.dur || 0), 0);
      const d = parse(k);
      return h('div', { class: `wday${k === t ? ' is-today' : ''}`, 'data-drop': `date:${k}` },
        h('div', { class: 'wday-head' }, h('b', {}, d.getDate()), h('span', {}, d.toLocaleDateString('en-US', { weekday: 'short' })),
          h('span', { class: 'load', title: 'Time blocked' }, load ? fmtDur(load) : (items.filter(isOpen).length ? `${items.filter(isOpen).length} open` : ''))),
        h('div', { class: 'wday-body' }, items.map(wcardEl)),
        h('button', { class: 'wday-add', 'data-act': 'new', 'data-date': k }, icon('plus'), 'Add'));
    })));

    const unplanned = list.filter((x) => isOpen(x) && !x.date).sort((x, y) => isBacklog(x) - isBacklog(y) || byPrio(x, y));
    VIEW.append(h('div', { class: 'panel unplanned', 'data-drop': 'date:' },
      h('div', { class: 'panel-head' }, h('h2', {}, 'Not scheduled'), h('span', { class: 'sub' }, `${unplanned.length} open · drag onto a day to plan it`)),
      h('div', { class: 'wbody' }, unplanned.length ? unplanned.map(wcardEl) : h('div', { class: 'muted', style: { padding: '6px 4px', fontSize: '13px' } }, 'Everything open has a date.'))));
  }

  const wcardEl = (x) => h('div', { class: `wcard${isDone(x) ? ' done' : ''}`, 'data-drag': x.id, 'data-open': x.id, style: { '--c': colorOf(x) } },
    h('small', {}, x.time ? `${fmtTime(x.time, true)} · ` : '', keyOf(x), isDoing(x) ? ` · ${stOf(x.status).name}` : ''), x.title);

  // ---------- List ----------
  const SORTS = {
    key: (a, b) => a.num - b.num,
    title: (a, b) => a.title.localeCompare(b.title),
    status: (a, b) => S.statuses.findIndex((s) => s.id === a.status) - S.statuses.findIndex((s) => s.id === b.status),
    priority: (a, b) => PR[a.priority] - PR[b.priority],
    project: (a, b) => (proj(a.project)?.name || '').localeCompare(proj(b.project)?.name || ''),
    date: (a, b) => (a.date ? 0 : 1) - (b.date ? 0 : 1) || (a.date || '').localeCompare(b.date || '') || (a.time || '99').localeCompare(b.time || '99'),
    updated: (a, b) => b.updatedAt - a.updatedAt,
  };
  function renderList() {
    let list = filtered(S.tasks);
    if (listTab === 'open') list = list.filter(isOpen);
    if (listTab === 'done') list = list.filter((t) => !isOpen(t));
    list.sort((a, b) => listSort.dir * SORTS[listSort.k](a, b) || byPrio(a, b));
    const th = (k, label, cls) => h('th', { 'data-act': 'sort', 'data-k': k, class: cls }, label, listSort.k === k ? h('span', { class: 'arr' }, listSort.dir > 0 ? '↑' : '↓') : null);
    VIEW.append(
      h('div', { style: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' } },
        h('div', { class: 'seg' }, ['open', 'done', 'all'].map((k) => h('button', { class: listTab === k ? 'on' : '', 'data-act': 'list-tab', 'data-k': k }, { open: 'Open', done: 'Done', all: 'All' }[k]))),
        h('span', { class: 'muted', style: { fontSize: '13px' } }, `${list.length} task${list.length === 1 ? '' : 's'}`)),
      list.length ? h('div', { class: 'table-wrap' }, h('table', { class: 'table' },
        h('thead', {}, h('tr', {}, th('key', 'Key', 'hide-sm'), th('title', 'Title'), th('status', 'Status'), th('priority', 'Priority', 'hide-sm'), th('project', 'Project', 'hide-sm'), th('date', 'Date'), th('updated', 'Updated', 'hide-sm'))),
        h('tbody', {}, list.map((t) => h('tr', { class: `trow${isOpen(t) ? '' : ' done'}`, 'data-open': t.id },
          h('td', { class: 'hide-sm' }, h('span', { class: 'key' }, keyOf(t))),
          h('td', {}, h('div', { style: { display: 'flex', alignItems: 'center', gap: '10px' } }, checkBtn(t), h('span', { class: 't-title' }, t.title), subChip(t))),
          h('td', {}, statusPill(t.status)),
          h('td', { class: 'hide-sm' }, h('span', { style: { display: 'inline-flex', gap: '8px', alignItems: 'center' } }, prioEl(t.priority), PRIO_NAME[t.priority])),
          h('td', { class: 'hide-sm' }, projChip(t)),
          h('td', {}, dateChip(t) || h('span', { class: 'muted' }, '—')),
          h('td', { class: 'hide-sm muted' }, ago(t.updatedAt)))))))
        : h('div', { class: 'panel' }, empty('inbox', listTab === 'done' ? 'Nothing finished yet' : 'No tasks here', F.text || F.project || F.prio ? 'Try clearing the filters.' : 'Create one with C or the box at the top.')));
  }

  // ---------- Reports ----------
  function renderReports() {
    const t = today();
    if (ghLogins().length) refreshGitHub();
    const doneBy = {}, createdBy = {};
    for (const x of S.tasks) {
      if (x.doneAt) { const k = dayOf(x.doneAt); doneBy[k] = (doneBy[k] || 0) + 1; }
      const c = dayOf(x.createdAt); createdBy[c] = (createdBy[c] || 0) + 1;
    }
    const sumDays = (map, from, n) => Array.from({ length: n }, (_, i) => map[addDays(from, -i)] || 0).reduce((a, b) => a + b, 0);
    const last7 = sumDays(doneBy, t, 7), prev7 = sumDays(doneBy, addDays(t, -7), 7);
    const delta = last7 - prev7;
    let streak = 0;
    for (let k = doneBy[t] ? t : addDays(t, -1); doneBy[k]; k = addDays(k, -1)) streak++;
    const since = Date.now() - 7 * 864e5;
    const focus7 = S.focus.filter((f) => f.at > since).reduce((a, f) => a + f.min, 0);
    const recentDone = S.tasks.filter((x) => x.doneAt && x.doneAt > Date.now() - 30 * 864e5);
    const dated = recentDone.filter((x) => x.date);
    const onTime = dated.length ? Math.round((dated.filter((x) => dayOf(x.doneAt) <= x.date).length / dated.length) * 100) : null;
    const cycles = recentDone.map((x) => x.doneAt - x.createdAt).sort((a, b) => a - b);
    const median = cycles.length ? cycles[Math.floor(cycles.length / 2)] : null;
    const fmtSpan = (ms) => (ms < 36e5 ? `${Math.max(1, Math.round(ms / 6e4))}m` : ms < 864e5 ? `${(ms / 36e5).toFixed(1)}h` : `${(ms / 864e5).toFixed(1)}d`);
    const open = S.tasks.filter(isOpen);

    const kpi = (label, value, sub, cls) => h('div', { class: 'panel kpi' }, h('span', {}, label), h('b', {}, value), h('small', { class: cls || '' }, sub));
    VIEW.append(h('div', { class: 'kpis' },
      kpi('Done · last 7 days', last7, delta === 0 ? 'Same as the week before' : `${delta > 0 ? '▲' : '▼'} ${Math.abs(delta)} vs. the week before`, delta > 0 ? 'up' : delta < 0 ? 'down' : ''),
      kpi('Streak', `${streak} day${streak === 1 ? '' : 's'}`, streak ? 'Days in a row you finished something' : 'Finish a task to start one'),
      kpi('Focus · last 7 days', fmtDur(focus7), `${S.focus.filter((f) => f.at > since).length} sessions`),
      kpi('On time', onTime == null ? '—' : `${onTime}%`, 'Dated tasks done by their date, last 30 days'),
      kpi('Open', open.length, `${open.filter(isOverdue).length} overdue · median finish time ${median ? fmtSpan(median) : '—'}`, open.some(isOverdue) ? 'down' : '')));

    // 14-day bar chart: created vs completed
    const days = Array.from({ length: 14 }, (_, i) => addDays(t, i - 13));
    const max = Math.max(1, ...days.map((k) => Math.max(doneBy[k] || 0, createdBy[k] || 0)));
    const W = 700, H = 200, pb = 24, pt = 10, bw = W / 14;
    let bars = '';
    for (let g = 0; g <= 2; g++) { const y = pt + (H - pb - pt) * (g / 2); bars += `<line x1="0" x2="${W}" y1="${y}" y2="${y}"/>`; }
    days.forEach((k, i) => {
      const x0 = i * bw + bw * 0.18, w = bw * 0.3;
      const hc = ((createdBy[k] || 0) / max) * (H - pb - pt), hd = ((doneBy[k] || 0) / max) * (H - pb - pt);
      bars += `<rect class="bar created" x="${x0}" y="${H - pb - hc}" width="${w}" height="${hc}" rx="3"><title>${dateLabel(k)}: ${createdBy[k] || 0} created</title></rect>`;
      bars += `<rect class="bar" x="${x0 + w + 2}" y="${H - pb - hd}" width="${w}" height="${hd}" rx="3"><title>${dateLabel(k)}: ${doneBy[k] || 0} completed</title></rect>`;
      const d = parse(k);
      bars += `<text x="${i * bw + bw / 2}" y="${H - 6}" text-anchor="middle">${i % 2 === 1 || i === 13 ? `${d.toLocaleDateString('en-US', { month: 'short' })} ${d.getDate()}` : ''}</text>`;
    });
    bars += `<text x="${W}" y="${pt + 10}" text-anchor="end">${max}</text>`;

    // 12-week heatmap
    const start = addDays(mondayOf(t), -77);
    const cells = Array.from({ length: 84 }, (_, i) => {
      const k = addDays(start, i), n = doneBy[k] || 0;
      const l = k > t ? -1 : n === 0 ? 0 : n < 2 ? 1 : n < 4 ? 2 : 3;
      return h('i', { 'data-l': l, class: k === t ? 't' : '', title: `${dateLabel(k)}: ${n} done`, style: l < 0 ? { visibility: 'hidden' } : null });
    });

    const byProj = S.projects.map((p) => ({ p, n: recentDone.filter((x) => x.project === p.id).length }));
    const projMax = Math.max(1, ...byProj.map((b) => b.n));
    const byStatus = STATUSES.filter((s) => s.cat !== 'done').map((s) => ({ s, n: open.filter((x) => x.status === s.id).length }));
    const stMax = Math.max(1, ...byStatus.map((b) => b.n));
    const seriesIds = [...new Set(S.tasks.filter((x) => x.repeat || x.series).map((x) => x.series || x.id))];
    const habits = seriesIds.map((id) => {
      const items = S.tasks.filter((x) => (x.series || x.id) === id);
      const latest = items.slice().sort((a, b) => (b.date || '').localeCompare(a.date || ''))[0];
      return { id, items, latest, streak: habitStreak(id) };
    }).filter((x) => x.latest.repeat).sort((a, b) => b.streak - a.streak);
    const habitDays = Array.from({ length: 14 }, (_, i) => addDays(t, i - 13));
    const habitRow = (hb) => h('div', { class: 'habit', 'data-open': hb.latest.id },
      h('div', { class: 'habit-t' }, h('b', {}, hb.latest.title), h('span', { class: 'muted' }, REPEAT_NAME[hb.latest.repeat])),
      h('div', { class: 'habit-dots' }, habitDays.map((k) => {
        const inst = hb.items.find((x) => x.date === k);
        const c = !inst ? '' : isDone(inst) ? 'd' : k < t ? 'm' : 'o';
        return h('i', { class: c, title: `${dateLabel(k)}: ${!inst ? 'not scheduled' : c === 'd' ? 'done' : c === 'm' ? 'missed' : 'to do'}` });
      })),
      h('span', { class: `chip${hb.streak > 1 ? ' flame' : ''}` }, icon('flame'), hb.streak));
    const hbar = (label, n, m, c) => h('div', { class: 'hbar-row' }, label, h('div', { class: 'hbar' }, h('i', { style: { width: `${(n / m) * 100}%`, '--c': c } })), h('span', { class: 'v' }, n));

    VIEW.append(h('div', { class: 'reports-grid' },
      h('div', { style: { display: 'flex', flexDirection: 'column', gap: '16px' } },
        h('div', { class: 'panel' },
          h('div', { class: 'panel-head' }, h('h2', {}, 'Last 14 days'), h('span', { class: 'sub' }, 'Tasks created and completed per day')),
          h('div', { class: 'chart', html: `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Tasks created and completed over the last 14 days">${bars}</svg>` }),
          h('div', { class: 'legend' }, h('span', {}, h('i', { style: { background: 'var(--surface-3)' } }), 'Created'), h('span', {}, h('i', { style: { background: 'var(--accent)' } }), 'Completed'))),
        h('div', { class: 'panel' },
          h('div', { class: 'panel-head' }, h('h2', {}, 'Activity'), h('span', { class: 'sub' }, 'Tasks completed per day, last 12 weeks')),
          h('div', { class: 'streak' }, cells)),
        h('div', { class: 'panel' },
          h('div', { class: 'panel-head' }, h('h2', {}, 'Habits'), h('span', { class: 'sub' }, 'Repeating tasks, last 14 days')),
          habits.length ? h('div', { class: 'habits' }, habits.map(habitRow))
            : h('div', { class: 'empty' }, icon('repeat'), h('b', {}, 'No habits yet'), 'Make a task repeat to track it here. Try “Workout 7am daily”.'))),
      h('div', { style: { display: 'flex', flexDirection: 'column', gap: '16px' } },
        h('div', { class: 'panel' },
          h('div', { class: 'panel-head' }, h('h2', {}, 'Open work'), h('span', { class: 'sub' }, 'By status')),
          h('div', { class: 'bars' }, byStatus.map((b) => hbar(h('span', { class: 'label' }, statusDot(b.s.id), b.s.name), b.n, stMax, b.s.c)))),
        h('div', { class: 'panel' },
          h('div', { class: 'panel-head' }, h('h2', {}, 'Completed by project'), h('span', { class: 'sub' }, 'Last 30 days')),
          h('div', { class: 'bars' }, byProj.length ? byProj.map((b) => hbar(h('span', { class: 'label' }, h('span', { class: 'dot', style: { width: '8px', height: '8px', borderRadius: '3px', background: b.p.color, flex: 'none' } }), b.p.name), b.n, projMax, b.p.color)) : h('span', { class: 'muted' }, 'No projects'))))));
    VIEW.append(h('div', { class: 'gh-report' }, githubReport()));
  }

  const RENDER = { today: renderToday, board: renderBoard, week: renderWeek, list: renderList, reports: renderReports };

  // ---------- task drawer ----------
  let drawerId = null;
  let lastFocus = null;
  function openTask(id) {
    if (!byId(id)) return;
    if (!drawerId) lastFocus = document.activeElement;
    drawerId = id;
    renderDrawer();
    DR.classList.add('open');
    DR.setAttribute('aria-hidden', 'false');
    $('#scrim').hidden = false;
    requestAnimationFrame(() => DR.focus({ preventScroll: true }));
  }
  function closeDrawer() {
    if (!drawerId) return;
    const active = document.activeElement;
    if (DR.contains(active) && active.matches('input, textarea')) active.dispatchEvent(new Event('change', { bubbles: true }));
    drawerId = null;
    DR.classList.remove('open');
    DR.setAttribute('aria-hidden', 'true');
    $('#scrim').hidden = true;
    lastFocus?.focus?.({ preventScroll: true });
  }

  function renderDrawer() {
    const t = byId(drawerId);
    if (!t) { closeDrawer(); return; }
    const af = DR.contains(document.activeElement) ? document.activeElement.dataset.f : null;
    const st = $('.d-body', DR)?.scrollTop || 0;
    const set = (patch, opts) => update(t.id, patch, opts);
    const sel = (f, value, opts, onchange) => h('select', { class: 'field', 'data-f': f, onchange },
      opts.map(([v, label]) => h('option', { value: v, selected: String(v) === String(value) }, label)));

    const title = h('textarea', { class: 'd-title', rows: 1, 'data-f': 'title', 'aria-label': 'Title', value: t.title,
      oninput: (e) => autosize(e.target),
      onkeydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); e.target.blur(); } },
      onchange: (e) => { const v = e.target.value.trim(); if (v) set({ title: v }, { drawer: false }); else e.target.value = t.title; } });

    const doneSubs = t.subs.filter((s) => s.done).length;
    const durs = DURS.includes(t.dur) || !t.dur ? DURS : [...DURS, t.dur].sort((a, b) => a - b);

    DR.replaceChildren(
      h('div', { class: 'd-head' },
        h('span', { class: 'chip' }, h('span', { class: 'dot', style: { background: colorOf(t) } }), keyOf(t)),
        statusPill(t.status),
        t.flag ? h('span', { class: 'chip flagged' }, icon('flag'), 'Flagged') : null,
        h('div', { class: 'right' },
          h('button', { class: 'icon-btn', 'data-act': 'focus', 'data-id': t.id, title: 'Start focus timer (F)', 'aria-label': 'Start focus timer' }, icon('target')),
          h('button', { class: 'icon-btn', 'data-act': 'task-menu', 'data-id': t.id, title: 'More', 'aria-label': 'More actions' }, icon('more')),
          h('button', { class: 'icon-btn', 'data-act': 'close-drawer', title: 'Close (Esc)', 'aria-label': 'Close' }, icon('x')))),
      h('div', { class: 'd-body' },
        title,
        h('div', { class: 'd-actions' },
          isDone(t)
            ? h('button', { class: 'btn sm', 'data-check': t.id }, icon('undo'), 'Reopen')
            : h('button', { class: 'btn primary sm', 'data-check': t.id }, icon('check'), 'Mark done'),
          !isDoing(t) && !isDone(t) ? h('button', { class: 'btn sm', onclick: () => set({ status: 'doing' }) }, icon('play'), 'Start progress') : null,
          isOpen(t) && t.date !== today() ? h('button', { class: 'btn sm', onclick: () => set({ date: today() }) }, icon('sun'), 'Do today') : null,
          isOpen(t) ? h('button', { class: 'btn sm', 'data-act': 'focus', 'data-id': t.id }, icon('target'), 'Focus') : null,
          t.date ? h('button', { class: 'btn sm', 'data-act': 'cal-menu', 'data-id': t.id }, icon('calplus'), 'Add to calendar') : null,
          h('button', { class: `btn sm${t.flag ? ' flag-on' : ''}`, 'data-act': 'flag', 'data-id': t.id }, icon('flag'), t.flag ? 'Unflag' : 'Flag')),
        h('div', { class: 'fields' },
          h('label', {}, 'Status'), sel('status', t.status, STATUSES.map((s) => [s.id, s.name + (s.hidden ? ' (hidden)' : '')]), (e) => set({ status: e.target.value })),
          h('label', {}, 'Priority'), sel('priority', t.priority, PRIOS.map((p) => [p.id, p.name]), (e) => set({ priority: e.target.value })),
          h('label', {}, 'Project'), sel('project', t.project, [['', 'No project'], ...S.projects.map((p) => [p.id, p.name])], (e) => set({ project: e.target.value })),
          h('label', {}, 'Date'), h('div', { class: 'field-row' },
            h('input', { class: 'field', type: 'date', 'data-f': 'date', value: t.date || '', onchange: (e) => set({ date: e.target.value || null }) }),
            t.date ? h('button', { class: 'icon-btn sm', title: 'Clear date', 'aria-label': 'Clear date', onclick: () => set({ date: null, time: null }) }, icon('x')) : null),
          h('label', {}, 'Time'), h('div', { class: 'field-row' },
            h('input', { class: 'field', type: 'time', step: 300, 'data-f': 'time', value: t.time || '', onchange: (e) => set(e.target.value ? { time: e.target.value, date: t.date || today() } : { time: null }) }),
            sel('dur', t.dur || '', [['', 'Duration'], ...durs.map((d) => [d, fmtDur(d)])], (e) => set({ dur: +e.target.value || null }))),
          h('label', {}, 'Reminder'), sel('remind', t.remind, REMINDS, (e) => set({ remind: +e.target.value, remindedKey: null }, { log: false })),
          h('label', {}, 'Repeat'), sel('repeat', t.repeat || '', REPEATS, (e) => set(e.target.value ? { repeat: e.target.value, date: t.date || today() } : { repeat: null })),
          h('label', {}, 'Labels'), h('input', { class: 'field', 'data-f': 'labels', placeholder: 'Add labels, comma separated', value: t.labels.join(', '),
            onkeydown: (e) => { if (e.key === 'Enter') e.target.blur(); },
            onchange: (e) => set({ labels: [...new Set(e.target.value.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean))] }, { drawer: false }) }),
          h('label', {}, 'Time focused'), h('span', { style: { padding: '0 10px', color: 'var(--text-2)' } }, t.spent ? fmtDur(t.spent) : 'None yet'),
          t.repeat ? h('label', {}, 'Habit streak') : null,
          t.repeat ? h('span', { style: { padding: '0 10px', color: 'var(--text-2)', display: 'flex', alignItems: 'center', gap: '6px' } }, icon('flame'), (() => { const n = habitStreak(t.series || t.id); return n ? `${n} in a row` : 'Starts when you finish this one'; })()) : null),
        h('div', { class: 'd-sec' },
          h('h3', {}, 'Description'),
          h('textarea', { class: 'd-desc', 'data-f': 'desc', placeholder: 'Add notes, links, acceptance criteria…', value: t.desc,
            onchange: (e) => { if (e.target.value !== t.desc) set({ desc: e.target.value }, { drawer: false, log: false }); } })),
        h('div', { class: 'd-sec' },
          h('h3', {}, icon('subs'), 'Subtasks', t.subs.length ? h('span', { class: 'n' }, `${doneSubs}/${t.subs.length}`) : null),
          t.subs.length ? h('div', { class: 'progress', style: { marginBottom: '8px' } }, h('i', { style: { width: `${(doneSubs / t.subs.length) * 100}%` } })) : null,
          h('ul', { class: 'subs' }, t.subs.map((s) => h('li', { class: s.done ? 'done' : '' },
            h('button', { class: `check${s.done ? ' on' : ''}`, 'aria-label': s.done ? 'Mark subtask not done' : 'Mark subtask done',
              onclick: () => set({ subs: t.subs.map((x) => (x.id === s.id ? { ...x, done: !x.done } : x)) }, { log: false }) }, icon('check')),
            h('span', {}, s.t),
            h('button', { class: 'icon-btn sm', 'aria-label': 'Delete subtask', onclick: () => set({ subs: t.subs.filter((x) => x.id !== s.id) }, { log: false }) }, icon('x'))))),
          h('form', { class: 'sub-add', onsubmit: (e) => {
            e.preventDefault();
            const inp = e.target.elements[0];
            const v = inp.value.trim();
            if (v) set({ subs: [...t.subs, { id: uid(), t: v, done: false }] }, { log: false });
          } }, h('input', { 'data-f': 'sub-new', placeholder: 'Add a subtask and press Enter' }))),
        h('div', { class: 'd-sec' },
          h('h3', {}, icon('activity'), 'Activity'),
          h('form', { class: 'sub-add', onsubmit: (e) => {
            e.preventDefault();
            const inp = e.target.elements[0];
            const v = inp.value.trim();
            if (!v) return;
            t.log.push({ at: Date.now(), text: v, c: true });
            t.updatedAt = Date.now();
            save(); render();
          } }, h('input', { class: 'comment-in', 'data-f': 'comment', placeholder: 'Add a note or update…' })),
          h('ul', { class: 'log' }, t.log.slice().reverse().slice(0, 40).map((l) => h('li', { class: l.c ? 'comment' : '' },
            h('span', { class: 'av' }, icon(l.c ? 'chat' : 'activity')),
            h('div', {}, l.c ? h('p', {}, l.text) : l.text, h('time', {}, ago(l.at)))))))),
      h('div', { class: 'd-foot' }, `Created ${ago(t.createdAt)}`, h('span', {}, '·'), `Updated ${ago(t.updatedAt)}`, t.doneAt ? h('span', {}, `· Done ${ago(t.doneAt)}`) : null));

    autosize(title);
    $('.d-body', DR).scrollTop = st;
    if (af) $(`[data-f="${af}"]`, DR)?.focus({ preventScroll: true });
  }
  function autosize(el) { el.style.height = 'auto'; el.style.height = `${el.scrollHeight}px`; }

  // ---------- menus ----------
  let MENU = null;
  function closeMenu() { MENU?.remove(); MENU = null; document.removeEventListener('pointerdown', menuOutside, true); }
  function menuOutside(e) { if (MENU && !MENU.contains(e.target)) closeMenu(); }
  function menu(at, items) {
    closeMenu();
    const m = h('div', { class: 'menu', role: 'menu' });
    for (const it of items) {
      if (!it) continue;
      if (it === 'hr') m.append(h('hr'));
      else if (it.heading) m.append(h('div', { class: 'm-label' }, it.heading));
      else m.append(h('button', { class: it.danger ? 'danger' : '', role: 'menuitem', onclick: () => { closeMenu(); it.run(); } }, it.icon ? icon(it.icon) : null, it.label));
    }
    document.body.append(m);
    const r = at.getBoundingClientRect ? at.getBoundingClientRect() : { left: at.x, bottom: at.y, right: at.x };
    const mw = m.offsetWidth, mh = m.offsetHeight;
    m.style.left = `${clamp(at.getBoundingClientRect ? r.right - mw : r.left, 8, innerWidth - mw - 8)}px`;
    m.style.top = `${r.bottom + 4 + mh > innerHeight ? Math.max(8, (at.getBoundingClientRect ? r.top : r.bottom) - mh - 4) : r.bottom + 4}px`;
    MENU = m;
    setTimeout(() => document.addEventListener('pointerdown', menuOutside, true));
    m.querySelector('button')?.focus();
  }
  function taskMenu(t, at) {
    menu(at, [
      { heading: 'Move to' },
      ...STATUSES.filter((s) => s.id !== t.status).map((s) => ({ label: s.name, icon: s.cat === 'done' ? 'check' : 'arrow', run: () => moveTo(t.id, s.id) })),
      'hr',
      { heading: 'Schedule' },
      { label: 'Today', icon: 'sun', run: () => update(t.id, { date: today() }) },
      { label: 'Tomorrow', icon: 'cal', run: () => update(t.id, { date: addDays(today(), 1) }) },
      { label: 'Next week', icon: 'cal', run: () => update(t.id, { date: addDays(mondayOf(today()), 7) }) },
      t.date ? { label: 'Clear date', icon: 'x', run: () => update(t.id, { date: null, time: null }) } : null,
      'hr',
      isOpen(t) ? { label: 'Start focus', icon: 'target', run: () => startFocus(t.id) } : null,
      { label: t.flag ? 'Remove flag' : 'Add flag', icon: 'flag', run: () => update(t.id, { flag: !t.flag }) },
      t.date ? { label: 'Add to Google Calendar', icon: 'external', run: () => open(googleLink(t), '_blank', 'noopener') } : null,
      t.date ? { label: 'Download calendar event (.ics)', icon: 'download', run: () => downloadTaskIcs(t) } : null,
      { label: 'Duplicate', icon: 'copy', run: () => duplicate(t.id) },
      { label: 'Delete', icon: 'trash', danger: true, run: () => removeTask(t.id) },
    ]);
  }

  // ---------- modals ----------
  const MODAL = $('#modal');
  let modalReturn = null;
  function openModal(titleText, body, buttons, { onSubmit, wide, label, sub, focus = true } = {}) {
    if (MODAL.hidden) modalReturn = document.activeElement;
    closeMenu();
    const form = h('form', { onsubmit: (e) => { e.preventDefault(); onSubmit?.(); } },
      titleText ? h('div', { class: 'm-head' }, h('h2', {}, titleText), h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Close', title: 'Close (Esc)', onclick: closeModal }, icon('x'))) : null,
      sub ? h('p', { class: 'm-sub' }, sub) : null,
      h('div', { class: 'm-body' }, body),
      buttons ? h('div', { class: 'm-foot' }, buttons) : null);
    const box = $('#modalBox');
    const st = $('.m-body', box)?.scrollTop || 0;
    const reopen = !MODAL.hidden;
    box.replaceChildren(form);
    box.classList.toggle('wide', !!wide);
    box.classList.toggle('xwide', wide === 'x');
    box.setAttribute('aria-label', titleText || label || 'Dialog');
    MODAL.hidden = false;
    if (reopen) $('.m-body', box).scrollTop = st;
    else if (focus) requestAnimationFrame(() => $('input:not([type=hidden]):not([type=checkbox]), select, textarea', form)?.focus());
  }
  function closeModal() { if (MODAL.hidden) return; MODAL.hidden = true; modalReturn?.focus?.({ preventScroll: true }); }
  MODAL.addEventListener('pointerdown', (e) => { if (e.target === MODAL) closeModal(); });

  const row = (label, control, hint) => h('div', { class: 'form-row' }, h('label', {}, label), control, hint ? h('span', { class: 'hint' }, hint) : null);
  const selectEl = (name, value, opts) => h('select', { class: 'select', name }, opts.map(([v, l]) => h('option', { value: v, selected: String(v) === String(value) }, l)));

  function openCreate(pre = {}) {
    const titleIn = h('input', { class: 'input', name: 'title', placeholder: 'What needs doing?', required: true, autocomplete: 'off' });
    const another = h('input', { type: 'checkbox', id: 'anotherChk' });
    const fields = {
      project: selectEl('project', pre.project ?? (F.project || S.projects[0]?.id || ''), [['', 'No project'], ...S.projects.map((p) => [p.id, p.name])]),
      priority: selectEl('priority', pre.priority || 'medium', PRIOS.map((p) => [p.id, p.name])),
      status: selectEl('status', pre.status || 'todo', STATUSES.filter((s) => s.cat !== 'done').map((s) => [s.id, s.name])),
      date: h('input', { class: 'input', type: 'date', name: 'date', value: pre.date || '' }),
      time: h('input', { class: 'input', type: 'time', step: 300, name: 'time', value: pre.time || '' }),
      dur: selectEl('dur', pre.time ? S.settings.dur : '', [['', 'None'], ...DURS.map((d) => [d, fmtDur(d)])]),
      repeat: selectEl('repeat', '', REPEATS),
      remind: selectEl('remind', S.settings.remind, REMINDS),
    };
    const desc = h('textarea', { class: 'input', name: 'desc', rows: 3, placeholder: 'Notes (optional)', style: { height: 'auto', padding: '8px 12px', resize: 'vertical' } });
    const submit = () => {
      const p = parseQuick(titleIn.value);
      if (!p.title) { titleIn.focus(); return; }
      const time = p.time || fields.time.value || null;
      const t = create({
        title: p.title, desc: desc.value.trim(),
        project: p.project ?? fields.project.value,
        priority: p.priority || fields.priority.value,
        status: p.status || fields.status.value,
        date: p.date !== undefined ? p.date : (fields.date.value || (time ? today() : null)),
        time, dur: p.dur || +fields.dur.value || (time ? S.settings.dur : null), labels: p.labels,
        repeat: p.repeat || fields.repeat.value || null, remind: +fields.remind.value,
      });
      if (t.repeat && !t.date) { t.date = today(); save(); render(); }
      toast(`Created ${keyOf(t)}`, { sub: t.title, action: { label: 'Open', fn: () => openTask(t.id) } });
      if (another.checked) { titleIn.value = ''; desc.value = ''; titleIn.focus(); } else closeModal();
    };
    openModal('Create task', [
      row('Title', titleIn, 'Shortcuts work here too: tomorrow, 3pm, 45m, !high, #work, +label, daily'),
      h('div', { class: 'two' }, row('Project', fields.project), row('Priority', fields.priority)),
      h('div', { class: 'two' }, row('Status', fields.status), row('Date', fields.date)),
      h('div', { class: 'two' }, row('Start time', fields.time), row('Duration', fields.dur)),
      h('div', { class: 'two' }, row('Repeat', fields.repeat), row('Reminder', fields.remind)),
      row('Description', desc),
    ], [
      h('label', { style: { marginRight: 'auto', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--text-2)' } }, another, 'Create another'),
      h('button', { type: 'button', class: 'btn ghost', onclick: closeModal }, 'Cancel'),
      h('button', { type: 'submit', class: 'btn primary' }, 'Create'),
    ], { onSubmit: submit });
  }

  function openProject(id) {
    const p = id ? proj(id) : null;
    let color = p?.color || COLORS[S.projects.length % COLORS.length];
    const name = h('input', { class: 'input', name: 'name', value: p?.name || '', placeholder: 'e.g. Side project', required: true, maxlength: 40 });
    const key = h('input', { class: 'input mono', name: 'key', value: p?.key || '', placeholder: 'e.g. SIDE', maxlength: 5, style: { textTransform: 'uppercase' } });
    name.addEventListener('input', () => { if (!p && !key.dataset.touched) key.value = name.value.replace(/[^a-z]/gi, '').slice(0, 3).toUpperCase(); });
    key.addEventListener('input', () => { key.dataset.touched = '1'; });
    const sw = h('div', { class: 'swatches' }, COLORS.map((c) => h('button', { type: 'button', class: c === color ? 'on' : '', style: { '--c': c }, 'aria-label': `Color ${c}`,
      onclick: (e) => { color = c; $$('button', sw).forEach((b) => b.classList.toggle('on', b === e.currentTarget)); } })));
    const submit = () => {
      const n = name.value.trim();
      const k = (key.value.replace(/[^a-z0-9]/gi, '').toUpperCase() || n.replace(/[^a-z]/gi, '').slice(0, 3).toUpperCase() || 'PRJ').slice(0, 5);
      if (!n) return;
      if (p) Object.assign(p, { name: n, key: k, color });
      else S.projects.push({ id: `p-${uid()}`, name: n, key: k, color });
      save(); closeModal(); render();
    };
    openModal(p ? 'Edit project' : 'New project', [
      row('Name', name),
      row('Key', key, 'Used in task IDs, like WRK-12. Up to 5 letters.'),
      row('Color', sw),
    ], [
      p ? h('button', { type: 'button', class: 'btn danger', style: { marginRight: 'auto' }, onclick: () => {
        const n = S.tasks.filter((t) => t.project === p.id).length;
        if (n && !confirm(`Delete “${p.name}”? Its ${n} task${n === 1 ? '' : 's'} will be kept without a project.`)) return;
        S.tasks.forEach((t) => { if (t.project === p.id) t.project = ''; });
        S.projects = S.projects.filter((x) => x !== p);
        if (F.project === p.id) F.project = '';
        save(); closeModal(); render();
      } }, icon('trash'), 'Delete') : null,
      h('button', { type: 'button', class: 'btn ghost', onclick: closeModal }, 'Cancel'),
      h('button', { type: 'submit', class: 'btn primary' }, p ? 'Save' : 'Create project'),
    ], { onSubmit: submit });
  }

  function openSettings() {
    const s = S.settings;
    const sw = (on, onToggle) => h('button', { type: 'button', class: `switch${on ? ' on' : ''}`, role: 'switch', 'aria-checked': String(on), onclick: (e) => onToggle(e.currentTarget) });
    const hours = Array.from({ length: 25 }, (_, i) => [i, fmtTime(fromMin((i % 24) * 60), true) + (i === 24 ? ' (midnight)' : '')]);
    const f = {
      theme: selectEl('theme', s.theme, [['system', 'Match system'], ['dark', 'Dark'], ['light', 'Light']]),
      clock: selectEl('clock', s.clock, [['12', '12-hour (3:00 PM)'], ['24', '24-hour (15:00)']]),
      dayStart: selectEl('dayStart', s.dayStart, hours.slice(0, 13)),
      dayEnd: selectEl('dayEnd', s.dayEnd, hours.slice(12)),
      remind: selectEl('remind', s.remind, REMINDS),
      dur: selectEl('dur', s.dur, DURS.map((d) => [d, fmtDur(d)])),
      focusMin: selectEl('focusMin', s.focusMin, [15, 25, 30, 45, 50, 60, 90].map((m) => [m, `${m} minutes`])),
      scene: selectEl('scene', s.scene || 'space', [['space', 'Deep space'], ['blackhole', 'Black hole (animated)'], ['stars', 'Just stars']]),
    };
    let notifyOn = s.notify && 'Notification' in window && Notification.permission === 'granted';
    let soundOn = s.sound;
    const notifySw = sw(notifyOn, async (b) => {
      if (!notifyOn && !(await enableNotifications())) return;
      notifyOn = !notifyOn;
      b.classList.toggle('on', notifyOn); b.setAttribute('aria-checked', String(notifyOn));
    });
    const soundSw = sw(soundOn, (b) => { soundOn = !soundOn; b.classList.toggle('on', soundOn); b.setAttribute('aria-checked', String(soundOn)); });
    let ambientOn = s.ambient;
    const ambientSw = sw(ambientOn, (b) => { ambientOn = !ambientOn; b.classList.toggle('on', ambientOn); b.setAttribute('aria-checked', String(ambientOn)); });
    const fileIn = h('input', { type: 'file', accept: 'application/json,.json', hidden: true, onchange: (e) => importFile(e.target.files[0]) });

    openModal('Settings', [
      h('div', { class: 'two' }, row('Theme', f.theme), row('Clock', f.clock)),
      h('div', { class: 'two' }, row('Day starts', f.dayStart), row('Day ends', f.dayEnd)),
      h('div', { class: 'two' }, row('Default reminder', f.remind), row('Default duration', f.dur)),
      row('Focus session length', f.focusMin),
      row('Background', f.scene, 'Shown in the dark theme. The black hole is drawn live by your graphics card.'),
      h('div', { class: 'toggle' }, h('span', {}, 'Desktop notifications', h('small', {}, 'Reminders pop up even when Summit is in the background. Summit has to be open in a tab or as an installed app.')), notifySw),
      h('div', { class: 'toggle' }, h('span', {}, 'Sounds', h('small', {}, 'A soft chime for reminders and when a focus session ends.')), soundSw),
      h('div', { class: 'toggle' }, h('span', {}, 'Background motion & quotes', h('small', {}, 'Drifting light, softly twinkling stars and motivational quotes behind the app.')), ambientSw),
      h('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } },
        h('button', { type: 'button', class: 'btn sm', onclick: openNudges }, icon('bell'), 'Calendar, rituals & nudges…'),
        h('button', { type: 'button', class: 'btn sm', onclick: openSync }, icon('cloud'), SY.cfg ? 'Sync: on' : 'Sync across devices…')),
      h('div', { class: 'form-row' }, h('label', {}, 'Your data'),
        h('span', { class: 'hint' }, 'Everything is stored in this browser only. Export a backup now and then, and to move to another device. Summit also keeps a snapshot from the start of each day.'),
        h('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } },
          h('button', { type: 'button', class: 'btn sm', onclick: exportData }, icon('download'), 'Export'),
          h('button', { type: 'button', class: 'btn sm', onclick: () => fileIn.click() }, icon('upload'), 'Import'),
          snapshotButton(),
          h('button', { type: 'button', class: 'btn sm danger', onclick: () => {
            const n = S.tasks.filter((t) => !isOpen(t)).length;
            if (!n || !confirm(`Delete all ${n} completed tasks? This can't be undone.`)) return;
            for (const t of S.tasks) if (!isOpen(t)) S.deleted[t.id] = Date.now();
            S.tasks = S.tasks.filter(isOpen); save(); render(); toast(`Deleted ${n} completed tasks`, { ic: 'trash' });
          } }, icon('trash'), 'Clear completed'), fileIn)),
    ], [
      h('button', { type: 'button', class: 'btn ghost', onclick: closeModal }, 'Cancel'),
      h('button', { type: 'submit', class: 'btn primary' }, 'Save'),
    ], { onSubmit: () => {
      let start = +f.dayStart.value, end = +f.dayEnd.value;
      if (end <= start) end = Math.min(24, start + 1);
      Object.assign(S.settings, { theme: f.theme.value, clock: f.clock.value, dayStart: start, dayEnd: end, remind: +f.remind.value, dur: +f.dur.value, focusMin: +f.focusMin.value, notify: notifyOn, sound: soundOn, ambient: ambientOn, scene: f.scene.value });
      applyTheme(); setAmbient(false); sparks(); save(); closeModal(); render();
    } });
  }

  function exportData() {
    S.lastExport = Date.now(); save();
    const blob = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' });
    const a = h('a', { href: URL.createObjectURL(blob), download: `summit-backup-${today()}.json` });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  function snapshotButton() {
    let snap = null;
    try { snap = readJSON(SNAP_KEY); } catch { /* none */ }
    if (DEMO || !snap?.data?.tasks) return null;
    const when = new Date(snap.at || Date.now());
    return h('button', { type: 'button', class: 'btn sm', title: `Snapshot saved ${when.toLocaleString()}`, onclick: () => {
      if (!confirm(`Go back to how things were at the start of ${dateLabel(snap.day).toLowerCase() === 'today' ? 'today' : dateLabel(snap.day)} (${snap.data.tasks.length} tasks)? Changes since then will be lost. Export a backup first if you're unsure.`)) return;
      const now = Date.now(), keepIds = new Set(snap.data.tasks.map((t) => t.id));
      for (const t of S.tasks) if (!keepIds.has(t.id)) S.deleted[t.id] = now;
      const deleted = S.deleted;
      S = normalize({ ...snap.data, deleted: { ...(snap.data.deleted || {}), ...deleted }, metaAt: now });
      S.tasks.forEach((t) => { t.updatedAt = now; delete S.deleted[t.id]; });
      syncStatuses(); save(); applyTheme(); closeModal(); render();
      toast('Snapshot restored', { ic: 'undo' });
    } }, icon('undo'), `Restore ${dateLabel(snap.day).toLowerCase() === 'today' ? 'start of today' : dateLabel(snap.day)}`);
  }
  function importFile(file) {
    if (!file) return;
    file.text().then((txt) => {
      const data = JSON.parse(txt);
      if (!data || !Array.isArray(data.tasks)) throw new Error('bad');
      if (!confirm(`Replace your current ${S.tasks.length} tasks with the ${data.tasks.length} in this backup?`)) return;
      S = normalize(data); syncStatuses(); save(); applyTheme(); closeModal(); render();
      toast(`Imported ${S.tasks.length} tasks`);
    }).catch(() => toast('That file is not a Summit backup', { ic: 'x' }));
  }

  // ---------- quotes ----------
  const QUOTES = (window.SUMMIT_QUOTES || []).length ? window.SUMMIT_QUOTES : [{ text: 'Either you reach the summit or you die trying to reach it.', author: '' }];
  let quoteShift = 0;
  const dayNum = () => Math.round(parse(today()).getTime() / 864e5);
  const quoteOfDay = () => QUOTES[(((dayNum() * 7 + quoteShift) % QUOTES.length) + QUOTES.length) % QUOTES.length];
  const randomQuote = () => QUOTES[Math.floor(Math.random() * QUOTES.length)];
  const quoteLine = (q) => `“${q.text}”${q.author ? ` · ${q.author}` : ''}`;

  // The big quote that drifts behind everything and changes every 40 seconds.
  const AMB = $('#ambQuote');
  let ambIdx = Math.floor(Math.random() * QUOTES.length);
  function setAmbient(fade) {
    document.documentElement.classList.toggle('no-ambient', !S.settings.ambient);
    if (!S.settings.ambient) return;
    const apply = () => {
      if (QUOTES[ambIdx] === quoteOfDay() && QUOTES.length > 1) ambIdx = (ambIdx + 1) % QUOTES.length;
      const q = QUOTES[ambIdx];
      $('blockquote', AMB).textContent = q.text;
      $('figcaption', AMB).textContent = q.author || 'Summit';
      AMB.classList.toggle('long', q.text.length > 70);
      AMB.classList.remove('out');
    };
    if (!fade) { apply(); return; }
    ambIdx = (ambIdx + 1) % QUOTES.length;
    AMB.classList.add('out');
    setTimeout(apply, 1100);
  }
  setInterval(() => { if (!document.hidden) setAmbient(true); }, 40000);

  // ---------- calendar ----------
  const APP_URL = location.protocol.startsWith('http') ? `${location.origin}${location.pathname}` : '';
  const RRULE = { daily: 'FREQ=DAILY', weekdays: 'FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR', weekly: 'FREQ=WEEKLY', monthly: 'FREQ=MONTHLY' };
  const toDate = (k, hm) => { const d = parse(k); const [H, M] = hm.split(':').map(Number); d.setHours(H, M, 0, 0); return d; };
  const icsLocal = (d) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
  const icsDay = (k) => k.replace(/-/g, '');
  const icsEsc = (v) => String(v).replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([,;])/g, '\\$1');
  const icsStamp = () => new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  // Calendar files wrap lines at 75 bytes (not characters), continuing with a leading space.
  const ENC = new TextEncoder();
  const fold = (line) => {
    const out = [];
    let cur = '', n = 0;
    for (const ch of line) {
      const b = ENC.encode(ch).length;
      if (n + b > 74) { out.push(cur); cur = ' '; n = 1; }
      cur += ch; n += b;
    }
    out.push(cur);
    return out.join('\r\n');
  };

  function eventDetails(t) {
    return [
      t.desc,
      t.subs.length ? t.subs.map((x) => `${x.done ? '✓' : '○'} ${x.t}`).join('\n') : '',
      `${keyOf(t)} · ${PRIO_NAME[t.priority]} priority${proj(t.project) ? ` · ${proj(t.project).name}` : ''}`,
      APP_URL ? `Open Summit: ${APP_URL}#today` : '',
    ].filter(Boolean).join('\n\n');
  }
  const alarm = (title, trigger) => ['BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${icsEsc(title)}`, `TRIGGER:${trigger}`, 'END:VALARM'];
  function icsEvent(t) {
    const L = ['BEGIN:VEVENT', `UID:${t.series || t.id}@summit.app`, `DTSTAMP:${icsStamp()}`];
    if (t.time) {
      const a = toDate(t.date, t.time), b = new Date(+a + (t.dur || S.settings.dur) * 6e4);
      L.push(`DTSTART:${icsLocal(a)}`, `DTEND:${icsLocal(b)}`);
    } else L.push(`DTSTART;VALUE=DATE:${icsDay(t.date)}`, `DTEND;VALUE=DATE:${icsDay(addDays(t.date, 1))}`);
    L.push(`SUMMARY:${icsEsc(t.title)}`, `DESCRIPTION:${icsEsc(eventDetails(t))}`);
    if (APP_URL) L.push(`URL:${APP_URL}#today`);
    if (t.repeat) L.push(`RRULE:${RRULE[t.repeat]}`);
    if (t.time && t.remind >= 0) L.push(...alarm(t.title, `-PT${t.remind}M`));
    if (!t.time) { const [H, M] = S.settings.planTime.split(':').map(Number); L.push(...alarm(t.title, `PT${H}H${M}M`)); }
    L.push('END:VEVENT');
    return L;
  }
  function ritualEvents() {
    const mk = (uidv, title, hm, dur, desc) => {
      const a = toDate(today(), hm), b = new Date(+a + dur * 6e4);
      return ['BEGIN:VEVENT', `UID:${uidv}@summit.app`, `DTSTAMP:${icsStamp()}`, `DTSTART:${icsLocal(a)}`, `DTEND:${icsLocal(b)}`, 'RRULE:FREQ=DAILY',
        `SUMMARY:${icsEsc(title)}`, `DESCRIPTION:${icsEsc(desc)}`, ...(APP_URL ? [`URL:${APP_URL}#today`] : []), ...alarm(title, 'PT0M'), 'END:VEVENT'];
    };
    return [
      mk('summit-plan', 'Plan my day · Summit', S.settings.planTime, 10, `Open Summit and choose what you will finish today.${APP_URL ? `\n\n${APP_URL}#today` : ''}`),
      mk('summit-review', 'Daily review · Summit', S.settings.reviewTime, 15, `Close out the day: tick off what is done, move the rest, protect your streak.${APP_URL ? `\n\n${APP_URL}#today` : ''}`),
    ];
  }
  function icsFile(events, name) {
    return [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Summit//Personal work board//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', `X-WR-CALNAME:${icsEsc(name)}`,
      ...events.flat(), 'END:VCALENDAR',
    ].map(fold).join('\r\n') + '\r\n';
  }
  function downloadText(name, text, type) {
    const a = h('a', { href: URL.createObjectURL(new Blob([text], { type })), download: name });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  const slug = (v) => v.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'task';
  function downloadTaskIcs(t) {
    downloadText(`${slug(t.title)}.ics`, icsFile([icsEvent(t)], 'Summit'), 'text/calendar');
    toast('Calendar event downloaded', { sub: 'Open the file to add it to Apple Calendar or Outlook.', ic: 'cal' });
  }
  function upcomingScheduled() { return S.tasks.filter((t) => isOpen(t) && t.date && t.date >= today()).sort(SORTS.date); }
  function googleLink(t) {
    const p = new URLSearchParams({ action: 'TEMPLATE', text: t.title, details: t.details ?? eventDetails(t) });
    if (t.time) {
      const a = toDate(t.date, t.time), b = new Date(+a + (t.dur || S.settings.dur) * 6e4);
      p.set('dates', `${icsLocal(a)}/${icsLocal(b)}`);
      try { p.set('ctz', Intl.DateTimeFormat().resolvedOptions().timeZone); } catch { /* local */ }
    } else p.set('dates', `${icsDay(t.date)}/${icsDay(addDays(t.date, 1))}`);
    if (t.repeat) p.set('recur', `RRULE:${RRULE[t.repeat]}`);
    return `https://calendar.google.com/calendar/render?${p}`;
  }
  const ritualLink = (kind) => googleLink(kind === 'plan'
    ? { title: 'Plan my day · Summit', date: today(), time: S.settings.planTime, dur: 10, repeat: 'daily', details: `Open Summit and choose what you will finish today.${APP_URL ? `\n${APP_URL}#today` : ''}` }
    : { title: 'Daily review · Summit', date: today(), time: S.settings.reviewTime, dur: 15, repeat: 'daily', details: `Close out the day: tick off what is done, move the rest.${APP_URL ? `\n${APP_URL}#today` : ''}` });

  // ---------- notifications permission ----------
  async function enableNotifications() {
    if (!('Notification' in window)) { toast('This browser does not support notifications', { sub: 'On iPhone, add Summit to your Home Screen first.', ic: 'bell' }); return false; }
    const perm = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
    if (perm !== 'granted') { toast('Notifications are blocked', { sub: 'Allow them for this site in your browser settings.', ic: 'bell' }); return false; }
    return true;
  }

  // ---------- Calendar & nudges ----------
  function openNudges() {
    const s = S.settings;
    const persist = () => { save(); render(); };
    const sw = (on, label, hint, onToggle) => {
      const b = h('button', { type: 'button', class: `switch${on ? ' on' : ''}`, role: 'switch', 'aria-checked': String(on), 'aria-label': label });
      b.addEventListener('click', async () => {
        const v = await onToggle(!b.classList.contains('on'));
        b.classList.toggle('on', v); b.setAttribute('aria-checked', String(v));
      });
      return h('div', { class: 'toggle' }, h('span', {}, label, h('small', {}, hint)), b);
    };
    const timeIn = (key) => h('input', { class: 'input', type: 'time', step: 300, value: s[key], onchange: (e) => { if (e.target.value) { s[key] = e.target.value; S.rituals[`${key === 'planTime' ? 'plan' : 'review'}Nudged`] = null; persist(); } } });
    const n = upcomingScheduled().length;
    const notifOn = s.notify && 'Notification' in window && Notification.permission === 'granted';

    openModal('Calendar & nudges', [
      h('section', { class: 'n-sec' },
        h('div', { class: 'n-head' }, h('span', { class: 'n-ic' }, icon('sun')), h('div', {}, h('h3', {}, 'Daily rituals'), h('p', {}, 'Two short check-ins a day build the habit: plan in the morning, review in the evening.'))),
        h('div', { class: 'two' }, row('Plan my day at', timeIn('planTime')), row('Daily review at', timeIn('reviewTime'))),
        sw(s.rituals, 'Nudge me inside Summit', 'Opens your plan on the first visit of the day and reminds you to review in the evening.', (v) => { s.rituals = v; persist(); return v; }),
        sw(s.missed, 'Check in when a time block ends', 'Asks “Did you finish it?” so nothing slips through.', (v) => { s.missed = v; persist(); return v; }),
        h('div', { class: 'n-cal' },
          h('span', { class: 'hint' }, 'Put both rituals in your calendar so they reach you even when Summit is closed:'),
          h('div', { class: 'btn-row' },
            h('a', { class: 'btn sm', href: '#', onclick: (e) => { e.preventDefault(); window.open(ritualLink('plan'), '_blank', 'noopener'); } }, icon('external'), 'Plan: Google Calendar'),
            h('a', { class: 'btn sm', href: '#', onclick: (e) => { e.preventDefault(); window.open(ritualLink('review'), '_blank', 'noopener'); } }, icon('external'), 'Review: Google Calendar'),
            h('button', { type: 'button', class: 'btn sm', onclick: () => { downloadText('summit-daily-rituals.ics', icsFile(ritualEvents(), 'Summit rituals'), 'text/calendar'); toast('Daily rituals downloaded', { sub: 'Open the file to add both to Apple Calendar or Outlook.', ic: 'cal' }); } }, icon('download'), 'Both: Apple / Outlook (.ics)')))),
      h('section', { class: 'n-sec' },
        h('div', { class: 'n-head' }, h('span', { class: 'n-ic' }, icon('cal')), h('div', {}, h('h3', {}, 'Your tasks in your calendar'), h('p', {}, 'Every scheduled task from today on, as calendar events. Timed tasks keep their reminders; all-day tasks remind you at your planning time. Repeating tasks repeat there too.'))),
        h('div', { class: 'btn-row' },
          h('button', { type: 'button', class: 'btn primary sm', disabled: !n, onclick: () => { downloadText(`summit-tasks-${today()}.ics`, icsFile(upcomingScheduled().map(icsEvent), 'Summit'), 'text/calendar'); toast(`Downloaded ${n} task${n === 1 ? '' : 's'}`, { sub: 'Import the file into your calendar.', ic: 'cal' }); } }, icon('download'), n ? `Download ${n} upcoming task${n === 1 ? '' : 's'} (.ics)` : 'No scheduled tasks yet')),
        h('ul', { class: 'n-steps' },
          h('li', {}, h('b', {}, 'Google Calendar: '), 'calendar.google.com → Settings → Import & export → Import. Google uses your own notification settings for imported events.'),
          h('li', {}, h('b', {}, 'Apple Calendar / Outlook: '), 'open the downloaded file. On iPhone, tap it and choose Add All.'),
          h('li', {}, h('b', {}, 'Tip: '), 'import into a separate “Summit” calendar, so you can clear it and import again when plans change. For a single task, open it and choose Add to calendar.'))),
      h('section', { class: 'n-sec' },
        h('div', { class: 'n-head' }, h('span', { class: 'n-ic' }, icon('bell')), h('div', {}, h('h3', {}, 'Notifications'), h('p', {}, 'Reminders, ritual nudges and check-ins pop up on your desktop while Summit is open in a tab or installed as an app.'))),
        sw(notifOn, 'Desktop notifications', 'On iPhone: Share → Add to Home Screen first; Safari only allows notifications for installed web apps.', async (v) => { if (v && !(await enableNotifications())) return false; s.notify = v; persist(); return v; }),
        h('div', { class: 'btn-row' }, h('button', { type: 'button', class: 'btn sm', onclick: async () => {
          if (!s.notify) { toast('Turn on desktop notifications first', { ic: 'bell' }); return; }
          await notify('Summit is on it', 'This is what your reminders will look like.', null);
          toast('Test notification sent', { ic: 'bell' });
        } }, icon('bell'), 'Send a test'))),
    ], [h('button', { type: 'submit', class: 'btn primary' }, 'Done')], { onSubmit: closeModal, wide: true, focus: false });
  }

  // ---------- Plan my day ----------
  function openPlan() {
    const t = today();
    const st = dayStats();
    const carried = st.overdue;
    const planned = [...st.doing, ...st.todays];
    const pool = S.tasks.filter((x) => isOpen(x) && (!x.date || x.date === addDays(t, 1)) && !isDoing(x))
      .sort((a, b) => isBacklog(a) - isBacklog(b) || (a.date ? 1 : 0) - (b.date ? 1 : 0) || byPrio(a, b)).slice(0, 15);
    const pick = new Map();
    [...carried, ...planned].forEach((x) => pick.set(x.id, true));
    pool.forEach((x) => pick.set(x.id, false));
    const extra = [];
    const sum = h('span', { class: 'plan-sum' });
    const refresh = () => {
      const ids = [...pick].filter(([, v]) => v).map(([k]) => k);
      const mins = ids.reduce((a, id) => a + (byId(id)?.dur || 0), 0);
      sum.textContent = `${ids.length} task${ids.length === 1 ? '' : 's'} for today${mins ? ` · ${fmtDur(mins)} of time blocked` : ''}`;
    };
    const pickRow = (x) => {
      const cb = h('input', { type: 'checkbox', 'aria-label': x.title });
      cb.checked = !!pick.get(x.id);
      cb.addEventListener('change', () => { pick.set(x.id, cb.checked); refresh(); });
      return h('label', { class: 'pick' }, cb, h('span', { class: 'box' }, icon('check')), prioEl(x.priority),
        h('span', { class: 't' }, x.title),
        x.time ? h('span', { class: 'key' }, fmtTime(x.time, true)) : null,
        x.date && x.date !== t ? dateChip(x, false) : null,
        isBacklog(x) ? h('span', { class: 'chip' }, stOf(x.status).name) : null,
        repeatChip(x));
    };
    const sec = (title, hint, list) => (list.length ? h('div', { class: 'plan-sec' }, h('div', { class: 'plan-h' }, title, hint ? h('span', {}, hint) : null), list.map(pickRow)) : null);
    const extraList = h('div', {});
    const addIn = h('input', { class: 'input', placeholder: 'Add something else for today… (try “Call bank 4pm 15m”)' });
    addIn.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      const p = parseQuick(addIn.value);
      if (!p.title) return;
      const nt = makeTask({ title: p.title, priority: p.priority || 'medium', project: p.project ?? (S.projects[0]?.id || ''), date: t, time: p.time, dur: p.dur || (p.time ? S.settings.dur : null), labels: p.labels, repeat: p.repeat });
      extra.push(nt); pick.set(nt.id, true);
      S.tasks.push(nt);
      save();
      extraList.append(pickRow(nt));
      addIn.value = '';
      refresh();
    });
    refresh();
    const q = quoteOfDay();
    openModal('Plan your day', [
      quoteFig(q, 'plan-quote'),
      sec('Carried over', 'Unticked tasks go back to your list', carried),
      sec('Already on today', null, planned),
      sec('Pick from your list', 'Tick what you will finish today', pool),
      h('div', { class: 'plan-sec' }, h('div', { class: 'plan-h' }, 'Something new'), extraList, addIn),
      !carried.length && !planned.length && !pool.length ? h('div', { class: 'empty' }, 'Your list is empty. Add what you want to get done today.') : null,
    ], [
      sum,
      h('button', { type: 'button', class: 'btn ghost', onclick: () => { S.rituals.plan = t; save(); closeModal(); render(); } }, 'Skip today'),
      h('button', { type: 'submit', class: 'btn primary' }, icon('play'), 'Start my day'),
    ], { wide: true, focus: false, sub: `${new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })} · Pick what you will actually finish. Fewer, done, beats more, started.`, onSubmit: () => {
      let n = 0;
      for (const [id, on] of pick) {
        const x = byId(id);
        if (!x) continue;
        if (on) {
          n++;
          if (x.date !== t && !isDoing(x)) { x.log.push({ at: Date.now(), text: x.date ? `Rescheduled from ${dateLabel(x.date)} to Today` : 'Planned for Today' }); x.date = t; if (isBacklog(x)) x.status = 'todo'; x.updatedAt = Date.now(); }
        } else if (x.date && x.date <= t && !isDoing(x)) {
          x.log.push({ at: Date.now(), text: 'Moved back to the list while planning' }); x.date = null; x.time = null; x.updatedAt = Date.now();
        }
      }
      S.rituals.plan = t;
      save(); closeModal(); go('today'); render();
      toast(n ? `Day planned: ${n} task${n === 1 ? '' : 's'}` : 'Day planned', { sub: 'Start with the hardest one. You have got this.', ic: 'sun', action: n ? { label: 'Focus', fn: () => { const f = dayStats(); const first = [...f.doing, ...f.overdue, ...f.todays].sort(byPrio)[0]; if (first) startFocus(first.id); } } : null });
    } });
  }

  // ---------- Daily review ----------
  function openReview() {
    const draw = () => {
      const st = dayStats();
      const open = [...st.overdue, ...st.doing, ...st.todays];
      const streak = streakCount();
      const act = (label, ic, fn) => h('button', { type: 'button', class: 'btn sm', onclick: () => { fn(); draw(); } }, icon(ic), label);
      openModal('Daily review', [
        h('div', { class: 'review-stats' },
          h('div', {}, h('b', {}, st.doneToday.length), h('span', {}, 'done today')),
          h('div', {}, h('b', {}, open.length), h('span', {}, 'still open')),
          h('div', {}, h('b', {}, fmtDur(st.focus)), h('span', {}, 'focused')),
          h('div', { class: streak ? 'flame' : '' }, h('b', {}, streak), h('span', {}, 'day streak'))),
        !st.doneToday.length && streak ? h('div', { class: 'callout' }, icon('flame'), `Your ${streak}-day streak ends tonight unless you finish one task. Pick the smallest one below.`) : null,
        open.length ? h('div', { class: 'plan-sec' }, h('div', { class: 'plan-h' }, 'Still open', h('span', {}, 'Decide on each one so tomorrow starts clean')),
          open.map((x) => h('div', { class: 'review-row' }, prioEl(x.priority), h('span', { class: 't' }, x.title), x.date && x.date < st.t ? dateChip(x, false) : null,
            h('div', { class: 'acts' },
              act('Done', 'check', () => setDone(x.id, true)),
              act('Tomorrow', 'arrow', () => update(x.id, { date: addDays(st.t, 1) })),
              act('Later', 'inbox', () => update(x.id, { date: null, time: null, status: isDoing(x) ? 'todo' : x.status })))))) : h('div', { class: 'callout ok' }, icon('trophy'), 'Nothing left open. That is a clean day.'),
        st.doneToday.length ? h('div', { class: 'plan-sec' }, h('div', { class: 'plan-h' }, 'Finished today'),
          h('ul', { class: 'done-list' }, st.doneToday.map((x) => h('li', {}, icon('check'), x.title)))) : null,
        quoteFig(randomQuote(), 'plan-quote'),
      ], [
        open.length ? h('button', { type: 'button', class: 'btn', style: { marginRight: 'auto' }, onclick: () => {
          const ids = open.map((x) => x.id);
          ids.forEach((id) => { const x = byId(id); if (x) { x.date = addDays(st.t, 1); x.updatedAt = Date.now(); x.log.push({ at: Date.now(), text: 'Moved to Tomorrow in the daily review' }); } });
          save(); render(); draw();
          toast(`Moved ${ids.length} to tomorrow`, { ic: 'arrow' });
        } }, icon('arrow'), 'Move the rest to tomorrow') : null,
        h('button', { type: 'submit', class: 'btn primary' }, 'Finish the day'),
      ], { wide: true, focus: false, sub: new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }), onSubmit: () => {
        S.rituals.review = st.t; save(); closeModal(); render();
        toast('Day closed', { sub: st.doneToday.length ? `${st.doneToday.length} done. See you tomorrow.` : 'Tomorrow is day one. See you then.', ic: 'sunset' });
      } });
    };
    draw();
  }

  // ---------- milestones & celebration ----------
  const STREAK_MILES = [3, 7, 14, 21, 30, 50, 75, 100, 150, 200, 365];
  function checkMilestones() {
    const st = dayStats();
    if (S.miles.day !== st.t) S.miles = { day: st.t, half: false, all: false, streak: S.miles.streak || 0 };
    const done = st.doneToday.length;
    let celebrated = false;
    if (st.total >= 2 && st.left === 0 && !S.miles.all) { S.miles.all = true; S.miles.half = true; celebrated = true; celebrate(st); }
    else if (st.total >= 4 && st.left > 0 && done * 2 >= st.total && !S.miles.half) {
      S.miles.half = true;
      toast('Halfway there', { sub: `${done} of ${st.total} done. Keep the momentum going.`, ic: 'flame', kind: 'remind' });
    }
    const streak = streakCount();
    if (STREAK_MILES.includes(streak) && S.miles.streak !== streak) {
      S.miles.streak = streak;
      setTimeout(() => toast(`${streak}-day streak`, { sub: 'You have finished something every day. Don’t break the chain.', ic: 'flame', kind: 'remind', ms: 9000 }), celebrated ? 2600 : 0);
    }
    save();
  }
  function celebrate(st) {
    confetti();
    chime(true);
    notify('You reached the summit', `All ${st.total} tasks planned for today are done.`, null);
    const q = randomQuote();
    openModal('', [h('div', { class: 'celebrate' },
      h('div', { class: 'medal' }, icon('trophy')),
      h('h3', { class: 'display' }, 'Summit reached.'),
      h('p', {}, `Everything you planned for today is done. ${st.doneToday.length} task${st.doneToday.length === 1 ? '' : 's'}${st.focus ? `, ${fmtDur(st.focus)} of focus` : ''}.`),
      h('div', { class: 'review-stats' },
        h('div', {}, h('b', {}, st.doneToday.length), h('span', {}, 'done')),
        h('div', { class: 'flame' }, h('b', {}, streakCount()), h('span', {}, 'day streak')),
        h('div', {}, h('b', {}, fmtDur(st.focus)), h('span', {}, 'focused'))),
      quoteFig(q, 'plan-quote'))],
    [
      h('button', { type: 'button', class: 'btn', onclick: () => { closeModal(); openReview(); } }, icon('sunset'), 'Daily review'),
      h('button', { type: 'submit', class: 'btn primary' }, 'Keep climbing'),
    ], { onSubmit: closeModal, label: 'Summit reached', focus: false });
  }
  function confetti() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const c = h('canvas', { class: 'confetti' });
    document.body.append(c);
    const dpr = devicePixelRatio || 1, W = innerWidth, H = innerHeight;
    c.width = W * dpr; c.height = H * dpr;
    const x = c.getContext('2d');
    x.scale(dpr, dpr);
    const cols = ['#7c6cff', '#c56cff', '#3ecf8e', '#f5b942', '#f0506e', '#3fb5f0', '#ffffff'];
    const P = Array.from({ length: 180 }, (_, i) => ({
      x: W / 2 + (Math.random() - 0.5) * 240, y: H * 0.38, vx: (Math.random() - 0.5) * 16, vy: -Math.random() * 15 - 5,
      r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.3, w: 6 + Math.random() * 6, hh: 3 + Math.random() * 4, c: cols[i % cols.length],
    }));
    const t0 = performance.now(), dur = 3200;
    (function frame(now) {
      const el = now - t0;
      x.clearRect(0, 0, W, H);
      for (const p of P) {
        p.vy += 0.32; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        x.save(); x.translate(p.x, p.y); x.rotate(p.r);
        x.globalAlpha = Math.max(0, 1 - el / dur);
        x.fillStyle = p.c; x.fillRect(-p.w / 2, -p.hh / 2, p.w, p.hh);
        x.restore();
      }
      if (el < dur) requestAnimationFrame(frame); else c.remove();
    })(t0);
  }

  // ---------- live HUD: pace meter, "now" dock, sparks, spotlight, bursts ----------
  // The workday runs from your planning time to your review time.
  function workday() {
    const a = toMin(S.settings.planTime), b = toMin(S.settings.reviewTime);
    return b > a ? [a, b] : [S.settings.dayStart * 60, S.settings.dayEnd * 60];
  }
  function renderPace() {
    const st = dayStats(), [a, b] = workday(), nm = nowMin();
    const frac = clamp((nm - a) / (b - a), 0, 1);
    const done = st.doneToday.length, donePct = st.total ? done / st.total : 0;
    let label, cls;
    if (nm < a) { label = `Workday starts ${fmtTime(fromMin(a), true)}`; cls = 'idle'; }
    else if (nm >= b) { label = st.left ? `Workday over · ${st.left} left` : 'Workday done'; cls = st.left ? 'behind' : 'ahead'; }
    else if (!st.total) { label = `${fmtDur(b - nm)} left · no plan yet`; cls = 'idle'; }
    else if (!st.left) { label = `${fmtDur(b - nm)} left · day cleared`; cls = 'ahead'; }
    else {
      const diff = done - st.total * frac;
      label = `${fmtDur(b - nm)} left · ${diff >= 1 ? 'ahead of pace' : diff > -1 ? 'on pace' : `behind by ${Math.round(-diff)}`}`;
      cls = diff >= 1 ? 'ahead' : diff > -1 ? 'on' : 'behind';
    }
    const el = $('#pace');
    el.hidden = false;
    el.className = `pace ${cls}`;
    el.title = `${Math.round(frac * 100)}% of your workday has passed · ${Math.round(donePct * 100)}% of today's tasks are done`;
    el.replaceChildren(...[h('span', { class: 'pace-dot' }), h('span', { class: 'pace-t' }, label), st.total ? h('b', {}, `${done}/${st.total}`) : null].filter(Boolean));
    $('#daybar .el').style.width = `${frac * 100}%`;
    $('#daybar .dn').style.width = `${donePct * 100}%`;
  }

  // The one thing to do right now.
  function dockPick() {
    const st = dayStats(), nm = nowMin();
    const timed = st.todays.filter((x) => x.time);
    const end = (x) => toMin(x.time) + (x.dur || 30);
    const cur = timed.find((x) => toMin(x.time) <= nm && nm < end(x));
    if (cur) return { t: cur, label: 'Now', sub: `${fmtTime(cur.time, true)} – ${fmtTime(fromMin(end(cur)), true)} · ends in ${fmtDur(end(cur) - nm)}`, mode: 'now' };
    const next = timed.find((x) => toMin(x.time) > nm);
    if (next && toMin(next.time) - nm <= 60) return { t: next, label: 'Up next', sub: `Starts in ${fmtDur(toMin(next.time) - nm)} · ${fmtTime(next.time)}`, mode: 'next' };
    const pool = [...st.doing, ...st.overdue, ...st.todays.filter((x) => !x.time || end(x) <= nm)].sort((x, y) => isDoing(y) - isDoing(x) || byPrio(x, y));
    const top = pool[0];
    if (top) {
      return { t: top, mode: 'top',
        label: isDoing(top) ? 'Keep going' : isOverdue(top) ? 'Overdue' : 'Your #1 right now',
        sub: [isOverdue(top) ? `From ${dateLabel(top.date)}` : `${PRIO_NAME[top.priority]} priority`, top.dur ? fmtDur(top.dur) : '', top.subs.length ? `${top.subs.filter((x) => x.done).length}/${top.subs.length} subtasks` : '', st.left > 1 ? `${st.left - 1} more after this` : 'last one today'].filter(Boolean).join(' · ') };
    }
    if (next) return { t: next, label: 'Up next', sub: `${fmtTime(next.time)} · in ${fmtDur(toMin(next.time) - nm)}`, mode: 'next' };
    return { mode: st.total ? 'clear' : 'empty' };
  }
  function renderDock() {
    const el = $('#dock');
    el.hidden = !!S.timer || !DEEP.hidden;
    document.body.classList.toggle('has-dock', !el.hidden && !S.settings.dockMin);
    if (el.hidden) return;
    if (S.settings.dockMin) {
      el.className = 'dock min';
      el.replaceChildren(h('button', { class: 'dock-orb', 'data-act': 'dock-toggle', title: 'What should I work on now?', 'aria-label': 'Show what to work on now' }, h('span', { class: 'pulse' }), icon('target')));
      return;
    }
    const d = dockPick();
    el.className = `dock glow-ring ${d.mode}`;
    const minBtn = h('div', { class: 'dock-tools' },
      h('button', { class: `icon-btn sm${MUS.playing ? ' on-air' : ''}`, 'data-act': 'music', title: 'Focus music', 'aria-label': 'Focus music' }, icon('music')),
      h('button', { class: 'icon-btn sm dock-min', 'data-act': 'dock-toggle', title: 'Minimize', 'aria-label': 'Minimize' }, icon('down')));
    if (d.t) {
      el.replaceChildren(
        h('span', { class: 'dock-pulse' }),
        h('button', { class: 'dock-txt', 'data-open': d.t.id, title: 'Open task' },
          h('small', {}, d.label, h('span', { class: 'dock-key' }, keyOf(d.t))),
          h('b', {}, d.t.title),
          h('span', {}, d.sub)),
        h('button', { class: 'btn primary sm dock-go', 'data-act': 'focus', 'data-id': d.t.id }, icon('play'), 'Focus'),
        h('button', { class: 'icon-btn dock-done', 'data-check': d.t.id, title: 'Mark done', 'aria-label': 'Mark done' }, icon('check')),
        minBtn);
    } else {
      const clear = d.mode === 'clear';
      el.replaceChildren(
        h('span', { class: 'dock-pulse' }),
        h('div', { class: 'dock-txt' },
          h('small', {}, clear ? 'Summit reached' : 'Nothing planned'),
          h('b', {}, clear ? 'Everything planned for today is done.' : 'Pick what you will finish today.'),
          h('span', {}, clear ? 'Close the day out, or pull one more in.' : quoteLine(quoteOfDay()))),
        h('button', { class: 'btn primary sm dock-go', 'data-act': clear ? 'review' : 'plan' }, icon(clear ? 'sunset' : 'sun'), clear ? 'Daily review' : 'Plan my day'),
        minBtn);
    }
  }
  function renderHud() { renderPace(); renderDock(); }

  // ---------- background stars ----------
  const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  // A soft glow with a four-point star across it, like a lens glint.
  function flare(ctx, x, y, size, c, a) {
    if (size <= 0 || a <= 0) return;
    const g = ctx.createRadialGradient(x, y, 0, x, y, size * 4);
    g.addColorStop(0, `rgba(${c},${0.55 * a})`);
    g.addColorStop(1, `rgba(${c},0)`);
    ctx.globalAlpha = 1;
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, size * 4, 0, 6.283); ctx.fill();
    const L = size * 6;
    for (const [dx, dy] of [[1, 0], [0, 1]]) {
      const lg = ctx.createLinearGradient(x - dx * L, y - dy * L, x + dx * L, y + dy * L);
      lg.addColorStop(0, `rgba(${c},0)`); lg.addColorStop(0.5, `rgba(${c},${0.85 * a})`); lg.addColorStop(1, `rgba(${c},0)`);
      ctx.strokeStyle = lg; ctx.lineWidth = Math.max(0.6, size * 0.35);
      ctx.beginPath(); ctx.moveTo(x - dx * L, y - dy * L); ctx.lineTo(x + dx * L, y + dy * L); ctx.stroke();
    }
    ctx.fillStyle = `rgba(255,255,255,${0.95 * a})`;
    ctx.beginPath(); ctx.arc(x, y, Math.max(0.6, size * 0.55), 0, 6.283); ctx.fill();
  }

  // Pre-drawn glow dots, so thousands of glowing sparks stay cheap to draw.
  const SPRITES = {};
  function sprite(c) {
    if (SPRITES[c]) return SPRITES[c];
    const s = document.createElement('canvas');
    s.width = s.height = 32;
    const g = s.getContext('2d'), gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.16, `rgba(${c},0.95)`);
    gr.addColorStop(0.42, `rgba(${c},0.32)`);
    gr.addColorStop(1, `rgba(${c},0)`);
    g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
    return (SPRITES[c] = s);
  }
  const dot = (ctx, x, y, size, c) => ctx.drawImage(sprite(c), x - size / 2, y - size / 2, size, size);

  // Deep space (dark theme): nebulae, a faint Milky Way, distant galaxies, thousands of stars and the glowing
  // edge of a planet. Painted once (and again on resize), with a fixed seed so the sky is the same every time.
  const SPACE = $('#space');
  const mulberry32 = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const gauss = (R) => (R() + R() + R() + R() - 2) / 2;
  function paintSpace(show) {
    const c = SPACE;
    if (!c) return;
    c.hidden = !show;
    if (c.hidden) return;
    const W = Math.round(innerWidth * 1.08), H = Math.round(innerHeight * 1.08);
    const dpr = Math.min(devicePixelRatio || 1, 2);
    c.width = W * dpr; c.height = H * dpr;
    c.style.width = `${W}px`; c.style.height = `${H}px`;
    const x = c.getContext('2d');
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    const R = mulberry32(20261222), m = Math.min(W, H);
    const disc = (px, py, r, inner, outer) => { const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, inner); g.addColorStop(1, outer); x.fillStyle = g; x.beginPath(); x.arc(px, py, r, 0, 6.283); x.fill(); };

    // the sky itself: deep navy fading to black
    const base = x.createLinearGradient(0, 0, W * 0.35, H);
    base.addColorStop(0, '#0b1638'); base.addColorStop(0.5, '#070c22'); base.addColorStop(1, '#03050d');
    x.fillStyle = base; x.fillRect(0, 0, W, H);

    // nebula clouds
    x.globalCompositeOperation = 'lighter';
    const nebula = (cx, cy, r, col, a) => {
      for (let i = 0; i < 30; i++) {
        const px = cx + (R() - 0.5) * r * 1.4, py = cy + (R() - 0.5) * r * 0.8, pr = r * (0.2 + R() * 0.55);
        disc(px, py, pr, `rgba(${col},${a * (0.35 + R() * 0.65)})`, `rgba(${col},0)`);
      }
    };
    nebula(W * 0.16, H * 0.2, W * 0.3, '40,85,200', 0.05);
    nebula(W * 0.74, H * 0.16, W * 0.26, '95,65,200', 0.045);
    nebula(W * 0.5, H * 0.62, W * 0.32, '28,72,170', 0.04);
    nebula(W * 0.92, H * 0.5, W * 0.18, '125,75,210', 0.035);

    // a faint Milky Way across the sky, with darker dust lanes along its middle
    x.save();
    x.translate(W * 0.5, H * 0.46); x.rotate(-0.42);
    const L = Math.hypot(W, H), bw = m * 0.3;
    const band = x.createLinearGradient(0, -bw, 0, bw);
    band.addColorStop(0, 'rgba(120,140,235,0)'); band.addColorStop(0.5, 'rgba(150,168,245,0.075)'); band.addColorStop(1, 'rgba(120,140,235,0)');
    x.fillStyle = band; x.fillRect(-L / 2, -bw, L, bw * 2);
    for (let i = 0; i < 4200; i++) {
      const px = (R() - 0.5) * L, py = gauss(R) * bw * 0.45, a = R() * 0.5 * Math.max(0, 1 - Math.abs(py) / bw);
      const sz = R() < 0.92 ? 0.6 : 1.1;
      x.fillStyle = `rgba(222,230,255,${a})`; x.fillRect(px, py, sz, sz);
    }
    x.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 140; i++) {
      const px = (R() - 0.5) * L, py = gauss(R) * bw * 0.3, pr = bw * (0.08 + R() * 0.16);
      x.save(); x.translate(px, py); x.rotate((R() - 0.5) * 0.5); x.scale(2.2, 0.55);
      disc(0, 0, pr, `rgba(3,5,14,${0.04 + R() * 0.07})`, 'rgba(3,5,14,0)');
      x.restore();
    }
    x.restore();

    // distant spiral galaxies
    x.globalCompositeOperation = 'lighter';
    const galaxy = (cx, cy, size, tilt, rot, col) => {
      x.save(); x.translate(cx, cy); x.rotate(rot); x.scale(1, tilt);
      disc(0, 0, size * 0.6, `rgba(${col},0.08)`, `rgba(${col},0)`);
      disc(0, 0, size * 0.22, 'rgba(255,240,228,0.55)', `rgba(${col},0)`);
      for (let arm = 0; arm < 2; arm++) {
        for (let i = 0; i < 800; i++) {
          const t = R() * 3.3, ang = t * 2.1 + arm * Math.PI + (R() - 0.5) * 0.55;
          const rr = size * 0.07 * Math.exp(t * 0.7) * (0.85 + R() * 0.3);
          if (rr > size) continue;
          x.fillStyle = `rgba(${R() < 0.3 ? '255,255,255' : col},${(0.06 + R() * 0.28) * (1 - rr / size)})`;
          x.fillRect(Math.cos(ang) * rr, Math.sin(ang) * rr, 0.9, 0.9);
        }
      }
      x.restore();
    };
    galaxy(W * 0.83, H * 0.17, m * 0.1, 0.42, -0.5, '170,182,255');
    galaxy(W * 0.1, H * 0.64, m * 0.065, 0.55, 0.75, '196,170,255');
    galaxy(W * 0.4, H * 0.07, m * 0.036, 0.35, 0.2, '168,204,255');

    // thousands of far-away stars
    const n = Math.round((W * H) / 340);
    for (let i = 0; i < n; i++) {
      const k = R();
      x.fillStyle = k < 0.07 ? `rgba(255,224,196,${R() * 0.6})` : k < 0.32 ? `rgba(188,208,255,${R() * 0.6})` : `rgba(255,255,255,${R() * 0.55})`;
      const sz = R() < 0.95 ? 0.55 : 1.05;
      x.fillRect(R() * W, R() * H, sz, sz);
    }

    // the edge of a planet rising from the bottom-right corner, lit from the upper left
    const r = Math.max(W, H) * 0.44, cx = W * 0.97, cy = H + r * 0.6;
    const ldx = -0.18, ldy = -0.98; // light from above: the left of the visible edge falls into night
    const halo = x.createRadialGradient(cx, cy, r * 0.98, cx, cy, r * 1.16);
    halo.addColorStop(0, 'rgba(90,165,255,0.34)'); halo.addColorStop(0.3, 'rgba(60,125,255,0.12)'); halo.addColorStop(1, 'rgba(40,90,255,0)');
    x.fillStyle = halo; x.beginPath(); x.arc(cx, cy, r * 1.16, 0, 6.283); x.fill();
    x.globalCompositeOperation = 'source-over';
    // day side to night side across the sphere
    const shade = x.createLinearGradient(cx + ldx * r, cy + ldy * r, cx - ldx * r * 0.2, cy - ldy * r * 0.2);
    shade.addColorStop(0, '#1f4d8f'); shade.addColorStop(0.2, '#12346a'); shade.addColorStop(0.45, '#081936'); shade.addColorStop(0.75, '#040b1c'); shade.addColorStop(1, '#030812');
    x.fillStyle = shade; x.beginPath(); x.arc(cx, cy, r, 0, 6.283); x.fill();
    x.save();
    x.beginPath(); x.arc(cx, cy, r, 0, 6.283); x.clip();
    const litAt = (px, py) => { const nx = (px - cx) / r, ny = (py - cy) / r; return Math.max(0, nx * ldx + ny * ldy); };
    // land masses: faint darker and greener patches on the day side
    for (let i = 0; i < 90; i++) {
      const ang = Math.PI * (1.05 + R() * 0.6), rr = r * (0.55 + R() * 0.43);
      const px = cx + Math.cos(ang) * rr, py = cy + Math.sin(ang) * rr, lit = litAt(px, py);
      x.save(); x.translate(px, py); x.rotate(R() * 6.28); x.scale(1, 0.5 + R() * 0.4);
      disc(0, 0, r * (0.03 + R() * 0.07), `rgba(${R() < 0.5 ? '40,78,70' : '70,82,72'},${0.35 * lit})`, 'rgba(40,78,70,0)');
      x.restore();
    }
    x.globalCompositeOperation = 'lighter';
    // cloud bands: thin, stretched wisps that follow the curve of the planet
    for (let i = 0; i < 420; i++) {
      const ang = Math.PI * (1.02 + R() * 0.66), rr = r * (0.5 + R() * 0.49);
      const px = cx + Math.cos(ang) * rr, py = cy + Math.sin(ang) * rr, lit = litAt(px, py);
      if (lit < 0.04) continue;
      x.save(); x.translate(px, py); x.rotate(ang + Math.PI / 2 + (R() - 0.5) * 0.5); x.scale(1, 0.18 + R() * 0.2);
      disc(0, 0, r * (0.02 + R() * 0.06), `rgba(225,236,255,${(0.05 + R() * 0.1) * lit * lit})`, 'rgba(225,236,255,0)');
      x.restore();
    }
    // city lights on the night side
    for (let k = 0; k < 40; k++) {
      const ang = Math.PI * (1.05 + R() * 0.62), rr = r * (0.55 + R() * 0.43);
      const ccx = cx + Math.cos(ang) * rr, ccy = cy + Math.sin(ang) * rr;
      if (litAt(ccx, ccy) > 0.42) continue;
      for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(255,212,150,${0.12 + R() * 0.4})`; x.fillRect(ccx + gauss(R) * r * 0.035, ccy + gauss(R) * r * 0.02, 0.9, 0.9); }
    }
    // the atmosphere glowing just inside the edge
    const air = x.createRadialGradient(cx, cy, r * 0.9, cx, cy, r);
    air.addColorStop(0, 'rgba(110,180,255,0)'); air.addColorStop(1, 'rgba(120,190,255,0.32)');
    x.fillStyle = air; x.beginPath(); x.arc(cx, cy, r, 0, 6.283); x.fill();
    x.restore();
    x.globalCompositeOperation = 'lighter';
    x.strokeStyle = 'rgba(140,200,255,0.65)'; x.lineWidth = 1.5;
    x.shadowColor = 'rgba(90,170,255,0.95)'; x.shadowBlur = 18;
    x.beginPath(); x.arc(cx, cy, r, Math.PI * 1.02, Math.PI * 1.66); x.stroke();
    x.shadowBlur = 0;

    // soft vignette at the edges
    x.globalCompositeOperation = 'source-over';
    const v = x.createRadialGradient(W / 2, H / 2, m * 0.35, W / 2, H / 2, Math.max(W, H) * 0.78);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(2,3,8,0.55)');
    x.fillStyle = v; x.fillRect(0, 0, W, H);
  }

  // ---------- black hole (WebGL) ----------
  // Light rays are traced through the curved space around a black hole (Schwarzschild, rs = 1): they bend,
  // pick up the glowing accretion disk wherever they cross it (including the far side, lensed over the top),
  // brush past the photon sphere (the thin bright ring) or fall in (the shadow). The disk turns slowly,
  // inner parts faster, and the side spinning towards you is brighter.
  const BH_FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
float h3(vec3 p){ p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float n3(vec3 p){
  vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1.0, 0.0, 0.0)), f.x), mix(h3(i + vec3(0.0, 1.0, 0.0)), h3(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
             mix(mix(h3(i + vec3(0.0, 0.0, 1.0)), h3(i + vec3(1.0, 0.0, 1.0)), f.x), mix(h3(i + vec3(0.0, 1.0, 1.0)), h3(i + vec3(1.0, 1.0, 1.0)), f.x), f.y), f.z);
}
float fbm(vec3 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { v += a * n3(p); p = p * 2.03 + vec3(1.7, 9.2, 3.1); a *= 0.5; } return v; }
vec3 sky(vec3 d){
  vec3 c = vec3(0.010, 0.013, 0.030);
  float n = fbm(d * 2.2 + vec3(4.0));
  c += vec3(0.040, 0.055, 0.120) * n * n * 2.0;
  c += vec3(0.060, 0.030, 0.080) * pow(fbm(d * 4.0 + vec3(9.0)), 3.0) * 2.5;
  vec3 q = d * 230.0, id = floor(q), f = fract(q) - 0.5;
  float s = h3(id);
  if (s > 0.991) { float b = (s - 0.991) / 0.009; c += mix(vec3(1.0, 0.86, 0.72), vec3(0.76, 0.86, 1.0), h3(id + 3.0)) * smoothstep(0.38, 0.0, length(f)) * (0.5 + 2.4 * b * b); }
  return c;
}
float swirl(float r, float ang, float t){
  float a = ang - t * 2.8 / pow(r, 1.5);
  float n = fbm(vec3(r * 0.9, cos(a) * 3.0, sin(a) * 3.0));
  float s = fbm(vec3(r * 3.6, cos(a) * 1.4, sin(a) * 1.4));
  return 0.22 + 1.1 * n * n + 0.65 * s * s;
}
vec4 disk(vec3 p, vec3 v){
  float r = length(p.xz);
  if (r < 2.0 || r > 26.0) return vec4(0.0);
  float ang = atan(p.z, p.x);
  // two copies of the swirling gas, half a cycle apart and cross-faded, so the pattern never winds up too tight
  float P = 30.0, t1 = mod(uTime, P), t2 = mod(uTime + P * 0.5, P), w = 1.0 - abs(2.0 * t1 / P - 1.0);
  float d = mix(swirl(r, ang, t2), swirl(r, ang, t1), w);
  float dens = smoothstep(2.1, 3.3, r) * (1.0 - smoothstep(11.0, 26.0, r)) * d * mix(1.9, 1.0, smoothstep(2.8, 6.5, r));
  float t = clamp((r - 2.6) / 15.0, 0.0, 1.0);
  vec3 c = mix(vec3(1.0, 0.95, 0.9), vec3(1.0, 0.64, 0.52), smoothstep(0.0, 0.26, t));
  c = mix(c, vec3(0.86, 0.5, 0.52), smoothstep(0.26, 0.5, t));
  c = mix(c, vec3(0.4, 0.42, 0.78), smoothstep(0.45, 0.95, t));
  float bright = 3.6 / pow(max(r - 1.9, 0.35), 1.05);
  vec3 vel = normalize(vec3(-p.z, 0.0, p.x));
  float dop = 1.0 + 0.6 * dot(vel, -v) * sqrt(3.0 / r);
  return vec4(c * bright * dop * dop, clamp(dens, 0.0, 1.0));
}
void main(){
  vec2 uv = (gl_FragCoord.xy - vec2(0.58, 0.5) * uRes) / uRes.y;
  float roll = -0.17;
  uv = mat2(cos(roll), -sin(roll), sin(roll), cos(roll)) * uv;
  vec3 ro = vec3(0.0, 5.4, -23.0);
  vec3 fw = normalize(-ro), rt = normalize(cross(vec3(0.0, 1.0, 0.0), fw)), up = cross(fw, rt);
  vec3 v = normalize(fw * 1.5 + uv.x * rt + uv.y * up), p = ro;
  vec3 hv = cross(p, v);
  float h2 = dot(hv, hv);
  vec3 col = vec3(0.0);
  float alpha = 0.0, glow = 0.0, rmin = 100.0;
  bool fell = false;
  for (int i = 0; i < 170; i++) {
    float r = length(p);
    rmin = min(rmin, r);
    if (r < 1.0) { fell = true; break; }
    float dt = clamp(0.09 * r, 0.015, 1.2);
    vec3 np = p + v * dt;
    v += -1.5 * h2 * p / pow(r, 5.0) * dt;
    if (p.y * np.y < 0.0) {
      vec4 dk = disk(mix(p, np, p.y / (p.y - np.y)), normalize(v));
      dk.a *= 0.92;
      col += (1.0 - alpha) * dk.rgb * dk.a;
      alpha += (1.0 - alpha) * dk.a;
      if (alpha > 0.985) break;
    }
    glow += exp(-pow((r - 1.52) * 18.0, 2.0)) * dt;
    p = np;
    if (r > 42.0 && dot(p, v) > 0.0) break;
  }
  if (!fell) {
    col += (1.0 - alpha) * sky(normalize(v));
    col += vec3(0.62, 0.8, 1.0) * glow * 1.6;
    col += vec3(1.0, 0.86, 0.76) * exp(-(rmin - 1.5) * 1.15) * 0.55; // soft light from the hot inner disk around the hole
  }
  col = 1.0 - exp(-col * 1.15);
  vec2 q = gl_FragCoord.xy / uRes;
  col *= 0.5 + 0.5 * pow(16.0 * q.x * q.y * (1.0 - q.x) * (1.0 - q.y), 0.28);
  gl_FragColor = vec4(pow(col, vec3(0.95)) * 0.88, 1.0);
}`;
  // High-quality mode (WebGL2). The camera never moves, so the expensive part — how every light ray bends —
  // is traced once at full screen resolution with fine steps and stored per pixel: where the ray crosses the
  // disk (twice, for the lensed far side), whether it falls in, and the sky and ring light behind it. Each
  // frame then only reads that map and spins a pre-rendered, high-detail texture of the gas. Sharp and cheap.
  const BH_NOISE = `
float h3(vec3 p){ p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float n3(vec3 p){
  vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1.0, 0.0, 0.0)), f.x), mix(h3(i + vec3(0.0, 1.0, 0.0)), h3(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
             mix(mix(h3(i + vec3(0.0, 0.0, 1.0)), h3(i + vec3(1.0, 0.0, 1.0)), f.x), mix(h3(i + vec3(0.0, 1.0, 1.0)), h3(i + vec3(1.0, 1.0, 1.0)), f.x), f.y), f.z);
}
float fbm(vec3 p, int oct){ float v = 0.0, a = 0.5; for (int i = 0; i < 7; i++) { if (i >= oct) break; v += a * n3(p); p = p * 2.03 + vec3(1.7, 9.2, 3.1); a *= 0.5; } return v; }`;
  const BH2_VS = '#version 300 es\nin vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }';
  // the gas texture: angle across, radius (2..26) down, four layers of swirl, streaks, fine filaments and dust
  const BH2_NOISE_FS = `#version 300 es
precision highp float;
uniform vec2 uSize;
out vec4 o;
${BH_NOISE}
void main(){
  vec2 uv = gl_FragCoord.xy / uSize;
  float a = uv.x * 6.2831853, r = 2.0 + uv.y * 24.0, ca = cos(a), sa = sin(a);
  o = vec4(fbm(vec3(r * 0.9, ca * 3.0, sa * 3.0), 6), fbm(vec3(r * 3.6, ca * 1.4, sa * 1.4), 6),
           fbm(vec3(r * 11.0, ca * 0.8, sa * 0.8), 5), fbm(vec3(r * 1.3 + 7.0, ca * 5.0, sa * 5.0), 6));
}`;
  const BH2_BAKE_FS = `#version 300 es
precision highp float;
uniform vec2 uRes;
layout(location = 0) out vec4 oGeo;  // first and second disk crossing: radius, angle (radius 0 = none)
layout(location = 1) out vec4 oAux;  // doppler at each crossing, fell into the hole, glow from the hot inner disk
layout(location = 2) out vec4 oSky;  // background sky behind the disk, photon ring light
${BH_NOISE}
vec3 sky(vec3 d){
  vec3 c = vec3(0.008, 0.011, 0.026);
  float n = fbm(d * 2.2 + vec3(4.0), 6);
  c += vec3(0.040, 0.055, 0.125) * n * n * 2.1;
  c += vec3(0.065, 0.030, 0.085) * pow(fbm(d * 4.0 + vec3(9.0), 6), 3.0) * 2.6;
  vec3 q = d * 260.0, id = floor(q), f = fract(q) - 0.5;
  float s = h3(id);
  if (s > 0.990) { float b = (s - 0.990) / 0.010; c += mix(vec3(1.0, 0.86, 0.72), vec3(0.76, 0.86, 1.0), h3(id + 3.0)) * smoothstep(0.32, 0.0, length(f)) * (0.45 + 2.6 * b * b); }
  return c;
}
void main(){
  vec2 uv = (gl_FragCoord.xy - vec2(0.58, 0.5) * uRes) / uRes.y;
  float roll = -0.17;
  uv = mat2(cos(roll), -sin(roll), sin(roll), cos(roll)) * uv;
  vec3 ro = vec3(0.0, 5.4, -23.0);
  vec3 fw = normalize(-ro), rt = normalize(cross(vec3(0.0, 1.0, 0.0), fw)), up = cross(fw, rt);
  vec3 v = normalize(fw * 1.5 + uv.x * rt + uv.y * up), p = ro;
  vec3 hv = cross(p, v);
  float h2 = dot(hv, hv);
  vec4 geo = vec4(0.0), aux = vec4(0.0);
  int n = 0;
  float glow = 0.0, rmin = 100.0;
  bool fell = false;
  for (int i = 0; i < 600; i++) {
    float r = length(p);
    rmin = min(rmin, r);
    if (r < 1.0) { fell = true; break; }
    float dt = clamp(0.045 * r, 0.006, 0.8);
    vec3 np = p + v * dt;
    v += -1.5 * h2 * p / pow(r, 5.0) * dt;
    if (p.y * np.y < 0.0 && n < 2) {
      vec3 ip = mix(p, np, p.y / (p.y - np.y));
      float rr = length(ip.xz);
      if (rr > 2.0 && rr < 26.0) {
        float dop = 1.0 + 0.6 * dot(normalize(vec3(-ip.z, 0.0, ip.x)), -normalize(v)) * sqrt(3.0 / rr);
        if (n == 0) { geo.xy = vec2(rr, atan(ip.z, ip.x)); aux.x = dop; }
        else { geo.zw = vec2(rr, atan(ip.z, ip.x)); aux.y = dop; }
        n++;
      }
    }
    glow += exp(-pow((r - 1.52) * 20.0, 2.0)) * dt;
    p = np;
    if (r > 48.0 && dot(p, v) > 0.0) break;
  }
  aux.z = fell ? 1.0 : 0.0;
  aux.w = fell ? 0.0 : exp(-(rmin - 1.5) * 1.15);
  oGeo = geo;
  oAux = aux;
  oSky = fell ? vec4(0.0) : vec4(sky(normalize(v)), glow);
}`;
  const BH2_DRAW_FS = `#version 300 es
precision highp float;
uniform sampler2D uGeo, uAux, uSky, uNoise;
uniform float uTime;
uniform vec2 uRes;
out vec4 o;
vec4 gas(float r, float a){ return textureLod(uNoise, vec2(a * 0.15915494, (r - 2.0) / 24.0), 0.0); }
vec4 disk(float r, float ang, float dop){
  // two copies of the swirling gas, half a cycle apart and cross-faded, so the pattern never winds up too tight
  float P = 48.0, t1 = mod(uTime, P), t2 = mod(uTime + P * 0.5, P), w = 1.0 - abs(2.0 * t1 / P - 1.0);
  float k = 2.8 / pow(r, 1.5);
  vec4 g = mix(gas(r, ang - t2 * k), gas(r, ang - t1 * k), w);
  float dens = 0.16 + 1.1 * g.x * g.x + 0.75 * g.y * g.y + 0.55 * g.z * g.z;
  dens *= smoothstep(2.1, 3.3, r) * (1.0 - smoothstep(11.0, 26.0, r)) * mix(1.9, 1.0, smoothstep(2.8, 6.5, r));
  dens *= mix(1.0, 0.45, smoothstep(0.52, 0.72, g.w) * smoothstep(4.5, 9.0, r)); // darker dust lanes further out
  float t = clamp((r - 2.6) / 15.0, 0.0, 1.0);
  vec3 c = mix(vec3(1.0, 0.95, 0.9), vec3(1.0, 0.66, 0.52), smoothstep(0.0, 0.24, t));
  c = mix(c, vec3(0.9, 0.5, 0.5), smoothstep(0.24, 0.48, t));
  c = mix(c, vec3(0.42, 0.44, 0.82), smoothstep(0.44, 0.95, t));
  c *= 0.82 + 0.36 * g.z; // filaments catch a little more light
  float bright = 3.4 / pow(max(r - 1.9, 0.35), 1.05) * dop * dop;
  return vec4(c * bright, clamp(dens, 0.0, 1.0) * 0.92);
}
vec3 aces(vec3 x){ return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
void main(){
  ivec2 px = ivec2(gl_FragCoord.xy);
  vec4 g = texelFetch(uGeo, px, 0), x = texelFetch(uAux, px, 0), s = texelFetch(uSky, px, 0);
  vec3 col = vec3(0.0);
  float alpha = 0.0;
  if (g.x > 0.0) { vec4 d = disk(g.x, g.y, x.x); col += d.rgb * d.a; alpha = d.a; }
  if (g.z > 0.0) { vec4 d = disk(g.z, g.w, x.y); col += (1.0 - alpha) * d.rgb * d.a; alpha += (1.0 - alpha) * d.a; }
  col += (1.0 - alpha) * s.rgb;
  // the photon ring sits behind the near side of the disk; the glow of the hot inner disk spills over both
  col += vec3(0.62, 0.8, 1.0) * s.a * 1.5 * (1.0 - 0.85 * alpha) + vec3(1.0, 0.86, 0.76) * x.w * (0.25 + 0.25 * (1.0 - alpha));
  col = aces(col * 0.95);
  vec2 q = gl_FragCoord.xy / uRes;
  col *= 0.5 + 0.5 * pow(16.0 * q.x * q.y * (1.0 - q.x) * (1.0 - q.y), 0.28);
  // a whisper of grain hides banding in the dark gradients
  float gr = fract(sin(dot(gl_FragCoord.xy + fract(uTime) * 61.0, vec2(12.9898, 78.233))) * 43758.5453);
  o = vec4(pow(col, vec3(0.97)) * 0.9 + (gr - 0.5) / 255.0, 1.0);
}`;

  const BH = { c: $('#bh'), gl: null, ok: null, mode: null, raf: 0, last: 0, t0: 0, scale: 0.6, frames: [], u: {}, w: 0, h: 0, baked: false, bakeRow: 0 };
  function glProgram(gl, vsSrc, fsSrc) {
    const mk = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : (console.warn(gl.getShaderInfoLog(s)), null); };
    const vs = mk(gl.VERTEX_SHADER, vsSrc), fs = mk(gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return null;
    const p = gl.createProgram();
    gl.attachShader(p, vs); gl.attachShader(p, fs);
    gl.bindAttribLocation(p, 0, 'a');
    gl.linkProgram(p);
    return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : (console.warn(gl.getProgramInfoLog(p)), null);
  }
  function quad(gl) {
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  }
  function makeTex(gl, w, h, internal, format, type, filter, wrapS) {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, format, type, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrapS);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }
  function bhInit() {
    if (BH.ok !== null) return BH.ok;
    BH.ok = false;
    if (!BH.c) return false;
    const gl2 = BH.c.getContext('webgl2', { antialias: false, alpha: false, depth: false, powerPreference: 'low-power' });
    if (gl2 && gl2.getExtension('EXT_color_buffer_float')) {
      const noise = glProgram(gl2, BH2_VS, BH2_NOISE_FS), bake = glProgram(gl2, BH2_VS, BH2_BAKE_FS), draw = glProgram(gl2, BH2_VS, BH2_DRAW_FS);
      if (noise && bake && draw) {
        const gl = gl2;
        gl.bindVertexArray(gl.createVertexArray());
        quad(gl);
        // render the gas texture once
        const NW = 2048, NH = 1024;
        const noiseTex = makeTex(gl, NW, NH, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.LINEAR, gl.REPEAT);
        const nfb = gl.createFramebuffer();
        gl.bindFramebuffer(gl.FRAMEBUFFER, nfb);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, noiseTex, 0);
        gl.viewport(0, 0, NW, NH);
        gl.useProgram(noise);
        gl.uniform2f(gl.getUniformLocation(noise, 'uSize'), NW, NH);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        Object.assign(BH, { gl, mode: 'baked', progs: { bake, draw }, noiseTex, fb: gl.createFramebuffer(), tex: null });
        BH.u = {
          bakeRes: gl.getUniformLocation(bake, 'uRes'),
          time: gl.getUniformLocation(draw, 'uTime'), res: gl.getUniformLocation(draw, 'uRes'),
          geo: gl.getUniformLocation(draw, 'uGeo'), aux: gl.getUniformLocation(draw, 'uAux'), sky: gl.getUniformLocation(draw, 'uSky'), noise: gl.getUniformLocation(draw, 'uNoise'),
        };
        BH.c.addEventListener('webglcontextlost', (e) => { e.preventDefault(); cancelAnimationFrame(BH.raf); BH.ok = false; BH.gl = null; sparks(); });
        return (BH.ok = true);
      }
    }
    // Fallback: trace every frame at reduced resolution (older browsers without WebGL2 float targets).
    const gl = gl2 || BH.c.getContext('webgl', { antialias: false, alpha: false, depth: false, powerPreference: 'low-power' });
    if (!gl) return false;
    const prog = glProgram(gl, 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }', BH_FRAG);
    if (!prog) return false;
    gl.useProgram(prog);
    quad(gl);
    BH.gl = gl;
    BH.mode = 'direct';
    BH.u = { res: gl.getUniformLocation(prog, 'uRes'), time: gl.getUniformLocation(prog, 'uTime') };
    BH.c.addEventListener('webglcontextlost', (e) => { e.preventDefault(); cancelAnimationFrame(BH.raf); BH.ok = false; BH.gl = null; sparks(); });
    return (BH.ok = true);
  }
  function bhSize() {
    const gl = BH.gl, dpr = Math.min(devicePixelRatio || 1, 2);
    let w, hh;
    if (BH.mode === 'baked') {
      // full screen resolution, up to about 3.2 megapixels
      w = innerWidth * dpr; hh = innerHeight * dpr;
      const cap = 3200000;
      if (w * hh > cap) { const k = Math.sqrt(cap / (w * hh)); w *= k; hh *= k; }
    } else {
      w = innerWidth * Math.min(dpr, 1.5) * BH.scale; hh = innerHeight * Math.min(dpr, 1.5) * BH.scale;
      const cap = 900000;
      if (w * hh > cap) { const k = Math.sqrt(cap / (w * hh)); w *= k; hh *= k; }
    }
    w = Math.max(64, Math.round(w)); hh = Math.max(64, Math.round(hh));
    if (BH.c.width !== w || BH.c.height !== hh) { BH.c.width = w; BH.c.height = hh; }
    gl.viewport(0, 0, w, hh);
    if (BH.mode !== 'baked' || (BH.w === w && BH.h === hh && BH.tex)) return;
    // new size: (re)allocate the per-pixel map and trace it again
    BH.w = w; BH.h = hh;
    if (BH.tex) BH.tex.forEach((t) => gl.deleteTexture(t));
    BH.tex = [0, 1, 2].map(() => makeTex(gl, w, hh, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, gl.NEAREST, gl.CLAMP_TO_EDGE));
    gl.bindFramebuffer(gl.FRAMEBUFFER, BH.fb);
    BH.tex.forEach((t, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0));
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1, gl.COLOR_ATTACHMENT2]);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    BH.baked = false;
    BH.bakeRow = 0;
    BH.c.classList.add('baking');
  }
  // Trace the map a band at a time, so a slow graphics card never freezes the page.
  function bhBakeStep() {
    const gl = BH.gl, band = Math.max(64, Math.ceil(BH.h / 10));
    gl.bindFramebuffer(gl.FRAMEBUFFER, BH.fb);
    gl.viewport(0, 0, BH.w, BH.h);
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(0, BH.bakeRow, BH.w, band);
    gl.useProgram(BH.progs.bake);
    gl.uniform2f(BH.u.bakeRes, BH.w, BH.h);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.disable(gl.SCISSOR_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    BH.bakeRow += band;
    if (BH.bakeRow >= BH.h) { BH.baked = true; BH.c.classList.remove('baking'); }
  }
  function bhDraw(t) {
    const gl = BH.gl;
    if (BH.mode === 'baked') {
      if (!BH.baked) { bhBakeStep(); if (!BH.baked) return; }
      gl.viewport(0, 0, BH.w, BH.h);
      gl.useProgram(BH.progs.draw);
      [BH.tex[0], BH.tex[1], BH.tex[2], BH.noiseTex].forEach((tx, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tx); });
      gl.uniform1i(BH.u.geo, 0); gl.uniform1i(BH.u.aux, 1); gl.uniform1i(BH.u.sky, 2); gl.uniform1i(BH.u.noise, 3);
      gl.uniform2f(BH.u.res, BH.w, BH.h);
      gl.uniform1f(BH.u.time, t);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      return;
    }
    gl.uniform2f(BH.u.res, BH.c.width, BH.c.height);
    gl.uniform1f(BH.u.time, t);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  function blackHole(on) {
    cancelAnimationFrame(BH.raf);
    BH.raf = 0;
    if (!BH.c) return false;
    if (!on || !bhInit()) { BH.c.hidden = true; return false; }
    BH.c.hidden = false;
    bhSize();
    BH.frames = []; BH.last = 0;
    if (!BH.t0) BH.t0 = performance.now() - 8000;
    const still = reducedMotion();
    const frame = (now) => {
      BH.raf = requestAnimationFrame(frame);
      if (document.hidden) return;
      if (BH.mode === 'baked' && !BH.baked) { bhDraw(0); if (BH.baked) bhDraw((now - BH.t0) / 1000); return; } // finish tracing first
      if (still) { bhDraw(8); cancelAnimationFrame(BH.raf); BH.raf = 0; return; }
      if (now - BH.last < 33) return;
      if (BH.mode === 'direct' && BH.last) {
        BH.frames.push(now - BH.last);
        if (BH.frames.length >= 40) {
          const avg = BH.frames.reduce((a, b) => a + b, 0) / BH.frames.length;
          BH.frames = [];
          if (avg > 50 && BH.scale > 0.3) { BH.scale *= 0.8; bhSize(); }
        }
      }
      BH.last = now;
      bhDraw((now - BH.t0) / 1000);
    };
    BH.raf = requestAnimationFrame(frame);
    return true;
  }

  // Background stars: a calm field of tiny stars all over the page. Each one slowly fades in, glows for a
  // few seconds, fades out and reappears somewhere else; a few brighter ones show a faint glint at their peak.
  const STARS = { c: $('#sparks'), raf: 0, last: 0, dpr: 1, list: [] };
  const STAR_TINT = { dark: ['255,255,255', '214,228,255', '190,210,255', '255,236,214'], light: ['124,108,255', '140,118,235', '110,96,220', '160,140,245'] };
  const smooth = (x) => x * x * (3 - 2 * x);
  function newStar(W, H, delay) {
    const big = Math.random() < 0.07;
    return {
      x: Math.random() * W, y: Math.random() * H, big, tint: Math.floor(Math.random() * 4),
      r: big ? 1.3 + Math.random() * 0.7 : 0.55 + Math.random() * 0.8,
      peak: big ? 0.6 + Math.random() * 0.25 : 0.22 + Math.random() * 0.4,
      rise: 2500 + Math.random() * 3500, hold: 1500 + Math.random() * 5000, fall: 3000 + Math.random() * 4500,
      vx: (Math.random() - 0.5) * 0.0016, vy: -(0.0015 + Math.random() * 0.004), tw: Math.random() * 6.28, t: -delay,
    };
  }
  // Which background to show: deep space, the black hole, or just the twinkling stars (dark theme only).
  function sparks() {
    const dark = document.documentElement.dataset.theme !== 'light';
    const scene = S.settings.ambient && dark ? S.settings.scene || 'space' : 'none';
    const bh = scene === 'blackhole' && blackHole(true);
    if (!bh) blackHole(false);
    paintSpace(scene === 'space' || (scene === 'blackhole' && !bh));
    document.documentElement.classList.toggle('space-on', scene !== 'none' && scene !== 'stars');
    document.documentElement.classList.toggle('scene-blackhole', bh);
    const c = STARS.c;
    if (!c) return;
    cancelAnimationFrame(STARS.raf);
    const ctx = c.getContext('2d');
    if (!S.settings.ambient || bh) { ctx.clearRect(0, 0, c.width, c.height); return; }
    const dpr = (STARS.dpr = Math.min(devicePixelRatio || 1, 2));
    const W = innerWidth, H = innerHeight;
    c.width = W * dpr; c.height = H * dpr;
    const light = document.documentElement.dataset.theme === 'light';
    const tints = light ? STAR_TINT.light : STAR_TINT.dark;
    STARS.list = Array.from({ length: Math.round(clamp((W * H) / 7000, 70, 230)) }, () => {
      const s = newStar(W, H, 0);
      s.t = Math.random() * (s.rise + s.hold + s.fall); // start mid-cycle so the field is already there
      return s;
    });
    const draw = (dt) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = light ? 'source-over' : 'lighter';
      for (let i = 0; i < STARS.list.length; i++) {
        let s = STARS.list[i];
        s.t += dt;
        if (s.t > s.rise + s.hold + s.fall) s = STARS.list[i] = newStar(W, H, Math.random() * 5000);
        if (s.t < 0) continue;
        s.x += s.vx * dt; s.y += s.vy * dt;
        const k = s.t < s.rise ? smooth(s.t / s.rise) : s.t < s.rise + s.hold ? 1 : 1 - smooth((s.t - s.rise - s.hold) / s.fall);
        const a = k * s.peak * (0.88 + 0.12 * Math.sin(s.t * 0.003 + s.tw)) * (light ? 0.7 : 1);
        if (a < 0.01) continue;
        const col = tints[s.tint];
        if (s.big) {
          ctx.globalAlpha = a * 0.8;
          dot(ctx, s.x, s.y, s.r * 8, col);
          if (k > 0.75) flare(ctx, s.x, s.y, s.r * 0.8, col, (k - 0.75) * 4 * a * 0.55);
        } else if (s.r > 1) {
          ctx.globalAlpha = a;
          dot(ctx, s.x, s.y, s.r * 5, col); // a soft little glow for the medium ones
        } else {
          ctx.globalAlpha = a;
          ctx.fillStyle = `rgb(${col})`;
          ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.283); ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    };
    if (reducedMotion()) { STARS.list.forEach((s) => { s.t = s.rise; }); draw(0); return; } // a still, quiet field
    const frame = (now) => {
      STARS.raf = requestAnimationFrame(frame);
      if (document.hidden || now - STARS.last < 40) return;
      const dt = Math.min(100, STARS.last ? now - STARS.last : 40);
      STARS.last = now;
      draw(dt);
    };
    STARS.raf = requestAnimationFrame(frame);
  }

  let resizeT = 0;
  addEventListener('resize', () => { clearTimeout(resizeT); resizeT = setTimeout(sparks, 250); });



  // A soft light that follows the cursor across cards and panels.
  if (matchMedia('(hover: hover)').matches) {
    let spotRaf = 0, spotE = null;
    document.addEventListener('pointermove', (e) => {
      spotE = e;
      if (spotRaf) return;
      spotRaf = requestAnimationFrame(() => {
        spotRaf = 0;
        const el = spotE.target.closest?.('.jcard, .panel, .glass, .wcard, .dock');
        if (!el) return;
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', `${spotE.clientX - r.left}px`);
        el.style.setProperty('--my', `${spotE.clientY - r.top}px`);
      });
    }, { passive: true });
  }

  // Finishing something should feel good.
  const CHEERS = ['+1', '+1', '+1', 'Nice', 'Boom', 'Crushed it', 'Keep going'];
  function burst(x, y, text) {
    if (reducedMotion()) return;
    const label = text ?? CHEERS[Math.floor(Math.random() * CHEERS.length)];
    if (!label) return;
    const t = h('span', { class: 'burst-t', style: { left: `${x}px`, top: `${y}px` } }, label);
    document.body.append(t);
    t.animate([
      { transform: 'translate(-50%, -50%) scale(.8)', opacity: 0 },
      { transform: 'translate(-50%, -120%) scale(1)', opacity: 1, offset: 0.25 },
      { transform: 'translate(-50%, -260%) scale(1)', opacity: 0 },
    ], { duration: 1150, easing: 'ease-out' }).onfinish = () => t.remove();
  }

  // Cards, rows and panels glide in when you switch views.
  function stagger() {
    VIEW.classList.add('enter');
    $$('.hero > *, .panel, .kpi, .row, .jcard, .wcard, .col, .wday', VIEW).forEach((el, i) => el.style.setProperty('--i', Math.min(i, 24)));
    clearTimeout(stagger.t);
    stagger.t = setTimeout(() => VIEW.classList.remove('enter'), 1100);
  }

  // ---------- sync across devices (a secret GitHub gist) ----------
  // Each browser keeps its own copy and merges with one shared file in a secret gist on your GitHub account:
  // tasks merge one by one (the newest edit wins), deletions are remembered, and settings follow the newest change.
  const SYNC_KEY = 'summit:sync';
  const GIST_FILE = 'summit-data.json';
  const API = 'https://api.github.com';
  const LOCAL_SETTINGS = ['notify', 'dockMin']; // these belong to one device
  const SY = { cfg: null, state: 'off', last: 0, err: '', timer: 0, busy: false, again: false, dirty: false, renderPending: false };
  try { SY.cfg = JSON.parse(localStorage.getItem(SYNC_KEY)) || null; } catch { SY.cfg = null; }
  if (DEMO) SY.cfg = null;

  async function ghApi(path, opts = {}, token = SY.cfg?.token) {
    const res = await fetch(`${API}${path}`, {
      ...opts, cache: 'no-store',
      headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}`, ...(opts.body ? { 'Content-Type': 'application/json' } : {}) },
    });
    if (!res.ok) {
      const e = new Error(res.status === 401 ? 'GitHub did not accept the token.' : res.status === 404 ? 'The sync gist was not found, or the token cannot use gists.' : res.status === 403 ? 'GitHub refused the request (rate limit or token permissions).' : `GitHub error ${res.status}`);
      e.status = res.status;
      throw e;
    }
    return res;
  }
  function payload(s) {
    const { timer, lastBrief, ...rest } = s;
    const settings = { ...s.settings };
    for (const k of LOCAL_SETTINGS) delete settings[k];
    return { ...rest, settings };
  }
  const metaOf = (s) => JSON.stringify([s.projects, s.statuses, payload(s).settings, s.music, s.github]);
  let metaHash = null;

  function mergeState(local, remote) {
    const deleted = { ...(remote.deleted || {}) };
    for (const [id, at] of Object.entries(local.deleted || {})) deleted[id] = Math.max(at, deleted[id] || 0);
    const pick = new Map();
    for (const t of [...(remote.tasks || []), ...(local.tasks || [])]) {
      const cur = pick.get(t.id);
      if (!cur || (t.updatedAt || 0) > (cur.updatedAt || 0)) pick.set(t.id, t);
    }
    const tasks = [...pick.values()].filter((t) => !(deleted[t.id] && deleted[t.id] >= (t.updatedAt || 0))).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
    let seq = Math.max(local.seq || 0, remote.seq || 0, ...tasks.map((t) => t.num || 0));
    const nums = new Set();
    for (const t of tasks) { if (nums.has(t.num)) { t.num = ++seq; t.updatedAt = (t.updatedAt || 0) + 1; } nums.add(t.num); }
    const old = Date.now() - 120 * 864e5;
    for (const [id, at] of Object.entries(deleted)) if (at < old) delete deleted[id];
    const meta = (remote.metaAt || 0) > (local.metaAt || 0) ? remote : local;
    const focusKey = (f) => `${f.id}|${f.at}`;
    const focus = [...new Map([...(remote.focus || []), ...(local.focus || [])].map((f) => [focusKey(f), f])).values()].sort((a, b) => a.at - b.at);
    const rituals = { ...(remote.rituals || {}) };
    for (const [k, v] of Object.entries(local.rituals || {})) if (v && (!rituals[k] || v > rituals[k])) rituals[k] = v;
    const miles = (local.miles?.day || '') >= (remote.miles?.day || '') ? local.miles : remote.miles;
    const settings = { ...(meta.settings || {}) };
    for (const k of LOCAL_SETTINGS) if (local.settings && k in local.settings) settings[k] = local.settings[k];
    return {
      ...local, tasks, deleted, seq, focus, rituals, miles: miles || {},
      projects: meta.projects || local.projects, statuses: meta.statuses || local.statuses, settings,
      music: meta.music || local.music, github: meta.github || local.github,
      metaAt: Math.max(local.metaAt || 0, remote.metaAt || 0),
      lastExport: Math.max(local.lastExport || 0, remote.lastExport || 0),
      backupNudged: Math.max(local.backupNudged || 0, remote.backupNudged || 0),
    };
  }

  async function readGist() {
    const g = await (await ghApi(`/gists/${SY.cfg.gistId}`)).json();
    const f = g.files?.[GIST_FILE];
    if (!f) { const e = new Error('The sync gist is missing its data file.'); e.status = 404; throw e; }
    const txt = f.truncated ? await (await fetch(f.raw_url, { cache: 'no-store' })).text() : f.content;
    return JSON.parse(txt || '{}');
  }
  const writeGist = (data) => ghApi(`/gists/${SY.cfg.gistId}`, { method: 'PATCH', body: JSON.stringify({ files: { [GIST_FILE]: { content: JSON.stringify(data) } } }) });

  const isTyping = () => !!document.activeElement?.closest?.('input, textarea, select, [contenteditable]');
  function applyMerged(merged) {
    const before = JSON.stringify(payload(S));
    const keep = { timer: S.timer, lastBrief: S.lastBrief };
    S = normalize({ ...merged, ...keep });
    syncStatuses();
    metaHash = metaOf(S);
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* reported by save() */ }
    if (JSON.stringify(payload(S)) === before) return;
    applyTheme();
    if (isTyping() || !MODAL.hidden) SY.renderPending = true; else { renderFocus(); render(); }
  }
  document.addEventListener('focusout', () => setTimeout(() => {
    if (SY.renderPending && !isTyping() && MODAL.hidden) { SY.renderPending = false; renderFocus(); render(); }
  }, 50));

  function syncSoon(delay = 1200) {
    if (!SY.cfg || DEMO) return;
    SY.dirty = true;
    setSync('pending');
    clearTimeout(SY.timer);
    SY.timer = setTimeout(syncNow, delay);
  }
  async function syncNow() {
    if (!SY.cfg?.gistId || DEMO) return;
    if (SY.busy) { SY.again = true; return; }
    if (!navigator.onLine) { setSync('offline'); return; }
    SY.busy = true;
    setSync('syncing');
    try {
      const remote = await readGist();
      const wasDirty = SY.dirty;
      SY.dirty = false;
      if (remote && Array.isArray(remote.tasks)) applyMerged(mergeState(S, remote));
      const out = payload(S);
      if (wasDirty || JSON.stringify(out) !== JSON.stringify(payload({ ...remote, timer: null, lastBrief: null }))) await writeGist(out);
      SY.last = Date.now();
      SY.err = '';
      setSync('ok');
    } catch (e) {
      SY.dirty = true;
      SY.err = e.message || 'Could not reach GitHub.';
      setSync(e.status === 401 ? 'auth' : navigator.onLine ? 'error' : 'offline');
    } finally {
      SY.busy = false;
      if (SY.again) { SY.again = false; syncSoon(400); }
    }
  }
  function setSync(state) {
    SY.state = state;
    renderSyncStatus();
  }
  function syncLabel() {
    if (!SY.cfg) return 'Sync devices';
    return { pending: 'Saving…', syncing: 'Syncing…', ok: `Synced ${SY.last ? ago(SY.last) : ''}`, offline: 'Offline · will sync', error: 'Sync problem', auth: 'Reconnect sync' }[SY.state] || 'Synced';
  }
  function renderSyncStatus() {
    const state = SY.cfg ? SY.state : 'off';
    for (const el of $$('[data-sync]')) {
      el.dataset.sync = state;
      el.title = SY.cfg ? `${syncLabel()}${SY.err ? ` · ${SY.err}` : ''}` : 'Sync your tasks across browsers and devices';
      const label = $('.sync-label', el);
      if (label) label.textContent = syncLabel();
    }
  }

  async function connectSync(token) {
    const res = await ghApi('/user', {}, token);
    const user = await res.json();
    let gistId = null;
    for (let page = 1; page <= 10 && !gistId; page++) {
      const list = await (await ghApi(`/gists?per_page=100&page=${page}`, {}, token)).json();
      gistId = list.find((g) => g.files && g.files[GIST_FILE])?.id || null;
      if (list.length < 100) break;
    }
    let created = false;
    if (!gistId) {
      const g = await (await ghApi('/gists', { method: 'POST', body: JSON.stringify({ description: 'Summit sync data (used by your Summit app, please do not edit)', public: false, files: { [GIST_FILE]: { content: JSON.stringify(payload(S)) } } }) }, token)).json();
      gistId = g.id;
      created = true;
    }
    SY.cfg = { token, gistId, login: user.login };
    localStorage.setItem(SYNC_KEY, JSON.stringify(SY.cfg));
    SY.dirty = true;
    await syncNow();
    return { login: user.login, created };
  }
  function disconnectSync() {
    localStorage.removeItem(SYNC_KEY);
    SY.cfg = null;
    clearTimeout(SY.timer);
    setSync('off');
  }

  function openSync() {
    const connected = !!SY.cfg;
    if (connected) {
      const gistUrl = `https://gist.github.com/${SY.cfg.login}/${SY.cfg.gistId}`;
      openModal('Sync across devices', [
        h('div', { class: `sync-status s-${SY.state}` }, h('span', { class: 'sync-dot' }),
          h('div', {}, h('b', {}, syncLabel()), h('span', {}, `Connected as ${SY.cfg.login}. Changes save within a second and other devices pick them up when you open or return to Summit.`))),
        SY.err ? h('div', { class: 'callout' }, icon('bell'), SY.err) : null,
        h('ul', { class: 'n-steps' },
          h('li', {}, 'To add another device or browser, open Summit there and connect with the same token (or a new one with the same gist permission). Its tasks are merged with these.'),
          h('li', {}, 'Your data is in a secret gist: ', h('a', { href: gistUrl, target: '_blank', rel: 'noopener', style: { color: 'var(--accent-2)' } }, 'view it on GitHub'), '. Only people with that link can see it.')),
      ], [
        h('button', { type: 'button', class: 'btn danger', style: { marginRight: 'auto' }, onclick: () => {
          if (!confirm('Stop syncing in this browser? Your tasks stay here and in the gist; this browser just stops updating it.')) return;
          disconnectSync(); closeModal(); toast('Sync turned off in this browser', { ic: 'x' });
        } }, 'Disconnect this browser'),
        h('button', { type: 'button', class: 'btn', onclick: async () => { await syncNow(); openSync(); } }, icon('undo'), 'Sync now'),
        h('button', { type: 'submit', class: 'btn primary' }, 'Done'),
      ], { onSubmit: closeModal, focus: false });
      return;
    }
    const tokenIn = h('input', { class: 'input mono', type: 'password', placeholder: 'ghp_…', autocomplete: 'off', spellcheck: 'false', 'aria-label': 'GitHub token' });
    const err = h('div', { class: 'callout', hidden: true });
    const go = h('button', { type: 'submit', class: 'btn primary' }, 'Connect');
    const tokenUrl = 'https://github.com/settings/tokens/new?scopes=gist&description=Summit%20sync';
    openModal('Sync across devices', [
      h('p', { class: 'sync-intro' }, 'Keep the same tasks on every browser and device. Summit saves them to a secret gist on your GitHub account and merges changes from each device, so nothing gets overwritten.'),
      h('ol', { class: 'sync-steps' },
        h('li', {}, h('b', {}, 'Create a token on GitHub. '), 'Keep only ', h('code', {}, 'gist'), ' ticked and pick ', h('i', {}, 'No expiration'), ' (or a long one) so sync never stops. Then click Generate token and copy it.',
          h('div', {}, h('a', { class: 'btn sm', href: tokenUrl, target: '_blank', rel: 'noopener', style: { marginTop: '8px' } }, icon('external'), 'Create token on GitHub'))),
        h('li', {}, h('b', {}, 'Paste it here and connect. '), 'Do the same once on each device or browser you use.', h('div', { style: { marginTop: '8px' } }, tokenIn))),
      err,
      h('p', { class: 'hint', style: { margin: 0, fontSize: '12px', color: 'var(--text-3)' } }, 'The token stays in this browser and can only read and write your gists. Revoke it any time at github.com → Settings → Developer settings → Tokens.'),
    ], [
      h('button', { type: 'button', class: 'btn ghost', onclick: closeModal }, 'Cancel'),
      go,
    ], { focus: false, onSubmit: async () => {
      const token = tokenIn.value.trim();
      if (!token) { tokenIn.focus(); return; }
      go.disabled = true; go.textContent = 'Connecting…'; err.hidden = true;
      try {
        const r = await connectSync(token);
        closeModal();
        toast(r.created ? 'Sync is on' : 'Connected to your Summit data', { sub: r.created ? 'Connect your other devices with a token too.' : `Merged with what you already had, as ${r.login}.`, ic: 'check', ms: 8000 });
      } catch (e) {
        SY.cfg = null;
        err.hidden = false;
        err.replaceChildren(icon('bell'), e.status === 401 ? 'GitHub did not accept that token. Check you copied all of it.' : e.status === 404 || e.status === 403 ? 'That token can’t use gists. Create one with the “gist” box ticked.' : `Couldn’t reach GitHub: ${e.message}`);
        go.disabled = false; go.textContent = 'Connect';
      }
    } });
  }

  // Keep devices in step: on return to the app, when back online, and every minute while open.
  document.addEventListener('visibilitychange', () => { if (!document.hidden) syncNow(); else if (SY.dirty) syncNow(); });
  addEventListener('online', () => syncNow());
  setInterval(() => { if (!document.hidden) syncNow(); }, 60000);
  setInterval(() => { if (!document.hidden) refreshGitHub(); }, 15 * 60000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshGitHub(); });

  // ---------- focus music: your YouTube Music (Premium) and built-in noise ----------
  // YouTube Music can't be embedded or remote-controlled by other sites, so Summit opens your pick in
  // YouTube Music itself (a small window next to Summit), where it plays with your own account.
  const MUSIC_PRESETS = [
    { id: 'ytm-liked', kind: 'ytm', ref: 'list=LM', title: 'Your Liked music', sub: 'From your YouTube Music library', group: 'mine' },
    { id: 'yt-cornfield', kind: 'yt', ref: 'v=JuSsvM8B4Jc', title: 'Cornfield Chase', sub: 'Hans Zimmer · Interstellar · plays here, on repeat', group: 'here' },
    { id: 'ytm-1am', kind: 'ytm', ref: 'v=lTRiuFIWV54', title: '1 A.M Study Session', sub: 'Lofi Girl', group: 'focus' },
    { id: 'ytm-coffee', kind: 'ytm', ref: 'v=1fueZCTYkpA', title: 'Morning Coffee', sub: 'Lofi Girl', group: 'focus' },
    { id: 'ytm-best', kind: 'ytm', ref: 'v=n61ULEU7CO0', title: 'Best of lofi hip hop', sub: 'Lofi Girl', group: 'focus' },
    { id: 'ytm-compilations', kind: 'ytm', ref: 'list=PL6NdkXsPL07KN01gH2vucrHCEyyNmVEx4', title: 'Lofi Girl compilations', sub: 'Playlist', group: 'focus' },
    { id: 's-horizon', kind: 'synth', ref: 'horizon', title: 'Event Horizon', sub: 'Cinematic organ & bells · original' },
    { id: 'n-brown', kind: 'noise', ref: 'brown', title: 'Brown noise', sub: 'Deep and soft · plays in Summit' },
    { id: 'n-pink', kind: 'noise', ref: 'pink', title: 'Pink noise', sub: 'Like steady rain · plays in Summit' },
    { id: 'n-white', kind: 'noise', ref: 'white', title: 'White noise', sub: 'Masks chatter · plays in Summit' },
  ];
  const YTM_SEARCHES = ['Deep focus', 'Lofi beats', 'Peaceful piano', 'Ambient study', 'Instrumental coding'];
  const KIND = { ytm: { name: 'YouTube Music', ic: 'play' }, yt: { name: 'Plays here', ic: 'play' }, noise: { name: 'Focus sound', ic: 'wave' }, synth: { name: 'Built-in music', ic: 'music' } };
  const MUS = { el: $('#music'), src: null, playing: false, min: false, body: null, noise: null, launched: new Set() };
  const musicSources = () => [...(S.music.sources || []), ...MUSIC_PRESETS];
  const findSource = (id) => musicSources().find((x) => x.id === id);

  // Accepts music.youtube.com, youtube.com and youtu.be links: songs, albums, playlists and mixes.
  function parseMusicLink(raw) {
    let u;
    try { u = new URL((raw || '').trim()); } catch { return null; }
    const host = u.hostname.replace(/^(www|m)\./, '');
    if (!['youtube.com', 'music.youtube.com', 'youtu.be'].includes(host)) return null;
    let v = u.searchParams.get('v');
    let list = u.searchParams.get('list');
    if (host === 'youtu.be') v = u.pathname.slice(1).split('/')[0];
    const m = /^\/(?:embed|live|shorts)\/([\w-]{11})/.exec(u.pathname);
    if (m) v = m[1];
    if (v && !/^[\w-]{11}$/.test(v)) v = null;
    if (list && !/^[\w-]+$/.test(list)) list = null;
    if (!v && !list) return null;
    return { kind: 'ytm', ref: [v && `v=${v}`, list && `list=${list}`].filter(Boolean).join('&') };
  }
  const ytmUrl = (ref) => (new URLSearchParams(ref).get('v') ? `https://music.youtube.com/watch?${ref}` : `https://music.youtube.com/playlist?${ref}`);
  async function musicTitle(src) {
    const p = new URLSearchParams(src.ref);
    if (p.get('list') === 'LM') return { title: 'Your Liked music', sub: 'From your YouTube Music library' };
    const url = p.get('v') ? `https://www.youtube.com/watch?v=${p.get('v')}` : `https://www.youtube.com/playlist?list=${p.get('list')}`;
    try {
      const j = await (await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(url)}`)).json();
      return j.title ? { title: j.title, sub: j.author_name || 'YouTube Music' } : null;
    } catch { return null; }
  }

  // Opens your pick in YouTube Music. Must run from a click, or the browser blocks the window.
  function ytmLaunch(src) {
    const w = 460, hgt = Math.min(820, (screen.availHeight || 900) - 80);
    const left = Math.max(0, (screen.availWidth || 1440) - w - 24);
    const win = window.open(ytmUrl(src.ref), 'summit-ytm', `popup=yes,width=${w},height=${hgt},left=${left},top=40`);
    if (!win) {
      toast('Your browser blocked the YouTube Music window', { sub: 'Allow pop-ups for Summit, or open it in a tab.', ic: 'music', kind: 'remind', ms: 12000, action: { label: 'Open in tab', fn: () => window.open(ytmUrl(src.ref), '_blank') } });
      return false;
    }
    MUS.launched.add(src.id);
    MUS.playing = true;
    musicHead();
    const btn = $('.mu-ytm .btn.primary', MUS.el);
    if (btn) btn.replaceChildren(icon('play'), 'Open again');
    return true;
  }

  // Built-in noise: a few seconds of generated noise that loops without a seam.
  function noiseBuffer(ctx, color) {
    const N = ctx.sampleRate * 8, F = Math.floor(ctx.sampleRate * 0.5);
    const buf = ctx.createBuffer(2, N, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const raw = new Float32Array(N + F);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0;
      for (let i = 0; i < N + F; i++) {
        const w = Math.random() * 2 - 1;
        if (color === 'white') raw[i] = w * 0.22;
        else if (color === 'pink') {
          b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852;
          b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
          raw[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.07; b6 = w * 0.115926;
        } else { last = (last + 0.02 * w) / 1.02; raw[i] = last * 2.6; }
      }
      const d = buf.getChannelData(ch);
      for (let i = 0; i < N; i++) d[i] = raw[i];
      for (let i = 0; i < F; i++) { const t = i / F; d[i] = raw[i] * Math.sqrt(t) + raw[N + i] * Math.sqrt(1 - t); }
    }
    return buf;
  }
  function noisePlay(color) {
    unlockAudio();
    if (!audio) return;
    if (!MUS.noise || MUS.noise.color !== color) {
      noiseStop(true);
      const src = audio.createBufferSource(), gain = audio.createGain();
      src.buffer = noiseBuffer(audio, color); src.loop = true;
      gain.gain.value = 0;
      src.connect(gain).connect(audio.destination);
      src.start();
      MUS.noise = { color, src, gain };
    }
    MUS.noise.gain.gain.cancelScheduledValues(audio.currentTime);
    MUS.noise.gain.gain.setTargetAtTime(0.9, audio.currentTime, 0.4);
    MUS.playing = true;
  }
  function noiseStop(hard) {
    if (!MUS.noise) return;
    const n = MUS.noise;
    n.gain.gain.setTargetAtTime(0, audio.currentTime, 0.25);
    if (hard) { setTimeout(() => { try { n.src.stop(); } catch { /* stopped */ } }, 900); MUS.noise = null; }
    MUS.playing = false;
  }

  // "Event Horizon": an original, generative piece composed here. Slow organ chords (drawbar-style partials),
  // a soft low drone and sparse bell notes drift through a large hall reverb. The bells are picked at random
  // from each chord, so it never plays the same way twice.
  const HORIZON = {
    beat: 9,
    chords: [[50, 57, 62, 66, 69], [47, 54, 59, 62, 66], [43, 50, 55, 59, 62], [45, 52, 57, 61, 64], [42, 49, 54, 57, 61], [43, 50, 55, 59, 64]],
  };
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
  function hallImpulse(ctx, secs, decay) {
    const n = Math.floor(ctx.sampleRate * secs), b = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, decay); }
    return b;
  }
  function horizonStart() {
    unlockAudio();
    if (!audio) return null;
    const ctx = audio, now = ctx.currentTime;
    const out = ctx.createGain(), comp = ctx.createDynamicsCompressor();
    const lp = ctx.createBiquadFilter(), dry = ctx.createGain(), wet = ctx.createGain(), verb = ctx.createConvolver();
    out.gain.value = 0; dry.gain.value = 0.5; wet.gain.value = 0.75;
    lp.type = 'lowpass'; lp.frequency.value = 2300; lp.Q.value = 0.3;
    verb.buffer = hallImpulse(ctx, 5.5, 2.4);
    lp.connect(dry).connect(out);
    lp.connect(verb).connect(wet).connect(out);
    out.connect(comp).connect(ctx.destination);
    const lfo = ctx.createOscillator(), lfoGain = ctx.createGain();
    lfo.frequency.value = 0.045; lfoGain.gain.value = 650;
    lfo.connect(lfoGain).connect(lp.frequency); lfo.start();
    const organ = (midi, t, dur, vel) => {
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vel, t + 2.4);
      g.gain.setValueAtTime(vel, t + dur - 0.4);
      g.gain.linearRampToValueAtTime(0, t + dur + 3.2);
      g.connect(lp);
      [[0.5, 0.22], [1, 1], [2, 0.4], [3, 0.18], [4, 0.1]].forEach(([harm, amp], k) => {
        const o = ctx.createOscillator(), og = ctx.createGain();
        o.frequency.value = mtof(midi) * harm;
        o.detune.value = (k % 2 ? 1 : -1) * (2 + Math.random() * 4);
        og.gain.value = amp;
        o.connect(og).connect(g);
        o.start(t); o.stop(t + dur + 3.4);
      });
    };
    const bell = (midi, t) => {
      const g = ctx.createGain(), o = ctx.createOscillator(), o2 = ctx.createOscillator(), g2 = ctx.createGain();
      o.frequency.value = mtof(midi); o2.frequency.value = mtof(midi) * 2.76; g2.gain.value = 0.18;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.1, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0006, t + 4.8);
      o.connect(g); o2.connect(g2).connect(g);
      if (ctx.createStereoPanner) { const pan = ctx.createStereoPanner(); pan.pan.value = (Math.random() - 0.5) * 0.9; g.connect(pan).connect(lp); } else g.connect(lp);
      o.start(t); o2.start(t); o.stop(t + 5); o2.stop(t + 5);
    };
    const st = { ctx, out, lfo, timer: 0, next: now + 0.15, step: 0 };
    const schedule = () => {
      while (st.next < ctx.currentTime + 1.2) {
        const ch = HORIZON.chords[st.step % HORIZON.chords.length], t = st.next;
        ch.forEach((m, i) => organ(m, t, HORIZON.beat, i === 0 ? 0.045 : 0.032));
        organ(ch[0] - 12, t, HORIZON.beat, 0.05); // the low drone under each chord
        for (let bt = t + 1.4 + Math.random() * 1.6; bt < t + HORIZON.beat - 0.8; bt += 1.3 + Math.random() * 2.4) {
          if (Math.random() < 0.72) bell(ch[1 + Math.floor(Math.random() * (ch.length - 1))] + 12 + (Math.random() < 0.25 ? 12 : 0), bt);
        }
        st.next += HORIZON.beat;
        st.step++;
      }
    };
    schedule();
    st.timer = setInterval(schedule, 400);
    out.gain.setTargetAtTime(0.9, now, 1.4);
    return st;
  }
  function horizonStop(st) {
    if (!st) return;
    clearInterval(st.timer);
    st.out.gain.cancelScheduledValues(st.ctx.currentTime);
    st.out.gain.setTargetAtTime(0, st.ctx.currentTime, 0.5);
    setTimeout(() => { try { st.lfo.stop(); st.out.disconnect(); } catch { /* gone */ } }, 3000);
  }

  // Everything that plays inside Summit: built-in sounds (noise, Event Horizon) and official tracks played
  // through YouTube's embedded player. These start and stop with Summit's own controls and focus sessions.
  const isLocal = (src) => src && (src.kind === 'noise' || src.kind === 'synth' || src.kind === 'yt');
  const ytCmd = (func) => MUS.yt?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args: [] }), '*');
  addEventListener('message', (e) => {
    if (!MUS.yt || e.source !== MUS.yt.contentWindow) return;
    let d;
    try { d = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch { return; }
    const state = d?.info?.playerState ?? (d?.event === 'onStateChange' ? d.info : undefined);
    if (typeof state !== 'number' || state === -1) return;
    const playing = state === 1 || state === 3;
    if (playing !== MUS.playing) { MUS.playing = playing; musicHead(); }
  });
  function ytEmbed(src, autoplay) {
    const v = new URLSearchParams(src.ref).get('v');
    // the official upload, looped for the whole session; youtube.com (not nocookie) so a signed-in Premium account applies
    const q = new URLSearchParams({ enablejsapi: '1', autoplay: autoplay ? '1' : '0', loop: '1', playlist: v, rel: '0', modestbranding: '1', playsinline: '1' });
    if (location.protocol.startsWith('http')) q.set('origin', location.origin);
    MUS.yt = h('iframe', { src: `https://www.youtube.com/embed/${v}?${q}`, title: src.title, allow: 'autoplay; encrypted-media; picture-in-picture', referrerpolicy: 'strict-origin-when-cross-origin', allowfullscreen: true });
    MUS.yt.addEventListener('load', () => MUS.yt?.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: 'summit', channel: 'widget' }), '*'));
    MUS.playing = autoplay;
    return MUS.yt;
  }
  function localPlay(src) {
    if (src.kind === 'yt') { ytCmd('playVideo'); MUS.playing = true; return; }
    if (src.kind === 'noise') { noisePlay(src.ref); return; }
    noiseStop(true);
    if (!MUS.synth) MUS.synth = horizonStart();
    MUS.playing = !!MUS.synth;
  }
  function localStop(hard) {
    if (MUS.yt) { ytCmd('pauseVideo'); if (hard) MUS.yt = null; }
    noiseStop(hard);
    if (MUS.synth) { horizonStop(MUS.synth); MUS.synth = null; }
    MUS.playing = false;
  }

  function musicStart(src, play = true) {
    if (!src) return;
    localStop(true);
    MUS.playing = false;
    MUS.src = src;
    if (S.music.current !== src.id) { S.music.current = src.id; save(); }
    MUS.el.hidden = false;
    document.body.classList.add('music-on');
    MUS.body = h('div', { class: `mu-body k-${src.kind}` });
    MUS.el.replaceChildren(h('div', { class: 'mu-head' }), MUS.body);
    if (src.kind === 'yt') {
      MUS.min = false; // YouTube's rules: its player stays visible while it plays
      MUS.body.append(ytEmbed(src, play));
    } else if (isLocal(src)) {
      MUS.body.append(h('div', { class: 'mu-wave', 'aria-hidden': 'true' }, Array.from({ length: 28 }, (_, i) => h('i', { style: { '--d': `${(i * 137) % 900}ms`, '--h': `${30 + ((i * 53) % 70)}%` } }))));
      if (play) localPlay(src);
    } else {
      MUS.body.append(h('div', { class: 'mu-ytm' },
        h('p', {}, 'Plays in YouTube Music with your Premium account, in its own window. Pause or skip with your keyboard’s ⏯ ⏭ keys or in YouTube Music.'),
        h('div', { class: 'mu-ytm-btns' },
          h('button', { class: 'btn primary sm', onclick: () => ytmLaunch(src) }, icon('play'), MUS.launched.has(src.id) ? 'Open again' : 'Play in YouTube Music'),
          h('a', { class: 'btn sm', href: 'https://music.youtube.com/library/playlists', target: '_blank', rel: 'noopener' }, icon('list'), 'Your library'))));
      if (play) ytmLaunch(src);
    }
    musicHead();
  }
  function musicPlay() {
    const src = MUS.src;
    if (!src) return;
    if (isLocal(src)) { localPlay(src); musicHead(); } else ytmLaunch(src);
  }
  function musicPause() {
    if (!isLocal(MUS.src)) return; // YouTube Music is paused from its own window or the ⏯ key
    if (MUS.src.kind === 'yt') { ytCmd('pauseVideo'); MUS.playing = false; musicHead(); return; }
    localStop(MUS.src.kind !== 'noise');
    musicHead();
  }
  function musicClose() {
    localStop(true);
    MUS.body?.replaceChildren();
    MUS.src = null; MUS.playing = false;
    MUS.el.hidden = true;
    document.body.classList.remove('music-on');
  }
  function musicHead() {
    const src = MUS.src, head = $('.mu-head', MUS.el);
    if (!src || !head) return;
    const ytm = src.kind === 'ytm';
    MUS.el.classList.toggle('min', MUS.min);
    MUS.el.classList.toggle('playing', MUS.playing);
    head.replaceChildren(...[
      h('span', { class: `mu-ic k-${src.kind}` }, icon(KIND[src.kind].ic)),
      h('div', { class: 'mu-t' }, h('b', {}, src.title), h('span', {}, ytm ? (MUS.launched.has(src.id) ? 'Playing in YouTube Music' : 'YouTube Music') : src.sub || KIND[src.kind].name)),
      ytm ? h('button', { class: 'icon-btn sm', title: 'Play in YouTube Music', 'aria-label': 'Play in YouTube Music', onclick: () => ytmLaunch(src) }, icon('external'))
        : h('button', { class: 'icon-btn sm', title: MUS.playing ? 'Pause' : 'Play', 'aria-label': MUS.playing ? 'Pause sound' : 'Play sound', onclick: () => (MUS.playing ? musicPause() : musicPlay()) }, icon(MUS.playing ? 'pause' : 'play')),
      h('button', { class: 'icon-btn sm', title: 'Choose music', 'aria-label': 'Choose music', onclick: openMusic }, icon('list')),
      src.kind === 'yt' ? null : h('button', { class: 'icon-btn sm', title: MUS.min ? 'Show player' : 'Shrink player', 'aria-label': MUS.min ? 'Show player' : 'Shrink player', onclick: () => { MUS.min = !MUS.min; musicHead(); } }, icon(MUS.min ? 'expand' : 'down')),
      h('button', { class: 'icon-btn sm', title: 'Close', 'aria-label': 'Close music', onclick: musicClose }, icon('x'))].filter(Boolean));
  }
  // With "Play with focus" on: built-in sounds play and pause with the session, and your YouTube Music
  // pick opens when you start focusing (once per visit, so it doesn't pile up windows).
  function musicForFocus(on) {
    if (!S.music.auto) return;
    const src = findSource(S.music.current);
    if (!src) return;
    if (isLocal(src)) {
      if (on) { if (MUS.src?.id === src.id) musicPlay(); else musicStart(src, true); } else if (MUS.playing) musicPause();
    } else if (on && !MUS.launched.has(src.id)) musicStart(src, true);
    else if (on && MUS.src?.id !== src.id) musicStart(src, false);
  }

  function openMusic() {
    const cur = S.music.current;
    const tile = (src, removable) => h('div', { class: `mu-tile k-${src.kind}${cur === src.id ? ' on' : ''}` },
      h('button', { type: 'button', class: 'mu-pick', onclick: () => { closeModal(); musicStart(src, true); } },
        h('span', { class: `mu-ic k-${src.kind}` }, icon(KIND[src.kind].ic)),
        h('span', { class: 'mu-t' }, h('b', {}, src.title), h('span', {}, cur === src.id ? 'Your pick' : src.sub || KIND[src.kind].name))),
      removable ? h('button', { type: 'button', class: 'icon-btn sm', 'aria-label': `Remove ${src.title}`, title: 'Remove', onclick: () => {
        S.music.sources = S.music.sources.filter((x) => x.id !== src.id);
        if (S.music.current === src.id) { S.music.current = null; if (MUS.src?.id === src.id) musicClose(); }
        save(); openMusic();
      } }, icon('x')) : null);
    const group = (title, note, list, removable) => (list.length ? h('div', { class: 'mu-group' }, h('div', { class: 'plan-h' }, title, note ? h('span', {}, note) : null), h('div', { class: 'mu-grid' }, list.map((x) => tile(x, removable)))) : null);
    const linkIn = h('input', { class: 'input', placeholder: 'Paste a YouTube Music link: playlist, album, song or mix', autocomplete: 'off', spellcheck: 'false' });
    const msg = h('span', { class: 'hint' }, 'In YouTube Music, open a playlist (yours can be private), album or song, then ⋮ or Share → Copy link, and paste it here.');
    const add = async () => {
      const p = parseMusicLink(linkIn.value);
      if (!p) { msg.textContent = 'That doesn’t look like a YouTube Music link.'; msg.style.color = 'var(--danger)'; return; }
      msg.textContent = 'Adding…'; msg.style.color = '';
      const meta = await musicTitle(p);
      const isList = !new URLSearchParams(p.ref).get('v');
      const src = { id: `u-${uid()}`, ...p, title: meta?.title || (isList ? 'My YouTube Music playlist' : 'YouTube Music'), sub: meta?.sub || (isList ? 'Playlist' : 'Song') };
      S.music.sources = [src, ...(S.music.sources || [])].slice(0, 30);
      save(); closeModal(); musicStart(src, true);
    };
    linkIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } });
    const autoSw = h('button', { type: 'button', class: `switch${S.music.auto ? ' on' : ''}`, role: 'switch', 'aria-checked': String(!!S.music.auto), 'aria-label': 'Play with focus',
      onclick: (e) => { S.music.auto = !S.music.auto; e.currentTarget.classList.toggle('on', S.music.auto); e.currentTarget.setAttribute('aria-checked', String(S.music.auto)); save(); } });
    const mine = [...MUSIC_PRESETS.filter((x) => x.group === 'mine'), ...(S.music.sources || [])];
    openModal('Focus music', [
      h('div', { class: 'ytm-banner' }, h('span', { class: 'mu-ic k-ytm' }, icon('play')),
        h('div', {}, h('b', {}, 'Your YouTube Music'), h('span', {}, 'Plays in YouTube Music with your Premium account: no ads, your private playlists and likes. Stay signed in to music.youtube.com in this browser.')),
        h('a', { class: 'btn sm', href: 'https://music.youtube.com/', target: '_blank', rel: 'noopener' }, icon('external'), 'Open')),
      h('div', { class: 'toggle' }, h('span', {}, 'Play with focus', h('small', {}, 'Starting a focus session opens your pick in YouTube Music (once per visit). Built-in sounds also pause with the session.')), autoSw),
      h('div', { class: 'mu-add' }, linkIn, h('button', { type: 'button', class: 'btn primary', onclick: add }, icon('plus'), 'Add'), msg),
      h('div', { class: 'mu-group' }, h('div', { class: 'plan-h' }, 'Your music'), h('div', { class: 'mu-grid' }, mine.map((x) => tile(x, x.id.startsWith('u-'))))),
      group('Focus picks', 'Open in YouTube Music', MUSIC_PRESETS.filter((x) => x.group === 'focus')),
      h('div', { class: 'mu-group' }, h('div', { class: 'plan-h' }, 'Find more in YouTube Music', h('span', {}, 'Then copy a playlist link and add it above')),
        h('div', { class: 'mu-search' }, YTM_SEARCHES.map((q) => h('a', { class: 'chip', href: `https://music.youtube.com/search?q=${encodeURIComponent(q)}`, target: '_blank', rel: 'noopener' }, icon('external'), q)))),
      group('Plays inside Summit', null, MUSIC_PRESETS.filter((x) => x.group === 'here')),
      group('Built-in focus sounds', 'No internet needed', MUSIC_PRESETS.filter((x) => x.kind === 'noise' || x.kind === 'synth')),
    ], [h('button', { type: 'submit', class: 'btn primary' }, 'Done')], { wide: true, focus: false, onSubmit: closeModal });
  }

  // ---------- GitHub progress ----------
  // Two sources, combined: commits in your own repos (counted directly, whatever GitHub's contribution
  // rules say) and GitHub's contribution calendar with today's pull requests and issues (needs a token).
  const GH_CACHE = 'summit:github-cache';
  const GH_TOKEN_KEY = 'summit:github';
  const GHP = { data: null, at: 0, tried: 0, busy: false, err: '' };
  try { const c = JSON.parse(localStorage.getItem(GH_CACHE)); if (c?.data && !DEMO) { GHP.data = c.data; GHP.at = c.at; } } catch { /* none */ }
  if (DEMO) {
    const t0 = today(), days = {};
    for (let i = 0; i < 364; i++) { const k = addDays(t0, -i); const r = Math.sin(i * 1.7) * 0.5 + 0.5; days[k] = i < 13 ? 1 + Math.round(r * 6) : r > 0.35 ? Math.round(r * 9) : 0; }
    GHP.data = { logins: 'you', day: t0, days, todayCount: days[t0], commitsToday: 4, restricted: 0, calendar: true, profiles: [{ login: 'you', url: 'https://github.com' }],
      repos: [{ repo: 'you/summit', url: 'https://github.com', n: 3, last: { msg: 'Add focus music player', url: 'https://github.com', at: Date.now() - 36e5 } }, { repo: 'you/api', url: 'https://github.com', n: 1, last: { msg: 'Fix token refresh', url: 'https://github.com', at: Date.now() - 2 * 36e5 } }],
      prs: [{ title: 'Payments: retry failed webhooks', url: 'https://github.com', repo: 'you/api', merged: true }], issues: [] };
    GHP.at = Date.now();
  }
  const ghLocalToken = () => { try { return JSON.parse(localStorage.getItem(GH_TOKEN_KEY))?.token || null; } catch { return null; } };
  const ghToken = () => SY.cfg?.token || ghLocalToken();
  const ghLogins = () => (S.github?.logins || []).filter(Boolean);
  async function ghGet(path) {
    const tk = ghToken();
    const r = await fetch(`${API}${path}`, { cache: 'no-store', headers: { Accept: 'application/vnd.github+json', ...(tk ? { Authorization: `Bearer ${tk}` } : {}) } });
    if (!r.ok) throw Object.assign(new Error(r.status === 404 ? 'GitHub user not found.' : r.status === 403 || r.status === 429 ? 'GitHub rate limit reached. It will retry later.' : `GitHub error ${r.status}`), { status: r.status });
    return r.json();
  }
  const GH_QUERY = `query($login:String!,$from:DateTime!,$to:DateTime!,$day:DateTime!){ user(login:$login){ login url avatarUrl
    calendar: contributionsCollection(from:$from,to:$to){ contributionCalendar{ weeks{ contributionDays{ date contributionCount } } } }
    today: contributionsCollection(from:$day,to:$to){ restrictedContributionsCount
      pullRequestContributions(first:10){ nodes{ pullRequest{ title url merged repository{ nameWithOwner } } } }
      issueContributions(first:10){ nodes{ issue{ title url repository{ nameWithOwner } } } } } } }`;
  async function ghGraph(variables) {
    const r = await fetch(`${API}/graphql`, { method: 'POST', cache: 'no-store', headers: { Authorization: `Bearer ${ghToken()}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ query: GH_QUERY, variables }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || j.errors) throw Object.assign(new Error(j.errors?.[0]?.message || `GitHub error ${r.status}`), { status: r.status });
    return j.data;
  }

  async function refreshGitHub(force) {
    const logins = ghLogins();
    if (!logins.length || GHP.busy || DEMO || !navigator.onLine) return;
    if (!force && Date.now() - GHP.at < 10 * 6e4 && GHP.data?.logins === logins.join(',') && GHP.data?.day === today()) return;
    if (!force && Date.now() - GHP.tried < 5 * 6e4) return; // back off after a failed attempt
    GHP.busy = true;
    GHP.tried = Date.now();
    const prevToday = GHP.data?.day === today() ? GHP.data.todayCount : null;
    try {
      const t = today(), start = parse(t), since = new Date(+start - 29 * 864e5);
      const scan = {}, repos = new Map(), prs = [], issues = [], profiles = [];
      let days = {}, restricted = 0, calendar = false;
      const token = ghToken();
      for (const login of logins) {
        const own = await ghGet(`/users/${encodeURIComponent(login)}/repos?type=owner&sort=pushed&per_page=20`);
        for (const r of own.filter((x) => new Date(x.pushed_at) >= since).slice(0, 8)) {
          const commits = await ghGet(`/repos/${r.full_name}/commits?since=${since.toISOString()}&per_page=100`);
          for (const c of commits) {
            const when = new Date(c.commit?.author?.date || c.commit?.committer?.date);
            const k = dkey(when);
            scan[k] = (scan[k] || 0) + 1;
            if (k !== t) continue;
            const e = repos.get(r.full_name) || { repo: r.full_name, url: r.html_url, n: 0, last: null };
            e.n++;
            if (!e.last || +when > e.last.at) e.last = { msg: (c.commit.message || '').split('\n')[0], url: c.html_url, at: +when };
            repos.set(r.full_name, e);
          }
        }
        if (token) {
          const d = await ghGraph({ login, from: new Date(Date.now() - 364 * 864e5).toISOString(), to: new Date().toISOString(), day: start.toISOString() });
          const u = d?.user;
          if (!u) continue;
          calendar = true;
          profiles.push({ login: u.login, url: u.url });
          for (const w of u.calendar.contributionCalendar.weeks) for (const x of w.contributionDays) days[x.date] = (days[x.date] || 0) + x.contributionCount;
          restricted += u.today.restrictedContributionsCount || 0;
          for (const n of u.today.pullRequestContributions.nodes) if (n?.pullRequest) prs.push({ title: n.pullRequest.title, url: n.pullRequest.url, repo: n.pullRequest.repository.nameWithOwner, merged: n.pullRequest.merged });
          for (const n of u.today.issueContributions.nodes) if (n?.issue) issues.push({ title: n.issue.title, url: n.issue.url, repo: n.issue.repository.nameWithOwner });
        } else profiles.push({ login, url: `https://github.com/${login}` });
      }
      for (const [k, n] of Object.entries(scan)) days[k] = Math.max(days[k] || 0, n);
      const commitsToday = [...repos.values()].reduce((a, r) => a + r.n, 0);
      const data = { logins: logins.join(','), day: t, days, todayCount: Math.max(days[t] || 0, commitsToday), commitsToday, repos: [...repos.values()].sort((a, b) => b.n - a.n), prs, issues, restricted, profiles, calendar };
      GHP.data = data; GHP.at = Date.now(); GHP.tried = 0; GHP.err = '';
      try { localStorage.setItem(GH_CACHE, JSON.stringify({ at: GHP.at, data })); } catch { /* full */ }
      if (prevToday === 0 && data.todayCount > 0) toast('First commit of the day', { sub: 'Code shipped. Keep the chain going.', ic: 'commit', kind: 'remind' });
    } catch (e) {
      GHP.err = e.message || 'Could not reach GitHub.';
    } finally {
      GHP.busy = false;
      if (route === 'today' || route === 'reports') { if (isTyping() || !MODAL.hidden || D.active) SY.renderPending = true; else render(); }
    }
  }
  function ghStats() {
    const d = GHP.data;
    if (!d) return null;
    const t = today(), days = d.days || {};
    let streak = 0;
    for (let k = days[t] ? t : addDays(t, -1); days[k] > 0; k = addDays(k, -1)) streak++;
    const keys = Object.keys(days).sort();
    let longest = 0, run = 0, prev = null;
    for (const k of keys) { if (days[k] > 0) { run = prev && addDays(prev, 1) === k ? run + 1 : 1; longest = Math.max(longest, run); prev = k; } }
    const sum = (from, n) => Array.from({ length: n }, (_, i) => days[addDays(from, -i)] || 0).reduce((a, b) => a + b, 0);
    return { today: d.todayCount, streak, longest, week: sum(t, 7), prevWeek: sum(addDays(t, -7), 7), year: Object.values(days).reduce((a, b) => a + b, 0) };
  }

  function githubPanel() {
    const d = GHP.data, st = ghStats();
    const head = h('div', { class: 'panel-head' }, h('span', { class: 'gh-ic' }, icon('commit')), h('h2', {}, 'GitHub'),
      h('span', { class: 'sub' }, GHP.busy ? 'Updating…' : GHP.at ? `Updated ${ago(GHP.at)}` : ''),
      h('div', { class: 'right' },
        h('button', { class: 'icon-btn sm', 'data-act': 'gh-refresh', title: 'Refresh', 'aria-label': 'Refresh GitHub activity' }, icon('undo')),
        h('button', { class: 'icon-btn sm', 'data-act': 'github', title: 'GitHub settings', 'aria-label': 'GitHub settings' }, icon('gear'))));
    if (!d) return h('div', { class: 'panel gh-panel' }, head, h('div', { class: 'empty' }, GHP.err || 'Loading your GitHub activity…'));
    const items = [
      ...d.repos.map((r) => h('li', {}, h('span', { class: 'gh-n' }, r.n), h('div', {}, h('a', { href: r.url, target: '_blank', rel: 'noopener' }, r.repo.split('/')[1]), r.last ? h('a', { class: 'muted', href: r.last.url, target: '_blank', rel: 'noopener' }, r.last.msg) : null))),
      ...d.prs.map((p) => h('li', {}, h('span', { class: `gh-tag${p.merged ? ' merged' : ''}` }, p.merged ? 'Merged' : 'PR'), h('div', {}, h('a', { href: p.url, target: '_blank', rel: 'noopener' }, p.title), h('span', { class: 'muted' }, p.repo)))),
      ...d.issues.map((x) => h('li', {}, h('span', { class: 'gh-tag issue' }, 'Issue'), h('div', {}, h('a', { href: x.url, target: '_blank', rel: 'noopener' }, x.title), h('span', { class: 'muted' }, x.repo)))),
    ];
    return h('div', { class: 'panel gh-panel' }, head,
      h('div', { class: 'gh-stats' },
        h('div', {}, h('b', {}, st.today), h('span', {}, 'today')),
        h('div', { class: st.streak ? 'flame' : '' }, h('b', {}, st.streak), h('span', {}, 'day streak')),
        h('div', {}, h('b', {}, st.week), h('span', {}, 'last 7 days'))),
      items.length ? h('ul', { class: 'gh-list' }, items)
        : h('div', { class: 'gh-empty' }, 'Nothing pushed yet today. Ship one small thing.'),
      d.restricted ? h('div', { class: 'gh-note' }, `+${d.restricted} private contribution${d.restricted === 1 ? '' : 's'} today`) : null,
      GHP.err ? h('div', { class: 'gh-note err' }, GHP.err) : null);
  }
  function githubReport() {
    const d = GHP.data, st = ghStats();
    if (!ghLogins().length) {
      return h('div', { class: 'panel gh-cta' }, h('span', { class: 'n-ic' }, icon('commit')),
        h('div', {}, h('b', {}, 'Track your coding next to your tasks'), h('p', {}, 'Connect GitHub to see commits, pull requests and your coding streak here and on My Day.')),
        h('button', { class: 'btn primary sm', 'data-act': 'github' }, 'Connect GitHub'));
    }
    if (!d) return githubPanel();
    const t = today(), start = addDays(mondayOf(t), -7 * 52);
    const max = Math.max(1, ...Object.values(d.days));
    const cells = Array.from({ length: 53 * 7 }, (_, i) => {
      const k = addDays(start, i), n = d.days[k] || 0;
      const l = k > t ? -1 : n === 0 ? 0 : n <= max * 0.25 ? 1 : n <= max * 0.5 ? 2 : n <= max * 0.75 ? 3 : 4;
      return h('i', { 'data-l': l, class: k === t ? 't' : '', title: `${dateLabel(k)}: ${n} contribution${n === 1 ? '' : 's'}`, style: l < 0 ? { visibility: 'hidden' } : null });
    });
    const delta = st.week - st.prevWeek;
    return h('div', { class: 'panel' },
      h('div', { class: 'panel-head' }, h('span', { class: 'gh-ic' }, icon('commit')), h('h2', {}, 'GitHub activity'), h('span', { class: 'sub' }, d.profiles.map((p) => p.login).join(' + ')),
        h('div', { class: 'right' }, h('button', { class: 'icon-btn sm', 'data-act': 'gh-refresh', title: 'Refresh', 'aria-label': 'Refresh GitHub activity' }, icon('undo')), h('button', { class: 'icon-btn sm', 'data-act': 'github', title: 'GitHub settings', 'aria-label': 'GitHub settings' }, icon('gear')))),
      h('div', { class: 'gh-kpis' },
        h('div', {}, h('b', {}, st.today), h('span', {}, 'Today')),
        h('div', {}, h('b', {}, st.week), h('span', {}, delta ? `Last 7 days · ${delta > 0 ? '▲' : '▼'} ${Math.abs(delta)}` : 'Last 7 days')),
        h('div', { class: st.streak ? 'flame' : '' }, h('b', {}, `${st.streak}d`), h('span', {}, 'Current streak')),
        h('div', {}, h('b', {}, `${st.longest}d`), h('span', {}, 'Longest streak')),
        h('div', {}, h('b', {}, st.year), h('span', {}, d.calendar ? 'Past year' : 'Last 30 days'))),
      h('div', { class: 'gh-cal' }, cells),
      !d.calendar ? h('div', { class: 'gh-note' }, 'Showing commits in your own repos for the last 30 days. Turn on Sync (or add a token in GitHub settings) for your full contribution calendar, pull requests and issues.') : null,
      GHP.err ? h('div', { class: 'gh-note err' }, GHP.err) : null);
  }

  function openGitHub() {
    const has = ghLogins().length > 0;
    const loginsIn = h('input', { class: 'input', value: (has ? ghLogins() : [SY.cfg?.login].filter(Boolean)).join(', '), placeholder: 'your-username, another-account', autocomplete: 'off', spellcheck: 'false' });
    const tokenIn = SY.cfg ? null : h('input', { class: 'input mono', type: 'password', placeholder: ghLocalToken() ? 'Token saved · paste to replace' : 'Optional: ghp_…', autocomplete: 'off' });
    const err = h('div', { class: 'callout', hidden: true });
    const btn = h('button', { type: 'submit', class: 'btn primary' }, has ? 'Save' : 'Connect');
    openModal('GitHub progress', [
      h('p', { class: 'sync-intro' }, 'See today’s commits, pull requests and your coding streak on My Day and in Reports, next to your tasks.'),
      row('GitHub usernames', loginsIn, 'Add every account you commit from, separated by commas. Commits count for the account linked to the email they were made with.'),
      SY.cfg
        ? h('div', { class: 'callout ok' }, icon('check'), `Uses your sync token (${SY.cfg.login}) for the contribution calendar, pull requests and issues.`)
        : row('Token (optional)', tokenIn, h('span', {}, 'Without one, Summit counts commits in your own public repos. With one, it also shows your contribution calendar, pull requests and issues. ', h('a', { href: 'https://github.com/settings/tokens/new?description=Summit%20GitHub%20progress', target: '_blank', rel: 'noopener', style: { color: 'var(--accent-2)' } }, 'Create one'), ' (no boxes need ticking).')),
      err,
    ], [
      has ? h('button', { type: 'button', class: 'btn danger', style: { marginRight: 'auto' }, onclick: () => {
        S.github.logins = []; save(); GHP.data = null; GHP.at = 0; localStorage.removeItem(GH_CACHE); localStorage.removeItem(GH_TOKEN_KEY); closeModal(); render();
      } }, 'Disconnect') : null,
      h('button', { type: 'button', class: 'btn ghost', onclick: closeModal }, 'Cancel'),
      btn,
    ], { focus: true, onSubmit: async () => {
      const logins = [...new Set(loginsIn.value.split(/[\s,]+/).map((x) => x.trim().replace(/^@/, '')).filter(Boolean))].slice(0, 4);
      if (!logins.length) { loginsIn.focus(); return; }
      btn.disabled = true; btn.textContent = 'Checking…'; err.hidden = true;
      if (tokenIn?.value.trim()) localStorage.setItem(GH_TOKEN_KEY, JSON.stringify({ token: tokenIn.value.trim() }));
      try {
        for (const l of logins) await ghGet(`/users/${encodeURIComponent(l)}`);
        S.github = { ...(S.github || {}), logins };
        save(); closeModal();
        GHP.at = 0;
        toast('GitHub connected', { sub: `Tracking ${logins.join(' + ')}.`, ic: 'commit' });
        refreshGitHub(true);
        render();
      } catch (e) {
        err.hidden = false;
        err.replaceChildren(icon('bell'), e.status === 404 ? 'One of those usernames doesn’t exist on GitHub.' : e.message);
        btn.disabled = false; btn.textContent = has ? 'Save' : 'Connect';
      }
    } });
  }

  // ---------- theme ----------
  function applyTheme() {
    let t = S.settings.theme;
    if (t === 'system') t = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    document.documentElement.dataset.theme = t;
    $('meta[name="theme-color"]').content = t === 'light' ? '#f6f7fb' : '#0b0d12';
  }
  matchMedia('(prefers-color-scheme: light)').addEventListener('change', () => { if (S.settings.theme === 'system') applyTheme(); });
  function setScene(scene) {
    S.settings.scene = scene;
    S.settings.ambient = true;
    if (document.documentElement.dataset.theme === 'light') { S.settings.theme = 'dark'; applyTheme(); }
    save(); setAmbient(false); sparks();
  }
  function toggleTheme() {
    S.settings.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(); save(); sparks();
  }

  // ---------- command palette ----------
  const PAL = $('#palette'), PIN = $('#paletteInput'), PLIST = $('#paletteList');
  let palItems = [], palSel = 0;
  function openPalette() {
    closeMenu();
    PAL.hidden = false;
    PIN.value = '';
    renderPalette();
    PIN.focus();
  }
  function closePalette() { PAL.hidden = true; }
  function renderPalette() {
    const q = PIN.value.trim().toLowerCase();
    const cmds = [
      { label: 'Create task', ic: 'plus', kbd: 'C', run: () => openCreate() },
      { label: 'Go to My Day', ic: 'sun', kbd: '1', run: () => go('today') },
      { label: 'Go to Board', ic: 'board', kbd: '2', run: () => go('board') },
      { label: 'Go to Week', ic: 'cal', kbd: '3', run: () => go('week') },
      { label: 'Go to All tasks', ic: 'list', kbd: '4', run: () => go('list') },
      { label: 'Go to Reports', ic: 'chart', kbd: '5', run: () => go('reports') },
      { label: 'Plan my day', ic: 'sun', kbd: 'P', run: openPlan },
      { label: 'Daily review', ic: 'sunset', kbd: 'R', run: openReview },
      { label: 'Calendar & nudges', ic: 'bell', run: openNudges },
      { label: 'Sync across devices', ic: 'cloud', run: openSync },
      { label: 'Focus music', ic: 'music', run: openMusic },
      isLocal(MUS.src) ? (MUS.playing ? { label: 'Pause focus sound', ic: 'pause', run: musicPause } : { label: 'Play focus sound', ic: 'play', run: musicPlay }) : null,
      MUS.src?.kind === 'ytm' ? { label: 'Play in YouTube Music', ic: 'external', run: musicPlay } : null,
      { label: 'GitHub progress', ic: 'commit', run: openGitHub },
      { label: 'Configure board columns', ic: 'board', run: () => openConfigure() },
      { label: 'New project', ic: 'folder', run: () => openProject() },
      { label: 'Toggle light / dark theme', ic: 'moon', run: toggleTheme },
      { label: 'Background: Black hole', ic: 'target', run: () => setScene('blackhole') },
      { label: 'Background: Deep space', ic: 'sun', run: () => setScene('space') },
      { label: 'Background: Just stars', ic: 'sun', run: () => setScene('stars') },
      { label: 'Settings', ic: 'gear', run: openSettings },
      { label: 'Export backup', ic: 'download', run: exportData },
    ].filter((c) => c && (!q || c.label.toLowerCase().includes(q)));
    const tasks = (q
      ? S.tasks.filter((t) => t.title.toLowerCase().includes(q) || keyOf(t).toLowerCase().includes(q) || t.desc.toLowerCase().includes(q) || t.labels.some((l) => l.includes(q)))
      : S.tasks.slice().sort((a, b) => b.updatedAt - a.updatedAt)
    ).sort((a, b) => (isOpen(b) - isOpen(a))).slice(0, q ? 30 : 6);

    palItems = [];
    const nodes = [];
    if (tasks.length) {
      nodes.push(h('li', { class: 'sec' }, q ? 'Tasks' : 'Recent'));
      for (const t of tasks) palItems.push({ node: h('li', { class: 'opt', role: 'option' }, statusDot(t.status), h('span', { class: 'key' }, keyOf(t)), h('span', { class: 't' }, t.title), dateChip(t)), run: () => openTask(t.id) });
      nodes.push(...palItems.slice(-tasks.length).map((p) => p.node));
    }
    if (q) {
      const p = parseQuick(PIN.value);
      if (p.title) {
        nodes.push(h('li', { class: 'sec' }, 'Create'));
        const it = { node: h('li', { class: 'opt', role: 'option' }, icon('plus'), h('span', { class: 't' }, `Create “${p.title}”`)), run: () => { const t = create({ title: p.title, priority: p.priority || 'medium', project: p.project ?? (F.project || S.projects[0]?.id || ''), date: p.date ?? null, time: p.time, dur: p.dur, labels: p.labels, status: p.status || 'todo', repeat: p.repeat }); toast(`Created ${keyOf(t)}`, { sub: t.title, action: { label: 'Open', fn: () => openTask(t.id) } }); } };
        palItems.push(it); nodes.push(it.node);
      }
    }
    if (cmds.length) {
      nodes.push(h('li', { class: 'sec' }, 'Commands'));
      for (const c of cmds) { const it = { node: h('li', { class: 'opt', role: 'option' }, icon(c.ic), h('span', { class: 't' }, c.label), c.kbd ? h('kbd', {}, c.kbd) : null), run: c.run }; palItems.push(it); nodes.push(it.node); }
    }
    if (!palItems.length) nodes.push(h('li', { class: 'empty' }, 'No matches'));
    palItems.forEach((it, i) => {
      it.node.addEventListener('pointermove', () => { if (palSel !== i) { palSel = i; markPal(); } });
      it.node.addEventListener('click', () => { closePalette(); it.run(); });
    });
    PLIST.replaceChildren(...nodes);
    palSel = 0;
    markPal();
  }
  function markPal() {
    palItems.forEach((it, i) => it.node.classList.toggle('sel', i === palSel));
    palItems[palSel]?.node.scrollIntoView({ block: 'nearest' });
  }
  PIN.addEventListener('input', renderPalette);
  PIN.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); palSel = (palSel + 1) % Math.max(1, palItems.length); markPal(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); palSel = (palSel - 1 + palItems.length) % Math.max(1, palItems.length); markPal(); }
    else if (e.key === 'Enter') { e.preventDefault(); const it = palItems[palSel]; if (it) { closePalette(); it.run(); } }
  });
  PAL.addEventListener('pointerdown', (e) => { if (e.target === PAL) closePalette(); });

  // ---------- quick add ----------
  const QIN = $('#quickInput'), QPREV = $('#quickPreview');
  function quickPreview() {
    const v = QIN.value;
    if (!v.trim()) { QPREV.replaceChildren(); return; }
    const p = parseQuick(v);
    const date = p.date !== undefined ? p.date : route === 'today' && p.status !== 'backlog' ? today() : null;
    const pr = proj(p.project ?? (F.project || S.projects[0]?.id));
    const chips = [
      date ? h('span', { class: 'chip today' }, icon('cal'), dateLabel(date), p.time ? ` · ${fmtTime(p.time)}` : '') : h('span', { class: 'chip' }, icon('cal'), 'No date'),
      p.dur ? h('span', { class: 'chip' }, icon('clock'), fmtDur(p.dur)) : null,
      h('span', { class: 'chip' }, prioEl(p.priority || 'medium'), PRIO_NAME[p.priority || 'medium']),
      pr ? h('span', { class: 'chip' }, h('span', { class: 'dot', style: { background: pr.color } }), pr.name) : null,
      p.status === 'backlog' ? h('span', { class: 'chip' }, 'Backlog') : null,
      p.repeat ? h('span', { class: 'chip' }, icon('repeat'), REPEAT_NAME[p.repeat]) : null,
      ...p.labels.map((l) => h('span', { class: 'chip' }, `+${l}`)),
    ];
    QPREV.replaceChildren(...chips.filter(Boolean), h('div', { class: 'hint' }, 'Enter to add · ', h('kbd', {}, 'tomorrow'), ' ', h('kbd', {}, '3pm'), ' ', h('kbd', {}, '45m'), ' ', h('kbd', {}, '!high'), ' ', h('kbd', {}, '#project'), ' ', h('kbd', {}, '+label'), ' ', h('kbd', {}, 'daily')));
  }
  QIN.addEventListener('input', quickPreview);
  QIN.addEventListener('focus', quickPreview);
  QIN.addEventListener('blur', () => setTimeout(() => QPREV.replaceChildren(), 150));
  $('#quickAdd').addEventListener('submit', (e) => {
    e.preventDefault();
    const p = parseQuick(QIN.value);
    if (!p.title) return;
    const t = create({
      title: p.title, priority: p.priority || 'medium', project: p.project ?? (F.project || S.projects[0]?.id || ''),
      date: p.date !== undefined ? p.date : route === 'today' && p.status !== 'backlog' ? today() : null,
      time: p.time, dur: p.dur, labels: p.labels, status: p.status || 'todo', repeat: p.repeat,
    });
    QIN.value = '';
    quickPreview();
    toast(`Created ${keyOf(t)}`, { sub: [t.title, t.date && dateLabel(t.date), t.time && fmtTime(t.time)].filter(Boolean).join(' · '), action: { label: 'Open', fn: () => openTask(t.id) } });
  });

  // ---------- filters ----------
  $('#prioFilter').addEventListener('change', (e) => { F.prio = e.target.value; render(); });
  $('#textFilter').addEventListener('input', (e) => { F.text = e.target.value; render(); });

  // ---------- drag & drop (pointer based, works with mouse and touch) ----------
  const D = { src: null, active: false };
  let suppressClick = false;

  document.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    const src = e.target.closest('[data-drag]');
    if (!src || e.target.closest('button, input, select, textarea, a, [data-check]')) return;
    Object.assign(D, { src, id: src.dataset.drag, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, touch: e.pointerType !== 'mouse', active: false });
    if (D.touch) D.timer = setTimeout(() => { if (D.src) beginDrag(); }, 320);
  });
  document.addEventListener('pointermove', (e) => {
    if (!D.src) return;
    D.x = e.clientX; D.y = e.clientY;
    if (!D.active) {
      const dist = Math.hypot(D.x - D.x0, D.y - D.y0);
      if (D.touch) { if (dist > 8) endDrag(); } else if (dist > 5) beginDrag();
      return;
    }
    D.ghost.style.left = `${D.x - D.ox}px`;
    D.ghost.style.top = `${D.y - D.oy}px`;
  });
  document.addEventListener('pointerup', () => { if (D.active) drop(); endDrag(); });
  document.addEventListener('pointercancel', () => endDrag());
  document.addEventListener('touchmove', (e) => { if (D.active) e.preventDefault(); }, { passive: false });
  document.addEventListener('contextmenu', (e) => {
    if (D.touch && D.src) { e.preventDefault(); return; }
    const src = e.target.closest('[data-drag]');
    if (src && !e.target.closest('input, textarea')) { e.preventDefault(); const t = byId(src.dataset.drag); if (t) taskMenu(t, { x: e.clientX, y: e.clientY }); }
  });
  document.addEventListener('click', (e) => { if (suppressClick) { e.stopPropagation(); e.preventDefault(); suppressClick = false; } }, true);

  function beginDrag() {
    const r = D.src.getBoundingClientRect();
    D.active = true;
    D.ox = D.x - r.left; D.oy = D.y - r.top;
    D.ghost = D.src.cloneNode(true);
    D.ghost.classList.add('drag-ghost');
    Object.assign(D.ghost.style, { width: `${r.width}px`, height: `${r.height}px`, left: `${r.left}px`, top: `${r.top}px`, right: 'auto', margin: 0 });
    document.body.append(D.ghost);
    D.src.classList.add('dragging-src');
    document.body.classList.add('dragging');
    navigator.vibrate?.(8);
    closeMenu();
    D.raf = requestAnimationFrame(dragLoop);
  }
  function endDrag() {
    clearTimeout(D.timer);
    cancelAnimationFrame(D.raf);
    if (D.active) {
      D.ghost?.remove();
      D.src?.classList.remove('dragging-src');
      document.body.classList.remove('dragging');
      clearDropMarks();
      suppressClick = true;
      setTimeout(() => { suppressClick = false; }, 0);
    }
    Object.assign(D, { src: null, active: false, ghost: null, zone: null });
    if (pendingRender) { pendingRender = false; render(); }
  }
  function clearDropMarks() {
    $$('.over').forEach((el) => el.classList.remove('over'));
    $$('.drop-line, .tl-ghost').forEach((el) => el.remove());
  }
  function dragLoop() {
    if (!D.active) return;
    // auto-scroll any scrollable area under the pointer when near its edge
    let el = document.elementFromPoint(D.x, D.y);
    for (let n = el; n && n !== document.body; n = n.parentElement) {
      const cs = getComputedStyle(n);
      const r = n.getBoundingClientRect(), E = 48, sp = 12;
      if (/(auto|scroll)/.test(cs.overflowY) && n.scrollHeight > n.clientHeight) {
        if (D.y < r.top + E) n.scrollTop -= sp; else if (D.y > r.bottom - E) n.scrollTop += sp;
      }
      if (/(auto|scroll)/.test(cs.overflowX) && n.scrollWidth > n.clientWidth) {
        if (D.x < r.left + E) n.scrollLeft -= sp; else if (D.x > r.right - E) n.scrollLeft += sp;
      }
    }
    el = document.elementFromPoint(D.x, D.y);
    let zone = el?.closest('[data-drop]') || null;
    // Columns are only as tall as their cards: dropping in the empty space under one still lands in it.
    if (!zone && el?.closest('.board')) zone = $$('.board .col').find((c) => { const r = c.getBoundingClientRect(); return D.x >= r.left && D.x <= r.right; }) || null;
    clearDropMarks();
    D.zone = zone; D.before = null; D.time = null;
    if (zone) {
      const kind = zone.dataset.drop;
      if (kind === 'time') {
        const r = zone.getBoundingClientRect();
        const t = byId(D.id);
        const m = clamp(Math.round(((D.y - D.oy + 6 - r.top) / PXM + S.settings.dayStart * 60) / 15) * 15, S.settings.dayStart * 60, S.settings.dayEnd * 60 - 15);
        D.time = fromMin(m);
        const dur = t?.dur || S.settings.dur;
        zone.append(h('div', { class: 'tl-ghost', style: { top: `${(m - S.settings.dayStart * 60) * PXM}px`, height: `${Math.max(dur * PXM - 3, 22)}px` } }, `${fmtTime(D.time, true)} – ${fmtTime(fromMin(m + dur), true)}`));
      } else {
        zone.classList.add('over');
        if (kind.startsWith('status:')) {
          const body = $('.col-body', zone);
          const cards = $$('[data-drag]', body).filter((c) => !c.classList.contains('dragging-src'));
          const before = cards.find((c) => { const r = c.getBoundingClientRect(); return D.y < r.top + r.height / 2; });
          D.before = before?.dataset.drag || null;
          const line = h('div', { class: 'drop-line' });
          if (before) body.insertBefore(line, before); else body.append(line);
        }
      }
    }
    D.raf = requestAnimationFrame(dragLoop);
  }
  function drop() {
    const t = byId(D.id), zone = D.zone;
    if (!t || !zone) return;
    const kind = zone.dataset.drop;
    if (kind === 'time' && D.time) {
      update(t.id, { date: zone.dataset.day, time: D.time, dur: t.dur || S.settings.dur });
      toast(`Time-blocked ${fmtTime(D.time)}`, { sub: t.title, ic: 'clock' });
    } else if (kind.startsWith('date:')) {
      const k = kind.slice(5) || null;
      update(t.id, k ? { date: k } : { date: null, time: null });
    } else if (kind.startsWith('status:')) {
      const status = kind.slice(7);
      const col = S.tasks.filter((x) => x.status === status && x.id !== t.id).sort((a, b) => a.order - b.order);
      const i = D.before ? col.findIndex((x) => x.id === D.before) : col.length;
      const prev = col[i - 1]?.order, next = col[i]?.order;
      const order = prev == null && next == null ? 1 : prev == null ? next - 1 : next == null ? prev + 1 : (prev + next) / 2;
      if (catOf(status) === 'done' && !isDone(t)) { burst(D.x, D.y); t.order = order; setDone(t.id, true, status); }
      else update(t.id, { status, order });
    }
  }

  // ---------- focus timer ----------
  const FOCUS = $('#focus');
  function startFocus(id) {
    const t = byId(id);
    if (!t) return;
    if (S.timer && S.timer.id !== id) stopFocus(false);
    S.timer = { id, total: S.settings.focusMin * 60, left: S.settings.focusMin * 60, endAt: null, ready: true };
    save(); renderFocus(); render();
  }
  function runFocus() {
    const f = S.timer;
    if (!f) return;
    if (f.ready) {
      f.ready = false;
      const t = byId(f.id);
      if (t && !isDoing(t) && !isDone(t)) update(t.id, { status: 'doing' });
    }
    f.endAt = Date.now() + f.left * 1000;
    save(); renderFocus(); unlockAudio();
    musicForFocus(true);
  }
  function pauseFocus() {
    const f = S.timer;
    if (!f || !f.endAt) return;
    f.left = Math.max(0, Math.round((f.endAt - Date.now()) / 1000));
    f.endAt = null;
    save(); renderFocus(); setTitle();
    musicForFocus(false);
  }
  function logFocus(f, secs) {
    const min = Math.round(secs / 60);
    if (min < 1) return 0;
    const t = byId(f.id);
    if (t) { t.spent = (t.spent || 0) + min; t.log.push({ at: Date.now(), text: `Focused for ${fmtDur(min)}` }); }
    S.focus.push({ id: f.id, at: Date.now(), min });
    return min;
  }
  function stopFocus(silent) {
    const f = S.timer;
    if (!f) return;
    const left = f.endAt ? Math.max(0, (f.endAt - Date.now()) / 1000) : f.left;
    const min = f.ready ? 0 : logFocus(f, f.total - left);
    S.timer = null;
    musicForFocus(false);
    save(); renderFocus(); setTitle(); render();
    if (!silent && min) toast(`Logged ${fmtDur(min)} of focus`, { ic: 'target' });
  }
  function finishFocus() {
    const f = S.timer;
    S.timer = null;
    musicForFocus(false);
    const min = logFocus(f, f.total);
    save(); renderFocus(); setTitle(); render();
    const t = byId(f.id);
    chime(true);
    notify('Focus session complete', t ? `${fmtDur(min)} on “${t.title}”. Take a short break.` : 'Take a short break.', f.id);
    toast('Focus session complete', {
      sub: t ? `${fmtDur(min)} on ${t.title}` : '', ic: 'target', kind: 'remind', ms: 15000,
      action: t && isOpen(t) ? { label: 'Mark done', fn: () => setDone(t.id, true) } : null,
    });
  }
  function focusButtons(f, t, big) {
    const cls = big ? 'btn' : 'btn sm';
    return [
      f.ready ? h('button', { class: `${cls} primary`, onclick: runFocus }, icon('play'), 'Start')
        : f.endAt ? h('button', { class: cls, onclick: pauseFocus }, icon('pause'), 'Pause')
          : h('button', { class: `${cls} primary`, onclick: runFocus }, icon('play'), 'Resume'),
      !f.ready ? h('button', { class: cls, title: 'Add 5 minutes', onclick: () => { f.total += 300; if (f.endAt) f.endAt += 300000; else f.left += 300; save(); tickFocus(); } }, '+5m') : null,
      t && isOpen(t) ? h('button', { class: cls, title: 'Mark the task done', onclick: (e) => { const r = e.currentTarget.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2); stopFocus(true); setDone(t.id, true); } }, icon('check'), 'Done') : null,
    ].filter(Boolean);
  }
  const pickRow = (f) => h('div', { class: 'focus-pick' }, [15, 25, 45, 60, 90].map((m) => h('button', { class: f.total === m * 60 ? 'on' : '', onclick: () => { f.total = f.left = m * 60; S.settings.focusMin = m; save(); renderFocus(); } }, `${m}m`)));
  function renderFocus() {
    const f = S.timer;
    FOCUS.hidden = !f || !DEEP.hidden;
    document.body.classList.toggle('focus-on', !FOCUS.hidden);
    renderDock();
    renderDeep();
    if (!f) return;
    const t = byId(f.id);
    FOCUS.classList.toggle('paused', !f.endAt);
    FOCUS.replaceChildren(...[
      h('div', { class: 'focus-top' }, h('span', { class: 'pulse' }), f.ready ? 'Ready to focus' : f.endAt ? 'Focusing' : 'Paused',
        h('span', { class: 'right' },
          h('button', { class: `icon-btn sm${MUS.playing ? ' on-air' : ''}`, title: 'Focus music', 'aria-label': 'Focus music', onclick: openMusic }, icon('music')),
          h('button', { class: 'icon-btn sm', title: 'Deep work: full screen', 'aria-label': 'Open deep work mode', onclick: openDeep }, icon('expand')),
          h('button', { class: 'icon-btn sm', title: 'Stop and log time', 'aria-label': 'Stop focus', onclick: () => stopFocus(false) }, icon('x')))),
      h('div', { class: 'focus-task', title: t?.title || '' }, t ? t.title : 'Task'),
      h('div', { class: 'focus-time', id: 'focusTime' }, '00:00'),
      f.ready ? pickRow(f) : null,
      h('div', { class: 'progress' }, h('i', { id: 'focusBar', style: { width: '0%' } })),
      h('div', { class: 'focus-btns' }, focusButtons(f, t), h('button', { class: 'btn ghost sm', title: 'Open task', onclick: () => openTask(f.id) }, 'Open'))].filter(Boolean));
    tickFocus();
  }
  function tickFocus() {
    const f = S.timer;
    if (!f) return;
    const left = f.endAt ? Math.max(0, Math.round((f.endAt - Date.now()) / 1000)) : f.left;
    const txt = `${pad(Math.floor(left / 60))}:${pad(left % 60)}`;
    const pct = `${((f.total - left) / f.total) * 100}%`;
    for (const id of ['focusTime', 'deepTime']) { const el = document.getElementById(id); if (el) el.textContent = txt; }
    for (const id of ['focusBar', 'deepBar']) { const el = document.getElementById(id); if (el) el.style.width = pct; }
    if (f.endAt) {
      document.title = `${txt} · ${byId(f.id)?.title || 'Focus'}`;
      if (left <= 0) finishFocus();
    }
  }

  // ---------- Deep work: the whole screen becomes the task and the clock ----------
  const DEEP = $('#deep');
  let deepQuote = null;
  function openDeep() {
    if (!S.timer) return;
    deepQuote = randomQuote();
    DEEP.hidden = false;
    document.body.classList.add('deep-on');
    renderFocus();
    try { document.documentElement.requestFullscreen?.().catch(() => {}); } catch { /* not allowed */ }
  }
  function closeDeep() {
    if (DEEP.hidden) return;
    DEEP.hidden = true;
    document.body.classList.remove('deep-on');
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    renderFocus();
  }
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && !DEEP.hidden) closeDeep(); });
  function renderDeep() {
    if (DEEP.hidden) return;
    const f = S.timer;
    if (!f) { closeDeep(); return; }
    const t = byId(f.id);
    const doneSubs = t ? t.subs.filter((x) => x.done).length : 0;
    DEEP.replaceChildren(
      h('div', { class: 'deep-glow', 'aria-hidden': 'true' }),
      h('div', { class: 'deep-top' },
        h('span', { class: `deep-state${f.endAt ? ' live' : ''}` }, h('span', { class: 'pulse' }), f.ready ? 'Ready' : f.endAt ? 'Deep work' : 'Paused'),
        h('div', { class: 'deep-tools' },
          h('button', { class: 'btn ghost sm', onclick: openMusic }, icon('music'), MUS.src ? MUS.src.title : 'Add music'),
          h('button', { class: 'icon-btn', onclick: closeDeep, 'aria-label': 'Exit deep work', title: 'Exit (Esc)' }, icon('x')))),
      h('div', { class: 'deep-mid' },
        t ? h('div', { class: 'deep-key' }, h('span', { class: 'type-ic', style: { '--c': colorOf(t) } }, icon('check')), keyOf(t), proj(t.project) ? ` · ${proj(t.project).name}` : '') : null,
        h('h2', { class: 'deep-title' }, t?.title || 'Focus'),
        h('div', { class: 'deep-time', id: 'deepTime' }, '00:00'),
        h('div', { class: 'deep-bar' }, h('i', { id: 'deepBar' })),
        f.ready ? pickRow(f) : null,
        h('div', { class: 'deep-btns' }, focusButtons(f, t, true)),
        t && t.subs.length ? h('div', { class: 'deep-subs' },
          h('div', { class: 'deep-subs-h' }, `Subtasks · ${doneSubs}/${t.subs.length}`),
          h('ul', {}, t.subs.map((s) => h('li', { class: s.done ? 'done' : '' },
            h('button', { class: `check${s.done ? ' on' : ''}`, 'aria-label': s.done ? 'Mark subtask not done' : 'Mark subtask done',
              onclick: (e) => { if (!s.done) { const r = e.currentTarget.getBoundingClientRect(); burst(r.left + 9, r.top + 9, ''); } update(t.id, { subs: t.subs.map((x) => (x.id === s.id ? { ...x, done: !x.done } : x)) }, { log: false }); renderDeep(); } }, icon('check')),
            h('span', {}, s.t))))) : null),
      deepQuote ? quoteFig(deepQuote, 'deep-quote') : h('span'));
    tickFocus();
  }

  // ---------- reminders, sound & notifications ----------
  let audio = null;
  function unlockAudio() {
    try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === 'suspended') audio.resume(); } catch { /* no audio */ }
  }
  addEventListener('pointerdown', unlockAudio, { once: true });
  function chime(big) {
    if (!S.settings.sound || !audio) return;
    const now = audio.currentTime;
    (big ? [660, 880, 1320] : [880, 1175]).forEach((f, i) => {
      const o = audio.createOscillator(), g = audio.createGain();
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0, now + i * 0.14);
      g.gain.linearRampToValueAtTime(0.16, now + i * 0.14 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.14 + 0.9);
      o.connect(g).connect(audio.destination);
      o.start(now + i * 0.14); o.stop(now + i * 0.14 + 1);
    });
  }
  async function notify(title, body, id) {
    if (!S.settings.notify || !('Notification' in window) || Notification.permission !== 'granted') return;
    const opts = { body, tag: id || 'summit', icon: 'images/icons/icon-192.png', badge: 'images/icons/icon-192.png', data: { id } };
    try {
      const reg = await navigator.serviceWorker?.getRegistration();
      if (reg) { await reg.showNotification(title, opts); return; }
    } catch { /* fall through */ }
    try { const n = new Notification(title, opts); n.onclick = () => { focus(); if (id) openTask(id); n.close(); }; } catch { /* unsupported */ }
  }
  navigator.serviceWorker?.addEventListener('message', (e) => { if (e.data?.open) openTask(e.data.open); });

  // Runs every 20 seconds: task reminders, "did you finish it?" check-ins, and the morning / evening rituals.
  function checkReminders() {
    const t = today(), nm = nowMin();
    for (const x of S.tasks) {
      if (!isOpen(x) || x.date !== t || !x.time || x.remind == null || x.remind < 0) continue;
      const start = toMin(x.time), key = `${x.date} ${x.time} ${x.remind}`;
      if (x.remindedKey === key) continue;
      if (nm >= start - x.remind && nm < start + Math.max(x.dur || 30, 15)) {
        x.remindedKey = key;
        save();
        const mins = start - nm;
        const when = mins > 0 ? `Starts in ${fmtDur(mins)} at ${fmtTime(x.time)}` : `Started at ${fmtTime(x.time)}`;
        toast(x.title, { sub: when, kind: 'remind', ic: 'bell', ms: 20000, action: { label: 'Focus', fn: () => startFocus(x.id) } });
        notify(x.title, `${when} · ${keyOf(x)}`, x.id);
        chime(false);
      }
    }
    if (S.settings.missed) {
      // one check-in per tick, only for blocks that ended within the last hour
      const x = S.tasks.find((y) => {
        if (!isOpen(y) || y.date !== t || !y.time || S.timer?.id === y.id) return false;
        const end = toMin(y.time) + (y.dur || 30);
        return nm >= end && nm < end + 60 && y.missedKey !== `${y.date} ${y.time} ${y.dur}`;
      });
      if (x) {
        x.missedKey = `${x.date} ${x.time} ${x.dur}`;
        save();
        const endT = fromMin(toMin(x.time) + (x.dur || 30));
        toast(`Did you finish “${x.title}”?`, {
          sub: `Its time block ended at ${fmtTime(endT)}.`, kind: 'remind', ic: 'clock', ms: 45000,
          actions: [{ label: 'Done', fn: () => setDone(x.id, true) }, { label: 'Tomorrow', fn: () => update(x.id, { date: addDays(today(), 1) }) }],
        });
        notify(`Did you finish “${x.title}”?`, `Its time block ended at ${fmtTime(endT)}. Tick it off or move it.`, x.id);
        chime(false);
      }
    }
    if (S.settings.rituals && !DEMO) {
      const R = S.rituals, planAt = toMin(S.settings.planTime), reviewAt = toMin(S.settings.reviewTime);
      if (nm >= planAt && nm < reviewAt && R.plan !== t && R.planNudged !== t && S.lastBrief === t) {
        R.planNudged = t; save();
        const n = dayStats().left;
        toast('Time to plan your day', { sub: quoteLine(quoteOfDay()), kind: 'remind', ic: 'sun', ms: 40000, action: { label: 'Plan now', fn: openPlan } });
        notify('Time to plan your day', n ? `${n} task${n === 1 ? '' : 's'} waiting. Pick what you will finish today.` : 'Pick what you will finish today.', null);
        chime(false);
      }
      if (nm >= reviewAt && R.review !== t && R.reviewNudged !== t) {
        R.reviewNudged = t; save();
        const st = dayStats(), streak = streakCount();
        const msg = !st.doneToday.length && streak
          ? `Your ${streak}-day streak ends tonight unless you finish one task.`
          : st.left ? `${st.left} task${st.left === 1 ? '' : 's'} still open. Two minutes to close the day.` : 'Everything is done. Take a minute to look back.';
        toast('Time for your daily review', { sub: msg, kind: 'remind', ic: 'sunset', ms: 40000, action: { label: 'Review', fn: openReview } });
        notify('Time for your daily review', msg, null);
        chime(false);
      }
    }
  }
  // First visit of the day: open the planner (or show a short brief if the day is already planned).
  function morningBrief() {
    const t = today();
    if (S.lastBrief === t || DEMO) return;
    S.lastBrief = t; save();
    const nm = nowMin();
    if (S.settings.rituals && S.rituals.plan !== t && nm >= 4 * 60 && nm < toMin(S.settings.reviewTime) && MODAL.hidden) {
      S.rituals.planNudged = t; save();
      openPlan();
      return;
    }
    const { left, overdue } = dayStats();
    if (!left) return;
    toast(`${greeting()}. ${left} task${left === 1 ? '' : 's'} on your plate today.`, {
      sub: overdue.length ? `${overdue.length} carried over from earlier days.` : 'Pick the hardest one and start there.', ic: 'sun', ms: 8000,
      action: route !== 'today' ? { label: 'My Day', fn: () => go('today') } : null,
    });
  }

  // ---------- toasts ----------
  function toast(text, { sub, action, actions, kind = '', ms = 4500, ic = 'check' } = {}) {
    actions = [action, ...(actions || [])].filter(Boolean);
    const box = $('#toasts');
    const el = h('div', { class: `toast ${kind}`, role: 'status' });
    const close = () => { if (el.classList.contains('out')) return; el.classList.add('out'); setTimeout(() => el.remove(), 200); };
    el.append(...[icon(ic), h('div', { class: 't' }, text, sub ? h('small', {}, sub) : null),
      ...actions.map((a) => h('button', { onclick: () => { close(); a.fn(); } }, a.label)),
      h('button', { 'aria-label': 'Dismiss', onclick: close }, icon('x'))].filter(Boolean));
    box.append(el);
    while (box.children.length > 3) box.firstChild.remove();
    let timer = setTimeout(close, ms);
    el.addEventListener('pointerenter', () => clearTimeout(timer));
    el.addEventListener('pointerleave', () => { timer = setTimeout(close, 2500); });
  }

  // ---------- clicks ----------
  const ACT = {
    new: (el) => openCreate({ status: el.dataset.status, date: el.dataset.date }),
    slot: (el) => openCreate({ date: el.closest('[data-day]')?.dataset.day || today(), time: el.dataset.time }),
    'new-project': () => openProject(),
    'edit-project': (el) => openProject(el.dataset.id),
    'proj-filter': (el) => {
      F.project = F.project === el.dataset.id ? '' : el.dataset.id;
      if (el.closest('.projects') && !['board', 'week', 'list'].includes(route)) go('board'); else render();
    },
    search: openPalette,
    settings: openSettings,
    theme: toggleTheme,
    'to-today': (el) => update(el.dataset.id, { date: today() }),
    'overdue-today': () => {
      const list = S.tasks.filter(isOverdue);
      const before = list.map((t) => [t.id, t.date]);
      list.forEach((t) => { t.date = today(); t.updatedAt = Date.now(); t.log.push({ at: Date.now(), text: 'Rescheduled to Today' }); });
      save(); render();
      toast(`Moved ${list.length} task${list.length === 1 ? '' : 's'} to today`, { ic: 'arrow', action: { label: 'Undo', fn: () => { before.forEach(([id, d]) => { const t = byId(id); if (t) t.date = d; }); save(); render(); } } });
    },
    week: (el) => { const d = +el.dataset.d; weekOffset = d === 0 ? 0 : weekOffset + d; render(); },
    'list-tab': (el) => { listTab = el.dataset.k; render(); },
    sort: (el) => { const k = el.dataset.k; listSort = { k, dir: listSort.k === k ? -listSort.dir : 1 }; render(); },
    'toggle-done': () => { showAllDone = !showAllDone; render(); },
    focus: (el) => startFocus(el.dataset.id),
    'task-menu': (el) => { const t = byId(el.dataset.id); if (t) taskMenu(t, el); },
    'close-drawer': closeDrawer,
    compose: (el) => openComposer(el.dataset.status),
    sync: openSync,
    music: openMusic,
    github: openGitHub,
    'gh-refresh': () => refreshGitHub(true).then(() => {}),
    'go-reports': () => go('reports'),
    'dock-toggle': () => { S.settings.dockMin = !S.settings.dockMin; save(); renderDock(); },
    pace: () => go('today'),
    'col-menu': (el) => colMenu(el.dataset.id, el),
    'col-rename': (el) => { renamingCol = el.dataset.id; render(); },
    configure: (el) => openConfigure({ add: !!el.dataset.add }),
    flag: (el) => { const t = byId(el.dataset.id); if (t) update(t.id, { flag: !t.flag }); },
    plan: openPlan,
    review: openReview,
    nudges: openNudges,
    'quote-next': () => { quoteShift++; render(); },
    'cal-menu': (el) => {
      const t = byId(el.dataset.id);
      if (!t) return;
      menu(el, [
        { label: 'Google Calendar', icon: 'external', run: () => window.open(googleLink(t), '_blank', 'noopener') },
        { label: 'Apple Calendar / Outlook (.ics)', icon: 'download', run: () => downloadTaskIcs(t) },
        'hr',
        { label: 'Calendar & nudges…', icon: 'bell', run: openNudges },
      ]);
    },
  };

  document.addEventListener('click', (e) => {
    const chk = e.target.closest('[data-check]');
    if (chk) {
      const t = byId(chk.dataset.check);
      if (!t) return;
      const done = !isDone(t);
      if (done) { const r = chk.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2); }
      if (chk.classList.contains('check')) {
        chk.classList.toggle('on', done);
        chk.classList.add('pop');
        chk.closest('.row')?.classList.toggle('done', done);
        setTimeout(() => setDone(t.id, done), 260);
      } else setDone(t.id, done);
      return;
    }
    const act = e.target.closest('[data-act]');
    if (act && ACT[act.dataset.act]) { e.preventDefault(); ACT[act.dataset.act](act, e); return; }
    const open = e.target.closest('[data-open]');
    if (open && !e.target.closest('a')) openTask(open.dataset.open);
  });
  $('#scrim').addEventListener('click', closeDrawer);

  // ---------- keyboard ----------
  document.addEventListener('keydown', (e) => {
    const typing = e.target.closest?.('input, textarea, select, [contenteditable]');
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); PAL.hidden ? openPalette() : closePalette(); return; }
    if (e.key === 'Escape') {
      if (!DEEP.hidden && MODAL.hidden && PAL.hidden) { closeDeep(); return; }
      if (MENU) closeMenu();
      else if (!PAL.hidden) closePalette();
      else if (!MODAL.hidden) closeModal();
      else if (drawerId) { if (typing) e.target.blur(); closeDrawer(); }
      else if (typing) e.target.blur();
      return;
    }
    if (typing || e.metaKey || e.ctrlKey || e.altKey || !PAL.hidden || !MODAL.hidden) return;
    const k = e.key.toLowerCase();
    if (k === 'c') { e.preventDefault(); openCreate(route === 'today' ? { date: today() } : {}); }
    else if (k === '/') { e.preventDefault(); openPalette(); }
    else if (k === 'n') { e.preventDefault(); QIN.focus(); }
    else if (k === 'p') { e.preventDefault(); openPlan(); }
    else if (k === 'r') { e.preventDefault(); openReview(); }
    else if (k === 'f') { e.preventDefault(); const id = drawerId || dockPick().t?.id; if (id) startFocus(id); }
    else if (k === 'd' && drawerId) { e.preventDefault(); const t = byId(drawerId); if (t) setDone(t.id, !isDone(t)); }
    else if (k >= '1' && k <= '5') go(Object.keys(VIEWS)[+k - 1]);
  });

  // ---------- sync & clocks ----------
  addEventListener('storage', (e) => {
    if (e.key !== KEY || DEMO || !e.newValue) return;
    try { S = normalize(JSON.parse(e.newValue)); syncStatuses(); metaHash = metaOf(S); applyTheme(); setAmbient(false); renderFocus(); render(); } catch { /* ignore */ }
  });

  let lastDay = today();
  setInterval(tickFocus, 1000);
  setInterval(() => {
    checkReminders();
    if (today() !== lastDay) { lastDay = today(); render(); morningBrief(); return; }
    // keep the "now" line on the timeline moving without a full re-render
    renderHud();
    renderSyncStatus();
    const line = $('.tl-now');
    const nm = nowMin();
    if (line) line.style.top = `${(nm - S.settings.dayStart * 60) * PXM}px`;
  }, 20000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { checkReminders(); if (!D.active && !drawerId) render(); tickFocus(); } });

  // ---------- demo data ----------
  function demoState() {
    const s = fresh();
    s.settings.theme = new URLSearchParams(location.search).get('theme') || 'dark';
    s.github = { logins: ['you'] };
    const t = today();
    const at = (days, hours = 12) => parse(addDays(t, days)).getTime() + hours * 36e5;
    const mk = (title, p = {}) => {
      const x = {
        id: uid(), num: ++s.seq, title, desc: '', status: 'todo', priority: 'medium', project: 'p-work', labels: [],
        date: null, time: null, dur: null, remind: 10, subs: [], spent: 0, order: s.seq,
        createdAt: at(-1 - (s.seq % 9), 9), updatedAt: Date.now() - s.seq * 3e5, doneAt: null, log: [{ at: at(-3, 9), text: 'Created' }], remindedKey: null, ...p,
      };
      s.tasks.push(x);
      return x;
    };
    const nm = nowMin();
    const slot = (off) => fromMin(clamp(Math.round((nm + off) / 30) * 30, 8 * 60, 21 * 60));
    mk('Review Q1 roadmap draft', { date: t, time: slot(-90), dur: 60, status: 'done', doneAt: Date.now() - 36e5, priority: 'high', spent: 50 });
    mk('Ship onboarding email sequence', { date: t, time: slot(30), dur: 90, status: 'doing', priority: 'urgent', labels: ['launch'], desc: 'Three emails: welcome, day 2 tips, day 7 check-in.', subs: [{ id: uid(), t: 'Write welcome email', done: true }, { id: uid(), t: 'Day 2 tips', done: true }, { id: uid(), t: 'Day 7 check-in', done: false }, { id: uid(), t: 'Set up in Mailchimp', done: false }], spent: 35 });
    mk('1:1 with Priya', { date: t, time: slot(150), dur: 30, priority: 'medium' });
    mk('Gym: upper body', { date: t, time: slot(240), dur: 60, project: 'p-personal', priority: 'low' });
    mk('Read chapter 4 of Designing Data-Intensive Applications', { date: t, project: 'p-learn', priority: 'medium', dur: 45 });
    mk('Reply to the landlord about the lease', { date: addDays(t, -1), project: 'p-personal', priority: 'high' });
    mk('Fix flaky checkout test', { date: addDays(t, -2), priority: 'urgent', labels: ['bug'] });
    mk('Prepare slides for Friday demo', { date: addDays(t, 2), time: '10:00', dur: 120, priority: 'high', labels: ['launch'] });
    mk('Book dentist appointment', { date: addDays(t, 1), project: 'p-personal', priority: 'low' });
    mk('Write blog post on caching', { project: 'p-learn', priority: 'medium' });
    mk('Clean up analytics dashboard', { status: 'backlog', priority: 'low' });
    mk('Research new note-taking setup', { status: 'backlog', project: 'p-personal', priority: 'low' });
    mk('Draft hiring plan for H2', { status: 'backlog', priority: 'medium' });
    mk('Code review: payments refactor', { status: 'doing', priority: 'high', date: addDays(t, 1) });
    const done = ['Update team wiki', 'Pay credit card bill', 'Weekly planning', 'Finish Rust exercises', 'Send invoice', 'Renew passport form', 'Sprint retro notes', 'Call mom', 'Fix login redirect bug', 'Grocery run', 'Write test plan', 'Refactor auth middleware', 'Read 30 pages', 'Deploy v2.3'];
    done.forEach((title, i) => {
      const d = -1 - (i % 12);
      mk(title, { status: 'done', date: addDays(t, d), doneAt: at(d, 14), createdAt: at(d - 2, 9), project: ['p-work', 'p-personal', 'p-learn'][i % 3], priority: PRIOS[i % 4].id });
    });
    const habit = (title, time, dur, project, days, skip = []) => {
      const sid = uid();
      for (let d = -days; d <= 0; d++) {
        if (skip.includes(d)) continue;
        const done = d < 0;
        mk(title, { date: addDays(t, d), time, dur, project, repeat: 'daily', series: sid, status: done ? 'done' : 'todo', doneAt: done ? at(d, toMin(time) / 60 + 0.5) : null, createdAt: at(d - 1, 20) });
      }
    };
    habit('Morning workout', '07:00', 30, 'p-personal', 9);
    habit('Read 20 pages', '21:30', 20, 'p-learn', 5);
    habit('Inbox zero', '17:30', 15, 'p-work', 12, [-8, -9, -10]);
    for (let i = 0; i < 9; i++) s.focus.push({ id: s.tasks[1].id, at: at(-(i % 6), 11), min: [25, 45, 25, 60, 25, 15, 45, 25, 30][i] });
    return s;
  }

  // ---------- start ----------
  metaHash = metaOf(S);
  applyTheme();
  setAmbient(false);
  sparks();
  renderSyncStatus();
  if (SY.cfg) syncNow();
  go(location.hash.slice(1) || 'today');
  stagger();
  renderFocus();
  checkReminders();
  setTimeout(morningBrief, 800);

  if (DEMO) {
    document.body.append(h('div', { class: 'demo-banner' }, 'Sample data. Nothing you do here is saved. ',
      h('a', { href: `${location.pathname}#today` }, 'Open your own Summit →')));
  } else {
    // Ask the browser not to clear Summit's storage when space runs low.
    navigator.storage?.persist?.().catch(() => {});
    // A gentle weekly reminder to keep a backup file, since the data lives only in this browser.
    setTimeout(() => {
      const week = 7 * 864e5;
      if (S.tasks.length < 5 || Date.now() - (S.lastExport || 0) < week || Date.now() - (S.backupNudged || 0) < week) return;
      S.backupNudged = Date.now(); save();
      toast('Back up your tasks', { sub: 'They live only in this browser. Takes a second.', ic: 'download', ms: 15000, action: { label: 'Export', fn: exportData } });
    }, 6000);
  }
})();
