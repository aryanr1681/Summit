#!/usr/bin/env node
// Generates every image in /images as hand-built SVG art:
//   images/quotes/NN-<id>.svg   one quote card per entry in js/quotes.js (1080x1350)
//   images/wallpapers/*.svg     the main summit quote as phone + desktop wallpapers
//   images/icons/icon.svg       app icon
// Run:  node tools/make-images.mjs
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'js/quotes.js'), 'utf8'), sandbox);
const QUOTES = sandbox.window.SUMMIT_QUOTES;

const FONTS = {
  display: `Impact, Anton, 'DIN Condensed', 'Avenir Next Condensed', 'Arial Narrow', sans-serif`,
  serif: `Georgia, 'Times New Roman', serif`,
  sans: `'Helvetica Neue', Helvetica, Arial, sans-serif`,
};
const CHAR_W = { display: 0.5, serif: 0.5 }; // average advance per char, in em (conservative)
const LINE_H = { display: 1.02, serif: 1.24 };

// The main quote gets a hand-set layout.
const SPECIAL_LINES = {
  summit: [['Either you reach', 1], ['the summit', 1.72], ['or you die trying', 1], ['to reach it.', 1]],
};

// ---------- utils ----------
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hashStr(s) {
  let h = 2166136261;
  for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
const r1 = (n) => Math.round(n * 10) / 10;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const pathOf = (pts, close = true) => 'M' + pts.map(([x, y]) => `${r1(x)},${r1(y)}`).join(' L') + (close ? ' Z' : '');

// Midpoint displacement between control points (control points are preserved).
function displace(R, pts, amp, iters, rough = 0.55, xJitter = 0.14) {
  let d = amp;
  for (let i = 0; i < iters; i++) {
    const out = [pts[0]];
    for (let j = 1; j < pts.length; j++) {
      const [x0, y0] = pts[j - 1];
      const [x1, y1] = pts[j];
      out.push([(x0 + x1) / 2 + (R() - 0.5) * Math.abs(x1 - x0) * xJitter, (y0 + y1) / 2 + (R() - 0.5) * d], pts[j]);
    }
    pts = out;
    d *= rough;
  }
  return pts;
}

// A mountain range silhouette across the full width. peaks: [[xFraction, y], ...]
function range(R, W, H, { base, peaks, amp, iters = 7, rough = 0.52 }) {
  const ctrl = [[-20, base]];
  peaks.forEach(([xf, y], i) => {
    if (i > 0) {
      const [pxf, py] = peaks[i - 1];
      const low = Math.max(py, y);
      ctrl.push([((pxf + xf) / 2) * W, low + (base - low) * (0.3 + R() * 0.3)]);
    }
    ctrl.push([xf * W, y]);
  });
  ctrl.push([W + 20, base]);
  const pts = displace(R, ctrl, amp, iters, rough);
  return `M-20,${r1(H + 20)} ` + pts.map(([x, y]) => `L${r1(x)},${r1(y)}`).join(' ') + ` L${W + 20},${r1(H + 20)} Z`;
}

// A big single peak with a lit face, a shadow face and a snow cap.
function peakShape(R, { cx, top, base, halfW, skew = 0.12, snow = 0.32 }) {
  const h = base - top;
  const S = [cx, top];
  const BL = [cx - halfW, base];
  const BR = [cx + halfW * (1 + skew), base];
  const shL = [cx - halfW * (0.42 + R() * 0.14), top + h * (0.3 + R() * 0.12)];
  const shR = [cx + halfW * (0.38 + R() * 0.14), top + h * (0.24 + R() * 0.14)];
  const amp = h * 0.07;
  const clamp = ([x, y]) => [x, Math.max(y, top)];
  const left = displace(R, [BL, shL, S], amp, 5).map(clamp);
  const right = displace(R, [S, shR, BR], amp, 5).map(clamp);
  const split = displace(R, [S, [cx + halfW * 0.06, top + h * 0.42], [cx + halfW * (0.1 + R() * 0.12), base]], amp * 0.45, 4).map(clamp);
  const outline = [...left, ...right.slice(1)];
  const lit = [...left, ...split.slice(1)];
  const snowY = top + h * (snow + R() * 0.06);
  const snowPts = [];
  const n = 18;
  for (let i = 0; i <= n; i++) {
    const x = cx - halfW * 1.15 + (halfW * 2.45 * i) / n;
    const finger = i % 2 === 0 ? 0.03 + R() * 0.15 : -(R() * 0.05);
    const tilt = ((x - cx) / halfW) * 0.06; // snow sits lower on the right (shadow) side
    snowPts.push([x, snowY + h * (finger + tilt)]);
  }
  const snowPoly = [[cx - halfW * 1.3, top - 60], ...snowPts, [cx + halfW * 1.5, top - 60]];
  return { outline: pathOf(outline), lit: pathOf(lit), snow: pathOf(snowPoly), summit: S, left, right };
}

function mountain(id, shape, c) {
  return `
  <clipPath id="${id}-o"><path d="${shape.outline}"/></clipPath>
  <clipPath id="${id}-l"><path d="${shape.lit}"/></clipPath>
  <path d="${shape.outline}" fill="${c.shadow}"/>
  <path d="${shape.lit}" fill="${c.lit}"/>
  <g clip-path="url(#${id}-o)">
    <path d="${shape.snow}" fill="${c.snowShadow}"/>
    <g clip-path="url(#${id}-l)"><path d="${shape.snow}" fill="${c.snowLit}"/></g>
  </g>`;
}

// ---------- text ----------
function wrap(text, max) {
  const lines = [];
  let cur = '';
  for (const w of text.split(/\s+/)) {
    if (!cur) cur = w;
    else if ((cur + ' ' + w).length <= max) cur += ' ' + w;
    else { lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines;
}
function balancedWrap(text, max) {
  const k = wrap(text, max).length;
  let best = max;
  for (let m = max - 1; m > 4; m--) {
    if (wrap(text, m).length !== k) break;
    best = m;
  }
  return wrap(text, best);
}

function layoutText(q, { maxWidth, maxHeight, font, fsMax, fsMin = 40, upper }) {
  const cw = CHAR_W[font];
  const lh = LINE_H[font];
  const special = SPECIAL_LINES[q.id];
  if (special) {
    const lines = special.map(([t, s]) => ({ text: upper ? t.toUpperCase() : t, scale: s }));
    let fs = Math.min(fsMax * 1.2, ...lines.map((l) => maxWidth / (l.text.length * cw * l.scale)));
    const hFit = maxHeight / lines.reduce((a, l) => a + l.scale * lh, 0);
    fs = Math.min(fs, hFit);
    return { fs, lines, lh };
  }
  const text = upper ? q.text.toUpperCase() : q.text;
  for (let fs = fsMax; fs >= fsMin; fs -= 2) {
    const maxChars = Math.floor(maxWidth / (fs * cw));
    const lines = balancedWrap(text, maxChars);
    if (lines.some((l) => l.length > maxChars)) continue;
    if (lines.length * fs * lh <= maxHeight) return { fs, lines: lines.map((t) => ({ text: t, scale: 1 })), lh };
  }
  const lines = balancedWrap(text, Math.floor(maxWidth / (fsMin * cw)));
  return { fs: fsMin, lines: lines.map((t) => ({ text: t, scale: 1 })), lh };
}

function quoteText(q, st, W, H, { maxWidth = W * 0.84, fsMax } = {}) {
  const [y0, y1] = st.region;
  const s = Math.min(W, H) / 1080;
  const authorFs = 30 * s;
  const hasAuthor = !!q.author;
  const authorBlock = hasAuthor ? authorFs * 2.4 + (q.note ? authorFs * 1.3 : 0) : 0;
  const { fs, lines, lh } = layoutText(q, {
    maxWidth, maxHeight: y1 - y0 - authorBlock, font: st.font, upper: st.upper,
    fsMax: fsMax ?? (st.font === 'serif' ? 104 : 170) * s, fsMin: 36 * s,
  });
  const textH = lines.reduce((a, l) => a + fs * l.scale * lh, 0);
  let y = y0 + (y1 - y0 - textH - authorBlock) / 2;
  const em = new Set((q.em || []).map((w) => w.toLowerCase()));
  const cx = st.textX ?? W / 2;
  const out = [];
  for (const l of lines) {
    const size = fs * l.scale;
    const baseline = y + size * (st.font === 'serif' ? 0.86 : lh * 0.5 + 0.36);
    const words = l.text.split(' ').map((w) => {
      const hit = em.has(w.toLowerCase()) || (SPECIAL_LINES[q.id] && l.scale > 1);
      return hit ? `<tspan fill="${st.accent}">${esc(w)}</tspan>` : esc(w);
    });
    out.push(`<text x="${r1(cx)}" y="${r1(baseline)}" font-size="${r1(size)}">${words.join(' ')}</text>`);
    y += size * lh;
  }
  let author = '';
  if (hasAuthor) {
    const ay = y + authorFs * 1.9;
    author = `<text x="${r1(cx)}" y="${r1(ay)}" font-family="${FONTS.sans}" font-size="${r1(authorFs)}" font-weight="700" letter-spacing="${r1(authorFs * 0.22)}" fill="${st.authorColor}">— ${esc(q.author.toUpperCase())}</text>`;
    if (q.note) author += `<text x="${r1(cx)}" y="${r1(ay + authorFs * 1.35)}" font-family="${FONTS.serif}" font-style="italic" font-size="${r1(authorFs * 0.85)}" fill="${st.authorColor}">${esc(q.note)}</text>`;
  }
  const family = FONTS[st.font];
  const shadow = st.shadow ? ` filter="url(#ts)"` : '';
  return `
  <g font-family="${family}" fill="${st.color}" text-anchor="middle"${st.font === 'display' ? ' letter-spacing="1"' : ''}${shadow}>${out.join('')}</g>
  <g text-anchor="middle">${author}</g>`;
}

// ---------- styles ----------
const STYLES = {
  alpenglow(R, W, H) {
    const s = Math.min(W, H) / 1080;
    const sx = W * (0.3 + R() * 0.4), sy = H * 0.68;
    return {
      art: `
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#151840"/><stop offset=".42" stop-color="#583273"/><stop offset=".7" stop-color="#d9688a"/><stop offset="1" stop-color="#f8b47a"/></linearGradient>
    <radialGradient id="glow"><stop offset="0" stop-color="#ffe7c2" stop-opacity=".95"/><stop offset=".35" stop-color="#ffb98a" stop-opacity=".4"/><stop offset="1" stop-color="#ff9a7a" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#sky)"/>
  <circle cx="${r1(sx)}" cy="${r1(sy)}" r="${r1(420 * s)}" fill="url(#glow)"/>
  <circle cx="${r1(sx)}" cy="${r1(sy)}" r="${r1(78 * s)}" fill="#fff0d6"/>
  <path d="${range(R, W, H, { base: H * 0.82, peaks: [[0.1, H * 0.67], [0.4, H * 0.71], [0.76, H * 0.65], [0.98, H * 0.7]], amp: H * 0.03 })}" fill="#a35d86" opacity=".9"/>
  ${mountain('pk', peakShape(R, { cx: W * 0.57, top: H * 0.6, base: H * 1.02, halfW: Math.min(W * 0.5, H * 0.42) }), { lit: '#c27391', shadow: '#6e3f72', snowLit: '#ffe2d4', snowShadow: '#d398b1' })}
  <path d="${range(R, W, H, { base: H * 0.97, peaks: [[0.05, H * 0.85], [0.3, H * 0.89], [0.88, H * 0.86]], amp: H * 0.025 })}" fill="#3b2149"/>
  <path d="${range(R, W, H, { base: H, peaks: [[0.2, H * 0.94], [0.62, H * 0.96], [0.95, H * 0.93]], amp: H * 0.018 })}" fill="#1c1029"/>`,
      color: '#ffffff', accent: '#ffc46b', authorColor: 'rgba(255,255,255,.82)',
      region: [H * 0.08, H * 0.57], font: 'display', upper: true, shadow: true,
    };
  },

  night(R, W, H) {
    const s = Math.min(W, H) / 1080;
    const stars = Array.from({ length: Math.round(240 * (W * H) / (1080 * 1350)) }, () =>
      `<circle cx="${r1(R() * W)}" cy="${r1(Math.pow(R(), 1.3) * H * 0.78)}" r="${r1((0.6 + R() * R() * 2.4) * s)}" opacity="${r1(0.25 + R() * 0.75)}"/>`).join('');
    const mx = W * (0.8 + R() * 0.06), my = H * 0.6;
    return {
      art: `
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#03050f"/><stop offset=".55" stop-color="#0b1838"/><stop offset="1" stop-color="#1f3566"/></linearGradient>
    <radialGradient id="mg"><stop offset="0" stop-color="#dfe8ff" stop-opacity=".35"/><stop offset="1" stop-color="#dfe8ff" stop-opacity="0"/></radialGradient>
    <linearGradient id="milky" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9fb4ff" stop-opacity="0"/><stop offset=".5" stop-color="#c9d4ff" stop-opacity=".09"/><stop offset="1" stop-color="#9fb4ff" stop-opacity="0"/></linearGradient>
    <mask id="cres"><rect width="${W}" height="${H}" fill="#fff"/><circle cx="${r1(mx + 26 * s)}" cy="${r1(my - 16 * s)}" r="${r1(58 * s)}" fill="#000"/></mask>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#sky)"/>
  <rect x="${-W * 0.2}" y="${H * 0.28}" width="${W * 1.4}" height="${H * 0.16}" fill="url(#milky)" transform="rotate(-24 ${W / 2} ${H * 0.36})"/>
  <g fill="#fff">${stars}</g>
  <circle cx="${r1(mx)}" cy="${r1(my)}" r="${r1(190 * s)}" fill="url(#mg)"/>
  <circle cx="${r1(mx)}" cy="${r1(my)}" r="${r1(62 * s)}" fill="#f5f1e3" mask="url(#cres)"/>
  <path d="${range(R, W, H, { base: H * 0.84, peaks: [[0.12, H * 0.68], [0.45, H * 0.72], [0.82, H * 0.66]], amp: H * 0.03 })}" fill="#1b2a55"/>
  ${mountain('pk', peakShape(R, { cx: W * 0.44, top: H * 0.61, base: H * 1.02, halfW: Math.min(W * 0.5, H * 0.42) }), { lit: '#3a4f84', shadow: '#1e2c56', snowLit: '#e3ecff', snowShadow: '#8fa4d8' })}
  <path d="${range(R, W, H, { base: H * 0.97, peaks: [[0.1, H * 0.88], [0.7, H * 0.85], [0.97, H * 0.89]], amp: H * 0.025 })}" fill="#0e1734"/>
  <path d="${range(R, W, H, { base: H, peaks: [[0.3, H * 0.95], [0.8, H * 0.94]], amp: H * 0.018 })}" fill="#060b1d"/>`,
      color: '#ffffff', accent: '#9ad7ff', authorColor: 'rgba(225,235,255,.8)',
      region: [H * 0.1, H * 0.58], font: 'display', upper: true, shadow: true,
    };
  },

  topo(R, W, H) {
    const s = Math.min(W, H) / 1080;
    const rings = (cx, cy, count, ph, startR, accentIdx) => {
      let out = '';
      for (let i = 0; i < count; i++) {
        const r = (startR + i * 40) * s;
        const pts = [];
        for (let k = 0; k <= 120; k++) {
          const t = (k / 120) * Math.PI * 2;
          const rr = r * (1 + 0.15 * Math.sin(3 * t + ph[0] + i * 0.06) + 0.08 * Math.sin(5 * t + ph[1] - i * 0.05) + 0.04 * Math.sin(8 * t + ph[2] + i * 0.03));
          pts.push([cx + rr * Math.cos(t), cy + rr * Math.sin(t) * 0.82]);
        }
        const major = i % 5 === 4;
        const color = i === accentIdx ? '#ff7a2e' : major ? '#3c4d5a' : '#212c35';
        out += `<path d="${pathOf(pts)}" fill="none" stroke="${color}" stroke-width="${r1((i === accentIdx ? 3 : major ? 2.6 : 1.6) * s)}"/>`;
      }
      return out;
    };
    const cx = W * (0.62 + R() * 0.16), cy = H * (0.7 + R() * 0.1);
    const ph = [R() * 6.28, R() * 6.28, R() * 6.28];
    const ph2 = [R() * 6.28, R() * 6.28, R() * 6.28];
    return {
      art: `
  <defs><radialGradient id="veil" cx=".5" cy=".36" r=".55"><stop offset="0" stop-color="#0e1318" stop-opacity=".92"/><stop offset=".7" stop-color="#0e1318" stop-opacity=".55"/><stop offset="1" stop-color="#0e1318" stop-opacity="0"/></radialGradient></defs>
  <rect width="${W}" height="${H}" fill="#0e1318"/>
  ${rings(cx, cy, 30, ph, 26, 2)}
  ${rings(W * 0.06, H * 0.1, 14, ph2, 40, -1)}
  <rect width="${W}" height="${H}" fill="url(#veil)"/>
  <path d="M${r1(cx)},${r1(cy - 18 * s)} l${r1(15 * s)},${r1(26 * s)} h${r1(-30 * s)} Z" fill="#ff7a2e"/>
  <text x="${r1(cx)}" y="${r1(cy + 44 * s)}" text-anchor="middle" font-family="${FONTS.sans}" font-weight="700" font-size="${r1(22 * s)}" letter-spacing="${r1(3 * s)}" fill="#ff7a2e">8,849 M</text>`,
      color: '#f1ece6', accent: '#ff7a2e', authorColor: 'rgba(241,236,230,.7)',
      region: [H * 0.1, H * 0.6], font: 'display', upper: true,
    };
  },

  paper(R, W, H) {
    const s = Math.min(W, H) / 1080;
    const px = 0.66, py = H * 0.66;
    const sunX = W * 0.8, sunY = H * 0.7;
    const baseY = H * 0.98;
    return {
      art: `
  <defs><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="table" tableValues="0 .09"/></feComponentTransfer></filter></defs>
  <rect width="${W}" height="${H}" fill="#f3eee4"/>
  <rect width="${W}" height="${H}" filter="url(#grain)"/>
  <circle cx="${r1(sunX)}" cy="${r1(sunY)}" r="${r1(115 * s)}" fill="#e8590c"/>
  <path d="${range(R, W, H, { base: H * 0.9, peaks: [[0.18, H * 0.73], [0.42, H * 0.76], [0.92, H * 0.71]], amp: H * 0.025 })}" fill="#ebe4d6" stroke="#1d1a17" stroke-opacity=".35" stroke-width="${r1(3 * s)}"/>
  <path d="${range(R, W, H, { base: baseY, peaks: [[0.08, H * 0.86], [px, py], [0.98, H * 0.84]], amp: H * 0.02, iters: 6 })}" fill="#f3eee4" stroke="#1d1a17" stroke-width="${r1(5 * s)}" stroke-linejoin="round"/>
  <path d="M${r1(px * W)},${r1(py)} v${r1(-62 * s)}" stroke="#1d1a17" stroke-width="${r1(4 * s)}"/>
  <path d="M${r1(px * W)},${r1(py - 62 * s)} l${r1(40 * s)},${r1(12 * s)} l${r1(-40 * s)},${r1(12 * s)} Z" fill="#e8590c"/>`,
      color: '#1d1a17', accent: '#e8590c', authorColor: 'rgba(29,26,23,.72)',
      region: [H * 0.09, H * 0.6], font: 'serif', upper: false,
    };
  },

  storm(R, W, H) {
    const s = Math.min(W, H) / 1080;
    const streaks = (n, op) => Array.from({ length: n }, () => {
      const x = R() * W * 1.1 - W * 0.1, y = R() * H, len = (12 + R() * 46) * s;
      return `<path d="M${r1(x)},${r1(y)} l${r1(len * 0.5)},${r1(len)}" stroke-opacity="${r1(0.05 + R() * op)}" stroke-width="${r1((1 + R() * 2.4) * s)}"/>`;
    }).join('');
    return {
      art: `
  <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#101217"/><stop offset=".6" stop-color="#232833"/><stop offset="1" stop-color="#363d4b"/></linearGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#sky)"/>
  <g stroke="#fff" stroke-linecap="round">${streaks(Math.round(260 * (W * H) / (1080 * 1350)), 0.22)}</g>
  <path d="${range(R, W, H, { base: H * 0.84, peaks: [[0.15, H * 0.66], [0.5, H * 0.7], [0.86, H * 0.64]], amp: H * 0.035, rough: 0.58 })}" fill="#2b313d"/>
  ${mountain('pk', peakShape(R, { cx: W * 0.5, top: H * 0.6, base: H * 1.02, halfW: Math.min(W * 0.46, H * 0.4), skew: 0.2 }), { lit: '#4a5262', shadow: '#1f232c', snowLit: '#e8ebf1', snowShadow: '#99a1b2' })}
  <path d="${range(R, W, H, { base: H, peaks: [[0.1, H * 0.89], [0.45, H * 0.93], [0.9, H * 0.87]], amp: H * 0.025, rough: 0.6 })}" fill="#0b0c10"/>
  <g stroke="#fff" stroke-linecap="round">${streaks(Math.round(70 * (W * H) / (1080 * 1350)), 0.3)}</g>`,
      color: '#f5f5f5', accent: '#ff7a2e', authorColor: 'rgba(245,245,245,.72)',
      region: [H * 0.08, H * 0.56], font: 'display', upper: true, shadow: true,
    };
  },

  sunburst(R, W, H) {
    const s = Math.min(W, H) / 1080;
    const cx = W * 0.5, cy = H * 0.8, big = Math.max(W, H) * 2;
    let rays = '';
    const n = 32;
    for (let i = 0; i < n; i += 2) {
      const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2;
      rays += `<path d="M${r1(cx)},${r1(cy)} L${r1(cx + big * Math.cos(a0))},${r1(cy + big * Math.sin(a0))} L${r1(cx + big * Math.cos(a1))},${r1(cy + big * Math.sin(a1))} Z"/>`;
    }
    return {
      art: `
  <defs><radialGradient id="bg" cx="${r1(cx / W)}" cy="${r1(cy / H)}" r="1" gradientUnits="objectBoundingBox"><stop offset="0" stop-color="#ffe08a"/><stop offset=".35" stop-color="#ffa24a"/><stop offset=".8" stop-color="#e8590c"/></radialGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <g fill="#fff" opacity=".09">${rays}</g>
  <circle cx="${r1(cx)}" cy="${r1(cy - 40 * s)}" r="${r1(120 * s)}" fill="#fff3c4" opacity=".95"/>
  ${mountain('pk', peakShape(R, { cx: W * 0.42, top: H * 0.64, base: H * 1.02, halfW: Math.min(W * 0.44, H * 0.38) }), { lit: '#2b2622', shadow: '#1d1a17', snowLit: '#fff6e8', snowShadow: '#d6c3a6' })}
  <path d="${range(R, W, H, { base: H, peaks: [[0.08, H * 0.88], [0.78, H * 0.8], [1, H * 0.86]], amp: H * 0.025 })}" fill="#1d1a17"/>`,
      color: '#1d1a17', accent: '#ffffff', authorColor: 'rgba(29,26,23,.75)',
      region: [H * 0.08, H * 0.56], font: 'display', upper: true,
    };
  },

  day(R, W, H) {
    const s = Math.min(W, H) / 1080;
    const cloud = (x, y, k) => `<g fill="#fff" opacity=".9">
      <ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(120 * k)}" ry="${r1(34 * k)}"/>
      <circle cx="${r1(x - 40 * k)}" cy="${r1(y - 22 * k)}" r="${r1(42 * k)}"/>
      <circle cx="${r1(x + 22 * k)}" cy="${r1(y - 38 * k)}" r="${r1(54 * k)}"/>
      <circle cx="${r1(x + 76 * k)}" cy="${r1(y - 14 * k)}" r="${r1(34 * k)}"/></g>`;
    return {
      art: `
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a67c9"/><stop offset=".55" stop-color="#6aa8ea"/><stop offset="1" stop-color="#d8ecfb"/></linearGradient>
    <radialGradient id="sg"><stop offset="0" stop-color="#fffbe6" stop-opacity=".9"/><stop offset="1" stop-color="#fffbe6" stop-opacity="0"/></radialGradient>
    <linearGradient id="mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#sky)"/>
  <circle cx="${r1(W * 0.16)}" cy="${r1(H * 0.63)}" r="${r1(260 * s)}" fill="url(#sg)"/>
  <circle cx="${r1(W * 0.16)}" cy="${r1(H * 0.63)}" r="${r1(56 * s)}" fill="#fffbea"/>
  ${cloud(W * 0.34, H * 0.665, s * 0.8)}
  <path d="${range(R, W, H, { base: H * 0.84, peaks: [[0.1, H * 0.69], [0.38, H * 0.72], [0.9, H * 0.67]], amp: H * 0.03 })}" fill="#9fbadb"/>
  ${mountain('pk', peakShape(R, { cx: W * 0.6, top: H * 0.6, base: H * 1.02, halfW: Math.min(W * 0.48, H * 0.4) }), { lit: '#8ea3c0', shadow: '#566c8f', snowLit: '#ffffff', snowShadow: '#cbd8ea' })}
  <rect y="${r1(H * 0.8)}" width="${W}" height="${r1(H * 0.12)}" fill="url(#mist)"/>
  ${cloud(W * 0.86, H * 0.78, s * 0.7)}
  <path d="${range(R, W, H, { base: H, peaks: [[0.15, H * 0.9], [0.5, H * 0.93], [0.92, H * 0.89]], amp: H * 0.02 })}" fill="#2c4163"/>`,
      color: '#ffffff', accent: '#ffd166', authorColor: 'rgba(255,255,255,.88)',
      region: [H * 0.08, H * 0.56], font: 'display', upper: true, shadow: true,
    };
  },
};

function svgDoc(W, H, body, title) {
  const s = Math.min(W, H) / 1080;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <title>${esc(title)}</title>
  <defs><filter id="ts" x="-10%" y="-20%" width="120%" height="140%"><feDropShadow dx="0" dy="${r1(4 * s)}" stdDeviation="${r1(12 * s)}" flood-color="#000" flood-opacity=".38"/></filter></defs>
  ${body}
</svg>
`;
}

function card(q, W, H, opts = {}) {
  const R = mulberry32(hashStr(q.id + ':' + W + 'x' + H));
  const st = STYLES[opts.style || q.style](R, W, H);
  if (opts.region) st.region = opts.region(H);
  const title = q.author ? `${q.text} — ${q.author}` : q.text;
  return svgDoc(W, H, st.art + quoteText(q, st, W, H, opts), title);
}

function icon() {
  const W = 512, H = 512;
  const R = mulberry32(hashStr('icon'));
  const shape = peakShape(R, { cx: 256, top: 128, base: 560, halfW: 300, skew: 0.05, snow: 0.3 });
  const [fx, fy] = shape.summit;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1233"/><stop offset=".6" stop-color="#3b2a66"/><stop offset="1" stop-color="#e0708a"/></linearGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#sky)"/>
  ${mountain('ic', shape, { lit: '#4b4a86', shadow: '#24224f', snowLit: '#ffffff', snowShadow: '#b8c0e6' })}
  <path d="M${fx},${fy} v-74" stroke="#fff" stroke-width="7" stroke-linecap="round"/>
  <path d="M${fx + 2},${fy - 74} l52,16 l-52,16 Z" fill="#ff7a2e"/>
</svg>
`;
}

// ---------- write ----------
const outQ = path.join(ROOT, 'images/quotes');
fs.rmSync(outQ, { recursive: true, force: true });
fs.mkdirSync(outQ, { recursive: true });
for (const q of QUOTES) fs.writeFileSync(path.join(ROOT, q.img), card(q, 1080, 1350));

const main = QUOTES.find((q) => q.id === 'summit');
fs.mkdirSync(path.join(ROOT, 'images/wallpapers'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'images/wallpapers/summit-phone.svg'), card(main, 1080, 1920, { region: (H) => [H * 0.12, H * 0.55] }));
fs.writeFileSync(path.join(ROOT, 'images/wallpapers/summit-desktop.svg'), card(main, 2560, 1440, { region: (H) => [H * 0.07, H * 0.56], maxWidth: 2560 * 0.62 }));
fs.mkdirSync(path.join(ROOT, 'images/icons'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'images/icons/icon.svg'), icon());
console.log(`wrote ${QUOTES.length} quote cards, 2 wallpapers, 1 icon`);
