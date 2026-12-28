// Which cheat codes this visitor has used, kept only in this browser
// (localStorage "secrets.cheats"). The Critical Hit certificate shows a combo
// badge once every one of them has been used.

import { vault } from './vault.js';

const KEY = 'secrets.cheats';

/** Every cheat, as counted for the badge (the two money codes count once, and so do other pairs that do the same). */
export const ALL_CHEATS = [
	'konami',
	'iddqd',
	'idclip',
	'thereisnocowlevel',
	'money',
	'xyzzy',
	'goat',
	'boo',
	'hesoyam',
	'blacksheepwall',
	'iddt',
	'howdoyouturnthison',
	'deus',
	'abacabb',
	'kaioken',
	'iwanttoplayagame',
	'bullettime',
	'glurpglurp',
	'terminal',
	'heyzoos',
	'iwkym',
	'ichooseyou',
	'wedontneedroads',
	'youshallnotpass',
	'epsteindidntkillhimself',
	'oss',
	'maga',
	'myprecious',
	'turtles',
	'lostwoods',
];

export function usedCheats() {
	try {
		const list = JSON.parse(vault.getItem(KEY) || '[]');
		return Array.isArray(list) ? ALL_CHEATS.filter((c) => list.includes(c)) : [];
	} catch {
		return [];
	}
}

export function noteCheat(name) {
	if (!ALL_CHEATS.includes(name)) return;
	const used = usedCheats();
	if (used.includes(name)) return;
	try {
		vault.setItem(KEY, JSON.stringify([...used, name]));
	} catch {}
}
