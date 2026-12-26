import assert from 'node:assert/strict';
import { copyFileSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { before, test } from 'node:test';
import { build } from '../skills/living-profile/scripts/build.mjs';
import { ownDrawing } from '../skills/living-profile/scripts/art.mjs';
import { contrast, onWhite, THEMES } from '../skills/living-profile/scripts/config.mjs';
import { demo, good, make, pip, SKILL } from './helper.mjs';

before(pip);
test('the demo builds, in a folder with a space in its name', async () => { const { files } = await good(make()); assert.equal(Object.keys(files).length, 60); });
test('one picture and no projects is enough', async () => { const d = make({ projects: [], lab: undefined, links: [], skills: ['Python', 'C++', 'C#'] }, ['base']); const { files } = await good(d); assert.deepEqual(Object.keys(files).sort(), ['dark', 'light'].flatMap(t => ['', '-phone', '-phone-still', '-still'].map(k => `hero-${t}${k}`).concat(`intro-${t}`, `intro-${t}-phone`)).concat(demo.badges.flatMap((_, i) => ['dark', 'light'].flatMap(t => [`badge-${i + 1}-${t}`, `badge-${i + 1}-${t}-phone`]))).sort()); });
test('nothing at all to orbit still builds', () => good(make({ projects: [], lab: undefined, links: [], skills: [] }, ['base'])));
test('six projects with very long names stay inside the page', () => good(make({ name: 'Wolfeschlegelsteinhausenbergerdorff Featherstonehaugh', projects: Array.from({ length: 6 }, () => ({ name: 'Supercalifragilisticexpialidocious-toolkit', kind: 'web', text: 'word '.repeat(40), link: 'https://example.com', button: 'A button label that is far too long to fit' })) })));

test('special characters cannot break the pictures or the page', async () => {
  const d = make({ name: 'Ann "R&D" O\'Neil', about: 'I <b>love</b> </title><script>alert(1)</script> & more', projects: [{ name: 'A&B <x>', kind: 'web', text: '"quoted" [text](https://bad.example) `code`', link: 'https://example.com/?a=1&b=2' }] });
  await good(d); const md = readFileSync(join(d, 'site/README.md'), 'utf8'); assert.doesNotMatch(md, /<script|<b>/); assert.match(md, /a=1&amp;b=2/); assert.doesNotMatch(readFileSync(join(d, 'preview.html'), 'utf8'), /<script>alert/);
});
test('unsafe or partial links are refused', async () => { for (const link of ['javascript:alert(1)', 'example.com', 'https://x.com/" onload="x']) await assert.rejects(() => build(make({ projects: [{ name: 'x', text: 'y', link }] })), /must be a full link/); });
test('letters the font lacks are named, never drawn blank', async () => { await assert.rejects(() => build(make({ name: 'محمد' })), /cannot draw/); await assert.rejects(() => build(make({ headline: 'I ship 🚀' })), /cannot draw/); });
test('accents and Cyrillic work', () => good(make({ name: 'Zoë Łukasz', headline: 'Привет, *мир*' })));
test('mistakes are all listed at once', () =>  assert.rejects(() => build(make({ headline: '', theme: 'neon', scene: { room: 'castle' }, projects: 'none' })), e => /headline/.test(e.message) && /theme/.test(e.message) && /scene.room/.test(e.message) && /projects/.test(e.message)));
test('colours that cannot be read are refused', async () => { await assert.rejects(() => build(make({ theme: { accent: '#222222' } })), /too close/); await assert.rejects(() => build(make({ theme: { bg: '#FFFFFF' } })), /too light/); await assert.rejects(() => build(make({ theme: { accent: '"/><script>' } })), /colour like/); });
test('still pictures have no motion and show every orbiting project', async () => { const { files } = await build(make()); for (const f of ['hero-dark-still', 'hero-dark-phone-still', 'hero-light-still', 'hero-light-phone-still']) { assert.doesNotMatch(files[f], /<animate/); assert.match(files[f], /\.xq\{opacity:0/); assert.equal(files[f].match(/<use href="#t\d"/g).length, 5); } });
test('photos and raw pictures never reach the site folder', async () => { const d = make(); await build(d); assert.deepEqual(readdirSync(join(d, 'site')).sort(), ['README.md', 'assets']); assert.ok(readdirSync(join(d, 'site/assets')).every(f => f.endsWith('.svg'))); });
test('words that look like code are fine in a bio', () => good(make({ about: 'JavaScript: my first love. I set onload = coffee.' })));
test('every picture leads somewhere useful', async () => { const d = make({ projects: [{ name: 'x', kind: 'web', text: 'y' }], links: [], lab: { text: 'z' } }); await build(d); const md = readFileSync(join(d, 'site/README.md'), 'utf8'); assert.equal(md.match(/<picture>/g).length, md.match(/<a href="[^"]+"><picture>/g).length); });

test('each picture is offered for phone, light and motion off, most exact first', async () => {
  const d = make(); await build(d); const md = readFileSync(join(d, 'site/README.md'), 'utf8'), first = md.match(/<picture>(.*?)<\/picture>/)[1], order = [...first.matchAll(/assets\/hero-([\w-]+)\.svg/g)].map(q => q[1]);
  assert.deepEqual(order, ['light-phone-still', 'dark-phone-still', 'light-still', 'dark-still', 'light-phone', 'dark-phone', 'light', 'dark']); assert.doesNotMatch(md, /<\/a>\s+<a href="[^"]*"><picture>(?!.*49%)/);
});
test('every accent can be read on white', () => { for (const t of Object.values(THEMES)) for (const c of [t.accent, t.second]) assert.ok(contrast(onWhite(c), '#FFFFFF') >= 4.5, c); });
test('own fonts are used and do not leak into the next page', async () => { const d = make({ look: { fonts: { bold: 'mine.ttf' } } }), a = (await build(make())).files['hero-dark']; copyFileSync(join(SKILL, 'assets/fonts/Montserrat-SemiBold.ttf'), join(d, 'mine.ttf')); assert.notEqual((await build(d)).files['hero-dark'], a); assert.equal((await build(make())).files['hero-dark'], a); });
test('an own scene and own project art are drawn, with their names kept apart', async () => {
  const art = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 320"><style>.orb{animation:orb 2s infinite}@keyframes orb{50%{opacity:.5}}</style><defs><linearGradient id="sc"><stop stop-color="#fff"/></linearGradient></defs><rect class="orb" width="400" height="320" fill="url(#sc)"/></svg>', d = make({ scene: { drawing: 'room.svg' }, projects: [{ name: 'x', text: 'y', art: 'art.svg' }] });
  writeFileSync(join(d, 'room.svg'), art); writeFileSync(join(d, 'art.svg'), art); const { files } = await good(d); assert.match(files['project-1-dark'], /class="own-orb"[^>]*url\(#own-sc\)/); assert.match(files['hero-dark'], /@keyframes own-orb/);
});
test('unsafe or messy drawings are refused', () => { for (const [b, why] of [['<script>x</script>', /scripts/], ['<image href="https://x.example/a.png"/>', /outside/], ['<rect fill="url(https://x.example)"/>', /outside/], ['<text>hi</text>', /text/], ['<g onload="x"/>', /scripts/], ['<style>path{fill:red}</style>', /classes only/]]) assert.throws(() => ownDrawing(`<svg viewBox="0 0 9 9">${b}</svg>`, 'own-', 'art'), why); assert.throws(() => ownDrawing('<svg><g/></svg>', 'own-', 'art'), /viewBox/); });
test('files outside the work folder are refused', () => assert.rejects(() => build(make({ scene: { image: '../../secret.png' } })), /inside the work folder/));
