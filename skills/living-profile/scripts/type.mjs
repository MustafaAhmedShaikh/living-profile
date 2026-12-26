// Turns text into SVG outlines, so the artwork never depends on a font being installed.
import { readFileSync } from 'node:fs';
/** Characters the font could not draw, collected so the build can report them. */
export const missing = new Map();
const cache = new Map();
export function font(file) {
  if (cache.has(file)) return cache.get(file);
  const b = readFileSync(file), T = {};
  for (let i = 0, n = b.readUInt16BE(4); i < n; i++) {
    const o = 12 + i * 16; T[b.toString('latin1', o, o + 4)] = b.readUInt32BE(o + 8);
  }
  const upm = b.readUInt16BE(T.head + 18), long = b.readInt16BE(T.head + 50);
  const nh = b.readUInt16BE(T.hhea + 34);
  if (!T.glyf || !T.cmap) throw new Error(`${file} is not a TrueType (.ttf) font with outlines this tool can read.`);
  let sub = 0;
  for (let i = 0, n = b.readUInt16BE(T.cmap + 2); i < n; i++) {
    const o = T.cmap + 4 + i * 8, s = T.cmap + b.readUInt32BE(o + 4);
    if (b.readUInt16BE(s) === 4 && b.readUInt16BE(o) === 3) sub = s;
  }
  if (!sub) throw new Error(`${file} has no Unicode character map this tool can read.`);
  const seg = b.readUInt16BE(sub + 6) / 2;
  const gid = c => {
    for (let i = 0; i < seg; i++) {
      const end = b.readUInt16BE(sub + 14 + i * 2);
      if (c > end) continue;
      const st = b.readUInt16BE(sub + 16 + seg * 2 + i * 2); if (c < st) return 0;
      const d = b.readInt16BE(sub + 16 + seg * 4 + i * 2), rp = sub + 16 + seg * 6 + i * 2, r = b.readUInt16BE(rp);
      if (!r) return (c + d) & 65535;
      const g = b.readUInt16BE(rp + r + (c - st) * 2); return g ? (g + d) & 65535 : 0;
    }
    return 0;
  };
  const adv = g => b.readUInt16BE(T.hmtx + Math.min(g, nh - 1) * 4);
  const loc = g => long ? b.readUInt32BE(T.loca + g * 4) : b.readUInt16BE(T.loca + g * 2) * 2;
  const contours = g => {
    const s = loc(g), e = loc(g + 1); if (s === e) return [];
    let p = T.glyf + s; const nc = b.readInt16BE(p); p += 10;
    if (nc < 0) {
      const out = []; let fl;
      do {
        fl = b.readUInt16BE(p); const gi = b.readUInt16BE(p + 2); p += 4; let dx, dy, a = 1, bb = 0, c = 0, d = 1;
        if (fl & 1) { dx = b.readInt16BE(p); dy = b.readInt16BE(p + 2); p += 4; } else { dx = b.readInt8(p); dy = b.readInt8(p + 1); p += 2; }
        const f = () => { const v = b.readInt16BE(p) / 16384; p += 2; return v; };
        if (fl & 8) a = d = f(); else if (fl & 64) { a = f(); d = f(); } else if (fl & 128) { a = f(); bb = f(); c = f(); d = f(); }
        for (const k of contours(gi)) out.push(k.map(q => ({ x: a * q.x + c * q.y + dx, y: bb * q.x + d * q.y + dy, on: q.on })));
      } while (fl & 32);
      return out;
    }
    const ends = []; for (let i = 0; i < nc; i++, p += 2) ends.push(b.readUInt16BE(p));
    p += 2 + b.readUInt16BE(p); const n = ends[nc - 1] + 1, fl = [];
    while (fl.length < n) { const f = b[p++]; fl.push(f); if (f & 8) for (let r = b[p++]; r--;) fl.push(f); }
    const rd = (sh, sm) => { let v = 0; return fl.map(f => { if (f & sh) { const d = b[p++]; v += f & sm ? d : -d; } else if (!(f & sm)) { v += b.readInt16BE(p); p += 2; } return v; }); };
    const xs = rd(2, 16), ys = rd(4, 32), out = []; let i = 0;
    for (const e2 of ends) { const c = []; for (; i <= e2; i++) c.push({ x: xs[i], y: ys[i], on: fl[i] & 1 }); out.push(c); }
    return out;
  };
  const kern = new Map();
  if (T.kern && b.readUInt16BE(T.kern + 2) && (b.readUInt16BE(T.kern + 8) >> 8) === 0) {
    const n = b.readUInt16BE(T.kern + 10);
    for (let i = 0; i < n; i++) { const o = T.kern + 18 + i * 6; kern.set(b.readUInt32BE(o), b.readInt16BE(o + 4)); }
  }
  const f = { upm, gid, adv, contours, kern: (a, c) => kern.get(a * 65536 + c) || 0 };
  cache.set(file, f); return f;
}
const r = n => +n.toFixed(1);
/** Returns {d, w, glyphs:[{d,x,w}]} for text set at x,y (baseline). */
export function text(str, { f, size, x = 0, y = 0, track = 0, anchor = 'start' }) {
  const F = font(f), k = size / F.upm, ids = [...str].map(c => { const g = c.codePointAt(0) > 65535 ? 0 : F.gid(c.codePointAt(0)); if (!g) missing.set(c, str); return g; });
  let w = 0; const pos = ids.map((g, i) => { if (i) w += F.kern(ids[i - 1], g) * k + track; const at = w; w += F.adv(g) * k; return at; });
  const ox = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
  const glyphs = ids.map((g, i) => {
    const X = q => r(ox + pos[i] + q.x * k), Y = q => r(y - q.y * k); let d = '';
    for (const c of F.contours(g)) {
      const n = c.length; if (n < 2) continue; const mid = (a, b2) => ({ x: (a.x + b2.x) / 2, y: (a.y + b2.y) / 2, on: 1 });
      let s = c.findIndex(q => q.on), pts = s < 0 ? [mid(c[0], c[n - 1]), ...c] : [...c.slice(s), ...c.slice(0, s)];
      d += `M${X(pts[0])} ${Y(pts[0])}`; pts.push(pts[0]);
      for (let j = 1; j < pts.length; j++) {
        const q = pts[j]; if (q.on) { d += `L${X(q)} ${Y(q)}`; continue; }
        const nx = pts[j + 1] || pts[0], e = nx.on ? nx : mid(q, nx); d += `Q${X(q)} ${Y(q)} ${X(e)} ${Y(e)}`; if (nx.on) j++;
      }
      d += 'Z';
    }
    return { d, x: r(ox + pos[i]), w: r(F.adv(g) * k) };
  });
  return { d: glyphs.map(g => g.d).join(''), w: r(w), x: r(ox), glyphs };
}
