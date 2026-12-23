// wedontneedroads: the Chrono-Pickle, a green three-wheeled bubble car with an
// alarm clock on its roof. At 123 mph it pops out of time and leaves clocks.
import { noise, tone } from '../fx.js';
import { cover, ease, lerp, letters, line, oval, play, poly, rect, span } from './stage.js';

function car(g, t, speed) {
	const spin = t * (2 + speed * 24);
	poly(g, '#2f7d32', [-38, -8, -34, -22, -18, -30, 14, -30, 32, -20, 38, -8, 34, -3, -34, -3]);
	poly(g, '#56b04a', [-33, -20, -18, -28, 13, -28, 28, -20]);
	for (const [x, y] of [[-28, -13], [-15, -9], [-2, -14], [11, -8], [24, -13]]) oval(g, '#8bd66e', x, y, 1.5);
	oval(g, '#bfeef5', 3, -31, 15, 9);
	oval(g, '#e9fcff', -1, -34, 6, 3);
	rect(g, '#2f7d32', -14, -29, 35, 3);
	oval(g, '#ffe28a', 35, -13, 3);
	// The alarm clock.
	oval(g, '#d9482b', -20, -39, 8);
	oval(g, '#fff8e0', -20, -39, 6);
	oval(g, '#e0ac48', -25, -48, 3, 2);
	oval(g, '#e0ac48', -15, -48, 3, 2);
	line(g, '#222222', 1, [-20, -39, -20 + Math.sin(spin) * 5, -39 - Math.cos(spin) * 5]);
	// Two wheels at the back, one in front.
	for (const [x, r] of [[-24, 9], [-8, 9], [26, 7]]) {
		oval(g, '#18181c', x, -r + 3, r);
		oval(g, '#e07a2f', x, -r + 3, r - 4);
		line(g, '#18181c', 1, [x - Math.cos(spin) * 4, -r + 3 - Math.sin(spin) * 4, x + Math.cos(spin) * 4, -r + 3 + Math.sin(spin) * 4]);
	}
}

export function pickle() {
	const [GO, POP] = [2.4, 5.2];
	return play({
		w: 124,
		h: 104,
		dur: 8,
		still: 4.6,
		say: 'The Chrono-Pickle, a green bubble car with an alarm clock on its roof, speeds up to 123 miles per hour and pops out of time. A trail of little clocks stays behind.',
		draw(g, t, api) {
			const { W } = api;
			const fade = Math.min(ease(span(t, 0, 0.5)), 1 - ease(span(t, 7.3, 8)));
			cover(g, api, 0.88 * fade, '8,4,24');
			g.globalAlpha = fade;
			const speed = span(t, GO, POP) ** 1.5;
			// No road: it drives on a dotted line in mid-air.
			for (let i = -20; i < 20; i++) rect(g, '#7a5cff', i * 12 - ((t * (10 + speed * 240)) % 12), 33, 6, 1);
			if (t < POP) {
				g.save();
				g.translate(Math.round(lerp(-W / 2 - 45, 0, ease(span(t, 0.3, 2))) + Math.sin(t * 50) * speed * 1.5), Math.round(30 + Math.sin(t * 6) * 1.5));
				car(g, t, speed);
				g.restore();
				const text = `${Math.round(speed * 123)} MPH`;
				letters(g, '#ff8ad8', text, -text.length * 6, -44, 2);
			} else {
				const k = span(t, POP, POP + 0.5);
				if (k < 1) {
					g.globalAlpha = fade * (1 - k);
					oval(g, '#d8ccff', 0, 10, 12 + k * 60, 10 + k * 40);
					g.globalAlpha = fade;
				}
				for (let i = 0; i < 9; i++) {
					const y = 22 - Math.abs(Math.sin(t * 4 + i)) * 12;
					const x = -W * 0.42 + (i * W * 0.84) / 8;
					oval(g, i % 2 ? '#d9482b' : '#2f7d32', x, y, 6);
					oval(g, '#fff8e0', x, y, 4);
					line(g, '#222222', 1, [x, y, x + Math.sin(-t * 5 - i) * 3, y - Math.cos(-t * 5 - i) * 3]);
				}
			}
			g.globalAlpha = 1;
			api.at(0.3, () => tone({ freq: 70, to: 95, type: 'square', dur: 1.8, vol: 0.1 }));
			api.at(GO, () => tone({ freq: 90, to: 720, type: 'sawtooth', dur: POP - GO, vol: 0.14 }));
			api.at(POP, () => {
				tone({ freq: 1600, to: 120, type: 'sine', dur: 0.35, vol: 0.4 });
				noise({ dur: 0.3, vol: 0.4, freq: 2400, to: 300 });
			});
			for (let i = 0; i < 6; i++) api.at(5.8 + i * 0.25, () => tone({ freq: i % 2 ? 1500 : 1900, type: 'square', dur: 0.03, vol: 0.08 }));
		},
	});
}
