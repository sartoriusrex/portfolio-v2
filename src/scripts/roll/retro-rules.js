// For the rules of the retro games: no page and no drawing in here.

export const DOOM_AT = 60; // seconds on impossible, then it ends quickly
export const EXTRA_LIFE_AT = 10000;

/** What helps the player (Deus Mode, sodas...), asked live. This is nobody helping. */
export const NO_HELP = {
	deus: () => false,
	safe: () => false, // nothing costs a life
	slow: () => 1, // how fast the enemies are
	speed: () => 1, // how fast the player is
	points: () => 1, // what a point is worth
	is: (/** @type {string} */ _buff) => false, // a soda that works all the time
	once: (/** @type {string} */ _buff, /** @type {string} */ _text) => false, // a soda that works once
	spareLife: () => false,
};

/** Adds points, and the one extra life they bring (not on impossible). */
export function addPoints(s, n) {
	s.score += n * s.help.points();
	if (s.extraGiven || s.level === 'impossible' || s.score < EXTRA_LIFE_AT) return;
	s.extraGiven = true;
	s.lives += 1;
	s.tell('life');
}

/** Takes a life, unless it was the last one and something saves the player. */
export function loseLife(s) {
	s.lives -= 1;
	if (s.lives <= 0 && (s.help.once('Good Health', 'One more try, on the house.') || s.help.spareLife())) s.lives = 1;
}
