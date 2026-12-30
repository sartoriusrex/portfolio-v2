// Hot Water, the pictures: pipes, water that gets hotter, a boiler, crates of rubber ducks, and a
// walrus in a bathtub. All our own.

import { pixels } from './moonlit-larder-art.js';

export const C = 26; // a tile
const M = C / 2;
const box = (g, color, x, y, w, h) => {
	g.fillStyle = color;
	g.fillRect(x, y, w, h);
};
/** @type {Map<string, HTMLCanvasElement>} */
const kept = new Map();
/** Draws a tile once, and from then on only copies it. */
function copy(g, key, x, y, draw) {
	if (!kept.has(key)) {
		const c = document.createElement('canvas');
		c.width = c.height = C;
		draw(c.getContext('2d'));
		kept.set(key, c);
	}
	g.drawImage(kept.get(key), x, y);
}

export const drawFloor = (g, x, y, odd) =>
	copy(g, `floor ${odd}`, x, y, (c) => {
		box(c, '#162430', 0, 0, C, C);
		box(c, odd ? '#22394a' : '#1e3341', 0, 0, C - 1, C - 1);
		box(c, odd ? '#2a4659' : '#25404f', 0, 0, C - 1, 1);
	});

const COPPER = { edge: '#5e2f14', main: '#c9753a', light: '#f4b57a', dark: '#93501f', empty: '#24130c' };
const GOLD = { edge: '#6a4a08', main: '#e8b020', light: '#fff0a0', dark: '#a87a10', empty: '#2c2008' };
/** One arm, from the middle to a side. */
function arm(g, d, ink) {
	g.save();
	g.translate(M, M);
	g.rotate((d * Math.PI) / 2);
	box(g, ink.edge, -6, -M, 12, M);
	box(g, ink.main, -5, -M, 10, M);
	// The light comes from the upper left, whichever way the pipe is turned.
	const lit = d === 0 || d === 1 ? -5 : 3;
	box(g, ink.light, lit, -M, 2, M);
	box(g, ink.dark, lit < 0 ? 3 : -5, -M, 2, M);
	box(g, ink.edge, -7, -M, 14, 4);
	box(g, ink.main, -6, -M, 12, 3);
	box(g, ink.light, lit < 0 ? -6 : 4, -M, 2, 3);
	g.restore();
}
/** A pipe, C x C. kind: the sum of its open sides */
export const drawPipe = (g, x, y, kind, gold = false) =>
	copy(g, `pipe ${kind} ${gold}`, x, y, (c) => {
		if (kind === 15) return drawPipe(c, 0, 0, 10, gold), drawBridge(c, 0, 0, gold);
		const ink = gold ? GOLD : COPPER;
		const ways = [0, 1, 2, 3].filter((d) => kind & (1 << d));
		for (const d of ways) arm(c, d, ink);
		box(c, ink.edge, M - 6, M - 6, 12, 12);
		box(c, ink.main, M - 5, M - 5, 10, 10);
		// The window that shows the water.
		for (const d of ways) glass(c, d, ink.empty);
	});
