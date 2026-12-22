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

/** Donut's outline as a CSS polygon(): clicks beside her don't count. */
export function donutOutline() {
	const x = (c) => `${((c / CAT.cols) * 100).toFixed(1)}%`;
	const y = (r) => `${((r / CAT.rows) * 100).toFixed(1)}%`;
	const right = EXTENT.flatMap(([, b], r) => [`${x(b)} ${y(r)}`, `${x(b)} ${y(r + 1)}`]);
	const left = EXTENT.flatMap(([a], r) => [`${x(a)} ${y(r)}`, `${x(a)} ${y(r + 1)}`]).reverse();
	return `polygon(${[...right, ...left].join(', ')})`;
}

// The TV, one character per pixel. The skull on its screen is the show's.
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
	'bBkkkkkkkkkkkkkkBBBBBBBb',
	'bBkssssssssssssskBByyBBb',
	'bBksssswwwwwssssKBByyBBb',
	'bBkssswwwwwwwsssKBBBBBBb',
	'bBksSSwkkwkkwSSSKBByyBBb',
	'bBkssswkkwkkwsssKBByyBBb',
	'bBksSSwwwkwwwSSSKBBBBBBb',
	'bBksssswwwwwssssKBdddddb',
	'bBksSSSwkwkwSSSSKBBBBBBb',
	'bBksssssssssssssKBdddddb',
	'bBkkkkkkkkkkkkkkKBBBBBBb',
	'bBBBBBBBBBBBBBBBBBBBBBBb',
	'.bbbbbbbbbbbbbbbbbbbbbb.',
	'...dd..............dd...',
];
const TV_COLORS = { a: '#ff3cf0', m: '#c9c9dc', d: '#4a2a18', b: '#7a4524', B: '#b5713c', k: '#05050c', K: '#05050c', s: '#3a1a78', S: '#5a2fb0', w: '#39ff14', y: '#fff27a' };

export function tvSvg() {
	const rects = TV.flatMap((row, y) =>
		[...row.matchAll(/([^.])\1*/g)].map((m) => `<rect x="${m.index}" y="${y}" width="${m[0].length}" height="1" fill="${TV_COLORS[m[1]]}"/>`),
	).join('');
	return `<svg viewBox="0 0 24 ${TV.length}" shape-rendering="crispEdges" aria-hidden="true" focusable="false">${rects}</svg>`;
}
