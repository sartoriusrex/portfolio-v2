// Saved adventures (issue #48), only in this browser. localStorage:
//   "adventure.saves"  { v, slots: [game or null, x3], wins: { class: times } }
//   "adventure.at"     when it was last played (ms)
// Both are kept for 3 months after the last time somebody played: Keep.astro
// leaves them alone when it clears the rest after 30 days, and removes them when
// the 3 months are over. Every access is wrapped.
//
// A game can be saved to a file and loaded somewhere else (another browser, a
// phone), because Safari may empty a site's storage after a week.

import { SCENES, VERSION, view } from './game.js';
import { CLASSES } from './rules.js';

const KEY = 'adventure.saves';
const AT = 'adventure.at';
export const SLOTS = 3;
export const KEEP_DAYS = 90;
const KIND = 'dennismai.dev adventure';

/** @typedef {{ v: number, slots: (any|null)[], wins: Record<string, number> }} Saves */

/** @returns {Saves} */
export function readSaves() {
	const empty = { v: VERSION, slots: Array(SLOTS).fill(null), wins: {} };
	try {
		if (Date.now() - Number(localStorage.getItem(AT)) > KEEP_DAYS * 864e5) return empty;
		const s = JSON.parse(localStorage.getItem(KEY) || 'null');
		if (!s || typeof s !== 'object') return empty;
		return {
			v: VERSION,
			slots: empty.slots.map((_, i) => (works(s.slots?.[i]) ? s.slots[i] : null)),
			wins: Object.fromEntries(Object.entries(s.wins ?? {}).filter(([c, n]) => CLASSES[c] && Number(n) > 0)),
		};
	} catch {
		return empty;
	}
}
/** @param {Saves} s @returns {boolean} false if this browser does not allow it */
export function writeSaves(s) {
	try {
		localStorage.setItem(KEY, JSON.stringify(s));
		localStorage.setItem(AT, String(Date.now()));
		return true;
	} catch {
		return false;
	}
}

/** Can this game be played? (A file from somewhere, or a save from an older version.) */
export function works(g) {
	try {
		if (g?.v !== VERSION || !CLASSES[g.hero?.cls] || !SCENES[g.scene] || typeof g.hero.name !== 'string') return false;
		const v = view(JSON.parse(JSON.stringify(g)));
		return Array.isArray(v.options) && (v.options.length > 0 || Boolean(v.ending));
	} catch {
		return false;
	}
}

/** Which classes can be played: the Bard after a win, the Ventriloquist after a win as the Bard. */
export function unlocked(wins) {
	const won = Object.keys(wins);
	return Object.keys(CLASSES).filter((c) => (c === 'bard' ? won.length > 0 : c === 'ventriloquist' ? won.includes('bard') : true));
}

export const toFile = (g, wins) => JSON.stringify({ kind: KIND, saved: new Date().toISOString(), wins, game: g });
export const fileName = (g) => `adventure-${g.hero.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'hero'}-day-${g.day}.json`;
/** @returns {{ game: any, wins: Record<string, number> } | null} null if it is not one of ours */
export function fromFile(text) {
	try {
		const f = JSON.parse(text);
		if (f?.kind !== KIND || !works(f.game)) return null;
		return { game: f.game, wins: Object.fromEntries(Object.entries(f.wins ?? {}).filter(([c, n]) => CLASSES[c] && Number(n) > 0)) };
	} catch {
		return null;
	}
}
