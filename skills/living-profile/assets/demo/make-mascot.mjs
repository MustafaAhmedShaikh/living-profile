#!/usr/bin/env node
// Draws Pip, the demo mascot, in every pose. Usage: node make-mascot.mjs <folder>/character/raw
// Pip is original artwork made for this repo and is covered by the same licence as the code.
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
const sharp = createRequire(new URL('../../scripts/package.json', import.meta.url))('sharp');

const glow = '#8DF5FF', ink = '#0D1420';
const line = (d, w = 20, c = glow) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const eye = (x, y = 400, rx = 33, ry = 46) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${glow}"/><ellipse cx="${x + rx * .3}" cy="${y - ry * .36}" rx="${rx * .3}" ry="${ry * .24}" fill="#fff"/>`;
const cheeks = `<ellipse cx="330" cy="478" rx="32" ry="17" fill="#FF8FA8" opacity=".75"/><ellipse cx="670" cy="478" rx="32" ry="17" fill="#FF8FA8" opacity=".75"/>`;
const faces = {
  base: eye(400) + eye(600) + line('M456 488Q500 520 544 488', 15) + cheeks,
  smile: eye(400, 394) + eye(600, 394) + `<path d="M436 474Q500 490 564 474Q556 546 500 546Q444 546 436 474Z" fill="${glow}"/><path d="M462 526Q500 502 538 526Q520 546 500 546Q480 546 462 526Z" fill="#FF8FA8"/>` + cheeks,
  laugh: line('M358 412Q400 352 442 412') + line('M558 412Q600 352 642 412') + `<path d="M424 462Q500 478 576 462Q570 560 500 560Q430 560 424 462Z" fill="${glow}"/><path d="M456 534Q500 502 544 534Q524 560 500 560Q476 560 456 534Z" fill="#FF8FA8"/>` + cheeks,
  surprised: eye(396, 392, 42, 58) + eye(604, 392, 42, 58) + `<ellipse cx="500" cy="512" rx="25" ry="31" fill="${glow}"/>` + cheeks,
  thinking: eye(424, 378, 31, 40) + eye(624, 378, 31, 40) + line('M364 318Q406 288 448 314', 13) + line('M590 298Q630 276 668 300', 13) + line('M470 506Q500 494 536 510', 14),
  pointing: line('M360 398H440', 22) + eye(600, 394) + `<path d="M440 474Q500 496 566 464Q556 540 500 542Q448 540 440 474Z" fill="${glow}"/>` + cheeks,
  waving: line('M358 412Q400 352 442 412') + line('M558 412Q600 352 642 412') + line('M436 480Q500 546 564 480', 17) + cheeks,
  blink: line('M364 404H436', 17) + line('M564 404H636', 17) + line('M456 488Q500 520 544 488', 15) + cheeks,
};
const sleeve = d => `<path d="${d}" fill="none" stroke="#B5571B" stroke-width="136" stroke-linecap="round"/><path d="${d}" fill="none" stroke="url(#hood)" stroke-width="122" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#FFD08A" stroke-opacity=".45" stroke-width="20" stroke-linecap="round" transform="translate(-24 -20)"/>`;
const cuff = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-70" y="-24" width="140" height="50" rx="24" fill="#C2601F"/><path d="M-44 -14V16M-15 -14V16M15 -14V16M44 -14V16" stroke="#8F4413" stroke-width="6" stroke-linecap="round"/></g>`;
const finger = (d, w = 38) => `<path d="${d}" fill="none" stroke="#7D8AA3" stroke-width="${w + 7}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="url(#steel)" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const palm = (x, y, r = 58) => `<circle cx="${x}" cy="${y}" r="${r + 4}" fill="#7D8AA3"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#steel)"/><circle cx="${x}" cy="${y}" r="${r * .34}" fill="#8E9BB4"/>`;
const arms = {
  thinking: sleeve('M790 960Q830 1150 700 1010Q650 900 610 800') + cuff(604, 782, -22) + finger('M566 690L520 632') + finger('M600 676L590 610') + palm(590, 712) + finger('M548 740L496 704'),
  pointing: sleeve('M790 930Q900 1010 868 830') + cuff(864, 768, -4) + finger('M868 690L878 520', 42) + finger('M912 700Q938 650 902 646') + palm(864, 700) + finger('M820 716Q786 676 822 656'),
  waving: sleeve('M790 930Q910 1000 880 810') + cuff(876, 750, -4) + finger('M836 630L806 540') + finger('M872 620L866 516') + finger('M908 632L934 544') + palm(872, 672) + finger('M822 690L764 650'),
};

