// youshallnotpass: the star-hatted wizard of the About and duel pages holds a
// stone bridge against the Furnace, a four-armed demon of rock and fire. He
// slams his staff down, and white light fills the screen.
import { noise, toast, tone } from '../fx.js';
import { cover, ease, lerp, line, oval, play, poly, rect, span } from './stage.js';

function wizard(g, t, lift) {
	const sway = Math.sin(t * 2) * 1;
	poly(g, '#0f6f78', [-9, -34, 8, -34, 15 + sway, 0, -17 + sway, 0]);
	poly(g, '#17a0a8', [-4, -34, 8, -34, 13 + sway, 0, 1, 0]);
	for (const [x, y] of [[-9, -8], [-4, -20], [6, -12], [9, -4]]) rect(g, '#f5d300', x, y, 2, 2);
	rect(g, '#f5d300', -10, -20, 20, 2);
	oval(g, '#e0a884', 1, -40, 7);
	rect(g, '#10131c', 4, -42, 2, 2);
	poly(g, '#e0a884', [7, -41, 12, -38, 7, -37]);
	poly(g, '#f4f4fa', [-5, -38, 9, -37, 7, -25, 3, -15, -2, -25]);
	// The hat: wide brim, tall and straight, with stars.
	poly(g, '#a3258f', [-9, -45, 10, -45, 3, -76, 0, -76]);
	poly(g, '#d23bbd', [1, -45, 10, -45, 3, -76]);
	rect(g, '#d23bbd', -15, -46, 31, 3);
	for (const [x, y] of [[-3, -52], [3, -58], [0, -67]]) {
		rect(g, '#fff27a', x - 1, y, 3, 1);
		rect(g, '#fff27a', x, y - 1, 1, 3);
	}
	const y = -lift * 14;
	line(g, '#17a0a8', 5, [5, -31, 13, -27 + y * 0.6, 19, -26 + y]);
	line(g, '#8a5a30', 2, [21, -56 + y, 21, y]);
	oval(g, '#e0a884', 21, -26 + y, 2);
	oval(g, '#39ff14', 21, -59 + y, 4 + Math.sin(t * 6) * 0.7);
	oval(g, '#eaffdf', 21, -59 + y, 2);
}

function furnace(g, t) {
	const [ROCK, LIGHT] = ['#2b1a38', '#46305a'];
	const hot = ['#ff3d6e', '#ff8a1f', '#ffe05a'];
	const breath = Math.sin(t * 2.4) * 1.5;
	// Two thick legs, four arms, a body like a kiln.
	for (const x of [-17, 9]) poly(g, ROCK, [x - 3, -26, x + 11, -26, x + 14, 0, x - 5, 0]);
	for (const s of [-1, 1]) {
		const a = Math.sin(t * 2 + s) * 3;
		line(g, ROCK, 9, [s * 20, -58, s * 38, -66 + a, s * 44, -84 + a]);
		line(g, LIGHT, 7, [s * 20, -44, s * 38, -36 - a, s * 34, -20 - a]);
		for (const d of [-4, 0, 4]) {
			line(g, hot[1], 2, [s * 44 + d, -86 + a, s * 45 + d * 1.6, -93 + a]);
			line(g, hot[1], 2, [s * 34 + d, -18 - a, s * 33 + d * 1.6, -11 - a]);
		}
	}
	poly(g, ROCK, [-26, -66 + breath, 26, -66 + breath, 30, -44, 20, -20, -20, -20, -30, -44]);
	poly(g, LIGHT, [-24, -64 + breath, -4, -66 + breath, -14, -46, -27, -46]);
	// The furnace door in its belly.
	oval(g, hot[0], 0, -38, 15, 12);
	oval(g, hot[1], 0, -37, 12, 9);
	oval(g, hot[2], Math.sin(t * 9) * 2, -35, 7, 5);
	for (let x = -12; x <= 12; x += 6) rect(g, '#120a18', x, -50, 2, 24);
	// A flat head, three eyes, and a crown of burning antlers.
	poly(g, ROCK, [-13, -66 + breath, 13, -66 + breath, 16, -80 + breath, 8, -87 + breath, -8, -87 + breath, -16, -80 + breath]);
	for (const x of [-9, 0, 9]) oval(g, hot[2], x, -79 + breath, 2);
	line(g, hot[1], 2, [-9, -71 + breath, -4, -69 + breath, 0, -71 + breath, 4, -69 + breath, 9, -71 + breath]);
	for (const s of [-1, 1])
		for (let i = 0; i < 9; i++) {
			const [x, y] = [s * (9 + i * 2), -87 + breath - i * 2];
			rect(g, hot[(i + Math.floor(t * 9)) % 3], x, y - 6 - Math.abs(Math.sin(t * 8 + i * 2)) * 6, 2, 12);
		}
	for (const [x, y] of [[-22, -56], [18, -58], [-14, -12], [15, -14]]) line(g, hot[0], 1, [x, y, x + 3, y + 4, x + 1, y + 8]);
}

