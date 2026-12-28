// The visitor's gold, for Ye Olde Shoppe (issue #95). It has nothing to do with the gold in
// the adventure. The games pay it (scripts/roll/prize.js), and the dragon's "Riches" and the
// money codes (motherlode, showmethemoney) once each.
//
// localStorage "secrets.purse" = { gold, ever: true, riches?: true, coins?: true }
//   ever: has had gold at some point: from then on the store can be found
//   riches: the dragon's 99,999 are in it
//   coins: the money codes have paid

import { vault } from './vault.js';
import { wish } from './balls.js';

const KEY = 'secrets.purse';
export const RICHES = 99999;
// With storage blocked, gold lasts until the page is left.
let here = { gold: 0, ever: false };

function read() {
	let p = here;
	try {
		const v = JSON.parse(vault.getItem(KEY) || 'null');
		p = { gold: Number.isInteger(v?.gold) && v.gold > 0 ? v.gold : 0, ever: v?.ever === true, ...(v?.riches === true && { riches: true }), ...(v?.coins === true && { coins: true }) };
	} catch {}
	return wish() === 'riches' && !p.riches ? write({ ...p, gold: p.gold + RICHES, ever: true, riches: true }) : p;
}
function write(p) {
	here = p;
	try {
		vault.setItem(KEY, JSON.stringify(p));
	} catch {}
	return p;
}

export const gold = () => read().gold;
/** Whoever has had gold can find the store. */
export const storeOpen = () => read().ever;
/** For testing (the admin page): no gold, and nobody has heard of the store. Riches that were paid out stay paid. */
export const emptyPurse = () => void write({ gold: 0, ever: false, ...(wish() === 'riches' && { riches: true }) });
/** @param {number} n */
export function earn(n) {
	const p = read();
	write({ ...p, gold: p.gold + n, ever: true });
}
export const COINS = 999;
/** The money codes pay once, both together. @returns {number} what they paid now */
export function claimCoins() {
	const p = read();
	if (p.coins) return 0;
	write({ ...p, gold: p.gold + COINS, ever: true, coins: true });
	return COINS;
}
/** @param {number} n @returns {boolean} false: not enough */
export function spend(n) {
	const p = read();
	if (p.gold < n) return false;
	write({ ...p, gold: p.gold - n });
	return true;
}

const WON = { easy: 10, medium: 20, hard: 30, impossible: 30 };
/** What a game pays at its end; nothing for a loss after less than 20 seconds. */
export const pay = (level, playedMs, won) => (won ? WON[level] : playedMs >= 20000 ? WON[level] / 2 : 0);
export const goldText = (n) => n.toLocaleString('en-US');
