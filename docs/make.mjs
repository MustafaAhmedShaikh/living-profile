// Redraws the pictures in this folder with Pip. Usage: node docs/make.mjs
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from '../skills/living-profile/scripts/build.mjs';
import { prepare } from '../skills/living-profile/scripts/prepare.mjs';

const docs = fileURLToPath(new URL('.', import.meta.url)), assets = join(docs, '../skills/living-profile/assets'), tmp = mkdtempSync(join(tmpdir(), 'lp-docs-')), demo = JSON.parse(readFileSync(join(assets, 'demo/profile.json'), 'utf8'));
execFileSync(process.execPath, [join(assets, 'demo/make-mascot.mjs'), join(tmp, 'character/raw')]); await prepare(tmp, () => {});
for (const f of readdirSync(docs)) if (f.endsWith('.svg')) rmSync(join(docs, f));
const save = async (profile, pick, extra) => { const d = join(tmp, 'w'); rmSync(d, { recursive: true, force: true }); mkdirSync(d); cpSync(join(tmp, 'character'), join(d, 'character'), { recursive: true }); if (extra) cpSync(extra, d, { recursive: true }); writeFileSync(join(d, 'profile.json'), JSON.stringify(profile)); const { files } = await build(d); for (const [f, s] of Object.entries(files)) { const to = pick(f); if (to) writeFileSync(join(docs, to + '.svg'), s); } };
await save(demo, f => f.startsWith('hero') && f);
await save({ ...demo, projects: [demo.projects[0], demo.projects[3]] }, f => /^(intro|project|lab|finish)/.test(f) && f);
for (const e of ['postcard', 'blueprint']) await save(JSON.parse(readFileSync(join(assets, 'examples', e, 'profile.json'), 'utf8')), f => /^hero-(dark|light)$/.test(f) && f.replace('hero', e), join(assets, 'examples', e));
rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
