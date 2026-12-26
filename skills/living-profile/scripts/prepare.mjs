#!/usr/bin/env node
// node prepare.mjs <folder>            Cuts out <folder>/character/raw/*.png|jpg|webp and lines the poses up.
// node prepare.mjs <folder> --room X   Shrinks picture X into <folder>/room.webp for use as scene.image.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { basename, extname, join, resolve } from 'node:path';
import sharp from 'sharp';
import { POSES } from './config.mjs';
import { CH, CW, IW, PAD } from './kit.mjs';

sharp.cache(false); // otherwise Windows keeps the pictures locked after they are read
const median = a => a.sort((p, q) => p - q)[a.length >> 1];

/** Decodes a picture to RGBA, at most 1400 px tall. */
async function open(file) {
  const { data, info } = await sharp(readFileSync(file)).rotate().resize({ height: 1400, width: 1400, fit: 'inside', withoutEnlargement: true }).toColourspace('srgb').ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { d: data, w: info.width, h: info.height };
}

/** Fits a colour plane to the border, so soft gradients behind the character still count as plain. */
function backdrop({ d, w, h }) {
  const pts = [], add = (x, y) => { const i = (y * w + x) * 4; pts.push([x / w, y / h, d[i], d[i + 1], d[i + 2]]); };
  for (let k = 0; k < 160; k++) { const x = Math.floor(k / 160 * w), y = Math.floor(k / 160 * h * .6); for (const o of [2, 6]) { add(x, o); add(o, y); add(w - 1 - o, y); } }
  const med = [2, 3, 4].map(c => median(pts.map(p => p[c]))), off = p => Math.hypot(p[2] - med[0], p[3] - med[1], p[4] - med[2]);
  const keep = pts.filter(p => off(p) < 70); if (keep.length < pts.length * .6) return null;
  const plane = [2, 3, 4].map(c => {
    const M = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]];
    for (const p of keep) { const v = [1, p[0], p[1]]; for (let r = 0; r < 3; r++) { for (let q = 0; q < 3; q++) M[r][q] += v[r] * v[q]; M[r][3] += v[r] * p[c]; } }
    for (let i = 0; i < 3; i++) { const q = M[i][i] || 1e-9; M[i] = M[i].map(v => v / q); for (let r = 0; r < 3; r++) if (r !== i) { const f = M[r][i]; M[r] = M[r].map((v, k) => v - f * M[i][k]); } }
    return M.map(r => r[3]);
  });
  const at = (x, y) => plane.map(p => p[0] + p[1] * x / w + p[2] * y / h);
  const spread = keep.map(p => { const b = at(p[0] * w, p[1] * h); return Math.hypot(p[2] - b[0], p[3] - b[1], p[4] - b[2]); }).sort((a, b) => a - b)[Math.floor(keep.length * .95)];
  return { at, spread, chroma: Math.max(...med) - Math.min(...med), med };
}

/** Returns a function that takes the backdrop's tint off edge pixels. Only colours skin never has are touched, so warm backdrops are left alone. */
function spill([r, g, b], chroma) {
  if (chroma > 90 && g > r + 60 && g > b + 40) return (d, p) => { d[p + 1] = Math.min(d[p + 1], Math.max(d[p], d[p + 2])); };
  if (chroma > 90 && b > r + 60 && b > g + 40) return (d, p) => { d[p + 2] = Math.min(d[p + 2], Math.max(d[p], d[p + 1])); };
  if (r > g + 90 && b > g + 90) return (d, p) => { const extra = Math.min(d[p], d[p + 2]) - d[p + 1]; if (extra > 0) { d[p] -= extra; d[p + 2] -= extra; } };
  return () => {};
}

