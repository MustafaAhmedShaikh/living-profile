// The places the character can stand in. Each returns { back, front, css, defs } for a scene W wide and H tall.
import { n, rng } from './kit.mjs';

const glowCss = `.tw{animation:tw 4s ease-in-out infinite}@keyframes tw{50%{opacity:.25}}`;

function codeLines(x, y, w, h, rows, cols, seed) {
  const R = rng(seed), lh = h / (rows + 1), ind = [0, .06, .12, .12, .06, 0, .06, .12, .18, .12, .06, 0]; let s = '', k = 0;
  for (let r = 0; r < rows; r++) {
    let u = .06 + ind[r % 12];
    for (let p = 0; p < 3; p++) { const q = R(.09, .26); if (u + q > .94) break; s += `<rect class="cd" style="animation-delay:${n(k++ * .16)}s" x="${n(x + u * w)}" y="${n(y + (r + .7) * lh)}" width="${n(q * w)}" height="${n(lh * .46)}" rx="${n(lh * .2)}" fill="${cols[Math.floor(R(0, cols.length - .01))]}"/>`; u += q + .03; }
  }
  return s;
}
const codeCss = `.cd{opacity:.9;animation:cd 9s infinite}@keyframes cd{0%{opacity:0}2%,86%{opacity:.9}92%,100%{opacity:0}}`;

function monitor(x, y, w, C, seed) {
  const h = w * .62;
  return `<ellipse cx="${x + w / 2}" cy="${y + h / 2}" rx="${w * .85}" ry="${h * .95}" fill="url(#rmA)"/><path d="M${x + w * .43} ${y + h}h${w * .14}l${w * .04} ${w * .16}h${-w * .22}z" fill="#1B1D24"/><rect x="${x + w * .28}" y="${y + h + w * .15}" width="${w * .44}" height="${w * .03}" rx="4" fill="#2A2D36"/>` +
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="#262932"/><rect x="${x + 7}" y="${y + 7}" width="${w - 14}" height="${h - 14}" rx="7" fill="#0C0E15"/>` +
    `<circle cx="${x + 22}" cy="${y + 21}" r="4" fill="#FF6B61"/><circle cx="${x + 35}" cy="${y + 21}" r="4" fill="#F5C04E"/><circle cx="${x + 48}" cy="${y + 21}" r="4" fill="#5CD07A"/>` +
    codeLines(x + 7, y + 30, w - 14, h - 44, 9, [C.mint, C.cyan, C.accent, C.ink, C.second], seed);
}

function studio(W, H, C, m) {
  const R = rng(21), books = (x, y, w) => { let s = '', u = x; while (u < x + w - 14) { const bw = R(10, 19), bh = R(46, 74), c = [C.accent, C.second, '#4A4F5E', '#6B7182', '#34384A'][Math.floor(R(0, 4.99))]; s += `<rect x="${n(u)}" y="${n(y - bh)}" width="${n(bw)}" height="${n(bh)}" rx="2" fill="${c}" opacity=".72"/><path d="M${n(u + bw * .3)} ${n(y - bh + 9)}h${n(bw * .4)}" stroke="#fff" stroke-opacity=".4" stroke-width="2"/>`; u += bw + 2; } return s; };
  const plant = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><g class="leaf"><path d="M0 -26Q-34 -46 -30 -84Q-4 -66 0 -26M0 -26Q30 -52 38 -88Q6 -76 0 -26M0 -26Q-4 -70 6 -104Q22 -66 0 -26" fill="#3E8F64"/><path d="M0 -26Q-22 -54 -28 -78M0 -26Q22 -58 34 -82M0 -26Q4 -70 6 -96" stroke="#79CF9C" stroke-width="2" fill="none"/></g><path d="M-20 -28H20L14 0H-14Z" fill="${C.second}"/><path d="M-22 -34H22V-24H-22Z" fill="${C.second}"/><path d="M-20 -24H20L19 -19H-19Z" fill="#000" opacity=".22"/></g>`;
  const sx = m ? W - 150 : W - 300, sw = m ? 190 : 330, shelf = y => `<rect x="${sx}" y="${y}" width="${sw}" height="11" rx="3" fill="#3A3240"/><rect x="${sx}" y="${y + 11}" width="${sw}" height="3" fill="${C.accent}"/><rect x="${sx}" y="${y + 14}" width="${sw}" height="64" fill="url(#rmS)"/>`;
  let panel = ''; for (let x = 0; x < W; x += m ? 80 : 106) panel += `<path d="M${x} 0V${H}" stroke="#000" stroke-opacity=".2" stroke-width="3"/><path d="M${x + 3} 0V${H}" stroke="#fff" stroke-opacity=".03" stroke-width="2"/>`;
  const back = `<rect width="${W}" height="${H}" fill="url(#rmW)"/>${panel}<ellipse class="tw" style="animation-duration:6s" cx="${m ? W / 2 : W * .63}" cy="${H * .42}" rx="${m ? 330 : 440}" ry="${H * .52}" fill="url(#rmB)"/>` +
    shelf(m ? 268 : 190) + books(sx + (m ? 60 : 24), m ? 268 : 190, m ? 74 : 130) + (m ? '' : plant(sx + 240, 190, .82)) + shelf(m ? 420 : 370) + (m ? plant(sx + 90, 420, .7) : books(sx + 130, 370, 150) + `<g transform="translate(${sx + 66} 370)"><path d="M-22 0H22M0 0V-20" stroke="${C.second}" stroke-width="8" stroke-linecap="round"/><path d="M-24 -72H24Q24 -20 0 -20Q-24 -20 -24 -72Z" fill="${C.second}"/><path d="M-24 -62H-38Q-38 -36 -18 -36M24 -62H38Q38 -36 18 -36" fill="none" stroke="${C.second}" stroke-width="6"/></g>`) +
    monitor(m ? -70 : 66, m ? 442 : 336, m ? 210 : 330, C, 5);
  return { back, css: glowCss + codeCss + `.leaf{transform-origin:0 -26px;animation:leaf 5s ease-in-out infinite}@keyframes leaf{50%{transform:rotate(3deg)}}`,
    defs: `<linearGradient id="rmW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.deep}"/><stop offset="1" stop-color="${C.bg}"/></linearGradient><linearGradient id="rmS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.accent}" stop-opacity=".34"/><stop offset="1" stop-color="${C.accent}" stop-opacity="0"/></linearGradient>` };
}

