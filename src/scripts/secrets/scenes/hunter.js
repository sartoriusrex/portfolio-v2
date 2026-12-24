// The egg on the poop page: the Hunter, an all-black alien with a smooth,
// eyeless head like an eggplant (fat at the back, narrow at the mouth), two long arms and two stubby ones, and a sharp
// tail. It runs across the screen with its tail flailing, stops in the middle,
// turns to you, and comes, a long black tongue dripping. It costs a life.
import { noise, rand, tone } from '../fx.js';
import { bite, cover, ease, lerp, line, oval, play, poly, rect, span } from './stage.js';

const [HIDE, EDGE, FAR, INK] = ['#08080b', '#4a4d5c', '#000000', '#000000'];

/** Long, black, wet, and dripping: from (x, y), len pixels, in direction dx. */
function tongue(g, x, y, len, dx, t, z = 1) {
	const p = [];
	const n = 12;
	for (let i = 0; i <= n; i++) {
		const k = i / n;
		p.push(x + (dx * Math.sin(k * 1.6) * len * 0.45 + Math.sin(k * 5 - t * 7) * k * 4 * z), y + k * len);
	}
	line(g, '#5c6070', 4 * z, p);
	line(g, INK, 3 * z, p);
	const [ex, ey] = p.slice(-2);
	for (let i = 0; i < 3; i++) {
		const f = (t * 1.4 + i / 3) % 1;
		const at = 12 + i * 6;
		rect(g, '#5c6070', i === 2 ? ex : p[at], (i === 2 ? ey : p[at + 1]) + f * f * 16 * z, z, 2 * z);
	}
}

function side(g, s, t, run) {
	// A long tail that ends in a blade.
	const tail = [];
	for (let i = 0; i <= 18; i++) tail.push(-16 - i * 3.3, -28 - i * 0.9 + Math.sin(i * 0.42 - t * 12) * i * 1.1);
	line(g, HIDE, 4, tail.slice(0, 20));
	line(g, HIDE, 3, tail.slice(18));
	const [tx, ty] = tail.slice(-2);
	poly(g, EDGE, [tx + 3, ty - 4, tx - 22, ty - 1, tx + 3, ty + 4]);
	line(g, '#9a9eb0', 1, [tx, ty - 1, tx - 20, ty - 1]);
	const leg = (p, far) => {
		const a = Math.sin(s + p) * 13 * run;
		const up = Math.max(0, Math.cos(s + p)) * 6 * run;
		line(g, far ? FAR : HIDE, 5, [-14, -28, -8 + a * 0.6, -17 - up, -16 + a, -8 - up, -9 + a, -1 - up]);
		line(g, far ? FAR : EDGE, 1, [-9 + a, -1 - up, -3 + a, 0 - up]);
	};
	// Four arms, two on each side.
	const arm = (x, y, p, far, size = 1) => {
		const a = Math.sin(s + p) * 7 * run * size;
		const [hx, hy] = [x + 17 * size + a, y + 17 * size - a * 0.4];
		line(g, far ? FAR : HIDE, 3, [x, y, x + 5 * size + a * 0.6, y + 11 * size, hx, hy]);
		for (const d of [-2, 1, 4]) line(g, far ? FAR : EDGE, 1, [hx, hy, hx + 5 * size, hy + d * size]);
	};
	leg(Math.PI, true);
	arm(14, -39, 1, true);
	arm(6, -32, 2.6, true, 0.4);
	line(g, HIDE, 9, [-14, -29, 2, -36, 14, -42]);
	line(g, HIDE, 7, [14, -42, 22, -48]);
	leg(0, false);
	arm(12, -37, 4, false);
	arm(5, -29, 5.6, false, 0.4);
	// The head: an eggplant lying down, its fat end at the back, narrow at the mouth.
	for (let i = 0; i <= 16; i++) oval(g, HIDE, 12 + i * 2.8, -57 + i * 0.75, 12 - i * 0.36, 11 - i * 0.36);
	line(g, EDGE, 1, [4, -64, 12, -67, 26, -64, 44, -56, 56, -50]);
	line(g, '#b9bdcc', 1, [10, -64, 22, -63]);
	poly(g, '#2b0610', [48, -44, 66, -46, 63, -40, 50, -39]);
	poly(g, HIDE, [44, -42, 50, -39, 63, -39, 60, -35, 48, -35]);
	for (let x = 50; x < 65; x += 3) {
		rect(g, '#f0f2f6', x, -46, 1, 3);
		if (x < 62) rect(g, '#f0f2f6', x + 1, -41, 1, 2);
	}
}

