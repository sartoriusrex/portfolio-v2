// Dirt Cheap, the pictures: a mole with a straw hat, slugs, chili beetles, potatoes and earth.
// Also used by the cabinet in the arcade (sticky-carpet-tokens.js). All our own.

import { pixels } from './moonlit-larder-art.js';

const T = 16;
const DARK = '#1c1020'; // inside a tunnel
const box = (g, color, x, y, w, h) => {
	g.fillStyle = color;
	g.fillRect(x, y, w, h);
};
const mirror = (/** @type {string[]} */ rows) => rows.map((r) => [...r].reverse().join(''));

const FUR = { b: '#9a90c8', d: '#6a6098', l: '#d8d0f0', k: '#1a1026', p: '#ff9ec4', y: '#ffd84a', r: '#e0403a', w: '#ffffff' };
const SIDE = ['....yyyyyy......', '....rrrrrr......', '..yyyyyyyyyy....', '...bbbbbbbb.....', '...bbbbwwwbb....', '...bbbbwkwbbpp..', '..bbbbbwwwbbpp..', '..bbbbbbbbbbb...', '..bbbbllllb.....', '..dbbblllpppp...', '..dbbbllllpp....', '..dbbbllllb.....', '...dbbbbbbb.....', '...ddbbbbb......', '...ppp.ppp......'];
const UP = ['.....yyyyyy.....', '.....yyyyyy.....', '.....rrrrrr.....', '...yyyyyyyyyy...', '.....bbbbbb.....', '.pp.bbbbbbbb.pp.', '.pp.bbbbbbbb.pp.', '.bbbbbbbbbbbbbb.', '...bbbbbbbbbb...', '...bbbbbbbbbb...', '...bbbbbbbbbb...', '...dbbbddbbbd...', '....dbbddbbd....', '....ddbbbbdd....', '....ppp..ppp....'];
const DOWN = ['.....yyyyyy.....', '.....rrrrrr.....', '...yyyyyyyyyy...', '....bbbbbbbb....', '...bwwwbbwwwb...', '...bwkwbbwkwb...', '...bwwwppwwwb...', '...bbbbppbbbb...', '...bbllllllbb...', '...bbllllllbb...', '..ppbllllllbpp..', '..ppbllllllbpp..', '....dbllllbd....', '....ddbbbbdd....', '....ppp..ppp....'];
const MOLE = { up: UP, down: DOWN, right: SIDE, left: mirror(SIDE) };
/** The mole, its middle at (x, y). step: 0 or 1; flat: under a potato */
export function drawMole(g, dir, x, y, { step = 0, gold = false, flat = false, pale = false } = {}) {
	x = Math.round(x - 8);
	y = Math.round(y - 8);
	const colors = { ...FUR, ...(gold && { b: '#ffc93a', d: '#c08a1c', l: '#fff0a8' }), ...(pale && { b: '#ffffff', d: '#d8d0f0' }) };
	if (flat) {
		box(g, FUR.y, x, y + 11, 16, 2);
		box(g, FUR.b, x - 1, y + 13, 18, 3);
		return;
	}
	const rows = step ? [...MOLE[dir].slice(0, 14), dir === 'left' || dir === 'right' ? '.....ppppp......' : '.....ppp.ppp....'] : MOLE[dir];
	pixels(g, rows, colors, x, y + 1);
}

