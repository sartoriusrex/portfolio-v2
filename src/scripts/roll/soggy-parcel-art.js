// Hop to It, the pictures: a kangaroo with a mailbag, traffic, a river and a row of houses.
// Also used by the cabinet in the arcade (sticky-carpet-tokens.js). All our own.

import { pixels } from './moonlit-larder-art.js';

const FUR = { b: '#e8a35c', d: '#a8642e', l: '#f0cfa0', k: '#1a1026', p: '#ff9ec4', c: '#2f6fd6', w: '#ffffff', y: '#ffd84a' };
// 16 x 16. c: the cap and the bag, w: the letters in it.
const SIDE = [
	'.........bb.b...',
	'.........bpbb...',
	'.........cccc...',
	'.........ccccccc',
	'.........bbkbb..',
	'.........bbbbbk.',
	'........bbbbb...',
	'......bbbbll....',
	'.....bbbwwwbb...',
	'....bbbccccc.b..',
	'....bbbbcccc....',
	'd...bbbbbll.....',
	'dd..bbbbbb......',
	'.ddbbbbbb.......',
	'..ddd.bb........',
	'......bbbbb.....',
];
const BACK = [
	'....bb....bb....',
	'....bpb..bpb....',
	'....bbb..bbb....',
	'.....cccccc.....',
	'.....cccccc.....',
	'.....bbbbbb.....',
	'......bbbb......',
	'....bbbbbbbb....',
	'...bcbbbbbbbb...',
	'...bbcwwwwcbb...',
	'...bbccwwccbb...',
	'....bccccccb....',
	'....bbbddbbb....',
	'...bbbbddbbbb...',
	'..bbbb.dd.bbbb..',
	'..bbb..dd..bbb..',
];
const FRONT = [
	'....bb....bb....',
	'....bpb..bpb....',
	'....bbb..bbb....',
	'.....cccccc.....',
	'....cccccccc....',
	'.....bkbbkb.....',
	'.....bbkkbb.....',
	'....bbllllbb....',
	'...bbllllllbb...',
	'...b.lwwwwl.b...',
	'...b.cwwwwc.b...',
	'....bccccccb....',
	'....bccccccb....',
	'...bbbllllbbb...',
	'..bbbb....bbbb..',
	'..bbb......bbb..',
];
const mirror = (/** @type {string[]} */ rows) => rows.map((r) => [...r].reverse().join(''));
const LEFT = mirror(SIDE);
const ROO = { up: BACK, down: FRONT, left: LEFT, right: SIDE };
/** @type {Map<string, HTMLCanvasElement>} */
const roos = new Map();
/** With a dark line around her, so nobody loses her on a log. 18 x 18 */
function roo(dir, gold) {
	const key = `${dir}${gold}`;
	if (!roos.has(key)) {
		const c = document.createElement('canvas');
		c.width = c.height = 18;
		const g = c.getContext('2d');
		const dark = Object.fromEntries(Object.keys(FUR).map((k) => [k, FUR.k]));
		for (const [x, y] of [[0, 1], [2, 1], [1, 0], [1, 2]]) pixels(g, ROO[dir], dark, x, y);
		pixels(g, ROO[dir], gold ? { ...FUR, b: '#ffd84a', d: '#b87d12' } : FUR, 1, 1);
		roos.set(key, c);
	}
	return roos.get(key);
}

/** The kangaroo, 16 x 16, its top left at (x, y). up: how far off the ground, in pixels */
export function drawRoo(g, dir, x, y, { up = 0, parcel = false, gold = false, dizzy = false } = {}) {
	x = Math.round(x);
	y = Math.round(y);
	g.fillStyle = 'rgb(0 0 0 / 0.3)';
	g.fillRect(x + 3 + (up ? 1 : 0), y + 14, 10 - (up ? 2 : 0), 2);
	g.drawImage(roo(dir, gold), x - 1, y - 1 - Math.round(up));
	if (parcel) drawParcel(g, x + 8, y + 10 - Math.round(up));
	if (dizzy) pixels(g, ['y..y..y', '.y...y.'], FUR, x + 4, y - 4);
}

