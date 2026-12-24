// ichooseyou: one of six pocket-sized creatures (our own, in pixel art) fades in
// and makes its noise. The ones not met yet come first. After all six, the next
// one is the seventh: it floats, says nothing, and gives 15 minutes of
// invulnerability (src/lib/shield.js). Then the collection starts over.
// Remembered in localStorage "secrets.creatures" (a list of ids).

import { startShield } from '../../../lib/shield.js';
import { noise, toast, tone } from '../fx.js';
import { cover, ease, line, oval, play, poly, rect, shout, span } from './stage.js';

const KEY = 'secrets.creatures';

const snore = () => {
	noise({ dur: 1.1, vol: 0.4, type: 'bandpass', freq: 130, to: 300, q: 5 });
	noise({ at: 1.25, dur: 0.9, vol: 0.14, type: 'bandpass', freq: 900, to: 450, q: 3 });
};
const roar = () => {
	tone({ freq: 120, to: 48, type: 'sawtooth', dur: 1.9, vol: 0.35 });
	tone({ freq: 83, to: 39, type: 'square', dur: 1.9, vol: 0.2 });
	noise({ dur: 1.9, vol: 0.6, freq: 1100, to: 260, q: 3 });
};
const thunder = () => {
	noise({ dur: 0.18, vol: 0.6, type: 'highpass', freq: 1600 });
	noise({ at: 0.12, dur: 2.2, vol: 0.7, freq: 420, to: 60 });
};
const bubbles = () => {
	for (let i = 0; i < 7; i++) {
		const freq = 380 + Math.random() * 500;
		tone({ freq, to: freq * 2.1, type: 'sine', at: i * 0.13 + Math.random() * 0.06, dur: 0.07, vol: 0.2 });
	}
};
const zap = () => {
	for (let i = 0; i < 4; i++) noise({ at: i * 0.07, dur: 0.04, vol: 0.3, type: 'highpass', freq: 3000 });
	shout('Zippa! Zippa!', { pitch: 2, rate: 1.4 });
};

