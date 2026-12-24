// iwkym: Samantha, the head of an old porcelain doll: long silvery pigtails,
// runny eye shadow, small fangs. She rolls in, smiles, and flies away.
import { noise, tone } from '../fx.js';
import { cover, ease, lerp, line, oval, play, poly, rect, span } from './stage.js';

function head(g, t, grin) {
	const [HAIR, SHINE, SKIN, SHADE] = ['#bcc5d6', '#ffffff', '#fffaf5', '#e6d8d6'];
	// Pigtails: two long ringlets that swing a little, tied with pink ribbons.
	for (const s of [-1, 1])
		for (let i = 0; i < 11; i++) {
			const x = s * (27 + (i % 2) * 2) + Math.sin(t * 2.2 + i * 0.3) * i * 0.35;
			oval(g, HAIR, x, -12 + i * 5.5, Math.max(2, 6 - i * 0.38), 4);
			line(g, i % 2 ? '#8791a6' : SHINE, 1, [x - 3, -14 + i * 5.5, x + 2, -12 + i * 5.5]);
		}
	oval(g, HAIR, 0, -14, 21, 19);
	// A grown-up face: long, high cheekbones, a narrow chin.
	poly(g, SKIN, [-17, -20, 17, -20, 18, -2, 14, 10, 6, 24, -6, 24, -14, 10, -18, -2]);
	poly(g, SHADE, [-18, 1, -11, 7, -8, 18, -14, 10]);
	poly(g, SHADE, [18, 1, 11, 7, 8, 18, 14, 10]);
	// Hair parted in the middle.
	poly(g, HAIR, [0, -31, -19, -23, -19, -6, -14, -13, -3, -21]);
	poly(g, HAIR, [0, -31, 19, -23, 19, -6, 14, -13, 3, -21]);
	line(g, SHINE, 1, [-15, -20, -6, -27]);
	line(g, SHINE, 1, [15, -20, 6, -27]);
	line(g, '#8791a6', 1, [0, -32, 0, -23]);
	// Pink bows where the pigtails start.
	for (const s of [-1, 1]) {
		poly(g, '#ff6fb8', [s * 22, -17, s * 31, -25, s * 32, -12]);
		poly(g, '#ff6fb8', [s * 22, -17, s * 15, -26, s * 12, -14]);
		oval(g, '#c93a86', s * 22, -17, 2);
	}
	for (const s of [-1, 1]) {
		// Far too much eye shadow, and it ran: she has been crying a bit.
		oval(g, '#5b4a72', s * 8.5, -5, 8, 5);
		oval(g, '#3a2d4d', s * 8.5, -4, 6, 4);
		for (const [x, len] of [[5, 7], [8, 13], [11, 9]]) {
			line(g, '#5b4a72', 1, [s * x, 0, s * (x + 0.5), len * 0.6, s * x, len]);
			rect(g, '#3a2d4d', s * x, len);
		}
		// Narrow eyes, dark liner with a wing, thin arched brows.
		oval(g, '#ffffff', s * 8, -4, 5, 2.6);
		oval(g, '#2f86d8', s * 8, -4, 2.4);
		rect(g, '#06121f', s * 8 - 0.5, -5, 2, 3);
		if (Math.sin(t * 3 + (s > 0 ? 2 : 0)) > 0.93) oval(g, SHADE, s * 8, -4, 5, 2.6);
		line(g, '#1c1216', 1, [s * 3, -5, s * 6, -7, s * 11, -7, s * 15, -10]);
		line(g, '#6d7488', 1, [s * 3, -10 + grin * 2, s * 9, -14, s * 15, -12]);
	}
	line(g, SHADE, 1, [1, -4, 2, 5, -1, 6]);
	// Porcelain cracks, and a seam where the neck was.
	line(g, '#a58d84', 1, [-16, -10, -12, -6, -14, 0, -10, 5]);
	line(g, '#a58d84', 1, [-12, -6, -8, -9]);
	rect(g, '#d8c2b8', -5, 24, 11, 4);
	for (let x = -5; x < 6; x += 3) rect(g, '#6b4a3e', x, 23, 1, 6);
	// Painted lips that open into far too wide a smile, with two small fangs.
	const w = 4 + Math.round(grin * 8);
	const top = (x) => Math.round(13 - (x / w) ** 2 * grin * 6);
	for (let x = -w; x <= w; x++) {
		const open = Math.round(grin * 5 * (1 - (x / w) ** 2));
		rect(g, '#d3122e', x, top(x) - 1, 1, open + 4);
		if (open) rect(g, '#2a0410', x, top(x) + 1, 1, open);
		if (open > 1) rect(g, '#f4efe6', x, top(x) + 1);
	}
	const fx = 2 + Math.round(grin * 2);
	for (const s of [-1, 1]) {
		if (grin > 0.3) {
			rect(g, '#ffffff', s * fx - (s > 0 ? 1 : 0), top(fx) + 1, 2, 3);
			rect(g, '#ffffff', s * fx, top(fx) + 4);
		} else rect(g, '#ffffff', s * fx, top(fx), 1, 3); // over the lower lip
	}
}

let face;
export function doll() {
	return play({
		w: 150,
		h: 136,
		dur: 6,
		still: 3.4,
		say: "The head of an old porcelain doll with long silvery pigtails, pink ribbons, runny eye shadow and small fangs rolls in, gives you a sinister smile, and flies away.",
		draw(g, t, api) {
			const { W, H } = api;
			cover(g, api, 0.88 * Math.min(ease(span(t, 0, 0.4)), 1 - ease(span(t, 5.4, 6))));
			const k = ease(span(t, 0.2, 2));
			const up = span(t, 4.4, 5.5) ** 2;
			g.save();
			g.translate(Math.round(lerp(-W / 2 - 45, 0, k) + up * W * 0.3), Math.round(-8 - up * (H + 50) + Math.sin(t * 3) * (k < 1 ? 0 : 1.5)));
			g.rotate(k < 1 ? (k - 1) * Math.PI * 4 : Math.sin(t * 1.6) * 0.08 + up * 0.6);
			// Drawn upright first, then turned: no gaps between its pixels.
			face ??= Object.assign(document.createElement('canvas'), { width: 96, height: 108 });
			const f = face.getContext('2d');
			f.setTransform(1, 0, 0, 1, 0, 0);
			f.clearRect(0, 0, 96, 108);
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
