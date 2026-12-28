// Dust Bunnies, the pictures: fluff in stripes of color, the way old consoles did it, a flying
// hand vacuum, a lost sock and its buttons. Also on the TV of the console's page
// (woodgrain-channel-three.js). All our own.

import { pixels } from './moonlit-larder-art.js';

/** Stripes from top to bottom, one set per room. */
export const STRIPES = [
	['#f7a8d8', '#d987e0', '#a878ec', '#7a7cf0', '#5a9cf0'],
	['#ffd27a', '#ffab6a', '#f57f6c', '#dc5f86', '#a953a0'],
	['#d8f07a', '#9be07c', '#5fcf94', '#3fb4b0', '#3f8cc0'],
	['#ffffff', '#d8dcf0', '#b0b8dc', '#8a94c4', '#6a72a8'],
	['#ffe25a', '#c8e05a', '#6fd47a', '#4fb8d8', '#9a7af0'],
];
const GOLD = ['#fff6b0', '#ffe25a', '#ffc928', '#e0a010', '#b87808'];

/** size → [half as wide, ears]. */
const R = { 1: 5, 2: 9, 3: 15 };
/** @type {Map<string, HTMLCanvasElement>} */
const made = new Map();
/** A ball of fluff with ears and eyes, drawn once per size, kind and color. */
function fluff(size, kind, colors) {
	const key = `${size}${kind}${colors[0]}${colors[4]}`;
	if (made.has(key)) return made.get(key);
	const r = R[size];
	const ear = Math.round(r * 0.75);
	const w = r * 2 + 3;
	const h = w + ear;
	const c = document.createElement('canvas');
	c.width = w;
	c.height = h;
	const g = c.getContext('2d');
	const m = (w - 1) / 2;
	const cell = size === 3 ? 2 : 1; // big ones are made of bigger dust
	for (let y = 0; y < h; y += cell)
		for (let x = 0; x < w; x += cell) {
			const a = Math.atan2(y - m - ear, x - m);
			const edge = r + Math.sin(a * (7 + kind * 2) + kind * 2) * (size === 1 ? 0.5 : 1.3);
			const body = Math.hypot(x - m, y - m - ear) <= edge;
			const side = Math.abs(x - m);
			const inEar = y < ear + r * 0.5 && side > r * 0.2 && side < r * 0.2 + Math.max(2, r * 0.36) && (y > 0 || size === 1);
			if (!body && !inEar) continue;
			g.fillStyle = colors[Math.min(4, Math.floor((y / h) * 5))];
			g.fillRect(x, y, cell, cell);
		}
	const eye = Math.max(1, Math.round(r / 5));
	const y = Math.round(m + ear - r * 0.15);
	g.fillStyle = '#14101f';
	for (const side of [-1, 1]) g.fillRect(Math.round(m + side * r * 0.38 - eye / 2 + 0.01), y, eye, eye + 1);
	g.fillStyle = '#ff6f9f';
	g.fillRect(Math.round(m - eye / 2), y + eye + 1, eye, Math.max(1, eye - 1));
	made.set(key, c);
	return c;
}
export function drawBunny(g, b, x, y, room = 1, hop = 0) {
	const c = fluff(b.size, b.kind, b.gold ? GOLD : STRIPES[(room - 1) % STRIPES.length]);
	const r = R[b.size];
	g.drawImage(c, Math.round(x - r - 1), Math.round(y - r - 1 - Math.round(r * 0.75) + hop));
}

// The vacuum, nose up. It is turned by hand, so its pixels stay pixels.
const VACUUM = ['....kkkkk....', '....kwwwk....', '.....ggg.....', '.....ggg.....', '....rrrrr....', '...rrrrrrr...', '...rrwrrrr...', '...rrwrrrr...', '...rrrrrrr...', '....ryyyr....', '....rk.kr....', '....rk.kr....', '.....kkk.....'];
const COLORS = { k: '#5a6078', w: '#ffffff', g: '#b8c0d8', r: '#ff4f4f', y: '#ffd84a' };
/** a: where its nose points, in radians. */
export function drawVacuum(g, x, y, a, { push = false, gold = false } = {}) {
	const turn = a + Math.PI / 2;
	const [c, s] = [Math.cos(turn), Math.sin(turn)];
	const dot = (px, py, color) => {
		g.fillStyle = color;
		g.fillRect(Math.round(x + px), Math.round(y + py), 1, 1);
	};
	for (let py = -9; py <= 9; py++)
		for (let px = -9; px <= 9; px++) {
			const letter = VACUUM[Math.round(-px * s + py * c) + 6]?.[Math.round(px * c + py * s) + 6];
			if (letter && letter !== '.') dot(px, py, gold && letter === 'r' ? '#ffc928' : COLORS[letter]);
		}
	if (!push) return;
	for (let i = 0; i < 6; i++) {
		const [fx, fy] = [((i * 7) % 5) - 2, 8 + ((i * 3) % 6)];
		dot(Math.round(fx * c - fy * s), Math.round(fx * s + fy * c), i % 2 ? '#8fe8ff' : '#ffffff');
	}
}

const SOCK = ['..rrrrrr....', '..wwwwww....', '..rrrrrr....', '..wwwwww....', '..wkwkww....', '..wkwkww....', '..wwwwwww...', '..wwwwwwwww.', '..wwwwwwwwrr', '...wwwwwwwrr', '....wwwwwrr.'];
const SOCK_COLORS = { r: '#39d98a', w: '#f4efdc', k: '#14101f' };
export function drawSock(g, x, y, { small = false, left = false } = {}) {
	const rows = small ? SOCK.filter((_, i) => i % 3 !== 1).map((r) => [...r].filter((_, i) => i % 3 !== 1).join('')) : SOCK;
	const w = rows[0].length;
	pixels(g, left ? rows.map((r) => [...r].reverse().join('')) : rows, SOCK_COLORS, Math.round(x - w / 2), Math.round(y - rows.length / 2));
}
export const drawButton = (g, x, y) => pixels(g, ['.bbb.', 'bkbkb', 'bbbbb', 'bkbkb', '.bbb.'], { b: '#ff9434', k: '#5a2c08' }, Math.round(x) - 2, Math.round(y) - 2);
