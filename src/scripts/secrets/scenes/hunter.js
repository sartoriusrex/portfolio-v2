// The egg on the poop page: the Hunter, an all-black alien with a long, smooth,
// eyeless head that sweeps back, two arms and a sharp tail. It runs out of the dark with its
// tail flailing, stops under a hanging lamp, turns to you, and comes, a long black
// tongue dripping. It costs a life.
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
	const arm = (x, y, p, far) => {
		const a = Math.sin(s + p) * 7 * run;
		const [hx, hy] = [x + 17 + a, y + 17 - a * 0.4];
		line(g, far ? FAR : HIDE, 3, [x, y, x + 5 + a * 0.6, y + 11, hx, hy]);
		for (const d of [-2, 1, 4]) line(g, far ? FAR : EDGE, 1, [hx, hy, hx + 5, hy + d]);
	};
	leg(Math.PI, true);
	arm(14, -39, 1, true);
	line(g, HIDE, 9, [-14, -29, 2, -36, 14, -42]);
	line(g, HIDE, 8, [14, -42, 23, -48, 32, -57]);
	leg(0, false);
	arm(12, -37, 4, false);
	// The head: a long, smooth skull that sweeps back over the shoulders.
	const skull = (k) => [46 - k * 58, -50 - Math.sin(k * 2) * 18, 8.5 + Math.sin(k * 3) * 1.5 - k * 3];
	for (let i = 0; i <= 24; i++) oval(g, HIDE, ...skull(i / 24));
	// Ribs along its side, and a shine along the top.
	for (let i = 4; i <= 20; i += 2) {
		const [x, y, r] = skull(i / 24);
		line(g, EDGE, 1, [x, y + r * 0.35, x - 2, y + r * 0.85]);
	}
	const shine = [];
	for (let i = 3; i <= 21; i++) {
		const [x, y, r] = skull(i / 24);
		shine.push(x, y - r * 0.7);
	}
	line(g, EDGE, 1, shine);
	line(g, '#b9bdcc', 1, shine.slice(8, 20));
	poly(g, '#2b0610', [38, -47, 55, -48, 53, -40, 40, -39]);
	// The jaw: a thick cheek down from the skull, then forward under the teeth.
	poly(g, HIDE, [22, -58, 41, -52, 41, -43, 44, -40, 53, -41, 53, -37, 49, -34, 38, -34, 30, -40, 25, -49]);
	line(g, EDGE, 1, [33, -47, 36, -41, 41, -37, 49, -37]);
	for (let x = 43; x < 54; x += 3) {
		rect(g, '#f0f2f6', x, -47, 1, 3);
		if (x < 51) rect(g, '#f0f2f6', x + 1, -42, 1, 2);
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
		line(g, HIDE, 4 * z, p(s * 10, -35, s * 24, -38, s * 28, -52));
		for (const d of [-3, 0, 3]) line(g, EDGE, Math.max(1, z), p(s * 28, -52, s * 28 + d * 1.4, -60));
	}
	poly(g, HIDE, p(-13, -37, 13, -37, 8, -14, -8, -14));
	// Head on: the same skull, foreshortened, its far end rising behind the face.
	oval(g, FAR, 0, -69 * z, 8 * z, 10 * z);
	oval(g, HIDE, 0, -58 * z, 11 * z, 15 * z);
	oval(g, HIDE, 0, -45 * z, 9 * z, 9 * z);
	for (const s of [-1, 1]) for (let i = 0; i < 4; i++) line(g, EDGE, Math.max(1, z), p(s * 10, -64 + i * 4, s * 7, -62 + i * 4));
	line(g, EDGE, Math.max(1, z), p(-5, -76, -2, -78, 3, -77));
	line(g, '#b9bdcc', Math.max(1, z), p(-5, -69, -6, -62));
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

/** A lamp on a cord from the ceiling, its cone of light, and the pool on the floor. */
function lamp(g, H, floor) {
	const a = g.globalAlpha;
	const top = -56;
	// Brightest in the middle, fading into shadow at the edges.
	for (let i = 0; i < 6; i++) {
		const w = 62 - i * 8;
		g.globalAlpha = a * 0.13;
		poly(g, '#ffdf8a', [-9 + i, top + 8, 9 - i, top + 8, w, floor, -w, floor]);
		oval(g, '#ffdf8a', 0, floor, w, 9 - i);
	}
	g.globalAlpha = a;
	line(g, '#3a3a40', 1, [0, -H / 2, 0, top]);
	rect(g, '#55555e', -2, top - 3, 5, 3);
	poly(g, '#3f5a48', [-4, top, 5, top, 13, top + 8, -12, top + 8]);
	line(g, '#6d8f78', 1, [-4, top + 1, -10, top + 7]);
	oval(g, '#fff8dc', 0, top + 9, 4, 2);
}

const RED = ['#7a0008', '#a4000c', '#c80010', '#e01a1a'];

export function hunter(opts = {}) {
	const [STOP, TURN, CHARGE, HIT] = [2, 2.5, 3.5, 4.05];
	const blobs = Array.from({ length: 85 }, (_, i) => ({ x: rand(-0.5, 0.5), y: rand(-0.55, 0.5), r: rand(2, i < 15 ? 25 : 9), drip: rand(0, 30), c: RED[i % 4], d: rand(0, 0.16) }));
	return play({
		w: 138,
		h: 124,
		dur: 8,
		still: 3.4,
		say: 'An all-black alien with a long, smooth, eyeless head and a sharp tail runs out of the dark into the light of a hanging lamp, stops, turns to you with a dripping black tongue, and attacks. Blood splatters over the screen.',
		onStill: bite,
		onEnd: opts.onEnd,
		draw(g, t, api) {
			const { W, H } = api;
			const fade = Math.min(ease(span(t, 0, 0.4)), 1 - ease(span(t, 7.2, 8)));
			const floor = 42;
			// A dark room, with one lamp over the middle.
			cover(g, api, 0.95 * fade, '3,3,4');
			g.globalAlpha = fade;
			lamp(g, H, floor);
			g.globalAlpha = fade;
			g.save();
			if (t < TURN) {
				const run = 1 - span(t, STOP - 0.2, STOP);
				g.translate(Math.round(lerp(-W / 2 - 55, -16, 1 - (1 - span(t, 0.3, STOP)) ** 1.4)), Math.round(floor - Math.abs(Math.sin(t * 10)) * 4 * run));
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
