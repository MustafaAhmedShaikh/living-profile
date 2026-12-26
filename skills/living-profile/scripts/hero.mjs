// The opening: a name spelled in cells (or a neon sign), a scene with the character, their projects in orbit, and the headline.
import { readFileSync } from 'node:fs';
import { text } from './type.mjs';
import { character, clip, dust, fit, fonts, frame, halo, n, para, plain, T, title, widthOf } from './kit.mjs';
import { icons, ownDrawing } from './art.mjs';
import { graph, mosaic } from './cells.mjs';
import { rooms, sharedDefs } from './rooms.mjs';

/** What circles the character: projects first, then skills to fill up, then the lab. */
function orbiters(c) {
  const list = c.projects.map(p => ({ name: p.name, color: p.color, icon: icons[p.kind] }));
  for (const s of c.skills) if (list.length < 5) list.push({ name: s, color: c.cycle[list.length % c.cycle.length], letter: [...s][0].toUpperCase() });
  if (c.lab && list.length < 6) list.push({ name: plain(c.lab.title), color: c.C.coral, icon: icons.lab });
  return list;
}

/** The things on the orbit, split into the half behind the character and the half in front. */
function orbitOf(c, P, O, { still, from }) {
  const list = orbiters(c), N = list.length, dur = 26, tilt = -4 * Math.PI / 180, K = O.k, thread = P.dark ? '#fff' : P.accent; if (!N) return { defs: '', css: '', back: '', front: '', list };
  const pt = a => { const u = O.rx * Math.cos(a), v = O.ry * Math.sin(a); return [n(O.x + u * Math.cos(tilt) - v * Math.sin(tilt)), n(O.y + u * Math.sin(tilt) + v * Math.cos(tilt))]; };
  const [r0, l0] = [pt(0), pt(Math.PI)], arc = (a, b) => `M${a.join(' ')}A${O.rx} ${O.ry} -4 0 1 ${b.join(' ')}`, orbit = arc(r0, l0) + `A${O.rx} ${O.ry} -4 0 1 ${r0.join(' ')}`;
  const defs = list.map((t, i) => { const label = clip(t.name, 18), w = widthOf(label, fonts.regular, 21) + 26;
    return `<g id="t${i}"><circle r="78" fill="url(#hz${i})"/><rect x="-42" y="-42" width="84" height="84" rx="19" fill="#0C0E14" fill-opacity=".92" stroke="${t.color}" stroke-width="2.500"/>${t.icon ? `<g fill="none" stroke="${t.color}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" transform="scale(1.08)">${t.icon}</g>` : T(t.letter, fonts.bold, 48, 0, 17, t.color, { anchor: 'middle' })}</g><g id="n${i}"><rect x="${n(-w / 2)}" y="50" width="${n(w)}" height="33" rx="16.500" fill="#0C0E14" fill-opacity=".9"/>${T(label, fonts.regular, 21, 0, 73, c.C.ink, { anchor: 'middle' })}</g>${halo('hz' + i, t.color, .34)}`; }).join('');
  // Parked places for people who switched motion off: in front and at the sides, never over the face.
  const slots = { 1: [160], 2: [160, 20], 3: [160, 90, 20], 4: [190, 130, 50, 350], 5: [200, 136, 90, 44, 335], 6: [205, 150, 112, 68, 30, 335] }[N];
  const half = front => list.map((_, i) => {
    if (still) { const a = slots[i] * Math.PI / 180, f = Math.sin(a) >= -.01; return f === front ? `<g transform="translate(${pt(a)}) scale(${n(K * (f ? 1 + .14 * Math.sin(a) : .8))})"><use href="#t${i}"/><use href="#n${i}"/></g>` : ''; }
    const b = `begin="${n(-i * dur / N - 3)}s" dur="${dur}s" repeatCount="indefinite"`;
    return `<g opacity="0"><animate attributeName="opacity" calcMode="discrete" values="${front ? '1;0' : '0;1'}" keyTimes="0;.5" ${b}/><animateMotion path="${orbit}" ${b}/><g><animateTransform attributeName="transform" type="scale" values="${[.88, 1.14, .88, .64, .88].map(v => n(v * K)).join(';')}" keyTimes="0;.25;.5;.75;1" ${b}/><use href="#t${i}"/>${front ? `<use href="#n${i}" opacity="0"><animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;.05;.45;.5;1" ${b}/></use>` : ''}</g></g>`;
  }).join('');
  return { list, defs, css: `.orb{transform-origin:${from};animation:orb 1.8s cubic-bezier(.2,.9,.25,1) 3.4s backwards}@keyframes orb{from{opacity:0;transform:scale(.04) rotate(-24deg)}}.dash{animation:dash 5s linear infinite}@keyframes dash{to{stroke-dashoffset:-400}}`,
    back: `<g class="orb"><path d="${orbit}" fill="none" stroke="${thread}" stroke-opacity="${P.dark ? .14 : .25}" stroke-width="2"/>${half(false)}</g>`,
    front: `<g class="orb"><path class="dash" d="${arc(r0, l0)}" fill="none" stroke="${thread}" stroke-opacity=".5" stroke-width="2.500" stroke-dasharray="3 17" stroke-linecap="round"/>${half(true)}</g>` };
}

