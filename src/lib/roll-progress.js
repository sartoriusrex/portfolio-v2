// Roll progress, kept only in this browser (localStorage): how many times the
// visitor rolled, which of the 20 pages they have seen, and whether they have
// been shown the natural-20 surprise. Every access is wrapped: storage can be
// blocked, and the site must work without it.
const KEY = 'roll.progress';

export function readProgress() {
	try {
		const p = JSON.parse(localStorage.getItem(KEY) || '{}');
		return {
			rolls: Number.isFinite(p.rolls) ? p.rolls : 0,
			seen: Array.isArray(p.seen) ? p.seen.filter((s) => typeof s === 'string') : [],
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
	if (!p.seen.includes(slug)) p.seen.push(slug);
	if (!p.first) p.first = new Date().toISOString();
	return writeProgress(p);
}

export function resetProgress() {
	try {
		localStorage.removeItem(KEY);
	} catch {}
}
