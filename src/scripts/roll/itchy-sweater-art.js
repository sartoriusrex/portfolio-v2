// Moth Season, the pictures: Grandma's room at night, Grandma, her favorite sweater, and what
// flies around in there. Also on the TV of the gray box (dusty-cartridge-breath.js). All our own.

import { pixels } from './moonlit-larder-art.js';

const OPEN = [
	'....k.......k....',
	'.....k.....k.....',
	'.ww...k.b.k...ww.',
	'wwwww..bbb..wwwww',
	'wwoowwwebewwwooww',
	'woddowwbbbwwoddow',
	'wwoowwwbbbwwwooww',
	'.wwwwwwbbbwwwwww.',
	'...wwww.b.wwww...',
	'..wwwww.b.wwwww..',
	'...www.....www...',
];
const SHUT = [
	'....k.......k....',
	'.....k.....k.....',
	'..ww..k.b.k..ww..',
	'..www..bbb..www..',
	'...owwwebewwwo...',
	'...dowwbbbwwod...',
	'....owwbbbwwo....',
	'....wwwbbbwww....',
	'.....ww.b.ww.....',
	'....www.b.www....',
	'.....w.....w.....',
];
const COATS = {
	brown: { w: '#b98a5a', o: '#6b4426', d: '#ffe0a0', b: '#7a5434', k: '#7a5434', e: '#14101f' },
	pink: { w: '#f08ac0', o: '#a03878', d: '#fff0a8', b: '#c25a98', k: '#c25a98', e: '#14101f' },
	silk: { w: '#e8f4ff', o: '#6ab4e8', d: '#ffffff', b: '#a8c8e8', k: '#a8c8e8', e: '#14101f' },
	gold: { w: '#ffd84a', o: '#c88a10', d: '#fff6c0', b: '#e0a820', k: '#e0a820', e: '#14101f' },
};
/** flap: wings shut; hungry: on its way to the wool. */
export function drawMoth(g, kind, x, y, { flap = false, hungry = false } = {}) {
	pixels(g, flap ? SHUT : OPEN, { ...COATS[kind], ...(hungry && { e: '#ff2a2a' }) }, Math.round(x) - 8, Math.round(y) - 5);
}

const SLIPPER = ['...pppppp.....', '.ppfffppppp...', 'ppffffpppppppp', 'pppffpppppppss', 'ssssssssssssss', '.ssss....ssss.'];
/** size: big when it leaves your hand, small when it arrives. */
export function drawSlipper(g, x, y, { size = 1, a = 0 } = {}) {
	g.save();
	g.translate(Math.round(x), Math.round(y));
	g.rotate(a);
	g.scale(size, size);
	pixels(g, SLIPPER, { p: '#e0567a', f: '#ffd0dc', s: '#7a2440' }, -7, -3);
	g.restore();
}

const R = (/** @type {CanvasRenderingContext2D} */ g, /** @type {string} */ c, x, y, w, h) => {
	g.fillStyle = c;
	g.fillRect(x, y, w, h);
};

const WOOL = ['#d8503c', '#f0c850', '#3f9a8c'];
/** Where the moths bite, from its top left corner. */
const HOLES = [[16, 14], [31, 22], [20, 29], [33, 9], [25, 20], [14, 24]];
/** The sweater on its hanger, its middle at (x, y), 48 pixels wide. */
export function drawSweater(g, x, y, holes = 0) {
	const [l, t] = [Math.round(x) - 24, Math.round(y) - 20];
	R(g, '#c9a26a', l + 14, t - 4, 20, 2);
	R(g, '#9aa0a8', l + 23, t - 12, 2, 8);
	for (let i = 0; i < 38; i++) {
		// Shoulders, sleeves, body.
		const sleeve = i < 26 ? Math.min(12, 4 + i) : 0;
		const c = i < 3 ? WOOL[0] : i % 12 < 3 ? WOOL[1] : i % 12 < 5 ? WOOL[2] : WOOL[0];
		R(g, c, l + 12, t + i, 24, 1);
		if (!sleeve) continue;
		R(g, i > 22 ? WOOL[1] : c, l + 12 - sleeve, t + i, Math.min(sleeve, 9), 1);
		R(g, i > 22 ? WOOL[1] : c, l + 36 + Math.max(0, sleeve - 9), t + i, Math.min(sleeve, 9), 1);
	}
	R(g, '#241a30', l + 19, t, 10, 3);
	// Knitted: every other stitch is a bit darker.
	g.fillStyle = 'rgba(40, 8, 20, 0.16)';
	for (let i = 3; i < 38; i++) for (let j = i % 2; j < 24; j += 2) g.fillRect(l + 12 + j, t + i, 1, 1);
	for (let i = 0; i < Math.min(holes, HOLES.length); i++) {
		const [hx, hy] = HOLES[i];
		R(g, '#1c1428', l + hx - 3, t + hy - 2, 6, 4);
		R(g, '#1c1428', l + hx - 2, t + hy - 3, 4, 6);
		R(g, WOOL[1], l + hx + 2, t + hy + 2, 1, 4); // a loose thread
	}
}

