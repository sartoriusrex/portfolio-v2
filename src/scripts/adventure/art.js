// Pixel pictures for the adventure's big moments (issue #77): the bosses,
// the dragon and the ending. Each one is drawn by code, 192 x 108 pixels with
// (0, 0) in the middle, at t seconds. picture() puts one on the page; it stands
// still when animations are paused.
import { loop, motionOff } from '../secrets/fx.js';
import { clamp, line, oval, poly, rect } from '../secrets/scenes/stage.js';

export const [W, H] = [192, 108];
const [L, T] = [-W / 2, -H / 2];
/** Bands of color from top to bottom: [color, height]... */
function bands(g, list) {
	let y = T;
	for (const [c, h] of list) (rect(g, c, L, y, W, h), (y += h));
}
/** The same "random" spots every time. */
const spots = (n, seed, f) => {
	for (let i = 0; i < n; i++) f(((i * 73 + seed * 31) % 191) - 95, ((i * 47 + seed * 17) % 107) - 53, i);
};
const blink = (t, every = 3.7) => t % every < 0.14;

function xenomorph(g, t) {
	bands(g, [['#05080b', 30], ['#081014', 40], ['#0c181b', 38]]);
	// The mine: ribs of black resin.
	for (const s of [-1, 1]) for (let i = 0; i < 5; i++) line(g, i % 2 ? '#13272a' : '#0f1e21', 5, [s * (96 - i * 9), 54, s * (88 - i * 12), 4 - i * 9, s * (52 - i * 9), -40 - i * 4, 0, -58 + i * 2]);
	rect(g, '#0a1213', L, 40, W, 14);
	spots(26, 3, (x, y) => y > 38 && rect(g, '#1c3436', x, y, 3, 1));
	const by = Math.round(Math.sin(t * 1.6) * 1.5);
	// The tail comes up behind it, over its shoulder.
	const sway = Math.sin(t * 1.3) * 4;
	line(g, '#1a2d33', 4, [34, 48, 62, 34, 70, 4, 56 + sway, -22]);
	line(g, '#2c4a52', 1, [34, 46, 61, 33, 68, 4, 55 + sway, -21]);
	poly(g, '#7da3a6', [52 + sway, -20, 60 + sway, -22, 50 + sway, -40]);
	// Body and arms.
	poly(g, '#172830', [-10, 54, -2, 6 + by, 26, 4 + by, 42, 54]);
	for (let i = 0; i < 6; i++) line(g, '#2c4a52', 1, [2 + i, 14 + by + i * 6, 16, 17 + by + i * 6, 31 - i, 13 + by + i * 6]);
	for (const [x, k] of [[-6, -1], [30, 1]]) {
		line(g, '#1a2d33', 4, [x, 12 + by, x + k * 20, 26 + by, x + k * 16 - 8, 42]);
		for (let i = 0; i < 4; i++) line(g, '#7da3a6', 1, [x + k * 16 - 11 + i * 3, 42, x + k * 16 - 14 + i * 4, 50]);
	}
	// The long head, in profile, shining.
	poly(g, '#1b303a', [-46, -10 + by, -40, -22 + by, -14, -36 + by, 22, -42 + by, 54, -36 + by, 62, -26 + by, 46, -20 + by, 10, -12 + by, -10, -2 + by, -34, 2 + by]);
	line(g, '#4f7d88', 2, [-36, -21 + by, -12, -33 + by, 22, -39 + by, 52, -34 + by]);
	line(g, '#9fc9cb', 1, [-24, -25 + by, -8, -32 + by, 16, -36 + by]);
	for (let i = 0; i < 6; i++) line(g, '#3a5c66', 1, [4 + i * 8, -14 + by - i * 2, 8 + i * 8, -22 + by - i * 2]);
	// Jaws, and the second mouth.
	const open = 3 + Math.max(0, Math.sin(t * 0.9)) * 5;
	poly(g, '#22383f', [-44, 2 + by + open, -18, -1 + by + open, -8, 0 + by, -20, 7 + by + open, -40, 8 + by + open]);
	rect(g, '#2a0d12', -40, -1 + by, 24, open);
	for (let i = 0; i < 8; i++) (rect(g, '#dfeceb', -43 + i * 3, -2 + by, 1, 3), rect(g, '#dfeceb', -42 + i * 3, by + open, 1, 2));
	if (open > 5) (rect(g, '#7da3a6', -44, by + 1, 14, 3), rect(g, '#dfeceb', -45, by + 1, 1, 3));
	for (const [x, k] of [[-38, 0], [-29, 0.5], [-22, 0.2]]) {
		const d = (t * 0.6 + k) % 1;
		line(g, '#b6e0d8', 1, [x, 8 + by + open, x, 8 + by + open + d * 16]);
	}
}

