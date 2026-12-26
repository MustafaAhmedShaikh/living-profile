// Reads profile.json, fills in defaults and explains every mistake in plain words.
import { existsSync, readFileSync } from 'node:fs';
import { isAbsolute, join, relative, resolve } from 'node:path';

export const THEMES = {
  ember:  { accent: '#FF5A4F', second: '#F2B04E', bg: '#17161B', deep: '#0F0E12' },
  ocean:  { accent: '#3FB8FF', second: '#5CF2C8', bg: '#10192A', deep: '#0A101C' },
  forest: { accent: '#6FE08A', second: '#F4C95D', bg: '#122019', deep: '#0B1510' },
  violet: { accent: '#B48CFF', second: '#FF8AD1', bg: '#1B1630', deep: '#110D20' },
  sunset: { accent: '#FF9A5A', second: '#FF6B9D', bg: '#241626', deep: '#170D19' },
  mono:   { accent: '#F4F1EA', second: '#A9AEB8', bg: '#17181B', deep: '#0E0F11' },
};
const BASE = { ink: '#F4F1EA', soft: '#B9BEC8', mint: '#5CF2A0', pink: '#FF8AE2', cyan: '#4FE6E6', gold: '#F2C14E', coral: '#FF8089' };
export const ROOMS = ['studio', 'space', 'city'];
export const KINDS = ['terminal', 'web', 'mobile', 'data', 'ai', 'game', 'library', 'security', 'automation', 'creative'];
export const POSES = ['base', 'smile', 'laugh', 'surprised', 'thinking', 'pointing', 'waving', 'blink'];

export const OPENINGS = ['squares', 'sign'], CELLS = ['square', 'dot', 'dash'], LINES = ['cable', 'circuit', 'thread'], BADGES = ['hex', 'circle', 'shield', 'square'];
export const BADGE_ICONS = ['home', 'code', 'tools', 'clock', 'lab', 'chat', 'star', 'book', 'heart', 'globe', 'music', 'camera', 'pen', 'trophy', 'bolt', 'pin'];

const hex = /^#[0-9a-f]{6}$/i;
const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
export const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };

/** `a` blended over `b`. */
export const mix = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * k + parseInt(b.slice(i, i + 2), 16) * (1 - k)).toString(16).padStart(2, '0')).join('');
/** Darkens a colour only as far as it needs to be readable on white. */
export const onWhite = (h, want = 4.6) => { let c = h; for (let k = .97; contrast(c, '#FFFFFF') < want && k > .1; k -= .03) c = mix(h, '#000000', k); return c; };
/** The two GitHub page colours, and everything drawn straight on them. */
export function page(c, id) {
  const dark = id === 'dark', col = h => dark ? h : onWhite(h), P = dark ? { bg: '#0D1117', empty: '#161B22', ink: '#F4F1EA', soft: '#A9AEB8', cord: '#30363D', panel: '#0E131B', on: '#0B0E13', glow: .26 } : { bg: '#FFFFFF', empty: '#EBEDF0', ink: '#1F2328', soft: '#59636E', cord: '#D1D9E0', panel: '#FFFFFF', on: '#FFFFFF', glow: .14 };
  return { id, dark, ...P, col, accent: col(c.C.accent), second: col(c.C.second), mint: col(c.C.mint), pink: col(c.C.pink), gold: col(c.C.gold), cyan: col(c.C.cyan), coral: col(c.C.coral) };
}

