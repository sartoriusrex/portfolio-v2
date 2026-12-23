// iwkym: Miss Clatter, a cracked wind-up porcelain head. She rolls in, her key
// turns, her jaw drops open, and off she flies.
import { noise, tone } from '../fx.js';
import { cover, ease, lerp, line, oval, play, poly, rect, span } from './stage.js';

function head(g, t, open) {
	// The brass key on top.
	const k = Math.cos(t * 5) * 8;
	rect(g, '#a8772a', -1, -41, 3, 10);
	oval(g, '#e0ac48', -k, -44, Math.abs(k) * 0.6 + 1, 4);
	oval(g, '#e0ac48', k, -44, Math.abs(k) * 0.6 + 1, 4);
	// Teal hair in one tall roll, then the face.
	oval(g, '#0f6d70', 0, -21, 27, 14);
	oval(g, '#17979a', -3, -25, 20, 8);
	oval(g, '#e9eef2', 0, 0, 25, 27);
	oval(g, '#0f6d70', -17, -17, 10, 6);
	oval(g, '#0f6d70', 17, -17, 10, 6);
	// Cracks.
	line(g, '#7b8794', 1, [12, -14, 8, -6, 14, -1, 10, 8, 17, 13]);
	line(g, '#7b8794', 1, [14, -1, 21, 2]);
	// One eye is a purple button, the other an empty clock face.
	oval(g, '#6b2fa0', -10, -3, 6);
	oval(g, '#9a5fd0', -10, -3, 4);
	for (const [x, y] of [[-12, -5], [-9, -5], [-12, -2], [-9, -2]]) rect(g, '#1c0b2c', x, y, 2, 2);
	oval(g, '#2a2f38', 10, -3, 7);
	oval(g, '#fdf6d8', 10, -3, 5);
	line(g, '#2a2f38', 1, [10, -3, 10 + Math.sin(t * 6) * 4, -3 - Math.cos(t * 6) * 4]);
	line(g, '#2a2f38', 1, [10, -3, 10 + Math.sin(t) * 3, -3 - Math.cos(t) * 3]);
	// The hinged jaw.
	const d = open * 9;
	rect(g, '#20131a', -9, 12, 19, 3 + d);
	poly(g, '#d5dde4', [-10, 14 + d, 11, 14 + d, 8, 24 + d, -7, 24 + d]);
	for (let x = -8; x < 9; x += 4) {
		rect(g, '#c9a24a', x, 12, 3, 2);
		if (d > 2) rect(g, '#c9a24a', x, 12 + d, 3, 2);
	}
}

export function clatter() {
	return play({
		w: 90,
		h: 104,
		dur: 6,
		still: 3.2,
		say: 'Miss Clatter, a cracked porcelain wind-up head, rolls in, drops her jaw at you, and flies away.',
		draw(g, t, api) {
			const { W, H } = api;
			cover(g, api, 0.86 * Math.min(ease(span(t, 0, 0.4)), 1 - ease(span(t, 5.4, 6))));
			const k = ease(span(t, 0.2, 2));
			const up = span(t, 4.5, 5.6) ** 2;
			g.save();
			g.translate(Math.round(lerp(-W / 2 - 50, 0, k)), Math.round(12 - up * (H + 60)));
			g.rotate(k < 1 ? (k - 1) * Math.PI * 4 : Math.sin(t * 34) * (t > 4 ? 0.07 : 0));
			head(g, t, ease(span(t, 2.5, 3)) * (t < 4 ? 1 : Math.abs(Math.sin(t * 18))));
			g.restore();
			for (let i = 0; i < 8; i++) api.at(0.3 + i * 0.2, () => noise({ dur: 0.04, vol: 0.3, type: 'bandpass', freq: i % 2 ? 1500 : 1000, q: 6 }));
			[784, 740, 622, 440].forEach((freq, i) => api.at(2.45 + i * 0.32, () => tone({ freq, type: 'triangle', dur: 0.5, vol: 0.2 })));
			api.at(4.5, () => tone({ freq: 220, to: 1300, type: 'sawtooth', dur: 0.9, vol: 0.12 }));
		},
	});
}
