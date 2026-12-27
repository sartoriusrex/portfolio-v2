// The golden d20: won by beating the high score on the home page's arcade
// (scripts/hero.js). It is an item in the inventory ("d20", inventory.js), sits in
// the corner of every page (scripts/secrets/smart-roll.js) and comes with one free
// cheat code, kept in localStorage "secrets.d20" = { code: <id from ALL_CHEATS> }.

import { ALL_CHEATS, usedCheats } from './cheat-log.js';
import { CHEAT_INFO } from './cheat-info.js';
import { carries, pickUp } from './inventory.js';

const KEY = 'secrets.d20';
let kept = ''; // with storage blocked, until the page is left

export const hasD20 = () => carries('d20');

/** The free code: what to type and what it does. @returns {[string, string] | null} */
export function freeCode() {
	let id = kept;
	try {
		id = JSON.parse(localStorage.getItem(KEY) || 'null')?.code ?? kept;
	} catch {}
	return Object.hasOwn(CHEAT_INFO, id) ? CHEAT_INFO[id] : null;
}

/** Hands over the d20 and a random code, if possible one the visitor hasn't used yet. */
export function winD20() {
	pickUp('d20');
	if (freeCode()) return;
	const used = usedCheats();
	const all = ALL_CHEATS.filter((c) => CHEAT_INFO[c]);
	const fresh = all.filter((c) => !used.includes(c));
	const pool = fresh.length ? fresh : all;
	kept = pool[Math.floor(Math.random() * pool.length)];
	try {
		localStorage.setItem(KEY, JSON.stringify({ code: kept }));
	} catch {}
}
