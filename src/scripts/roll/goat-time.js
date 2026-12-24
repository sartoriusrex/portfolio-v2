// How long a game was actually played: pauses and hidden tabs don't count. More
// than 5 minutes on hard earns a prize (prize.js).
// And when the Goat comes after a game: only if it was won on hard.

/** @param {string} level @param {boolean} won */
export const goatComes = (level, won) => level === 'hard' && won;

const LONG_MS = 5 * 60 * 1000;

/** @param {number} ms time played in this game */
export const longGame = (ms) => ms > LONG_MS;

/** reset() at the start of a game, run(true / false) as play goes on or stops. */
export function playClock() {
	let ms = 0;
	let since = 0;
	let on = false;
	const sync = () => {
		const now = performance.now();
		if (since) ms += now - since;
		since = on && !document.hidden ? now : 0;
	};
	document.addEventListener('visibilitychange', sync);
	return {
		reset() {
			ms = since = 0;
			on = false;
		},
		/** @param {boolean} playing */
		run(playing) {
			on = playing;
			sync();
		},
		/** Milliseconds played so far. */
		ms() {
			sync();
			return ms;
		},
	};
}