function karen(g, t) {
	bands(g, [['#1c2a52', 26], ['#33467a', 16], ['#6a6f9a', 12], ['#17385e', 54]]);
	spots(16, 2, (x, y) => y < -20 && rect(g, '#9fb4e8', x, y));
	// Waves, and the end of what used to be a pier.
	for (let j = 0; j < 7; j++) for (let i = -1; i < 13; i++) rect(g, j % 2 ? '#2a5d8c' : '#1f4a73', L + i * 16 + ((t * (6 + j) + j * 7) % 16), 4 + j * 8, 9, 1);
	const b = Math.round(Math.sin(t * 1.2) * 2);
	// Tentacles.
	for (const [x, k, s] of [[-66, 1, 0], [-46, -1, 1.7], [48, 1, 2.6], [70, -1, 0.8]]) {
		const w = Math.sin(t * 1.4 + s) * 7;
		line(g, '#a33f6b', 7, [x, 50, x + k * 4, 22, x + w, 0, x + w * 1.6 + k * 8, -18]);
		line(g, '#d9739b', 2, [x + 2, 48, x + k * 4 + 2, 22, x + w + 2, 1]);
		for (let i = 0; i < 4; i++) rect(g, '#f6c3d4', x + k * 3 + w * (i / 4), 40 - i * 10, 2, 2);
	}
	// A cardigan, folded arms, a long face.
	poly(g, '#e8dcc0', [-34, 52, -26, 16 + b, 26, 16 + b, 34, 52]);
	poly(g, '#7fb6c9', [-8, 14 + b, 8, 14 + b, 0, 34 + b]);
	line(g, '#cdbf9e', 6, [-26, 30 + b, 4, 38 + b, 22, 34 + b]);
	line(g, '#e8dcc0', 6, [26, 28 + b, -2, 34 + b, -20, 38 + b]);
	// The hair: high at the back, long at the front.
	oval(g, '#b98a35', 2, -20 + b, 27, 24);
	poly(g, '#e3bd5c', [-26, -22 + b, -14, -44 + b, 12, -46 + b, 28, -26 + b, 27, -6 + b, 20, -20 + b, 0, -30 + b, -16, -20 + b, -20, 8 + b, -28, 10 + b]);
	for (let i = 0; i < 5; i++) line(g, '#fbe39a', 1, [-22 + i * 9, -28 + b - (i % 2) * 4, -14 + i * 8, -42 + b]);
	oval(g, '#f0b795', 0, -10 + b, 16, 20);
	// Eyes: one of them is not doing well.
	for (const s of [-1, 1]) {
		oval(g, '#ffffff', s * 7, -14 + b, 5, 4);
		const tw = s > 0 ? Math.round(Math.sin(t * 23)) : 0;
		if (s > 0 && blink(t, 1.9)) rect(g, '#f0b795', 2, -18 + b, 11, 8);
		else rect(g, '#1b1b24', s * 7 - 1 + tw, -15 + b, 3, 3);
		line(g, '#8a5a1f', 2, [s * 2, -20 + b, s * 12, -24 + b]);
		rect(g, '#c98a86', s * 7 - 4, -9 + b, 8, 1);
	}
	rect(g, '#d8946f', -1, -10 + b, 3, 7);
	const talk = Math.abs(Math.sin(t * 7)) * 5;
	oval(g, '#6b1420', 0, 2 + b, 7, 2 + talk / 2);
	rect(g, '#ffffff', -5, -1 + b - talk / 3, 11, 2);
	// A complaint.
	poly(g, '#f4f4ec', [36, 2 + b, 56, -2 + b, 59, 18 + b, 39, 22 + b]);
	for (let i = 0; i < 4; i++) line(g, '#7a7a86', 1, [40, 7 + b + i * 3, 54, 4 + b + i * 3]);
}

function terminator(g, t) {
	bands(g, [['#070a1c', 40], ['#0d1433', 26], ['#141a2e', 42]]);
	// Lightning around the place where he arrived.
	oval(g, '#152a6b', 0, 8, 62, 50);
	oval(g, '#0f1d4d', 0, 10, 50, 44);
	const f = Math.floor(t * 9);
	for (let i = 0; i < 5; i++) {
		const a = ((f * 2.4 + i * 1.3) % 6.28);
		const [x, y] = [Math.cos(a) * 60, 8 + Math.sin(a) * 48];
		if ((f + i) % 3) line(g, '#a9d2ff', 1, [x, y, x * 1.15 + 5, y * 1.1 - 6, x * 1.25 - 3, y * 1.2, x * 1.5, y * 1.35 - 4]);
	}
	rect(g, '#1b2036', L, 44, W, 10);
	// Leather, shoulders like a wardrobe.
	poly(g, '#17181f', [-58, 54, -50, 22, -24, 10, 24, 10, 50, 22, 58, 54]);
	poly(g, '#2b2d38', [-24, 10, -8, 12, -14, 54, -30, 54]);
	poly(g, '#2b2d38', [24, 10, 8, 12, 14, 54, 30, 54]);
	poly(g, '#5b5f6e', [-9, 12, 9, 12, 13, 54, -13, 54]);
	line(g, '#8b90a3', 1, [-47, 24, -26, 13]);
	line(g, '#8b90a3', 1, [47, 24, 26, 13]);
	rect(g, '#c98d6a', -9, 2, 19, 11);
	// The head: half of it has seen better days.
	poly(g, '#dba17c', [-18, -36, -14, -44, 14, -44, 18, -36, 17, -8, 9, 4, -9, 4, -17, -8]);
	poly(g, '#9aa3b5', [2, -30, 18, -34, 17, -8, 9, 4, 3, 2, 6, -8, 1, -16]);
	line(g, '#8d2f2f', 1, [2, -30, 1, -16, 6, -8, 3, 2]);
	poly(g, '#3a2a20', [-19, -34, -17, -46, -4, -51, 14, -49, 19, -36, 13, -41, -12, -41]);
	// Sunglasses, one lens gone.
	rect(g, '#08080c', -16, -28, 15, 8);
	rect(g, '#4c5166', -14, -27, 5, 1);
	rect(g, '#08080c', -2, -27, 5, 2);
	oval(g, '#2a2f3d', 10, -24, 6, 5);
	const red = 0.6 + Math.sin(t * 2.2) * 0.4;
	oval(g, red > 0.5 ? '#ff2a1c' : '#a3140d', 10, -24, 3);
	rect(g, '#ffd3c4', 10, -25);
	rect(g, '#b87f5e', -3, -20, 4, 8);
	rect(g, '#7a4634', -9, -5, 11, 1);
	for (let i = 0; i < 4; i++) rect(g, '#f0f4fb', 5 + i * 3, -7, 2, 4);
	// The shotgun, and a rose for it.
	line(g, '#0c0c10', 5, [-44, 50, 14, 32]);
	line(g, '#5b5f6e', 2, [-20, 41, 34, 24]);
	oval(g, '#dba17c', -18, 42, 5, 4);
	oval(g, '#c4202f', 38, 22, 3);
	rect(g, '#2f8f3c', 34, 25, 3, 1);
}

