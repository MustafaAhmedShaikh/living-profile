#!/usr/bin/env node
// node build.mjs <folder>   Reads <folder>/profile.json and <folder>/character, writes <folder>/site and <folder>/preview.html
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { load, page } from './config.mjs';
import { hero } from './hero.mjs';
import { loadPose, useFonts } from './kit.mjs';
import { preview, readme } from './readme.mjs';
import { badge, draw, smallLink, strips } from './strips.mjs';
import { missing } from './type.mjs';

export async function build(dir) {
  const { c, errors, warnings } = load(dir);
  if (errors.length) throw new Error('Please fix these in profile.json:\n' + errors.map(e => '  - ' + e).join('\n'));
  useFonts(c.fonts); const poses = Object.fromEntries(Object.entries(c.pose).map(([k, f]) => [k, loadPose(f)])), alt = s => s.match(/<title>(.*?)<\/title>/)[1].replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
  let picture = '';
  if (c.image) { const t = { '.webp': 'webp', '.jpg': 'jpeg', '.jpeg': 'jpeg', '.png': 'png' }[extname(c.image).toLowerCase()]; if (!t) throw new Error('scene.image must be a .webp, .jpg or .png file.'); const b = readFileSync(c.image); if (b.length > 600_000) warnings.push(`scene.image is ${Math.round(b.length / 1024)} KB. Run prepare.mjs --room to shrink it.`); picture = `data:image/${t};base64,${b.toString('base64')}`; }

  missing.clear();
  const files = {}, P = { dark: page(c, 'dark'), light: page(c, 'light') }, home = `https://github.com/${c.username}?tab=repositories`, main = c.links[0]?.url ?? home, jobs = [];
  // A picture without a link opens as a raw file on GitHub, so every one leads somewhere.
  const parts = { badges: [], strips: [], small: [] }, list = await strips(c, poses, P), ways = [['dark', false], ['dark', true], ['light', false], ['light', true]], key = (name, t, m, still) => `${name}-${t}${m ? '-phone' : ''}${still ? '-still' : ''}`;
  for (const [t, m] of ways) {
    for (const still of [false, true]) jobs.push(hero(c, P[t], poses, { picture, m, still }).then(s => { files[key('hero', t, m, still)] = s; }));
    c.badges.forEach((b, i) => { files[key(b.id, t, m)] = badge(c, P[t], m, b, i); });
    list.forEach((s, i) => { files[key(s.name, t, m)] = draw(list, i, P[t], m); if (s.moves) files[key(s.name, t, m, true)] = draw(list, i, P[t], m, true); });
  }
  c.links.slice(1).forEach((l, i) => { for (const t of ['dark', 'light']) files[`${l.id}-${t}`] = smallLink(P[t], l, i); parts.small.push({ name: l.id, alt: l.label, link: l.url, small: true }); });
  await Promise.all(jobs);
  parts.hero = { name: 'hero', alt: alt(files['hero-dark']), link: '#user-content-more', moves: true };
  parts.badges = c.badges.map(b => ({ name: b.id, alt: [b.title, b.text].filter(Boolean).join(', '), link: b.link || main }));
  parts.strips = list.map(s => ({ name: s.name, alt: s.alt.replace(/\s+/g, ' ').trim(), link: s.link || (s.name === 'intro' ? main : home), moves: s.moves }));

  if (missing.size) throw new Error('The built-in font cannot draw these characters:\n' + [...missing].map(([ch, where]) => `  - "${ch}" in "${where}"`).join('\n') + '\nRemove emoji, or write that text in Latin, Cyrillic or Vietnamese letters. Right-to-left and joined scripts are not supported yet.');

  const out = join(dir, 'site'); rmSync(join(out, 'assets'), { recursive: true, force: true }); mkdirSync(join(out, 'assets'), { recursive: true });
  for (const [f, s] of Object.entries(files)) writeFileSync(join(out, 'assets', f + '.svg'), s);
  // HEAD follows whatever the default branch is called.
  writeFileSync(join(out, 'README.md'), readme(c, parts, `https://raw.githubusercontent.com/${c.username}/${c.username}/HEAD/assets/`));
  writeFileSync(join(dir, 'preview.html'), preview(c, parts));
  return { files, warnings, c, parts };
}

if (process.argv[1] && import.meta.filename === resolve(process.argv[1])) {
  const dir = resolve(process.argv[2] ?? '.');
  try {
    const { files, warnings, c } = await build(dir), kb = Object.values(files).reduce((a, s) => a + s.length, 0) / 1024;
    for (const w of warnings) console.log('Note: ' + w);
    console.log(`Built ${Object.keys(files).length} pictures (${Math.round(kb)} KB) with poses: ${Object.keys(c.pose).join(', ')}.\nPreview: ${join(dir, 'preview.html')}\nNext: node check.mjs "${dir}"`);
  } catch (e) { console.error(e.message); process.exit(1); }
}
