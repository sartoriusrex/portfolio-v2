// Cheese Feud, the pictures: an old town in the evening, with mountains, chimneys and lit windows,
// two raccoons, and cheese. All our own.

import { pixels } from './moonlit-larder-art.js';

const RACCOON = [
	'..gg......gg...',
	'..gdg....gdg...',
	'..ggggggggggg..',
	'.gggwwggwwgggg.',
	'.gkkkkggkkkkgg.',
	'.gkwekggkwekgg.',
	'..kkkkwwkkkkg..',
	'...wwwnnwwwg...',
	'....wwwwwwg....',
	'...gggggggggg..',
	'..gggllllgggg..',
	'..kggllllggkg..',
	'...ggllllggg...',
	'...kkg..gkk....',
];
const UP = RACCOON.map((r, i) => (i === 7 ? '...wwwnnwwwg.k.' : i === 8 ? '....wwwwwwg.gg.' : i === 9 ? '...ggggggggggg.' : i === 11 ? '..kggllllgg....' : r));
const FUR = { g: '#8b8fa0', d: '#4a4c5c', w: '#f0eee4', k: '#24222e', e: '#24222e', n: '#1a1420', l: '#c0c2cc' };
/** Its middle at (x, y). left: looks to the left. scarf: its color. up: a paw in the air. */
export function drawRaccoon(g, x, y, { left = false, scarf = '#e0384a', up = false, sad = false, gold = false, spin = 0 } = {}) {
	const flip = (/** @type {string[]} */ rows) => (left ? rows.map((r) => [...r].reverse().join('')) : rows);
	g.save();
	g.translate(Math.round(x), Math.round(y));
	if (spin) g.rotate(spin);
	const colors = gold ? { ...FUR, g: '#e8b030', l: '#ffe58a', d: '#9a6a10' } : FUR;
	// The tail, with rings.
	for (let i = 0; i < 5; i++) {
		g.fillStyle = i % 2 ? colors.d : colors.g;
		g.fillRect(left ? 6 + i : -8 - i, 3 - i * 2, 3, 3);
	}
	pixels(g, flip(up ? UP : RACCOON), { ...colors, ...(sad && { e: '#f0eee4' }) }, -7, -7);
	g.fillStyle = scarf;
	g.fillRect(-4, 1, 9, 2);
	g.fillRect(left ? 3 : -4, 3, 2, 4);
	g.restore();
}

const WHEEL = ['..yyyy..', '.yyyyyy.', 'yyoyyyyy', 'yyyyyoyy', 'yyyoyyyy', 'yoyyyyrr', '.yyyyrr.', '..yyrr..'];
export function drawWheel(g, x, y, { a = 0, size = 1, gold = true } = {}) {
	g.save();
	g.translate(Math.round(x), Math.round(y));
	g.rotate((Math.round(a / (Math.PI / 4)) * Math.PI) / 4);
	g.scale(size, size);
	pixels(g, WHEEL, gold ? { y: '#ffd84a', o: '#c98a18', r: '#d8483a' } : { y: '#f0e2b0', o: '#a89a60', r: '#5a8a4a' }, -4, -4);
	g.restore();
}