function front(g, z, t, gape) {
	const p = (...v) => v.map((n) => n * z);
	const tail = [];
	for (let i = 0; i <= 14; i++) tail.push((18 + i * 1.6 + Math.sin(i * 0.45 + t * 9) * i * 0.8) * z, (-20 - i * 3.2) * z);
	line(g, HIDE, Math.max(3, 3 * z), tail);
	const [tx, ty] = tail.slice(-2);
	poly(g, EDGE, [tx - 4 * z, ty + 2 * z, tx + 5 * z, ty - 19 * z, tx + 4 * z, ty + 2 * z]);
	for (const s of [-1, 1]) {
		line(g, FAR, 5 * z, p(s * 6, -18, s * 12, -9, s * 9, 0));
		// Upper arms raised, lower arms low.
		line(g, HIDE, 4 * z, p(s * 10, -35, s * 24, -38, s * 28, -52));
		line(g, HIDE, 3 * z, p(s * 9, -26, s * 15, -23, s * 15, -18));
		for (const d of [-3, 0, 3]) {
			line(g, EDGE, Math.max(1, z), p(s * 28, -52, s * 28 + d * 1.4, -60));
			line(g, EDGE, Math.max(1, z * 0.7), p(s * 15, -18, s * 15 + d * 0.7, -15));
		}
	}
	poly(g, HIDE, p(-13, -37, 13, -37, 8, -14, -8, -14));
	// Head on: the same eggplant, its fat end up, smooth and shiny.
	for (let i = 0; i <= 16; i++) oval(g, HIDE, 0, (-73 + i * 1.8) * z, (13.5 - 6 * Math.sin(((i / 16) * Math.PI) / 2) ** 2) * z, 8 * z);
	line(g, EDGE, Math.max(1, z), p(-7, -78, -11, -72, -11, -63, -7, -52));
	line(g, '#b9bdcc', Math.max(1, z), p(-8, -72, -8, -65));
	const m = 1.5 + gape * 7;
	oval(g, '#2b0610', 0, -41 * z, 6 * z, m * z);
	for (let x = -4; x <= 4; x += 2) {
		const e = m * Math.sqrt(1 - (x / 6.4) ** 2);
		rect(g, '#f0ffe8', x * z, (-41 - e) * z, Math.max(1, z), 2.6 * z);
		rect(g, '#f0ffe8', x * z, (-41 + e - 2) * z, Math.max(1, z), 2.6 * z);
	}
	// Only now, right before it bites.
	if (gape > 0.2) tongue(g, 0, -40 * z, gape * 31 * z, 0.25, t, z);
}

const RED = ['#7a0008', '#a4000c', '#c80010', '#e01a1a'];

export function hunter(opts = {}) {
	const [STOP, TURN, CHARGE, HIT] = [2, 2.5, 3.5, 4.05];
	const blobs = Array.from({ length: 85 }, (_, i) => ({ x: rand(-0.5, 0.5), y: rand(-0.55, 0.5), r: rand(2, i < 15 ? 25 : 9), drip: rand(0, 30), c: RED[i % 4], d: rand(0, 0.16) }));
	return play({
		w: 138,
		h: 106,
		dur: 8,
		still: 3.4,
		say: 'An all-black alien with a smooth, eyeless, eggplant-shaped head and a sharp tail runs across the screen, stops, turns to you with a dripping black tongue, and attacks. Blood splatters over the screen.',
		onStill: bite,
		onEnd: opts.onEnd,
		draw(g, t, api) {
			const { W, H } = api;
			const fade = Math.min(ease(span(t, 0, 0.4)), 1 - ease(span(t, 7.2, 8)));
			cover(g, api, 0.8 * fade, '10,12,8');
			g.globalAlpha = fade;
			const floor = 38;
			// A sickly light behind it, so the black shows.
			for (let i = 4; i > 0; i--) {
				g.globalAlpha = fade * 0.24;
				oval(g, '#9cc05e', 0, -4, i * 21, i * 13);
			}
			g.globalAlpha = fade;
			g.save();
			if (t < TURN) {
				const run = 1 - span(t, STOP - 0.2, STOP);
				g.translate(Math.round(lerp(-W / 2 - 55, 0, 1 - (1 - span(t, 0.3, STOP)) ** 1.4)), Math.round(floor - Math.abs(Math.sin(t * 10)) * 4 * run));
				side(g, t * 20, t, run);
			} else if (t < HIT) {
				const run = span(t, CHARGE, HIT) ** 2;
				const z = 1 + run * 6;
				g.translate(t > CHARGE ? Math.round(Math.sin(t * 45) * 2) : 0, Math.round(lerp(floor, 41 * z, run)));
				front(g, z, t, ease(span(t, 2.8, 3.3)));
			}
			g.restore();
			if (t >= HIT) {
				cover(g, api, 0.75 * fade, '60,0,4');
				for (const b of blobs) {
					const k = ease(span(t, HIT + b.d, HIT + b.d + 0.12));
					if (!k) continue;
					oval(g, b.c, b.x * W, b.y * H, b.r * k, b.r * k * 0.9);
					if (b.r > 5) rect(g, b.c, b.x * W - 1, b.y * H, Math.max(2, b.r * 0.25), b.r + b.drip * span(t, HIT + 0.4, 7.4));
				}
			}
			g.globalAlpha = 1;
			for (let i = 0; i < 9; i++) api.at(0.4 + i * 0.18, () => noise({ dur: 0.05, vol: 0.2, type: 'bandpass', freq: 600 + (i % 2) * 300 }));
			api.at(2.7, () => {
				noise({ dur: 0.9, vol: 0.3, type: 'highpass', freq: 2600, to: 4800 });
				tone({ freq: 700, to: 1900, type: 'sawtooth', at: 0.6, dur: 0.6, vol: 0.12 });
			});
			api.at(HIT, () => {
				noise({ dur: 0.5, vol: 0.7, freq: 1600, to: 150, q: 5 });
				tone({ freq: 110, to: 30, type: 'sine', dur: 0.6, vol: 0.7 });
			});
			api.at(5, bite);
		},
	});
}
