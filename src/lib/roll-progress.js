// Roll progress, kept only in this browser (localStorage): how many times the
// visitor rolled, which of the 20 pages they have seen, and whether they have
// been shown the natural-20 surprise. Every access is wrapped: storage can be
// blocked, and the site must work without it.
import { bySlug } from './rolls.js';

const KEY = 'roll.progress';

export function readProgress() {
	try {
		const p = JSON.parse(localStorage.getItem(KEY) || '{}');
		return {
			rolls: Number.isFinite(p.rolls) ? p.rolls : 0,
			// Only pages that are Roll pages today: pages that were removed (or
			// renamed) since a visitor found them no longer count.
			seen: Array.isArray(p.seen) ? [...new Set(p.seen)].filter((s) => typeof s === 'string' && s in bySlug) : [],
			first: typeof p.first === 'string' ? p.first : '',
			nat20: typeof p.nat20 === 'string' ? p.nat20 : '',
		};
	} catch {
		return { rolls: 0, seen: [], first: '', nat20: '' };
	}
}

export function writeProgress(p) {
	try {
		localStorage.setItem(KEY, JSON.stringify(p));
	} catch {}
	return p;
}

export function markSeen(slug) {
	const p = readProgress();
	if (slug in bySlug && !p.seen.includes(slug)) p.seen.push(slug);
	if (!p.first) p.first = new Date().toISOString();
	return writeProgress(p);
}

export function resetProgress() {
	try {
		localStorage.removeItem(KEY);
	} catch {}
}