const SKIES = [
	['#231a4a', '#45256a', '#7a3474', '#b84a6a', '#e87a58', '#f8b060'],
	['#101c3c', '#1c3458', '#2c5470', '#4a7c84', '#86a88c', '#d8cc90'],
	['#1c1030', '#381a48', '#5c2858', '#8c3c5c', '#c05c58', '#e89058'],
	['#0c1430', '#182450', '#2a3870', '#465090', '#7470a8', '#b494b8'],
];
/** Six bands of sky that melt into each other the old way, stars, and the Alps. */
export function drawSky(g, w, h, town = 1) {
	const sky = SKIES[(town - 1) % SKIES.length];
	const band = Math.ceil((h * 0.8) / sky.length);
	g.fillStyle = sky[5];
	g.fillRect(0, 0, w, h);
	sky.forEach((c, i) => {
		g.fillStyle = c;
		g.fillRect(0, i * band, w, band);
		const next = sky[i + 1];
		if (!next) return;
		g.fillStyle = next;
		for (let y = 0; y < 8; y++) for (let x = y % 2; x < w; x += y < 4 ? 4 : 2) g.fillRect(x, (i + 1) * band - 8 + y, 1, 1);
	});
	g.fillStyle = '#e8e4ff';
	for (let i = 0; i < 34; i++) g.fillRect((i * 83 + town * 41) % w, (i * 37 + town * 13) % 62, 1, 1);
	for (const [color, base, tall, step] of [['#4a4a78', 118, 46, 47], ['#33335a', 140, 34, 31]])
		for (let x = 0; x < w; x++) {
			const at = x + town * 53;
			const peak = 1 - Math.abs(((at % step) / step) * 2 - 1);
			const top = Math.round(base - tall * peak * (0.6 + 0.4 * Math.sin(Math.floor(at / step) * 2.3)) - Math.sin(at / 3) * 1.5);
			g.fillStyle = /** @type {string} */ (color);
			g.fillRect(x, top, 1, h - top);
			if (step === 47 && top < 92) {
				g.fillStyle = '#d8d8f0';
				g.fillRect(x, top, 1, Math.min(9, 92 - top) - (x % 3));
			}
		}
}

const WALLS = [
	['#d8c49a', '#b89c6c', '#7a4a2c'],
	['#c88a6a', '#a0644a', '#5a2c24'],
	['#a8b0a0', '#7c8878', '#3c4c44'],
	['#d0a850', '#a87c34', '#6a4420'],
	['#9a8cb0', '#706488', '#40365a'],
];
/** One house: flat roof with a rim, shutters, some of the lights on, half-timbering on every other one. */
export function drawHouse(g, b, h) {
	const [wall, shade, beam] = WALLS[b.look % WALLS.length];
	const tall = h - b.top;
	const box = (/** @type {string} */ c, x, y, w, hh) => {
		g.fillStyle = c;
		g.fillRect(b.x + x, b.top + y, w, hh);
	};
	box(wall, 0, 0, b.w, tall);
	box(shade, b.w - 3, 0, 3, tall);
	if (b.look % 2) {
		for (let y = 20; y < tall; y += 22) box(beam, 0, y, b.w, 2);
		box(beam, 0, 0, 2, tall);
	}
	const n = Math.max(1, Math.floor((b.w - 6) / 13));
	const gap = (b.w - n * 6) / (n + 1);
	for (let y = 8, row = 0; y < tall - 8; y += 22, row++)
		for (let i = 0; i < n; i++) {
			const x = Math.round(gap + i * (gap + 6));
			const lit = (b.look * 7 + row * 5 + i * 3) % 4 !== 0;
			box(['#3a7a5a', '#a83a3a', '#3a5a9a'][b.look % 3], x - 2, y, 10, 9);
			box(lit ? '#ffe28a' : '#2a2440', x, y, 6, 9);
			box(beam, x, y + 4, 6, 1);
			if ((b.look + i + row) % 3 === 0) {
				// Geraniums.
				box('#3a8a4a', x - 2, y + 9, 10, 1);
				box('#e84a5a', x - 1, y + 8, 2, 1);
				box('#e84a5a', x + 4, y + 8, 2, 1);
			}
		}
	box('#8a3c30', 0, 0, b.w, 3);
	box('#5c241e', 0, 3, b.w, 1);
}
/** Where a house has its chimney, or null. */
export const chimneyOf = (b) => (b.look % 3 === 0 ? null : { x: b.x + (b.look % 2 ? 4 : b.w - 8), y: b.top - 7 });
export function drawChimney(g, c) {
	g.fillStyle = '#6a3a30';
	g.fillRect(c.x, c.y, 5, 7);
	g.fillStyle = '#3c201c';
	g.fillRect(c.x - 1, c.y, 7, 2);
}
