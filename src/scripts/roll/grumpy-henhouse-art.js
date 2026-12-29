// Rotten Eggs, the pictures: a hen, those who like hens, hay, posts, eggs and stink. All our own.
// Everything is 16 x 16 pixels, its middle at (x, y).

import { pixels } from './moonlit-larder-art.js';

const HEN = [
	'.........rr.....',
	'........rrrr....',
	'........wwww....',
	'w......wwwkwyy..',
	'ww.....wwwwwyyy.',
	'www...wwwwwwr...',
	'wwwwwwwwwwwwr...',
	'wwwwsswwwwww....',
	'.wwssssswwww....',
	'.wwwsssswwww....',
	'..wwwwwwwww.....',
	'...wwwwwww......',
];
const WEASEL = [
	'................',
	'................',
	'................',
	'..........b..b..',
	'.........bbbbb..',
	'.........bkbbkb.',
	'b........bbbbbn.',
	'bb......bbbccc..',
	'.bbbbbbbbbbcc...',
	'.bbbbbbbbbccc...',
	'..bbbbbbbccc....',
	'..bb.....bb.....',
	'..b......b......',
];
const FOX = [
	'................',
	'.........o...o..',
	'.........oo.oo..',
	'.........ooooo..',
	'cc......ookook..',
	'cooo....ooooooo.',
	'.oooo..ooowwwwk.',
	'..oooooooowww...',
	'...ooooooooww...',
	'...oooooooow....',
	'...ooooooooo....',
	'...kk.....kk....',
	'...k......k.....',
];
const BADGER = [
	'................',
	'................',
	'.........gg.gg..',
	'........wwwwwww.',
	'..gggggwkkwwkkw.',
	'.ggggggwkewwekw.',
	'gggggggwkkwwkkw.',
	'gggggggwwwwwwww.',
	'ggggggggwwwnnw..',
	'gggggggggwwww...',
	'.kkkkkkkkkkk....',
	'.kkk....kkk.....',
	'.kk......kk.....',
];
const COATS = {
	weasel: { b: '#b8743a', c: '#f4e4c4', k: '#1a1018', n: '#1a1018' },
	fox: { o: '#e8642a', w: '#fff2e0', c: '#fff2e0', k: '#2a1420' },
	badger: { g: '#8a8e9c', w: '#f2f2f2', k: '#24222e', e: '#ffffff', n: '#1a1018' },
};
const ROWS = { weasel: WEASEL, fox: FOX, badger: BADGER };
const flip = (/** @type {string[]} */ rows, /** @type {boolean} */ left) => (left ? rows.map((r) => [...r].reverse().join('')) : rows);

/** step: 0 or 1, which foot is up. */
export function drawHen(g, x, y, { left = false, step = 0, gold = false, sad = false } = {}) {
	x = Math.round(x);
	y = Math.round(y);
	g.fillStyle = '#f0a020';
	const [a, b] = left ? [1, -3] : [-2, 2];
	g.fillRect(x + a, y + 4, 1, 3 - step);
	g.fillRect(x + b, y + 4, 1, 2 + step);
	g.fillRect(x + a - Number(left), y + 6 - step, 2, 1);
	g.fillRect(x + b - Number(left), y + 5 + step, 2, 1);
	pixels(g, flip(HEN, left), { w: gold ? '#ffe070' : '#fffaf0', s: gold ? '#d8a020' : '#d8ccc0', r: '#e0384a', y: '#f0a020', k: sad ? '#e0384a' : '#1a1018' }, x - 8, y - 8);
}
export function drawFoe(g, kind, x, y, { left = false, step = 0 } = {}) {
	pixels(g, flip(ROWS[kind], left), COATS[kind], Math.round(x) - 8, Math.round(y) - 7 - step);
}