// Each draws around (0, 0), feet at about y = 36.
const CREATURES = [
	{
		id: 'dumpling',
		say: 'Dumpling, an enormous panda in a striped nightcap, snores.',
		glow: '#5d7fa8',
		sounds: [[0.6, snore], [3, snore]],
		draw(g, t) {
			const [FUR, SHADE, INK] = ['#f4eee0', '#d3c8b2', '#2b2333'];
			const b = Math.sin(t * 2.6) * 2;
			for (const s of [-1, 1]) oval(g, INK, s * 21, -29 - b * 0.4, 7);
			oval(g, SHADE, 0, 13, 35 + b * 0.5, 24 + b);
			oval(g, FUR, 0, 11, 33 + b * 0.5, 22 + b);
			for (const s of [-1, 1]) {
				line(g, INK, 11, [s * 27, 0, s * 25, 13 - b * 0.4, s * 12, 17 - b]);
				oval(g, INK, s * 24, 32, 12, 7);
				oval(g, '#c98a94', s * 25, 32, 5, 4);
				for (const d of [-5, 0, 5]) oval(g, '#c98a94', s * 25 + d, 27, 1.5);
			}
			oval(g, FUR, 0, -15 - b * 0.4, 25, 18);
			const y = -16 - b * 0.4;
			for (const s of [-1, 1]) {
				oval(g, INK, s * 11, y, 7, 6);
				line(g, FUR, 1, [s * 11 - 4, y, s * 11, y + 2, s * 11 + 4, y]);
			}
			oval(g, INK, 0, y + 7, 3, 2);
			oval(g, '#7a2f3f', 0, y + 13, 3 + b * 0.8, 2 + Math.max(0, b));
			// The nightcap, its tip blown up and down by the snoring.
			const tip = -30 + b * 3;
			poly(g, '#3f74c9', [-17, -29 - b * 0.4, 17, -29 - b * 0.4, 34, tip - 8, 12, -48]);
			poly(g, '#f2d36b', [-3, -37, 18, -40, 25, -38, 4, -45]);
			rect(g, '#f2d36b', -18, -31 - b * 0.4, 37, 4);
			oval(g, '#f4eee0', 36, tip - 5, 4);
			for (let i = 0; i < 3; i++) {
				const k = (t * 0.35 + i / 3) % 1;
				const [x, zy, z] = [-24 - k * 18 + Math.sin(k * 8) * 2, -26 - k * 26, 3 + k * 4];
				line(g, '#cfe4ff', 1, [x, zy, x + z, zy, x, zy + z, x + z, zy + z]);
			}
		},
	},
	{
		id: 'kilnwing',
		say: 'Kilnwing, a stout teal dragon with fan-shaped ears, breathes fire.',
		glow: '#b5502a',
		sounds: [[0.9, roar], [3.4, roar]],
		draw(g, t) {
			const [SKIN, DARK, BELLY, FIN] = ['#1f9a94', '#126068', '#f1dca6', '#f0708a'];
			const hot = (t > 0.9 && t < 2.8) || (t > 3.4 && t < 5.2);
			const flap = Math.sin(t * 6) * 9;
			g.translate(-7, 0);
			// Tail with a bell-shaped tip, wing, legs, body.
			line(g, SKIN, 7, [-16, 26, -30, 30, -41, 22, -43, 10 + Math.sin(t * 3) * 3]);
			poly(g, FIN, [-43, 12 + Math.sin(t * 3) * 3, -51, -2, -43, 2, -36, -3]);
			poly(g, DARK, [-8, 0, -30, -28 - flap, -46, -22 - flap, -38, -10 - flap * 0.6, -44, -2 - flap * 0.4, -28, 2, -26, 12, -8, 14]);
			line(g, SKIN, 2, [-8, 0, -30, -28 - flap, -46, -22 - flap]);
			for (const x of [-14, 6]) {
				oval(g, DARK, x, 28, 9, 8);
				for (const d of [-5, 0, 5]) rect(g, BELLY, x + d, 34, 3, 2);
			}
			oval(g, SKIN, -3, 14, 20, 20);
			oval(g, BELLY, 3, 16, 12, 16);
			for (let y = 6; y < 30; y += 5) rect(g, '#cfae6a', -6, y, 18, 1);
			line(g, SKIN, 11, [2, 0, 6, -16]);
			line(g, DARK, 4, [12, 8, 22, 12, 25, 6]);
			// Head and jaw.
			for (const s of [0, 1]) poly(g, s ? FIN : DARK, [2 - s, -24, -14 - s * 2, -38 + s * 2, -17, -26, -12, -17]);
			oval(g, SKIN, 8, -22, 12, 10);
			poly(g, SKIN, [12, -29, 29, -25, 29, -19, 12, -17]);
			const jaw = hot ? 7 : 1;
			poly(g, DARK, [10, -16, 27, -17 + jaw, 24, -13 + jaw, 9, -10]);
			oval(g, '#ffffff', 11, -26, 3);
			rect(g, '#1a1020', 12, -27, 2, 3);
			rect(g, DARK, 27, -24, 1, 1);
			for (const x of [18, 22, 26]) rect(g, '#ffffff', x, -18, 1, 2);
			if (hot)
				for (let i = 0; i < 46; i++) {
					const k = (i / 46 + t * 1.7) % 1;
					const c = k < 0.3 ? '#fff6c0' : k < 0.6 ? '#ffc22e' : k < 0.85 ? '#ff7a1c' : '#c22e1a';
					oval(g, c, 30 + k * 30, -15 + Math.sin(i * 7.3 + t * 9) * (2 + k * 12), 1.5 + k * 3.5);
				}
			else if (Math.sin(t * 5) > 0) oval(g, '#8a8f98', 32, -27, 1.5);
		},
	},
	{
		id: 'voltling',
		say: 'Voltling, a blue long-legged mouse with copper coils for a tail, jumps up and down and sparks.',
		glow: '#3f8fd0',
		sounds: [[0.7, zap], [3.2, zap]],
		draw(g, t) {
			const [FUR, SHADE, TUMMY, COPPER] = ['#4a86d8', '#2b5ba6', '#eaf4ff', '#e08a3c'];
			const up = Math.abs(Math.sin(t * 5)) * 18;
			g.globalAlpha *= 0.4;
			oval(g, '#000000', 0, 37, 18 - up * 0.4, 2);
			g.globalAlpha /= 0.4;
			g.translate(0, -Math.round(up));
			const squash = up < 3 ? 2 : 0;
			// Coil tail with a plug on its end.
			for (let i = 0; i < 6; i++) oval(g, i % 2 ? '#8a4a1a' : COPPER, -19 - i * 4, 22 - i * 5, 4, 3);
			rect(g, '#e8edf4', -46, -12, 8, 7);
			for (const y of [-15, -8]) rect(g, '#c9b04a', -44 + (y + 15) * 0.5, -16, 1, 4);
			// Long hopping legs.
			for (const s of [-1, 1]) line(g, SHADE, 4, [s * 8, 20, s * 14, 26 - squash, s * 8, 32, s * 15, 35]);
			oval(g, FUR, 0, 14 + squash, 15, 14);
			oval(g, TUMMY, 0, 17 + squash, 10, 10);
			for (const s of [-1, 1]) {
				line(g, SHADE, 3, [s * 11, 9, s * 17, 3 - up * 0.3]);
				oval(g, SHADE, s * 17, -31, 11);
				oval(g, '#f2b3c4', s * 17, -31, 7);
			}
			oval(g, FUR, 0, -12, 18, 15);
			poly(g, TUMMY, [-8, -6, 8, -6, 4, 2, -4, 2]);
			for (const s of [-1, 1]) {
				oval(g, '#10162a', s * 8, -13, 3.4, 4);
				rect(g, '#ffffff', s * 8 - 1, -16, 2, 2);
				for (const d of [-1, 2]) line(g, '#bcd6f5', 1, [s * 6, -4 + d, s * 20, -7 + d * 2]);
			}
			oval(g, '#f2708a', 0, -6, 2, 1);
			rect(g, '#10162a', -2, -2, 5, up > 8 ? 3 : 1);
			// A spark between the ears.
			if (Math.floor(t * 6) % 2) {
				const p = [-12, -38];
				for (let i = 1; i < 6; i++) p.push(-12 + i * 4.8, -38 + (i % 2 ? -5 : 4) * (i < 5 ? 1 : 0));
				line(g, '#fff9a8', 1, p);
			}
		},
	},
	{
		id: 'candlewick',
		say: 'Candlewick, a ghost of white smoke with a lit candle on its head, floats closer. Boo!',
		glow: '#4fb8a8',
		sounds: [[1.6, () => shout('Boo!', { pitch: 0.3, rate: 0.7 })], [1.7, () => tone({ freq: 520, to: 180, type: 'sine', dur: 0.9, vol: 0.12 })]],
		draw(g, t) {
			const near = ease(span(t, 0.6, 1.7));
			g.translate(Math.round(Math.sin(t * 1.3) * 8), Math.round(6 + Math.sin(t * 2.1) * 3));
			const boo = t > 1.6 && t < 3 ? 1 : 0;
			const W = 17 + near * 7;
			// Smoke: rows that sway more the lower they are.
			for (let y = -28; y < 36; y++) {
				const k = (y + 28) / 64;
				const w = y < -10 ? W * Math.sqrt(Math.max(0, 1 - ((y + 10) / 19) ** 2)) : W * (1 - Math.max(0, k - 0.5) * 1.5);
				const sway = Math.sin(y * 0.16 - t * 4) * k * 8;
				rect(g, k > 0.75 && y % 3 === 0 ? '#6fd0c2' : '#dff8f2', sway - w, y, w * 2, 1);
				rect(g, '#a9e4da', sway + w * 0.6, y, w * 0.4, 1);
			}
			for (const s of [-1, 1]) line(g, '#dff8f2', 5, [s * W * 0.8, 0, s * (W + 9), -6 - boo * 13, s * (W + 13), 2 - boo * 24]);
			for (const s of [-1, 1]) {
				oval(g, '#17343a', s * 8, -13, 4, 5 + boo * 2);
				oval(g, '#ffcf5a', s * 8, -12, 1.6);
			}
			oval(g, '#17343a', 0, 0 + boo * 2, 3 + boo * 4, 2 + boo * 6);
			// The candle.
			rect(g, '#f2e2b8', -4, -41, 8, 13);
			rect(g, '#d6bf86', 2, -41, 2, 13);
			const f = Math.sin(t * 17) * 1.5;
			oval(g, '#ff9a2e', f * 0.4, -47, 3, 5 + f * 0.5);
			oval(g, '#fff3b0', f * 0.4, -46, 1.5, 3);
		},
	},
	{
		id: 'mossel',
		say: 'Mossel, a small round armadillo with a flowerpot on its back, takes tiny steps.',
		glow: '#4f9a4a',
		sounds: [[0.5, bubbles], [1.8, bubbles], [3.1, bubbles], [4.4, bubbles]],
		draw(g, t) {
			g.translate(Math.round(-16 + t * 5), 0);
			const step = Math.floor(t * 6) % 2;
			for (const [i, x] of [-17, -7, 7, 17].entries()) rect(g, '#7a5a34', x - 3, 27 - ((i + step) % 2) * 2, 7, 9);
			line(g, '#a87c48', 3, [-24, 22, -34, 27, -38, 24]);
			// The banded shell.
			oval(g, '#c99a5c', 0, 17, 26, 14);
			for (let x = -20; x <= 14; x += 7) line(g, '#8f6a3a', 1, [x, 6 + Math.abs(x) * 0.25, x - 2, 27]);
			oval(g, '#e9cfa0', 29, 17, 11, 9);
			poly(g, '#e9cfa0', [34, 13, 46, 19, 45, 23, 32, 25]);
			for (const s of [0, 6]) poly(g, '#c99a5c', [22 + s, 11, 23 + s, 1, 28 + s, 10]);
			oval(g, '#221a12', 33, 15, 2);
			rect(g, '#ffffff', 33, 14);
			rect(g, '#221a12', 45, 19, 2, 2);
			line(g, '#8a5a3a', 1, [36, 22, 40, 23, 43, 22]);
			// The pot, and a tulip that nods.
			const n = Math.sin(t * 6) * 2;
			poly(g, '#c4552f', [-14, -10, 10, -10, 7, 6, -11, 6]);
			rect(g, '#e07a4a', -16, -13, 28, 4);
			line(g, '#3f9a45', 2, [-2, -13, -2 + n * 0.5, -26, -2 + n, -34]);
			poly(g, '#57bd5a', [-3, -14, -17, -27, -13, -14]);
			poly(g, '#57bd5a', [-1, -14, 13, -25, 10, -14]);
			poly(g, '#e85f9c', [-10 + n, -48, -5 + n, -42, -2 + n, -49, 1 + n, -42, 6 + n, -48, 5 + n, -35, -2 + n, -31, -9 + n, -35]);
			for (let i = 0; i < 5; i++) {
				const k = (t * 0.5 + i / 5) % 1;
				line(g, '#bfeaff', 1, [48 + Math.sin(i * 5 + t) * 4, 14 - k * 40, 49 + Math.sin(i * 5 + t) * 4, 13 - k * 40]);
			}
		},
	},
	{
		id: 'squallow',
		say: 'Squallow, a storm-gray crane with lightning along its wings, beats them. Thunder.',
		glow: '#6a6fb8',
		sounds: [[0.8, thunder], [3.3, thunder]],
		draw(g, t) {
			const [GRAY, DARK, BOLT] = ['#76809c', '#454d68', '#f6f0a0'];
			const f = Math.sin(t * 8);
			const strike = [0.8, 3.3].some((s) => t > s && t < s + 0.35);
			g.translate(0, Math.round(-4 - f * 3));
			// Cloud puffs under it.
			for (let i = -2; i <= 2; i++) oval(g, '#353a50', i * 15, 34 + (i % 2) * 2 + f * 3, 11, 5);
			for (const s of [-1, 1]) {
				const [ex, ey] = [s * 50, -16 - f * 20];
				poly(g, DARK, [s * 5, -4, s * 26, -14 - f * 13, ex, ey, s * 45, ey + 13, s * 36, 4 - f * 8, s * 24, 11 - f * 3, s * 6, 14]);
				poly(g, GRAY, [s * 5, -4, s * 26, -14 - f * 13, ex, ey, s * 34, -2 - f * 9, s * 7, 7]);
				line(g, BOLT, 1, [s * 9, 1, s * 18, -7 - f * 5, s * 21, -1 - f * 7, s * 32, -11 - f * 13, s * 35, -5 - f * 13, ex, ey]);
			}
			for (const s of [-1, 1]) line(g, '#c98a3a', 1, [s * 3, 16, s * 4, 27, s * 8, 29]);
			oval(g, GRAY, 0, 6, 8, 13);
			oval(g, '#dfe4f0', 0, 9, 5, 9);
			poly(g, DARK, [-4, 16, 4, 16, 8, 27, 0, 22, -8, 27]);
			line(g, GRAY, 4, [0, -4, 4, -14, -1, -22, 2, -30]);
			oval(g, '#dfe4f0', 2, -32, 5, 4);
			poly(g, '#e0a03a', [6, -34, 20, -30, 6, -30]);
			rect(g, '#1a1428', 4, -34, 2, 2);
			line(g, BOLT, 1, [-1, -35, -9, -39, -7, -42, -15, -46]);
			if (strike) for (const s of [-1, 1]) line(g, '#ffffff', 2, [s * 30, 16, s * 24, 22, s * 33, 24, s * 25, 38]);
		},
	},
];

