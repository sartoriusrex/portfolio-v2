// ring.exe on the System alert desktop: it lights up, and a magpie in a scarf
// hops across the screen and pecks at it.
import { noise, toast, tone } from '../fx.js';
import { cover, ease, lerp, line, oval, play, poly, rect, span } from './stage.js';

function bird(g, t, peck) {
	line(g, '#e08a2a', 2, [12, -8, 11, 0, 7, 0]);
	line(g, '#e08a2a', 2, [18, -8, 18, 0, 14, 0]);
	poly(g, '#1d4f7a', [24, -18, 50, -30, 52, -25, 26, -10]);
	oval(g, '#14161f', 16, -16, 12, 9);
	oval(g, '#f4f4f0', 12, -12, 8, 5);
	poly(g, '#2a6fa3', [12, -20, 30, -19, 24, -11, 14, -13]);
	const [x, y] = [lerp(5, -3, peck), lerp(-29, -20, peck)];
	line(g, '#14161f', 7, [10, -20, x, y]);
	rect(g, '#e23b5a', 3, -24, 10, 4);
	rect(g, '#e23b5a', 11, -23 + Math.sin(t * 9), 9, 3);
	oval(g, '#14161f', x, y, 6);
	poly(g, '#5a5f6b', [x - 4, y - 2, x - 14, y + 1, x - 4, y + 3]);
	oval(g, '#ffffff', x - 2, y - 2, 1.5);
	rect(g, '#000000', x - 3, y - 2, 1, 1);
}

/** @param {HTMLElement} ring the icon it wants */
export function magpie(ring) {
	const box = ring.getBoundingClientRect();
	const words = () => toast('Ooh, shiny!', 2600, '#ffd23a');
	const started = play({
		w: 100,
		h: 60,
		dur: 6.4,
		still: 4.6,
		say: 'The ring lights up. A magpie in a red scarf hops across the screen and pecks at it.',
		onStill: words,
		onEnd: () => ring.classList.remove('lit'),
		draw(g, t, api) {
			const { W, H } = api;
			const fade = Math.min(ease(span(t, 0, 0.4)), 1 - ease(span(t, 5.7, 6.4)));
			cover(g, api, 0.6 * fade);
			const rx = ((box.left + box.width / 2) / innerWidth - 0.5) * W;
			const ry = ((box.top + 20) / innerHeight - 0.5) * H;
			g.globalAlpha = fade * 0.3;
			oval(g, '#ffb800', rx, ry, 13 + Math.sin(t * 4));
			g.globalAlpha = fade;
			oval(g, '#ffd23a', rx, ry, 7);
			oval(g, '#2a1a00', rx, ry, 4);
			const k = span(t, 0.5, 4);
			g.save();
			g.translate(Math.round(lerp(W / 2 + 10, rx + 24, k)), Math.round(ry + 18 - (k < 1 ? Math.abs(Math.sin(t * 8)) * 7 : 0)));
			bird(g, t, t > 4.1 ? Math.abs(Math.sin((t - 4.1) * 7)) : 0);
			g.restore();
			g.globalAlpha = 1;
			api.at(0.1, () => [1319, 1976].forEach((freq) => tone({ freq, type: 'sine', dur: 2, vol: 0.08 })));
			for (let i = 0; i < 6; i++) api.at(0.8 + i * 0.5, () => noise({ dur: 0.05, vol: 0.12, freq: 900 }));
			api.at(4.2, () => {
				words();
				for (let i = 0; i < 6; i++) noise({ at: i * 0.07, dur: 0.05, vol: 0.4, type: 'bandpass', freq: 2100, q: 5 });
			});
		},
	});
	if (started) ring.classList.add('lit');
	return started;
}
