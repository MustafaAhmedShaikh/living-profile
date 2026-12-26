import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { BADGES, BADGE_ICONS, CELLS, LINES, OPENINGS, KINDS, ROOMS, THEMES } from '../skills/living-profile/scripts/config.mjs';
import { cutout, prepare } from '../skills/living-profile/scripts/prepare.mjs';
import { draft, guessKind } from '../skills/living-profile/scripts/start.mjs';
import { root, sharp, SKILL } from './helper.mjs';

const person = async (bg, o = {}) => { const { x = 0, s = 1 } = o, svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="${bg}"/><stop offset="1" stop-color="${o.bg2 ?? bg}"/></linearGradient></defs><rect width="800" height="1000" fill="url(#g)"/>${o.extra ?? ''}<g transform="translate(${400 + x} 1000) scale(${s}) translate(-400 -1000)"><path d="M150 1100Q160 700 400 690Q640 700 650 1100Z" fill="#3355AA"/><circle cx="400" cy="450" r="200" fill="#C98F6B"/><path d="M200 430Q220 220 400 230Q580 220 600 430Q500 330 200 430Z" fill="#1A1210"/><circle cx="330" cy="460" r="20" fill="#111"/><circle cx="470" cy="460" r="20" fill="#111"/><path d="M340 560Q400 600 460 560" stroke="#722" stroke-width="12" fill="none"/></g></svg>`; return sharp(Buffer.from(svg)).png().toBuffer(); };
const raw = async b => { const { data, info } = await sharp(b).ensureAlpha().raw().toBuffer({ resolveWithObject: true }); return { d: data, w: info.width, h: info.height }; };
test('plain and softly shaded backgrounds are removed', async () => { for (const [a, b] of [['#00B140', '#00B140'], ['#E8E8EA', '#D2D4DA'], ['#24262C', '#30333B'], ['#FF00C8', '#FF00C8']]) { const i = cutout(await raw(await person(a, { bg2: b }))), at = (x, y) => i.d[(y * i.w + x) * 4 + 3]; assert.equal(at(20, 20), 0, a); assert.equal(at(780, 500), 0, a); assert.equal(at(400, 480), 255, a); assert.equal(at(400, 900), 255, a); } });
test('no green is left on the edges', async () => { const i = cutout(await raw(await person('#00B140'))); let n = 0; for (let p = 0; p < i.d.length; p += 4) if (i.d[p + 3] > 40 && i.d[p + 1] > i.d[p] + 25 && i.d[p + 1] > i.d[p + 2] + 25) n++; assert.equal(n, 0); });
test('a small watermark in the corner is dropped', async () => { const i = cutout(await raw(await person('#00B140', { extra: '<path d="M740 60l10 -24l10 24l24 10l-24 10l-10 24l-10 -24l-24 -10z" fill="#fff"/>' }))); assert.equal(i.d[(70 * i.w + 750) * 4 + 3], 0); });
test('a busy background is refused with advice', async () => { let e = ''; for (let i = 0; i < 200; i++) e += `<rect x="${i * 137 % 800}" y="${i * 89 % 700}" width="90" height="70" fill="hsl(${i * 47} 80% 50%)"/>`; await assert.rejects(async () => cutout(await raw(await person('#888888', { extra: e })), 'base'), /not one plain colour/); });
test('poses that drifted are moved back onto the base', async () => {
  const d = join(root, 'drift'), r = join(d, 'character/raw'); mkdirSync(r, { recursive: true }); writeFileSync(join(r, 'base.png'), await person('#00B140')); writeFileSync(join(r, 'smile.png'), await person('#00B140', { x: 34, s: 1.07 }));
  await prepare(d, () => {}); const [a, b] = await Promise.all(['base', 'smile'].map(async p => (await sharp(readFileSync(join(d, 'character', p + '.webp'))).raw().toBuffer()))); let off = 0, on = 0; for (let y = 0; y < 330; y++) for (let x = 0; x < 600; x++) { const i = (y * 600 + x) * 4; if (a[i + 3] > 128) on++; if ((a[i + 3] > 128) !== (b[i + 3] > 128)) off++; } assert.ok(off / on < .02, `mismatch ${off / on}`);
});
test('a missing base picture is explained', async () => { const d = join(root, 'nobase'); mkdirSync(join(d, 'character/raw'), { recursive: true }); await assert.rejects(prepare(d, () => {}), /base.png/); });

test('the starter uses only public, original work', () => {
  const repo = (name, o = {}) => ({ name, fork: false, archived: false, private: false, stargazers_count: 0, pushed_at: '2026-01-01', html_url: 'https://github.com/a/' + name, topics: [], ...o });
  const p = draft({ login: 'a', name: null, bio: null, blog: 'a.dev' }, [repo('A'), repo('forked', { fork: true }), repo('old', { archived: true }), repo('best', { stargazers_count: 9, description: 'A CLI for notes' })]);
  assert.deepEqual(p.projects.map(q => q.name), ['best']); assert.equal(p.projects[0].kind, 'terminal'); assert.equal(p.links[0].url, 'https://a.dev'); assert.equal(p.headline, ''); assert.equal(guessKind(repo('thing')), 'library');
});
test('skill and plugin files agree with each other', () => {
  const md = readFileSync(join(SKILL, 'SKILL.md'), 'utf8'), get = f => md.match(new RegExp(`^${f}: (.*)$`, 'm'))[1]; assert.equal(get('name'), 'living-profile'); assert.ok(get('description').length <= 1024); assert.ok(get('compatibility').length <= 500);
  for (const [, f] of md.matchAll(/\]\((references\/[^)]+)\)/g)) assert.ok(existsSync(join(SKILL, f)), f);
  const P = f => JSON.parse(readFileSync(new URL('../.claude-plugin/' + f, import.meta.url), 'utf8')); assert.equal(P('plugin.json').name, P('marketplace.json').plugins[0].name);
  const cfg = readFileSync(join(SKILL, 'references/config.md'), 'utf8'); for (const w of [...KINDS, ...ROOMS, ...Object.keys(THEMES), ...OPENINGS, ...CELLS, ...LINES, ...BADGES, ...BADGE_ICONS]) assert.ok(cfg.includes(w), w);
});
test('an outstretched arm is kept, not cut off', async () => {
  const d = join(root, 'arm'), r = join(d, 'character/raw'); mkdirSync(r, { recursive: true }); writeFileSync(join(r, 'base.png'), await person('#00B140')); writeFileSync(join(r, 'pointing.png'), await person('#00B140', { extra: '<path d="M600 860L775 640" stroke="#C98F6B" stroke-width="44" stroke-linecap="round"/>' }));
  const said = []; await prepare(d, m => said.push(m)); const { data, info } = await sharp(readFileSync(join(d, 'character/pointing.webp'))).raw().toBuffer({ resolveWithObject: true });
  for (let y = 0; y < info.height; y++) assert.ok(data[(y * info.width + info.width - 1) * 4 + 3] < 40, 'the arm touches the edge of the canvas'); let hand = 0; for (let i = 0; i < data.length; i += 4) if (data[i + 3] > 200 && (i / 4 % info.width) > info.width * .8) hand++; assert.ok(hand > 300, 'the hand is missing');
});
test('a pose cut off by its own picture is reported', async () => { const d = join(root, 'cut'), r = join(d, 'character/raw'); mkdirSync(r, { recursive: true }); writeFileSync(join(r, 'base.png'), await person('#00B140')); writeFileSync(join(r, 'waving.png'), await person('#00B140', { extra: '<rect x="600" y="500" width="300" height="150" fill="#C98F6B"/>' })); const said = []; await prepare(d, m => said.push(m)); assert.match(said.join('\n'), /waving is cut off at the side/); });
test('skin keeps its colour on every backdrop', async () => { for (const bg of ['#FF00C8', '#D8402A', '#F08A24', '#2050E0', '#00B140']) { const i = cutout(await raw(await person(bg))), at = y => { for (let x = 0; x < i.w; x++) if (i.d[(y * i.w + x) * 4 + 3] > 250) return i.d.subarray((y * i.w + x + 1) * 4, (y * i.w + x + 1) * 4 + 3); }; const p = at(560); assert.ok(Math.hypot(p[0] - 201, p[1] - 143, p[2] - 107) < 30, `${bg} turned skin into ${[...p]}`); } });