function trump(g, t) {
	bands(g, [['#7ec0ea', 40], ['#a9dcf2', 24], ['#8dbb55', 44]]);
	oval(g, '#ffffff', -62, -42, 14, 4);
	oval(g, '#ffffff', 66, -36, 18, 4);
	// The Wall. It does what it can.
	for (let j = 0; j < 7; j++) for (let i = -1; i < 9; i++) {
		if (j < 2 && (i * 5 + j) % 3 === 0) continue;
		const lean = i === 6 ? Math.sin(t * 1.1) * 1.5 : 0;
		rect(g, (i + j) % 3 ? '#c9a07a' : '#b88b64', L + i * 24 + (j % 2) * 12 + lean, -26 + j * 8, 23, 7);
	}
	rect(g, '#6f9c40', L, 30, W, 24);
	line(g, '#8a6b4d', 3, [70, 30, 58, -4]);
	const b = Math.round(Math.sin(t * 2) * 1);
	// A very big suit and a very long tie.
	poly(g, '#1f2a4a', [-46, 54, -36, 16 + b, -12, 6 + b, 12, 6 + b, 36, 16 + b, 46, 54]);
	poly(g, '#f4f4f0', [-10, 7 + b, 10, 7 + b, 0, 34 + b]);
	poly(g, '#d3202c', [-4, 10 + b, 4, 10 + b, 7, 54, -7, 54]);
	oval(g, '#e79a58', 0, -10 + b, 21, 20);
	oval(g, '#e79a58', 0, 4 + b, 17, 9);
	// The hair arrives a moment after he does.
	const wind = Math.sin(t * 2 - 0.8) * 3;
	poly(g, '#f3cf62', [-23, -10 + b, -26, -24 + b, -14, -35 + b, 14, -36 + b, 32 + wind, -30 + b, 26 + wind, -22 + b, 14, -24 + b, -8, -22 + b, -18, -18 + b]);
	line(g, '#fff0ae', 1, [-20, -25 + b, -8, -32 + b, 16, -32 + b, 28 + wind, -28 + b]);
	line(g, '#d9ac3c', 1, [-16, -21 + b, 0, -27 + b, 22 + wind, -25 + b]);
	for (const s of [-1, 1]) {
		oval(g, '#f8c89a', s * 9, -11 + b, 6, 3);
		rect(g, '#33436b', s * 9 - 2, blink(t) ? -10 + b : -12 + b, 4, blink(t) ? 1 : 2);
		line(g, '#d9ac3c', 1, [s * 4, -16 + b, s * 14, -17 + b]);
	}
	rect(g, '#cf8143', -2, -9 + b, 5, 7);
	const o = Math.max(1, Math.abs(Math.sin(t * 5)) * 4);
	oval(g, '#8e3b32', 0, 3 + b, 4, o);
	// Small hands, very busy.
	const h = Math.sin(t * 4) * 5;
	for (const s of [-1, 1]) {
		line(g, '#1f2a4a', 9, [s * 34, 24 + b, s * 46, 30, s * 40, 12 + h * s]);
		rect(g, '#f4f4f0', s * 40 - 4, 8 + h * s, 8, 2);
		oval(g, '#e79a58', s * 40, 5 + h * s, 3);
		rect(g, '#e79a58', s * 40, h * s - 1, 1, 4);
	}
	// The hats, in the front row.
	for (const [x, k] of [[-80, 0], [-58, 1], [62, 2], [82, 3]]) {
		const y = 46 + Math.round(Math.abs(Math.sin(t * 3 + k)) * -3);
		oval(g, '#e9b08a', x, y, 7, 8);
		poly(g, '#d3202c', [x - 8, y - 3, x - 6, y - 10, x + 6, y - 10, x + 8, y - 3]);
		rect(g, '#a31620', x - (k % 2 ? 12 : 8), y - 4, 20, 2);
		rect(g, '#ffffff', x - 4, y - 8, 8, 1);
	}
}