/** A parcel, 8 x 7, its middle at (x, y). */
export const drawParcel = (g, x, y) => pixels(g, ['kkkkkkkk', 'kttrrttk', 'krrrrrrk', 'kttrrttk', 'kttrrttk', 'kkkkkkkk'], { k: '#5a3a1a', t: '#d9a866', r: '#e0267d' }, Math.round(x - 4), Math.round(y - 3));
/** A letter, 9 x 6, its middle at (x, y). */
export const drawLetter = (g, x, y) => pixels(g, ['wwwwwwwww', 'wgwwwwwgw', 'wwgwwwgww', 'wwwgrgwww', 'wwwwwwwww'], { w: '#ffffff', g: '#9aa4c0', r: '#ff3b5c' }, Math.round(x - 4), Math.round(y - 2));
const COOKIE = ['..bbbb..', '.bbkbbb.', 'bbbbbbkb', 'bkbbbbbb', 'bbbbkbbb', 'bbbbbbbb', '.bkbbkb.', '..bbbb..'];
export const drawCookie = (g, x, y) => pixels(g, COOKIE, { b: '#d99a4a', k: '#5a2c14' }, Math.round(x - 4), Math.round(y - 4));
const DOG = ['.bb......bb.', 'bbbwwwwwwbbb', 'bbwwwwwwwwbb', 'bbwkwwwwkwbb', 'bbwwwwwwwwbb', '.bwwwkkwwwb.', '..wwwkkwww..', '..wrrrrrrw..', '..wwrpprww..', '...wwppww...'];
/** A dog's face, 12 x 10, or only the nose. */
export function drawDog(g, x, y, out) {
	const colors = { w: '#f3eefc', b: '#7a4a2a', k: '#1a1026', r: '#a01830', p: '#ff7aa8' };
	if (out) return pixels(g, DOG, colors, Math.round(x - 6), Math.round(y - 5));
	pixels(g, ['.wwww.', 'wwkkww', 'wwkkww'], colors, Math.round(x - 3), Math.round(y + 2));
}

const box = (g, color, x, y, w, h) => {
	g.fillStyle = color;
	g.fillRect(x, y, w, h);
};
const wheel = (g, x, y) => {
	box(g, '#14141c', x, y, 5, 5);
	box(g, '#8a8a9c', x + 2, y + 2, 1, 1);
};
const CARS = [['#e0403a', '#ff8a7a'], ['#2f9ad6', '#8ad4ff'], ['#f0c02a', '#fff0a0'], ['#8a5ad0', '#c8a4ff']];