function space(W, H, C, m) {
  const R = rng(8); let stars = ''; for (let i = 0; i < (m ? 60 : 110); i++) stars += `<circle ${i % 3 ? '' : `class="tw" style="animation-delay:${n(-R(0, 4))}s"`} cx="${n(R(0, W))}" cy="${n(R(0, H * .86))}" r="${n(R(.7, 2.3))}" fill="${i % 9 ? '#fff' : C.second}" opacity="${n(R(.4, 1))}"/>`;
  const px = m ? W - 70 : W - 170, py = m ? 330 : 190, pr = m ? 100 : 128;
  const back = `<rect width="${W}" height="${H}" fill="#070812"/><ellipse cx="${W * .24}" cy="${H * .62}" rx="${W * .42}" ry="${H * .5}" fill="url(#rmA)"/><ellipse class="tw" style="animation-duration:8s" cx="${m ? W / 2 : W * .63}" cy="${H * .42}" rx="${W * .4}" ry="${H * .55}" fill="url(#rmB)"/>${stars}` +
    `<path class="shoot" d="M0 0L-120 -46" stroke="url(#rmT)" stroke-width="4" stroke-linecap="round" opacity="0"/>` +
    `<g transform="translate(${px} ${py})"><path d="M${-pr * 1.7} ${pr * .5}A${pr * 1.8} ${pr * .42} -16 0 1 ${pr * 1.7} ${-pr * .5}" fill="none" stroke="${C.second}" stroke-opacity=".55" stroke-width="11"/><circle r="${pr}" fill="url(#rmP)"/><path d="M${-pr * .92} ${-pr * .3}Q0 ${-pr * .02} ${pr * .95} ${-pr * .34}M${-pr * .98} ${pr * .14}Q0 ${pr * .44} ${pr * .99} ${pr * .06}" stroke="#000" stroke-opacity=".16" stroke-width="15" fill="none"/><path d="M${-pr * 1.7} ${pr * .5}A${pr * 1.8} ${pr * .42} -16 0 0 ${pr * 1.7} ${-pr * .5}" fill="none" stroke="${C.second}" stroke-width="11"/></g>` +
    (m ? '' : `<path d="M330 0L300 ${H}M1010 0L1040 ${H}" stroke="#171A28" stroke-width="20"/><path d="M341 0L311 ${H}M1021 0L1051 ${H}" stroke="#fff" stroke-opacity=".08" stroke-width="2"/>`) + `<path d="M0 0H${W}V22Q${W / 2} 58 0 22Z" fill="#171A28"/>` +
    monitor(m ? -70 : 56, m ? 450 : 356, m ? 210 : 300, C, 12);
  return { back, css: glowCss + codeCss + `.shoot{animation:shoot 9s linear infinite}@keyframes shoot{0%,40%{opacity:0;transform:translate(${W * .3}px,40px)}42%{opacity:1}50%{opacity:0;transform:translate(${W * .75}px,${H * .32}px)}100%{opacity:0}}`,
    defs: `<radialGradient id="rmP" cx=".32" cy=".28" r=".85"><stop offset="0" stop-color="${C.second}"/><stop offset=".45" stop-color="${C.accent}"/><stop offset="1" stop-color="#0A0A16"/></radialGradient><linearGradient id="rmT"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient>` };
}

