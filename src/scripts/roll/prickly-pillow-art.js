// Pillow Fort, the pictures: a hedgehog, pillows, a trampoline, a cat on a clothesline, and what
// falls out of pillows. Also on the TV of Channel 3 (woodgrain-channel-three.js). All our own.

import { pixels } from './moonlit-larder-art.js';

const box = (g, color, x, y, w, h) => {
	g.fillStyle = color;
	g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
};

/** The game's canvas has three pixels for every one here: what flies may stop at each of them. */
export const third = (/** @type {number} */ v) => Math.round(v * 3) / 3;
/** @type {Map<string, HTMLCanvasElement>} */
const kept = new Map();
/** Draws something once, and from then on only copies it. */
function copy(g, key, w, h, x, y, draw) {
	if (!kept.has(key)) {
		const c = document.createElement('canvas');
		c.width = w;
		c.height = h;
		draw(c.getContext('2d'));
		kept.set(key, c);
	}
	g.drawImage(kept.get(key), third(x), third(y));
}

/** The wall behind it all, w x h. n: which fort, for the color */
export const drawWall = (g, w, h, n = 1) => copy(g, `wall ${w} ${(n - 1) % 4}`, w, h, 0, 0, (c) => wall(c, w, h, n));
function wall(g, w, h, n) {
	const [main, stripe, dot] = [['#2b2440', '#322a4a', '#40365e'], ['#1f3038', '#263a43', '#33505a'], ['#38232e', '#432b38', '#5a3a4a'], ['#2c3222', '#353c2a', '#495239']][(n - 1) % 4];
	box(g, main, 0, 0, w, h);
	for (let x = 0; x < w; x += 20) box(g, stripe, x, 0, 10, h);
	for (let y = 14; y < h - 12; y += 26) for (let x = 4; x < w; x += 20) for (const [dx, dy] of [[0, 1], [1, 0], [2, 1], [1, 2]]) box(g, dot, x + dx, y + dy + ((x / 20) % 2) * 13, 1, 1);
	box(g, '#5a3a22', 0, h - 9, w, 9);
	box(g, '#7a5230', 0, h - 9, w, 1);
	for (let x = 13; x < w; x += 44) box(g, '#432a18', x, h - 8, 1, 8);
}

/** Main, light, dark: by row, from the bottom of the fort up. */
const CLOTH = [['#5ac8b0', '#a4f0dc', '#2f8a78'], ['#8ad05a', '#ccf5a0', '#558f30'], ['#ffd05a', '#fff0b0', '#c08a20'], ['#ff9a5a', '#ffd0a8', '#b85a28'], ['#ff7a9a', '#ffc4d4', '#b83e62'], ['#b48aff', '#e0ccff', '#7450c0'], ['#6ab0ff', '#c0e0ff', '#3570b8']];
export const clothOf = (/** @type {number} */ row) => CLOTH[(row - 1) % CLOTH.length];
/** A pillow, 20 x 10. firm: needs two hits; mark: something is in it */
export const drawPillow = (g, x, y, row, { firm = false, mark = false } = {}) => copy(g, `pillow ${(row - 1) % CLOTH.length} ${firm} ${mark}`, 20, 10, x, y, (c) => pillow(c, 0, 0, row, firm, mark));
function pillow(g, x, y, row, firm, mark) {
	const [main, light, dark] = clothOf(row);
	box(g, dark, x + 1, y + 1, 18, 9);
	box(g, main, x + 1, y + 1, 17, 7);
	for (const [cx, cy] of [[0, 0], [18, 0], [0, 7], [18, 7]]) box(g, main, x + cx, y + cy, 2, 2);
	box(g, light, x + 3, y + 1, 13, 1);
	box(g, light, x + 2, y + 2, 1, 4);
	if (firm) {
		// Quilted.
		for (let i = 0; i < 16; i++) {
			const k = Math.abs((i % 6) - 3);
			box(g, dark, x + 2 + i, y + 2 + k, 1, 1);
			box(g, dark, x + 2 + i, y + 7 - k, 1, 1);
		}
		box(g, '#ffffff', x + 1, y + 8, 18, 1);
	} else {
		box(g, dark, x + 9, y + 4, 2, 1);
		box(g, light, x + 9, y + 5, 2, 1);
	}
	if (mark) {
		g.strokeStyle = '#ffffff';
		g.lineWidth = 1;
		g.strokeRect(x + 1.5, y + 1.5, 17, 7);
	}
}
/** A wooden trunk, 20 x 10. */
export const drawTrunk = (g, x, y) => copy(g, 'trunk', 20, 10, x, y, (c) => trunk(c, 0, 0));
function trunk(g, x, y) {
	box(g, '#3a2010', x, y, 20, 10);
	box(g, '#8a5a30', x + 1, y + 1, 18, 8);
	box(g, '#b07c48', x + 1, y + 1, 18, 1);
	box(g, '#5c3a1c', x + 1, y + 4, 18, 1);
	for (const bx of [3, 15]) box(g, '#c8b070', x + bx, y, 2, 10);
	box(g, '#ffe08a', x + 9, y + 3, 2, 3);
}

