// Shared drawing pieces: escaping, text, buttons, dust, character poses and the frame every picture sits in.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { text } from './type.mjs';

const FONTS = new URL('../assets/fonts/', import.meta.url);
const BUILT_IN = {
  bold: fileURLToPath(new URL('Montserrat-ExtraBold.ttf', FONTS)),
  regular: fileURLToPath(new URL('Montserrat-SemiBold.ttf', FONTS)),
};
export const fonts = { ...BUILT_IN };
/** Swaps in the user's own fonts for one build, or goes back to the built-in ones. */
export const useFonts = f => { fonts.bold = f?.bold || BUILT_IN.bold; fonts.regular = f?.regular || BUILT_IN.regular; };
export const n = v => +(+v).toFixed(2);
export const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const plain = s => String(s).replaceAll('*', '');
export const rng = seed => { const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647; return (a, b) => a + r() * (b - a); };
export const widthOf = (s, f, size) => text(s, { f, size }).w;
export const T = (s, f, size, x, y, fill, opts = {}, extra = '') => `<path d="${text(s, { f, size, x, y, ...opts }).d}" fill="${fill}" ${extra}/>`;
/** Largest size, up to `size`, at which `s` fits in `w`. */
export const fit = (s, f, size, w) => Math.min(size, size * w / Math.max(1, widthOf(s, f, size)));
/** Shortens a label with an ellipsis so tiles and buttons never overflow. */
export const clip = (s, max) => [...s].length > max ? [...s].slice(0, max - 1).join('').trimEnd() + '…' : s;

/** Splits text into words. Words inside *stars* are marked hot and get the accent colour. */
export function words(str) {
  let on = false;
  return String(str).trim().split(/\s+/).filter(Boolean).map(raw => {
    const stars = raw.split('*').length - 1, hot = on || stars > 0;
    if (stars % 2) on = !on;
    return { t: raw.replaceAll('*', ''), hot };
  }).filter(q => q.t);
}

function layout(str, f, size, w, gap) {
  const lines = [[]]; let cx = 0;
  for (const q of words(str)) {
    const ww = widthOf(q.t, f, size);
    if (cx && cx + ww > w) { lines.push([]); cx = 0; }
    lines.at(-1).push({ ...q, x: cx, w: ww }); cx += ww + size * gap;
  }
  return lines;
}

/** Body text whose words brighten one after another. */
export function para(str, { size = 30, x, y, w, lh = 1.45, color, accent }) {
  const longest = Math.max(1, ...words(str).map(q => widthOf(q.t, fonts.regular, size)));
  if (longest > w) size *= w / longest;
  let i = 0, svg = '', cy = y;
  layout(str, fonts.regular, size, w, .28).forEach((line, r) => {
    cy = y + r * size * lh;
    for (const q of line) svg += `<path class="wd" style="animation-delay:${n(i++ * .13)}s" d="${text(q.t, { f: fonts.regular, size, x: x + q.x, y: cy }).d}" fill="${q.hot ? accent : color}"/>`;
  });
  return { svg, bottom: cy };
}

/** Heading whose letters ripple. Shrinks until it fits in `lines` lines. */
export function title(str, { size, x, y, w, lines = 3, lh = 1.1, color, hot, cls = 'lt' }) {
  const min = size * .45;
  for (;;) {
    const longest = Math.max(1, ...words(str).map(q => widthOf(q.t, fonts.bold, size)));
    if (size <= min || (longest <= w && layout(str, fonts.bold, size, w, .27).length <= lines)) break;
    size *= .95;
  }
  let i = 0, svg = '', cy = y, right = x;
  layout(str, fonts.bold, size, w, .27).forEach((line, r) => {
    cy = y + r * size * lh;
    for (const q of line) {
      right = Math.max(right, x + q.x + q.w);
      for (const g of text(q.t, { f: fonts.bold, size, x: x + q.x, y: cy }).glyphs) if (g.d) svg += `<path class="${cls}" style="animation-delay:${n(i++ * .055)}s" d="${g.d}" fill="${q.hot ? hot : color}"/>`;
    }
  });
  return { svg, bottom: cy, size, right };
}

