// Roll progress, kept only in this browser (localStorage): how many times the
// visitor rolled, which of the 20 pages they have seen, and whether they have
// been shown the natural-20 surprise. Games found are kept in a list of their own,
// so a game that gives up its side of the die stays found. Every access is wrapped: storage can be
// blocked, and the site must work without it.
import { vault } from './vault.js';
import { gameBySlug } from './games.js';
import { bySlug } from './rolls.js';

const KEY = 'roll.progress';

export function readProgress() {
	try {
		const p = JSON.parse(vault.getItem(KEY) || '{}');
		const seen = Array.isArray(p.seen) ? [...new Set(p.seen)].filter((s) => typeof s === 'string') : [];
		return {
			rolls: Number.isFinite(p.rolls) ? p.rolls : 0,
			// Only pages that are Roll pages today: pages that were removed (or
			// renamed) since a visitor found them no longer count.
			seen: seen.filter((s) => s in bySlug),
			// From before this list: the games are among the pages seen.
			games: [...new Set([...(Array.isArray(p.games) ? p.games : []), ...seen])].filter((s) => typeof s === 'string' && s in gameBySlug),
			first: typeof p.first === 'string' ? p.first : '',
			nat20: typeof p.nat20 === 'string' ? p.nat20 : '',
		};
	} catch {
		return { rolls: 0, seen: [], games: [], first: '', nat20: '' };
	}
}

export function writeProgress(p) {
	try {
		vault.setItem(KEY, JSON.stringify(p));
	} catch {}
	return p;
}

export function markSeen(slug) {
	const p = readProgress();
	if (slug in bySlug && !p.seen.includes(slug)) p.seen.push(slug);
	if (slug in gameBySlug && !p.games.includes(slug)) p.games.push(slug);
	if (!p.first) p.first = new Date().toISOString();
	return writeProgress(p);
}

/** Every page and game found, on the die or not. @returns {string[]} */
export function found() {
	const { seen, games } = readProgress();
	return [...new Set([...seen, ...games])];
}