const HOG = ['...s.s.s...', '.s.ddddd.s.', '..ddsdsdds.', 'sddddddddd.', '.dsddddffks', 'sddddddfffn', '.dsddddfff.', 'sddddddfff.', '..ddsddfd.s', '.s.ddddd.s.', '...s.s.s...'];
const FUR = { s: '#f4e0c0', d: '#8a5230', f: '#ffd8a8', k: '#1a1026', n: '#1a1026' };
/** @type {Map<string, HTMLCanvasElement>} */
const hogs = new Map();
/** The hedgehog, 11 x 11, its middle at (x, y). turn: quarter turns; look: '', 'gold' or 'hot' */
export function drawHog(g, x, y, turn = 0, look = '') {
	const key = `${((turn % 4) + 4) % 4}${look}`;
	if (!hogs.has(key)) {
		const c = document.createElement('canvas');
		c.width = c.height = 11;
		const h = c.getContext('2d');
		h.translate(5.5, 5.5);
		h.rotate((turn * Math.PI) / 2);
		h.translate(-5.5, -5.5);
		pixels(h, HOG, { ...FUR, ...(look === 'gold' && { d: '#e0a020', s: '#fff4b0' }), ...(look === 'hot' && { d: '#e03a1c', s: '#ffd84a' }) }, 0, 0);
		hogs.set(key, c);
	}
	g.drawImage(hogs.get(key), third(x - 5.5), third(y - 5.5));
}

/** The trampoline, its middle at x, its cloth at y. dip: 0 to 1; honey: sticky */
export function drawTrampoline(g, x, y, wide, { dip = 0, honey = false, gold = false } = {}) {
	const x0 = 0;
	const w = Math.round(wide);
	g.save();
	g.translate(third(x - wide / 2), 0);
	for (const lx of [x0 + 3, x0 + w - 5]) {
		box(g, '#8a90a8', lx, y + 3, 2, 9);
		box(g, '#c8d0e4', lx, y + 3, 1, 9);
	}
	const sag = Math.round(dip * 3);
	box(g, honey ? '#ffb020' : '#2a50c0', x0 + 2, y + 1, w - 4, 2);
	if (sag) box(g, honey ? '#ffb020' : '#2a50c0', x0 + w * 0.25, y + 2, w * 0.5, 1 + sag);
	box(g, honey ? '#ffe080' : gold ? '#ffe25a' : '#7ab0ff', x0 + 2, y, sag ? w * 0.22 : w - 4, 1);
	if (sag) box(g, honey ? '#ffe080' : '#7ab0ff', x0 + w * 0.78, y, w * 0.2, 1);
	for (const ex of [x0, x0 + w - 4]) {
		box(g, gold ? '#ffd84a' : '#ff5a6a', ex, y - 1, 4, 5);
		box(g, '#ffffff', ex + 1, y - 1, 2, 1);
	}
	if (honey) for (let i = 6; i < w - 6; i += 9) box(g, '#ffb020', x0 + i, y + 3, 2, 2 + (i % 3));
	g.restore();
}

