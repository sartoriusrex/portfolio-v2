// Sleeping Cats, the pictures: cushions, cats asleep and awake, fish, a rug. All our own. Tiles
// come in three sizes (33, 26 and 22 pixels), so cushions are drawn and cats sit in the middle.

import { pixels } from './moonlit-larder-art.js';

/** Curled up. */
const ASLEEP = [
	'................',
	'..o..o..........',
	'.ooooooo........',
	'.oooooooooo.....',
	'.okkookkoooo....',
	'.ooowwoooosoo...',
	'..owwwwoosooso..',
	'..ooooooooosooo.',
	'.oooooooooooooo.',
	'.ooosooooooooso.',
	'.ttttttttooosoo.',
	'..tttttttttooo..',
	'................',
];
const AWAKE = [
	'..o........o....',
	'..oo......oo....',
	'..opo....opo....',
	'..oooooooooo....',
	'.oooosoosoooo...',
	'.oeeooooooeeo...',
	'.oekeoooooekeo..',
	'.oeeooppooeeo...',
	'.wwooowwooowww..',
	'..owwrrrrwwo....',
	'..owwrrrrwwo....',
	'...owwwwwwo.....',
	'....oooooo......',
];
const COATS = [
	{ o: '#e8923a', s: '#b8641c', t: '#d07c28' },
	{ o: '#8c90a4', s: '#5e6278', t: '#747890' },
	{ o: '#4a4658', s: '#2c2838', t: '#3a3648' },
	{ o: '#ecdcc0', s: '#c8a878', t: '#d8c098' },
];
const FACE = { k: '#1a1420', w: '#fff6e8', e: '#d8ff5a', p: '#f08a9a', r: '#a02840' };
export function drawCat(g, x, y, look, awake = false) {
	pixels(g, awake ? AWAKE : ASLEEP, { ...FACE, ...COATS[look % COATS.length] }, Math.round(x - 7.5), Math.round(y - 6.5));
}

const FISH = ['..bbbb....b', '.bbbbbbb.bb', 'bkbblbbbbbb', 'bbbbblbbbb.', '.bbbbbbb.bb', '..bbbb....b'];
export function drawFish(g, x, y) {
	pixels(g, FISH, { b: '#7ae0f0', l: '#3a98b8', k: '#10202c' }, Math.round(x - 5.5), Math.round(y - 3));
}

const CLOTH = [
	['#c85a78', '#e88aa0', '#8a3450'],
	['#4a86a8', '#7ab4d0', '#2c5670'],
	['#d09a3c', '#f0c46a', '#8c6420'],
	['#5a9a70', '#8ac898', '#366848'],
];
/** A cushion: rounded, lit from the top left, with a button in the middle or stripes. */
export function drawCushion(g, x, y, c, look, { gold = false, ears = false } = {}) {
	const [main, light, dark] = gold ? ['#ffd84a', '#fff4b0', '#b08010'] : CLOTH[look % CLOTH.length];
	const box = (/** @type {string} */ color, a, b, w, h) => {
		g.fillStyle = color;
		g.fillRect(x + a, y + b, w, h);
	};
	const e = c - 1;
	box(dark, 1, 2, e - 1, e - 2);
	box(dark, 2, 1, e - 3, e - 1);
	box(main, 1, 2, e - 2, e - 4);
	box(main, 2, 1, e - 4, e - 2);
	box(light, 2, 2, e - 5, 1);
	box(light, 2, 2, 1, e - 5);
	const m = Math.floor(c / 2);
	if (look % 3 === 0) for (let i = 5; i < e - 4; i += 5) box(dark, i, 4, 1, e - 7);
	else if (look % 3 === 1) {
		box(dark, m - 1, m - 1, 3, 3);
		box(light, m - 1, m - 1, 1, 1);
	} else for (const [a, b] of [[0.3, 0.3], [0.65, 0.35], [0.35, 0.65], [0.68, 0.68]]) box(light, Math.floor(c * a), Math.floor(c * b), 2, 2);
	if (!ears) return;
	// Deus Mode: there is somebody under it.
	for (const a of [m - 8, m + 1]) {
		box('#1a1420', a, 1, 7, 7);
		box('#fff6e8', a + 1, 2, 5, 6);
		box('#f08a9a', a + 2, 4, 3, 4);
	}
}

/** The rug where a cushion was. */
export function drawRug(g, x, y, c, i) {
	g.fillStyle = i % 2 ? '#3a2438' : '#402840';
	g.fillRect(x, y, c, c);
	g.fillStyle = '#4e3450';
	for (let k = 0; k < 4; k++) g.fillRect(x + ((i * 7 + k * 11) % (c - 2)) + 1, y + ((i * 5 + k * 7) % (c - 2)) + 1, 1, 1);
}

/** Lighter from 1 to 8, and never only a color: it is a number. */
export const NUMBERS = ['', '#8ad8ff', '#8af0a0', '#ff9a9a', '#d0b0ff', '#ffc060', '#70f0e0', '#ffffff', '#ffffff'];