export function bridge() {
	const SLAM = 4.2;
	const words = () => toast('You cannot pass!', 2800, '#ffffff');
	return play({
		w: 156,
		h: 124,
		dur: 7.4,
		still: 3.2,
		say: 'A wizard in a star-covered hat stands on a narrow stone bridge, before a huge four-armed demon of rock and fire. He slams his staff down: You cannot pass! White light fills the screen.',
		onStill: words,
		draw(g, t, api) {
			const { W, H } = api;
			const fade = Math.min(ease(span(t, 0, 0.6)), 1 - ease(span(t, 6.6, 7.4)));
			cover(g, api, fade, '7,4,14');
			g.globalAlpha = fade;
			const floor = 42;
			for (let i = 6; i > 0; i--) {
				g.globalAlpha = fade * 0.09;
				oval(g, '#ff5a2a', 38, 4, i * 11, i * 10);
			}
			g.globalAlpha = fade;
			for (let i = 0; i < 26; i++) rect(g, i % 2 ? '#ff8a1f' : '#ff3d6e', ((i * 53) % W) - W / 2, H / 2 - ((i * 31 + t * (14 + (i % 4) * 6)) % H), 1, 1);
			// The bridge: one arch over nothing.
			rect(g, '#5a566b', -W / 2, floor, W + 1, 5);
			rect(g, '#8a859e', -W / 2, floor, W + 1, 1);
			for (let x = -Math.ceil(W / 2); x < W / 2; x += 11) rect(g, '#3c394a', x, floor + 1, 1, 4);
			for (let x = -Math.ceil(W / 2); x < W / 2; x++) rect(g, '#3c394a', x, floor + 5, 1, 3 + (Math.abs(x) / (W / 2)) ** 3 * 34);
			g.save();
			const step = ease(span(t, 0.6, 2.6));
			g.translate(Math.round(lerp(W / 2 + 40, 38, step)), floor + (step < 1 ? Math.round(Math.abs(Math.sin(t * 6)) * -2) : 0));
			furnace(g, t);
			g.restore();
			g.save();
			g.translate(-46, floor);
			wizard(g, t, t < SLAM ? ease(span(t, 3.2, 3.8)) * (1 - span(t, SLAM - 0.12, SLAM)) : 0);
			g.restore();
			if (t > SLAM) {
				const r = span(t, SLAM, SLAM + 0.9) ** 1.5 * Math.hypot(W, H);
				g.globalAlpha = 0.4 * fade;
				oval(g, '#ffffff', -25, floor, r * 1.12 + 3);
				g.globalAlpha = fade;
				oval(g, '#ffffff', -25, floor, r);
			}
			g.globalAlpha = 1;
			for (const s of [0.8, 1.4, 2, 2.6]) api.at(s, () => tone({ freq: 62, to: 32, type: 'sine', dur: 0.35, vol: 0.6 }));
			api.at(2.8, () => {
				tone({ freq: 95, to: 45, type: 'sawtooth', dur: 1.2, vol: 0.25 });
				noise({ dur: 1.2, vol: 0.4, freq: 700, to: 200 });
			});
			api.at(SLAM, () => {
				words();
				noise({ dur: 0.4, vol: 0.7, freq: 900, to: 90 });
				[262, 392, 523, 784].forEach((freq) => tone({ freq, type: 'sine', dur: 2.2, vol: 0.12 }));
			});
		},
	});
}
