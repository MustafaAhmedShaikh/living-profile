// The opening: a name spelled in cells, like a contribution graph, and a scene that starts as cells and turns real.
import { fonts, n, rng } from './kit.mjs';
import { pixels } from './raster.mjs';
import { mix } from './config.mjs';
import { text } from './type.mjs';

const G = {}; // five by seven letters, row by row
for (const line of `A 01110 10001 10001 11111 10001 10001 10001|B 11110 10001 10001 11110 10001 10001 11110|C 01111 10000 10000 10000 10000 10000 01111|D 11110 10001 10001 10001 10001 10001 11110|E 11111 10000 10000 11110 10000 10000 11111|F 11111 10000 10000 11110 10000 10000 10000|G 01111 10000 10000 10011 10001 10001 01111|H 10001 10001 10001 11111 10001 10001 10001|I 111 010 010 010 010 010 111|J 00111 00001 00001 00001 00001 10001 01110|K 10001 10010 10100 11000 10100 10010 10001|L 10000 10000 10000 10000 10000 10000 11111|M 10001 11011 10101 10101 10001 10001 10001|N 10001 11001 10101 10101 10011 10001 10001|O 01110 10001 10001 10001 10001 10001 01110|P 11110 10001 10001 11110 10000 10000 10000|Q 01110 10001 10001 10001 10101 10010 01101|R 11110 10001 10001 11110 10100 10010 10001|S 01111 10000 10000 01110 00001 00001 11110|T 11111 00100 00100 00100 00100 00100 00100|U 10001 10001 10001 10001 10001 10001 01110|V 10001 10001 10001 10001 01010 01010 00100|W 10001 10001 10001 10101 10101 11011 10001|X 10001 10001 01010 00100 01010 10001 10001|Y 10001 10001 01010 00100 00100 00100 00100|Z 11111 00001 00010 00100 01000 10000 11111|0 01110 10001 10011 10101 11001 10001 01110|1 010 110 010 010 010 010 111|2 01110 10001 00001 00110 01000 10000 11111|3 11110 00001 00001 01110 00001 00001 11110|4 10010 10010 10010 11111 00010 00010 00010|5 11111 10000 11110 00001 00001 10001 01110|6 01110 10000 10000 11110 10001 10001 01110|7 11111 00001 00010 00100 00100 00100 00100|8 01110 10001 10001 01110 10001 10001 01110|9 01110 10001 10001 01111 00001 00001 01110|. 0 0 0 0 0 0 1|- 000 000 000 111 000 000 000|' 1 1 0 0 0 0 0|& 01100 10010 10100 01000 10101 10010 01101|_ 0000 0000 0000 0000 0000 0000 1111`.split('|')) { const [c, ...r] = line.split(' '); G[c] = r; }
G['’'] = G["'"];

/** One line of the name as { w, h, on: [[column, row]] }. Letters without a cell drawing are sampled from the font, so no name is respelled. */
async function lineCells(s, tall) {
  s = s.toUpperCase(); const on = []; let x = 0;
  if (!tall) { for (const ch of s) { const g = G[ch] ?? ['00', '00', '00', '00', '00', '00', '00']; g.forEach((l, r) => [...l].forEach((b, c) => b === '1' && on.push([x + c, r]))); x += g[0].length + 1; } return { w: x - 1, h: 7, on }; }
  const size = 16, h = 17, t = text(s, { f: fonts.bold, size, x: 0, y: 14.4, track: 1 }), w = Math.ceil(t.w) + 1, k = 6, px = await pixels(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * k}" height="${h * k}"><path d="${t.d}"/></svg>`, w * k, h * k);
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) { let a = 0; for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) a += px[((r * k + j) * w * k + c * k + i) * 4 + 3]; if (a / (k * k * 255) > .46) on.push([c, r]); }
  return { w, h, on };
}
/** Splits a name into the lines that let its letters be largest. */
async function nameLines(name, max, W, minCols) {
  const words = name.trim().split(/\s+/), tall = [...name.toUpperCase()].some(c => c !== ' ' && !G[c]); let best;
  for (let k = 1; k <= Math.min(max, words.length); k++) {
    const go = async (i, left, acc) => {
      if (left === 1) { const L = await Promise.all([...acc, words.slice(i).join(' ')].map(s => lineCells(s, tall))), cols = Math.max(minCols, ...L.map(l => l.w + 4)), p = W / cols, rows = L.reduce((a, l) => a + l.h + 1, -1), score = p * (rows * p > W * .62 ? W * .62 / (rows * p) : 1) * .7 ** k; if (!best || score > best.score) best = { L, cols, p, rows, score }; return; }
      for (let j = i + 1; j <= words.length - left + 1; j++) await go(j, left - 1, [...acc, words.slice(i, j).join(' ')]);
    }; await go(0, k, []);
  }
  return best;
}

