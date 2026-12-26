// The giant hypodermic needle: lies on the Nyquist page, and saves you in the
// VX scene (vx.js).
import { line, oval, picture, rect } from './stage.js';

export const [NEEDLE_W, NEEDLE_H] = [28, 108];

/** Upright, with the sharp end down at (0, 0). push: 0..1, how far the plunger is in. */
export function drawNeedle(g, push = 0) {
	// The steel.
	rect(g, '#7d8794', -1, -34, 3, 30);
	rect(g, '#eef3f8', -1, -34, 1, 32);
	rect(g, '#7d8794', 0, -4, 1, 4);
	rect(g, '#3f6fd0', -4, -40, 9, 7);
	rect(g, '#8fb4ff', -4, -40, 2, 7);
	// The plunger, behind the glass.
	const top = -98 + push * 34;
	rect(g, '#aab3bf', -2, top, 5, 20);
	rect(g, '#e9eef4', -2, top, 1, 20);
	rect(g, '#5c6673', -8, top - 4, 17, 4);
	rect(g, '#aab3bf', -8, top - 4, 17, 1);
	// The barrel, and what is in it.
	const full = -78 + push * 34;
	rect(g, '#16202c', -8, -84, 17, 44);
	rect(g, '#ffc23a', -6, full, 13, -42 - full);
	rect(g, '#ffe9a0', -5, full, 2, -42 - full);
	rect(g, '#2b3440', -6, full - 4, 13, 4);
	for (let y = -76; y < -44; y += 4) rect(g, '#ffffff', 3, y, y % 8 ? 2 : 4, 1);
	rect(g, '#cfe6ff', -8, -84, 1, 44);
	rect(g, '#cfe6ff', 8, -84, 1, 44);
	rect(g, '#8fa6bd', -7, -42, 15, 2);
	// Where the fingers go.
	rect(g, '#cfe6ff', -13, -87, 27, 3);
	rect(g, '#8fa6bd', -13, -85, 27, 1);
}

/** The one to click. */
export function needlePicture() {
	return picture(NEEDLE_W, NEEDLE_H, (g) => {
		g.translate(-1, NEEDLE_H / 2 - 1);
		drawNeedle(g);
		// A drop at the tip.
		oval(g, '#ffc23a', 0, -1, 1);
		line(g, '#ffffff', 1, [-5, -80, -5, -72]);
	});
}