function city(W, H, C, m) {
  const R = rng(17); let sky = '';
  const row = (base, lo, hi, fill, lit) => { let x = -10; while (x < W) { const w = R(46, 108), h = R(lo, hi), y = base - h; sky += `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(H - y)}" fill="${fill}"/>`; if (lit) for (let a = x + 9; a < x + w - 12; a += 17) for (let b = y + 14; b < base - 8; b += 23) if (R(0, 1) > .56) sky += `<rect ${R(0, 1) > .8 ? `class="tw" style="animation-delay:${n(-R(0, 5))}s;animation-duration:${n(R(4, 9))}s"` : ''} x="${n(a)}" y="${n(b)}" width="8" height="11" fill="${R(0, 1) > .3 ? C.gold : C.cyan}" opacity="${n(R(.35, .85))}"/>`; x += w + R(-4, 8); } };
  row(H * .8, H * .34, H * .58, '#1A1D36', false); row(H * .86, H * .16, H * .42, '#101224', true);
  const back = `<rect width="${W}" height="${H}" fill="url(#rmK)"/><circle cx="${m ? W - 96 : W - 190}" cy="${m ? 268 : 120}" r="${m ? 44 : 56}" fill="#FFF3D6"/><circle cx="${m ? W - 96 : W - 190}" cy="${m ? 268 : 120}" r="${m ? 120 : 160}" fill="url(#rmM)"/>${sky}<ellipse class="tw" style="animation-duration:6s" cx="${m ? W / 2 : W * .63}" cy="${H * .55}" rx="${W * .36}" ry="${H * .5}" fill="url(#rmB)"/>` +
    `<path d="M0 ${H * .8}H${W}" stroke="#2C3050" stroke-width="7"/>` + Array.from({ length: Math.ceil(W / 64) }, (_, i) => `<path d="M${i * 64 + 20} ${H * .8}V${H}" stroke="#2C3050" stroke-width="5"/>`).join('') +
    `<path d="M-10 30Q${W * .25} -4 ${W * .5} 34T${W + 10} 34" fill="none" stroke="#0A0B16" stroke-width="3"/>` + Array.from({ length: m ? 8 : 14 }, (_, i, N = m ? 8 : 14) => { const u = (i + .5) / N, x = u * W, y = 38 - 17 * Math.sin(u * 2 * Math.PI); return `<g class="tw" style="animation-delay:${n(-i * .4)}s"><circle cx="${n(x)}" cy="${n(y)}" r="15" fill="url(#rmM)"/><circle cx="${n(x)}" cy="${n(y)}" r="5" fill="#FFE3A3"/></g>`; }).join('');
  return { back, css: glowCss, defs: `<linearGradient id="rmK" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.deep}"/><stop offset=".62" stop-color="${C.bg}"/><stop offset="1" stop-color="${C.accent}" stop-opacity=".5"/></linearGradient><radialGradient id="rmM"><stop offset="0" stop-color="#FFE3A3" stop-opacity=".45"/><stop offset="1" stop-color="#FFE3A3" stop-opacity="0"/></radialGradient>` };
}

export const rooms = { studio, space, city };
/** Glows every room (and a custom background picture) shares. */
export const sharedDefs = C => `<radialGradient id="rmA"><stop offset="0" stop-color="${C.cyan}" stop-opacity=".24"/><stop offset="1" stop-color="${C.cyan}" stop-opacity="0"/></radialGradient><radialGradient id="rmB"><stop offset="0" stop-color="${C.accent}" stop-opacity=".5"/><stop offset=".55" stop-color="${C.accent}" stop-opacity=".15"/><stop offset="1" stop-color="${C.accent}" stop-opacity="0"/></radialGradient>`;
