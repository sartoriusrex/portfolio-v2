// youshallnotpass: the star-hatted wizard of the About and duel pages holds a
// stone bridge against a huge red demon with ram's horns. He slams his
// staff down, and white light fills the screen. When it fades, they are gone.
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

function demon(g, t) {
	const [RED, LIT, DEEP] = ['#c41a1a', '#ee4a2c', '#74090f'];
	const fire = ['#ff5a1c', '#ffa62e', '#ffe884'];
	const b = Math.sin(t * 2.4) * 1.5;
	const flame = (x, y, w, h) => {
		for (let i = -w; i <= w; i += 2) {
			const top = h * (1 - Math.abs(i) / (w + 2)) * (0.6 + Math.abs(Math.sin(t * 9 + i * 1.9 + x)) * 0.5);
			for (let k = 0; k < 3; k++) rect(g, fire[k], x + i, y - top * (1 - k * 0.32), 2, top * (1 - k * 0.32));
		}
	};
	// A tail with a barbed tip.
	const tail = [];
	for (let i = 0; i <= 9; i++) tail.push(12 + i * 4, -20 - i * 2.4 + Math.sin(i * 0.7 - t * 3) * i * 0.7);
	line(g, DEEP, 3, tail);
	const [tx, ty] = tail.slice(-2);
	poly(g, DEEP, [tx - 2, ty - 7, tx + 10, ty - 3, tx - 1, ty + 5]);
	// Goat legs on black hooves.
	for (const s of [-1, 1]) {
		line(g, DEEP, 11, [s * 9, -30, s * 18, -20]);
		line(g, DEEP, 7, [s * 18, -20, s * 12, -10, s * 15, -3]);
		poly(g, '#160608', [s * 15 - 6, -5, s * 15 + 6, -5, s * 15 + 8, 0, s * 15 - 8, 0]);
	}
	// A broad chest, and arms full of fire.
	poly(g, RED, [-27, -68 + b, 27, -68 + b, 18, -40, 12, -26, -12, -26, -18, -40]);
	poly(g, LIT, [-20, -65 + b, -2, -65 + b, -3, -53 + b, -15, -53 + b]);
	poly(g, LIT, [2, -65 + b, 20, -65 + b, 15, -53 + b, 3, -53 + b]);
	for (const y of [-48, -42, -36]) line(g, DEEP, 1, [-9, y, 0, y + 1, 9, y]);
	line(g, DEEP, 1, [0, -64 + b, 0, -30]);
	for (const s of [-1, 1]) {
		const a = Math.sin(t * 2 + s) * 3;
		oval(g, RED, s * 27, -65 + b, 9, 8);
		line(g, RED, 9, [s * 29, -64 + b, s * 41, -48 + a, s * 45, -66 + a]);
		line(g, LIT, 2, [s * 31, -66 + b, s * 40, -52 + a]);
		flame(s * 46, -68 + a, 7, 19);
		oval(g, DEEP, s * 45, -68 + a, 5, 4);
		for (const d of [-4, 0, 4]) line(g, '#160608', 1, [s * 45 + d, -70 + a, s * 45 + d * 1.5, -76 + a]);
	}
	// Head: heavy brow, two black eyes, fangs, a pointed beard.
	line(g, RED, 13, [0, -68 + b, 0, -74 + b]);
	oval(g, RED, 0, -82 + b, 13, 12);
	poly(g, RED, [-11, -78 + b, 11, -78 + b, 5, -66 + b, -5, -66 + b]);
	poly(g, DEEP, [-4, -68 + b, 4, -68 + b, 0, -57 + b]);
	for (const s of [-1, 1]) {
		poly(g, RED, [s * 11, -84 + b, s * 23, -88 + b, s * 12, -77 + b]);
		oval(g, '#000000', s * 5.5, -82 + b, 3.4, 3);
		line(g, DEEP, 2, [s * 1, -84 + b, s * 11, -89 + b]);
		// Ram's horns: out, back and around.
		const horn = [];
		for (let i = 0; i <= 12; i++) {
			const q = i / 12;
			const w = -1.9 + q * 4.3;
			horn.push(s * (17 + Math.cos(w) * (13 - q * 6)), -92 + b + Math.sin(w) * (11 - q * 5));
		}
		for (let i = 0; i < 12; i++) line(g, i % 3 ? '#e6d3a8' : '#a88f5e', Math.max(2, 7 - i * 0.45), horn.slice(i * 2, i * 2 + 4));
	}
	oval(g, '#2a0205', 0, -72 + b, 6, 3);
	for (const x of [-5, 4]) rect(g, '#ffffff', x, -75 + b, 2, 4);
	for (const x of [-2, 1]) rect(g, '#ffffff', x, -71 + b, 1, 2);
}

export function bridge() {
	const SLAM = 4.2;
	const words = () => toast('You cannot pass!', 2800, '#ffffff');
	return play({
		w: 156,
		h: 132,
		dur: 6.8,
		still: 3.2,
		say: 'A wizard in a star-covered hat stands on a narrow stone bridge, before a huge red demon with horns. He slams his staff down: You cannot pass! White light fills the screen.',
		onStill: words,
		draw(g, t, api) {
			const { W, H } = api;
			// All white: from here on there is only the light, and it fades.
			if (t > SLAM + 0.9) return cover(g, api, 1 - ease(span(t, SLAM + 1.3, 6.8)), '255,255,255');
			const fade = ease(span(t, 0, 0.6));
			cover(g, api, fade, '7,4,14');
			g.globalAlpha = fade;
			const floor = 48;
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
			demon(g, t);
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
