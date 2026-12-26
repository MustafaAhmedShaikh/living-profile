import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { after } from 'node:test';
import { prepare } from '../skills/living-profile/scripts/prepare.mjs';
import { build } from '../skills/living-profile/scripts/build.mjs';
import { check } from '../skills/living-profile/scripts/check.mjs';

export const SKILL = fileURLToPath(new URL('../skills/living-profile/', import.meta.url)); export const sharp = createRequire(join(SKILL, 'scripts/package.json'))('sharp');
export const demo = JSON.parse(readFileSync(join(SKILL, 'assets/demo/profile.json'), 'utf8')); export const root = mkdtempSync(join(tmpdir(), 'living profile '));
let k = 0;
export const make = (change = {}, poses) => { const d = join(root, 'w' + k++); mkdirSync(d); cpSync(join(root, 'pip/character'), join(d, 'character'), { recursive: true }); if (poses) for (const f of readdirSync(join(d, 'character'))) if (f.endsWith('.webp') && !poses.includes(f.slice(0, -5))) rmSync(join(d, 'character', f)); writeFileSync(join(d, 'profile.json'), JSON.stringify({ ...demo, ...change })); return d; };
export const good = async d => { const b = await build(d), r = await check(d); assert.deepEqual(r.bad, []); return b; };


export const pip = async () => { execFileSync(process.execPath, [join(SKILL, 'assets/demo/make-mascot.mjs'), join(root, 'pip/character/raw')]); await prepare(join(root, 'pip'), () => {}); };
after(() => rmSync(root, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }));
