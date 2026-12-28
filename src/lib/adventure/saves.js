// Saved adventures (issue #48), only in this browser. localStorage:
//   "adventure.saves"  { v, slots: [game or null, x3], wins: { class: times },
//                        graves: [where heroes have died], sound: on or off }
//   "adventure.at"     when it was last played (ms)
// Both are kept for 3 months after the last time somebody played: Keep.astro
// leaves them alone when it clears the rest after 30 days, and removes them when
// the 3 months are over. Every access is wrapped.
//
// A game can be saved to a file and loaded somewhere else (another browser, a
// phone), because Safari may empty a site's storage after a week.

import { ADVENTURE_UNTIL, catchCheater, FILES_BEFORE, signature, vault } from '../vault.js';
import { names, SCENES, VERSION, view } from './game.js';
import { allStones } from './graves.js';
import { CLASSES } from './rules.js';
import { AT, cleanWins, KEEP_DAYS, KEY, stored } from './wins.js';

export { KEEP_DAYS };
export const SLOTS = 3;
const KIND = 'dennismai.dev adventure';
const NOT_OURS = 'This file isn’t a saved adventure, or it’s from a different version.';

/** @typedef {{ v: number, slots: (any|null)[], wins: Record<string, number>, graves: any[], sound: boolean }} Saves */

/** @returns {Saves} */
export function readSaves() {
	const s = stored();
	return {
		v: VERSION,
		slots: Array.from({ length: SLOTS }, (_, i) => (works(s?.slots?.[i]) ? s.slots[i] : null)),
		wins: cleanWins(s?.wins),
		graves: allStones(s?.graves ?? []),
		sound: s?.sound === true,
	};
}
/** Takes over what another tab has saved in the meantime. Only while no game is open. @param {Saves} s */
export function refresh(s) {
	if (!stored()) return;
	const now = readSaves();
	s.slots = now.slots;
	s.sound = now.sound;
	s.graves = allStones(now.graves, s.graves);
	mergeWins(s, now.wins);
}
const mergeWins = (s, wins) => Object.entries(wins).forEach(([c, n]) => (s.wins[c] = Math.max(s.wins[c] ?? 0, n)));
/**
 * @param {Saves} s
 * @param {number} [slot] only this game has changed: the others are left as another tab may have saved them
 * @returns {boolean} false if this browser does not allow it
 */
export function writeSaves(s, slot) {
	const now = slot === undefined ? null : stored();
	if (now?.v === s.v && Array.isArray(now.slots)) {
		s.slots = s.slots.map((g, i) => (i === slot ? g : works(now.slots[i]) ? now.slots[i] : null));
		mergeWins(s, cleanWins(now.wins));
		s.graves = allStones(now.graves ?? [], s.graves);
	}
	try {
		vault.setItem(KEY, JSON.stringify(s));
		vault.setItem(AT, String(Date.now()));
		return true;
	} catch {
		return false;
	}
}

/** Can this game be played? (A file from somewhere, or a save from an older version.) */
export function works(g) {
	try {
		if (g?.v !== VERSION || !SCENES[g.scene] || ![g.hero, ...(g.others ?? [])].every((h) => CLASSES[h?.cls] && typeof h.name === 'string')) return false;
		if (g.others?.length > 3 || (g.others?.length && new Set([g.hero, ...g.others].map((h) => h.seat)).size !== g.others.length + 1)) return false;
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

const fileSeal = (f) => signature('adventure file', JSON.stringify([f.saved, f.wins, f.game]));
/** Signed without the browser's id, because it's meant for another browser. */
export function toFile(g, wins) {
	const f = JSON.parse(JSON.stringify({ kind: KIND, saved: new Date().toISOString(), wins, game: g }));
	return JSON.stringify({ ...f, seal: fileSeal(f) });
}
export const fileName = (g) => `adventure-${names(g).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'hero'}-day-${g.day}.json`;
/** @returns {{ game: any, wins: Record<string, number> } | { no: string }} no: why not */
export function fromFile(text) {
	try {
		const f = JSON.parse(text);
		if (f?.kind !== KIND) return { no: NOT_OURS };
		if (f.seal === undefined) {
			// From before the signatures. No punishment, also for one that says it's newer: an old tab may have made it.
			if (Date.now() > ADVENTURE_UNTIL || !(Date.parse(f.saved) < FILES_BEFORE)) return { no: 'This file has no seal, so it can’t be loaded anymore. Sorry! Your hero had a good run.' };
		} else if (f.seal !== fileSeal(f)) {
			catchCheater();
			return { no: 'Somebody has been writing in this file. The dragon noticed, and so did the Goat.' };
		}
		if (!works(f.game)) return { no: NOT_OURS };
		return { game: f.game, wins: cleanWins(f.wins) };
	} catch {
		return { no: NOT_OURS };
	}
}
