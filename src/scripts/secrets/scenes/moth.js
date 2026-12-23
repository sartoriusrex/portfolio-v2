// myprecious: the Duskmoth. Two wings with spots that look like eyes unfold in
// the dark, and dust falls. It costs a life.
import { noise, tone } from '../fx.js';
import { bite, cover, ease, line, oval, play, poly, span } from './stage.js';

function wing(g, s, f) {
	const p = (...v) => v.map((n, i) => (i % 2 ? n : n * s * f));
	poly(g, '#2c1b52', p(2, -8, 22, -38, 56, -44, 62, -26, 50, -4, 26, 4, 4, 4));
	poly(g, '#45307a', p(6, -8, 24, -33, 52, -39, 56, -26, 46, -8, 24, 0));
	poly(g, '#231544', p(3, 2, 26, 6, 42, 18, 36, 38, 26, 30, 20, 42, 8, 24));
	poly(g, '#3a7f86', p(6, 6, 24, 10, 35, 20, 31, 30, 20, 28, 9, 20));
	for (const [x, y, r] of [[38, -22, 11], [22, 18, 6]]) {
		oval(g, '#e9d9a0', x * s * f, y, r * f, r);
		oval(g, '#c2498f', x * s * f, y, (r - 2) * f, r - 2);
		oval(g, '#0b0618', x * s * f, y, (r - 5) * f, r - 4);
	}
	for (const y of [-34, -26, -16]) line(g, '#8f78c9', 1, p(8, -6, 54, y));
}

export function moth(opts = {}) {
	return play({
		w: 130,
		h: 96,
		dur: 7,
		still: 3,
		say: 'The Duskmoth, a giant moth with spots like staring eyes, unfolds its wings in the dark.',
		onStill: bite,
		onEnd: opts.onEnd,
		draw(g, t, api) {
			const { W, H } = api;
			const out = 1 - ease(span(t, 6.1, 7));
			cover(g, api, ease(span(t, 0, 1)) * out, '4,2,12');
			g.globalAlpha = ease(span(t, 0.8, 1.4)) * out;
			const f = Math.max(0.06, ease(span(t, 1.2, 2.3)) * (0.86 + Math.cos(t * 3) * 0.14));
			for (const s of [-1, 1]) wing(g, s, f);
			oval(g, '#b9a5d8', 0, -10, 6, 9);
			oval(g, '#7c679f', 0, 10, 5, 17);
			for (let y = 0; y < 26; y += 5) line(g, '#4a3a6b', 1, [-4, y, 4, y]);
			oval(g, '#d9cbee', 0, -21, 5);
			for (const s of [-1, 1]) {
				line(g, '#d9cbee', 1, [s * 2, -25, s * 8, -36, s * 17, -40]);
				for (let i = 0; i < 4; i++) line(g, '#d9cbee', 1, [s * (6 + i * 3), -33 - i * 2, s * (9 + i * 3), -29 - i * 2]);
				oval(g, '#4fd6c8', s * 3, -21, 1.6);
			}
			for (let i = 0; i < 30; i++) {
				const y = ((i * 37 + t * (12 + (i % 5) * 4)) % H) - H / 2;
				oval(g, i % 3 ? '#8f78c9' : '#4fd6c8', ((i * 61) % W) - W / 2 + Math.sin(t + i) * 3, y, 0.4);
			}
			g.globalAlpha = 1;
			api.at(1.2, () => {
				tone({ freq: 52, to: 47, type: 'triangle', dur: 5, vol: 0.4 });
				for (let i = 0; i < 9; i++) noise({ at: i * 0.5, dur: 0.3, vol: 0.18, type: 'bandpass', freq: 260, q: 2 });
			});
			api.at(4.6, bite);
		},
	});
}
