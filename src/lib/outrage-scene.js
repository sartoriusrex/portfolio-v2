// The "This is an outrage" page's picture, put together at build time: a
// dungeon wall in ASCII behind Donut, a crate for the TV to stand on, the
// outline of Donut (so only she is clickable), and the little pixel TV.

import { asciiHtml } from './ascii-color.js';
import { DONUT, DONUT_COLORS, DONUT_KEYS } from '../scripts/roll/outraged-velvet-pasha-art.js';

/** The whole picture, in characters. The page lays everything out in these units. */
export const SCENE = { cols: 92, rows: 50 };
/** Where Donut sits in it. */
export const CAT = { col: 34, row: 2, cols: DONUT[0].length, rows: DONUT.length };
/** Where the TV stands (its bottom edge is the crate's top). */
export const TV_AT = { col: 5, cols: 22, bottom: 36 };

const COLORS = { w: '#2c2342', W: '#3a2f55', f: '#4a3d63', c: '#6b4a2a', C: '#94683a' };
const FLOOR = 41;
const CRATE = [
	'.--------------------------.',
	'|\\________________________/|',
	'| | |  |   |  |   |  | | | |',
	'| | |  |   |  |   |  | | | |',
	'|-+-+--+---+--+---+--+-+-+-|',
	'| | |  |   |  |   |  | | | |',
	'| | |  |   |  |   |  | | | |',
	'|/________________________\\|',
	"'--------------------------'",
];

/** First and last drawn column of each of Donut's rows. */
const EXTENT = DONUT.map((row) => [row.length - row.trimStart().length, row.trimEnd().length]);

export function wallHtml() {
	const chars = [];
	const keys = [];
	for (let r = 0; r < SCENE.rows; r++) {
		let line = '';
		let key = '';
		for (let c = 0; c < SCENE.cols; c++) {
			let ch = ' ';
			let k = ' ';
			if (r < FLOOR) {
				// Bricks, 3 rows by 12 columns, every other course shifted.
				const joint = (c + (Math.floor(r / 3) % 2) * 6) % 12 === 0;
				if (r % 3 === 2) [ch, k] = [joint ? '|' : '_', 'w'];
				else if (joint) [ch, k] = ['|', 'w'];
				else if ((r * 31 + c * 17) % 53 === 0) [ch, k] = ['.', 'W'];
			} else if (r === FLOOR) [ch, k] = ['=', 'f'];
			else if ((r * 23 + c * 7) % 19 === 0) [ch, k] = ['-', 'w'];
			const box = CRATE[r - TV_AT.bottom]?.[c - (TV_AT.col - 3)];
			if (box) [ch, k] = [box, box === '|' && r > TV_AT.bottom ? 'c' : box === ' ' ? ' ' : 'C'];
			// A dark gap around Donut, so her fur stands out from the bricks.
			const edge = EXTENT[r - CAT.row];
			if (edge && c >= CAT.col + edge[0] - 2 && c < CAT.col + edge[1] + 2) [ch, k] = [' ', ' '];
			line += ch;
			key += k;
		}
		chars.push(line);
		keys.push(key);
	}
	return asciiHtml(chars, keys, COLORS);
}

export const donutHtml = () => asciiHtml(DONUT, DONUT_KEYS, DONUT_COLORS);

/**
 * Donut's outline as a CSS polygon(): clicks beside her don't count, and
 * neither do clicks in the gaps between her ears and the tiara. Down her sides
 * it follows each row's ends; across the top, each column's first character.
 */
export function donutOutline() {
	const at = (c, r) => `${((c / CAT.cols) * 100).toFixed(1)}% ${((r / CAT.rows) * 100).toFixed(1)}%`;
	// Her cheeks: the widest row in the top half.
	const widths = EXTENT.slice(0, CAT.rows / 2).map(([a, b]) => b - a);
	const cheeks = widths.indexOf(Math.max(...widths));
	const top = [];
	for (let c = EXTENT[cheeks][0]; c < EXTENT[cheeks][1]; c++) {
		const r = Math.min(cheeks, DONUT.findIndex((row) => row[c] !== ' '));
		top.push(at(c, r), at(c + 1, r));
	}
	const sides = EXTENT.map(([a, b], r) => ({ a, b, r })).slice(cheeks);
	const right = sides.flatMap(({ b, r }) => [at(b, r), at(b, r + 1)]);
	const left = sides.flatMap(({ a, r }) => [at(a, r), at(a, r + 1)]).reverse();
	return `polygon(${[...top, ...right, ...left].join(', ')})`;
}