export const ramp = (P, c) => P.id === 'dark' ? [null, mix(c, P.bg, .17), mix(c, P.bg, .36), mix(c, P.bg, .64), mix(c, P.bg, .95), mix(c, '#FFFFFF', .62)] : [null, mix(c, '#FFFFFF', .15), mix(c, '#FFFFFF', .38), mix(c, '#FFFFFF', .68), c, mix(c, '#000000', .62)];
const flash = (P, c) => mix(c, '#FFFFFF', P.id === 'dark' ? .3 : .72);

/** The contribution graph with the name in it. */
export async function graph(P, name, { W, y, m, shape, color }) {
  const { L, cols, p, rows } = await nameLines(name, m ? 4 : 3, W, m ? 36 : 53), R = rng(77), H = new Map(), rp = ramp(P, color), on = new Set(); let top = 0;
  for (const l of L) { for (const [c, r] of l.on) on.add((c + 2) + ',' + (r + top)); top += l.h + 1; }
  const s = p * .82, one = (c, r) => { const x = c * p + p / 2, q = y + r * p + p / 2, a = s / 2 - p * (shape === 'dash' ? .22 : .14); return shape === 'dot' ? `M${n(x)} ${n(q)}h.01` : shape === 'dash' ? `M${n(x - a)} ${n(q)}h${n(2 * a)}` : `M${n(x - a)} ${n(q - a)}h${n(2 * a)}v${n(2 * a)}h${n(-2 * a)}z`; };
  const add = (cls, delay, fill, c, r) => { const id = cls + '|' + delay + '|' + fill; H.set(id, (H.get(id) || '') + one(c, r)); }, R1 = () => R(0, 1);
  for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
    add('', 0, P.empty, c, r);
    if (R1() < .6) add('xn', n(Math.floor(R1() * 9) * .13), rp[1 + Math.floor(R1() * 4)], c, r);
    if (on.has(c + ',' + r)) { const b = Math.floor(c / 3) * 3; add('xl', `${n(.9 + b * 1.17 / cols + Math.floor(r / 8) * .12 + Math.floor(R1() * 2) * .18)}s,${n(5 + b * 3.4 / cols)}`, R1() < .2 ? rp[P.id === 'dark' ? 4 : 3] : color, c, r); }
    else if (R1() < .1) add('xt', n(3 + Math.floor(R1() * 14) * .65), rp[1 + Math.floor(R1() * 2)], c, r);
  }
  const line = shape === 'square' ? n(p * .28) : shape === 'dot' ? n(p * .8) : n(p * .6);
  return { h: rows * p, svg: `<g fill="${shape === 'square' ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="${line}" stroke-linejoin="round" stroke-linecap="${shape === 'square' ? 'butt' : 'round'}">${[...H].map(([id, d]) => { const [cls, delay, fill] = id.split('|'); return `<path color="${fill}"${cls ? ` class="${cls}" style="animation-delay:${delay}s"` : ''} d="${d}"/>`; }).join('')}</g>`,
    css: `.xn{opacity:0;animation:xn 1.3s}@keyframes xn{0%{opacity:0}20%,55%{opacity:1}100%{opacity:0}}.xl{animation:xl .45s backwards,xs 8s infinite}@keyframes xl{from{opacity:0}40%{opacity:1;color:${flash(P, color)}}}@keyframes xs{0%,9%,100%{}4%{color:${flash(P, color)}}}.xt{opacity:0;animation:xt 9s infinite}@keyframes xt{0%,60%,100%{opacity:0}12%,42%{opacity:1}}` };
}

/**
 * Covers a scene in cells that peel away in waves from the character. `scene` and `person` are complete SVGs of the same size.
 * The cells rest invisible, so a page with motion switched off shows the finished scene.
 */