function predator(g, t) {
	bands(g, [['#0b2417', 34], ['#103321', 36], ['#0c2417', 38]]);
	for (let i = 0; i < 9; i++) {
		const x = L + 8 + i * 23;
		line(g, i % 2 ? '#1c3a24' : '#16301f', 6, [x, 54, x + ((i * 7) % 9) - 4, T]);
	}
	const leaves = (seed, c, n) => spots(n, seed, (x, y) => (Math.abs(x) > 44 || y < -44) && oval(g, c, x + Math.sin(t + x) * 0.8, y, 7, 2));
	leaves(4, '#1f5a33', 40);
	const b = Math.round(Math.sin(t * 1.4));
	// Shoulders, netting, a cannon that looks where he looks.
	poly(g, '#6d6248', [-48, 54, -40, 20 + b, -14, 8 + b, 14, 8 + b, 40, 20 + b, 48, 54]);
	poly(g, '#4e4735', [-20, 14 + b, 20, 14 + b, 14, 54, -14, 54]);
	for (let i = 0; i < 9; i++) (line(g, '#2b2820', 1, [-44 + i * 11, 54, -34 + i * 11, 20 + b]), line(g, '#2b2820', 1, [-34 + i * 11, 54, -44 + i * 11, 22 + b]));
	for (const s of [-1, 1]) (oval(g, '#8f959c', s * 37, 20 + b, 12, 7), oval(g, '#c4cad0', s * 38, 17 + b, 7, 2));
	line(g, '#5f656d', 5, [38, 10 + b, 42, 0 + b]);
	rect(g, '#8f959c', 30, -8 + b, 22, 8);
	rect(g, '#33373c', 26, -6 + b, 5, 4);
	// Dreadlocks and the mask.
	for (let i = 0; i < 10; i++) {
		const s = i < 5 ? -1 : 1;
		const k = i % 5;
		line(g, k % 2 ? '#211d18' : '#322b22', 4, [s * (10 + k * 2), -32 + b + k * 3, s * (24 + k * 2), -14 + b + k * 3, s * (22 + k * 4) + Math.sin(t * 1.2 + i) * 2, 14 + b + k * 2]);
		rect(g, '#c9a64a', s * (24 + k * 2) - 2, -8 + b + k * 3, 4, 2);
	}
	poly(g, '#8f959c', [-20, -30 + b, -12, -44 + b, 12, -44 + b, 20, -30 + b, 18, -6 + b, 9, 10 + b, -9, 10 + b, -18, -6 + b]);
	poly(g, '#b9c0c7', [-12, -42 + b, 4, -42 + b, -4, -22 + b, -16, -26 + b]);
	line(g, '#5f656d', 1, [0, -40 + b, 0, -12 + b]);
	line(g, '#5f656d', 1, [-13, 2 + b, 13, 2 + b]);
	poly(g, '#15181b', [-16, -22 + b, -4, -17 + b, -5, -12 + b, -15, -15 + b]);
	poly(g, '#15181b', [16, -22 + b, 4, -17 + b, 5, -12 + b, 15, -15 + b]);
	const eye = t % 2.4 < 1.6 ? '#ffb300' : '#8a5f00';
	rect(g, eye, -12, -18 + b, 5, 2);
	rect(g, eye, 8, -18 + b, 5, 2);
	leaves(9, '#2f7d43', 16);
	// Three red dots, on you.
	const [x, y] = [Math.sin(t * 0.9) * 5 - 58, 28 + Math.cos(t * 0.7) * 4];
	for (const [dx, dy] of [[0, -4], [-4, 3], [4, 3]]) {
		rect(g, '#ff2a1c', x + dx - 1, y + dy - 1, 3, 3);
		rect(g, '#ffc4b8', x + dx, y + dy);
	}
}

/** Mountains, stars, snow: where she lives. */
function peak(g, t) {
	bands(g, [['#0a0a1f', 34], ['#15132f', 22], ['#241b40', 16], ['#332349', 36]]);
	spots(40, 5, (x, y, i) => y < 10 && rect(g, i % 5 || Math.sin(t * 2 + i) > 0 ? '#aab2e0' : '#ffffff', x, y));
	poly(g, '#1b1836', [L, 40, -70, 2, -44, 32, -20, 12, 6, 40, 40, 6, 66, 34, 84, 14, 97, 30, 97, 54, L, 54]);
	poly(g, '#dfe6f5', [L, 54, L, 44, -50, 38, 0, 42, 50, 37, 97, 45, 97, 54]);
	poly(g, '#b4c0dd', [L, 54, L, 49, -30, 45, 30, 48, 97, 50, 97, 54]);
}
const snow = (g, t) => spots(34, 8, (x, y, i) => rect(g, '#eef3ff', ((x + 96 + t * (5 + (i % 4) * 2)) % W) + L, ((y + 54 + t * (9 + (i % 5) * 3)) % H) + T, i % 6 ? 1 : 2, i % 6 ? 1 : 2));

function dragon(g, t) {
	peak(g, t);
	const b = Math.round(Math.sin(t * 1.1) * 1.5);
	const flap = Math.sin(t * 1.1) * 4;
	const [BLACK, DARK, EDGE] = ['#0b0b12', '#191926', '#3b3b57'];
	// Wings that fill the sky.
	for (const s of [-1, 1]) {
		poly(g, DARK, [s * 14, 8 + b, s * 34, -40 + flap, s * 92, -50 + flap, s * 84, -18, s * 72, -26, s * 66, 2, s * 52, -10, s * 44, 16, s * 30, 8]);
		for (const [x, y] of [[92, -50], [84, -18], [66, 2], [44, 16]]) line(g, EDGE, 1, [s * 34, -40 + flap, s * x, y + (y < -40 ? flap : 0)]);
		line(g, BLACK, 4, [s * 12, 10 + b, s * 34, -40 + flap, s * 92, -50 + flap]);
	}
	// Body and claws on the ridge, tail around the rock.
	line(g, BLACK, 9, [20, 36, 50, 44, 78, 40]);
	poly(g, BLACK, [70, 35, 92, 30, 80, 46]);
	oval(g, BLACK, 0, 26 + b, 26, 20);
	oval(g, DARK, 0, 28 + b, 15, 16);
	for (let i = 0; i < 5; i++) line(g, EDGE, 1, [-11 + i, 18 + b + i * 5, 0, 20 + b + i * 5, 11 - i, 18 + b + i * 5]);
	for (const s of [-1, 1]) {
		line(g, BLACK, 9, [s * 18, 30 + b, s * 25, 44]);
		for (let i = 0; i < 3; i++) poly(g, '#cfcfe0', [s * 25 - 7 + i * 6, 45, s * 25 - 3 + i * 6, 45, s * 25 - 5 + i * 6, 50]);
	}
	// Neck and head, looking straight at you.
	line(g, BLACK, 15, [0, 16 + b, 0, -10 + b]);
	for (const s of [-1, 1]) {
		poly(g, '#8d8da6', [s * 8, -30 + b, s * 14, -27 + b, s * 24, -50 + b]);
		poly(g, BLACK, [s * 12, -24 + b, s * 30, -28 + b, s * 14, -14 + b]);
	}
	poly(g, BLACK, [-15, -28 + b, -8, -35 + b, 8, -35 + b, 15, -28 + b, 13, -12 + b, 8, 4 + b, -8, 4 + b, -13, -12 + b]);
	poly(g, DARK, [-7, -30 + b, 7, -30 + b, 5, -4 + b, -5, -4 + b]);
	line(g, EDGE, 1, [0, -32 + b, 0, -8 + b]);
	for (const s of [-1, 1]) {
		if (!blink(t, 4.6)) {
			poly(g, '#ffd21f', [s * 4, -19 + b, s * 12, -25 + b, s * 12, -18 + b]);
			rect(g, '#241500', s * 9 - (s < 0 ? 1 : 0), -23 + b, 1, 5);
		}
		rect(g, '#3a3a52', s * 4 - 1, -3 + b, 2, 2);
	}
	// Every now and then, she breathes out.
	const k = clamp(Math.sin(t * 0.8) * 1.6 - 0.4);
	if (k > 0) {
		for (const s of [-1, 1]) for (let i = 0; i < 6; i++) rect(g, i < 2 ? '#fff0a0' : i < 4 ? '#ff9a2b' : '#c23a1e', s * (4 + i * 2 * k), 0 + b - Math.sin(t * 9 + i) * 2 - i * k, 2, 2);
		oval(g, '#ff7a1f', 0, 2 + b, 5, 1);
	}
	snow(g, t);
}

