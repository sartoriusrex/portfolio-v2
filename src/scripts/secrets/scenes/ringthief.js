// The ring on the System alert desktop: it lights up, and Nub, a pale thing
// from a deep cave, crawls across the screen and reaches for it.
import { noise, toast, tone } from '../fx.js';
import { cover, ease, lerp, line, oval, play, poly, rect, shout, span } from './stage.js';

const [SKIN, SHADE, DARK] = ['#a9c4cf', '#7596a6', '#3d5a6b'];

/** Crawling to the left; (0, 0) is under its front hand. */
function nub(g, t, step, reach, [ax, ay]) {
	const s = Math.sin(step);
	line(g, SHADE, 3, [32, -12, 40 + s * 4, -19, 41 + s * 5, 0]);
	line(g, SHADE, 3, [14, -12, 10 + s * 5, -6, 8 + s * 6, 0]);
	// A round, knobbly back, and a patched sack for trousers.
	oval(g, SKIN, 25, -14, 14, 9);
	for (let i = 0; i < 5; i++) oval(g, SHADE, 15 + i * 5, -23 + Math.abs(i - 2) * 1.5, 1.5);
	poly(g, '#8a5a3a', [28, -22, 39, -16, 38, -6, 28, -6]);
	rect(g, '#c99a5a', 31, -14, 4, 4);
	line(g, SKIN, 3, [33, -9, 27 - s * 4, -5, 33 - s * 5, 0, 28 - s * 5, 0]);
	const hand = [lerp(1 - s * 6, ax, reach), lerp(-1, ay, reach)];
	line(g, SKIN, 3, [13, -13, lerp(5 - s * 3, ax * 0.4 + 3, reach), lerp(-9, ay * 0.5 - 6, reach), ...hand]);
	for (const d of [-3, -1, 1, 3]) line(g, SKIN, 1, [...hand, hand[0] - 5, hand[1] + d]);
	// Bat ears, eyes like lamps, two teeth.
	poly(g, SHADE, [12, -27, 26, -39, 18, -22]);
	poly(g, SKIN, [2, -29, 8, -45, 11, -26]);
	poly(g, '#d99aa8', [4, -30, 8, -40, 9, -27]);
	oval(g, SKIN, 6, -22, 9, 8);
	for (const x of [0, 8]) {
		oval(g, DARK, x, -24, 4);
		oval(g, '#ffd84a', x, -24, 3);
		rect(g, '#1a1408', x - 2, -25, 2, 3);
	}
	rect(g, DARK, -1, -17, 9, 1 + reach * 2);
	rect(g, '#ffffff', 0, -17, 1, 2);
	rect(g, '#ffffff', 6, -17, 1, 2);
}

/** @param {HTMLElement} ring the icon it wants */
export function ringThief(ring) {
	const box = ring.getBoundingClientRect();
	const words = () => toast('Mine! Mine! Mine!', 2600, '#ffd23a');
	const started = play({
		w: 116,
		h: 70,
		dur: 6.6,
		still: 4.7,
		say: 'The ring lights up. A pale cave creature with bat ears and huge yellow eyes crawls across the screen and reaches for it.',
		onStill: words,
		onEnd: () => ring.classList.remove('lit'),
		draw(g, t, api) {
			const { W, H } = api;
			const fade = Math.min(ease(span(t, 0, 0.4)), 1 - ease(span(t, 5.9, 6.6)));
			cover(g, api, 0.62 * fade);
			// Screen pixels to canvas pixels.
			const rx = ((box.left + box.width / 2) / innerWidth - 0.5) * W;
			const ry = ((box.top + 20) / innerHeight - 0.5) * H;
			g.globalAlpha = fade * 0.3;
			oval(g, '#ffb800', rx, ry, 10 + Math.sin(t * 4));
			g.globalAlpha = fade;
			oval(g, '#ffd23a', rx, ry, 5);
			oval(g, '#2a1a00', rx, ry, 3);
			const k = span(t, 0.5, 4);
			g.save();
			// Low enough that its ears stay on the screen.
			const y = Math.max(ry + 10, -H / 2 + 60);
			const climb = ease(span(t, 4, 4.5));
			g.translate(Math.round(lerp(W / 2 + 10, rx + 20, k)), Math.round(y));
			nub(g, t, k < 1 ? t * 9 : 0, climb * (0.88 + Math.sin(t * 13) * 0.12), [-12, ry - y]);
			g.restore();
			g.globalAlpha = 1;
			api.at(0.1, () => [1319, 1976].forEach((freq) => tone({ freq, type: 'sine', dur: 2, vol: 0.08 })));
			for (let i = 0; i < 6; i++) api.at(0.7 + i * 0.55, () => noise({ dur: 0.08, vol: 0.14, freq: 600 }));
			api.at(4.2, () => {
				words();
				shout('Mine! Mine! Mine!', { pitch: 0.4, rate: 1.4 });
			});
		},
	});
	if (started) ring.classList.add('lit');
	return started;
}
