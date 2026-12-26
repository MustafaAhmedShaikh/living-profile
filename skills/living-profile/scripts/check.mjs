#!/usr/bin/env node
// node check.mjs <folder>   Confirms the site is safe for GitHub and saves still pictures of every panel in <folder>/shots.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { png } from './raster.mjs';

export async function check(dir) {
  const A = join(dir, 'site', 'assets'), bad = [], shots = join(dir, 'shots'); let total = 0;
  if (!existsSync(A)) throw new Error('Nothing built yet. Run build.mjs first.');
  rmSync(shots, { recursive: true, force: true }); mkdirSync(shots, { recursive: true });
  const names = readdirSync(A).filter(f => f.endsWith('.svg'));
  const one = async f => {
    const b = readFileSync(join(A, f)), s = b.toString().replace(/<title>.*?<\/title>/s, ''), kb = b.length / 1024; total += kb;
    if (/<script|<foreignObject|<iframe|\son\w+\s*=|javascript:|@import/i.test(s)) bad.push(`${f}: contains something GitHub blocks`);
    if (/(?:href|src)="(?!#|data:image\/(?:webp|png|jpeg);base64,)/i.test(s) || /url\((?!#)/i.test(s)) bad.push(`${f}: loads something from outside the file`);
    if (/NaN|undefined|Infinity/.test(s.replace(/base64,[^"]+/g, ''))) bad.push(`${f}: has a broken number in it`);
    if (kb > 2500) bad.push(`${f}: ${Math.round(kb)} KB is too heavy, keep it under 2500 KB`);
    try { await png(b.toString(), join(shots, f.replace('.svg', '.png'))); } catch (e) { bad.push(`${f}: cannot be drawn (${e.message.split('\n')[0]})`); }
  };
  for (let i = 0; i < names.length; i += 4) await Promise.all(names.slice(i, i + 4).map(one));
  const md = readFileSync(join(dir, 'site', 'README.md'), 'utf8');
  for (const [, f] of md.matchAll(/\/HEAD\/assets\/([\w-]+\.svg)/g)) if (!names.includes(f)) bad.push(`README.md points to a missing picture: ${f}`);
  const extra = readdirSync(join(dir, 'site')).filter(f => !['README.md', 'assets', '.git'].includes(f)); if (extra.length) bad.push(`Unexpected files in site: ${extra.join(', ')}`);
  return { bad, total, count: names.length, shots };
}

if (process.argv[1] && import.meta.filename === resolve(process.argv[1])) {
  try { const r = await check(resolve(process.argv[2] ?? '.')); if (r.bad.length) { console.error('Problems:\n' + r.bad.map(b => '  - ' + b).join('\n')); process.exit(1); } console.log(`All ${r.count} pictures are safe for GitHub (${Math.round(r.total)} KB in total).\nLook at the pictures in ${r.shots}, starting with the four hero pictures that end in still.png.`); }
  catch (e) { console.error(e.message); process.exit(1); }
}