export async function mosaic(P, { scene, person, W, H, cell, focus, shape, color }) {
  const cols = Math.round(W / cell), rows = Math.round(H / cell), k = 3, [A, B] = await Promise.all([pixels(scene, cols * k, rows * k), pixels(person, cols * k, rows * k)]), dark = P.id === 'dark', rp = ramp(P, color), R0 = rng(4242), R = () => R0(0, 1);
  const L = new Float32Array(cols * rows), M = new Float32Array(cols * rows);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { let l = 0, q = 0; for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) { const o = ((r * k + j) * cols * k + c * k + i) * 4; l += (A[o] * .3 + A[o + 1] * .5 + A[o + 2] * .2) / 255; q += B[o + 3] / 255; } L[r * cols + c] = l / (k * k); M[r * cols + c] = q / (k * k); }
  // On white, only things that stand out from what is around them are drawn, so glows and plain walls stay clean.
  const near = i => { const r = Math.floor(i / cols), c = i % cols; let a = 0, q = 0; for (let y = Math.max(0, r - 7); y <= Math.min(rows - 1, r + 7); y += 2) for (let x = Math.max(0, c - 7); x <= Math.min(cols - 1, c + 7); x += 2) if (M[y * cols + x] < .02) { a += L[y * cols + x]; q++; } return q ? a / q : 0; };
  const tone = (l, me, i) => dark ? me ? .15 + l ** .8 * .82 : Math.max(0, l ** .75 * .95 - .13) : me ? 1.03 - l ** .6 * .95 : Math.min(.5, Math.max(0, (l - near(i)) * 1.5));
  const waves = 20, bc = Math.ceil(cols / 2), br = Math.ceil(rows / 2), dist = Array.from({ length: bc * br }, (_, i) => Math.hypot((i % bc) * 2 - focus[0] / cell, (Math.floor(i / bc) * 2 - focus[1] / cell) * 1.25)), far = Math.max(...dist), wave = dist.map(d => Math.min(waves - 1, Math.floor((d / far) ** .85 * (waves - 5) + R() * 5)));
  const edge = dist.map((_, i) => { const c = i % bc, r = Math.floor(i / bc), e = Math.min(c / (bc * .1), (bc - 1 - c) / (bc * .1), r / (br * .16)); return e < .12 || R() > .25 + e; });
  const mine = dist.map((_, i) => { for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { const r = Math.floor(i / bc) * 2 + y, c = (i % bc) * 2 + x; if (r < rows && c < cols && M[r * cols + c] > .02) return true; } return false; });
  const Q = Array.from({ length: waves }, () => ({ tiles: [], on: [] })), stay = { tiles: [], on: [] }, room = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const i = r * cols + c, b = Math.floor(r / 2) * bc + Math.floor(c / 2), me = M[i] > .5, q = Math.max(0, Math.min(5, Math.round(tone(L[i], me, i) * 5 + ((r + c) % 2 ? .12 : -.12) * (me ? 1 : 0))));
    if (!dark && !me) { if (q) room.push([r, c, q]); if (M[i] < .02) continue; }
    const t = dark && edge[b] && !mine[b] ? stay : Q[wave[b]]; t.tiles.push([r, c]); if (q && (dark || me)) t.on.push([r, c, q]);
  }
  const runs = a => { let s = '', pr = -1, pc = 0, len = 0; const end = () => { if (len) s += `M${pc} ${pr}h${n(len + .1)}`; }; for (const [r, c] of a) { if (r === pr && c === pc + len) { len++; continue; } end(); pr = r; pc = c; len = 1; } end(); return s; };
  const lv = a => [1, 2, 3, 4, 5].map(q => { const s = a.filter(v => v[2] === q); return s.length ? `<path stroke="${rp[q]}" d="${s.map(([r, c]) => shape === 'dot' ? `M${n(c + .41)} ${r}h.01` : `M${c} ${r}h.82`).join('')}"/>` : ''; }).join('');
  const grp = (t, cls, d) => t.tiles.length ? `<g${cls ? ` class="${cls}" style="animation-delay:${n(d)}s"` : ''}><path transform="translate(-.14 0)" stroke="${P.bg}" stroke-width="1.1" d="${runs(t.tiles)}"/><g class="xi" style="animation-delay:${n(.25 + R() * 1.6)}s">${lv(t.on)}</g></g>` : '';
  const wrap = s => `<g fill="none" stroke-width="${{ square: .82, dot: .82, dash: .42 }[shape]}"${shape === 'dot' ? ' stroke-linecap="round"' : ''} transform="scale(${cell}) translate(.09 .5)">${s}</g>`;
  return { over: wrap(Q.map((t, i) => grp(t, 'xq', 3.3 + i * .09)).join('') + grp(stay)), room: room.length ? wrap(`<g class="xi" style="animation-delay:.3s">${lv(room)}</g>`) : '',
    css: `.xi{animation:xi .5s backwards}@keyframes xi{0%{opacity:0}35%{opacity:.9}55%{opacity:.35}}.xq{opacity:0;animation:xq 20s infinite backwards}@keyframes xq{0%{opacity:1}1.6%,72%{opacity:0}73.6%,100%{opacity:1}}.xc{opacity:0;animation:xc 3.2s}@keyframes xc{0%,99%{opacity:1}100%{opacity:0}}.xp{animation:xp 3.2s}@keyframes xp{0%,99%{opacity:0}}` };
}
