// What the visitor carries around, kept only in this browser (localStorage
// "secrets.inventory": a list of ids from ITEMS; every access is wrapped).
// "Reset my progress" forgets it together with the secrets (reset.js).
//
//   needle   the giant hypodermic needle from the Nyquist page. Used up by the
//            VX gas on the same page (gas.js).
//   d20      the golden d20, won on the home page's arcade (d20.js). Kept for good.
//   ball1-7  the dragon balls (balls.js). Gone once the dragon has granted the wish:
//   paddle, riches   two of the three wishes. Kept for good.
//   foot, rocks, brick, razor, walk, gem   bought at Ye Olde Shoppe (shop.js). Kept for good.
//   flag ... card   the same, but only sold around a holiday (SPECIALS in shop.js). The sparkler
//            burns down in a minute (scripts/secrets/sparkler.js); the others are kept.

import { vault } from './vault.js';

const KEY = 'secrets.inventory';

/** Every item, and what the Critical Hit page calls it. @type {Record<string, string>} */
export const ITEMS = {
	needle: 'Giant hypodermic needle',
	d20: 'Golden d20',
	...Object.fromEntries(['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven'].map((n, i) => [`ball${i + 1}`, `${n}-star ball`])),
	paddle: 'The Golden Paddle of Shenron',
	riches: 'riches: a fat pile of gold',
	foot: 'Lucky Rabbit\'s foot',
	rocks: 'Rock Collection',
	brick: 'Brick phone',
	razor: 'Razor phone',
	walk: 'Walk-person',
	gem: 'Gem',
	flag: 'Swiss flag',
	lamp: 'Leg lamp',
	glasses: 'Glasses in the shape of the year',
	sparkler: 'Sparkler',
	broom: 'Broom',
	coupon: 'Mattress coupon',
	poppy: 'Paper poppy',
	dayoff: 'Day off',
	card: 'Thank-you card',
};

// With storage blocked, things last until the page is left.
let pockets = [];

/** The ids of everything carried. @returns {string[]} */
export function inventory() {
	try {
		const v = JSON.parse(vault.getItem(KEY) || '[]');
		return Array.isArray(v) ? Object.keys(ITEMS).filter((id) => v.includes(id)) : [];
	} catch {
		return pockets;
	}
}

function write(ids) {
	pockets = ids;
	try {
		if (ids.length) vault.setItem(KEY, JSON.stringify(ids));
		else vault.removeItem(KEY);
	} catch {}
}

export const carries = (id) => inventory().includes(id);

export function pickUp(id) {
	write([...new Set([...inventory(), id])]);
}

/** Uses an item up, if it is there. @returns {boolean} true if it was */
export function useUp(id) {
	if (!carries(id)) return false;
	write(inventory().filter((x) => x !== id));
	return true;
}