// ---------------------------------------------------------------- people

const LOOKS = {
	thief: { coat: '#2f7d4f', hood: '#22603b', skin: '#e9b08a', hair: '#7a4a25' },
	cleric: { coat: '#e9e2cf', hood: null, skin: '#8a5636', hair: '#241812', belt: '#d8a532' },
	wizard: { coat: '#6a45c2', hood: null, skin: '#f0c0a0', hair: '#c2452d', hat: '#4f319c' },
	paladin: { coat: '#b9c4d6', hood: null, skin: '#d99a72', hair: '#6b4a30', belt: '#c4202f' },
	bard: { coat: '#e84fa0', hood: null, skin: '#f0b98a', hair: '#ffd95a', big: true },
	ventriloquist: { coat: '#23232e', hood: null, skin: '#e9c3a5', hair: '#16161c', belt: '#c4202f', puppet: true },
};
/** Somebody from behind, a fist in the air. Feet at (x, y). */
function person(g, cls, x, y, t, i = 0) {
	const k = LOOKS[cls] ?? LOOKS.thief;
	const b = Math.round(Math.sin(t * 2 + i * 1.7) * 0.6);
	rect(g, '#1d1a26', x - 5, y - 9, 4, 9);
	rect(g, '#1d1a26', x + 1, y - 9, 4, 9);
	poly(g, k.coat, [x - 6, y - 25 + b, x + 6, y - 25 + b, x + 8, y - 6, x - 8, y - 6]);
	if (k.belt) rect(g, k.belt, x - 7, y - 14, 14, 2);
	line(g, k.coat, 3, [x + 6, y - 23 + b, x + 11, y - 32 + b, x + 10, y - 39 + b]);
	oval(g, k.skin, x + 10, y - 41 + b, 2);
	line(g, k.coat, 3, [x - 6, y - 23 + b, x - 9, y - 13]);
	if (k.puppet) (oval(g, '#c98a4a', x - 11, y - 14, 3), rect(g, '#c4202f', x - 13, y - 11, 5, 5));
	else rect(g, k.skin, x - 10, y - 13, 3, 3);
	oval(g, k.skin, x, y - 31 + b, 5);
	oval(g, k.hair, x, y - 33 + b, k.big ? 8 : 5, k.big ? 6 : 4);
	if (k.big) for (const s of [-1, 1]) line(g, k.hair, 4, [x + s * 6, y - 33 + b, x + s * 8, y - 22 + b]);
	if (k.hood) poly(g, k.hood, [x - 6, y - 26 + b, x - 6, y - 35 + b, x, y - 40 + b, x + 6, y - 35 + b, x + 6, y - 26 + b]);
	if (k.hat) (rect(g, k.hat, x - 9, y - 35 + b, 19, 2), poly(g, k.hat, [x - 5, y - 35 + b, x + 6, y - 35 + b, x + 3, y - 50 + b]));
	if (cls === 'paladin') line(g, '#8d97ab', 2, [x - 8, y - 6, x + 2, y - 26 + b]);
}

