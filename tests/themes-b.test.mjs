import { before, test } from 'node:test';
import { BADGES, CELLS, KINDS, LINES, OPENINGS, ROOMS, THEMES } from '../skills/living-profile/scripts/config.mjs';
import { good, make, pip } from './helper.mjs';

before(pip);
for (const [i, theme] of Object.keys(THEMES).entries()) if (i >= 3) test(`theme ${theme}, room ${ROOMS[i % 3]} and half of the kinds build`, () => good(make({ theme, look: { opening: OPENINGS[i % 4 === 3 ? 1 : 0], cell: CELLS[i % 3], line: LINES[(i + 1) % 3], badge: BADGES[i % 4] }, scene: { room: ROOMS[i % 3] }, projects: KINDS.slice(i % 2 * 5, i % 2 * 5 + 5).map(kind => ({ name: kind, kind, text: 'Does one *thing* well.' })) })));