/** Grandma in her armchair, 46 pixels wide. mood: '' (asleep), 'glad' or 'upset'. */
export function drawGrandma(g, x, y, { mood = '', breath = 0 } = {}) {
	// The chair.
	R(g, '#4a2c52', x + 4, y, 38, 44);
	R(g, '#5f3a69', x + 7, y + 3, 32, 38);
	// Her.
	const up = mood ? -2 : breath;
	R(g, '#6a7fb8', x + 11, y + 23 + up, 24, 19 - up);
	R(g, '#8a9cd0', x + 14, y + 23 + up, 18, 3);
	R(g, '#d8d4e0', x + 17, y + 3 + up, 12, 5); // bun
	R(g, '#d8d4e0', x + 13, y + 7 + up, 20, 13);
	R(g, '#f0c8a8', x + 15, y + 10 + up, 16, 12);
	R(g, '#f0c8a8', x + 17, y + 22 + up, 12, 2);
	for (const e of [17, 25]) {
		R(g, '#c9a040', x + e - 1, y + 12 + up, 6, 5);
		R(g, mood ? '#ffffff' : '#f0c8a8', x + e, y + 13 + up, 4, 3);
		if (mood) R(g, '#241a30', x + e + 1, y + 13 + up, 2, 2);
		else R(g, '#8a5a48', x + e, y + 14 + up, 4, 1);
	}
	if (mood === 'glad') {
		R(g, '#a83a4a', x + 19, y + 18 + up, 8, 1);
		R(g, '#a83a4a', x + 20, y + 19 + up, 6, 1);
	} else if (mood === 'upset') R(g, '#7a2430', x + 21, y + 18 + up, 4, 4);
	else R(g, '#a86a5a', x + 21, y + 19 + up, 4, 1);
	R(g, '#f0c8a8', x + 14, y + (mood === 'glad' ? 20 : 34), 5, 4);
	R(g, '#f0c8a8', x + 27, y + (mood === 'glad' ? 20 : 34), 5, 4);
	// Armrests, legs, and the ball of wool.
	R(g, '#3b2242', x, y + 25, 9, 21);
	R(g, '#3b2242', x + 37, y + 25, 9, 21);
	R(g, '#7a4c86', x, y + 25, 9, 3);
	R(g, '#7a4c86', x + 37, y + 25, 9, 3);
	R(g, '#3b2242', x + 8, y + 41, 30, 5);
}

const WALLS = [['#2b2140', '#332849'], ['#1f2b44', '#26344f'], ['#33203a', '#3d2845'], ['#1f3338', '#273e43'], ['#372420', '#422d28']];
/** The room, without the sweater. A new color every night. */
export function drawRoom(g, w, h, night = 1) {
	const [wall, stripe] = WALLS[(night - 1) % WALLS.length];
	R(g, wall, 0, 0, w, h);
	for (let x = 0; x < w; x += 16) R(g, stripe, x, 0, 7, h - 30);
	// The window, the moon, a few stars.
	R(g, '#6b4a34', 22, 18, 62, 66);
	R(g, '#0c1230', 26, 22, 54, 58);
	for (const [x, y] of [[32, 30], [44, 62], [70, 68], [36, 48], [50, 28]]) R(g, '#c8d4ff', x, y, 1, 1);
	R(g, '#f6eec0', 60, 30, 10, 14);
	R(g, '#f6eec0', 58, 32, 14, 10);
	R(g, '#d8cc98', 62, 34, 3, 3);
	R(g, '#6b4a34', 51, 22, 4, 58);
	R(g, '#6b4a34', 26, 49, 54, 4);
	R(g, '#8a6246', 18, 84, 70, 4);
	// Somebody in a frame. He has horns.
	R(g, '#8a6a30', 178, 26, 30, 36);
	R(g, '#d8cfb0', 181, 29, 24, 30);
	pixels(g, ['h.......h', 'hh.....hh', '.hwwwwwh.', '..wwwww..', '.wkwwwkw.', '..wwwww..', '..wwwww..', '...pkp...', '...www...', '....w....', '....w....'], { h: '#8a7a5a', w: '#ffffff', k: '#241a30', p: '#f0a8b0' }, 189, 38);
	// The floor and a rug.
	R(g, '#4a3040', 0, h - 30, w, 2);
	R(g, '#5f4034', 0, h - 28, w, 28);
	for (let y = h - 28; y < h; y += 7) R(g, '#4c3229', 0, y, w, 1);
	R(g, '#7a3a4a', 70, h - 18, 116, 12);
	R(g, '#d8a860', 74, h - 16, 108, 1);
	R(g, '#d8a860', 74, h - 9, 108, 1);
	// The lamp.
	R(g, '#c9a26a', 25, h - 72, 3, 48);
	R(g, '#c9a26a', 17, h - 26, 19, 3);
	R(g, '#ffe6a0', 14, h - 88, 25, 16);
	R(g, '#fff6d0', 18, h - 88, 17, 16);
	g.fillStyle = 'rgba(255, 226, 140, 0.07)';
	for (const r of [60, 42, 26]) {
		g.beginPath();
		g.arc(26, h - 78, r, 0, Math.PI * 2);
		g.fill();
	}
}