let bid = 0;
/** Pill button: a sheen crosses it, the arrow nudges, and it presses itself now and then. */
export function button(label, x, y, color, { size = 28, h = 72, w = 0, max = 560, dark = '#121316' } = {}) {
  size = fit(label, fonts.bold, size, (w || max) - h * 1.6);
  const tw = widthOf(label, fonts.bold, size), W = w || tw + h * 1.55, id = 'b' + bid++, r = h / 2, cy = y + h / 2, ax = x + W - r;
  const tx = w ? x + (W - h * .7 - tw) / 2 : x + h * .5, box = `x="${n(x)}" y="${n(y)}" width="${n(W)}" height="${h}" rx="${r}"`;
  return `<g class="press"><rect class="halo" ${box} fill="none" stroke="${color}" stroke-width="3"/><clipPath id="${id}"><rect ${box}/></clipPath><rect ${box} fill="${color}"/>` +
    `<g clip-path="url(#${id})"><path class="sheen" style="--w:${n(W + 160)}px" d="M${n(x - 90)} ${n(y)}h46l-26 ${h}h-46z" fill="#fff" opacity=".45"/></g>` +
    T(label, fonts.bold, size, tx, cy + size * .35, dark) +
    `<circle cx="${n(ax)}" cy="${n(cy)}" r="${n(r * .74)}" fill="${dark}"/><path class="nudge" d="M${n(ax - r * .3)} ${n(cy)}h${n(r * .58)}m${n(-r * .25)} ${n(-r * .26)}l${n(r * .26)} ${n(r * .26)}l${n(-r * .26)} ${n(r * .26)}" fill="none" stroke="${color}" stroke-width="${n(h * .05)}" stroke-linecap="round" stroke-linejoin="round"/></g>`;
}

export const dust = (W, H, seed, count, color) => {
  const R = rng(seed); let d = '';
  for (let i = 0; i < count; i++) d += `<circle class="du" cx="${n(R(10, W - 10))}" cy="${n(R(40, H))}" r="${n(R(1, 2.6))}" fill="${i % 2 ? '#fff' : color}" style="animation-duration:${n(R(7, 14))}s;animation-delay:${n(-R(0, 14))}s"/>`;
  return d;
};

/* ---------- Character ---------- */
// prepare.mjs draws every pose on the same canvas: a 600 x 720 body box, plus room on both sides for raised or pointing arms.
export const CW = 600, CH = 720, PAD = 150, IW = CW + PAD * 2;
/**
 * The character standing on the bottom edge of the box. `poses` maps a pose name to a data URI and must have `base`.
 * Poses swap with a hard cut hidden by a small squash, so two outlines are never seen at once.
 */
