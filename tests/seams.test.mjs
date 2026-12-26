import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { pixels } from '../skills/living-profile/scripts/raster.mjs';
import { demo, good, make, pip } from './helper.mjs';

before(pip);
/** The last row of one strip and the first row of the next must be the same, or the page would show a seam. */
async function seams(change) {
  const { files, parts } = await good(make(change)); for (const t of ['dark', 'light']) for (const k of ['', '-phone']) for (let i = 1; i < parts.strips.length; i++) {
    const row = async (f, last) => { const s = files[f], [, w, h] = s.match(/viewBox="0 0 (\d+) (\d+)"/).map(Number), p = await pixels(s, w, h); return p.subarray((last ? h - 1 : 0) * w * 4, (last ? h : 1) * w * 4); };
    const [a, b] = await Promise.all([row(parts.strips[i - 1].name + '-' + t + k, true), row(parts.strips[i].name + '-' + t + k, false)]); let worst = 0, drawn = 0; for (let q = 0; q < a.length; q++) { worst = Math.max(worst, Math.abs(a[q] - b[q])); if (q % 4 === 0 && Math.abs(a[q] - a[a.length - 4]) > 30) drawn++; }
    assert.ok(worst < 14, `${parts.strips[i - 1].name} and ${parts.strips[i].name} differ by ${worst} (${t}${k})`); assert.ok(drawn > 1, 'no line crosses the join');
  }
}
const some = n => demo.projects.concat(demo.projects).slice(0, n), service = { title: 'A *mess?*', text: 'Hand it over.', steps: ['One', 'Two', 'Three'], words: ['a', 'b'] };
test('strips meet without a seam: demo', () => seams({}));
test('strips meet without a seam: three projects, service, circuit line', () => seams({ projects: some(3), service, lab: undefined, look: { line: 'circuit' } }));
test('strips meet without a seam: no projects, thin line', () => seams({ projects: [], look: { line: 'thread' } }));
test('strips meet without a seam: five projects, service and lab', () => seams({ projects: some(5), service }));