/** The end: the sun, the mountain, and whoever made it. who: classes, the hero first. */
function ending(g, t, { who = ['thief', 'cleric'], tamed = false, still = false, goat = false } = {}) {
	bands(g, [['#3a1c5a', 14], ['#6e2a6b', 14], ['#b03d62', 14], ['#e8684a', 12], ['#ffa03f', 10], ['#ffc95c', 10], ['#8a3f5c', 34]]);
	const rise = still ? 1 : clamp(t / 3);
	const sy = 34 - rise * 20;
	for (let i = 0; i < 12; i++) {
		const a = -Math.PI * (i / 11) + (still ? 0 : Math.sin(t * 0.3) * 0.05);
		poly(g, i % 2 ? '#ffd27a' : '#ffb65a', [0, sy, Math.cos(a - 0.05) * 110, sy + Math.sin(a - 0.05) * 110, Math.cos(a + 0.05) * 110, sy + Math.sin(a + 0.05) * 110]);
	}
	oval(g, '#ffe58a', 0, sy, 26);
	oval(g, '#fff6cf', 0, sy, 21);
	poly(g, '#7a3458', [L, 30, -74, 12, -50, 30, -28, 20, 0, 34, 30, 18, 52, 32, 78, 10, 97, 28, 97, 54, L, 54]);
	const BLACK = '#14101c';
	if (tamed) {
		// She came along: a head on the right, a cat on top of it.
		line(g, BLACK, 15, [96, 50, 74, 22, 62, 4]);
		poly(g, BLACK, [72, -10, 60, -12, 40, 0, 36, 8, 48, 12, 72, 12]);
		poly(g, '#8d8da6', [70, -9, 75, -6, 88, -22]);
		line(g, '#ffd21f', 1, [52, 0, 56, -2, 60, 0]);
		line(g, '#c4202f', 1, [37, 9, 48, 9]);
		oval(g, '#b98a5e', 64, -17, 6, 5);
		oval(g, '#cda277', 57, -22, 5, 4);
		poly(g, '#3a2618', [53, -24, 54, -30, 57, -25]);
		poly(g, '#3a2618', [58, -25, 61, -30, 62, -23]);
		rect(g, '#08080c', 53, -23, 8, 2);
		for (const x of [54, 57, 60]) (rect(g, '#ffe14d', x, -29, 1, 3), rect(g, '#ffe14d', 53, -27, 9, 1));
		line(g, '#3a2618', 3, [69, -16, 74, -20, 75 + Math.sin(t * 2) * 2, -26]);
	} else {
		// She lies behind them, like one more ridge.
		poly(g, BLACK, [28, 42, 44, 28, 62, 24, 80, 30, 97, 40, 97, 50, 28, 50]);
		poly(g, BLACK, [30, 44, 12, 38, 8, 43, 14, 47, 32, 48]);
		poly(g, '#2b2338', [54, 28, 74, 2, 80, 30]);
		poly(g, '#8d8da6', [26, 40, 30, 38, 34, 28]);
	}
	poly(g, '#f3dfe6', [L, 54, L, 42, -58, 36, -10, 38, 30, 42, 97, 46, 97, 54]);
	poly(g, '#d3aebf', [L, 54, L, 48, -20, 45, 97, 51, 97, 54]);
	who.forEach((c, i) => person(g, c, -30 - (who.length > 2 ? 14 : 0) + i * (who.length > 2 ? 17 : 22), 44 + (i % 2), t, i));
	if (goat) {
		// Your Goat, on his hind legs. He raises a can.
		const [x, y] = [-52 - (who.length > 2 ? 10 : 0), 45];
		const b = Math.round(Math.sin(t * 2 + 2) * 0.6);
		for (const d of [-4, 1]) (rect(g, '#cfc6b8', x + d, y - 8, 3, 6), rect(g, '#2a2430', x + d, y - 2, 3, 2));
		poly(g, '#e9e2d6', [x - 5, y - 21 + b, x + 5, y - 21 + b, x + 6, y - 6, x - 6, y - 6]);
		line(g, '#e9e2d6', 3, [x + 5, y - 19 + b, x + 9, y - 26 + b, x + 9, y - 31 + b]);
		rect(g, '#2fa03c', x + 7, y - 37 + b, 4, 6);
		oval(g, '#f4efe6', x, y - 25 + b, 5, 5);
		for (const s of [-1, 1]) (line(g, '#8a6f4a', 2, [x + s * 2, y - 29 + b, x + s * 5, y - 35 + b, x + s * 9, y - 33 + b]), line(g, '#e9e2d6', 2, [x + s * 4, y - 26 + b, x + s * 8, y - 24 + b]));
	}
	spots(26, 6, (x, y, i) => rect(g, '#fff4d8', x + Math.sin(t + i) * 2, y));
}

/** A man in a bunker who likes himself. Nineteen screens, one rocket, and a uniform that is too small. */
function mosk(g, t) {
	bands(g, [['#2b2a30', 26], ['#34333a', 46], ['#1f1e23', 36]]);
	for (let i = 0; i < 9; i++) rect(g, '#26252b', L + i * 23, T, 1, 72);
	// The screens, and he is on all of them.
	for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) {
		const [x, y] = [L + 5 + i * 17, T + 5 + j * 15];
		const on = Math.floor(t * 3 + i * 5 + j * 3) % 17 !== 0;
		rect(g, '#121116', x, y, 15, 12);
		rect(g, on ? (i + j) % 2 ? '#3d6f8f' : '#8f3d45' : '#1b1a20', x + 1, y + 1, 13, 10);
		if (on) (oval(g, '#e9b99a', x + 7, y + 6, 3, 3), rect(g, '#121116', x + 4, y + 9, 7, 2));
	}
	// The rocket, behind a window. It leans, and it smokes a little.
	rect(g, '#56555e', 42, -50, 46, 66);
	rect(g, '#10243a', 45, -47, 40, 60);
	poly(g, '#e6e6ea', [57, 13, 62, -26, 68, -38, 73, -25, 69, 14]);
	poly(g, '#c93440', [62, -26, 68, -38, 73, -25]);
	poly(g, '#c93440', [57, 13, 51, 13, 58, 0]);
	poly(g, '#c93440', [69, 14, 76, 13, 70, 1]);
	oval(g, '#3d6f8f', 67, -14, 3, 3);
	for (let i = 0; i < 4; i++) {
		const k = (t * 0.35 + i / 4) % 1;
		oval(g, k < 0.5 ? '#8d8c96' : '#5b5a64', 62 + Math.sin(i * 2 + t) * 3, 10 - k * 34, 3 + k * 5, 2 + k * 3);
	}
	rect(g, '#2b2a30', L, 40, W, 14);
	const b = Math.round(Math.sin(t * 2.2));
	// A lot of him, in black, and the last buttons have given up.
	oval(g, '#17161b', -8, 44 + b, 44, 31);
	poly(g, '#17161b', [-48, 54, -40, 18 + b, -20, 8 + b, 6, 8 + b, 26, 18 + b, 34, 54]);
	poly(g, '#efe9df', [-14, 30 + b, -2, 30 + b, 3, 54, -19, 54]);
	oval(g, '#e9b99a', -8, 45 + b, 6, 7);
	for (let i = 0; i < 3; i++) rect(g, '#d8b24a', -9, 14 + i * 5 + b, 3, 2);
	// The black belt, with the price tag still on it.
	rect(g, '#050506', -44, 46 + b, 74, 5);
	rect(g, '#ffffff', 14, 50 + b + Math.round(Math.sin(t * 3)), 9, 5);
	rect(g, '#c93440', 16, 52 + b + Math.round(Math.sin(t * 3)), 5, 1);
	// Medals he gave himself.
	for (let i = 0; i < 5; i++) (rect(g, ['#c93440', '#3d6f8f', '#d8b24a'][i % 3], 8 + (i % 3) * 5, 18 + Math.floor(i / 3) * 7 + b, 3, 3), oval(g, '#d8b24a', 9 + (i % 3) * 5, 22 + Math.floor(i / 3) * 7 + b, 1, 1));
	// Fists up, the way he saw it in a film.
	for (const s of [-1, 1]) {
		const y = 16 + Math.round(Math.sin(t * 5 + s) * 3);
		line(g, '#17161b', 10, [-8 + s * 34, 28 + b, -8 + s * 45, 36, -8 + s * 38, y + 6]);
		oval(g, '#e9b99a', -8 + s * 38, y, 6, 6);
		for (let i = 0; i < 3; i++) rect(g, '#c58f73', -11 + s * 38 + i * 3, y - 3, 1, 4);
	}
	// A bald head, polished, on two chins.
	oval(g, '#d9a486', -8, 6 + b, 18, 8);
	oval(g, '#e9b99a', -8, -10 + b, 18, 19);
	oval(g, '#d9a486', -8, 6 + b, 11, 4);
	oval(g, '#fbe2d0', -15, -22 + b, 5, 3);
	for (const s of [-1, 1]) {
		oval(g, '#e9b99a', -8 + s * 18, -8 + b, 3, 4);
		oval(g, '#ffffff', -8 + s * 7, -11 + b, 4, 3);
		rect(g, '#26303d', -9 + s * 7 + Math.round(Math.sin(t * 0.8)), blink(t) ? -11 + b : -12 + b, 3, blink(t) ? 1 : 3);
		line(g, '#8a5c43', 1, [-8 + s * 3, -15 + b, -8 + s * 12, -17 + b]);
	}
	rect(g, '#d9a486', -10, -7 + b, 4, 5);
	const talk = Math.max(1, Math.abs(Math.sin(t * 6)) * 3);
	poly(g, '#7b2f30', [-15, 1 + b, 1, -1 + b, 0, 1 + b + talk, -12, 2 + b + talk]);
}

