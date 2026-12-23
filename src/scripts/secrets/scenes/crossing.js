// youshallnotpass: Doris, school crossing guard, against a mountain of a storm
// beast. She holds up her sign. It waits, like everybody else.
import { noise, toast, tone } from '../fx.js';
import { cover, ease, letters, line, oval, play, poly, rect, span } from './stage.js';

function doris(g, up) {
	rect(g, '#27324a', -6, -10, 4, 10);
	rect(g, '#27324a', 2, -10, 4, 10);
	rect(g, '#111111', -7, -2, 6, 3);
	rect(g, '#111111', 2, -2, 6, 3);
	poly(g, '#d8f02a', [-8, -32, 8, -32, 11, -9, -11, -9]);
	rect(g, '#f4f4f4', -10, -18, 20, 2);
	rect(g, '#f4f4f4', -9, -25, 18, 2);
	oval(g, '#8a5a3c', 0, -39, 6);
	oval(g, '#c9c9d2', -3, -43, 7, 4);
	rect(g, '#1f3f8f', -7, -48, 14, 4);
	rect(g, '#1f3f8f', 3, -45, 7, 2);
	rect(g, '#111111', 3, -40, 2, 2);
	line(g, '#d8f02a', 4, [-7, -29, -13, -21, -8, -16]);
	const y = -30 - up * 18;
	line(g, '#d8f02a', 4, [7, -29, 15, y + 6]);
	line(g, '#d9d9d9', 2, [16, y + 12, 16, y - 12]);
	poly(g, '#c81e2b', [10, y - 34, 22, y - 34, 31, y - 26, 31, y - 15, 22, y - 8, 10, y - 8, 1, y - 15, 1, y - 26]);
	letters(g, '#ffffff', 'STOP', 5, y - 24);
}

function beast(g, t, halt) {
	const s = Math.sin(t * 7) * (1 - halt) * 5;
	for (const x of [-26, -8, 12, 30]) rect(g, '#37304f', x, -16 + (x % 4 ? s : -s) * 0.4, 11, 18);
	// A cloud with legs, mossy horns and three small eyes.
	for (const [x, y, r] of [[-22, -32, 20], [0, -46, 26], [24, -34, 21], [8, -26, 24], [-10, -24, 20]]) oval(g, '#4b4370', x, y + Math.sin(t * 3 + x) * 1.5, r, r * 0.85);
	for (const [x, y, r] of [[-20, -40, 11], [2, -58, 13], [25, -43, 10]]) oval(g, '#6c629b', x, y + Math.sin(t * 3 + x) * 1.5, r, r * 0.6);
	line(g, '#5f8f4a', 4, [-22, -54, -34, -66, -30, -76]);
	line(g, '#5f8f4a', 4, [10, -68, 16, -82, 28, -84]);
	for (const x of [-30, -20, -10]) {
		oval(g, '#e8fbff', x, -38, 4);
		rect(g, '#15122a', x - 2 + halt, -39 + halt * 2, 3, 3);
	}
	if (halt > 0.5) oval(g, '#15122a', -20, -25, 3, 2);
	else {
		oval(g, '#15122a', -20, -24, 12, 6);
		for (let x = -30; x < -9; x += 5) rect(g, '#e8fbff', x, -29, 3, 3);
	}
}

export function crossing() {
	const HALT = 3.4;
	const words = () => toast('Not on my shift!', 2800, '#d8f02a');
	return play({
		w: 140,
		h: 100,
		dur: 7.5,
		still: 4.2,
		say: 'A storm beast as big as a house charges at Doris, the crossing guard. She holds up her stop sign. The beast stops and waits.',
		onStill: words,
		draw(g, t, api) {
			const { W } = api;
			const fade = Math.min(ease(span(t, 0, 0.5)), 1 - ease(span(t, 6.8, 7.5)));
			cover(g, api, 0.93 * fade, '10,12,30');
			g.globalAlpha = fade;
			rect(g, '#2b2d38', -W / 2, 40, W + 1, 22);
			for (let x = -44; x < 30; x += 14) rect(g, '#e6e6e6', x, 43, 8, 14);
			const halt = ease(span(t, HALT, HALT + 0.4));
			g.save();
			g.translate(Math.round(34 + (1 - ease(span(t, 0.4, HALT + 0.3))) * (W / 2 + 50)), 42);
			beast(g, t, halt);
			g.restore();
			g.save();
			g.translate(-42, 46);
			doris(g, ease(span(t, HALT - 0.4, HALT)));
			g.restore();
			g.globalAlpha = 1;
			for (let i = 0; i < 6; i++) api.at(0.7 + i * 0.42, () => tone({ freq: 72, to: 38, type: 'sine', dur: 0.25, vol: 0.5 }));
			api.at(HALT, () => {
				words();
				for (const at of [0, 0.3]) tone({ freq: 2350, to: 2250, type: 'square', at, dur: 0.22, vol: 0.12 });
			});
			api.at(4.6, () => noise({ dur: 1, vol: 0.2, type: 'bandpass', freq: 300, to: 120, q: 3 }));
		},
	});
}
