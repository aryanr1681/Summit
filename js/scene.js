// The living background: a time-of-day sky, the motto, a mountain with your trail on it,
// and weather that turns into a blizzard in the death zone and goes calm at the summit.
(() => {
  'use strict';

  const BASE = 5364, TOP = 8849, DEATH = 8000;
  const CAMPS = [
    { alt: 5364, name: 'Base Camp', short: 'BC', line: 'Every summit starts here. Make the first move.' },
    { alt: 6065, name: 'Camp I', short: 'C1', line: 'Through the icefall. Keep moving.' },
    { alt: 6400, name: 'Camp II', short: 'C2', line: 'Western Cwm. The momentum is yours now.' },
    { alt: 7162, name: 'Camp III', short: 'C3', line: 'Lhotse Face. Dig your crampons in.' },
    { alt: 7906, name: 'Camp IV', short: 'C4', line: 'South Col. The death zone is right above you.' },
    { alt: 8849, name: 'Summit', short: '▲', line: 'You did what you said you would.' },
  ];
  const frac = (alt) => (alt - BASE) / (TOP - BASE);
  window.SUMMIT = { BASE, TOP, DEATH, CAMPS, frac };

  const $ = (s) => document.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(pointer: fine)').matches;
  const fmt = (n) => Math.round(n).toLocaleString('en-US');
  const r1 = (n) => Math.round(n * 10) / 10;
  const poly = (pts) => 'M' + pts.map(([x, y]) => `${r1(x)},${r1(y)}`).join(' L') + ' Z';

  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Midpoint displacement between control points (the control points themselves are kept).
  function displace(R, pts, amp, iters, rough = 0.55, xj = 0.14) {
    let d = amp;
    for (let i = 0; i < iters; i++) {
      const out = [pts[0]];
      for (let j = 1; j < pts.length; j++) {
        const [x0, y0] = pts[j - 1];
        const [x1, y1] = pts[j];
        out.push([(x0 + x1) / 2 + (R() - 0.5) * Math.abs(x1 - x0) * xj, (y0 + y1) / 2 + (R() - 0.5) * d], pts[j]);
      }
      pts = out;
      d *= rough;
    }
    return pts;
  }

  function ridge(R, ctrl, amp, bottom, iters = 7, rough = 0.52) {
    const pts = displace(R, ctrl, amp, iters, rough);
    const x0 = pts[0][0], x1 = pts[pts.length - 1][0];
    return `M${r1(x0)},${r1(bottom)} ` + pts.map(([x, y]) => `L${r1(x)},${r1(y)}`).join(' ') + ` L${r1(x1)},${r1(bottom)} Z`;
  }

  function peakShape(R, { cx, top, base, halfW, skew = 0.12, snow = 0.3 }) {
    const h = base - top;
    const S = [cx, top];
    const BL = [cx - halfW, base];
    const BR = [cx + halfW * (1 + skew), base];
    const shL = [cx - halfW * (0.42 + R() * 0.12), top + h * (0.3 + R() * 0.1)];
    const shR = [cx + halfW * (0.38 + R() * 0.12), top + h * (0.24 + R() * 0.12)];
    const amp = h * 0.06;
    const clamp = ([x, y]) => [x, Math.max(y, top)];
    const left = displace(R, [BL, shL, S], amp, 5).map(clamp);
    const right = displace(R, [S, shR, BR], amp, 5).map(clamp);
    const split = displace(R, [S, [cx + halfW * 0.06, top + h * 0.42], [cx + halfW * 0.16, base]], amp * 0.45, 4).map(clamp);
    const snowY = top + h * snow;
    const snowPts = [];
    for (let i = 0; i <= 20; i++) {
      const x = cx - halfW * 1.15 + (halfW * 2.45 * i) / 20;
      const finger = i % 2 === 0 ? 0.03 + R() * 0.14 : -(R() * 0.05);
      snowPts.push([x, snowY + h * (finger + ((x - cx) / halfW) * 0.05)]);
    }
    return {
      outline: poly([...left, ...right.slice(1)]),
      lit: poly([...left, ...split.slice(1)]),
      snow: poly([[cx - halfW * 1.3, top - 80], ...snowPts, [cx + halfW * 1.5, top - 80]]),
    };
  }

  // Catmull-Rom through points -> smooth cubic path
  function smooth(pts) {
    let d = `M${r1(pts[0][0])},${r1(pts[0][1])}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ` C${r1(c1[0])},${r1(c1[1])} ${r1(c2[0])},${r1(c2[1])} ${r1(p2[0])},${r1(p2[1])}`;
    }
    return d;
  }

  // ---------- state ----------
  const sceneEl = $('#scene');
  let W = 0, H = 0, G = {};
  let trail = null, trailDone = null, trailLen = 0, climber = null, pillText = null, pillRect = null;
  let campEls = [], layers = [];
  let shown = 0, target = 0, animFrom = 0, animStart = 0, animating = false;
  let phase = document.documentElement.dataset.sky || 'night';

  // ---------- layout ----------
  function build() {
    W = innerWidth;
    H = innerHeight;
    const desktop = W >= 980;
    const panel = $('.panel');
    const left = desktop && panel ? Math.round(panel.getBoundingClientRect().right) + 12 : 0;
    const stageW = W - left;
    const cx = left + stageW * (desktop ? 0.53 : 0.5);
    const summitY = H * (desktop ? 0.5 : 0.335);
    const baseY = H * (desktop ? 0.9 : 0.6);
    const halfW = Math.min(stageW * (desktop ? 0.36 : 0.52), (baseY - summitY) * 1.3);
    G = { desktop, left, stageW, cx, summitY, baseY, halfW };
    placeQuote();
    drawSky();
    drawRange();
    sizeSnow();
    apply(shown);
  }

  function placeQuote() {
    const box = $('#bigQuote');
    const inner = box.firstElementChild;
    const { desktop, stageW, cx, summitY } = G;
    const w = desktop ? Math.min(stageW * 0.86, 1000) : W - 28;
    const top = desktop ? Math.max(28, H * 0.055) : H * 0.035;
    const bottom = summitY - 50; // leave room above the peak for the summit flag
    const hgt = bottom - top;
    Object.assign(box.style, { left: r1(cx - w / 2) + 'px', top: r1(top) + 'px', width: r1(w) + 'px', height: r1(hgt) + 'px' });
    if (!inner.offsetWidth || w <= 0 || hgt <= 0) { // not laid out yet: try again next frame
      if ((placeQuote.tries = (placeQuote.tries || 0) + 1) < 60) requestAnimationFrame(placeQuote);
      return;
    }
    placeQuote.tries = 0;
    let lo = 6, hi = 320;
    for (let i = 0; i < 16; i++) {
      const mid = (lo + hi) / 2;
      inner.style.fontSize = mid + 'px';
      if (inner.offsetWidth <= w && inner.offsetHeight <= hgt) lo = mid; else hi = mid;
    }
    inner.style.fontSize = lo + 'px';
  }

  function drawSky() {
    const svg = $('#skyArt');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const R = rng(1337);
    const n = Math.min(280, Math.round((W * H) / 5200));
    let stars = '';
    for (let i = 0; i < n; i++) {
      const x = R() * W, y = Math.pow(R(), 1.5) * H * 0.8, r = 0.4 + R() * R() * 1.8;
      stars += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" style="animation-delay:${r1(-R() * 8)}s;animation-duration:${r1(3 + R() * 5)}s"/>`;
    }
    const core = r1(Math.min(W, H) * 0.035 + 12);
    const lp = lightPos();
    svg.innerHTML = `
      <defs>
        <radialGradient id="sunGlow"><stop offset="0" class="sun-g0"/><stop offset=".35" class="sun-g1"/><stop offset="1" class="sun-g2"/></radialGradient>
        <radialGradient id="moonGlow"><stop offset="0" stop-color="#dfe8ff" stop-opacity=".26"/><stop offset="1" stop-color="#dfe8ff" stop-opacity="0"/></radialGradient>
        <linearGradient id="shoot" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".95"/></linearGradient>
      </defs>
      <g class="stars">${stars}</g>
      <g class="shooting-wrap"><rect width="150" height="2" rx="1" fill="url(#shoot)"/></g>
      <g class="sun" style="transform:${lp.sun}"><circle r="${r1(Math.max(W, H) * 0.3)}" fill="url(#sunGlow)"/><circle class="sun-core" r="${core}"/></g>
      <g class="moon" style="transform:${lp.moon}"><circle r="${r1(Math.min(W, H) * 0.18)}" fill="url(#moonGlow)"/><path d="M24.3,13.9 A28,28 0 1 1 -6.55,-27.23 A26,26 0 0 0 24.3,13.9 Z" fill="#f4f1e6"/></g>`;
  }

  function lightPos() {
    const { desktop, left, stageW, cx, summitY, baseY, halfW } = G;
    const midY = summitY + (baseY - summitY) * 0.45;
    const pos = {
      dawn: [cx - halfW * 1.25, midY],
      day: desktop ? [left + stageW * 0.93, H * 0.09] : [W * 0.86, summitY + (baseY - summitY) * 0.28],
      dusk: [cx + halfW * 1.3, midY],
      night: desktop ? [left + stageW * 0.92, H * 0.1] : [W * 0.86, summitY + (baseY - summitY) * 0.22],
    };
    const sun = phase === 'night' ? [pos.dusk[0], H * 1.3] : pos[phase] || pos.day;
    return { sun: `translate(${r1(sun[0])}px, ${r1(sun[1])}px)`, moon: `translate(${r1(pos.night[0])}px, ${r1(pos.night[1])}px)` };
  }

  function positionLights() {
    if (!G.cx) return;
    const p = lightPos();
    const sun = $('#skyArt .sun'), moon = $('#skyArt .moon');
    if (sun) sun.style.transform = p.sun;
    if (moon) moon.style.transform = p.moon;
  }

  function drawRange() {
    const svg = $('#rangeArt');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const { desktop, cx, summitY, baseY, halfW } = G;
    const R = rng(8849);
    const h = baseY - summitY;

    // far range: behind the main peak, kept below the motto
    const far = [];
    const nf = Math.max(6, Math.round(W / 150));
    for (let i = 0; i <= nf; i++) {
      const x = -40 + (i * (W + 80)) / nf;
      far.push([x, summitY + h * (i % 2 ? 0.17 + R() * 0.2 : 0.4 + R() * 0.16)]);
    }
    const farPath = ridge(R, far, h * 0.06, H + 20);

    const pk = peakShape(R, { cx, top: summitY, base: baseY + h * 0.14, halfW });

    // flanking range: a valley is carved out so the main peak and trail stay visible
    const mid = [];
    const nm = Math.max(8, Math.round(W / 110));
    for (let i = 0; i <= nm; i++) {
      const x = -40 + (i * (W + 80)) / nm;
      let y = summitY + h * (i % 2 ? 0.5 + R() * 0.16 : 0.68 + R() * 0.1);
      const d = Math.abs(x - cx) / (halfW * 1.2);
      if (d < 1) y += (baseY + h * 0.3 - y) * (1 - d * d);
      mid.push([x, y]);
    }
    const midPath = ridge(R, mid, h * 0.04, H + 20, 6);

    const near = [];
    const nn = Math.max(6, Math.round(W / 180));
    const nearTop = baseY + (H - baseY) * 0.3;
    for (let i = 0; i <= nn; i++) {
      const x = -40 + (i * (W + 80)) / nn;
      near.push([x, nearTop + (H - nearTop) * (i % 2 ? R() * 0.25 : 0.45 + R() * 0.3)]);
    }
    const nearPath = ridge(R, near, (H - nearTop) * 0.25, H + 20, 6);

    // trail: switchbacks from base camp up to the summit
    const tp = [];
    const n = 6;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const side = i === n ? 0 : i % 2 === 0 ? -1 : 1;
      const span = halfW * (1 - t) * 0.5;
      tp.push([cx + side * span * (0.75 + R() * 0.25), i === n ? summitY : baseY - h * 0.03 - h * 0.97 * t]);
    }
    const tpath = smooth(tp);

    svg.innerHTML = `
      <defs>
        <linearGradient id="mistG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="mist-stop" stop-opacity="0"/><stop offset=".55" class="mist-stop mist-mid"/><stop offset="1" class="mist-stop" stop-opacity="0"/></linearGradient>
        <radialGradient id="summitGlow"><stop offset="0" stop-color="#ffd166" stop-opacity=".6"/><stop offset="1" stop-color="#ffd166" stop-opacity="0"/></radialGradient>
        <clipPath id="pkO"><path d="${pk.outline}"/></clipPath>
        <clipPath id="pkL"><path d="${pk.lit}"/></clipPath>
      </defs>
      <g class="layer" data-depth=".25"><path class="m-far" d="${farPath}"/></g>
      <g class="layer" data-depth=".45">
        <circle class="summit-glow" cx="${r1(cx)}" cy="${r1(summitY)}" r="${r1(h * 0.5)}" fill="url(#summitGlow)"/>
        <path class="m-shadow" d="${pk.outline}"/>
        <path class="m-lit" d="${pk.lit}"/>
        <g clip-path="url(#pkO)"><path class="m-snow-s" d="${pk.snow}"/><g clip-path="url(#pkL)"><path class="m-snow-l" d="${pk.snow}"/></g></g>
        <path class="trail" id="trail" d="${tpath}"/>
        <path class="trail-done" id="trailDone" d="${tpath}"/>
      </g>
      <g class="layer" data-depth=".6"><rect x="-40" y="${r1(baseY - h * 0.22)}" width="${W + 80}" height="${r1(h * 0.32)}" fill="url(#mistG)"/><path class="m-mid" d="${midPath}"/></g>
      <g class="layer" data-depth=".85"><path class="m-near" d="${nearPath}"/></g>
      <g class="layer" data-depth=".45">
        <g class="dz-line" id="dzLine"></g>
        <g id="camps"></g>
        <g transform="translate(${r1(cx)},${r1(summitY)})"><g class="flag"><line x1="0" y1="0" x2="0" y2="-40"/><path class="flag-cloth" d="M1,-40 L29,-32.5 L1,-25 Z"/></g></g>
        <g id="climber"><circle class="halo" r="16"/><circle class="core" r="6.5"/><g class="pill" transform="translate(15,-11)"><rect rx="11" height="22" width="60"/><text x="10" y="15"></text></g></g>
      </g>`;

    trail = svg.querySelector('#trail');
    trailDone = svg.querySelector('#trailDone');
    climber = svg.querySelector('#climber');
    pillText = svg.querySelector('.pill text');
    pillRect = svg.querySelector('.pill rect');
    trailLen = trail.getTotalLength();
    trailDone.style.strokeDasharray = `${trailLen} ${trailLen}`;
    layers = [...svg.querySelectorAll('.layer')].map((el) => [el, Number(el.dataset.depth)]);

    // camps along the trail, labelled on the outside of each switchback
    const campsG = svg.querySelector('#camps');
    campEls = CAMPS.slice(0, -1).map((c) => {
      const f = frac(c.alt);
      const p = trail.getPointAtLength(trailLen * f);
      const side = p.x < cx ? -1 : 1;
      const label = c.alt === BASE ? 'BASE CAMP' : `${c.name.toUpperCase()} · ${fmt(c.alt)}`;
      campsG.insertAdjacentHTML('beforeend',
        `<g class="camp" transform="translate(${r1(p.x)},${r1(p.y)})"><path class="tent" d="M0,-8 L7,4 L-7,4 Z"/><text x="${side * 13}" y="4" text-anchor="${side < 0 ? 'end' : 'start'}">${label}</text></g>`);
      const el = campsG.lastElementChild;
      const text = el.querySelector('text');
      const tw = text.getComputedTextLength();
      // keep labels on screen: flip to the other side of the tent if they'd run off an edge
      if (side < 0 && p.x - 13 - tw < 6) { text.setAttribute('x', '13'); text.setAttribute('text-anchor', 'start'); }
      else if (side > 0 && p.x + 13 + tw > W - 6) { text.setAttribute('x', '-13'); text.setAttribute('text-anchor', 'end'); }
      return { f, el };
    });

    // the death zone line
    const pz = trail.getPointAtLength(trailLen * frac(DEATH));
    const x1 = cx - halfW * 1.1, x2 = cx + halfW * (desktop ? 1.15 : 0.95);
    svg.querySelector('#dzLine').innerHTML =
      `<line x1="${r1(x1)}" x2="${r1(x2)}" y1="${r1(pz.y)}" y2="${r1(pz.y)}"/><text x="${r1(x2)}" y="${r1(pz.y - 7)}" text-anchor="end">DEATH ZONE · 8,000 M</text>`;
  }

  // ---------- progress ----------
  function apply(f) {
    if (!trail) return;
    const p = trail.getPointAtLength(trailLen * f);
    climber.setAttribute('transform', `translate(${r1(p.x)},${r1(p.y)})`);
    trailDone.style.strokeDashoffset = r1(trailLen * (1 - f));
    const alt = BASE + f * (TOP - BASE);
    const txt = f >= 0.999 ? 'SUMMIT · 8,849 M' : f <= 0.001 ? 'BASE CAMP · 5,364 M' : `${fmt(alt)} M`;
    if (pillText.textContent !== txt) {
      pillText.textContent = txt;
      pillRect.setAttribute('width', r1(pillText.getComputedTextLength() + 20));
    }
    campEls.forEach((c) => c.el.classList.toggle('reached', f + 1e-6 >= c.f));
    sceneEl.classList.toggle('in-dz', alt >= DEATH && f < 0.999);
    sceneEl.classList.toggle('summited', f >= 0.999);
  }

  function setProgress(f, opts = {}) {
    target = Math.max(0, Math.min(1, f));
    if (opts.instant || reduce || !trail) { shown = target; apply(shown); return; }
    animFrom = shown;
    animStart = performance.now();
    if (!animating) { animating = true; requestAnimationFrame(step); }
  }
  function step(now) {
    const t = Math.min(1, (now - animStart) / 1400);
    const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    shown = animFrom + (target - animFrom) * e;
    apply(shown);
    if (t < 1) requestAnimationFrame(step);
    else { animating = false; shown = target; apply(shown); }
  }

  // ---------- weather ----------
  const snow = { cv: null, ctx: null, flakes: [], dpr: 1, inten: 0.35, wind: 0.6 };
  function sizeSnow() {
    const cv = $('#snow');
    snow.cv = cv;
    snow.ctx = cv.getContext('2d');
    snow.dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(W * snow.dpr);
    cv.height = Math.round(H * snow.dpr);
    const max = Math.min(700, Math.round((W * H) / 3800));
    snow.flakes = Array.from({ length: max }, () => ({
      x: Math.random() * W, y: Math.random() * H, r: 0.7 + Math.random() * Math.random() * 2.2,
      z: 0.35 + Math.random() * 0.65, ph: Math.random() * 6.28, sw: 0.4 + Math.random(),
    }));
  }
  function snowLoop(now) {
    const { ctx, flakes, dpr } = snow;
    const alt = BASE + shown * (TOP - BASE);
    const top = shown >= 0.999, dz = alt >= DEATH && !top;
    const tI = top ? 0.08 : dz ? 1 : 0.22 + shown * 0.3;
    const tW = top ? 0.1 : dz ? 3.4 : 0.45 + shown * 1.1;
    snow.inten += (tI - snow.inten) * 0.02;
    snow.wind += (tW - snow.wind) * 0.02;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const n = Math.floor(flakes.length * snow.inten);
    const gust = Math.sin(now / 2300) * 0.45 + Math.sin(now / 870) * 0.18;
    ctx.fillStyle = '#fff';
    ctx.globalAlpha = 0.75;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const f = flakes[i];
      f.y += (0.3 + f.z * 0.9) * (1 + snow.wind * 0.22);
      f.x += (snow.wind + gust) * f.z + Math.sin((now / 1000) * f.sw + f.ph) * 0.25;
      if (f.y > H + 6) { f.y = -6; f.x = Math.random() * W; }
      if (f.x > W + 6) f.x = -6; else if (f.x < -6) f.x = W + 6;
      const r = f.r * f.z;
      ctx.moveTo(f.x + r, f.y);
      ctx.arc(f.x, f.y, r, 0, Math.PI * 2);
    }
    ctx.fill();
    requestAnimationFrame(snowLoop);
  }

  // ---------- parallax ----------
  const par = { x: 0, y: 0, tx: 0, ty: 0 };
  function parLoop() {
    par.x += (par.tx - par.x) * 0.06;
    par.y += (par.ty - par.y) * 0.06;
    for (const [el, d] of layers) el.style.transform = `translate(${r1(-par.x * d * 36)}px, ${r1(-par.y * d * 12)}px)`;
    $('#bigQuote').style.transform = `translate(${r1(-par.x * 10)}px, ${r1(-par.y * 5)}px)`;
    requestAnimationFrame(parLoop);
  }

  // ---------- shooting stars ----------
  function shoot() {
    if (phase === 'night' && !document.hidden) {
      const el = $('#skyArt .shooting-wrap');
      if (el) {
        el.style.setProperty('--sx', r1(W * (0.35 + Math.random() * 0.6)) + 'px');
        el.style.setProperty('--sy', r1(H * Math.random() * 0.3) + 'px');
        el.classList.remove('go');
        void el.getBoundingClientRect();
        el.classList.add('go');
      }
    }
    setTimeout(shoot, 5000 + Math.random() * 9000);
  }

  // ---------- public ----------
  function autoPhase(d = new Date()) {
    const h = d.getHours();
    return h >= 5 && h < 8 ? 'dawn' : h >= 8 && h < 17 ? 'day' : h >= 17 && h < 20 ? 'dusk' : 'night';
  }
  function setPhase(p) {
    phase = p;
    document.documentElement.dataset.sky = p;
    positionLights();
  }

  let lastW = 0, lastH = 0, rt = 0;
  function onResize() {
    clearTimeout(rt);
    rt = setTimeout(() => {
      // Mobile browsers resize when the address bar slides; ignore small height-only changes.
      if (innerWidth === lastW && Math.abs(innerHeight - lastH) < 140) return;
      lastW = innerWidth; lastH = innerHeight;
      build();
    }, 120);
  }

  function init() {
    lastW = innerWidth; lastH = innerHeight;
    build();
    addEventListener('resize', onResize);
    addEventListener('load', () => { lastW = innerWidth; lastH = innerHeight; build(); });
    if (document.fonts) {
      document.fonts.ready.then(placeQuote);
      document.fonts.load('40px Anton').then(placeQuote).catch(() => {});
    }
    if (!reduce) {
      requestAnimationFrame(snowLoop);
      setTimeout(shoot, 3000);
      if (finePointer) {
        addEventListener('pointermove', (e) => { par.tx = e.clientX / W - 0.5; par.ty = e.clientY / H - 0.5; }, { passive: true });
        requestAnimationFrame(parLoop);
      }
    }
  }

  window.Scene = { init, setProgress, setPhase, autoPhase, relayout: build };
})();