/** Two of them, or that's what the eyes say. */
function grues(g, t) {
	bands(g, [['#07070b', 50], ['#0a0a10', 58]]);
	spots(22, 6, (x, y) => rect(g, '#12121b', x, y, 6, 1));
	for (const [x, y, k] of [[-40, -4, 0], [38, 4, 1.7]]) {
		const b = Math.sin(t * 1.3 + k) * 2;
		oval(g, '#0f0f18', x, y + 14 + b, 40, 36);
		const open = 7 + Math.abs(Math.sin(t * 0.8 + k)) * 9;
		oval(g, '#2a0f16', x, y + 18 + b, 28, open);
		for (let i = 0; i < 9; i++) {
			const h = Math.sqrt(1 - ((i - 4) / 4.8) ** 2) * open;
			poly(g, '#cfcabb', [x - 26 + i * 6, y + 18 - h + b, x - 21 + i * 6, y + 18 - h + b, x - 23 + i * 6, y + 25 - h + b]);
			poly(g, '#cfcabb', [x - 26 + i * 6, y + 18 + h + b, x - 21 + i * 6, y + 18 + h + b, x - 23 + i * 6, y + 12 + h + b]);
		}
		for (const s of [-1, 1]) {
			oval(g, '#ffd23f', x + s * 12, y - 12 + b, 6, blink(t + k) ? 0.5 : 4);
			if (!blink(t + k)) rect(g, '#07070b', x + s * 12 - 1, y - 15 + b, 2, 7);
		}
	}
}