function glass(g, d, color, from = 0, to = 1) {
	const [a, b] = [Math.round(from * M), Math.round(to * M)];
	if (b <= a) return;
	// from: at the side, to: towards the middle
	if (d === 0) box(g, color, M - 2, a, 4, b - a + (to === 1 ? 2 : 0));
	else if (d === 2) box(g, color, M - 2, C - b - (to === 1 ? 2 : 0), 4, b - a + (to === 1 ? 2 : 0));
	else if (d === 3) box(g, color, a, M - 2, b - a + (to === 1 ? 2 : 0), 4);
	else box(g, color, C - b - (to === 1 ? 2 : 0), M - 2, b - a + (to === 1 ? 2 : 0), 4);
}
/** Cold is blue, hot is red. k: 0 to 1 */
export function waterColor(k) {
	const stops = [[70, 170, 255], [150, 110, 255], [255, 90, 120], [255, 110, 40]];
	const at = Math.max(0, Math.min(0.999, k)) * 3;
	const [a, b] = [stops[Math.floor(at)], stops[Math.floor(at) + 1]];
	return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * (at % 1))).join(' ')})`;
}
/** The water in a pipe at (x, y), from one side to another; k: how far, 0 to 1. from: -1 comes out of the boiler */
export function drawWater(g, x, y, from, to, k, color) {
	g.save();
	g.translate(x, y);
	if (from >= 0) glass(g, from, color, 0, Math.min(1, k * 2));
	if (from < 0) glass(g, to, color, 0, 0.23);
	else if (k > 0.5) glass(g, to, color, 1 - (k - 0.5) * 2, 1);
	g.restore();
}

/** The boiler, with its pipe to one side. lit: the flame, 0 or 1 */
export function drawBoiler(g, x, y, kind, lit) {
	copy(g, `boiler ${kind}`, x, y, (c) => {
		for (const d of [0, 1, 2, 3]) if (kind & (1 << d)) arm(c, d, COPPER), glass(c, d, COPPER.empty);
		box(c, '#3a0c10', 3, 3, 20, 20);
		box(c, '#d03a3a', 4, 4, 18, 18);
		box(c, '#ff7a6a', 4, 4, 18, 2);
		box(c, '#ff7a6a', 4, 4, 2, 18);
		box(c, '#8c1c24', 20, 5, 2, 17);
		box(c, '#8c1c24', 5, 20, 17, 2);
		for (const [a, b] of [[6, 7], [18, 7], [6, 18], [18, 18]]) box(c, '#ffd0b0', a, b, 1, 1);
		box(c, '#1c0c10', 8, 10, 10, 9);
	});
	pixels(g, lit ? ['...y....', '..yy.y..', '.yoyyy..', '.yoooyy.', 'yorrooy.', 'yorrroy.', '.orrro..'] : ['....y...', '..y.yy..', '..yyyoy.', '.yyoooy.', '.yoorroy', '.yorrroy', '..orrro.'], { y: '#ffe25a', o: '#ff9a2a', r: '#ff4a2a' }, x + 9, y + 11);
}
/** A crate of rubber ducks. Nothing goes through there. */
export const drawCrate = (g, x, y) =>
	copy(g, 'crate', x, y, (c) => {
		box(c, '#3a2412', 1, 1, 24, 24);
		box(c, '#a87440', 2, 2, 22, 22);
		for (const a of [2, 10, 18]) box(c, '#8a5a2e', 2, a + 5, 22, 1);
		box(c, '#c89058', 2, 2, 22, 2);
		box(c, '#c89058', 2, 2, 2, 22);
		box(c, '#7a4e26', 22, 3, 2, 21);
		pixels(c, ['....yyy...', '...yykyy..', '...yyyyoo.', '....yyy...', 'y..yyyyy..', 'yyyyyyyyy.', 'yyddddyyy.', '.yyyyyyy..'], { y: '#ffd93a', k: '#201410', o: '#ff8a2a', d: '#e0b020' }, 8, 9);
	});

const WALRUS = {
	waits: ['......bbbbbbbb......', '....bbbbbbbbbbbb....', '...bbbbbbbbbbbbbb...', '...bdddbbbbbbdddb...', '...bbkkbbbbbbkkbb...', '...bbbbbbnnbbbbbb...', '..bbwwwwwnnwwwwwbb..', '..bwwdwdwwwwdwdwwb..', '..bwwwwwwwwwwwwwwb..', '...bwdwdwwwwdwdwb...', '....bttbmmmmbttb....', '.....tt......tt.....', '.....tt......tt.....'],
	happy: ['......bbbbbbbb......', '....bbbbbbbbbbbb....', '...bbbbbbbbbbbbbb...', '...bbkkbbbbbbkkbb...', '...bkbbkbbbbkbbkb...', '...pppbbbnnbbbppp...', '..bbwwwwwnnwwwwwbb..', '..bwwdwdwwwwdwdwwb..', '..bwwwwwwwwwwwwwwb..', '...bwdwdmmmmdwdwb...', '....bttbmrrmbttb....', '.....tt......tt.....', '.....tt......tt.....'],
	cold: ['......bbbbbbbb......', '....bbbbbbbbbbbb....', '...bbddbbbbbbddbb...', '...bbbddbbbbddbbb...', '...bbkkbbbbbbkkbb...', '...bbbbbbnnbbbbbb...', '..bbwwwwwnnwwwwwbb..', '..bwwdwdwwwwdwdwwb..', '..bwwwwwwwwwwwwwwb..', '...bwdwmkmkmkwdwb...', '....bttbkmkmbttb....', '.....tt......tt.....', '.....tt......tt.....'],
};
const HIDE = { b: '#a8705c', d: '#6e4438', w: '#e8c4a8', n: '#3a2028', k: '#1a1018', t: '#fffbe8', m: '#6a3038', r: '#ff7a8a', p: '#ff9a8a' };
/** The walrus in its tub. mood: 'waits', 'happy' or 'cold'; up: pixels, when it's impatient */
export function drawTub(g, x, y, { mood = 'waits', up = 0, gold = false } = {}) {
	pixels(g, WALRUS[mood], mood === 'cold' ? { ...HIDE, b: '#6f8fc0', d: '#40587e', w: '#c8dcf4' } : gold ? { ...HIDE, b: '#d8a030', d: '#8a6010' } : HIDE, x + 3, y + 1 - up);
	box(g, '#5a7088', x + 1, y + 14, 24, 10);
	box(g, '#f4f8ff', x + 1, y + 14, 24, 3);
	box(g, '#dce6f2', x + 2, y + 17, 22, 5);
	box(g, '#b4c4d8', x + 3, y + 21, 20, 2);
	for (const a of [4, 19]) box(g, '#e8b83a', x + a, y + 23, 3, 2);
	// The tusks hang over the edge.
	for (const a of [8, 16]) box(g, '#fffbe8', x + a, y + 13 - up, 2, 4);
}

/** Water on the floor. k: 0 to 1 */
export function drawPuddle(g, x, y, k, color) {
	g.fillStyle = color;
	for (const [dx, dy, r] of [[0, 0, 15], [-13, 5, 9], [12, -5, 10], [6, 11, 8], [-6, -11, 7]]) {
		g.beginPath();
		g.ellipse(Math.round(x + dx * k), Math.round(y + dy * k), r * k, r * k * 0.8, 0, 0, Math.PI * 2);
		g.fill();
	}
}
/** A wrench, 9 x 9. */
export const drawWrench = (g, x, y) => pixels(g, ['.ss...ss.', 'ss.....ss', 'ss.....ss', 'sss...sss', '.sssssss.', '...sss...', '...sdd...', '...sdd...', '...sss...'], { s: '#d8e0ee', d: '#e04a4a' }, x, y);
export const drawDrop = (g, x, y, color) => pixels(g, ['..c..', '..c..', '.ccc.', '.cwc.', 'cwccc', 'ccccc', '.ccc.'], { c: color, w: '#ffffff' }, x, y);
/** An arrow across one side of the tile at (x, y), into it or out of it. */
export function drawArrow(g, x, y, side, into, color) {
	g.save();
	g.translate(x + M, y + M);
	// Drawn at the upper side, pointing up; turned from there.
	g.rotate((side * Math.PI) / 2);
	g.translate(0, -M + 1);
	if (into) g.scale(1, -1);
	for (const [ink, more] of [['#0c141c', 1], [color, 0]]) {
		g.fillStyle = ink;
		for (let i = 0; i < 5; i++) g.fillRect(-i - 0.5 - more, i - 3 - more, 2 * i + 1 + 2 * more, 1 + 2 * more);
	}
	g.restore();
}
/** Two pipes that cross: the one from top to bottom, on its way over the other one, and its shadow. */
export function drawBridge(g, x, y, gold = false) {
	box(g, 'rgb(8 14 20 / 0.75)', x + M - 10, y + M - 7, 20, 14);
	drawPipe(g, x, y, 5, gold);
}
/** A small flame, 8 x 7. */
export const drawFlame = (g, x, y, lit) => pixels(g, ['...y....', '..yy.y..', '.yoyyy..', '.yoooyy.', 'yorrooy.', 'yorrroy.', '.orrro..'], lit ? { y: '#ffe25a', o: '#ff9a2a', r: '#ff4a2a' } : { y: '#5a6c7a', o: '#44545f', r: '#33414b' }, x, y);