/** Makes a plain backdrop transparent, cleans the edge and drops stray specks. */
export function cutout(img, name = 'picture') {
  const { d, w, h } = img, N = w * h;
  let clear = 0; for (let x = 0; x < w; x++) if (d[(w * 2 + x) * 4 + 3] < 12) clear++;
  if (clear < w * .3) {
    const b = backdrop(img);
    if (!b || b.spread > 34) throw new Error(`${name}: the background is not one plain colour. Make the picture again on a flat green (#00B140) background, or remove the background first and save it as a transparent PNG.`);
    const tol = Math.max(30, b.spread * 1.6 + 16), dist = new Float32Array(N), out = new Uint8Array(N), q = [];
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { const c = b.at(x, y); dist[i] = Math.hypot(d[i * 4] - c[0], d[i * 4 + 1] - c[1], d[i * 4 + 2] - c[2]); }
    const push = i => { if (!out[i] && dist[i] < tol) { out[i] = 1; q.push(i); } };
    for (let x = 0; x < w; x++) push(x); for (let y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
    while (q.length) { const i = q.pop(), x = i % w; if (x) push(i - 1); if (x < w - 1) push(i + 1); if (i >= w) push(i - w); if (i < N - w) push(i + w); }
    if (b.chroma > 90) for (let i = 0; i < N; i++) if (dist[i] < tol * .8) out[i] = 1; // gaps between arm and body
    // Distance from the cleared area, in steps, for the soft band along the edge.
    const band = 5, near = new Uint8Array(N).fill(255); let edge = []; for (let i = 0; i < N; i++) if (out[i]) { near[i] = 0; edge.push(i); }
    for (let s = 1; s <= band; s++) { const next = []; for (const i of edge) { const x = i % w; for (const j of [x ? i - 1 : i, x < w - 1 ? i + 1 : i, i - w, i + w]) if (j >= 0 && j < N && near[j] === 255) { near[j] = s; next.push(j); } } edge = next; }
    const cleanse = spill(b.med, b.chroma);
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
      const p = i * 4; if (out[i]) { d[p + 3] = 0; continue; } if (near[i] === 255) continue;
      const a = near[i] <= 3 ? Math.min(1, Math.max(0, (dist[i] - tol * .6) / (tol * 1.7))) : 1, c = b.at(x, y);
      if (a < 1 && a > .04) for (let k = 0; k < 3; k++) d[p + k] = Math.min(255, Math.max(0, (d[p + k] - (1 - a) * c[k]) / a));
      cleanse(d, p);
      d[p + 3] = Math.round(a * 255);
    }
  }
  // Keep the largest shape and anything at least 2% of its size.
  const id = new Int32Array(N), size = [0]; let next = 0;
  for (let s = 0; s < N; s++) { if (id[s] || d[s * 4 + 3] < 20) continue; id[s] = ++next; size[next] = 0; const q = [s]; while (q.length) { const i = q.pop(), x = i % w; size[next]++; for (const j of [x ? i - 1 : i, x < w - 1 ? i + 1 : i, i - w, i + w]) if (j >= 0 && j < N && !id[j] && d[j * 4 + 3] >= 20) { id[j] = next; q.push(j); } } }
  const big = Math.max(...size); if (big < N * .04) throw new Error(`${name}: could not find a character in the picture.`);
  if (big > N * .97) throw new Error(`${name}: the background could not be separated from the character.`);
  for (let i = 0; i < N; i++) if (size[id[i]] < big * .02) d[i * 4 + 3] = 0;
  return img;
}

function box({ d, w, h }) {
  let x0 = w, x1 = 0, y0 = h, y1 = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 100) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return { x0, x1, y0, y1, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}

