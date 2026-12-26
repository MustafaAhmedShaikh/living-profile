// Everything below the opening: one page, joined by a line that runs from the first heading to the main button.
// Each strip is its own picture, so each can be a link, but uses GitHub's exact page colour. Where two strips meet, the line is
// upright, still, and has the same place and colour on both sides, so the joins cannot be seen.
import { readFileSync } from 'node:fs';
import { button, character, clip, fit, fonts, frame, n, para, plain, rng, T, title, widthOf } from './kit.mjs';
import { badgeIcons, ownDrawing, scenes } from './art.mjs';
import { pixels } from './raster.mjs';

const RAIL = 24, ROUND = 'stroke-linecap="round" stroke-linejoin="round"', mid = { anchor: 'middle' };
const stroke = (d, c, w, e = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" ${ROUND} ${e}/>`;
let gid = 0;

/** A route through points. Corners are curves, or cut like a circuit board. */
const route = (look, p, r = 46) => p.map((q, i) => {
  if (!i) return `M${n(q[0])} ${n(q[1])}`; const o = p[i + 1]; if (!o) return `L${n(q[0])} ${n(q[1])}`; const a = p[i - 1];
  const cut = v => { const d = Math.hypot(v[0] - q[0], v[1] - q[1]) || 1, k = Math.min(look.line === 'circuit' ? r * .6 : r, d / 2) / d; return `${n(q[0] + (v[0] - q[0]) * k)} ${n(q[1] + (v[1] - q[1]) * k)}`; };
  return look.line === 'circuit' ? `L${cut(a)}L${cut(o)}` : `L${cut(a)}Q${n(q[0])} ${n(q[1])} ${cut(o)}`;
}).join('');
/** The line itself, with a light that runs along it and goes out before each end. */
function line(look, P, d, { c0, c1 = c0, box, len = 9, dur = 5, at = 0, pulse = true }) {
  const id = 'l' + gid++, [x0, y0, x1, y1] = box, w = { cable: [13, 4, 5], circuit: [0, 5, 7], thread: [0, 2.5, 5] }[look.line];
  return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${n(x0)}" y1="${n(y0)}" x2="${n(x1)}" y2="${n(y1)}"><stop offset=".12" stop-color="${c0}"/><stop offset=".88" stop-color="${c1}"/></linearGradient>${w[0] ? stroke(d, P.cord, w[0]) : ''}${stroke(d, `url(#${id})`, w[1])}${pulse ? stroke(d, P.dark ? '#fff' : c1, w[2] + (P.dark ? 0 : 3), `class="pulse" pathLength="100" stroke-dasharray="${len} 200" style="animation-duration:${dur}s;animation-delay:${n(at)}s"`) : ''}`;
}
const node = (P, x, y, c, r = 12) => `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${P.bg}" stroke="${c}" stroke-width="5"/>`;
const glow = (P, c, x, y, r) => { const id = 'g' + gid++; return `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${P.glow}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient><circle class="glow" cx="${n(x)}" cy="${n(y)}" r="${r}" fill="url(#${id})"/>`; };
/** Small tags that wrap. The first is filled when it is a status. */
function tags(P, list, x, y, w, c, { lead, size }) {
  let cx = x, cy = y, svg = ''; const h = Math.round(size * 1.85);
  list.forEach((t, i) => { const tw = Math.min(w, widthOf(t, fonts.regular, size) + size * 1.5), full = !i && lead; if (cx + tw > x + w && cx > x) { cx = x; cy += h + 12; }
    svg += `<g class="tag" style="animation-delay:${n(i * .16)}s"><rect x="${n(cx)}" y="${n(cy)}" width="${n(tw)}" height="${h}" rx="${h / 2}" fill="${full ? c : P.bg}" stroke="${c}" stroke-width="2.5"/>${T(t, fonts.regular, fit(t, fonts.regular, size, tw - size), cx + tw / 2, cy + h / 2 + size * .35, full ? P.on : c, mid)}</g>`; cx += tw + 12; });
  return { svg, bottom: list.length ? cy + h : y - 34 };
}
const CSS = `.pulse{stroke-dashoffset:10;opacity:0;animation:pul 5s linear infinite}@keyframes pul{0%{stroke-dashoffset:4;opacity:0}8%,52%{opacity:.95}60%,100%{stroke-dashoffset:-96;opacity:0}}.tag{transform-box:fill-box;transform-origin:center;animation:tag 7s ease-in-out infinite}@keyframes tag{0%,12%,100%{transform:none}6%{transform:translateY(-5px)}}`;
const done = (P, W, H, alt, body, css = '', defs = '', still) => frame({ W, H, r: 0, bg: P.bg, alt, body, css: CSS + css, defs, still });

/* ---------- Badges ---------- */
const outline = { hex: r => 'M' + [0, 1, 2, 3, 4, 5].map(k => { const a = Math.PI / 3 * k - Math.PI / 2; return `${n(r * Math.cos(a))} ${n(r * Math.sin(a))}`; }).join('L') + 'Z', circle: r => `M0 ${-r}A${r} ${r} 0 1 1 -.01 ${-r}Z`, square: r => { const a = n(r * .84); return `M${-a} ${-a}H${a}V${a}H${-a}Z`; }, shield: r => `M0 ${-r}L${n(r * .84)} ${n(-r * .68)}V${n(r * .05)}Q${n(r * .8)} ${n(r * .7)} 0 ${r}Q${n(-r * .8)} ${n(r * .7)} ${n(-r * .84)} ${n(r * .05)}V${n(-r * .68)}Z` };
export function badge(c, P, m, b, i) {
  gid = 0; const col = P.col(b.color), W = 180, H = 196, o = outline[c.look.badge], px = m ? 102 : 138, t = (s, f, size, y, fill) => T(s, f, fit(s, f, size, 172), 90, y, fill, mid);
  const s = done(P, W, H, [b.title, b.text].filter(Boolean).join(', '), `${glow(P, col, 90, 70, 86)}<g transform="translate(90 68)"><g class="flip" style="animation-delay:${n(i * .45)}s"><path d="${o(56)}" fill="${col}" stroke="${col}" stroke-width="10" stroke-linejoin="round"/><path d="${o(47)}" fill="${P.panel}" stroke="${P.panel}" stroke-width="6" stroke-linejoin="round"/><path class="ring" d="${o(47)}" fill="none" stroke="${col}" stroke-width="2.5" stroke-dasharray="11 8" opacity=".7"/><g fill="none" stroke="${col}" stroke-width="4" ${ROUND}>${badgeIcons[b.icon]}</g><clipPath id="k"><path d="${o(60)}"/></clipPath><g clip-path="url(#k)"><path class="gleam" style="animation-delay:${n(i * .45)}s" d="M-110 -70h22l-34 140h-22z" fill="#fff" opacity=".5"/></g></g></g>${t(b.title, fonts.bold, 20, 160, P.ink)}${b.text ? t(b.text, fonts.regular, 16.5, 183, P.soft) : ''}`,
    '.flip{animation:fl 8s cubic-bezier(.4,0,.2,1) infinite}@keyframes fl{0%{transform:none}4%{transform:scaleX(.06)}8%{transform:scaleX(1.05)}10%,100%{transform:none}}.gleam{animation:gm 8s infinite}@keyframes gm{0%,8%{transform:none}22%,100%{transform:translateX(250px)}}.ring{animation:rg 14s linear infinite}@keyframes rg{to{stroke-dashoffset:-190}}');
  return s.replace(`width="${W}" height="${H}" role`, `width="${px}" height="${n(px * H / W)}" role`);
}

/* ---------- Strips. Each gives the place and colour where the line enters it; the strip above leaves there. ---------- */
/** Where a project drawing starts and ends near its middle, so the line can stop exactly at its edge. */
async function edges(svg, defs, css) {
  const N = 480, px = await pixels(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-240 -240 480 480" width="${N}" height="${N}"><style>${css}*{animation:none!important}</style><defs>${defs}</defs>${svg}</svg>`, N, N); let a = N, b = 0;
  for (let y = 0; y < N; y++) for (let x = 226; x < 254; x++) if (px[(y * N + x) * 4 + 3] > 90) { a = Math.min(a, y); b = Math.max(b, y); }
  return a > b ? [-60, 60] : [a - 240, b - 240];
}

const intro = (c, poses) => {
  const t0 = c.introTitle || (c.projects.length ? 'Go on, *try* one.' : `Hello, I'm *${plain(c.name).split(/\s+/)[0]}.*`);
  return { name: 'intro', alt: `${plain(t0)} ${plain(c.about)}`, enter: null, draw(P, m, out) {
    const W = m ? 640 : 1280, x = m ? 64 : 560, w = m ? 556 : 700, cw = m ? 440 : 400, t = title(t0, { size: m ? 74 : 88, x, y: m ? 104 : 178, w, lines: 2, color: P.ink, hot: P.accent }), p = para(c.about, { size: m ? 34 : 31, x, y: t.bottom + 66, w: m ? 550 : 680, color: P.soft, accent: P.ink });
    const dy = Math.round(m ? p.bottom + 50 + cw * 1.17 : Math.max(540, p.bottom + 66)), H = dy + (m ? 60 : 90), cx = m ? 100 : 56, man = character(poses, [['pointing', 'waving', 'smile', 'base'].find(q => poses[q])], cx, dy - cw * 1.17, cw), start = m ? W - 14 : out && out.x < 640 ? 1262 : 18, c0 = P.accent, end = out ?? { x: m ? 14 : 1262, c: P.second };
    const d = route(c.look, out ? [[start, dy], [out.x, dy], [out.x, H]] : [[start, dy], [end.x, dy]]);
    return done(P, W, H, this.alt, `${glow(P, P.second, cx + cw / 2, dy - 240, m ? 280 : 330)}<clipPath id="dk"><rect width="${W}" height="${dy}"/></clipPath><g clip-path="url(#dk)">${man.svg}</g>${line(c.look, P, d, { c0, c1: end.c, box: [start, 0, out ? out.x + (out.x < start ? 1 : -1) : end.x, 0] })}${node(P, start, dy, c0)}${out ? '' : node(P, end.x, dy, end.c)}${t.svg}${p.svg}`, man.css);
  } };
};

const project = (c, q, i, art) => {
  const right = i % 2 === 0, X = right ? 995 : 285;
  return { name: q.id, alt: `${q.name}${q.status ? ` (${q.status})` : ''}: ${plain(q.text)}`, link: q.link, enter: { x: X, c: q.color }, draw(P, m, out) {
    const W = m ? 640 : 1280, x = m ? 64 : right ? 4 : 600, w = m ? 556 : right ? 640 : 670, col = P.col(q.color), ax = m ? 342 : X, k = m ? .92 : 1.08, [a0, a1] = art.edge, top = m ? 66 : 70, ay = Math.max(m ? 236 : 262, top - a0 * k), list = [q.status, ...q.tags].filter(Boolean), foot = ay + a1 * k;
    const y0 = m ? Math.max(446, foot + 34) : 0, t = title(q.name, { size: m ? 70 : 76, x, y: m ? y0 + 92 : 130, w, lines: 2, color: P.ink, hot: col }), g = tags(P, list, x + 1, t.bottom + 34, w, col, { lead: !!q.status, size: m ? 26 : 22 }), p = para(q.text, { size: m ? 34 : 30, x, y: g.bottom + (m ? 56 : 54) + (list.length ? 0 : 8), w: m ? 550 : 620, color: P.soft, accent: col });
    const by = p.bottom + 40, bh = m ? 84 : 76, base = q.link ? by + bh : p.bottom, H = Math.round(m ? base + 70 : Math.max(foot + 130, base + 110)), yb = H - 46, box = [0, 0, 0, H], bits = [];
    const inn = m ? route(c.look, [[RAIL, 0], [RAIL, 30], [ax, 30], [ax, ay + a0 * k]], 30) : `M${X} 0V${n(ay + a0 * k)}`; bits.push(line(c.look, P, inn, { c0: col, box, len: 24, at: i * .3 }));
    if (out) bits.push(line(c.look, P, m ? route(c.look, [[ax, foot], [ax, y0], [RAIL, y0], [RAIL, H]], 30) : out.x === X ? `M${X} ${n(foot)}V${H}` : route(c.look, [[ax, foot], [ax, yb], [out.x, yb], [out.x, H]]), { c0: col, c1: out.c, box, at: 1.6 + i * .3 }));
    return done(P, W, H, this.alt, `${glow(P, col, ax, ay, m ? 240 : 250)}${bits.join('')}<g transform="translate(${ax} ${n(ay)}) scale(${k})">${art[P.id].svg}</g>${node(P, ax, ay + a0 * k, col, 9)}${out ? node(P, ax, foot, col, 9) : ''}${t.svg}${g.svg}${p.svg}${q.link ? button(q.button, x, by, col, { size: m ? 34 : 29, h: bh, dark: P.on, max: w }) : ''}`, art[P.id].css, art[P.id].defs);
  } };
};

/** Optional: the line frays into a tangle and comes out as two or three clear steps. */
const service = c => {
  const v = c.service; return { name: 'service', alt: `${plain(v.title)} ${plain(v.text)} ${v.steps.join(', ')}.`, link: v.link, moves: true, enter: { x: 36, c: c.C.accent }, draw(P, m, out, still) {
    const W = m ? 640 : 1280, R = rng(7), x = m ? 64 : 84, look = c.look, K = v.steps.length, t = title(v.title, { size: m ? 62 : 58, x, y: m ? 100 : 118, w: m ? 556 : 1150, lines: m ? 3 : 2, color: P.ink, hot: P.accent }), p = para(v.text, { size: m ? 34 : 30, x, y: t.bottom + (m ? 66 : 60), w: m ? 550 : 1110, color: P.soft, accent: P.ink });
    const oy = p.bottom + (m ? 60 : 50), hgt = m ? 340 : 335, q = m ? { x0: 40, x1: 290, mx: 350, N: 8, ends: [392, 412, 432] } : { x0: 70, x1: 500, mx: 680, N: 12, ends: [770, 865, 960] }, y1 = oy + hgt, my = oy + hgt / 2, rx = m ? RAIL : 36, lanes = v.steps.map((s, i) => [oy + hgt * (i + .5) / K, q.ends[i], s]), H = Math.round(y1 + (v.link ? m ? 200 : 175 : 90)), yb = H - 46, cols = [P.gold, P.cyan, P.mint];
    const curve = a => { let d = `M${n(a[0][0])} ${n(a[0][1])}`; for (let i = 0; i < a.length - 1; i++) { const z = a[i - 1] || a[i], b = a[i], e = a[i + 1], f = a[i + 2] || e, k = .19; d += `C${n(b[0] + (e[0] - z[0]) * k)} ${n(b[1] + (e[1] - z[1]) * k)} ${n(e[0] - (f[0] - b[0]) * k)} ${n(e[1] - (f[1] - b[1]) * k)} ${n(e[0])} ${n(e[1])}`; } return d; };
    let s = '', pu = ''; for (let i = 0; i < q.N * K; i++) { const [ly, ex] = lanes[i % K], y = ly + (Math.floor(i / K) - (q.N - 1) / 2) * 5, k = [[rx, my - 40]]; for (let j = 0; j < 6; j++) k.push([R(q.x0, q.x1), R(oy, y1)]); k.push([q.x1 + 20, R(oy + 80, y1 - 80)]);
      const mk = z => { const l = z.at(-1), dx = q.mx - l[0]; return curve(z) + `C${n(l[0] + dx * .4)} ${n(l[1])} ${n(l[0] + dx * .55)} ${n(y)} ${q.mx} ${n(y)}L${ex} ${n(y)}`; }, a = mk(k), b = mk(k.map((u, j) => j ? [u[0] + R(-30, 30), u[1] + R(-26, 26)] : u)), an = still ? '' : `<animate attributeName="d" values="${a};${b};${a}" dur="${n(R(9, 15))}s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".45 0 .55 1;.45 0 .55 1"/>`;
      s += `<path class="mess" d="${a}">${an}</path>`; if (i % 3 !== 1 && !still) pu += `<path class="spark" pathLength="1" style="animation-duration:${n(R(4.5, 8))}s;animation-delay:${n(-R(0, 8))}s" d="${a}">${an}</path>`; }
    const spots = m ? [[60, 90], [96, 200], [70, 300], [200, 45]] : [[110, 90], [250, 200], [130, 300], [390, 70]], names = v.words.map((u, i) => `<g class="bob" style="animation-delay:${-i}s;animation-duration:7s">${T(u, fonts.regular, m ? 30 : 29, spots[i][0], oy + spots[i][1], P.ink, {}, `stroke="${P.bg}" stroke-width="10" paint-order="stroke" stroke-linejoin="round"`)}</g>`).join('');
    const ends = lanes.map(([y, a, l], i) => { const lx = a + (m ? 20 : 28); return `<g class="end" style="animation-delay:${i * .5}s"><rect x="${a - 6}" y="${n(y - 40)}" width="12" height="80" rx="6" fill="${cols[i]}"/></g>${T(l, fonts.bold, fit(l, fonts.bold, m ? 34 : 44, W - lx - 6), lx, y + 14, P.ink)}`; }).join('');
    const [ly, lx] = lanes.at(-1), tail = out && (m || out.x < lx ? [[lx, ly + 40], [lx, yb], [out.x, yb], [out.x, H]] : [[lx, ly + 40], [lx, yb], [out.x, yb], [out.x, H]]);
    return done(P, W, H, this.alt, `${glow(P, P.accent, m ? 160 : 290, my, m ? 150 : 230)}${line(look, P, `M${rx} 0V${n(my - 40)}`, { c0: P.accent, box: [0, 0, 0, my], len: 14 })}${tail ? line(look, P, route(look, tail, m ? 30 : 46), { c0: cols[K - 1], c1: out.c, box: [lx, 0, out.x, 0], at: 2 }) : ''}${s}${pu}${names}${ends}${t.svg}${p.svg}${v.link ? button(v.button, x, y1 + (m ? 44 : 24), P.accent, { dark: P.on, size: m ? 34 : 29, h: m ? 84 : 76, max: m ? 556 : 640 }) : ''}`,
      `.mess{fill:none;stroke:url(#ms);stroke-width:1.9;opacity:.66}.spark{fill:none;stroke:${P.dark ? '#fff' : P.accent};stroke-width:4;stroke-linecap:round;stroke-dasharray:.012 1.2;stroke-dashoffset:.02;animation:spk 6s linear infinite}@keyframes spk{to{stroke-dashoffset:-1}}.end{transform-box:fill-box;transform-origin:center;animation:en 2.6s ease-in-out infinite}@keyframes en{0%,70%,100%{transform:none}85%{transform:scaleY(1.22)}}`,
      `<linearGradient id="ms" gradientUnits="userSpaceOnUse" x1="${rx}" y1="0" x2="${lx}" y2="0"><stop offset="0" stop-color="${P.accent}"/><stop offset=".35" stop-color="${P.second}"/><stop offset=".62" stop-color="${P.soft}"/><stop offset="1" stop-color="${P.ink}"/></linearGradient>`, still);
  } };
};

/** Experiments: the line becomes the bench. */
const lab = (c, poses) => {
  const L = c.lab; return { name: 'lab', alt: `${plain(L.title)}. ${plain(L.text)}`, link: L.link, enter: { x: 36, c: c.C.coral }, draw(P, m, out) {
    const W = m ? 640 : 1280, x = m ? 64 : 84, look = c.look, hot = P.coral, btn = L.link && L.button, cw = m ? 400 : 400, t = title(L.title, { size: 84, x, y: m ? 100 : 130, w: m ? 556 : 700, lines: 2, color: P.ink, hot }), p = para(L.text, { size: m ? 34 : 30, x, y: t.bottom + 64, w: m ? 550 : 640, color: P.soft, accent: hot });
    const by = p.bottom + 42, low = btn ? by + (m ? 84 : 76) : p.bottom, dy = Math.round(m ? low + 30 + cw * 1.17 : Math.max(620, low + 180)), H = dy + 60, cx = m ? 226 : 830, man = character(poses, [poses.thinking ? 'thinking' : 'base'], cx, dy - cw * 1.17, cw);
    const flask = (col, i) => { const R = rng(3 + i); let b = ''; for (let j = 0; j < 7; j++) b += `<circle class="bub" cx="${n(R(-24, 24))}" cy="52" r="${n(R(3, 7))}" style="animation-delay:${n(-R(0, 3))}s;animation-duration:${n(R(2, 3.4))}s"/>`; return `<g class="wob" style="animation-delay:${n(-i * .7)}s"><clipPath id="fk${i}"><path d="M-14 -66V-18L-54 48Q-62 66 -42 66H42Q62 66 54 48L14 -18V-66Z"/></clipPath><g clip-path="url(#fk${i})"><path class="liq" d="M-140 14Q-120 4 -100 14T-60 14T-20 14T20 14T60 14T100 14T140 14V80H-140Z" fill="${col}" opacity=".85"/><g fill="#fff" opacity=".8">${b}</g></g><path d="M-14 -66V-18L-54 48Q-62 66 -42 66H42Q62 66 54 48L14 -18V-66M-22 -66H22" fill="none" stroke="${P.ink}" stroke-width="5" ${ROUND}/></g>`; };
    const flasks = [P.mint, P.pink, P.gold].map((q, i) => `<g transform="translate(${m ? 82 + i * 62 : 400 + i * 135} ${n(dy - (m ? 48 : 76))}) scale(${m ? .62 : 1})">${flask(q, i)}</g>`).join(''), far = m ? W - 14 : out ? Math.max(out.x, 1244) : 1244, down = out && !m && out.x > 640;
    const d = route(look, m || !down ? [[m ? RAIL : 36, 0], [m ? RAIL : 36, dy], [far, dy]] : [[36, 0], [36, dy], [out.x, dy], [out.x, H]], m ? 30 : 46), rail = out && !down ? line(look, P, `M${out.x} ${dy - 60}V${H}`, { c0: hot, c1: out.c, box: [0, dy - 60, 0, H], pulse: false }) : '';
    return done(P, W, H, this.alt, `${glow(P, hot, cx + cw / 2, dy - 250, m ? 250 : 300)}<clipPath id="dk"><rect width="${W}" height="${dy}"/></clipPath><g clip-path="url(#dk)">${man.svg}</g>${flasks}${rail}${line(look, P, d, { c0: hot, c1: down ? out.c : hot, box: [0, 0, W, 0], len: 7 })}${down ? '' : node(P, far, dy, hot)}${t.svg}${p.svg}${btn ? button(L.button, x, by, hot, { size: m ? 34 : 29, h: m ? 84 : 76, dark: P.on, max: m ? 556 : 640 }) : ''}`,
      man.css + '.bub{animation:bub 2.6s ease-in infinite}@keyframes bub{from{transform:none;opacity:.9}to{transform:translateY(-46px);opacity:0}}.liq{animation:liq 2.4s linear infinite}@keyframes liq{to{transform:translateX(40px)}}.wob{transform-box:fill-box;transform-origin:50% 100%;animation:wob 2.8s ease-in-out infinite}@keyframes wob{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}}');
  } };
};

/** The end of the line plugs into the button that matters most. */
const finish = c => {
  const l = c.links[0]; return { name: 'finish', alt: `${plain(c.linksTitle)} ${l.label}`, link: l.url, enter: { x: 1244, c: c.C.accent }, draw(P, m) {
    const W = m ? 640 : 1280, t = title(c.linksTitle, { size: m ? 66 : 68, x: m ? 64 : 4, y: m ? 100 : 112, w: m ? 556 : 1150, lines: m ? 3 : 1, color: P.ink, hot: P.accent }), by = t.bottom + 54, h = m ? 104 : 120, bw = m ? 520 : 1090, bx = m ? 100 : 4, cy = by + h / 2, H = Math.round(by + h + 30), rx = m ? RAIL : 1244, e = m ? bx - 6 : bx + bw + 6, s = m ? 1 : -1;
    return done(P, W, H, this.alt, `${line(c.look, P, route(c.look, [[rx, 0], [rx, cy], [e - s * (m ? 34 : 44), cy]], m ? 20 : 46), { c0: P.accent, box: [0, 0, 0, H], len: 16 })}<g class="plug" style="--d:${s * -7}px"><rect x="${n(m ? e - 40 : e + 8)}" y="${n(cy - 19)}" width="32" height="38" rx="8" fill="${P.ink}"/><path d="M${n(e - s * 9)} ${n(cy - 9)}h${s * 14}M${n(e - s * 9)} ${n(cy + 9)}h${s * 14}" stroke="${P.ink}" stroke-width="6"/></g>${t.svg}${button(l.label, bx, by, P.accent, { size: m ? 36 : 46, h, w: bw, dark: P.on })}`, '.plug{animation:plg 5s ease-in-out infinite}@keyframes plg{0%,60%,100%{transform:none}30%{transform:translateX(var(--d))}}');
  } };
};

export const smallLink = (P, l, i) => done(P, 620, 140, l.label, button(clip(l.label, 28), 14, 14, [P.ink, P.gold][i % 2], { size: 48, h: 112, w: 592, dark: P.bg }));

/** The strips this page needs, in order. */
export async function strips(c, poses, P) {
  const arts = await Promise.all(c.projects.map(async q => { const make = p => { if (q.art) { const d = ownDrawing(readFileSync(q.art, 'utf8'), 'own-', `${q.name}: art`), k = Math.min(400 / d.box[2], 320 / d.box[3]); return { css: d.css, defs: '', svg: `<g transform="scale(${n(k)}) translate(${n(-d.box[0] - d.box[2] / 2)} ${n(-d.box[1] - d.box[3] / 2)})">${d.body}</g>` }; } const a = scenes[q.kind](p.dark ? q.color : p.col(q.color), { ...c.C, page: p.ink }); return { css: a.css, defs: a.defs ?? '', svg: a.svg }; }, a = { dark: make(P.dark), light: make(P.light) }; a.edge = await edges(a.dark.svg, a.dark.defs, a.dark.css); return a; }));
  return [intro(c, poses), ...c.projects.map((q, i) => project(c, q, i, arts[i])), ...(c.service ? [service(c)] : []), ...(c.lab ? [lab(c, poses)] : []), ...(c.links.length ? [finish(c)] : [])];
}
/** Draws one strip, handing it the place and colour where the next one begins. */
export function draw(list, i, P, m, still = false) { gid = 0; const e = list[i + 1]?.enter; return list[i].draw(P, m, e && { x: m ? RAIL : e.x, c: P.col(e.c) }, still); }
