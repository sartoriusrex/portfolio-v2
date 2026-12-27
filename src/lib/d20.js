// The golden d20: won by beating the high score on the home page's arcade
// (scripts/hero.js). It is an item in the inventory ("d20", inventory.js), sits in
// the corner of every page (scripts/secrets/smart-roll.js) and comes with one free
// cheat code, told once, when it is won (scripts/secrets/scenes/golden-d20.js).

import { ALL_CHEATS, usedCheats } from './cheat-log.js';
import { CHEAT_INFO } from './cheat-info.js';
import { carries } from './inventory.js';

export const hasD20 = () => carries('d20');

/** A random code, if possible one the visitor hasn't used yet: what to type, what it does. */
export function freeCode() {
	const used = usedCheats();
	const all = ALL_CHEATS.filter((c) => CHEAT_INFO[c]);
	const fresh = all.filter((c) => !used.includes(c));
	const pool = fresh.length ? fresh : all;
	return CHEAT_INFO[pool[Math.floor(Math.random() * pool.length)]];
}