/** Finds the zoom and shift that put this pose's head on top of the base pose's head. */
function register(base, img, bb) {
  const lum = ({ d, w, h }) => { const o = new Float32Array(w * h); for (let i = 0; i < w * h; i++) { const a = d[i * 4 + 3] / 255; o[i] = a ? a * (90 + .299 * d[i * 4] + .587 * d[i * 4 + 1] + .114 * d[i * 4 + 2]) : 0; } return { o, w, h }; };
  const A = lum(base), B = lum(img), fx = img.w / base.w, x0 = bb.x0, x1 = bb.x1, y0 = Math.max(0, bb.y0 - 10), y1 = bb.y0 + bb.h * .5, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const score = (s, dx, dy, step) => { let t = 0, c = 0; for (let y = y0; y < y1; y += step) for (let x = x0; x < x1; x += step) { const u = Math.round(((x - cx) * s + cx + dx) * fx), v = Math.round(((y - cy) * s + cy + dy) * fx), b = u < 0 || v < 0 || u >= B.w || v >= B.h ? 0 : B.o[v * B.w + u]; t += Math.min(120, Math.abs(A.o[Math.round(y) * A.w + Math.round(x)] - b)); c++; } return t / c; };
  let best = [Infinity, 1, 0, 0]; const seek = (ss, R, d, step, [, s0, X, Y]) => { for (const s of ss) for (let dx = -R; dx <= R; dx += d) for (let dy = -R; dy <= R; dy += d) { const v = score(s0 * s, X + dx, Y + dy, step); if (v < best[0]) best = [v, s0 * s, X + dx, Y + dy]; } };
  const U = bb.h / 100; seek([.82, .87, .92, .96, 1, 1.04, 1.08, 1.14, 1.2], U * 14, U * 2, U * 2.5, [0, 1, 0, 0]); seek([.975, .9875, 1, 1.0125, 1.025], U * 2, U * .5, U * 1.4, best); seek([.995, 1, 1.005], U * .5, U * .12, U, best);
  return { fit: best[0], s: best[1], dx: best[2], dy: best[3], cx, cy, fx };
}

