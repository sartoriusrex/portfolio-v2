// The egg on the poop page hatches the Gulper: a pink six-legged pond thing,
// nearly all mouth, with a lamp on its head. It costs a life.
import { noise, rand, tone } from '../fx.js';
import { bite, cover, ease, lerp, line, oval, play, poly, rect, span } from './stage.js';

function side(g, s, t) {
	const tail = [];
	for (let i = 0; i < 9; i++) tail.push(-20 - i * 4, -18 + Math.sin(i * 0.7 - t * 12) * i);
	line(g, '#c04a78', 5, tail);
	const [tx, ty] = tail.slice(-2);
	poly(g, '#ffc24a', [tx + 2, ty, tx - 10, ty - 9, tx - 6, ty, tx - 10, ty + 9]);
	for (let i = 0; i < 6; i++) {
		const a = Math.sin(s + i * 2.1) * 5;
		line(g, i % 2 ? '#8f2f58' : '#c04a78', 3, [-16 + i * 6, -10, -18 + i * 6 + a, -4, -15 + i * 6 + a, 0]);
	}
	oval(g, '#e8689a', 0, -20, 26, 14);
	oval(g, '#ffd9c0', 4, -13, 18, 6);
	for (const x of [-16, -7, 2]) poly(g, '#ffc24a', [x, -32, x + 4, -42, x + 8, -32]);
	poly(g, '#3a0d22', [6, -20, 28, -27, 27, -11]);
	for (let x = 11; x < 27; x += 4) rect(g, '#ffffff', x, -23 - (x - 11) * 0.2, 2, 3);
	oval(g, '#ffffff', 9, -29, 4);
	rect(g, '#111111', 10, -30, 3, 3);
	line(g, '#8f2f58', 1, [4, -33, 12, -46, 24, -44]);
	oval(g, '#c8ff5a', 25, -43, 3);
}

function front(g, z, t, gape) {
	for (const s of [-1, 1]) for (const y of [-16, -9, -3]) line(g, '#c04a78', 3 * z, [s * 14 * z, y * z, s * 27 * z, (y - 5) * z, s * 30 * z, 0]);
	oval(g, '#e8689a', 0, -20 * z, 23 * z, 19 * z);
	const m = (4 + gape * 9) * z;
	oval(g, '#3a0d22', 0, -15 * z, 17 * z, m);
	oval(g, '#ff9a6a', 0, -15 * z + m * 0.6, 8 * z, m * 0.3);
	for (let i = -3; i <= 3; i++) {
		const e = m * Math.sqrt(1 - (i / 4.2) ** 2);
		poly(g, '#ffffff', [(i * 4 - 2) * z, -15 * z - e, (i * 4 + 2) * z, -15 * z - e, i * 4 * z, -15 * z - e + 4 * z]);
		poly(g, '#ffffff', [(i * 4 - 2) * z, -15 * z + e, (i * 4 + 2) * z, -15 * z + e, i * 4 * z, -15 * z + e - 4 * z]);
	}
	for (const s of [-1, 1]) {
		oval(g, '#ffffff', s * 11 * z, -37 * z, 5 * z);
		oval(g, '#111111', s * 10 * z, -36 * z, 2 * z);
	}
	line(g, '#8f2f58', Math.max(1, z), [0, -39 * z, Math.sin(t * 5) * 4 * z, -52 * z]);
	oval(g, '#c8ff5a', Math.sin(t * 5) * 4 * z, -54 * z, 3 * z);
}

export function gulper(opts = {}) {
	const [STOP, TURN, CHARGE, HIT] = [2, 2.4, 3.5, 4.05];
	const blobs = Array.from({ length: 80 }, (_, i) => ({ x: rand(-0.5, 0.5), y: rand(-0.55, 0.5), r: rand(2, i < 14 ? 24 : 9), drip: rand(0, 30), d: rand(0, 0.16), c: ['#7a0008', '#a4000c', '#c80010', '#e01a1a'][i % 4] }));
	return play({
		w: 110,
		h: 96,
		dur: 8,
		still: 3.3,
		say: 'The Gulper, a pink six-legged pond creature that is nearly all mouth, runs in, stops, turns to you, and bites. Blood splatters over the screen.',
		onStill: bite,
		onEnd: opts.onEnd,
		draw(g, t, api) {
			const { W, H } = api;
			const fade = Math.min(ease(span(t, 0, 0.4)), 1 - ease(span(t, 7.2, 8)));
			cover(g, api, 0.82 * fade);
			g.globalAlpha = fade;
			g.save();
			if (t < TURN) {
				g.translate(Math.round(lerp(-W / 2 - 60, 0, ease(span(t, 0.2, STOP)))), Math.round(30 - (t < STOP ? Math.abs(Math.sin(t * 14)) * 3 : 0)));
				side(g, t < STOP ? t * 22 : 0, t);
			} else if (t < HIT) {
				const run = span(t, CHARGE, HIT) ** 2;
				const z = 1 + run * 6;
				g.translate(0, Math.round(lerp(30, 15 * z, run)));
				front(g, z, t, ease(span(t, 2.7, 3.3)));
			}
			g.restore();
			if (t >= HIT) {
				cover(g, api, 0.75 * fade, '60,0,4');
				for (const b of blobs) {
					const k = ease(span(t, HIT + b.d, HIT + b.d + 0.12));
					if (!k) continue;
					oval(g, b.c, b.x * W, b.y * H, b.r * k);
					if (b.r > 5) rect(g, b.c, b.x * W - 1, b.y * H, Math.max(2, b.r * 0.25), b.r + b.drip * span(t, HIT + 0.4, 7.4));
				}
			}
			g.globalAlpha = 1;
			for (let i = 0; i < 9; i++) api.at(0.3 + i * 0.18, () => noise({ dur: 0.05, vol: 0.2, type: 'bandpass', freq: 500 + (i % 2) * 250 }));
			api.at(2.7, () => tone({ freq: 160, to: 620, type: 'sawtooth', dur: 0.8, vol: 0.2 }));
			api.at(HIT, () => {
				noise({ dur: 0.5, vol: 0.7, freq: 1600, to: 150, q: 5 });
				tone({ freq: 110, to: 30, type: 'sine', dur: 0.6, vol: 0.7 });
			});
			api.at(5, bite);
		},
	});
}