const CAT = [['.....................b.b.', 'bb...................bbb.', '.bb.................bkbkb', '..bb..bbbbbbbbbbbbb.bbnbb', '...bbbbdbbbdbbbdbbbbbbbb.', '....bbbdbbbdbbbdbbbbbb...', '....bbbbbbbbbbbbbbbbb....', '....bb.bb......bb.bb.....', '....b...b......b...b.....']];
CAT.push([...CAT[0].slice(0, 7), '.....bbb.......bbb......', '.....b.b.......b.b......']);
/** The cat, its paws on the line at (x, y). */
export const drawCat = (g, x, y, left, step) => copy(g, `cat ${left} ${step}`, 26, 10, x - 12, y - 9, (c) => cat(c, 12, 9, left, step));
function cat(g, x, y, left, step) {
	const rows = left ? CAT[step].map((r) => [...r.padEnd(25, '.')].reverse().join('')) : CAT[step];
	pixels(g, rows, { b: '#ffa04a', d: '#c86a20', k: '#1a1026', n: '#ff6f9f' }, Math.round(x - 12), Math.round(y - 9));
}
export function drawLine(g, w, y) {
	box(g, '#a8a0c0', 0, y, w, 1);
	for (const [x, c] of [[24, '#ff7a9a'], [27, '#ff7a9a'], [w - 40, '#7ab0ff']]) box(g, c, x, y - 1, 1, 3);
}

/** What falls out of a pillow, 12 x 12, the middle at (x, y). @type {Record<string, string[]>} */
const THINGS = {
	wide: ['............', '..r......r..', '.rr......rr.', 'rrrrrrrrrrrr', 'rrrrrrrrrrrr', '.rr......rr.', '..r......r..', '............'],
	twins: ['.sss....sss.', 'sdddsssddds.', 'sddffsddffs.', 'sddkfsddkfs.', 'sddffsddffs.', '.sss....sss.'],
	tea: ['...s..s.....', '..s..s......', '............', '.wwwwwwww...', '.wttttttwww.', '.wwwwwwww.w.', '.wwwwwwwwww.', '..wwwwww....', '.pppppppp...'],
	honey: ['..bbbbbbbb..', '..bbbbbbbb..', '.yyyyyyyyyy.', 'yyywwwwwwyyy', 'yyywhhhhwyyy', 'yyywwwwwwyyy', 'yyyyyyyyyyyy', '.yyyyyyyyyy.'],
	biscuit: ['..cccccccc..', '.ccccccccccc', 'cckccckccckc', 'cccccccccccc', 'cckccckccckc', 'cccccccccccc', 'cckccckccckc', '.cccccccccc.'],
	iron: ['....kkkkk...', '...k.....k..', '...k.....k..', '..iiiiiiiii.', '.iiiiiiiiii.', 'iiiiiiiiiii.', 'ooooooooooo.', '..o..o..o...'],
};
const INK = { r: '#5ae070', s: '#f4e0c0', d: '#8a5230', f: '#ffd8a8', k: '#1a1026', w: '#ffffff', t: '#c87a3a', p: '#7ab0ff', b: '#c08040', y: '#ffc030', h: '#e08a10', c: '#e8b060', i: '#c8d0e4', o: '#ff4a1c' };
export const drawThing = (g, what, x, y) => copy(g, what, 20, 20, x - 10, y - 10, (c) => thing(c, what, 10, 10));
function thing(g, what, x, y) {
	const rows = THINGS[what];
	g.fillStyle = what === 'iron' ? 'rgb(255 70 30 / 0.3)' : 'rgb(255 255 255 / 0.18)';
	g.beginPath();
	g.arc(Math.round(x), Math.round(y), 9, 0, Math.PI * 2);
	g.fill();
	pixels(g, rows, { ...INK, ...(what === 'biscuit' && { k: '#a8702a' }), ...(what === 'iron' && { k: '#4a4a6a' }) }, Math.round(x - 6), Math.round(y - rows.length / 2));
}