export async function prepare(dir, log = console.log) {
  const raw = join(dir, 'character', 'raw'); if (!existsSync(raw)) throw new Error(`Put the pictures in ${raw} first. At least base.png.`);
  const found = {}; for (const f of readdirSync(raw)) { const e = extname(f).toLowerCase(), k = basename(f, extname(f)).toLowerCase(); if (!['.png', '.jpg', '.jpeg', '.webp'].includes(e)) continue; if (POSES.includes(k)) found[k] = join(raw, f); else log(`Skipped ${f}: name it after a pose (${POSES.join(', ')}).`); }
  if (!found.base) throw new Error(`No base picture in ${raw}. Save the main picture as base.png.`);
  const base = cutout(await open(found.base), 'base'), bb = box(base);
  let bh = bb.h; if (bh > bb.w * 1.55) { bh = Math.round(bb.w * 1.3); log('The character is full length, so only the upper part is used.'); }
  if (bb.y0 < 3) log('Warning: the top of the head touches the edge of the picture. Leave some space above it.');
  const cutOff = img => [1, img.w - 2].some(x => { let c = 0; for (let y = 0; y < img.h * .8; y++) if (img.d[(y * img.w + x) * 4 + 3] > 100) c++; return c > img.h * .04; });
  const k = Math.min(CH * .97 / bh, CW * .98 / bb.w), left = bb.x0 + bb.w / 2 - IW / 2 / k, top = bb.y0 + bh - CH / k, made = [];
  for (const p of POSES) if (!found[p]) rmSync(join(dir, 'character', p + '.webp'), { force: true });
  for (const [name, file] of Object.entries(found)) {
    const img = name === 'base' ? base : cutout(await open(file), name), r = name === 'base' ? { s: 1, dx: 0, dy: 0, cx: 0, cy: 0, fx: 1, fit: 0 } : register(base, img, bb);
    // Canvas pixel -> base pixel -> this picture's pixel, sampled smoothly with premultiplied alpha.
    const o = Buffer.alloc(IW * CH * 4), z = r.s * r.fx / k, ss = Math.max(1, Math.round(z));
    const px = (x, y, c) => { if (x < 0 || y < 0 || x >= img.w || y >= img.h) return 0; const i = (y * img.w + x) * 4, a = img.d[i + 3] / 255; return c === 3 ? a : img.d[i + c] * a; };
    let bottomGap = 0, spillOver = 0; if (cutOff(img)) log(`Warning: ${name} is cut off at the side of its own picture, which will show as a straight edge. Make it again with more space around the arms.`);
    for (let Y = 0; Y < CH; Y++) for (let X = 0; X < IW; X++) {
      const acc = [0, 0, 0, 0];
      for (let a = 0; a < ss; a++) for (let b = 0; b < ss; b++) {
        const bx = left + (X + (a + .5) / ss) / k, by = top + (Y + (b + .5) / ss) / k, u = ((bx - r.cx) * r.s + r.cx + r.dx) * r.fx - .5, v = Math.min(((by - r.cy) * r.s + r.cy + r.dy) * r.fx - .5, Y > CH - 40 ? img.h - 1.001 : 1e9), i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j;
        for (let c = 0; c < 4; c++) acc[c] += (px(i, j, c) * (1 - f) + px(i + 1, j, c) * f) * (1 - g) + (px(i, j + 1, c) * (1 - f) + px(i + 1, j + 1, c) * f) * g;
      }
      const q = (Y * IW + X) * 4, A = acc[3]; if (A > .004) { for (let c = 0; c < 3; c++) o[q + c] = Math.min(255, acc[c] / A); o[q + 3] = Math.min(255, Math.round(A / ss / ss * 255)); }
      if (Y === CH - 30 && o[q + 3] > 100) bottomGap++; if ((X < 2 || X > IW - 3) && o[q + 3] > 100) spillOver++;
    }
    const out = join(dir, 'character', name + '.webp'); await sharp(o, { raw: { width: IW, height: CH, channels: 4 } }).webp({ quality: 84, alphaQuality: 90, effort: 6 }).toFile(out); made.push([name, o]);
    if (spillOver > 8 && !cutOff(img)) log(`Warning: an arm in ${name} reaches further than the page has room for. Make it again with the arm closer to the body.`);
    if (!bottomGap) log(`Warning: ${name} does not reach the bottom of the picture, so it may look like it floats.`);
    log(`${name.padEnd(10)} ready${r.fit > 34 ? `   Look closely: it does not match base well (difference ${Math.round(r.fit)}). The face or framing may have changed.` : ''}`);
  }
  // Contact sheet: half dark, half light, so leftover edges are easy to spot.
  const cols = Math.min(4, made.length), rows = Math.ceil(made.length / cols), tw = 400, th = 320, layers = [];
  for (let i = 0; i < made.length; i++) { const L = (i % cols) * tw, t = Math.floor(i / cols) * th; layers.push({ input: { create: { width: tw / 2, height: th, channels: 3, background: '#F4F1EA' } }, left: L + tw / 2, top: t }, { input: await sharp(made[i][1], { raw: { width: IW, height: CH, channels: 4 } }).resize(tw, th).png().toBuffer(), left: L, top: t }); }
  const sheet = join(dir, 'character', 'sheet.png'); await sharp({ create: { width: cols * tw, height: rows * th, channels: 3, background: '#17161B' } }).composite(layers).png().toFile(sheet);
  log(`Order on the sheet: ${made.map(q => q[0]).join(', ')}\nLook at ${sheet} before building.`);
}

if (process.argv[1] && import.meta.filename === resolve(process.argv[1])) {
  const [dir = '.', flag, pic] = process.argv.slice(2);
  try {
    if (flag === '--room') { if (!pic) throw new Error('Add the picture: --room picture.png'); mkdirSync(dir, { recursive: true }); const f = join(resolve(dir), 'room.webp'); await sharp(readFileSync(pic)).resize(1280, 780, { fit: 'cover' }).webp({ quality: 78 }).toFile(f); console.log(`Saved ${f}. Set "scene": { "image": "room.webp" } in profile.json.`); }
    else await prepare(resolve(dir));
  } catch (e) { console.error(e.message); process.exit(1); }
}