/** What drives. All of them look to the right, in 16 pixels of height. @type {Record<string, (g: CanvasRenderingContext2D, k: number, step: number) => void>} */
const RIDES = {
	tractor(g, k, step) {
		box(g, '#2f8a3a', 3, 6, 26, 6);
		box(g, '#57b85a', 3, 6, 26, 1);
		box(g, '#c8ecff', 6, 1, 9, 6);
		box(g, '#2f8a3a', 5, 0, 11, 2);
		box(g, '#3a3a44', 23, 1, 2, 5);
		if (step) box(g, '#a8a8b4', 22, -2, 3, 2);
		box(g, '#14141c', 2, 6, 10, 10);
		box(g, '#f0c02a', 5, 9, 4, 4);
		box(g, '#14141c', 22, 9, 7, 7);
		box(g, '#f0c02a', 24, 11, 3, 3);
		box(g, '#fff0a0', 28, 7, 2, 2);
	},
	bike(g, k, step) {
		const [main] = CARS[k % 4];
		box(g, '#dcdce8', 1, 9, 5, 1);
		for (const x of [0, 10]) {
			box(g, '#14141c', x + 1, 9, 4, 6);
			box(g, '#14141c', x, 10, 6, 4);
			box(g, '#dcdce8', x + 2, 11, 2, 2);
		}
		box(g, main, 4, 10, 8, 1);
		box(g, main, 11, 6, 1, 5);
		box(g, main, 4, 4, 5, 5);
		box(g, main, 8, 5, 4, 2);
		box(g, '#f0c8a0', 7, 1, 4, 4);
		box(g, '#ffffff', 6, 0, 5, 2);
		box(g, '#2a2a3c', step ? 6 : 7, 8, 2, 5);
	},
	car(g, k) {
		const [main, light] = CARS[k % 4];
		box(g, main, 1, 7, 22, 6);
		box(g, main, 5, 2, 12, 6);
		box(g, light, 5, 2, 12, 1);
		box(g, '#c8ecff', 6, 4, 4, 3);
		box(g, '#c8ecff', 12, 4, 4, 3);
		box(g, light, 1, 7, 22, 1);
		box(g, '#fff0a0', 21, 8, 2, 2);
		box(g, '#ff3b3b', 1, 8, 1, 2);
		wheel(g, 4, 11);
		wheel(g, 15, 11);
	},
	cheese(g) {
		// The cheese is bigger than the truck.
		box(g, '#dcdce8', 0, 10, 30, 3);
		g.fillStyle = '#ffd84a';
		g.beginPath();
		g.moveTo(1, 10);
		g.lineTo(27, 0);
		g.lineTo(27, 10);
		g.fill();
		box(g, '#d99a1c', 1, 9, 26, 1);
		for (const [x, y, w] of [[21, 4, 3], [14, 7, 2], [23, 7, 2]]) box(g, '#b87d12', x, y, w, 2);
		box(g, '#d43a5a', 30, 4, 9, 9);
		box(g, '#c8ecff', 33, 5, 5, 4);
		box(g, '#fff0a0', 38, 10, 1, 2);
		wheel(g, 4, 11);
		wheel(g, 20, 11);
		wheel(g, 32, 11);
	},
	tram(g) {
		box(g, '#c8202c', 0, 2, 80, 11);
		box(g, '#f4f0e6', 0, 7, 80, 3);
		box(g, '#8a1420', 0, 12, 80, 2);
		box(g, '#8a8a9c', 0, 1, 80, 1);
		for (let x = 3; x < 74; x += 10) box(g, '#c8ecff', x, 3, 7, 4);
		box(g, '#c8ecff', 75, 3, 4, 5);
		box(g, '#fff0a0', 78, 10, 2, 2);
		box(g, '#05050c', 39, 2, 2, 11);
		for (const x of [6, 26, 50, 70]) wheel(g, x, 11);
	},
	rod(g, k, step) {
		box(g, '#ff3cf0', 0, 7, 26, 6);
		box(g, '#ff3cf0', 6, 2, 11, 6);
		box(g, '#00ffff', 8, 3, 8, 4);
		box(g, '#652ec7', 0, 12, 26, 1);
		box(g, '#fff700', 18, 8, 6, 2);
		box(g, '#ff9500', 16, 9, 4, 2);
		if (step) box(g, '#ff9500', -5, 10, 5, 2);
		wheel(g, 3, 11);
		wheel(g, 18, 11);
	},
};
/** k: which one of its kind; w: its width in pixels; left: it drives to the left. */
export function drawRide(g, kind, k, x, y, w, left, step = 0) {
	g.save();
	g.translate(Math.round(x) + (left ? w : 0), y);
	if (left) g.scale(-1, 1);
	RIDES[kind](g, k, step);
	g.restore();
}