const LAST = {
	id: 'last',
	say: 'The seventh creature: Hush, a tall, pale being robed in moth wings, its three eyes closed. It floats and says nothing. For 15 minutes, nothing can hurt you.',
	glow: '#c9a45a',
	sounds: [],
	dur: 8,
	draw(g, t) {
		g.translate(0, Math.round(9 + Math.sin(t * 1.5) * 3));
		for (let i = 0; i < 9; i++) {
			const a = (i / 9) * Math.PI * 2 + t * 0.5;
			oval(g, i % 3 ? '#f2dca0' : '#ffffff', Math.cos(a) * 46, Math.sin(a) * 36, i % 3 ? 1 : 2);
		}
		// Wings folded into a long robe that ends in nothing.
		for (const s of [-1, 1]) {
			poly(g, '#cfc3a4', [0, -14, s * 17, -8, s * 27, 14, s * 15, 26, s * 9, 42, 0, 32]);
			poly(g, '#efe6cc', [0, -14, s * 13, -7, s * 20, 13, s * 9, 24, 0, 30]);
			oval(g, '#8a6f9c', s * 14, 9, 4, 5);
			oval(g, '#f2dca0', s * 14, 9, 2, 3);
			// Feathered antennae.
			line(g, '#efe6cc', 1, [s * 3, -39, s * 10, -48, s * 21, -50 + Math.sin(t * 2) * 2]);
			for (let i = 0; i < 4; i++) line(g, '#cfc3a4', 1, [s * (8 + i * 3), -46 - i, s * (10 + i * 3), -41 - i]);
		}
		oval(g, '#fbf7ea', 0, -28, 10, 13);
		for (const s of [-1, 1]) line(g, '#6a5a7a', 1, [s * 3, -27, s * 5, -26, s * 8, -28]);
		line(g, '#c98a2a', 1, [-2, -35, 0, -34, 2, -35]);
		rect(g, '#b9a88a', -1, -20, 3, 1);
		for (const s of [-1, 1]) line(g, '#fbf7ea', 3, [s * 9, -5, s * 6, 4, s * 1, 2]);
		oval(g, '#fff3c0', 0, 2, 3 + Math.sin(t * 3) * 0.8);
	},
};