const wrap = (W, H, crop, defs, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 ${crop} ${W} ${H}" width="${W}" height="${H}"><defs>${defs}</defs>${body}</svg>`;

export async function hero(c, P, poses, { m = false, still = false, picture = '' } = {}) {
  const { C } = c, cells = c.look.opening === 'squares', W = m ? 640 : 1280, S = m ? 780 : 700, crop = cells ? m ? 170 : 96 : 0, SH = S - crop, lit = P.dark || !cells;
  const room = rooms[c.room](W, S, C, m), cx = m ? 330 : 790, cw = m ? 425 : cells ? 455 : 500, ch = cw * 1.2, bottom = S - (m ? 50 : 34), desk = S - (m ? 104 : 96);
  const man = character(poses, ['base', 'smile', 'laugh'], cx - cw / 2, bottom - ch, cw, { still }), body = character(poses, ['base'], cx - cw / 2, bottom - ch, cw, { still: true }).svg;
  const lx = m ? 118 : 520, ly = desk + 34, lw = m ? 178 : 214, lh = lw * .62, badge = [...c.name][0].toUpperCase();
  const orb = orbitOf(c, P, m ? { x: 324, y: 520, rx: 246, ry: 80, k: .74 } : { x: 800, y: cells ? 392 : 372, rx: 392, ry: 112, k: 1 }, { still, from: `${lx}px ${ly - lh / 2}px` });

  // The desk
  const mug = (x, y) => `<g transform="translate(${x} ${y})"><path class="stm" d="M-9 -66q-9 -13 0 -25t0 -25M9 -66q-9 -13 0 -25t0 -25" fill="none" stroke="${lit ? '#fff' : P.soft}" stroke-opacity=".4" stroke-width="4" stroke-linecap="round"/><path d="M22 -45h11q12 0 12 13t-12 13h-13" fill="none" stroke="${C.second}" stroke-width="7"/><path d="M-26 -54H26L22 0H-22Z" fill="${C.second}"/><path d="M-26 -54H-10L-12 0H-22Z" fill="#fff" opacity=".22"/><ellipse cy="-54" rx="26" ry="6" fill="#2A1A14"/></g>`;
  const table = `<path d="M0 ${desk}H${W}V${S + 40}H0Z" fill="url(#dk)"/><path d="M0 ${desk}H${W}" stroke="${lit ? C.accent : P.accent}" stroke-opacity=".7" stroke-width="3"/><ellipse cx="${cx}" cy="${desk + 10}" rx="${cw * .48}" ry="13" fill="#000" opacity="${lit ? .4 : .14}"/>` +
    `<ellipse class="glow" cx="${lx}" cy="${ly - lh * .4}" rx="${lw * .8}" ry="${lh * .9}" fill="url(#lg)"/><rect x="${lx - lw / 2}" y="${ly - lh}" width="${lw}" height="${lh}" rx="13" fill="url(#lp)" stroke="#5A6072" stroke-width="2"/><path d="M${lx - lw / 2 - 16} ${ly}H${lx + lw / 2 + 16}L${lx + lw / 2 + 8} ${ly + 11}H${lx - lw / 2 - 8}Z" fill="#4A5062"/><g class="glow">${T(badge, fonts.bold, lh * .5, lx, ly - lh * .32, C.accent, { anchor: 'middle' })}</g>` + mug(m ? 560 : 1050, desk + 40);

  // The room: one of the built-in ones, a picture, or a drawing the user's agent made
  let back = room.back, roomCss = room.css, roomDefs = room.defs; const own = m ? c.drawn.phone || c.drawn.wide : c.drawn.wide;
  if (own) { const d = ownDrawing(readFileSync(own, 'utf8'), 'own-', 'scene.drawing'), k = Math.max(W / d.box[2], S / d.box[3]); back = `<rect width="${W}" height="${S}" fill="${C.deep}"/><g transform="translate(${n((W - d.box[2] * k) / 2)} ${n((S - d.box[3] * k) / 2)}) scale(${n(k)}) translate(${-d.box[0]} ${-d.box[1]})">${d.body}</g>`; roomCss = d.css; roomDefs = ''; }
  else if (picture) { back = `<image href="${picture}" width="${W}" height="${S}" preserveAspectRatio="xMidYMid slice"/><rect width="${W}" height="${S}" fill="${C.deep}" opacity=".3"/>`; }
  const defs = sharedDefs(C) + roomDefs + halo('lg', lit ? C.accent : P.accent, lit ? .5 : .2) + `<linearGradient id="dk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${lit ? '#2E2833' : '#E9ECF1'}"/><stop offset="1" stop-color="${cells ? P.bg : C.bg}"/></linearGradient><linearGradient id="lp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3B4050"/><stop offset="1" stop-color="#1C1F29"/></linearGradient><linearGradient id="fd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.bg}" stop-opacity="0"/><stop offset=".8" stop-color="${P.bg}"/></linearGradient><clipPath id="sc"><rect y="${crop}" width="${W}" height="${SH}" rx="${cells ? 0 : 22}"/></clipPath>`;

  let top = '', y0 = 0, css = '', over = '', pale = '', G;
  if (cells) {
    const g = m ? 48 : 34, hi = c.greeting ? T(c.greeting, fonts.regular, fit(c.greeting, fonts.regular, g, W - 20), 3, m ? 46 : 38, P.ink) : ''; G = await graph(P, c.name, { W, y: c.greeting ? m ? 78 : 60 : 6, m, shape: c.look.cell, color: P.accent });
    top = hi + G.svg; y0 = Math.round((c.greeting ? m ? 78 : 60 : 6) + G.h + 20); css += G.css;
    if (!still || !P.dark) { const mz = await mosaic(P, { scene: wrap(W, SH, crop, defs, back + body + (P.dark ? table : '')), person: wrap(W, SH, crop, `<clipPath id="up"><rect y="${crop}" width="${W}" height="${desk - crop}"/></clipPath>`, `<g clip-path="url(#up)">${body}</g>`), W, H: SH, cell: m ? 8 : 10, focus: [cx, bottom - ch * .55 - crop], shape: c.look.cell, color: P.accent }); over = `<g transform="translate(0 ${crop})">${mz.over}</g>`; pale = mz.room && `<g transform="translate(0 ${crop})">${mz.room}</g>`; css += mz.css; }
    else css += '.xq{opacity:0}';
  } else {
    const sign = (s, f, size, x, y, col, cls) => { const d = text(s, { f, size, x, y }).d; return `<g class="${cls}"><path d="${d}" fill="none" stroke="${col}" stroke-width="14" stroke-linejoin="round" opacity=".14"/><path d="${d}" fill="none" stroke="${col}" stroke-width="6" stroke-linejoin="round" opacity=".34"/><path d="${d}" fill="#fff"/></g>`; };
    const nx = m ? 38 : 60, nw = m ? 564 : 470, shown = widthOf(c.name, fonts.bold, 44) <= nw ? c.name : c.name.split(/\s+/)[0], ns = fit(shown, fonts.bold, m ? 94 : 92, nw), ny = m ? 88 + ns * .98 : 100 + ns * .98;
    pale = ''; over = ''; back += (c.greeting ? sign(c.greeting, fonts.regular, fit(c.greeting, fonts.regular, m ? 48 : 44, nw), nx + 2, m ? 82 : 92, C.second, 'n2') : '') + sign(shown, fonts.bold, ns, nx, ny, C.accent, 'n1') + dust(W, S, 6, m ? 12 : 20, C.accent);
    css += `.off{opacity:0;animation:off 2.4s both}@keyframes off{0%,18%{opacity:.94}24%{opacity:.6}28%{opacity:.88}40%{opacity:.5}45%{opacity:.7}100%{opacity:0}}.n1{animation:nf 1.1s 1.3s backwards,hum 7s 4s infinite}.n2{animation:nf 1.3s 1.7s backwards}@keyframes nf{0%{opacity:0}14%{opacity:1}20%{opacity:.1}42%{opacity:.9}50%{opacity:.25}70%,100%{opacity:1}}@keyframes hum{0%,93%,100%{opacity:1}94.5%{opacity:.55}96%{opacity:1}97%{opacity:.7}}`;
  }
  const yb = y0 + SH, h = title(c.headline, { size: m ? 62 : 56, x: 4, y: yb + (m ? 48 : 34) + (cells ? 0 : m ? 34 : 38), w: W - 12, lines: m ? 4 : 2, color: P.ink, hot: P.accent, cls: 'up' });
  const sub = c.subline ? para(c.subline, { size: m ? 32 : 28, x: 5, y: h.bottom + (m ? 58 : 48), w: W - 14, color: P.soft, accent: P.ink }) : { svg: '', bottom: h.bottom };
  css += (lit ? roomCss : '') + man.css + orb.css + `.up{animation:up .7s cubic-bezier(.2,.8,.2,1) 1.9s backwards}@keyframes up{from{opacity:0;transform:translateY(26px)}}.stm{animation:stm 4s ease-in-out infinite}@keyframes stm{50%{transform:translateY(-9px);opacity:.35}}`;
  const scene = lit ? `${back}${orb.back}${man.svg}${table}${cells && !still ? `<rect class="xc" y="${crop}" width="${W}" height="${SH}" fill="${P.bg}"/>` : ''}` : `${pale}${orb.back}<g class="xp">${man.svg}</g>${table}`;
  const out = `${top}<g transform="translate(0 ${y0 - crop})"><g clip-path="url(#sc)">${scene}${over}${cells ? `<rect y="${S - 60}" width="${W}" height="62" fill="url(#fd)"/>` : still ? '' : `<rect class="off" width="${W}" height="${S}" fill="#050608"/>`}</g>${cells ? `<path d="M0 ${S}V${crop}H${W}V${S}Z" fill="none" stroke="${P.bg}" stroke-width="5"/>` : ''}${orb.front}</g>${h.svg}${sub.svg}`;
  return frame({ W, H: sub.bottom + (m ? 40 : 30), r: 0, bg: P.bg, css, defs: defs + orb.defs, body: out, still, alt: `${c.name}${cells ? ', spelled in ' + { square: 'squares', dot: 'dots', dash: 'dashes' }[c.look.cell] + ' on a contribution graph' : ''}, with ${orb.list.length ? orb.list.map(t => t.name).join(', ') + ' circling around' : 'their character at a desk'}. ${plain(c.headline)} ${plain(c.subline)}`.trim() });
}
