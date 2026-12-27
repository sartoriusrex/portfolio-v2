// What the golden token looks like: for the one that falls (token-drop.js) and for the
// inventory on the Critical Hit page.

export const N = 22; // canvas pixels
export const PX = 2; // screen pixels per canvas pixel
export const R = 9; // radius
const THICK = 6;
export const TILT = 0.55; // how far it is turned while it rolls: the face and the edge both show

/** On the face: a rim, and a knot of two loops. x and y from -1 to 1. */
function engraved(x, y) {
	const d = Math.hypot(x, y);
	if (d > 0.7 && d < 0.84) return true;
	return [-0.24, 0.24].some((c) => Math.abs(Math.hypot(x - c, y * 0.85) - 0.27) < 0.09);
}

/**
 * Draws the coin.
 * @param {number} turn around its upright axis (spinning in place)
 * @param {number} roll like a wheel
 */
export function drawCoin(g, turn, roll) {
	const c = Math.cos(turn);
	const wide = Math.max(Math.abs(c), 0.02) * R;
	const near = Math.sign(c || 1) * Math.sin(turn) * (THICK / 2); // the middle of the face we see
	const [sin, cos] = [Math.sin(roll), Math.cos(roll)];
	g.clearRect(0, 0, N, N);
	for (let j = 0; j < N; j++) {
		for (let i = 0; i < N; i++) {
			const x = i + 0.5 - N / 2, y = j + 0.5 - N / 2;
			const half = Math.sqrt(Math.max(0, 1 - (y / R) ** 2)) * wide;
			if (Math.abs(y) > R) continue;
			let color = '';
			if (Math.abs(x - near) <= half) {
				const u = (x - near) / wide, v = y / R;
				const lit = u * 0.6 + v; // the light comes from the top left
				if (engraved(u * cos + v * sin, v * cos - u * sin)) color = lit < 0 ? '#a8640f' : '#8a4f0c';
				else color = Math.hypot(u, v) > 0.84 ? (lit < -0.2 ? '#fff6b0' : '#e8a51e') : lit < -0.55 ? '#ffe67a' : lit < 0.45 ? '#ffc928' : '#f0b020';
			} else if (x >= Math.min(near, -near) - half && x <= Math.max(near, -near) + half) {
				// The edge, with its ridges.
				const ridge = Math.floor((Math.asin(y / R) * Math.sign(near || 1) + roll) * 5) & 1;
				color = y < -R * 0.55 ? (ridge ? '#f0b83a' : '#c98a1c') : ridge ? '#c07a16' : '#8a4f0c';
			}
			if (!color) continue;
			g.fillStyle = color;
			g.fillRect(i, j, 1, 1);
		}
	}
}
