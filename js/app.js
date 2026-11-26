// Summit: a to-do list where today's tasks are the climb.
// Each finished task moves you up the mountain; finishing all of them is the summit.
(() => {
  'use strict';

  const { BASE, TOP, DEATH, CAMPS, frac } = window.SUMMIT;
  const QUOTES = window.SUMMIT_QUOTES;
  const WALLPAPERS = [
    { id: 'summit-phone', img: 'images/wallpapers/summit-phone.svg', text: 'Either you reach the summit or you die trying to reach it. Phone wallpaper.', label: 'Phone · 1080×1920', kind: 'phone' },
    { id: 'summit-desktop', img: 'images/wallpapers/summit-desktop.svg', text: 'Either you reach the summit or you die trying to reach it. Desktop wallpaper.', label: 'Desktop · 2560×1440', kind: 'desk' },
  ];
  const KEY = 'summit:v1';
  const DEMO = location.hash.startsWith('#demo'); // #demo loads sample tasks in memory only (nothing is saved)
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch = matchMedia('(hover: none)').matches;

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const pad = (n) => String(n).padStart(2, '0');
  const fmt = (n) => Math.round(n).toLocaleString('en-US');
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const clip = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s);

  const I = {
    check: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.2 4.2L19 7"/></svg>',
    timer: '<svg viewBox="0 0 24 24"><circle cx="12" cy="13.5" r="7.5"/><path d="M12 10v3.5l2.5 2M9.5 2.5h5M12 2.5V6"/></svg>',
    star: '<svg viewBox="0 0 24 24"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>',
    later: '<svg viewBox="0 0 24 24"><path d="M5 12h12M13 7l5 5-5 5"/><path d="M20 5v14"/></svg>',
    today: '<svg viewBox="0 0 24 24"><path d="M12 19V7M7 11l5-5 5 5"/><path d="M5 21h14"/></svg>',
    x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    peak: '<svg viewBox="0 0 20 16" aria-hidden="true"><path d="M1 15 L8 2.5 L11.3 8 L13.4 5 L19 15 Z"/></svg>',
  };

  // Tiny DOM helper. Text children are always inserted as text, never as HTML.
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'html') el.innerHTML = v; // only ever used with the static icon strings above
      else if (k === 'dataset') Object.assign(el.dataset, v);
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const kid of kids.flat()) {
      if (kid == null || kid === false) continue;
      el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
    }
    return el;
  }

  // ---------- dates ----------
  const dkey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const today = () => dkey(new Date());
  const addDays = (k, n) => { const d = parse(k); d.setDate(d.getDate() + n); return dkey(d); };
  function dayLabel(k) {
    const t = today();
    if (k === t) return 'Today';
    if (k === addDays(t, 1)) return 'Tomorrow';
    if (k === addDays(t, -1)) return 'Yesterday';
    return parse(k).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  }

  // ---------- state ----------
  const fresh = () => ({ v: 1, tasks: [], summits: {}, best: 0, sky: 'auto', focusMin: 25 });
  function load() {
    if (DEMO) return demoState();
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s && Array.isArray(s.tasks)) return { ...fresh(), ...s };
    } catch { /* storage blocked or corrupt: start fresh */ }
    return fresh();
  }
  function save() {
    if (DEMO) return;
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* private mode etc. */ }
  }
  function demoState() {
    const t = today();
    const mk = (title, extra = {}) => ({ id: uid(), title, day: t, done: false, doneOn: null, doneAt: null, crux: false, order: Math.random(), createdAt: Date.now(), ...extra });
    const s = fresh();
    s.tasks = [
      mk('Finish the system design doc', { crux: true }),
      mk('Gym: legs + 20 min incline walk', { done: true, doneOn: t, doneAt: Date.now() - 3e6 }),
      mk('Reply to recruiter emails', { done: true, doneOn: t, doneAt: Date.now() - 2e6 }),
      mk('Read 20 pages', { done: true, doneOn: t, doneAt: Date.now() - 1e6 }),
      mk('LeetCode: 2 mediums'),
      mk('Call mom', { day: addDays(t, -1) }),
      mk('Plan next week', { day: addDays(t, 1) }),
      mk('Portfolio: add the project write-up', { day: addDays(t, 3) }),
    ];
    for (let i = 1; i <= 6; i++) s.summits[addDays(t, -i)] = true;
    s.summits[addDays(t, -9)] = s.summits[addDays(t, -10)] = true;
    s.best = 6;
    const arg = (k) => (location.hash.match(new RegExp(`[#&]${k}=(\\w+)`)) || [])[1];
    if (['dawn', 'day', 'dusk', 'night'].includes(arg('sky'))) s.sky = arg('sky');
    const extra = Number(arg('done')) || 0; // e.g. #demo&done=2 finishes two more tasks
    s.tasks.filter((x) => !x.done && x.day <= t).slice(0, extra).forEach((x) => { x.done = true; x.doneOn = t; x.doneAt = Date.now(); });
    return s;
  }

  let S = load();
  let view = 'today';
  let addWhen = 'today', addDate = null, addCrux = false;
  let shownAlt = null;
  const find = (id) => S.tasks.find((x) => x.id === id);

  // Today's climb = everything due today or earlier that's still open, plus whatever you finished today.
  function climb() {
    const t = today();
    const list = S.tasks.filter((x) => x.doneOn === t || (!x.done && x.day <= t));
    const done = list.filter((x) => x.done).length;
    const total = list.length;
    const f = total ? done / total : 0;
    return { list, done, total, f, alt: BASE + f * (TOP - BASE) };
  }
  const campFor = (alt) => [...CAMPS].reverse().find((c) => alt + 0.5 >= c.alt) || CAMPS[0];
  const sortToday = (list) => [...list].sort((a, b) =>
    (a.done - b.done) ||
    (a.done ? (b.doneAt || 0) - (a.doneAt || 0) : (b.crux - a.crux) || (a.order - b.order)));

  function streak() {
    let n = 0;
    let d = today();
    if (!S.summits[d]) d = addDays(d, -1);
    while (S.summits[d]) { n++; d = addDays(d, -1); }
    return n;
  }

  // ---------- render ----------
  function render(opts = {}) {
    const c = climb();
    if (c.total > 0 && c.f >= 1 && !S.summits[today()]) { S.summits[today()] = true; S.best = Math.max(S.best || 0, streak()); save(); }
    renderHud(c, opts);
    renderTabs(c);
    renderList(c);
    renderStreak();
    window.Scene.setProgress(c.f, { instant: opts.instant });
  }

  function renderHud(c, { instant } = {}) {
    const hud = $('#hud');
    const camp = campFor(c.alt);
    const top = c.total > 0 && c.f >= 1;
    const dz = c.alt >= DEATH && !top;
    hud.classList.toggle('dz', dz);
    hud.classList.toggle('top', top);
    $('#campName').textContent = top ? 'Summit' : dz ? 'Death zone' : camp.name;
    $('#campLine').textContent =
      c.total === 0 ? 'Base camp. Add your first move for today.'
        : top ? 'Summit reached. You did what you said you would.'
          : dz ? 'Every step counts up here. Don’t stop now.'
            : c.done === 0 ? `${c.total} ${c.total === 1 ? 'move' : 'moves'} between you and the summit. Start with the crux.`
              : camp.line;
    $('#doneCount').textContent = c.done;
    $('#totalCount').textContent = c.total;
    $('#trackFill').style.width = (c.f * 100).toFixed(2) + '%';
    $$('.track-tick').forEach((el) => el.classList.toggle('reached', c.f + 1e-6 >= Number(el.dataset.f)));
    animateNumber($('#altNum'), shownAlt ?? c.alt, c.alt, instant ? 0 : 1400);
    shownAlt = c.alt;
  }

  function animateNumber(el, from, to, dur) {
    cancelAnimationFrame(el._raf);
    if (!dur || reduce || from === to) { el.textContent = fmt(to); return; }
    const t0 = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - t0) / dur);
      const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      el.textContent = fmt(from + (to - from) * e);
      if (t < 1) el._raf = requestAnimationFrame(step);
    };
    el._raf = requestAnimationFrame(step);
  }

  function renderTabs(c) {
    const t = today();
    const counts = {
      today: c.list.filter((x) => !x.done).length,
      upcoming: S.tasks.filter((x) => !x.done && x.day > t).length,
      log: S.tasks.filter((x) => x.done).length,
    };
    $$('.tab').forEach((b) => {
      const on = b.dataset.view === view;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', String(on));
      $('.n', b).textContent = counts[b.dataset.view];
    });
  }

  function renderList(c) {
    const list = $('#list');
    list.replaceChildren();
    const t = today();
    if (view === 'today') {
      const sorted = sortToday(c.list);
      const crux = sorted.find((x) => x.crux && !x.done);
      if (c.total > 0 && c.f >= 1) list.append(h('li', { class: 'summit-banner' }, h('b', {}, 'Summited.'), 'Rest up, or pick another peak for today.'));
      if (crux) {
        list.append(h('li', { class: 'group-label crux-label' }, '★ The crux: hardest move first'));
        list.append(taskEl(crux));
      }
      const rest = sorted.filter((x) => x !== crux);
      if (crux && rest.length) list.append(h('li', { class: 'group-label' }, 'The rest of the climb'));
      rest.forEach((x) => list.append(taskEl(x)));
      setEmpty(!sorted.length, 'Base camp is quiet.', 'What’s the first move today? Type it above and hit Enter.');
    } else if (view === 'upcoming') {
      const up = S.tasks.filter((x) => !x.done && x.day > t).sort((a, b) => a.day.localeCompare(b.day) || a.order - b.order);
      let last = null;
      for (const x of up) {
        if (x.day !== last) { list.append(h('li', { class: 'group-label' }, dayLabel(x.day))); last = x.day; }
        list.append(taskEl(x));
      }
      setEmpty(!up.length, 'Nothing on the horizon.', 'Plan tomorrow’s climb tonight: pick “Tomorrow” when you add a task.');
    } else {
      const done = S.tasks.filter((x) => x.done)
        .sort((a, b) => (b.doneOn || '').localeCompare(a.doneOn || '') || (b.doneAt || 0) - (a.doneAt || 0));
      let last = null;
      for (const x of done.slice(0, 300)) {
        if (x.doneOn !== last) {
          list.append(h('li', { class: 'group-label' }, dayLabel(x.doneOn), S.summits[x.doneOn] ? h('span', { class: 'sum' }, '▲ summited') : null));
          last = x.doneOn;
        }
        list.append(taskEl(x));
      }
      setEmpty(!done.length, 'Your logbook is empty.', 'Every summit starts with one tick.');
    }
  }

  function setEmpty(show, title, text) {
    const e = $('#empty');
    e.hidden = !show;
    if (show) e.replaceChildren(h('b', {}, title), text);
  }

  function taskEl(x) {
    const t = today();
    const meta = h('div', { class: 't-meta' });
    if (!x.done && x.day < t) meta.append(h('span', { class: 'pill warn' }, `↻ carried over from ${dayLabel(x.day).toLowerCase()}`));
    if (x.crux && !x.done && view !== 'today') meta.append(h('span', { class: 'pill gold' }, '★ Crux'));
    if (x.done && x.doneAt && view === 'log') meta.append(h('span', { class: 'pill' }, new Date(x.doneAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })));

    const li = h('li', { class: `task${x.done ? ' done' : ''}${x.crux && !x.done && view === 'today' ? ' crux' : ''}`, dataset: { id: x.id } });
    const future = x.day > t;
    li.append(
      h('button', { class: 'tick', role: 'checkbox', 'aria-checked': String(x.done), 'aria-label': `${x.done ? 'Mark not done' : 'Mark done'}: ${x.title}`, html: I.check, onclick: (e) => toggle(x.id, e.currentTarget) }),
      h('div', { class: 't-body' },
        h('div', { class: 't-title', title: touch ? 'Tap to edit' : 'Double-click to edit', ondblclick: () => editTitle(x.id, li), onclick: () => { if (touch) editTitle(x.id, li); } }, x.title),
        meta),
      h('div', { class: 't-actions' },
        !x.done && h('button', { class: 'ico', title: 'Summit push: focus timer', 'aria-label': 'Start focus timer', html: I.timer, onclick: () => openFocus(x.id) }),
        !x.done && h('button', { class: `ico${x.crux ? ' on' : ''}`, title: x.crux ? 'Remove crux' : 'Make this the crux (hardest task, do it first)', 'aria-label': 'Toggle crux', html: I.star, onclick: () => toggleCrux(x.id) }),
        !x.done && (future
          ? h('button', { class: 'ico', title: 'Move to today', 'aria-label': 'Move to today', html: I.today, onclick: () => moveTo(x.id, t) })
          : h('button', { class: 'ico', title: 'Move to tomorrow', 'aria-label': 'Move to tomorrow', html: I.later, onclick: () => moveTo(x.id, addDays(t, 1)) })),
        h('button', { class: 'ico', title: 'Delete', 'aria-label': 'Delete task', html: I.x, onclick: () => remove(x.id) })),
    );
    return li;
  }

  function renderStreak() {
    const n = streak();
    const best = Math.max(S.best || 0, n);
    const t = today();
    const days = [];
    for (let i = 13; i >= 0; i--) {
      const k = addDays(t, -i);
      days.push(h('span', { class: `dp${S.summits[k] ? ' on' : ''}${i === 0 ? ' today' : ''}`, title: `${dayLabel(k)}${S.summits[k] ? ': summited' : ''}`, html: I.peak }));
    }
    const note = n === 0 ? 'Finish every task today to start a streak.'
      : S.summits[t] ? 'Today’s summit is logged. See you tomorrow.'
        : 'Summit today to keep the chain alive.';
    $('#streak').replaceChildren(
      h('div', { class: 'streak-head' },
        h('div', {}, h('div', { class: 'eyebrow' }, 'Summit streak'), h('div', { class: 'streak-num' }, String(n), h('small', {}, n === 1 ? 'day' : 'days'))),
        h('div', { class: 'streak-best' }, 'Best ', h('b', {}, String(best)))),
      h('div', { class: 'streak-days' }, days),
      h('p', { class: 'streak-note' }, note),
    );
  }

  // ---------- actions ----------
  function toggle(id, btn) {
    const x = find(id);
    if (!x) return;
    const before = climb();
    x.done = !x.done;
    x.doneOn = x.done ? today() : null;
    x.doneAt = x.done ? Date.now() : null;
    const after = climb();
    const t = today();
    if (after.total > 0 && after.f >= 1) S.summits[t] = true;
    else if (!x.done) delete S.summits[t];
    S.best = Math.max(S.best || 0, streak());
    save();

    const li = btn && btn.closest('.task');
    if (li) { li.classList.toggle('done', x.done); btn.setAttribute('aria-checked', String(x.done)); }
    if (x.done && btn && after.alt > before.alt) floatGain(btn, after.alt - before.alt);
    renderHud(after);
    renderStreak();
    window.Scene.setProgress(after.f);
    setTimeout(() => { const c = climb(); renderTabs(c); renderList(c); }, li && !reduce ? 420 : 0);
    if (x.done) milestones(before, after);
  }

  function milestones(b, a) {
    if (a.total > 0 && a.f >= 1 && b.f < 1) { setTimeout(celebrate, reduce ? 0 : 900); return; }
    if (a.alt >= DEATH && b.alt < DEATH) { toast('⚠ Death zone · 8,000 m. Every step counts. Don’t stop now.', { tone: 'dz', ms: 5200 }); return; }
    const crossed = CAMPS.slice(1, -1).filter((c) => a.alt + 0.5 >= c.alt && b.alt + 0.5 < c.alt).pop();
    if (crossed) toast(`${crossed.name} reached · ${fmt(crossed.alt)} m. ${crossed.line}`, { tone: 'camp' });
  }

  function floatGain(anchor, m) {
    const r = anchor.getBoundingClientRect();
    const el = h('div', { class: 'gain' }, `+${fmt(m)} m`);
    el.style.left = `${r.left + r.width / 2}px`;
    el.style.top = `${r.top - 8}px`;
    document.body.append(el);
    setTimeout(() => el.remove(), 1300);
  }

  function toggleCrux(id) {
    const x = find(id);
    if (!x) return;
    const on = !x.crux;
    S.tasks.forEach((y) => { if (!y.done) y.crux = false; });
    x.crux = on;
    save();
    render();
    if (on) toast('★ Crux set. Do the hardest move first and the rest gets easier.', { tone: 'gold' });
  }

  function moveTo(id, day) {
    const x = find(id);
    if (!x) return;
    const prev = x.day;
    x.day = day;
    save();
    render();
    toast(day === today() ? 'Pulled into today’s climb.' : `Moved to ${dayLabel(day).toLowerCase()}.`, {
      action: 'Undo', onAction: () => { x.day = prev; save(); render(); },
    });
  }

  function remove(id) {
    const i = S.tasks.findIndex((y) => y.id === id);
    if (i < 0) return;
    const [x] = S.tasks.splice(i, 1);
    save();
    render();
    toast(`Deleted “${clip(x.title, 38)}”`, { action: 'Undo', onAction: () => { S.tasks.splice(i, 0, x); save(); render(); } });
  }

  function editTitle(id, li) {
    const x = find(id);
    const tt = $('.t-title', li);
    if (!x || !tt) return;
    const input = h('input', { class: 'edit-input', maxlength: 200, 'aria-label': 'Edit task' });
    input.value = x.title;
    tt.replaceWith(input);
    input.focus();
    input.select();
    let finished = false;
    const finish = (commit) => {
      if (finished) return;
      finished = true;
      const v = input.value.trim();
      if (commit && v && v !== x.title) { x.title = v; save(); }
      render();
    };
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') finish(true);
      else if (e.key === 'Escape') { e.stopPropagation(); finish(false); }
    });
    input.addEventListener('blur', () => finish(true));
  }

  function setView(v) {
    view = v;
    const c = climb();
    renderTabs(c);
    renderList(c);
  }

  // ---------- add ----------
  function setWhen(w) {
    addWhen = w;
    $$('#whenSeg button').forEach((b) => b.classList.toggle('on', b.dataset.when === w));
    $('#dateLabel').textContent = w === 'date' && addDate ? dayLabel(addDate) : 'Date';
  }
  function setCrux(on) {
    addCrux = on;
    $('#cruxToggle').setAttribute('aria-pressed', String(on));
  }
  $('#whenSeg').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.when === 'date') {
      const di = $('#addDate');
      di.min = today();
      try { di.showPicker(); } catch { di.focus(); }
      return;
    }
    setWhen(b.dataset.when);
  });
  $('#addDate').addEventListener('change', (e) => {
    if (!e.target.value) return;
    addDate = e.target.value;
    setWhen(addDate === today() ? 'today' : 'date');
  });
  $('#cruxToggle').addEventListener('click', () => setCrux(!addCrux));
  $('#addForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = $('#addInput');
    const title = input.value.trim();
    if (!title) { input.focus(); return; }
    const t = today();
    const day = addWhen === 'tomorrow' ? addDays(t, 1) : addWhen === 'date' && addDate && addDate > t ? addDate : t;
    const x = {
      id: uid(), title, day, done: false, doneOn: null, doneAt: null, crux: false,
      order: S.tasks.reduce((m, y) => Math.max(m, y.order || 0), 0) + 1, createdAt: Date.now(),
    };
    if (addCrux) { S.tasks.forEach((y) => { if (!y.done) y.crux = false; }); x.crux = true; setCrux(false); }
    S.tasks.push(x);
    save();
    input.value = '';
    if (day > t && view === 'today') toast(`Scheduled for ${dayLabel(day).toLowerCase()}.`, { action: 'View', onAction: () => setView('upcoming') });
    render();
  });

  $$('.tab').forEach((b) => b.addEventListener('click', () => setView(b.dataset.view)));

  // ---------- fuel (rotating quote) ----------
  let fuelIdx = Math.floor(Math.random() * QUOTES.length);
  let fuelTimer = 0;
  function showFuel(i) {
    fuelIdx = (i + QUOTES.length) % QUOTES.length;
    const q = QUOTES[fuelIdx];
    const wrap = $('#fuel');
    wrap.classList.add('swap');
    setTimeout(() => {
      $('#fuelImg').src = q.img;
      $('#fuelImg').alt = q.author ? `${q.text} (${q.author})` : q.text;
      $('#fuelQuote').textContent = `“${q.text}”`;
      $('#fuelAuthor').textContent = q.author ? `— ${q.author}` : '— The motto';
      wrap.classList.remove('swap');
    }, reduce ? 0 : 280);
  }
  function startFuel() {
    clearInterval(fuelTimer);
    fuelTimer = setInterval(() => { if (!document.hidden) showFuel(fuelIdx + 1); }, 30000);
  }
  $('#fuelNext').addEventListener('click', () => { showFuel(fuelIdx + 1); startFuel(); });
  $('#fuelCard').addEventListener('click', () => openLightbox(fuelIdx));
  $('#fuelWall').addEventListener('click', openWall);
  $('#wallBtn').addEventListener('click', openWall);

  // ---------- overlays ----------
  const stack = [];
  function openOverlay(id) {
    $('#' + id).hidden = false;
    if (!stack.includes(id)) stack.push(id);
    document.body.classList.add('locked');
  }
  function closeOverlay(id = stack[stack.length - 1]) {
    if (!id) return;
    $('#' + id).hidden = true;
    const i = stack.indexOf(id);
    if (i >= 0) stack.splice(i, 1);
    if (id === 'focus') stopFocus();
    if (!stack.length) document.body.classList.remove('locked');
  }
  document.addEventListener('click', (e) => {
    const c = e.target.closest('[data-close]');
    if (c) closeOverlay(c.closest('.overlay').id);
  });
  $$('.overlay').forEach((o) => o.addEventListener('click', (e) => {
    if (e.target === o && o.id !== 'focus') closeOverlay(o.id);
  }));

  // the Wall + lightbox
  const gallery = () => [...QUOTES, ...WALLPAPERS];
  function openWall() {
    const grid = $('#wallGrid');
    if (!grid.childElementCount) {
      QUOTES.forEach((q, i) => grid.append(
        h('button', { 'aria-label': `Open quote: ${q.text}`, onclick: () => openLightbox(i) },
          h('img', { src: q.img, alt: q.author ? `${q.text} (${q.author})` : q.text, loading: 'lazy', decoding: 'async' }))));
      WALLPAPERS.forEach((w, i) => $('#wallPapers').append(
        h('button', { class: w.kind, 'aria-label': `Open ${w.label} wallpaper`, onclick: () => openLightbox(QUOTES.length + i) },
          h('img', { src: w.img, alt: w.text, loading: 'lazy', decoding: 'async' }))));
    }
    openOverlay('wall');
  }
  let lbIdx = 0;
  function openLightbox(i) {
    const items = gallery();
    lbIdx = (i + items.length) % items.length;
    const it = items[lbIdx];
    $('#lbImg').src = it.img;
    $('#lbImg').alt = it.text;
    $('#lbCaption').textContent = it.label || (it.author ? it.author : 'The motto');
    openOverlay('lightbox');
  }
  $('#lbPrev').addEventListener('click', () => openLightbox(lbIdx - 1));
  $('#lbNext').addEventListener('click', () => openLightbox(lbIdx + 1));
  $('#lbDownload').addEventListener('click', () => downloadPng(gallery()[lbIdx]));

  async function downloadPng(it) {
    const name = `summit-${it.id}`;
    try {
      const svg = await (await fetch(it.img)).text();
      const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
      const img = new Image();
      img.src = url;
      await img.decode();
      const cv = document.createElement('canvas');
      cv.width = img.naturalWidth || 1080;
      cv.height = img.naturalHeight || 1350;
      cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(url);
      const blob = await new Promise((res) => cv.toBlob(res, 'image/png'));
      if (!blob) throw new Error('no blob');
      const a = h('a', { href: URL.createObjectURL(blob), download: `${name}.png` });
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    } catch {
      // Opened straight from disk (file://): fall back to saving the SVG itself.
      const a = h('a', { href: it.img, download: `${name}.svg` });
      document.body.append(a);
      a.click();
      a.remove();
    }
  }

  // ---------- focus timer ----------
  const F = { id: null, total: 0, left: 0, endAt: 0, iv: 0, ended: false, audio: null };
  const RING_C = 2 * Math.PI * 108;
  $('#ringFg').style.strokeDasharray = `${RING_C} ${RING_C}`;
  function openFocus(id) {
    const c = climb();
    const x = id ? find(id) : (c.list.find((y) => y.crux && !y.done) || sortToday(c.list).find((y) => !y.done));
    if (!x) { toast('Nothing to push on yet. Add a task first.'); return; }
    F.id = x.id;
    $('#focusTitle').textContent = x.title;
    const q = QUOTES[Math.floor(Math.random() * QUOTES.length)];
    $('#focusQuote').textContent = `“${q.text}”${q.author ? ` — ${q.author}` : ''}`;
    setDuration(S.focusMin || 25);
    openOverlay('focus');
    $('#focusStart').focus();
  }
  function setDuration(min) {
    stopFocus();
    F.total = F.left = min * 60;
    F.ended = false;
    $('#focus').classList.remove('ended', 'running');
    $$('#durs button').forEach((b) => b.classList.toggle('on', Number(b.dataset.min) === min));
    $('#focusSub').textContent = 'Ready';
    $('#focusStart').textContent = 'Start';
    drawFocus();
  }
  function startFocus() {
    if (F.ended) setDuration(Math.round(F.total / 60));
    try {
      F.audio = F.audio || new (window.AudioContext || window.webkitAudioContext)();
      F.audio.resume();
    } catch { /* no audio */ }
    F.endAt = Date.now() + F.left * 1000;
    clearInterval(F.iv);
    F.iv = setInterval(tickFocus, 250);
    $('#focus').classList.add('running');
    $('#focusStart').textContent = 'Pause';
    $('#focusSub').textContent = 'Climbing';
    tickFocus();
  }
  function pauseFocus() {
    if (!F.iv) return;
    F.left = Math.max(0, (F.endAt - Date.now()) / 1000);
    clearInterval(F.iv);
    F.iv = 0;
    $('#focus').classList.remove('running');
    $('#focusStart').textContent = 'Resume';
    $('#focusSub').textContent = 'Paused';
    document.title = 'Summit';
  }
  function stopFocus() {
    clearInterval(F.iv);
    F.iv = 0;
    document.title = 'Summit';
  }
  function tickFocus() {
    F.left = Math.max(0, (F.endAt - Date.now()) / 1000);
    drawFocus();
    if (F.left > 0) return;
    stopFocus();
    F.ended = true;
    $('#focus').classList.remove('running');
    $('#focus').classList.add('ended');
    $('#focusSub').textContent = 'Time’s up';
    $('#focusStart').textContent = 'Again';
    document.title = '⏰ Time’s up · Summit';
    chime();
  }
  function drawFocus() {
    const s = Math.ceil(F.left);
    const txt = `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
    $('#focusTime').textContent = txt;
    $('#ringFg').style.strokeDashoffset = String(RING_C * (1 - (F.total ? F.left / F.total : 0)));
    if (F.iv) document.title = `${txt} · ${clip(find(F.id)?.title || 'Summit push', 30)}`;
  }
  function toggleFocus() { if (F.iv) pauseFocus(); else startFocus(); }
  function chime() {
    const ctx = F.audio;
    if (!ctx) return;
    try {
      [659.25, 783.99, 1046.5].forEach((freq, i) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sine';
        o.frequency.value = freq;
        const t = ctx.currentTime + i * 0.18;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.22, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
        o.connect(g).connect(ctx.destination);
        o.start(t);
        o.stop(t + 1);
      });
    } catch { /* ignore */ }
  }
  $('#focusStart').addEventListener('click', toggleFocus);
  $('#focusReset').addEventListener('click', () => setDuration(Math.round(F.total / 60) || 25));
  $('#focusPlus').addEventListener('click', () => {
    F.left += 300;
    F.total = Math.max(F.total, F.left);
    if (F.iv) F.endAt += 300000;
    if (F.ended) { F.ended = false; $('#focus').classList.remove('ended'); startFocus(); }
    drawFocus();
  });
  $('#durs').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    S.focusMin = Number(b.dataset.min);
    save();
    setDuration(S.focusMin);
  });
  $('#focusDone').addEventListener('click', () => {
    const id = F.id;
    closeOverlay('focus');
    const x = find(id);
    if (x && !x.done) {
      if (view !== 'today') setView('today');
      toggle(id, $(`.task[data-id="${id}"] .tick`));
    }
  });

  // ---------- celebration ----------
  function celebrate() {
    const n = streak();
    $('#celStreak').textContent = n > 1 ? `🔥 ${n}-day summit streak. Don’t break the chain.` : 'Day one of your summit streak.';
    openOverlay('celebrate');
    if (!reduce) confetti($('#confetti'));
  }
  function confetti(cv) {
    const ctx = cv.getContext('2d');
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = (cv.width = innerWidth * dpr);
    const H = (cv.height = innerHeight * dpr);
    const colors = ['#ffd166', '#ff7a2e', '#ffffff', '#9ad7ff', '#ffb04a'];
    const P = Array.from({ length: 190 }, () => ({
      x: W / 2 + (Math.random() - 0.5) * W * 0.25, y: H * 0.5,
      vx: (Math.random() - 0.5) * 24 * dpr, vy: (-Math.random() * 20 - 9) * dpr,
      w: (6 + Math.random() * 8) * dpr, h: (3 + Math.random() * 5) * dpr,
      r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.4, c: colors[(Math.random() * colors.length) | 0],
    }));
    const t0 = performance.now();
    (function frame(now) {
      ctx.clearRect(0, 0, W, H);
      for (const p of P) {
        p.vy += 0.55 * dpr; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore();
      }
      if (now - t0 < 4500 && !$('#celebrate').hidden) requestAnimationFrame(frame);
      else ctx.clearRect(0, 0, W, H);
    })(t0);
  }

  // ---------- toasts ----------
  function toast(msg, { action, onAction, tone = '', ms = 4200 } = {}) {
    const box = $('#toasts');
    while (box.children.length > 2) box.firstElementChild.remove();
    const el = h('div', { class: `toast ${tone}`, role: 'status' }, h('span', {}, msg));
    const dismiss = () => { el.classList.add('out'); setTimeout(() => el.remove(), 260); };
    if (action) el.append(h('button', { onclick: () => { onAction && onAction(); dismiss(); } }, action));
    box.append(el);
    setTimeout(dismiss, ms);
  }

  // ---------- menu: sky, backup, install ----------
  const PHASE_LINES = {
    dawn: 'Dawn patrol. Summits are won early.',
    day: 'Daylight. Make the moves.',
    dusk: 'Last light. Finish strong.',
    night: 'Night push. Rest is part of the climb too.',
  };
  function applySky() {
    const p = S.sky === 'auto' ? window.Scene.autoPhase() : S.sky;
    window.Scene.setPhase(p);
    $$('#skySeg button').forEach((b) => b.classList.toggle('on', b.dataset.sky === (S.sky || 'auto')));
    $('#phaseLine').textContent = PHASE_LINES[p];
    const c = getComputedStyle(document.documentElement).getPropertyValue('--sky1').trim();
    if (c) $('meta[name="theme-color"]').setAttribute('content', c);
  }
  const menu = $('#menu'), menuBtn = $('#menuBtn');
  const setMenu = (open) => { menu.hidden = !open; menuBtn.setAttribute('aria-expanded', String(open)); };
  menuBtn.addEventListener('click', (e) => { e.stopPropagation(); setMenu(menu.hidden); });
  document.addEventListener('click', (e) => { if (!menu.hidden && !menu.contains(e.target)) setMenu(false); });
  $('#skySeg').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    S.sky = b.dataset.sky;
    save();
    applySky();
  });

  $('#exportBtn').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify({ app: 'summit', ...S }, null, 2)], { type: 'application/json' });
    const a = h('a', { href: URL.createObjectURL(blob), download: `summit-backup-${today()}.json` });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    setMenu(false);
  });
  $('#importInput').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
      const d = JSON.parse(await file.text());
      if (!d || !Array.isArray(d.tasks)) throw new Error('no tasks in that file');
      const day = (v) => (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null);
      const tasks = d.tasks.filter((x) => x && typeof x.title === 'string' && x.title.trim()).map((x, i) => ({
        id: typeof x.id === 'string' ? x.id : uid(),
        title: x.title.trim().slice(0, 500),
        day: day(x.day) || today(),
        done: !!x.done,
        doneOn: x.done ? day(x.doneOn) || today() : null,
        doneAt: x.done ? Number(x.doneAt) || null : null,
        crux: !!x.crux,
        order: Number.isFinite(x.order) ? x.order : i,
        createdAt: Number(x.createdAt) || Date.now(),
      }));
      if (!confirm(`Replace your ${S.tasks.length} task(s) with ${tasks.length} from this backup?`)) return;
      const summits = {};
      if (d.summits && typeof d.summits === 'object') Object.keys(d.summits).forEach((k) => { if (day(k)) summits[k] = true; });
      S = { ...fresh(), tasks, summits, best: Number(d.best) || 0, sky: ['auto', 'dawn', 'day', 'dusk', 'night'].includes(d.sky) ? d.sky : 'auto', focusMin: [15, 25, 45, 60].includes(d.focusMin) ? d.focusMin : 25 };
      save();
      applySky();
      shownAlt = null;
      render({ instant: true });
      setMenu(false);
      toast(`Backup restored: ${tasks.length} tasks.`);
    } catch (err) {
      toast(`Import failed: ${err.message}`, { tone: 'dz' });
    }
  });

  let installEvt = null;
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; $('#installBtn').hidden = false; });
  $('#installBtn').addEventListener('click', async () => {
    if (!installEvt) return;
    installEvt.prompt();
    await installEvt.userChoice;
    installEvt = null;
    $('#installBtn').hidden = true;
    setMenu(false);
  });

  // ---------- keyboard ----------
  document.addEventListener('keydown', (e) => {
    const inField = e.target.closest && e.target.closest('input, textarea, select, [contenteditable="true"]');
    if (e.key === 'Escape') {
      if (stack.length) { e.preventDefault(); closeOverlay(); }
      else if (!menu.hidden) setMenu(false);
      else if (inField) e.target.blur();
      return;
    }
    if (inField || e.metaKey || e.ctrlKey || e.altKey) return;
    const topId = stack[stack.length - 1];
    if (topId === 'lightbox') {
      if (e.key === 'ArrowRight') openLightbox(lbIdx + 1);
      if (e.key === 'ArrowLeft') openLightbox(lbIdx - 1);
      return;
    }
    if (topId === 'focus') {
      if (e.key === ' ' && e.target === document.body) { e.preventDefault(); toggleFocus(); }
      return;
    }
    if (stack.length) return;
    const k = e.key.toLowerCase();
    if (k === 'n') { e.preventDefault(); $('#addInput').focus(); }
    else if (k === 'f') { e.preventDefault(); openFocus(); }
    else if (k === 'w') { e.preventDefault(); openWall(); }
  });

  // ---------- clock: midnight rollover + auto sky ----------
  let lastDay = today();
  function tickClock() {
    if (today() !== lastDay) {
      lastDay = today();
      shownAlt = null;
      renderDate();
      render({ instant: true });
    }
    if ((S.sky || 'auto') === 'auto') applySky();
  }
  function renderDate() {
    $('#dateText').textContent = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  }
  setInterval(tickClock, 60000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tickClock(); });

  // Another tab changed the data: pick it up.
  addEventListener('storage', (e) => {
    if (e.key !== KEY || DEMO) return;
    S = load();
    render({ instant: true });
  });

  // ---------- boot ----------
  function buildTrack() {
    const track = $('#track');
    CAMPS.forEach((c) => track.append(
      h('span', { class: 'track-tick', dataset: { f: frac(c.alt) }, style: `left:${(frac(c.alt) * 100).toFixed(2)}%`, title: `${c.name} · ${fmt(c.alt)} m` },
        h('span', {}, c.short))));
    track.append(h('span', { class: 'track-dz', style: `left:${(frac(DEATH) * 100).toFixed(2)}%`, title: 'Death zone · 8,000 m' }));
  }

  buildTrack();
  renderDate();
  window.Scene.init();
  applySky();
  render({ instant: true });
  showFuel(fuelIdx);
  startFuel();
  if (DEMO) { // #demo&open=wall|focus|summit previews an overlay
    const o = (location.hash.match(/[#&]open=(\w+)/) || [])[1];
    if (o === 'wall') openWall(); else if (o === 'focus') openFocus(); else if (o === 'summit') celebrate();
  }
  // Transitions are off for the first frame so the page opens in its final state.
  requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.remove('preload')));

  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && !DEMO) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
})();