export function drawLog(g, x, y, w) {
	x = Math.round(x);
	box(g, '#7a4a24', x + 1, y + 3, w - 2, 11);
	box(g, '#a8703a', x + 1, y + 3, w - 4, 3);
	box(g, '#5a3418', x + 1, y + 12, w - 2, 2);
	for (let i = 7; i < w - 10; i += 13) box(g, '#5a3418', x + i, y + 8 + (i % 2), 7, 1);
	box(g, '#e0b070', x + w - 6, y + 3, 5, 11);
	box(g, '#a8703a', x + w - 5, y + 6, 3, 5);
}
const HIPPO = ['.pp.......pp.', '.ppmmmmmmmpp.', '..mmmmmmmmm..', '.mmwkmmmwkmm.', '.mmkkmmmkkmm.', 'mmmmmmmmmmmmm', 'mlllllllllllm', 'mllkllllkllll', 'mllllllllllll', '.lllllllllll.'];
/** One hippo, 16 wide. how: 'up', 'warn' or 'under' */
export function drawHippo(g, x, y, how) {
	x = Math.round(x);
	if (how === 'under') {
		for (const [dx, dy] of [[4, 8], [9, 6], [11, 10]]) {
			g.strokeStyle = '#bfe8ff';
			g.lineWidth = 1;
			g.strokeRect(x + dx + 0.5, y + dy + 0.5, 2, 2);
		}
		return;
	}
	const low = how === 'warn' ? 3 : 0;
	pixels(g, HIPPO.slice(0, 10 - low), { m: '#9a86b8', l: '#c4b0dc', p: '#e89ac4', k: '#1a1026', w: '#ffffff' }, x + 1, y + 3 + low);
	box(g, '#bfe8ff', x + 1, y + 13, 14, 1);
}

/** The ground of one row, w pixels wide. t: seconds, for the water */
export function drawGround(g, kind, y, w, t) {
	if (kind === 'river') {
		box(g, '#1f5f9e', 0, y, w, 16);
		g.fillStyle = '#3a86c8';
		for (let i = 0; i < w / 26; i++) g.fillRect((((i * 26 + y * 5 + t * 5) % (w + 12)) + w + 12) % (w + 12) - 8, y + 3 + ((i * 7) % 10), 8, 1);
	} else if (kind === 'road') {
		box(g, '#33333f', 0, y, w, 16);
		g.fillStyle = '#6a6a7c';
		for (let x = 4; x < w; x += 24) g.fillRect(x, y, 10, 1);
	} else if (kind === 'grass') {
		box(g, '#3f8a3f', 0, y, w, 16);
		box(g, '#8a8a9c', 0, y + 15, w, 1);
		for (let i = 0; i < w / 13; i++) box(g, ['#ffe08a', '#ff9ec4', '#66b85a', '#ffffff'][i % 4], (i * 29 + 5) % w, y + 3 + ((i * 5) % 10), 2, 2);
	} else {
		box(g, '#a8a4b4', 0, y, w, 16);
		box(g, '#d4d0dc', 0, y, w, 2);
		g.fillStyle = '#8a8698';
		for (let x = 15; x < w; x += 16) g.fillRect(x, y + 2, 1, 14);
	}
}
/** The other bank: a hedge with five front doors in it. full: this one has its letter */
export function drawDoors(g, y, w, doors, full) {
	box(g, '#2c6a34', 0, y, w, 16);
	for (let i = 0; i < w / 7; i++) box(g, i % 2 ? '#3f8a3f' : '#57a850', (i * 23) % w, y + 2 + ((i * 5) % 11), 3, 2);
	doors.forEach((x, d) => {
		const px = x * 16;
		box(g, '#5a3a4a', px - 3, y, 22, 16);
		box(g, '#f4e8d0', px - 2, y, 20, 16);
		box(g, full[d] ? '#6a5a5a' : ['#c8343c', '#2f6fd6', '#e09a1c', '#7a4ac0', '#1f8a7a'][d], px + 1, y + 1, 14, 15);
		if (full[d]) return drawLetter(g, px + 8, y + 8);
		box(g, 'rgb(0 0 0 / 0.55)', px + 3, y + 3, 10, 13);
	});
}