export function drawGrass(g, x, y, i) {
	g.fillStyle = i % 2 ? '#5a9a46' : '#64a64e';
	g.fillRect(x, y, 16, 16);
	g.fillStyle = '#4a8438';
	for (let k = 0; k < 2; k++) g.fillRect(x + ((i * 7 + k * 9) % 13) + 1, y + ((i * 5 + k * 6) % 12) + 2, 1, 2);
}
/** A tree stump: nothing gets through. */
export function drawPost(g, x, y) {
	const box = (/** @type {string} */ c, a, b, w, h) => {
		g.fillStyle = c;
		g.fillRect(x + a, y + b, w, h);
	};
	box('#3c6e30', 1, 12, 15, 4);
	box('#5a3a24', 1, 4, 14, 11);
	box('#7a5234', 2, 4, 3, 10);
	box('#442a1a', 11, 5, 3, 10);
	box('#c89a62', 2, 1, 12, 6);
	box('#c89a62', 1, 2, 14, 4);
	box('#9a6e3e', 4, 2, 8, 4);
	box('#c89a62', 5, 3, 6, 2);
	box('#7a5234', 7, 3, 2, 1);
}
export function drawHay(g, x, y, i) {
	const box = (/** @type {string} */ c, a, b, w, h) => {
		g.fillStyle = c;
		g.fillRect(x + a, y + b, w, h);
	};
	box('#9a7020', 0, 2, 16, 14);
	box('#e0b040', 0, 1, 16, 12);
	box('#f4d070', 0, 1, 16, 2);
	for (let k = 0; k < 7; k++) box(k % 2 ? '#c08c2c' : '#f4d070', (i * 5 + k * 7) % 13, 4 + ((i * 3 + k * 4) % 8), 3, 1);
	box('#a83a3a', 4, 1, 1, 12);
	box('#a83a3a', 11, 1, 1, 12);
}
/** The way out: a hatch in the ground. */
export function drawHatch(g, x, y, open) {
	g.fillStyle = '#3a2414';
	g.fillRect(x + 1, y + 1, 14, 14);
	g.fillStyle = open ? '#0c0810' : '#8a5a34';
	g.fillRect(x + 2, y + 2, 12, 12);
	g.fillStyle = open ? '#ffe070' : '#5a3a20';
	if (open) for (let k = 0; k < 3; k++) g.fillRect(x + 5, y + 4 + k * 3, 6, 1);
	else {
		g.fillRect(x + 6, y + 2, 1, 12);
		g.fillRect(x + 10, y + 2, 1, 12);
		g.fillStyle = '#d0d0d8';
		g.fillRect(x + 3, y + 7, 2, 2);
	}
}

const EGG = ['...ee...', '..elee..', '.eleeee.', '.eeegee.', 'eegeeeee', 'eeeeegee', 'eeeeeeee', '.egeeee.', '..eeee..'];
/** k: 0 fresh, 1 about to burst. */
export function drawEgg(g, x, y, k, wobble = 0) {
	const hot = k > 0.7;
	pixels(g, EGG, { e: hot ? '#c8e85a' : '#f0ead0', l: '#ffffff', g: hot ? '#5a8a1c' : '#9ab86a' }, Math.round(x - 4 + wobble), Math.round(y - 5));
}
/** A cloud on one tile. k: 1 fresh, 0 gone. */
export function drawStink(g, x, y, k, i) {
	const r = 5 + 4 * Math.min(1, k * 1.6);
	for (const [c, a, b, q] of /** @type {[string, number, number, number][]} */ ([['#4a7a1c', 0, 1, 1], ['#8ac83a', -1, -1, 0.85], ['#d0f07a', (i % 3) - 2, -2, 0.45]])) {
		g.fillStyle = c;
		const n = Math.round(r * q);
		g.fillRect(x + a - n, y + b - n + 2, n * 2, n * 2 - 4);
		g.fillRect(x + a - n + 2, y + b - n, n * 2 - 4, n * 2);
	}
}
const GIFT = {
	eggs: ['.eee.....', 'eeeee.r..', 'eeeeerrr.', 'eeeee.r..', '.eee.....'],
	reach: ['....g....', '...ggg...', 'g...g...g', 'ggggggggg', 'g...g...g', '...ggg...', '....g....'],
	fast: ['..yy.....', '..yyy....', '..yyy....', '..yyyyyy.', '..yyyyyyy', '.rrrrrrrr'],
};
export function drawGift(g, kind, x, y) {
	g.fillStyle = '#20283c';
	g.fillRect(x - 7, y - 6, 14, 13);
	g.fillStyle = '#ffe070';
	g.fillRect(x - 7, y - 6, 14, 1);
	g.fillRect(x - 7, y + 6, 14, 1);
	const rows = GIFT[kind];
	pixels(g, rows, { e: '#fffaf0', r: '#ff6a6a', g: '#a8e85a', y: '#7ac8ff' }, x - 4, Math.round(y + 0.5 - rows.length / 2));
}