export function character(poses, want, x, y, w, { still = false } = {}) {
  const list = [...new Set(want.filter(p => poses[p]))]; if (!list.length) list.push('base');
  const step = 3.8, D = n(list.length * step), k = w / CW, seg = 100 / list.length;
  let css = `.sway{transform-origin:${CW / 2}px ${CH}px;animation:sway 7s ease-in-out infinite}@keyframes sway{0%,100%{transform:rotate(-.5deg) scale(1,1)}50%{transform:rotate(.6deg) scale(1.003,1.008)}}`;
  let s = '';
  const im = (p, cls, op) => `<image class="${cls}" href="${poses[p]}" x="${-PAD}" width="${IW}" height="${CH}" ${op ? '' : 'opacity="0"'}/>`;
  if (list.length === 1 || still) s = im(list[0], 'p0', true);
  else {
    list.forEach((p, i) => {
      s += im(p, 'p' + i, i === 0);
      const a = n(i * seg), b = n((i + 1) * seg);
      css += `.p${i}{animation:p${i} ${D}s step-end infinite}@keyframes p${i}{0%{opacity:${i ? 0 : 1}}${i ? `${a}%{opacity:1}` : ''}${b < 100 ? `${b}%{opacity:0}` : ''}${i ? '' : '100%{opacity:1}'}}`;
    });
    css += `.pop{transform-origin:${CW / 2}px ${CH}px;animation:pop ${step}s infinite}@keyframes pop{0%{transform:scale(1.014,.978)}4%{transform:scale(.994,1.01)}8%,97%{transform:none}100%{transform:scale(1.01,.984)}}`;
  }
  if (poses.blink && list[0] === 'base' && !still) {
    // Blink only while the base pose is on screen: swap base for blink for about an eighth of a second.
    const total = list.length === 1 ? step : D, at = t => n(t / total * 100);
    s += im('blink', 'bk', false);
    css += `.bk{animation:bk ${total}s step-end infinite}@keyframes bk{0%{opacity:0}${at(1.5)}%{opacity:1}${at(1.63)}%{opacity:0}${at(2.9)}%{opacity:1}${at(3.02)}%{opacity:0}}`;
  }
  return { css, svg: `<g transform="translate(${n(x)} ${n(y)}) scale(${n(k * 1000) / 1000})"><g class="sway"><g class="pop">${s}</g></g></g>`, h: CH * k };
}
export const loadPose = file => 'data:image/webp;base64,' + readFileSync(file).toString('base64');

/* ---------- Frame ---------- */
export const CSS = `.wd{animation:wd 11s infinite}@keyframes wd{0%{opacity:.6}2.5%,72%{opacity:1}80%,100%{opacity:.6}}
.lt{animation:lt 6s infinite cubic-bezier(.3,0,.2,1)}@keyframes lt{0%,14%,100%{transform:none}5%{transform:translateY(-9px)}}
.press{transform-box:fill-box;transform-origin:center;animation:pr 5s infinite}@keyframes pr{0%,84%,100%{transform:none}88%{transform:scale(.955)}93%{transform:scale(1.02)}}
.halo{transform-box:fill-box;transform-origin:center;opacity:0;animation:ha 5s infinite}@keyframes ha{0%,88%{opacity:0;transform:none}89%{opacity:.9}100%{opacity:0;transform:scale(1.05,1.24)}}
.sheen{animation:sh 5s infinite}@keyframes sh{0%,30%{transform:none}60%,100%{transform:translateX(var(--w))}}
.nudge{animation:nu 1.3s ease-in-out infinite}@keyframes nu{50%{transform:translateX(5px)}}
.du{animation:du 10s ease-in-out infinite;opacity:0}@keyframes du{30%,70%{opacity:.5}100%{transform:translate(26px,-60px);opacity:0}}
.spin{animation:sp 8s linear infinite;transform-box:fill-box;transform-origin:center}@keyframes sp{to{transform:rotate(360deg)}}
.bob{animation:bo 4s ease-in-out infinite}@keyframes bo{50%{transform:translateY(-10px)}}
.glow{animation:gl 4.5s ease-in-out infinite}@keyframes gl{50%{opacity:.4}}`;
const CALM = '*{animation:none!important}';

/** Wraps a drawing as a finished SVG. Its resting state (no animation) must always look complete. */
export function frame({ W, H, alt, body, css = '', defs = '', bg, r = 22, still = false }) {
  W = Math.round(W); H = Math.round(H);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img"><title>${esc(alt)}</title><style>${CSS}${css}${still ? CALM : `@media (prefers-reduced-motion:reduce){${CALM}}`}</style><defs><clipPath id="fr"><rect width="${W}" height="${H}" rx="${r}"/></clipPath>${defs}</defs><g clip-path="url(#fr)">${bg ? `<rect width="${W}" height="${H}" fill="${bg}"/>` : ''}${body}</g></svg>`.replace(/\n/g, '');
}
export const halo = (id, color, op = .3) => `<radialGradient id="${id}"><stop offset="0" stop-color="${color}" stop-opacity="${op}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`;
