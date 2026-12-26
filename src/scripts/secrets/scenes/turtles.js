// The Turtles code (B A B A, up, down, B A, left, right, B A): four turtles drop
// into the sewer, pose, and share a pizza. It comes with an extra life, like the
// green mushroom's.
import { gainLife, hasExtraLife, lifeLost } from '../../../lib/lives.js';
import { noise, toast, tone } from '../fx.js';
import { cover, ease, lerp, letters, line, oval, play, poly, rect, shout, span } from './stage.js';

const SKIN = [['#4f9e3a', '#377527'], ['#6db04a', '#4b8230'], ['#3f8f5a', '#2a673e'], ['#86b53c', '#5f8527']];
const MASK = ['#2f7bff', '#a04be0', '#e02b2b', '#ff8c1a'];
const LAND = [0.9, 1.25, 1.6, 1.95];
const [BOX, OPEN, FEAST, END] = [3.3, 4.1, 4.9, 8];
const [STEEL, WOOD, STRAP] = ['#dfe6f2', '#9a6a35', '#5a3517'];

/** What each one fights with; (x, y) is the hand that holds it. */
const WEAPONS = [
	(g, x, y) => {
		line(g, STEEL, 2, [x, y - 3, x - 5, y - 21]);
		rect(g, '#f5d300', x - 3, y - 3, 6, 2);
	},
	(g, x, y) => line(g, WOOD, 2, [x + 3, y + 21, x - 4, y - 22]),
	(g, x, y) => {
		line(g, STEEL, 1, [x, y, x - 2, y - 13]);
		line(g, STEEL, 1, [x - 4, y - 7, x - 4, y - 3, x + 3, y - 3, x + 3, y - 8]);
	},
	(g, x, y, t) => {
		const a = t * 11;
		const [ex, ey] = [x + Math.cos(a) * 7, y - 7 + Math.sin(a) * 5];
		line(g, WOOD, 2, [x, y + 3, x, y - 5]);
		line(g, STEEL, 1, [x, y - 6, ex, ey]);
		line(g, WOOD, 2, [ex, ey, ex + Math.cos(a) * 8, ey + Math.sin(a) * 8]);
	},
];

function slice(g, x, y) {
	poly(g, '#ffd451', [x - 5, y - 4, x + 5, y - 4, x, y + 6]);
	rect(g, '#c07a2c', x - 6, y - 6, 12, 2);
	rect(g, '#d8361f', x - 3, y - 3, 2, 2);
	rect(g, '#d8361f', x + 1, y - 1, 2, 2);
}

/** Feet at (0, 0). air: still falling. cheer: 0..1, the slice goes up. */
function turtle(g, i, t, { air, cheer }) {
	const [skin, dark] = SKIN[i];
	const bob = air ? 0 : Math.round(Math.sin(t * 5 + i) * 0.7);
	const spread = air ? 3 : 7;
	// The shell shows behind the body.
	oval(g, '#3f4a1c', 0, -20 + bob, 12, 13);
	oval(g, '#66752c', 0, -20 + bob, 10, 11);
	for (const s of [-1, 1]) {
		line(g, s < 0 ? dark : skin, 5, [s * 4, -10 + bob, s * spread, -5, s * spread, -1]);
		rect(g, STRAP, s * spread - 3, -7, 6, 2);
		rect(g, skin, s * spread - 3, -2, 7, 2);
	}
	oval(g, '#e8cb74', 0, -19 + bob, 7, 9);
	for (const y of [-24, -19, -14]) rect(g, '#b9964a', -6, y + bob, 13, 1);
	rect(g, '#b9964a', 0, -27 + bob, 1, 16);
	rect(g, STRAP, -8, -12 + bob, 17, 2);
	rect(g, MASK[i], -1, -13 + bob, 4, 4);
	// Weapon hand, then the pizza hand.
	const hand = [-14, -21 + bob];
	WEAPONS[i](g, hand[0], hand[1], t);
	line(g, dark, 4, [-8, -26 + bob, -13, -20 + bob, ...hand]);
	const up = [lerp(12, 13, cheer), lerp(-14, -40, cheer) + bob];
	line(g, skin, 4, [8, -26 + bob, lerp(13, 14, cheer), lerp(-20, -30, cheer) + bob, ...up]);
	if (cheer > 0) slice(g, up[0], up[1] - 5);
	// Head: a wide mouth, and a mask with two loose ends.
	const flap = Math.sin(t * 8 + i) * 1.5;
	line(g, MASK[i], 2, [-8, -38 + bob, -13, -39 + flap + bob, -17, -36 + flap * 1.6 + bob]);
	oval(g, skin, 0, -36 + bob, 9, 7);
	rect(g, MASK[i], -9, -40 + bob, 19, 5);
	for (const s of [-1, 1]) {
		rect(g, '#ffffff', s * 4 - 1, -39 + bob, 4, 3);
		rect(g, '#10131c', s * 4 + 1, -38 + bob, 1, 2);
	}
	if (cheer > 0.5) {
		oval(g, '#4a1012', 1, -32 + bob, 4, 2);
		rect(g, '#ffffff', -2, -34 + bob, 6, 1);
	} else line(g, dark, 1, [-4, -33 + bob, 1, -31 + bob, 6, -33 + bob]);
}