const draw = pose => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1200" width="1000" height="1200"><defs>
<linearGradient id="steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".5" stop-color="#DCE4F0"/><stop offset="1" stop-color="#97A5BF"/></linearGradient>
<radialGradient id="head" cx=".34" cy=".2" r=".95"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".45" stop-color="#E4EAF4"/><stop offset=".8" stop-color="#AEBBD2"/><stop offset="1" stop-color="#7F8DA9"/></radialGradient>
<radialGradient id="scr" cx=".4" cy=".22" r=".95"><stop offset="0" stop-color="#26334D"/><stop offset=".6" stop-color="#111A2B"/><stop offset="1" stop-color="#090E18"/></radialGradient>
<linearGradient id="hood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFB65C"/><stop offset=".5" stop-color="#F28A34"/><stop offset="1" stop-color="#C2601F"/></linearGradient>
<radialGradient id="body" cx=".36" cy=".12" r="1"><stop offset="0" stop-color="#FFBE68"/><stop offset=".5" stop-color="#F08934"/><stop offset="1" stop-color="#A94E16"/></radialGradient>
<radialGradient id="cup" cx=".35" cy=".25" r=".9"><stop offset="0" stop-color="#8C7BFF"/><stop offset="1" stop-color="#3F2FA8"/></radialGradient><radialGradient id="bulb" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FFF6D0"/><stop offset=".5" stop-color="#FFC94D"/><stop offset="1" stop-color="#E58A12"/></radialGradient>
<filter id="g" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="13"/></filter></defs>
<rect width="1000" height="1200" fill="#00B140"/>
<path d="M130 1210Q120 900 270 812Q380 752 500 752Q620 752 730 812Q880 900 870 1210Z" fill="url(#body)"/><path d="M262 1210Q250 1050 290 960M738 1210Q750 1050 710 960" fill="none" stroke="#8F4413" stroke-opacity=".55" stroke-width="9" stroke-linecap="round"/>
<path d="M330 1210V1090Q330 1050 370 1050H630Q670 1050 670 1090V1210Z" fill="#D9762A" stroke="#A9541A" stroke-width="7"/>
<path d="M268 818Q300 716 500 716Q700 716 732 818Q690 900 500 900Q310 900 268 818Z" fill="#B5571B"/><path d="M300 806Q340 738 500 738Q660 738 700 806Q650 862 500 862Q350 862 300 806Z" fill="#6E3310"/>
<path d="M430 880V990M570 880V990" stroke="#FFF1DC" stroke-width="13" stroke-linecap="round"/><circle cx="430" cy="998" r="11" fill="#D9C7AE"/><circle cx="570" cy="998" r="11" fill="#D9C7AE"/>
<path d="M420 690H580V800Q500 836 420 800Z" fill="#6F7D99"/><path d="M420 724H580M420 760H580" stroke="#4E5A73" stroke-width="9"/>
<path d="M500 176Q492 126 512 92" fill="none" stroke="#7F8DA9" stroke-width="17" stroke-linecap="round"/><circle cx="516" cy="78" r="37" fill="url(#bulb)"/><circle cx="503" cy="65" r="10" fill="#fff" opacity=".9"/>
<path d="M172 410Q150 128 500 128Q850 128 828 410" fill="none" stroke="#33268C" stroke-width="42" stroke-linecap="round"/><path d="M180 390Q170 142 500 140Q700 140 780 246" fill="none" stroke="#8C7BFF" stroke-width="13" stroke-linecap="round"/>
<rect x="196" y="164" width="608" height="544" rx="196" fill="url(#head)"/><path d="M274 262Q340 196 460 188" fill="none" stroke="#fff" stroke-width="20" stroke-linecap="round" opacity=".85"/>
<rect x="124" y="330" width="106" height="204" rx="50" fill="url(#cup)"/><rect x="770" y="330" width="106" height="204" rx="50" fill="url(#cup)"/><path d="M152 372V452M798 372V452" stroke="#C9C1FF" stroke-width="12" stroke-linecap="round" opacity=".7"/>
<rect x="254" y="252" width="492" height="374" rx="136" fill="#65728D"/><rect x="264" y="262" width="472" height="354" rx="128" fill="url(#scr)"/>
<g filter="url(#g)" opacity=".5">${faces[pose]}</g>${faces[pose]}<path d="M318 330Q340 292 390 284" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" opacity=".28"/>${arms[pose] ?? ''}</svg>`;

const out = resolve(process.argv[2] ?? 'raw'); mkdirSync(out, { recursive: true });
for (const pose of Object.keys(faces)) await sharp(Buffer.from(draw(pose))).png().toFile(join(out, pose + '.png'));
console.log('Drew Pip:', Object.keys(faces).join(', '));