const SLUG = ['..........w..w..', '..........k..k..', '..........g..g..', '..........g..g..', '.........gggggg.', '...gggg.ggggggg.', '..ggdggggggggggg', '.gggggdgggggkkgg', '.gdgggggdgggggg.', 'gggdgggggggggg..', 'oooooooooooooo..'];
const BEETLE = ['......rr.....y.y', '....rrrrrr...y.y', '...rrkrrrkr.hhh.', '..rrrrrrrrrhhhhh', '..rkrrkrrrrhwwhh', '.rrrrrrrrrrhwkhh', '.rrkrrrkrrrhhhhh', '.rrrrrrrrrrhkkh.', '..rrrrrrrrrhhh..', '..yy..yy..yy....', '.yy..yy..yy.....'];
const LEFT = { slug: mirror(SLUG), beetle: mirror(BEETLE) };
/** Slug or beetle, its middle at (x, y). hot: about to spit fire */
export function drawPest(g, kind, x, y, { left = false, step = 0, hot = false } = {}) {
	const rows = left ? LEFT[kind] : kind === 'slug' ? SLUG : BEETLE;
	const colors = kind === 'slug' ? { g: '#8ae05a', d: '#4aa83a', o: '#ffb04a', w: '#ffffff', k: '#1a1026' } : { r: '#ff4a3a', k: '#3a0a18', y: '#ffd84a', h: hot ? '#fff700' : '#ff9a3c', w: '#ffffff' };
	pixels(g, rows, colors, Math.round(x - 8), Math.round(y - 4) - (step ? 1 : 0));
}
/** Somebody on the way through the earth: loose dirt, and two eyes. */
export function drawBump(g, kind, x, y, step, mark) {
	x = Math.round(x);
	y = Math.round(y);
	g.fillStyle = '#f0c080';
	for (const [dx, dy] of step ? [[-6, 3], [-3, -5], [4, 4], [6, -2], [0, 6]] : [[-7, 0], [-4, 5], [3, -6], [6, 3], [1, 5]]) g.fillRect(x + dx, y + dy, 2, 2);
	box(g, DARK, x - 5, y - 3, 10, 7);
	for (const dx of [-4, 1]) {
		box(g, '#ffffff', x + dx, y - 2, 3, 4);
		box(g, kind === 'slug' ? '#1a1026' : '#e0403a', x + dx + 1, y - 1, 2, 2);
	}
	if (mark) frame(g, x - 8, y - 8);
}
export function frame(g, x, y, color = '#ff3b3b') {
	g.strokeStyle = color;
	g.lineWidth = 1;
	g.strokeRect(Math.round(x) + 0.5, Math.round(y) + 0.5, 15, 15);
}

/** A soap bubble, its middle at (x, y). */
export function drawBubble(g, x, y, r) {
	g.fillStyle = 'rgb(160 230 255 / 0.28)';
	g.strokeStyle = '#c8f4ff';
	g.lineWidth = 1;
	g.beginPath();
	g.arc(x, y, r, 0, Math.PI * 2);
	g.fill();
	g.stroke();
	box(g, '#ffffff', Math.round(x - r * 0.5), Math.round(y - r * 0.6), Math.max(1, Math.round(r / 4)), Math.max(1, Math.round(r / 4)));
	if (r > 6) box(g, '#ffb0f0', Math.round(x + r * 0.45), Math.round(y + r * 0.45), 2, 1);
}
/** What the mole blows: a row of small bubbles. len: pixels */
export function drawPuff(g, x, y, [dx, dy], len) {
	for (let d = 8, i = 0; d <= len; d += 6, i++) drawBubble(g, x + dx * d + dy * ((i % 3) - 1) * 2, y + dy * d + dx * ((i % 3) - 1) * 2, 2 + (i % 2) + d / 24);
}

/** Fire from (x, y), len pixels to one side. */
export function drawFire(g, x, y, side, len, step) {
	for (let d = 6; d < len; d += 4) {
		const h = 3 + (d / len) * 6 + ((d / 4 + step) % 2) * 2;
		for (const [color, k] of [['#ff3b1c', 1], ['#ff9500', 0.65], ['#fff0a0', 0.3]]) box(g, color, Math.round(x + side * d - (side < 0 ? 4 : 0)), Math.round(y - (h * k) / 1), 4, Math.max(1, Math.round(h * k * 2)));
	}
}