export function load(dir) {
  const file = join(dir, 'profile.json'), errors = [], warnings = [];
  if (!existsSync(file)) throw new Error(`No profile.json in ${dir}. Run start.mjs first.`);
  let raw; try { raw = JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, '')); } catch (e) { throw new Error(`profile.json is not valid JSON: ${e.message}`); }
  const need = (v, name) => { if (typeof v !== 'string' || !v.trim()) errors.push(`"${name}" is missing.`); return typeof v === 'string' ? v.trim() : ''; };
  const opt = (v, name) => { if (v == null) return ''; if (typeof v !== 'string') { errors.push(`"${name}" must be text.`); return ''; } return v.trim(); };
  const url = (v, name) => { const s = opt(v, name); if (s && !/^(https?:\/\/[^\s"<>]+|mailto:[^\s"<>]+)$/i.test(s)) errors.push(`"${name}" must be a full link starting with https:// or mailto: (got "${s}").`); return s; };
  const long = (s, max, name) => { if (s.length > max) warnings.push(`"${name}" is ${s.length} characters. Under ${max} reads better.`); return s; };

  const c = {
    username: need(raw.username, 'username'), name: long(need(raw.name, 'name'), 32, 'name'), greeting: raw.greeting == null ? "Hi, I'm" : opt(raw.greeting, 'greeting'),
    headline: long(need(raw.headline, 'headline'), 70, 'headline'), subline: long(opt(raw.subline, 'subline'), 90, 'subline'), about: long(need(raw.about, 'about'), 280, 'about'),
    introTitle: long(opt(raw.introTitle, 'introTitle'), 40, 'introTitle'), linksTitle: long(opt(raw.linksTitle, 'linksTitle') || 'Come and say *hello.*', 48, 'linksTitle'),
  };
  if (c.username && !/^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(c.username)) errors.push(`"username" is not a valid GitHub username (got "${c.username}").`);

  let t = raw.theme ?? 'ember';
  if (typeof t === 'string') { if (!Object.hasOwn(THEMES, t)) errors.push(`"theme" must be one of ${Object.keys(THEMES).join(', ')}, or an object with your own colours.`); t = THEMES[t] ?? THEMES.ember; }
  else { t = { ...THEMES.ember, ...t }; for (const k of ['accent', 'second', 'bg', 'deep']) if (!hex.test(t[k])) { errors.push(`theme.${k} must be a colour like #FF5A4F.`); t[k] = THEMES.ember[k]; } }
  c.C = { ...BASE, ...Object.fromEntries(['accent', 'second', 'bg', 'deep'].map(k => [k, t[k]])) };
  if (contrast(c.C.ink, c.C.bg) < 7) errors.push('theme.bg is too light. The page uses light text, so pick a dark background.');
  for (const k of ['accent', 'second']) if (contrast(c.C[k], c.C.bg) < 4.5) errors.push(`theme.${k} is too close to theme.bg to read. Pick a brighter colour.`);
  c.cycle = [c.C.accent, c.C.mint, c.C.pink, c.C.gold, c.C.cyan, c.C.coral];

  /** A file the user or their agent made, which must sit inside the work folder. */
  const own = (v, name, ext) => { const p = opt(v, name); if (!p) return ''; const q = resolve(dir, p), rel = relative(resolve(dir), q); if (rel.startsWith('..') || isAbsolute(rel)) { errors.push(`${name} must be inside the work folder.`); return ''; } if (!ext.test(p)) { errors.push(`${name} must end in ${ext.source.replace(/[\\$()]/g, '').replaceAll('|', ' or ')}.`); return ''; } if (!existsSync(q)) { errors.push(`${name} points to a file that does not exist: ${q}`); return ''; } return q; };
  const lk = raw.look ?? {}, one = (v, list, name) => { if (v != null && !list.includes(v)) errors.push(`${name} must be one of ${list.join(', ')}.`); return list.includes(v) ? v : list[0]; };
  c.look = { opening: one(lk.opening, OPENINGS, 'look.opening'), cell: one(lk.cell, CELLS, 'look.cell'), line: one(lk.line, LINES, 'look.line'), badge: one(lk.badge, BADGES, 'look.badge') };
  c.fonts = { bold: own(lk.fonts?.bold, 'look.fonts.bold', /\.ttf$/i), regular: own(lk.fonts?.regular, 'look.fonts.regular', /\.ttf$/i) };

  const sc = raw.scene ?? {}; c.room = sc.room ?? 'studio';
  if (!ROOMS.includes(c.room)) errors.push(`scene.room must be one of ${ROOMS.join(', ')}.`);
  c.image = own(sc.image, 'scene.image', /\.(webp|png|jpg|jpeg)$/i);
  c.drawn = { wide: own(sc.drawing, 'scene.drawing', /\.svg$/i), phone: own(sc.drawingPhone, 'scene.drawingPhone', /\.svg$/i) };

  const list = (v, name) => { if (v == null) return []; if (!Array.isArray(v)) { errors.push(`"${name}" must be a list.`); return []; } return v; };
  c.projects = list(raw.projects, 'projects').map((p, i) => {
    const at = `projects[${i}]`; p ??= {};
    if (p.kind && !KINDS.includes(p.kind)) errors.push(`${at}.kind must be one of ${KINDS.join(', ')}.`);
    return { id: 'project-' + (i + 1), name: long(need(p.name, at + '.name'), 26, at + '.name'), kind: KINDS.includes(p.kind) ? p.kind : 'library', status: long(opt(p.status, at + '.status'), 16, at + '.status'),
      text: long(need(p.text, at + '.text'), 150, at + '.text'), link: url(p.link, at + '.link'), button: long(opt(p.button, at + '.button') || 'Take a look', 24, at + '.button'), tags: list(p.tags, at + '.tags').map((t, k) => long(opt(t, `${at}.tags[${k}]`), 24, `${at}.tags[${k}]`)).filter(Boolean).slice(0, 4), art: own(p.art, at + '.art', /\.svg$/i), color: c.cycle[i % c.cycle.length] };
  });
  if (c.projects.length > 6) errors.push(`${c.projects.length} projects is too many for one page. Keep the best 6.`);
  c.skills = list(raw.skills, 'skills').map((s, i) => opt(s, `skills[${i}]`)).filter(Boolean).slice(0, 6);
  if (raw.lab) c.lab = { title: opt(raw.lab.title, 'lab.title') || 'In the *lab*', text: long(need(raw.lab.text, 'lab.text'), 170, 'lab.text'), link: url(raw.lab.link, 'lab.link'), button: opt(raw.lab.button, 'lab.button') };
  c.badges = list(raw.badges, 'badges').map((b, i) => { const at = `badges[${i}]`; b ??= {}; return { id: 'badge-' + (i + 1), icon: one(b.icon, BADGE_ICONS, at + '.icon'), title: long(need(b.title, at + '.title'), 16, at + '.title'), text: long(opt(b.text, at + '.text'), 22, at + '.text'), link: url(b.link, at + '.link'), color: c.cycle[i % c.cycle.length] }; });
  if (c.badges.length > 6) errors.push(`${c.badges.length} badges is too many. Keep the best 6.`);
  if (raw.service) { const v = raw.service; c.service = { title: need(v.title, 'service.title'), text: long(need(v.text, 'service.text'), 150, 'service.text'), words: list(v.words, 'service.words').map((t, i) => long(opt(t, `service.words[${i}]`), 12, `service.words[${i}]`)).filter(Boolean).slice(0, 4), steps: list(v.steps, 'service.steps').map((t, i) => long(need(t, `service.steps[${i}]`), 16, `service.steps[${i}]`)), link: url(v.link, 'service.link'), button: opt(v.button, 'service.button') || 'See how it works' }; if (c.service.steps.length < 2 || c.service.steps.length > 3) errors.push('service.steps needs two or three short steps.'); }
  c.links = list(raw.links, 'links').map((l, i) => ({ id: 'link-' + (i + 1), label: long(need(l?.label, `links[${i}].label`), 28, `links[${i}].label`), url: url(need(l?.url, `links[${i}].url`), `links[${i}].url`) }));

  c.pose = {};
  for (const p of POSES) { const f = join(dir, 'character', p + '.webp'); if (existsSync(f)) c.pose[p] = f; }
  if (!c.pose.base) errors.push('No character yet. Put pictures in character/raw (at least base.png) and run prepare.mjs.');
  return { c, errors, warnings };
}
