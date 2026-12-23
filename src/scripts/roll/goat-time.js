// The Goat only comes at the end of a game that lasted: more than 5 minutes of
// actual play in that one game. Pauses and hidden tabs don't count, and a new
// game starts from zero.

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
		/** Did this game last long enough for the Goat? */
		long() {
			sync();
			return longGame(ms);
		},
	};
}