// The TV, one character per pixel.
const TV = [
	'a......................a',
	'.m....................m.',
	'..m..................m..',
	'...m................m...',
	'....m..............m....',
	'.....m............m.....',
	'......m..........m......',
	'.......m........m.......',
	'........m......m........',
	'.........mddddm.........',
	'.bbbbbbbbbbbbbbbbbbbbbb.',
	'bBBBBBBBBBBBBBBBBBBBBBBb',
	'bBkkkkkkkkkkkkkkkBBBBBBb',
	'bBkSSSSSSSSSSSSSkBByyBBb',
	'bBkssssssssssssskBByyBBb',
	'bBkSSSSSSSSSSSSSkBBBBBBb',
	'bBkssssssssssssskBByyBBb',
	'bBkSSSSSSSSSSSSSkBByyBBb',
	'bBkssssssssssssskBBBBBBb',
	'bBkSSSSSSSSSSSSSkBdddddb',
	'bBkssssssssssssskBBBBBBb',
	'bBkSSSSSSSSSSSSSkBdddddb',
	'bBkkkkkkkkkkkkkkkBBBBBBb',
	'bBBBBBBBBBBBBBBBBBBBBBBb',
	'.bbbbbbbbbbbbbbbbbbbbbb.',
	'...dd..............dd...',
];
const TV_COLORS = { a: '#ff3cf0', m: '#c9c9dc', d: '#4a2a18', b: '#7a4524', B: '#b5713c', k: '#05050c', s: '#3a1a78', S: '#5a2fb0', y: '#fff27a' };

// On its screen: a brownish-green boar with a very human face (hair, cheeks, worried
// eyes, tusks). Half-size pixels; the left half, mirrored for the right one.
const BOAR = [
	'.GG.......hhh',
	'.GDGG...hhhhh',
	'.GDDGGhhhhhhh',
	'..GDDGGGhhhhh',
	'...GGGGGGGGhh',
	'....GGLLGGGGG',
	'....GkkkkGGGG',
	'....GGeekkGGG',
	'....GGeikGGGG',
	'....GGGGGGLSS',
	'...GGLGGGSSSS',
	'...GGGGGSSSSS',
	'...GtGGGSkkSS',
	'...GtGGGSkkSS',
	'....ttGGGSSSS',
	'....Gttmmmmmm',
	'.....GGGGDDDD',
	'......DGGGGGG',
].map((row) => row + [...row].reverse().join(''));
const BOAR_COLORS = { G: '#66682c', D: '#3f3d1a', L: '#85833f', S: '#94894c', h: '#241c10', k: '#120e08', e: '#ffffff', i: '#8a4a12', t: '#fff6d8', m: '#5a1020' };
const BOAR_AT = { x: 3, y: 13 };

/** One <rect> per run of same-colored pixels. */
const rects = (rows, colors, size = 1, dx = 0, dy = 0) =>
	rows
		.flatMap((row, y) =>
			[...row.matchAll(/([^.])\1*/g)].map(
				(m) => `<rect x="${dx + m.index * size}" y="${dy + y * size}" width="${m[0].length * size}" height="${size}" fill="${colors[m[1]]}"/>`,
			),
		)
		.join('');

export function tvSvg() {
	const art = rects(TV, TV_COLORS) + rects(BOAR, BOAR_COLORS, 0.5, BOAR_AT.x, BOAR_AT.y);
	return `<svg viewBox="0 0 24 ${TV.length}" shape-rendering="crispEdges" aria-hidden="true" focusable="false">${art}</svg>`;
}