function sewer(g, t, { W, H }, floor) {
	const L = -Math.ceil(W / 2);
	for (let row = 0, y = floor - 8; y > -H / 2 - 8; y -= 8, row++)
		for (let x = L - (row % 2) * 8, n = 0; x < W / 2; x += 16, n++) rect(g, (row * 7 + n * 5) % 4 ? '#262b3a' : '#2e3447', x, y, 15, 7);
	// The way out: a round pipe, dripping.
	oval(g, '#4a5166', 0, -34, 26, 24);
	oval(g, '#07090f', 0, -34, 21, 19);
	rect(g, '#3dff6e', -12, -16 + ((t * 40) % 50), 1, 3);
	rect(g, '#59607a', L, floor, W + 2, 3);
	rect(g, '#3a4055', L, floor + 3, W + 2, 7);
	rect(g, '#12632c', L, floor + 10, W + 2, H);
	for (let i = 0; i < 14; i++) rect(g, '#2fae52', ((i * 47 + t * 14) % (W + 20)) + L - 10, floor + 14 + ((i * 13) % 26), 9, 1);
}

/** The box, seen from the front; open: 0..1. */
function box(g, x, y, open) {
	if (open > 0) {
		poly(g, '#d9b98a', [x - 17, y - 5, x + 17, y - 5, x + 15, y - 5 - open * 17, x - 15, y - 5 - open * 17]);
		oval(g, '#d8361f', x, y - 5 - open * 9, 6 * open, 4 * open);
	}
	rect(g, '#e9cfa3', x - 17, y - 5, 34, 6);
	rect(g, '#b8925d', x - 17, y, 34, 1);
}

export function turtles() {
	let given = false;
	const reward = () => {
		if (given) return;
		given = true;
		const text = lifeLost() ? 'Cowabunga! You got your life back.' : hasExtraLife() ? 'Cowabunga! You already had a spare life, so: more pizza.' : 'Cowabunga! An extra life.';
		gainLife();
		toast(text, 3000, '#39ff14');
	};
	return play({
		w: 164,
		h: 112,
		dur: END,
		still: 6.2,
		say: 'Four turtles in colored masks drop into a sewer, strike a pose and share a pizza.',
		onStill: reward,
		// Also when it is ended early: the code was entered.
		onEnd: reward,
		draw(g, t, api) {
			const floor = 38;
			const fade = Math.min(ease(span(t, 0, 0.5)), 1 - ease(span(t, END - 0.6, END)));
			cover(g, api, fade, '7,9,15');
			g.globalAlpha = fade;
			sewer(g, t, api, floor);
			const cheer = ease(span(t, FEAST - 0.4, FEAST));
			LAND.forEach((land, i) => {
				if (t < land - 0.45) return;
				const fall = span(t, land - 0.45, land);
				const hop = t > FEAST && t < 6.6 ? Math.abs(Math.sin((t - FEAST) * 6 + i * 0.7)) * 7 : 0;
				g.save();
				g.translate(-57 + i * 38, Math.round(floor - (1 - fall * fall) * (api.H / 2 + 60) - hop));
				turtle(g, i, t, { air: fall < 1, cheer });
				g.restore();
				// Dust.
				const d = span(t, land, land + 0.35);
				if (d > 0 && d < 1) for (const s of [-1, 1]) rect(g, '#8b93ad', -57 + i * 38 + s * (8 + d * 9), floor - 2 - d * 3, 3, 2);
			});
			if (t > BOX) box(g, lerp(api.W / 2 + 20, 0, ease(span(t, BOX, OPEN - 0.1))), floor + 8, ease(span(t, OPEN, OPEN + 0.25)));
			// The slices fly out to the four hands.
			if (t > OPEN + 0.2 && t < FEAST - 0.4)
				for (let i = 0; i < 4; i++) {
					const k = span(t, OPEN + 0.2, FEAST - 0.4);
					slice(g, lerp(0, -45 + i * 38, k), lerp(floor, floor - 19, k) - Math.sin(k * Math.PI) * 26);
				}
			if (t > 5.4) {
				const y = floor - 10 - ease(span(t, 5.4, 6.4)) * 78;
				letters(g, '#06240c', '1UP', -16, y + 1, 2);
				letters(g, '#6fe07a', '1UP', -17, y, 2);
			}
			g.globalAlpha = 1;
			LAND.forEach((land, i) =>
				api.at(land, () => {
					tone({ freq: 90 + i * 8, to: 45, type: 'sine', dur: 0.2, vol: 0.5 });
					noise({ dur: 0.1, vol: 0.3, freq: 500 });
				}),
			);
			// A little riff of our own.
			api.at(2.2, () => [196, 196, 233, 196, 262, 233, 294].forEach((freq, i) => tone({ freq, at: i * 0.13, dur: 0.11, vol: 0.08 })));
			api.at(BOX + 0.05, () => noise({ dur: 0.6, vol: 0.2, type: 'bandpass', freq: 700, to: 300 }));
			api.at(OPEN, () => noise({ dur: 0.08, vol: 0.4, type: 'bandpass', freq: 1100 }));
			api.at(FEAST, () => shout('Cowabunga!', { pitch: 1.2, rate: 1 }));
			api.at(5.4, () => {
				reward();
				[659, 784, 1319, 1047, 1175, 1568].forEach((freq, i) => tone({ freq, at: i * 0.09, dur: 0.1, vol: 0.09 }));
			});
		},
	});
}
