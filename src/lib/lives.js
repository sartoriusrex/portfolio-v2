// Extra and lost lives: the green mushroom and the Turtles code give one, the alien Hunter,
// the burning eye and the VX gas take one. One number, from -1 to +1, kept only in this browser
// (localStorage "secrets.lives"; every access is wrapped):
//
//   { extra: true }      one spare life, kept until a game uses it
//   { lost: <ms> }       one life down until that time (an hour)
//   nothing              an ordinary day
//
// A mushroom adds one and a monster takes one, so they cancel each other out,
// and two monsters (or two mushrooms) in a row don't add up.
//
// Raptor, Paddle Fury, Nebula Swarm and Slalom use it: lifeLost() when a run
// starts, takeExtraLife() at the moment a run would end. Noodle Maze, Hearts
// and Solitaire have no lives. For the D&D adventure (issue #48): only
// takeExtraLife(), lost lives don't count there.

const KEY = 'secrets.lives';
export const LOST_MS = 60 * 60 * 1000;

function read() {
	try {
		const v = JSON.parse(localStorage.getItem(KEY) || 'null');
		if (v?.extra === true) return 1;
		// Never longer than an hour from now (a clock set back, a value edited by hand).
		if (typeof v?.lost === 'number' && v.lost > Date.now() && v.lost <= Date.now() + LOST_MS + 5000) return -1;
	} catch {}
	return 0;
}

function write(n) {
	try {
		if (n > 0) localStorage.setItem(KEY, JSON.stringify({ extra: true }));
		else if (n < 0) localStorage.setItem(KEY, JSON.stringify({ lost: Date.now() + LOST_MS }));
		else localStorage.removeItem(KEY);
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

/** A monster got you. @returns {boolean} false if a spare life took the hit */
export function loseLife() {
	const n = read();
	write(Math.max(-1, n - 1));
	return n <= 0;
}

/** Uses the spare life, if there is one. @returns {boolean} true if it saved you */
export function takeExtraLife() {
	if (!hasExtraLife()) return false;
	write(0);
	return true;
}
