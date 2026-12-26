#!/usr/bin/env node
// node start.mjs <github-username> <folder>   Creates <folder>/profile.json from the public GitHub profile. Never overwrites.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const HINTS = [['security', /secur|auth|crypt|vuln|pentest|password|backup/], ['ai', /\b(ai|ml|llm|gpt|agents?|neural|nlp|machine-learning|deep-learning|chatbot|rag)\b/], ['game', /game|unity|godot|phaser|roguelike/], ['mobile', /android|ios|flutter|react-native|swiftui|mobile/], ['data', /data|analytic|dashboard|chart|etl|sql|statistic/], ['automation', /automat|bot|workflow|scrap|cron|devops|terraform|ansible/], ['terminal', /\bcli\b|terminal|shell|command-line|dotfiles/], ['creative', /design|art|animation|shader|svg|css|music|video/], ['web', /web|site|react|vue|next|svelte|frontend|html|api|server/], ['library', /./]];
/** Best guess at which scene suits a repo. The agent should correct it after reading the project. */
export const guessKind = r => { const s = [r.name, r.description, ...(r.topics ?? []), r.language].filter(Boolean).join(' ').toLowerCase(); return HINTS.find(([, re]) => re.test(s))[0]; };

export function draft(u, repos) {
  const site = /^https?:\/\//i.test(u.blog ?? '') ? u.blog : u.blog ? 'https://' + u.blog : '';
  const best = repos.filter(r => !r.fork && !r.archived && !r.private && r.name.toLowerCase() !== u.login.toLowerCase()).sort((a, b) => b.stargazers_count - a.stargazers_count || Date.parse(b.pushed_at) - Date.parse(a.pushed_at)).slice(0, 4);
  const count = {}; for (const r of repos) if (!r.fork && r.language) count[r.language] = (count[r.language] ?? 0) + 1; const lang = Object.entries(count).sort((a, b) => b[1] - a[1])[0]?.[0];
  return {
    username: u.login, name: u.name || u.login, greeting: "Hi, I'm", headline: '', subline: '', about: u.bio ?? '', theme: 'ember', scene: { room: 'studio' }, look: { opening: 'squares', cell: 'square', line: 'cable', badge: 'hex' },
    // Facts GitHub states about them. The agent should replace weak ones with better true ones.
    badges: [...(u.created_at ? [{ icon: 'clock', title: 'On GitHub', text: 'since ' + u.created_at.slice(0, 4), link: 'https://github.com/' + u.login }] : []), ...(lang ? [{ icon: 'code', title: lang, text: 'most used language', link: `https://github.com/${u.login}?tab=repositories` }] : []), ...(site ? [{ icon: 'globe', title: 'My website', text: new URL(site).hostname.replace(/^www\./, '').slice(0, 22), link: site }] : [])],
    projects: best.map(r => ({ name: r.name, kind: guessKind(r), status: '', text: r.description ?? '', link: r.homepage && /^https?:\/\//i.test(r.homepage) ? r.homepage : r.html_url, button: 'Take a look' })),
    skills: [...new Set(repos.filter(r => !r.fork).map(r => r.language).filter(Boolean))].slice(0, 5),
    links: [...(site ? [{ label: 'My website', url: site }] : []), { label: 'GitHub projects', url: `https://github.com/${u.login}?tab=repositories` }],
  };
}

if (process.argv[1] && import.meta.filename === resolve(process.argv[1])) {
  const [user, folder = 'my-profile'] = process.argv.slice(2), file = join(resolve(folder), 'profile.json');
  try {
    if (!user) throw new Error('Usage: node start.mjs <github-username> <folder>');
    if (existsSync(file)) throw new Error(`${file} already exists. Edit it, or choose another folder.`);
    const get = async p => { const r = await fetch('https://api.github.com/users/' + encodeURIComponent(user) + p, { headers: { accept: 'application/vnd.github+json', 'user-agent': 'living-profile' } }); if (r.status === 404) throw new Error(`GitHub has no user called "${user}".`); if (!r.ok) throw new Error(`GitHub answered ${r.status}. ${r.status === 403 ? 'Its hourly limit is used up, so try again later.' : ''}`); return r.json(); };
    const p = draft(await get(''), await get('/repos?per_page=100&sort=pushed'));
    mkdirSync(join(resolve(folder), 'character', 'raw'), { recursive: true }); writeFileSync(file, JSON.stringify(p, null, 2) + '\n');
    const gaps = ['headline', 'about'].filter(k => !p[k]).concat(p.projects.filter(q => !q.text).map(q => `text for ${q.name}`));
    console.log(`Created ${file}\nStill needed: ${gaps.join(', ') || 'nothing, but check every line with the user'}\nThe kinds are guesses. Read each project before keeping them.`);
  } catch (e) { console.error(e.message); process.exit(1); }
}
