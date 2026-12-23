// iwkym: Poppet, the head of an old porcelain doll with blonde pigtails. She
// rolls in, smiles, and flies away.
import { noise, tone } from '../fx.js';
import { cover, ease, lerp, line, oval, play, poly, rect, span } from './stage.js';

function head(g, t, grin) {
	const [HAIR, SHINE, SKIN] = ['#e8c25a', '#fae79a', '#f7e6dc'];
	// Pigtails: two fat ringlets, tied with green ribbons.
	for (const s of [-1, 1]) {
		for (let i = 0; i < 4; i++) {
			oval(g, HAIR, s * (31 + (i % 2) * 2), -8 + i * 7, 7 - i, 5);
			line(g, SHINE, 1, [s * 28, -10 + i * 7, s * 34, -8 + i * 7]);
		}
		poly(g, '#2e9e5b', [s * 25, -14, s * 34, -22, s * 34, -10]);
		poly(g, '#2e9e5b', [s * 25, -14, s * 18, -23, s * 17, -12]);
	}
	oval(g, HAIR, 0, -9, 27, 23);
	oval(g, SKIN, 0, 2, 23, 24);
	// A straight fringe.
	for (let x = -21; x <= 20; x += 3) rect(g, x % 2 ? HAIR : '#d6ac44', x, -23, 3, 12 + (Math.abs(x) % 4));
	line(g, SHINE, 1, [-14, -25, 0, -28, 14, -25]);
	for (const s of [-1, 1]) {
		oval(g, '#f3a3a0', s * 15, 8, 4, 3);
		for (const [x, y] of [[13, 7], [16, 6], [17, 9]]) rect(g, '#b9655c', s * x, y);
		oval(g, '#ffffff', s * 9, -2, 6, 5);
		oval(g, '#2f86d8', s * 9, -2, 3.4);
		oval(g, '#06121f', s * 9, -2, 1.4);
		rect(g, '#ffffff', s * 9 - 2, -4, 1, 1);
		// Glass eyes that shut like a doll's, now and then one at a time.
		if (Math.sin(t * 3 + (s > 0 ? 2 : 0)) > 0.93) oval(g, '#e6cdbf', s * 9, -2, 6, 5);
		line(g, '#5d4216', 1, [s * 3, -8 + grin * 2, s * 15, -11]);
		for (const d of [3, 6]) rect(g, '#2a1a12', s * (9 + d), -8, 1, 2);
	}
	// Porcelain cracks, and a seam where the neck was.
	line(g, '#a58d84', 1, [-19, -8, -14, -4, -16, 2, -11, 7]);
	line(g, '#a58d84', 1, [-14, -4, -9, -7]);
	rect(g, '#c9a99a', -7, 25, 15, 3);
	for (let x = -6; x < 8; x += 3) rect(g, '#6b4a3e', x, 24, 1, 5);
	// Painted lips that open into far too wide a smile.
	const w = 5 + grin * 9;
	const lips = [];
	for (let i = -6; i <= 6; i++) lips.push((i / 6) * w, 15 - (i / 6) ** 2 * grin * 6);
	line(g, '#d3122e', 3, lips);
	if (grin > 0.3) {
		for (let i = -5; i <= 5; i++) rect(g, '#ffffff', (i / 6) * w - 1, 14 - (i / 6) ** 2 * grin * 6, 2, 2);
		line(g, '#8f0b1e', 1, lips.map((v, i) => (i % 2 ? v + 3 : v)));
	} else oval(g, '#d3122e', 0, 15, 4, 2);
}

let face;
export function doll() {
	return play({
		w: 92,
		h: 84,
		dur: 6,
		still: 3.4,
		say: "The head of an old porcelain doll with blonde pigtails, blue eyes and red lipstick rolls in, gives you a sinister smile, and flies away.",
		draw(g, t, api) {
			const { W, H } = api;
			cover(g, api, 0.88 * Math.min(ease(span(t, 0, 0.4)), 1 - ease(span(t, 5.4, 6))));
			const k = ease(span(t, 0.2, 2));
			const up = span(t, 4.4, 5.5) ** 2;
			g.save();
			g.translate(Math.round(lerp(-W / 2 - 45, 0, k) + up * W * 0.3), Math.round(4 - up * (H + 50) + Math.sin(t * 3) * (k < 1 ? 0 : 1.5)));
			g.rotate(k < 1 ? (k - 1) * Math.PI * 4 : Math.sin(t * 1.6) * 0.08 + up * 0.6);
			// Drawn upright first, then turned: no gaps between its pixels.
			face ??= Object.assign(document.createElement('canvas'), { width: 96, height: 76 });
			const f = face.getContext('2d');
			f.setTransform(1, 0, 0, 1, 0, 0);
			f.clearRect(0, 0, 96, 76);
			f.translate(48, 38);
			head(f, t, ease(span(t, 2.4, 3.2)));
			g.imageSmoothingEnabled = false;
			g.drawImage(face, -48, -38);
			g.restore();
			for (let i = 0; i < 7; i++) api.at(0.3 + i * 0.24, () => noise({ dur: 0.05, vol: 0.3, type: 'bandpass', freq: i % 2 ? 1100 : 800, q: 5 }));
			// A music box, slightly out of tune.
			[1047, 988, 1047, 831, 784].forEach((freq, i) => api.at(2.3 + i * 0.3, () => tone({ freq: freq * (i % 2 ? 1.015 : 1), type: 'triangle', dur: 0.6, vol: 0.18 })));
			api.at(4.4, () => tone({ freq: 300, to: 1700, type: 'sine', dur: 1, vol: 0.2 }));
		},
	});
}
