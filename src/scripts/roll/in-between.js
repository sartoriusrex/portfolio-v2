// Smooth pictures for games that move 60 times per second: on a screen that shows 120, everything
// would stand still in every second picture. So a picture is drawn in between the last two steps.
// The rules of a game don't notice.

const FAR = 30; // pixels in one step: that is a jump (over an edge, or to a new place), not a move

/** For canvases with three pixels for every one of the game (fine): what moves may stop at each of them. */
export const third = (/** @type {number} */ v) => Math.round(v * 3) / 3;

/** Gives a canvas three pixels for every one. The game goes on drawing as before. @param {HTMLCanvasElement} canvas */
export function fine(canvas) {
	canvas.width *= 3;
	canvas.height *= 3;
	const g = canvas.getContext('2d');
	g.scale(3, 3);
	g.imageSmoothingEnabled = false;
}

/**
 * @param {(keep: (thing: any, ...keys: string[]) => void) => void} moving calls keep for everything that moves
 */
export function inBetween(moving) {
	/** What, which key, and its value before the last step. @type {[any, string, number][]} */
	let before = [];
	const keep = (/** @type {any} */ thing, /** @type {string[]} */ ...keys) => {
		for (const key of keys) before.push([thing, key, thing[key]]);
	};
	return {
		/** Before every step. */
		note() {
			before = [];
			moving(keep);
		},
		/** When a run starts or goes on. */
		forget() {
			before = [];
		},
		/** part: how much of the next step's time is over, 0 to 1. @param {number} part @param {() => void} draw */
		draw(part, draw) {
			const now = before.map(([thing, key]) => thing[key]);
			before.forEach(([thing, key, was], i) => {
				if (Math.abs(now[i] - was) < FAR) thing[key] = was + (now[i] - was) * part;
			});
			try {
				draw();
			} finally {
				before.forEach(([thing, key], i) => (thing[key] = now[i]));
			}
		},
	};
}
