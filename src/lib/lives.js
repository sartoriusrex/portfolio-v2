// Extra and lost lives: the green mushroom and the Turtles code give one, the alien Hunter,
// the burning eye and the VX gas take one. One number, from -1 to +1, kept only in this browser
// (localStorage "secrets.lives"; every access is wrapped):
//
//   { extra: true }      one spare life, kept until a game uses it
//   { lost: <ms> }       one life down until that time (an hour; longer for cheaters)
//   nothing              an ordinary day
//
// A mushroom adds one and a monster takes one, so they cancel each other out,
// and two monsters (or two mushrooms) in a row don't add up.
//
// Raptor, Paddle Fury, Nebula Swarm, Slalom, Midnight Crumbs, Dust Bunnies, Moth Season, Cheese Feud, Sleeping Cats, Rotten Eggs, Hop to It, Dirt Cheap, Pillow Fort, Hot Water and You’re Toast use it: lifeLost() when a run
// starts, takeExtraLife() at the moment a run would end. Noodle Maze, Hearts
// and Solitaire have no lives. For the D&D adventure (issue #48): only
// takeExtraLife(), lost lives don't count there.

import { now as clock } from './clock.js';
import { vault } from './vault.js';

const KEY = 'secrets.lives';
export const LOST_MS = 60 * 60 * 1000;
/** The most a cheater loses one for (scripts/secrets/caught.js). */
const MOST_MS = 24 * LOST_MS;

/** Another monster never makes a longer loss shorter. */
const lostUntil = () => (read() < 0 ? JSON.parse(vault.getItem(KEY) ?? '{}').lost : 0);

function read() {
	try {
		const v = JSON.parse(vault.getItem(KEY) || 'null');
		if (v?.extra === true) return 1;
		// Never longer than a day from now.
		if (typeof v?.lost === 'number' && v.lost > clock() && v.lost <= clock() + MOST_MS + 5000) return -1;
	} catch {}
	return 0;
}

function write(n, ms = LOST_MS) {
	try {
		if (n > 0) vault.setItem(KEY, JSON.stringify({ extra: true }));
		else if (n < 0) vault.setItem(KEY, JSON.stringify({ lost: Math.max(lostUntil(), clock() + ms) }));
		else vault.removeItem(KEY);
	} catch {}
}

/** A spare life is waiting. */
export const hasExtraLife = () => read() > 0;

/** One life down right now. */
export const lifeLost = () => read() < 0;

/** The mushroom: a spare life, or the lost one back. */
export function gainLife() {
	write(Math.min(1, read() + 1));
}

/** A monster got you. @param {number} [ms] for how long @returns {boolean} false if a spare life took the hit */
export function loseLife(ms = LOST_MS) {
	const n = read();
	write(Math.max(-1, n - 1), ms);
	return n <= 0;
}

/** Uses the spare life, if there is one. @returns {boolean} true if it saved you */
export function takeExtraLife() {
	if (!hasExtraLife()) return false;
	write(0);
	return true;
}