/** MacGiver at the bar, with a coffee machine that is in many pieces. The mullet is the important part. */
function giver(g, t) {
	bands(g, [['#3b2a3f', 34], ['#4a3346', 36], ['#2c2030', 38]]);
	for (let i = 0; i < 7; i++) {
		rect(g, '#241a28', L + 8 + i * 27, -46, 20, 2);
		for (let j = 0; j < 3; j++) (rect(g, ['#6fae8c', '#d8a532', '#c4584f'][(i + j) % 3], L + 10 + i * 27 + j * 6, -56 + 1 + ((i + j) % 2) * 2, 4, 9 - ((i + j) % 2) * 2));
	}
	// Clouds go by the window: this is a flying city.
	rect(g, '#6b4b3a', 50, -38, 40, 44);
	rect(g, '#8fc7e8', 53, -35, 34, 38);
	for (let i = 0; i < 2; i++) { const x = 53 + ((t * 4 + i * 20) % 26); oval(g, '#ffffff', x + 4, -22 + i * 14, 5, 2); }
	const b = Math.round(Math.sin(t * 1.5));
	// The back of the mullet, down to the shoulder blades, and it moves a moment later.
	const lag = Math.sin(t * 1.5 - 0.9) * 1.5;
	poly(g, '#9a6a35', [-30, -4 + b, -4, -4 + b, 6, 5 + lag, 6, 26 + lag, -4, 20 + lag, -10, 28 + lag, -18, 21 + lag, -25, 28 + lag, -31, 20 + lag, -40, 26 + lag, -40, 5 + lag]);
	// Brown leather jacket, light shirt.
	poly(g, '#6a4226', [-54, 54, -44, 20 + b, -26, 11 + b, -8, 11 + b, 10, 20 + b, 20, 54]);
	poly(g, '#e4ddc9', [-25, 11 + b, -9, 11 + b, -13, 54, -21, 54]);
	line(g, '#4d2f1a', 2, [-26, 12 + b, -23, 54]);
	line(g, '#4d2f1a', 2, [-8, 12 + b, -11, 54]);
	for (const x of [-39, -1]) for (let i = 0; i < 3; i++) rect(g, '#b9bcc4', x + i * 3, 28 + b, 2, 1);
	// Face.
	rect(g, '#d49a74', -22, 4 + b, 10, 9);
	for (const x of [-31, -3]) oval(g, '#d49a74', x, -8 + b, 3, 4);
	oval(g, '#e8b48c', -17, -9 + b, 14, 17);
	// Short in the front, business as usual.
	poly(g, '#b07c3f', [-32, -12 + b, -33, -24 + b, -25, -32 + b, -9, -33 + b, 0, -25 + b, -1, -12 + b, -5, -20 + b, -13, -23 + b, -22, -21 + b, -28, -19 + b]);
	line(g, '#d5a25a', 1, [-28, -26 + b, -18, -30 + b, -7, -28 + b]);
	for (const s of [-1, 1]) {
		rect(g, '#ffffff', -20 + s * 6, -10 + b, 6, blink(t) ? 1 : 3);
		rect(g, '#3b5a3c', -18 + s * 6 + (Math.sin(t * 0.6) > 0 ? 1 : 0), -10 + b, 2, blink(t) ? 1 : 3);
		line(g, '#7d5326', 1, [-21 + s * 6, -14 + b, -14 + s * 6, -14 - s + b]);
	}
	rect(g, '#d49a74', -18, -6 + b, 3, 5);
	line(g, '#8d4d3a', 1, [-22, 2 + b, -14, 2 + b, -11, 1 + b]);
	// The bar, what is left of the coffee machine, and a fork that belongs there now.
	rect(g, '#8a5a34', L, 38, W, 16);
	rect(g, '#a8713f', L, 38, W, 2);
	rect(g, '#9aa1ac', 30, 14, 26, 24);
	rect(g, '#c9ced6', 30, 14, 26, 3);
	rect(g, '#23232b', 35, 22, 16, 10);
	oval(g, Math.floor(t * 2) % 2 ? '#ffcf4a' : '#a8713f', 53, 20, 1, 1);
	line(g, '#dfe3ea', 1, [56, 24, 66, 18, 70, 22]);
	for (let i = 0; i < 3; i++) line(g, '#dfe3ea', 1, [70, 22 - i, 75, 23 - i * 2]);
	oval(g, '#ff8ac0', 56, 25, 2, 2);
	for (let i = 0; i < 3; i++) { const k = (t * 0.4 + i / 3) % 1; rect(g, '#d8d3de', 40 + Math.sin(t * 2 + i) * 2 + i * 3, 12 - k * 16, 2, 2); }
	for (const [x, c] of [[62, '#b9bcc4'], [70, '#d8a532'], [79, '#b9bcc4']]) oval(g, c, x, 41, 3, 1);
	// His hand, with a screwdriver that used to be a spoon.
	const h = Math.round(Math.sin(t * 6) * 1.5);
	line(g, '#6a4226', 9, [6, 26 + b, 18, 35, 25, 30 + h]);
	oval(g, '#e8b48c', 27, 28 + h, 4, 4);
	line(g, '#dfe3ea', 2, [28, 27 + h, 34, 24 + h]);
}

const ART = { giver, mosk, grues, xenomorph, karen, terminator, trump, trumpalone: trump, trumpmaga: trump, predator, dragon, ending };
const SAY = {
	xenomorph: 'A long black head with two mouths, dripping, in a mine.', karen: 'A giant woman with a very certain haircut and tentacles rises from the harbor, holding a complaint.',
	terminator: 'A very large man in leather. Half of his face is metal, and one eye glows red.', trump: 'A man with yellow hair and a very long tie waves his small hands in front of a wall with gaps in it.',
	predator: 'A masked hunter with dreadlocks in the jungle, and three red dots.', dragon: 'The black dragon on her peak, wings spread, looking straight at you.', ending: 'Fists in the air on a snowy peak, and the sun comes up.',
};
SAY.giver = 'A man with a mullet and a leather jacket is repairing a coffee machine with a fork, at a bar in the clouds.';
SAY.mosk = 'A fat, bald man in a tight black uniform holds up his fists. Behind him are screens with his own face on them, and a leaning rocket.';
SAY.grues = 'Darkness. Two pairs of yellow eyes, and a lot of teeth.';
SAY.trumpalone = SAY.trumpmaga = SAY.trump;
export const hasArt = (id) => id in ART;

/** Draws one picture onto a canvas. @param {CanvasRenderingContext2D} g @param {string} id @param {number} t seconds @param {any} [more] */
export function drawArt(g, id, t, more) {
	g.save();
	g.beginPath();
	g.rect(0, 0, W, H);
	g.clip();
	g.translate(W / 2, H / 2);
	ART[id](g, t, more);
	g.restore();
}

/** A picture for the page. It moves while it is on it. @returns {HTMLCanvasElement} */
export function picture(id, more) {
	const c = document.createElement('canvas');
	[c.width, c.height] = [W, H];
	c.className = 'tale-art';
	c.setAttribute('role', 'img');
	c.setAttribute('aria-label', SAY[id]);
	const g = /** @type {CanvasRenderingContext2D} */ (c.getContext('2d'));
	drawArt(g, id, motionOff() ? 4 : 0, more);
	if (!motionOff()) {
		let last = 0;
		loop((dt, t) => {
			if (!c.isConnected && t > 1) return false;
			// Pixel art does not need 60 pictures a second.
			if (t - last < 1 / 15) return;
			last = t;
			if (!document.hidden) drawArt(g, id, motionOff() ? 4 : t, more);
		});
	}
	return c;
}