function met() {
	try {
		const v = JSON.parse(localStorage.getItem(KEY) || '[]');
		return CREATURES.map((c) => c.id).filter((id) => Array.isArray(v) && v.includes(id));
	} catch {
		return [];
	}
}
function save(list) {
	try {
		localStorage.setItem(KEY, JSON.stringify(list));
	} catch {}
}

export function chooseYou() {
	const seen = met();
	const rest = CREATURES.filter((c) => !seen.includes(c.id));
	const c = rest.length ? rest[Math.floor(Math.random() * rest.length)] : LAST;
	const dur = c.dur ?? 6;
	const started = play({
		w: 124,
		h: 112,
		dur,
		still: 1.8,
		stillMs: 4500,
		say: c.say,
		onStill: () => c.sounds[0]?.[1](),
		draw(g, t, api) {
			const a = Math.min(ease(span(t, 0, 0.8)), 1 - ease(span(t, dur - 0.8, dur)));
			cover(g, api, 0.9 * a, '5,5,12');
			g.globalAlpha = a * 0.16;
			for (let i = 1; i < 4; i++) oval(g, c.glow, 0, 0, i * 20, i * 17);
			g.globalAlpha = a;
			g.save();
			c.draw(g, t);
			g.restore();
			g.globalAlpha = 1;
			for (const [when, fn] of c.sounds) api.at(when, fn);
		},
	});
	if (!started) return false;
	save(c === LAST ? [] : [...seen, c.id]);
	if (c === LAST) {
		startShield();
		toast('Nothing can hurt you for 15 minutes.', 5000, '#ff9be8');
	}
	return true;
}
