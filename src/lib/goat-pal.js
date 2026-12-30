// How the visitor gets along with the Goat (Ye Olde Shoppe, issue #95): every can of soda calms
// him down, and four cans on top of that make him a friend, for good (until "Reset my progress").
//
// localStorage "secrets.goatPal" = { rage: 0-6, kept: 0-4, given, favorite: <soda id>, friend?: true }
//   kept: cans since he calmed down; given: all of them
import { vault } from './vault.js';
import { SODAS } from './shop.js';

const KEY = 'secrets.goatPal';
export const MAX_RAGE = 6;
export const CANS_FOR_FRIENDSHIP = 4;
let here = null;

/** @returns {{ rage: number, kept: number, given: number, favorite: string, friend?: boolean } | null} */
function read() {
	try {
		const v = JSON.parse(vault.getItem(KEY) || 'null');
		if (!v || !SODAS.some((s) => s.id === v.favorite)) return null;
		const n = (x, most) => Math.max(0, Math.min(most, Number(x) || 0));
		return { rage: n(v.rage, MAX_RAGE), kept: n(v.kept, CANS_FOR_FRIENDSHIP), given: n(v.given, 1e6), favorite: v.favorite, ...(v.friend === true && { friend: true }) };
	} catch {
		return here;
	}
}
function write(v) {
	here = v;
	try {
		vault.setItem(KEY, JSON.stringify(v));
	} catch {}
	return v;
}

export const goatFriend = () => Boolean(read()?.friend);

/** He appears: a bit angrier than last time, unless he's a friend. @param {number} count how often he has appeared, this time included */
export function goatAppears(count) {
	const p = read();
	if (!p) return write({ rage: Math.min(count - 1, MAX_RAGE), kept: 0, given: 0, favorite: SODAS[Math.floor(Math.random() * SODAS.length)].id });
	return p.friend ? p : write({ ...p, rage: Math.min(p.rage + 1, MAX_RAGE) });
}

/** He drinks a can. @param {string} id @returns {{ rage: number, kept: number, favorite: boolean, treat: boolean, friend: boolean }} */
export function goatDrinks(id) {
	const p = read() ?? goatAppears(1);
	const favorite = p.favorite === id;
	const treat = id === 'peanuts';
	let { rage, kept } = p;
	// His favorite counts double, and so does St. Nicholas's bag of peanuts.
	for (let i = 0; i < (favorite || treat ? 2 : 1); i++) rage ? rage-- : kept++;
	const friend = kept >= CANS_FOR_FRIENDSHIP;
	write({ ...p, rage, kept: Math.min(kept, CANS_FOR_FRIENDSHIP), given: p.given + 1, ...(friend && { friend: true }) });
	return { rage, kept, favorite, treat, friend };
}
export const favoriteSoda = () => SODAS.find((s) => s.id === read()?.favorite);
