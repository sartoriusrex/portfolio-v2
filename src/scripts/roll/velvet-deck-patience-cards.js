// Card art for Solitaire: our own pixel faces and a neon back, drawn as tiny
// SVGs (data URLs) so the same picture works as a CSS background and on the
// win-cascade canvas. No fonts inside: ranks and suits are pixel bitmaps.

export const SUITS = ['spades', 'hearts', 'diamonds', 'clubs'];
export const suitOf = (id) => Math.floor(id / 13);
export const rankOf = (id) => (id % 13) + 1;
export const isRed = (id) => suitOf(id) === 1 || suitOf(id) === 2;
const RANK_NAMES = ['', 'Ace', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'Jack', 'Queen', 'King'];
export const cardName = (id) => `${RANK_NAMES[rankOf(id)]} of ${SUITS[suitOf(id)]}`;

const RED = '#FF3CF0';
const BLACK = '#00FFFF';

// 3x5 pixel font for the corner index.
const FONT = {
	A: ['.X.', 'X.X', 'XXX', 'X.X', 'X.X'],
	2: ['XXX', '..X', 'XXX', 'X..', 'XXX'],
	3: ['XXX', '..X', '.XX', '..X', 'XXX'],
	4: ['X.X', 'X.X', 'XXX', '..X', '..X'],
	5: ['XXX', 'X..', 'XXX', '..X', 'XXX'],
	6: ['XXX', 'X..', 'XXX', 'X.X', 'XXX'],
	7: ['XXX', '..X', '..X', '.X.', '.X.'],
	8: ['XXX', 'X.X', 'XXX', 'X.X', 'XXX'],
	9: ['XXX', 'X.X', 'XXX', '..X', 'XXX'],
	1: ['.X.', 'XX.', '.X.', '.X.', 'XXX'],
	0: ['XXX', 'X.X', 'X.X', 'X.X', 'XXX'],
	J: ['..X', '..X', '..X', 'X.X', 'XXX'],
	Q: ['.X.', 'X.X', 'X.X', 'XX.', '.XX'],
	K: ['X.X', 'X.X', 'XX.', 'X.X', 'X.X'],
};
const RANK_CHARS = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

// 7x7 suits, in SUITS order.
const SUIT_PX = [
	['...X...', '..XXX..', '.XXXXX.', 'XXXXXXX', 'XXXXXXX', 'X..X..X', '..XXX..'],
	['.XX.XX.', 'XXXXXXX', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'],
	['...X...', '..XXX..', '.XXXXX.', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'],
	['..XXX..', '..XXX..', 'XX.X.XX', 'XXXXXXX', 'XX.X.XX', '...X...', '..XXX..'],
];
const CROWN = ['X..X..X', 'XX.X.XX', 'XXXXXXX', 'XXXXXXX'];
const GEM = ['.X.', 'XXX', '.X.'];

const n = (v) => +v.toFixed(2);

/** Pixel bitmap -> SVG rects (horizontal runs merged). */
function px(rows, x, y, u) {
	let out = '';
	rows.forEach((row, j) => {
		let i = 0;
		while (i < row.length) {
			if (row[i] !== 'X') {
				i++;
				continue;
			}
			let k = i;
			while (k < row.length && row[k] === 'X') k++;
			out += `<rect x="${n(x + i * u)}" y="${n(y + j * u)}" width="${n((k - i) * u)}" height="${n(u)}"/>`;
			i = k;
		}
	});
	return out;
}

const svg = (body) =>
	`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 70" width="100" height="140">${body}</svg>`;
const url = (s) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(s)}`;

function faceSvg(id) {
	const s = suitOf(id);
	const r = rankOf(id);
	const col = isRed(id) ? RED : BLACK;
	let corner = '';
	let x = 3.5;
	for (const ch of RANK_CHARS[r]) {
		corner += px(FONT[ch], x, 3, 3);
		x += 12;
	}
	corner += px(SUIT_PX[s], 33.5, 3.5, 2);
	let center;
	if (r >= 11) {
		center =
			`<g fill="#FFF700">${px(CROWN, 14.5, 19, 3)}</g>` +
			`<g fill="#05050C">${px(GEM, 20.5, 25, 3)}</g>` +
			`<g fill="${col}">${px(SUIT_PX[s], 15.9, 34, 2.6)}</g>`;
	} else if (r === 1) {
		center = `<g fill="${col}">${px(SUIT_PX[s], 9.25, 19.5, 4.5)}</g>`;
	} else {
		center = `<g fill="${col}">${px(SUIT_PX[s], 12.75, 23.5, 3.5)}</g>`;
	}
	return svg(
		`<rect x=".5" y=".5" width="49" height="69" rx="3.5" fill="#150A2E" stroke="${col}" stroke-opacity=".6"/>` +
			`<g shape-rendering="crispEdges"><g fill="${col}">${corner}</g>` +
			`<g fill="${col}" transform="rotate(180 25 35)">${corner}</g>${center}</g>`,
	);
}

/** @param {[string, string, string, string]} c ground, dots, edge, frame */
function backSvg([ground, dots, edge, frame]) {
	const star = ['...X...', '..XXX..', '.XX.XX.', 'XX...XX', '.XX.XX.', '..XXX..', '...X...'];
	return svg(
		'<defs><pattern id="p" width="6" height="6" patternUnits="userSpaceOnUse">' +
			`<rect width="6" height="6" fill="${ground}"/><rect x="2" y="2" width="2" height="2" fill="${dots}"/></pattern></defs>` +
			`<rect x=".5" y=".5" width="49" height="69" rx="3.5" fill="#05050C" stroke="${edge}"/>` +
			`<rect x="4" y="4" width="42" height="62" fill="url(#p)" stroke="${frame}"/>` +
			`<g shape-rendering="crispEdges"><rect x="13" y="23" width="24" height="24" fill="#05050C"/>` +
			`<g fill="#FFF700">${px(star, 14.5, 24.5, 3)}</g></g>`,
	);
}

export const FACE_URLS = Array.from({ length: 52 }, (_, id) => url(faceSvg(id)));
export const BACK_URL = url(backSvg(['#33135C', '#DE38C8', '#FF3CF0', '#00FFFF']));
/** For whoever has the Golden Paddle of Shenron. For show. */
export const GOLD_BACK_URL = url(backSvg(['#8a5208', '#ffc928', '#ffd84a', '#fff2a0']));