const POTATO = ['.........g.g....', '..........gg....', '.....bbbbbgb....', '...bbllllbbbbb..', '..bllllbbbbbbbb.', '.blllbbbbbbkkbbd', '.bllbbbbbbbbbbbd', 'bbllbbbbbbbbbbdd', 'bblbbbkkbbbbbbd.', 'bbbbbbbbbbbbbdd.', 'bbbbbbbbbbbbbd..', 'bbbbbbbbbkbbbd..', '.bbkkbbbbbbbdd..', '.bbbbbbbbbbdd...', '..dbbbbbbddd....', '....ddddd.......'];
const SPUD = { b: '#e0b870', l: '#fff0c0', d: '#a87838', k: '#8a5c28', g: '#7ae05a' };
export const drawPotato = (g, x, y) => pixels(g, POTATO, SPUD, Math.round(x), Math.round(y));
/** Mashed. k: 1 to 0 */
export function drawMash(g, x, y, k) {
	g.globalAlpha = Math.max(0, Math.min(1, k * 2));
	for (const [dx, dy, w] of [[-3, 11, 22], [0, 8, 7], [9, 9, 6], [5, 6, 4]]) box(g, dy > 10 ? SPUD.l : SPUD.b, Math.round(x + dx), Math.round(y + dy), w, 4);
	g.globalAlpha = 1;
}
const CARROT = ['...g.g.g....', '....ggg.....', '...ooooo....', '..oohoooo...', '..ohoooooo..', '...ooodoo...', '...oohoo....', '....ooo.....', '....odo.....', '.....o......', '.....o......'];
export const drawCarrot = (g, x, y) => pixels(g, CARROT, { g: '#66e05a', o: '#ffc020', h: '#fff0a0', d: '#d07a10' }, Math.round(x - 5), Math.round(y - 6));

const EARTH = [['#d0903e', '#b87a30', '#e4aa5c'], ['#b8692e', '#9c5424', '#d08444'], ['#944428', '#7a341e', '#b05c38'], ['#6c2c34', '#561f28', '#8a4048']];
/** The grass and the sky above it. */
export function drawTop(g, w) {
	box(g, '#7ac8f4', 0, 0, w, T);
	box(g, '#a8e0ff', 0, 9, w, 3);
	box(g, '#4aa83a', 0, 12, w, 4);
	for (let x = 1; x < w; x += 5) box(g, '#7ad04a', x, 11 - ((x * 7) % 3), 2, 3);
	for (let i = 0; i < 6; i++) box(g, ['#ff9ec4', '#ffffff', '#ffd84a'][i % 3], 34 + ((i * 37) % (w - 40)), 9, 3, 3);
	// The sign from the day it was bought.
	box(g, '#8a5a2c', 9, 8, 2, 7);
	box(g, '#ffffff', 1, 1, 19, 8);
	pixels(g, ['rr.rrr.r..rr.', 'r..r.r.r..r.r', 'rr.r.r.r..r.r', '.r.r.r.r..r.r', 'rr.rrr.rr.rr.'], { r: '#e0403a' }, 4, 3);
}
/** Earth for the cell (x, y), y from 1 on. */
export function drawEarth(g, x, y) {
	const [main, dark, light] = EARTH[Math.min(3, Math.floor((y - 1) / 3))];
	const [px, py] = [x * T, y * T];
	box(g, main, px, py, T, T);
	for (let i = 0; i < 4; i++) {
		const n = (x * 31 + y * 57 + i * 41) % 211;
		box(g, i % 2 ? dark : light, px + (n % 14), py + ((n * 7 + i * 3) % 15), 2 + (n % 2), 1);
	}
}
/** A dug cell and its ways to the right and down. */
export function drawTunnel(g, x, y, east, south) {
	const [px, py] = [x * T, y * T];
	box(g, DARK, px + 2, py + 1, 12, 14);
	box(g, DARK, px + 1, py + 2, 14, 12);
	if (east) box(g, DARK, px + 8, py + 1, 16, 14);
	if (south) box(g, DARK, px + 1, py + 8, 14, 16);
}
/** From the middle of a cell to somebody who is still digging. */
export function drawTrench(g, x0, y0, x1, y1) {
	box(g, DARK, Math.round(Math.min(x0, x1)) - 7, Math.round(Math.min(y0, y1)) - 7, Math.round(Math.abs(x1 - x0)) + 14, Math.round(Math.abs(y1 - y0)) + 14);
}
