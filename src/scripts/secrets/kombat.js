// abacabb: 16-bit fighting-game finishing moves. Each time the code is typed
// the next of three scenes plays (the position is kept in localStorage):
//
//   1. Hornet harpoons Glacier, yanks them in and blows them to bits. FATALITY.
//   2. Lotus flying-kicks Slither into the edge of the screen. Splat. FATALITY.
//   3. Kragg rips off Stormhat's head, spine and all, and stomps the rest.
//      FLAWLESS VICTORY!
//
// The fighters, names, stage, lettering and sounds are all our own (drawn and
// synthesized here). Cartoon gore: chunky pixel blood that splats on the
// "glass" and runs down. Esc or a click closes it. With animations paused it
// shows one still frame of the finishing pose, with no flashes and no motion.
//
//   import { kombat } from './kombat.js';
//   kombat();                 // next scene in the cycle
//   kombat({ scene: 2 });     // a given scene (0-2), cycle untouched

import { Z, claimCheat, loop, motionOff, noise, rand, sprite, toast, tone } from './fx.js';

const KEY = 'secrets.kombat';
const SCENE_COUNT = 3;

const rad = (d) => (d * Math.PI) / 180;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = (k) => k * k * (3 - 2 * k);
const span = (t, a, b) => clamp((t - a) / (b - a));
const INK = '#05050c';

// ---------------------------------------------------------------- 5x7 pixel font

const FONT = {
	A: '.###.#...##...#######...##...##...#',
	B: '####.#...##...#####.#...##...#####.',
	C: '.###.#...##....#....#....#...#.###.',
	D: '####.#...##...##...##...##...#####.',
	E: '######....#....####.#....#....#####',
	F: '######....#....####.#....#....#....',
	G: '.###.#...##....#.####...##...#.####',
	H: '#...##...##...#######...##...##...#',
	I: '.###...#....#....#....#....#...###.',
	K: '#...##..#.#.#..##...#.#..#..#.#...#',
	L: '#....#....#....#....#....#....#####',
	M: '#...###.###.#.##.#.##...##...##...#',
	N: '#...##...###..##.#.##..###...##...#',
	O: '.###.#...##...##...##...##...#.###.',
	P: '####.#...##...#####.#....#....#....',
	R: '####.#...##...#####.#.#..#..#.#...#',
	S: '.#####....#.....###.....#....#####.',
	T: '#####..#....#....#....#....#....#..',
	U: '#...##...##...##...##...##...#.###.',
	V: '#...##...##...##...##...#.#.#...#..',
	W: '#...##...##...##.#.##.#.###.###...#',
	Y: '#...##...#.#.#...#....#....#....#..',
	'!': '..#....#....#....#....#.........#..',
	'?': '.###.#...#....#...#...#.........#..',
	'-': '...............###...............',
	' ': '',
};
const glyph = (ch) => (FONT[ch] || '').padEnd(35, '.');

/** Draws text in the 5x7 font, scale sc, with a 1px ink shadow. */
function text(g, str, x, y, color, sc = 1, shadow = INK) {
	const draw = (ox, oy, c) => {
		g.fillStyle = c;
		[...str].forEach((ch, i) => {
			const gl = glyph(ch);
			for (let p = 0; p < 35; p++) if (gl[p] === '#') g.fillRect(x + ox + (i * 6 + (p % 5)) * sc, y + oy + Math.floor(p / 5) * sc, sc, sc);
		});
	};
	if (shadow) draw(1, 1, shadow);
	draw(0, 0, color);
}
const textWidth = (str, sc = 1) => (str.length * 6 - 1) * sc;

/**
 * Pre-renders one letter as two layers: `ink` (a thick outline and drop
 * shadow) and `face` (per-row gradient). A title draws every ink layer first,
 * then every face, so a wide outline never eats into the letter beside it.
 * Both canvases have `o` px of padding: draw them at (x - o + 1, y - o + 1) to
 * put the letter at (x + 1, y + 1).
 */
function letter(ch, sc, rows) {
	const o = sc >= 3 ? 2 : 1;
	const layer = () => {
		const c = document.createElement('canvas');
		c.width = 5 * sc + 2 * o + 1;
		c.height = 7 * sc + 2 * o + 1;
		return [c, c.getContext('2d')];
	};
	const [ink, gi] = layer();
	const [face, gf] = layer();
	const gl = glyph(ch);
	const put = (g, dx, dy, color) => {
		for (let p = 0; p < 35; p++) {
			if (gl[p] !== '#') continue;
			g.fillStyle = color || rows[Math.floor(p / 5)];
			g.fillRect(o + dx + (p % 5) * sc, o + dy + Math.floor(p / 5) * sc, sc, sc);
		}
	};
	// A solid outline o px wide all round, heavier toward the bottom right
	// (the drop shadow).
	for (let dy = -o; dy <= o + 1; dy++) for (let dx = -o; dx <= o + 1; dx++) put(gi, dx, dy, INK);
	put(gf, 0, 0);
	// A 1px highlight along each pixel's top edge, for that shiny arcade look.
	gf.fillStyle = 'rgba(255,255,255,0.35)';
	for (let p = 0; p < 35; p++) if (gl[p] === '#' && (p < 5 || gl[p - 5] !== '#')) gf.fillRect(o + (p % 5) * sc, o + Math.floor(p / 5) * sc, sc, 1);
	return { ink, face, o };
}

// Bright at the top, but never so dark at the bottom that it sinks into the
// blood behind it.
const RED_ROWS = ['#ff9090', '#ff4a4a', '#ff2020', '#f00a0a', '#d80000', '#bc0000', '#9e0000'];
const GOLD_ROWS = ['#fffbd0', '#fff27a', '#f5d300', '#f5c400', '#d9a400', '#b07800', '#8a5a00'];
const YELLOW_ROWS = ['#fffbd0', '#fff700', '#fff700', '#f5d300', '#f5d300', '#d9a400', '#b07800'];

/** Lays a title out in one or two lines that fit W. */
function makeTitle(str, W, rows, maxSc = 3) {
	const fit = (line) => Math.min(maxSc, Math.floor((W - 8) / (line.length * 6)));
	let lines = [str];
	if (fit(str) < 3 && str.includes(' ')) lines = str.split(' ');
	// Two-line titles stay at most 3x, so they don't cover half the stage.
	const sc = Math.max(1, Math.min(lines.length > 1 ? 3 : maxSc, ...lines.map(fit)));
	const lh = 7 * sc + 4;
	let n = 0;
	const out = lines.map((line, li) => {
		const w = textWidth(line, sc);
		const x0 = Math.round((W - w) / 2);
		return [...line].map((ch, i) => ({ cv: ch === ' ' ? null : letter(ch, sc, rows), x: x0 + i * 6 * sc, y: li * lh, i: n++ }));
	});
	return { letters: out.flat().filter((l) => l.cv), sc, h: lines.length * lh, rows };
}

// ---------------------------------------------------------------- fighters

// Heads face right. Each look's key letters are mapped to its colors.
const HEADS = {
	ninja: ['..hhhh.', '.hhhhhh', 'hhhhhhh', 'hhhsese', 'hhhkkkk', 'hhkkkkk', '.hkkkk.'],
	lizard: ['.r.r.r.', '..hhhh.', '.hhhhhh', 'hhhhhhh', 'hhhhyyp', 'hhhkkkk', 'hhkkkkk', '.hkkkkt'],
	monk: ['..hhhh.', '.hhhhhh', 'bbbbbbb', 'hhsssks', 'hssssss', '.ssssm.', '..sss..'],
	giant: ['....hh....', '...hhhh...', '..ssssss..', '.ssssssss.', '.sbbbsbbb.', '.sssesssse', '.ssssssss.', '.sswkkkws.', '..ssssss..', '...ssss...'],
	hat: ['.....y.....', '....yYy....', '...yyyyy...', '..yYyyyYy..', 'yyyyyyyyyyy', '.YYYYYYYYY.', '...dddddd..', '...dseddes.', '...ssssss..', '....ssss...'],
};

const LOOKS = {
	hornet: {
		name: 'HORNET',
		head: ['ninja', { h: '#f5d300', s: '#e2a46c', e: '#fefefe', k: '#1a1420' }],
		top: '#f5d300', dark: '#a88600', arm: '#f5d300', armDark: '#a88600', legs: '#f5d300', legsDark: '#a88600',
		hand: '#1a1420', foot: '#1a1420', belt: '#1a1420', trim: '#1a1420', sash: true,
	},
	glacier: {
		name: 'GLACIER',
		head: ['ninja', { h: '#3a8dff', s: '#e2a46c', e: '#e6fbff', k: '#1d4fa8' }],
		top: '#3a8dff', dark: '#1d4fa8', arm: '#3a8dff', armDark: '#1d4fa8', legs: '#3a8dff', legsDark: '#1d4fa8',
		hand: '#0b1a3a', foot: '#0b1a3a', belt: '#bff6ff', trim: '#bff6ff', sash: true, frost: true,
	},
	lotus: {
		name: 'LOTUS',
		head: ['monk', { h: '#1a1420', b: '#e01a2e', s: '#e2a46c', k: INK, m: '#8a3a1a' }],
		top: '#e2a46c', dark: '#b0703d', arm: '#e2a46c', armDark: '#b0703d', legs: '#22223a', legsDark: '#121224',
		hand: '#fefefe', foot: '#e2a46c', belt: '#e01a2e', band: '#e01a2e',
	},
	slither: {
		name: 'SLITHER',
		head: ['lizard', { h: '#3fb34a', r: '#b6f24a', y: '#fff700', p: '#e01a2e', k: '#226b2b', t: '#e01a2e' }],
		top: '#3fb34a', dark: '#226b2b', arm: '#3fb34a', armDark: '#226b2b', legs: '#3fb34a', legsDark: '#226b2b',
		hand: '#10301a', foot: '#10301a', belt: '#b6f24a', trim: '#10301a', sash: true, tail: '#3fb34a',
	},
	kragg: {
		name: 'KRAGG', size: 1.5, arms4: true,
		head: ['giant', { h: '#1a1420', s: '#b8743a', b: '#7a4520', e: '#ff2a2a', w: '#fefefe', k: '#3a0a0a' }],
		top: '#b8743a', dark: '#8a5226', arm: '#b8743a', armDark: '#8a5226', legs: '#b8743a', legsDark: '#8a5226',
		hand: '#b8743a', bracer: '#f5d300', foot: '#3a2416', belt: '#f5d300', loin: '#7a1020',
	},
	stormhat: {
		name: 'STORMHAT',
		head: ['hat', { y: '#d9b45a', Y: '#a07a2c', d: '#8a6a50', s: '#e8c39a', e: '#bff6ff' }],
		top: '#eef2ff', dark: '#9aa8d8', arm: '#eef2ff', armDark: '#9aa8d8', legs: '#2c3e8f', legsDark: '#1a2660',
		hand: '#e8c39a', foot: '#1a2660', belt: '#3a5bd8', robe: true,
	},
};

let built = false;
function buildLooks() {
	if (built) return;
	built = true;
	for (const L of Object.values(LOOKS)) {
		L.size ??= 1;
		L.headCv = sprite(HEADS[L.head[0]], L.head[1]);
		L.headInk = sprite(HEADS[L.head[0]], Object.fromEntries(Object.keys(L.head[1]).map((key) => [key, INK])));
		L.gibs = [L.top, L.dark, L.legs, L.hand, L.top];
	}
}

const P = {
	idle: { lean: 4, fa: [25, 75], ba: [5, 85], fl: [20, 12], bl: [-22, 6], fa2: [30, 70], ba2: [10, 80] },
	dazed: { lean: -8, fa: [-8, 15], ba: [-15, 20], fl: [12, 14], bl: [-14, 10], fa2: [-5, 10], ba2: [-10, 10] },
	windup: { lean: -10, fa: [-140, -30], ba: [30, 60], fl: [28, 18], bl: [-26, 4] },
	throw: { lean: 14, fa: [95, -5], ba: [-30, 40], fl: [34, 26], bl: [-30, 0] },
	pull: { lean: -16, fa: [55, 50], ba: [-35, 50], fl: [36, 12], bl: [-28, 30] },
	win: { lean: -2, fa: [150, 30], ba: [30, 100], fl: [14, 4], bl: [-14, 4] },
	punch: { lean: 6, fa: [88, 2], ba: [35, 110], fl: [26, 10], bl: [-24, 4] },
	impaled: { lean: -20, fa: [60, 40], ba: [120, 30], fl: [8, 25], bl: [-30, 40] },
	yanked: { lean: 25, fa: [110, 10], ba: [130, 20], fl: [30, 50], bl: [10, 60], air: 1 },
	crouch: { lean: 14, fa: [70, 100], ba: [-30, 70], fl: [50, 75], bl: [-40, 60] },
	kick: { lean: -30, fa: [60, 110], ba: [-60, 60], fl: [100, 0], bl: [-20, 110], air: 1 },
	tumble: { lean: -30, fa: [150, 20], ba: [-150, 20], fl: [40, 30], bl: [-40, 30], air: 1 },
	grab: { lean: 10, fa: [118, -12], ba: [108, -8], fa2: [85, 10], ba2: [80, 15], fl: [22, 10], bl: [-22, 6] },
	rip: { lean: -6, fa: [160, -10], ba: [125, 10], fa2: [60, 30], ba2: [55, 30], fl: [22, 10], bl: [-22, 6] },
	trophy: { lean: -4, fa: [145, 25], ba: [40, 100], fa2: [50, 100], ba2: [30, 110], fl: [16, 6], bl: [-16, 6] },
	kneeUp: { lean: -8, fa: [145, 25], ba: [60, 70], fa2: [40, 90], ba2: [30, 90], fl: [85, 95], bl: [-6, 4] },
	stomp: { lean: 12, fa: [145, 25], ba: [20, 60], fa2: [20, 60], ba2: [10, 70], fl: [26, 0], bl: [-24, 16] },
	limp: { lean: -12, fa: [-20, 10], ba: [-30, 10], fl: [30, 70], bl: [-10, 60] },
	walkA: { lean: 6, fa: [-20, 60], ba: [25, 60], fa2: [20, 70], ba2: [-15, 70], fl: [24, 8], bl: [-22, 4] },
	walkB: { lean: 6, fa: [25, 60], ba: [-20, 60], fa2: [-15, 70], ba2: [20, 70], fl: [-22, 4], bl: [24, 8] },
};

function mix(p, q, k) {
	const o = {};
	for (const key of new Set([...Object.keys(p), ...Object.keys(q)])) {
		const a = p[key] ?? q[key];
		const b = q[key] ?? p[key];
		o[key] = Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], k)) : lerp(a, b, k);
	}
	return o;
}

const OW = 150;
const OH = 132;
const OX = 75;
const OY = 108;

function fighter(look, x, y, dir) {
	const off = document.createElement('canvas');
	off.width = OW;
	off.height = OH;
	return { look, x, y, dir, pose: P.idle, rot: 0, cy: 0, sx: 1, sy: 1, hidden: false, headless: false, off, og: off.getContext('2d', { willReadFrequently: true }) };
}

function joints(f) {
	const k = f.look.size;
	const p = f.pose;
	const sl = Math.sin(rad(p.lean || 0));
	const cl = Math.cos(rad(p.lean || 0));
	const at = (o, a, len) => [o[0] + Math.sin(rad(a)) * len, o[1] + Math.cos(rad(a)) * len];
	const build = (hip) => {
		const neck = [hip[0] + sl * 12 * k, hip[1] - cl * 12 * k];
		const sh = [neck[0] - sl * 1.5 * k, neck[1] + cl * 1.5 * k];
		const sh2 = [neck[0] - sl * 5 * k, neck[1] + cl * 5 * k];
		const arm = (o, a) => {
			const m = at(o, a[0], 6.5 * k);
			return [o, m, at(m, a[0] + a[1], 6.5 * k)];
		};
		const leg = (a) => {
			const m = at(hip, a[0], 9 * k);
			return [hip, m, at(m, a[0] - a[1], 9 * k)];
		};
		return {
			hip, neck, sh,
			fa: arm(sh, p.fa), ba: arm(sh, p.ba),
			fa2: p.fa2 && arm(sh2, p.fa2), ba2: p.ba2 && arm(sh2, p.ba2),
			fl: leg(p.fl), bl: leg(p.bl),
		};
	};
	const J = build([OX, OY - 18 * k]);
	if (p.air > 0.5) return J;
	// Plant the lower foot on the ground.
	const low = Math.max(J.fl[2][1], J.bl[2][1]);
	return build([OX, OY - 18 * k + (OY - 1.5 * k - low)]);
}

/** Offscreen (upright, facing right) point to world coordinates. */
function toWorld(f, lx, ly) {
	const dx = (lx - OX) * f.dir * f.sx;
	const dy = (ly - OY + f.cy) * f.sy;
	const c = Math.cos(f.rot);
	const s = Math.sin(f.rot);
	return [f.x + dx * c - dy * s, f.y - f.cy + dx * s + dy * c];
}

function thick(g, a, b, th, color) {
	g.fillStyle = color;
	const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
	const h = th / 2;
	for (let i = 0; i <= n; i++) {
		const x = a[0] + ((b[0] - a[0]) * i) / n;
		const y = a[1] + ((b[1] - a[1]) * i) / n;
		g.fillRect(Math.round(x - h), Math.round(y - h), Math.round(th), Math.round(th));
	}
}

function headBox(f, J) {
	const cv = f.look.headCv;
	return { x: Math.round(J.neck[0] - cv.width / 2 + 1), y: Math.round(J.neck[1] - cv.height + 2), w: cv.width, h: cv.height };
}

function renderFighter(f, t) {
	const g = f.og;
	const L = f.look;
	const k = L.size;
	g.clearRect(0, 0, OW, OH);
	const J = joints(f);
	const armTh = Math.round(4 * k);
	const legTh = Math.round(5 * k);
	// Every part gets its own ink outline, so overlapping limbs stay readable.
	const seg = (pts, th, color) => {
		for (let i = 0; i < pts.length - 1; i++) thick(g, pts[i], pts[i + 1], th + 2, INK);
		for (let i = 0; i < pts.length - 1; i++) thick(g, pts[i], pts[i + 1], th, color);
	};
	const box = (x, y, w, h, color) => {
		g.fillStyle = INK;
		g.fillRect(Math.round(x) - 1, Math.round(y) - 1, Math.round(w) + 2, Math.round(h) + 2);
		g.fillStyle = color;
		g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
	};
	const arm = (A, color, dark) => {
		seg(A, armTh, color);
		// Shading along the underside of the forearm.
		thick(g, [lerp(A[1][0], A[2][0], 0.2), lerp(A[1][1], A[2][1], 0.2) + armTh / 3], [lerp(A[1][0], A[2][0], 0.7), lerp(A[1][1], A[2][1], 0.7) + armTh / 3], 1, dark);
		if (L.bracer) thick(g, [lerp(A[1][0], A[2][0], 0.55), lerp(A[1][1], A[2][1], 0.55)], [lerp(A[1][0], A[2][0], 0.8), lerp(A[1][1], A[2][1], 0.8)], armTh, L.bracer);
		const hs = armTh;
		box(A[2][0] - hs / 2, A[2][1] - hs / 2, hs, hs, L.hand);
	};
	const leg = (A, color, dark) => {
		seg(A, legTh, color);
		thick(g, [A[0][0] + legTh / 3, A[0][1] + 2], [A[1][0] + legTh / 3, A[1][1]], 1, dark);
		const boot = [lerp(A[1][0], A[2][0], 0.55), lerp(A[1][1], A[2][1], 0.55)];
		thick(g, boot, A[2], legTh, L.foot);
		box(A[2][0] - 1, A[2][1] - 1, 3 * k + 2, 2 * k, L.foot);
	};
	// Back limbs (darker), then the body, then the front limbs.
	if (L.tail) {
		const h = J.hip;
		const wag = Math.sin(t * 3) * 2;
		thick(g, h, [h[0] - 5, h[1] + 3], 3, L.dark);
		thick(g, [h[0] - 5, h[1] + 3], [h[0] - 10, h[1] + 8 + wag], 2, L.dark);
		thick(g, [h[0] - 10, h[1] + 8 + wag], [h[0] - 15, h[1] + 9 + wag], 1, L.tail);
	}
	if (L.band) {
		const hb = headBox(f, J);
		const fl = Math.sin(t * 8) * 1.5;
		thick(g, [hb.x, hb.y + 2], [hb.x - 4, hb.y + 4 + fl], 1, L.band);
		thick(g, [hb.x, hb.y + 3], [hb.x - 5, hb.y + 7 - fl], 1, L.band);
	}
	if (J.ba2) arm(J.ba2, L.armDark, INK);
	arm(J.ba, L.armDark, INK);
	leg(J.bl, L.legsDark, INK);
	// Torso.
	// The shoulders sit at neck height, so the head stays clear of the chest.
	const chestA = [lerp(J.hip[0], J.neck[0], 0.4), lerp(J.hip[1], J.neck[1], 0.4)];
	const chestB = [lerp(J.hip[0], J.neck[0], 0.62), lerp(J.hip[1], J.neck[1], 0.62)];
	const top = [lerp(J.hip[0], J.neck[0], 0.72), lerp(J.hip[1], J.neck[1], 0.72)];
	thick(g, J.hip, top, Math.round(7 * k) + 2, INK);
	thick(g, chestA, chestB, Math.round(9 * k) + 2, INK);
	thick(g, J.hip, top, Math.round(7 * k), L.top);
	thick(g, chestA, chestB, Math.round(9 * k), L.top);
	// Side shading on the back half of the torso.
	thick(g, [J.hip[0] - 3 * k, J.hip[1] - 1], [chestB[0] - 4 * k, chestB[1]], 1, L.dark);
	if (L.robe) {
		// A robe skirt over the hips.
		thick(g, [J.hip[0] - 3, J.hip[1]], [J.hip[0] - 5, J.hip[1] + 7], 4, L.dark);
		thick(g, [J.hip[0] + 2, J.hip[1]], [J.hip[0] + 4, J.hip[1] + 7], 4, L.top);
	}
	if (L.top === '#e2a46c' || L.top === '#b8743a') {
		// Bare chest: a little muscle shading.
		g.fillStyle = L.dark;
		const c = [lerp(J.hip[0], J.neck[0], 0.7), lerp(J.hip[1], J.neck[1], 0.7)];
		g.fillRect(Math.round(c[0]), Math.round(c[1]), Math.round(2 * k), 1);
		g.fillRect(Math.round(c[0] - 1), Math.round(c[1] + 3 * k), 1, Math.round(2 * k));
	}
	if (L.sash) thick(g, [J.neck[0] + 2, J.neck[1] + 1], [J.hip[0] - 2, J.hip[1] - 1], 1, L.trim);
	g.fillStyle = L.belt;
	g.fillRect(Math.round(J.hip[0] - 4.5 * k), Math.round(J.hip[1] - 1), Math.round(9 * k), Math.round(2 * k));
	if (L.loin) {
		g.fillStyle = L.loin;
		g.fillRect(Math.round(J.hip[0] - 2 * k), Math.round(J.hip[1] + k), Math.round(5 * k), Math.round(6 * k));
	}
	leg(J.fl, L.legs, L.legsDark);
	if (f.headless) {
		g.fillStyle = '#c80000';
		g.fillRect(Math.round(J.neck[0] - 2), Math.round(J.neck[1] - 2), 4, 3);
		g.fillStyle = '#efe6c8';
		g.fillRect(Math.round(J.neck[0]), Math.round(J.neck[1] - 3), 1, 2);
	}
	const head = () => {
		if (f.headless) return;
		const hb = headBox(f, J);
		for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.drawImage(L.headInk, hb.x + dx, hb.y + dy);
		g.drawImage(L.headCv, hb.x, hb.y);
	};
	// A raised fist goes behind the head, so it never hides the face.
	const raised = J.fa[2][1] < J.neck[1] - 3;
	if (!raised) head();
	if (J.fa2) arm(J.fa2, L.arm, L.armDark);
	arm(J.fa, L.arm, L.armDark);
	if (raised) head();
	// Ink outline around everything, the 16-bit way.
	const img = g.getImageData(0, 0, OW, OH);
	const d = img.data;
	const solid = new Uint8Array(OW * OH);
	for (let i = 0; i < OW * OH; i++) solid[i] = d[i * 4 + 3] > 0 ? 1 : 0;
	for (let y = 1; y < OH - 1; y++)
		for (let x = 1; x < OW - 1; x++) {
			const i = y * OW + x;
			if (solid[i] || !(solid[i - 1] || solid[i + 1] || solid[i - OW] || solid[i + OW])) continue;
			d[i * 4] = 5;
			d[i * 4 + 1] = 5;
			d[i * 4 + 2] = 12;
			d[i * 4 + 3] = 255;
		}
	g.putImageData(img, 0, 0);
	return J;
}

function drawFighter(g, f, t, alpha = 1) {
	if (f.hidden) return null;
	const J = renderFighter(f, t);
	g.save();
	g.globalAlpha = alpha;
	g.translate(Math.round(f.x), Math.round(f.y - f.cy));
	g.rotate(f.rot);
	g.scale(f.dir * f.sx, f.sy);
	g.drawImage(f.off, -OX, -(OY - f.cy));
	g.restore();
	return J;
}

function headPos(f) {
	const J = joints(f);
	const hb = headBox(f, J);
	return toWorld(f, hb.x + hb.w / 2, hb.y + hb.h / 2);
}
function handPos(f, which = 'fa') {
	const J = joints(f);
	return toWorld(f, J[which][2][0], J[which][2][1]);
}
function chestPos(f) {
	const J = joints(f);
	return toWorld(f, lerp(J.hip[0], J.neck[0], 0.6), lerp(J.hip[1], J.neck[1], 0.6));
}

// ---------------------------------------------------------------- sounds

function sfxFor(s) {
	const on = () => !s.mute;
	return {
		whoosh: () => on() && noise({ dur: 0.35, vol: 0.28, type: 'bandpass', freq: 400, to: 2600, q: 1.4 }),
		chain: (n = 6) => {
			if (!on()) return;
			for (let i = 0; i < n; i++) {
				noise({ at: i * 0.05, dur: 0.04, vol: 0.16, type: 'highpass', freq: 3200 });
				tone({ freq: rand(2200, 3200), type: 'square', at: i * 0.05, dur: 0.03, vol: 0.025 });
			}
		},
		squelch: (v = 1) => {
			if (!on()) return;
			noise({ dur: 0.32, vol: 0.4 * v, type: 'lowpass', freq: 1600, to: 180, q: 7 });
			tone({ freq: 170, to: 55, type: 'sawtooth', dur: 0.28, vol: 0.12 * v });
		},
		crunch: () => {
			if (!on()) return;
			[0, 0.04, 0.09, 0.15, 0.2].forEach((at) => noise({ at, dur: 0.05, vol: 0.32, type: 'bandpass', freq: rand(1200, 2600), q: 2 }));
			noise({ dur: 0.2, vol: 0.3, type: 'lowpass', freq: 400 });
		},
		thud: (v = 1) => {
			if (!on()) return;
			tone({ freq: 95, to: 38, type: 'sine', dur: 0.28, vol: 0.45 * v });
			noise({ dur: 0.16, vol: 0.3 * v, type: 'lowpass', freq: 320 });
		},
		stomp: () => {
			if (!on()) return;
			tone({ freq: 75, to: 28, type: 'sine', dur: 0.5, vol: 0.6 });
			noise({ dur: 0.35, vol: 0.5, type: 'lowpass', freq: 240 });
		},
		boom: () => {
			if (!on()) return;
			tone({ freq: 58, to: 26, type: 'sine', dur: 1.6, vol: 0.55 });
			noise({ dur: 1.2, vol: 0.4, type: 'lowpass', freq: 160, to: 45 });
		},
		shout: () => {
			if (!on()) return;
			// A gravelly two-syllable bark: "COME HERE!"
			tone({ freq: 190, to: 150, type: 'sawtooth', dur: 0.2, vol: 0.12 });
			tone({ freq: 95, to: 80, type: 'square', dur: 0.2, vol: 0.06 });
			tone({ freq: 240, to: 105, type: 'sawtooth', at: 0.24, dur: 0.42, vol: 0.13 });
			tone({ freq: 120, to: 55, type: 'square', at: 0.24, dur: 0.42, vol: 0.06 });
		},
		kiai: () => {
			if (!on()) return;
			tone({ freq: 330, to: 760, type: 'square', dur: 0.32, vol: 0.09 });
			tone({ freq: 760, to: 620, type: 'square', at: 0.32, dur: 0.3, vol: 0.08 });
		},
		growl: () => {
			if (!on()) return;
			tone({ freq: 70, to: 55, type: 'sawtooth', dur: 0.7, vol: 0.14 });
			noise({ dur: 0.7, vol: 0.18, type: 'bandpass', freq: 220, q: 4 });
		},
		voice: () => {
			if (!on()) return;
			// A deep announcer drone, one beat per syllable.
			[0, 0.2, 0.38, 0.56].forEach((at, i) => {
				tone({ freq: 92 - i * 6, to: 84 - i * 6, type: 'sawtooth', at, dur: 0.2, vol: 0.13 });
				tone({ freq: 46 - i * 3, type: 'sine', at, dur: 0.22, vol: 0.2 });
			});
		},
		fanfare: () => {
			if (!on()) return;
			[392, 494, 587, 784, 0, 740, 784, 988].forEach((f, i) => f && tone({ freq: f, type: 'square', at: 0.3 + i * 0.11, dur: i === 7 ? 0.6 : 0.14, vol: 0.08 }));
		},
		ding: () => on() && tone({ freq: 880, to: 440, type: 'square', dur: 0.18, vol: 0.06 }),
	};
}

// ---------------------------------------------------------------- blood

const BLOOD = ['#c80000', '#a40000', '#e80b0b', '#820000'];

function spurt(s, x, y, n, { dir = 0, spread = Math.PI, speed = [40, 120], up = 0.6 } = {}) {
	for (let i = 0; i < n; i++) {
		const a = dir + rand(-spread / 2, spread / 2);
		const v = rand(speed[0], speed[1]);
		s.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - up * v * 0.5, c: BLOOD[i % 4], sz: Math.random() < 0.3 ? 2 : 1, fy: rand(0, 8) });
	}
}

/** A splat on the glass, in screen pixels. It grows fast, then drips. */
function splat(s, x, y, r, delay = 0) {
	const blobs = [{ dx: 0, dy: 0, r }];
	for (let i = 0; i < 4 + r; i++) {
		const a = rand(0, Math.PI * 2);
		const dist = rand(r * 0.6, r * 2);
		blobs.push({ dx: Math.cos(a) * dist, dy: Math.sin(a) * dist, r: rand(0.5, Math.max(1, r * 0.38)) });
	}
	for (let i = 0; i < 3; i++) blobs.push({ dx: rand(-r * 0.6, r * 0.6), dy: rand(-r * 0.6, r * 0.6), r: r * rand(0.45, 0.7) });
	const drips = [];
	for (let i = 0; i < 1 + r / 3; i++)
		drips.push({ dx: Math.round(rand(-r * 0.7, r * 0.7)), w: Math.random() < 0.5 ? 1 : 2, len: 0, max: rand(r, r * 4) + 4, v: rand(5, 15) });
	s.splats.push({ x, y, r, age: -delay, blobs, drips });
}

/**
 * A splat somewhere around the edges of the screen: the left or right margin,
 * or low down on the floor. It never lands in (or reaches into) the `keep`
 * column ({ x0, x1, y1 }: x0..x1 from the top of the screen down to y1), so
 * whatever is held up there stays in plain sight.
 */
function edgeSplat(s, r, delay = 0, keep = null) {
	const reach = (rr) => rr * 2.4 + 2; // how far the spatter around a splat can land
	for (let i = 0; i < 40; i++) {
		const zone = Math.random();
		let x, y;
		if (zone < 0.35) [x, y] = [rand(0, s.W * 0.12), rand(s.H * 0.1, s.H * 0.95)];
		else if (zone < 0.7) [x, y] = [rand(s.W * 0.88, s.W), rand(s.H * 0.1, s.H * 0.95)];
		else [x, y] = [rand(0, s.W), rand(s.G + 2, s.H)];
		let rr = r;
		if (keep && x + reach(rr) > keep.x0 && x - reach(rr) < keep.x1 && y - reach(rr) < keep.y1) {
			// Too close: a smaller splat that just clears the column, if any.
			const room = Math.max(x > keep.x1 ? x - keep.x1 : x < keep.x0 ? keep.x0 - x : 0, y > keep.y1 ? y - keep.y1 : 0);
			rr = Math.floor((room - 2) / 2.4);
			if (rr < 2) continue;
		}
		splat(s, x, y, rr, delay);
		return;
	}
}

function disc(g, cx, cy, r) {
	const R = Math.max(0.5, r);
	for (let dy = -Math.floor(R); dy <= Math.floor(R); dy++) {
		const w = Math.floor(Math.sqrt(R * R - dy * dy));
		g.fillRect(Math.round(cx - w), Math.round(cy + dy), w * 2 + 1, 1);
	}
}

function drawSplats(g, s, alpha) {
	if (alpha <= 0) return;
	g.save();
	g.globalAlpha = alpha * 0.93;
	for (const sp of s.splats) {
		if (sp.age < 0) continue;
		const k = Math.min(1, sp.age / 0.09);
		g.fillStyle = '#5a0008';
		for (const b of sp.blobs) disc(g, sp.x + b.dx * k, sp.y + b.dy * k, b.r * k + 1);
		for (const d of sp.drips) g.fillRect(sp.x + d.dx - 1, sp.y, d.w + 2, d.len + 1);
		g.fillStyle = '#b8000c';
		for (const b of sp.blobs) disc(g, sp.x + b.dx * k, sp.y + b.dy * k, b.r * k);
		for (const d of sp.drips) {
			g.fillRect(sp.x + d.dx, sp.y, d.w, d.len);
			disc(g, sp.x + d.dx + d.w / 2, sp.y + d.len, d.w * 0.8);
		}
		g.fillStyle = '#ff4a4a';
		disc(g, sp.x - sp.r * 0.35 * k, sp.y - sp.r * 0.35 * k, sp.r * 0.18 * k);
	}
	g.restore();
}

function gibCanvas(color, n) {
	const c = document.createElement('canvas');
	c.width = c.height = n + 2;
	const g = c.getContext('2d');
	g.fillStyle = INK;
	g.fillRect(0, 1, n + 2, n);
	g.fillRect(1, 0, n, n + 2);
	g.fillStyle = color;
	g.fillRect(1, 1, n, n);
	g.fillStyle = '#c80000';
	g.fillRect(1, n, n, 1);
	return c;
}
function boneCanvas() {
	return sprite(['kk...kk', 'kwkkkwk', '.kwwwk.', 'kwkkkwk', 'kk...kk'].map((r) => r), { k: INK, w: '#efe6c8' });
}

/** Turns a fighter into flying chunks and a lot of blood. */
function burst(s, f, power = 1) {
	const [cx, cy] = chestPos(f);
	const L = f.look;
	for (let i = 0; i < 26 * power; i++) {
		const a = rand(-Math.PI, 0) + rand(-0.4, 0.4);
		const v = rand(50, 170) * power;
		s.chunks.push({ x: cx + rand(-4, 4), y: cy + rand(-8, 8), vx: Math.cos(a) * v, vy: Math.sin(a) * v, rot: rand(0, 6), vr: rand(-14, 14), cv: gibCanvas(Math.random() < 0.25 ? '#c80000' : L.gibs[i % L.gibs.length], Math.round(rand(2, 4) * L.size)), fy: rand(0, 8) });
	}
	for (let i = 0; i < 5; i++) {
		const a = rand(-Math.PI * 0.9, -Math.PI * 0.1);
		const v = rand(60, 150) * power;
		s.chunks.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, rot: rand(0, 6), vr: rand(-10, 10), cv: boneCanvas(), fy: rand(0, 8) });
	}
	if (!f.headless) {
		const [hx, hy] = headPos(f);
		s.chunks.push({ x: hx, y: hy, vx: rand(-40, 40), vy: -rand(120, 170) * power, rot: 0, vr: rand(-8, 8), cv: L.headCv, fy: 4, big: true });
	}
	spurt(s, cx, cy, 170 * power, { dir: -Math.PI / 2, spread: Math.PI * 2, speed: [40, 210] });
}

function physics(s, dt) {
	const grav = 240;
	const floor = s.stain;
	for (let i = s.parts.length - 1; i >= 0; i--) {
		const p = s.parts[i];
		p.vy += grav * dt;
		p.x += p.vx * dt;
		p.y += p.vy * dt;
		if (p.y >= s.G + p.fy) {
			floor.fillStyle = p.c;
			floor.fillRect(Math.round(p.x) - 1, Math.round(s.G + p.fy), p.sz + 2, 1);
			s.parts.splice(i, 1);
		} else if (p.x < -10 || p.x > s.W + 10) s.parts.splice(i, 1);
	}
	for (const c of s.chunks) {
		if (c.rest) continue;
		c.vy += grav * dt;
		c.x += c.vx * dt;
		c.y += c.vy * dt;
		c.rot += c.vr * dt;
		if (c.x < 2 || c.x > s.W - 2) {
			c.vx = -c.vx * 0.5;
			c.x = clamp(c.x, 2, s.W - 2);
		}
		const fl = s.G + c.fy - c.cv.height / 2;
		if (c.y >= fl && c.vy > 0) {
			c.y = fl;
			floor.fillStyle = '#a40000';
			floor.fillRect(Math.round(c.x - 2), Math.round(s.G + c.fy), 5, 2);
			if (c.vy < 30) {
				c.rest = true;
				c.rot = Math.round(c.rot / (Math.PI / 2)) * (Math.PI / 2);
			}
			c.vy = -c.vy * 0.35;
			c.vx *= 0.55;
			c.vr *= 0.5;
		}
	}
	for (const sp of s.splats) {
		sp.age += dt;
		if (sp.age < 0.1) continue;
		for (const d of sp.drips) {
			if (d.len >= d.max) continue;
			d.len = Math.min(d.max, d.len + d.v * dt);
			d.v = Math.max(1.5, d.v * (1 - dt * 0.4));
		}
	}
	s.shake = Math.max(0, s.shake - dt * 14);
	s.flash = Math.max(0, s.flash - dt * 2.4);
}

// ---------------------------------------------------------------- the stage

function buildArena(W, H, G) {
	const c = document.createElement('canvas');
	c.width = W;
	c.height = H;
	const g = c.getContext('2d');
	// Night sky in dithered bands.
	const sky = ['#0d0618', '#140824', '#1b0b30', '#240f3a', '#2e1242'];
	const wallTop = Math.max(26, G - 58);
	for (let y = 0; y < wallTop; y++) {
		const b = Math.min(sky.length - 1, Math.floor((y / wallTop) * sky.length));
		g.fillStyle = sky[b];
		g.fillRect(0, y, W, 1);
		if (b + 1 < sky.length && ((y / wallTop) * sky.length) % 1 > 0.7) {
			g.fillStyle = sky[b + 1];
			for (let x = y % 2; x < W; x += 2) g.fillRect(x, y, 1, 1);
		}
	}
	// A dull red moon.
	const mr = Math.max(6, Math.round(Math.min(W, H) * 0.08));
	const mx = Math.round(W * 0.76);
	const my = Math.round(Math.max(24 + mr, Math.min(wallTop - mr - 30, H * 0.12 + mr + 10)));
	g.fillStyle = '#5a1420';
	disc(g, mx, my, mr + 2);
	g.fillStyle = '#b8383a';
	disc(g, mx, my, mr);
	g.fillStyle = '#d65a50';
	disc(g, mx - mr * 0.3, my - mr * 0.3, mr * 0.45);
	g.fillStyle = '#962a30';
	disc(g, mx + mr * 0.35, my + mr * 0.2, mr * 0.22);
	disc(g, mx - mr * 0.1, my + mr * 0.5, mr * 0.15);
	// Stars.
	g.fillStyle = '#8f7ab8';
	for (let i = 0; i < W / 6; i++) g.fillRect(Math.floor((i * 97.13) % W), Math.floor((i * 57.7) % (wallTop - 12)) + 22, 1, 1);
	// Far mountains.
	g.fillStyle = '#1a0d2a';
	for (let x = 0; x < W; x++) {
		const h = 10 + Math.abs(Math.sin(x * 0.045)) * 12 + Math.abs(Math.sin(x * 0.13 + 1)) * 5;
		g.fillRect(x, wallTop - h, 1, h);
	}
	// Temple wall: stone blocks.
	g.fillStyle = '#2c2538';
	g.fillRect(0, wallTop, W, G - wallTop);
	const bh = 6;
	for (let y = wallTop, row = 0; y < G; y += bh, row++) {
		g.fillStyle = '#1e1928';
		g.fillRect(0, y, W, 1);
		for (let x = (row % 2) * 7; x < W; x += 14) g.fillRect(x, y, 1, bh);
		g.fillStyle = '#3a3248';
		for (let x = (row % 2) * 7 + 1; x < W; x += 14) g.fillRect(x, y + 1, 12, 1);
	}
	g.fillStyle = '#4a4158';
	g.fillRect(0, wallTop - 2, W, 2);
	g.fillStyle = '#15101e';
	g.fillRect(0, wallTop, W, 1);
	// Pillars, banners.
	const pillars = [Math.round(W * 0.1), Math.round(W * 0.9)];
	for (const px of pillars) {
		g.fillStyle = '#3e3550';
		g.fillRect(px - 5, wallTop - 6, 10, G - wallTop + 6);
		g.fillStyle = '#524868';
		g.fillRect(px - 5, wallTop - 6, 2, G - wallTop + 6);
		g.fillStyle = '#231d2e';
		g.fillRect(px + 4, wallTop - 6, 1, G - wallTop + 6);
		g.fillStyle = '#5a5070';
		g.fillRect(px - 7, wallTop - 9, 14, 3);
	}
	const bw = Math.max(8, Math.round(W * 0.05));
	for (const bx of [Math.round(W * 0.3), Math.round(W * 0.7)]) {
		const top = wallTop + 2;
		const bh2 = Math.round((G - wallTop) * 0.62);
		g.fillStyle = '#4a0a14';
		g.fillRect(bx - bw / 2 - 1, top, bw + 2, bh2 + 1);
		g.fillStyle = '#7a1020';
		g.fillRect(bx - bw / 2, top, bw, bh2);
		g.fillStyle = '#7a1020';
		for (let i = 0; i < bw / 2; i++) g.fillRect(bx - bw / 2 + i, top + bh2, bw - i * 2, 1);
		// Our sigil: a gold circle cut by two spears.
		g.fillStyle = '#d9a400';
		const cy = top + Math.round(bh2 * 0.42);
		disc(g, bx, cy, Math.max(2, bw * 0.28));
		g.fillStyle = '#7a1020';
		disc(g, bx, cy, Math.max(1, bw * 0.28 - 1.5));
		g.fillStyle = '#f5d300';
		thick(g, [bx - bw * 0.35, cy + bw * 0.35], [bx + bw * 0.35, cy - bw * 0.35], 1, '#f5d300');
		thick(g, [bx + bw * 0.35, cy + bw * 0.35], [bx - bw * 0.35, cy - bw * 0.35], 1, '#f5d300');
	}
	// Stone floor in perspective.
	for (let y = G; y < H; y++) {
		const k = (y - G) / Math.max(1, H - G);
		g.fillStyle = k < 0.02 ? '#5a5068' : y % 2 ? '#2a2434' : '#2e2838';
		g.fillRect(0, y, W, 1);
	}
	g.fillStyle = '#1c1726';
	let step = 3;
	for (let y = G + 3; y < H; y += step, step += 2) g.fillRect(0, y, W, 1);
	for (let i = -12; i <= 12; i++) {
		const x0 = W / 2 + i * 22;
		thick(g, [x0, G + 1], [W / 2 + i * 22 * 3.2, H + 4], 1, '#1c1726');
	}
	return { cv: c, pillars, wallTop };
}

function drawTorches(g, s, t) {
	for (const px of s.arena.pillars) {
		const y = s.arena.wallTop - 10;
		g.fillStyle = 'rgba(255,149,0,0.08)';
		disc(g, px, y - 3, 12);
		g.fillStyle = '#3a2416';
		g.fillRect(px - 3, y, 6, 2);
		for (let i = 0; i < 5; i++) {
			const h = 4 + Math.round(2 + Math.sin(t * 7 + i * 1.7 + px) * 2);
			const x = px - 2 + i;
			g.fillStyle = '#ff2200';
			g.fillRect(x, y - h, 1, h);
			g.fillStyle = '#ff9500';
			g.fillRect(x, y - Math.round(h * 0.7), 1, Math.round(h * 0.7));
			if (i > 0 && i < 4) {
				g.fillStyle = '#fff700';
				g.fillRect(x, y - Math.round(h * 0.35), 1, Math.round(h * 0.35));
			}
		}
	}
}

function drawBars(g, s) {
	const m = 4;
	const bw = Math.min(110, Math.floor((s.W - 3 * m) / 2));
	const y = 11;
	const bar = (x, hp, ghost, right, name) => {
		g.fillStyle = INK;
		g.fillRect(x - 1, y - 1, bw + 2, 7);
		g.fillStyle = '#4a0010';
		g.fillRect(x, y, bw, 5);
		const gw = Math.round(bw * ghost);
		const hw = Math.round(bw * hp);
		g.fillStyle = '#e01a2e';
		g.fillRect(right ? x + bw - gw : x, y, gw, 5);
		g.fillStyle = '#39d12f';
		g.fillRect(right ? x + bw - hw : x, y, hw, 5);
		g.fillStyle = '#a8ff7a';
		g.fillRect(right ? x + bw - hw : x, y, hw, 1);
		g.fillStyle = '#fefefe';
		g.fillRect(x - 1, y - 1, bw + 2, 1);
		text(g, name, right ? x + bw - textWidth(name) : x, 2, '#fff27a');
	};
	bar(m, s.hpA, Math.max(s.hpA, s.ghostA), false, s.A.look.name);
	bar(s.W - m - bw, s.hpB, Math.max(s.hpB, s.ghostB), true, s.B.look.name);
	// Wins: two gold medallions under the winner's bar.
	for (let i = 0; i < 2; i++) {
		g.fillStyle = INK;
		disc(g, m + 3 + i * 7, y + 10, 3);
		g.fillStyle = '#f5d300';
		disc(g, m + 3 + i * 7, y + 10, 2);
	}
}

function drawBubble(g, s, b) {
	const w = textWidth(b.text) + 6;
	const h = 11;
	const x = Math.round(clamp(b.x - w / 2, 2, s.W - w - 2));
	const y = Math.round(Math.max(22, b.y - h - 6));
	g.fillStyle = INK;
	g.fillRect(x - 1, y - 1, w + 2, h + 2);
	g.fillStyle = '#fefefe';
	g.fillRect(x, y, w, h);
	const tx = Math.round(clamp(b.x, x + 3, x + w - 4));
	g.fillStyle = INK;
	g.fillRect(tx - 2, y + h + 1, 5, 1);
	g.fillRect(tx - 1, y + h + 2, 3, 2);
	g.fillStyle = '#fefefe';
	g.fillRect(tx - 1, y + h, 3, 1);
	g.fillRect(tx, y + h + 1, 1, 2);
	text(g, b.text, x + 3, y + 2, b.color || '#c80000', 1, null);
}

/**
 * Draws a title. With `band`, a dark backing band fades in behind it first
 * (the closing title is drawn last, over all the blood, and has to read).
 */
function drawTitle(g, s, T, age, y0, band = false) {
	if (!T || age < 0) return;
	if (band) {
		const sc = T.sc;
		const x0 = Math.max(0, Math.min(...T.letters.map((l) => l.x)) - 4 * sc);
		const x1 = Math.min(s.W, Math.max(...T.letters.map((l) => l.x)) + 1 + 9 * sc);
		const top = Math.max(0, y0 - 3 * sc);
		const bot = Math.min(s.H, y0 + T.h + 2 * sc);
		const a = clamp(age / 0.15);
		g.save();
		g.globalAlpha = a * 0.84;
		g.fillStyle = INK;
		g.fillRect(x0, top, x1 - x0, bot - top);
		// Thin rules in the title's color along the top and bottom edge.
		g.globalAlpha = a;
		g.fillStyle = T.rows[2];
		g.fillRect(x0, top, x1 - x0, 1);
		g.fillRect(x0, bot - 1, x1 - x0, 1);
		g.restore();
	}
	const placed = [];
	for (const l of T.letters) {
		const tt = age - l.i * 0.04;
		if (tt < 0) continue;
		const drop = Math.max(0, 1 - tt / 0.16);
		const bounce = tt > 0.16 && tt < 0.3 ? -Math.sin(((tt - 0.16) / 0.14) * Math.PI) * T.sc : 0;
		placed.push([l, l.x + 1 - l.cv.o, Math.round(y0 + l.y - drop * drop * 40 + bounce) + 1 - l.cv.o]);
	}
	for (const [l, x, y] of placed) g.drawImage(l.cv.ink, x, y);
	for (const [l, x, y] of placed) g.drawImage(l.cv.face, x, y);
	if (T.rows === RED_ROWS && age > 0.7) {
		// Blood drips from the bottom of the letters.
		g.fillStyle = '#a40000';
		for (const l of T.letters) {
			for (const dr of l.drips || (l.drips = [{ x: Math.floor(rand(1, 4)) * T.sc + 1, max: rand(4, 14), v: rand(4, 9) }])) {
				const len = Math.min(dr.max, (age - 0.7) * dr.v);
				const x = l.x + dr.x;
				const y = Math.round(y0 + l.y + 7 * T.sc + 1);
				g.fillRect(x, y, Math.max(1, T.sc - 1), Math.round(len));
				g.fillRect(x - (T.sc > 2 ? 1 : 0), y + Math.round(len), Math.max(1, T.sc - 1) + (T.sc > 2 ? 2 : 0), Math.max(1, T.sc - 1));
			}
		}
	}
	if (T.rows === GOLD_ROWS && age > 0.8) {
		// Slow twinkles around the gold letters (well under 3 per second).
		for (let i = 0; i < 6; i++) {
			const l = T.letters[(i * 5) % T.letters.length];
			const a = 0.5 + 0.5 * Math.sin(age * 2.2 + i * 1.9);
			if (a < 0.35) continue;
			const x = l.x + ((i * 7) % 5) * T.sc;
			const y = Math.round(y0 + l.y + ((i * 3) % 7) * T.sc);
			g.fillStyle = `rgba(255,255,240,${a})`;
			g.fillRect(x - 2, y, 5, 1);
			g.fillRect(x, y - 2, 1, 5);
		}
	}
}

// ---------------------------------------------------------------- the scenes

const SCENES = [
	{
		a: 'hornet', b: 'glacier', title: 'FATALITY', rows: RED_ROWS,
		line: 'Fighting-game finishing move: Hornet, a yellow ninja, harpoons Glacier, a blue ice ninja, with a chained spear, yanks Glacier in and blows the ice ninja to pixel bits. Fatality.',
		toast: 'FATALITY: Hornet wins.',
		setup(s) {
			s.spear = null;
		},
		step(s, t, dt, at, sfx) {
			const { A, B } = s;
			at(1.0, () => {
				s.bubble = { text: 'COME HERE!', who: A, until: 2.4 };
				sfx.shout();
			});
			if (t < 1.0) A.pose = P.idle;
			else if (t < 1.4) A.pose = mix(P.idle, P.windup, ease(span(t, 1.0, 1.3)));
			at(1.4, () => {
				const [hx, hy] = handPos(A);
				s.spear = { x: hx, y: hy, tx: chestPos(B)[0] - 2 * B.dir, ty: chestPos(B)[1], stuck: false };
				sfx.whoosh();
				sfx.chain(8);
			});
			const sp = s.spear;
			if (sp && !sp.stuck && !sp.gone) {
				A.pose = mix(P.windup, P.throw, ease(span(t, 1.4, 1.55)));
				const dx = sp.tx - sp.x;
				const step = 300 * dt * Math.sign(dx);
				sp.y = lerp(sp.y, sp.ty, 0.2);
				if (Math.abs(step) >= Math.abs(dx)) {
					sp.x = sp.tx;
					sp.stuck = true;
					s.hitT = t;
				} else sp.x += step;
			}
			if (s.hitT === undefined) {
				B.pose = mix(P.dazed, { ...P.dazed, lean: -2 }, 0.5 + 0.5 * Math.sin(t * 3));
				return;
			}
			const h = t - s.hitT;
			at(s.hitT, () => {
				sfx.squelch();
				sfx.crunch();
				s.hpB = 0;
				s.shake = 3;
				const [cx, cy] = chestPos(B);
				spurt(s, cx, cy, 40, { dir: B.dir > 0 ? Math.PI : 0, spread: 1.4, speed: [50, 140] });
				splat(s, s.W * 0.5 + rand(-20, 20), s.H * 0.42, 6);
				splat(s, s.W * 0.66, s.H * 0.3, 4, 0.12);
				splat(s, s.W * 0.38, s.H * 0.55, 3, 0.2);
			});
			at(s.hitT + 0.3, () => {
				sfx.squelch(0.6);
				splat(s, s.W * rand(0.2, 0.8), s.H * rand(0.2, 0.5), 5);
			});
			at(s.hitT + 0.55, () => splat(s, s.W * rand(0.2, 0.8), s.H * rand(0.25, 0.6), 4));
			if (h < 0.75) {
				A.pose = P.throw;
				B.pose = P.impaled;
				B.x = s.bx + Math.sin(h * 40) * (h < 0.4 ? 1 : 0);
				if (Math.random() < 0.7) {
					const [cx, cy] = chestPos(B);
					spurt(s, cx, cy, 2, { dir: -Math.PI / 2 - 0.4 * B.dir, spread: 1, speed: [60, 130] });
				}
				s.spear.x = chestPos(B)[0] - 2 * B.dir;
				s.spear.y = chestPos(B)[1];
				return;
			}
			at(s.hitT + 0.75, () => {
				sfx.chain(10);
				sfx.whoosh();
			});
			const yank = span(h, 0.75, 1.2);
			if (yank < 1) {
				A.pose = mix(P.throw, P.pull, ease(span(h, 0.75, 0.9)));
				B.pose = P.yanked;
				const k = yank * yank;
				B.x = lerp(s.bx, A.x + 15 * A.dir, k);
				B.y = s.G - Math.sin(k * Math.PI) * 10;
				const [cx, cy] = chestPos(B);
				s.spear.x = cx - 2 * B.dir;
				s.spear.y = cy;
				if (Math.random() < 0.6) spurt(s, cx, cy, 2, { dir: -Math.PI / 2, spread: 1.2, speed: [40, 100] });
				return;
			}
			at(s.hitT + 1.2, () => {
				burst(s, B, 1.1);
				B.hidden = true;
				s.spear.gone = true;
				s.shake = 7;
				s.flash = 0.55;
				sfx.boom();
				sfx.crunch();
				sfx.squelch();
				for (let i = 0; i < 9; i++) splat(s, rand(s.W * 0.06, s.W * 0.94), rand(s.H * 0.12, s.H * 0.85), Math.round(rand(3, 10)), rand(0, 0.35));
				s.titleAt = t + 1.3;
			});
			A.pose = mix(P.pull, P.win, ease(span(h, 1.3, 1.7)));
		},
		draw(s, g) {
			const sp = s.spear;
			if (!sp || sp.gone) return;
			const [hx, hy] = handPos(s.A);
			const n = Math.max(1, Math.round(Math.abs(sp.x - hx) / 2));
			for (let i = 0; i <= n; i++) {
				const k = i / n;
				const sag = sp.stuck ? Math.sin(k * Math.PI) * 2 : 0;
				g.fillStyle = i % 2 ? '#7a7a88' : '#d8d8e4';
				g.fillRect(Math.round(lerp(hx, sp.x, k)), Math.round(lerp(hy, sp.y, k) + sag), i % 2 ? 1 : 2, i % 2 ? 2 : 1);
			}
			// The spearhead, pointing at the target (an arrowhead, 7px long).
			const d = Math.sign(sp.tx - hx) || 1;
			const x = Math.round(sp.x);
			const y = Math.round(sp.y);
			const head = (c, grow) => {
				g.fillStyle = c;
				for (let i = 0; i < 6; i++) {
					const half = Math.min(i, 5 - i < 2 ? 2 : i) >> 1;
					g.fillRect(x + d * (2 - i) - (grow ? 1 : 0), y - half - (grow ? 1 : 0), 1 + (grow ? 2 : 0), half * 2 + 1 + (grow ? 2 : 0));
				}
			};
			head(INK, true);
			head('#d8d8e4', false);
			g.fillStyle = '#7a7a88';
			g.fillRect(x + d * -3, y, 1, 1);
			g.fillStyle = '#f5d300';
			g.fillRect(x + d * -4, y - 1, 1, 3);
		},
	},
	{
		a: 'lotus', b: 'slither', title: 'FATALITY', rows: RED_ROWS,
		line: 'Fighting-game finishing move: Lotus, a monk in a red headband, flying-kicks Slither, a green lizard ninja, so hard that Slither splats against the edge of the screen. Fatality.',
		toast: 'FATALITY: Lotus wins.',
		setup(s) {
			s.trail = [];
		},
		step(s, t, dt, at, sfx) {
			const { A, B } = s;
			at(1.0, () => {
				s.bubble = { text: 'HIIYAAA!', who: A, until: 2.0, color: '#c80000' };
				sfx.kiai();
			});
			if (t < 1.0) A.pose = P.idle;
			else if (t < 1.3) A.pose = mix(P.idle, P.crouch, ease(span(t, 1.0, 1.2)));
			at(1.3, () => sfx.whoosh());
			const contactX = s.bx - 22;
			if (t >= 1.3 && s.kickT === undefined) {
				const k = span(t, 1.3, 1.72);
				A.pose = mix(P.crouch, P.kick, ease(span(t, 1.3, 1.42)));
				A.x = lerp(s.ax, contactX, ease(k));
				A.y = s.G - Math.sin(k * Math.PI) * 12 - (k > 0.5 ? 0 : 0);
				A.rot = -0.25 * Math.sin(Math.min(1, k * 1.5) * Math.PI * 0.5);
				s.trail.unshift({ x: A.x, y: A.y, rot: A.rot });
				s.trail.length = Math.min(s.trail.length, 12);
				if (k >= 1) {
					s.kickT = t;
					sfx.crunch();
					sfx.thud();
					s.hpB = 0;
					s.shake = 4;
					const [cx, cy] = chestPos(B);
					spurt(s, cx, cy, 30, { dir: 0, spread: 1.2, speed: [60, 160] });
					splat(s, cx + 8, cy - 6, 4);
					B.cy = 17;
					B.y = s.G - 0;
					B.vx = 360;
					B.vy = -70;
					B.pose = P.tumble;
				}
			}
			if (s.kickT === undefined) {
				B.pose = mix(P.dazed, { ...P.dazed, lean: -2 }, 0.5 + 0.5 * Math.sin(t * 3));
				return;
			}
			const h = t - s.kickT;
			// Lotus drops back down and bows.
			if (h < 0.35) {
				const k = span(h, 0, 0.35);
				A.x = lerp(contactX, contactX - 6, k);
				A.y = s.G - (1 - k) * 8;
				A.rot = lerp(A.rot, 0, k);
				A.pose = mix(P.kick, P.idle, ease(k));
			} else {
				A.rot = 0;
				A.y = s.G;
				A.pose = mix(P.idle, P.punch, ease(span(h, 1.4, 1.6)));
			}
			s.trail.unshift(null);
			s.trail.length = Math.min(s.trail.length, 12);
			if (s.splatT === undefined) {
				B.vy += 160 * dt;
				B.x += B.vx * dt;
				B.y += B.vy * dt;
				B.rot -= 9 * dt;
				if (Math.random() < 0.8) {
					const [cx, cy] = chestPos(B);
					spurt(s, cx, cy, 1, { dir: Math.PI, spread: 1, speed: [10, 40] });
				}
				if (B.x >= s.W - 6) {
					s.splatT = t;
					s.splatY = B.y;
					B.x = s.W - 5;
					B.rot = 0;
					B.cy = 17;
					B.sx = 0.45;
					B.sy = 1.12;
					B.dir = 1;
					B.pose = { ...P.tumble, fa: [170, 0], ba: [-170, 0], fl: [25, 0], bl: [-25, 0] };
					s.hpB = 0;
					s.shake = 7;
					s.flash = 0.45;
					sfx.squelch();
					sfx.crunch();
					sfx.boom();
					const cy = B.y - 17;
					spurt(s, s.W - 4, cy, 160, { dir: Math.PI, spread: 2.4, speed: [40, 220] });
					for (let i = 0; i < 6; i++)
						s.chunks.push({ x: s.W - 6, y: cy + rand(-10, 10), vx: -rand(20, 120), vy: -rand(20, 140), rot: 0, vr: rand(-12, 12), cv: gibCanvas(B.look.gibs[i % 5], 3), fy: rand(0, 8) });
					s.chunks.push({ x: s.W - 8, y: cy, vx: -rand(30, 90), vy: -rand(60, 120), rot: 0, vr: 8, cv: boneCanvas(), fy: 4 });
					splat(s, s.W - 10, cy - 4, 11);
					splat(s, s.W - 26, cy - 18, 6, 0.08);
					splat(s, s.W - 20, cy + 14, 7, 0.14);
					for (let i = 0; i < 6; i++) splat(s, rand(s.W * 0.1, s.W * 0.9), rand(s.H * 0.12, s.H * 0.8), Math.round(rand(3, 8)), rand(0.05, 0.4));
					s.titleAt = t + 1.4;
				}
				return;
			}
			// Flattened against the edge, slowly sliding down it.
			const sh = t - s.splatT;
			const k = span(sh, 0.5, 2.4);
			B.y = lerp(s.splatY, s.G + 17 * 0.12, k * k);
			s.stain.fillStyle = '#a40000';
			s.stain.fillRect(s.W - 7, Math.round(B.y - 26), 5, 4);
			s.stain.fillStyle = '#820000';
			s.stain.fillRect(s.W - 4, Math.round(B.y - 30), 3, 4);
			at(s.splatT + 0.5, () => sfx.squelch(0.5));
		},
		drawBack(s, g, t) {
			// Afterimages of the flying kick.
			for (let i = 3; i < s.trail.length; i += 3) {
				const tr = s.trail[i];
				if (!tr) continue;
				const A = s.A;
				const keep = [A.x, A.y, A.rot];
				[A.x, A.y, A.rot] = [tr.x, tr.y, tr.rot];
				drawFighter(g, A, t, 0.32 - i * 0.02);
				[A.x, A.y, A.rot] = keep;
			}
		},
		draw(s, g) {
			// The wall smear where Slither hit the glass edge.
			if (s.splatT === undefined) return;
			g.fillStyle = '#a40000';
			g.fillRect(s.W - 3, Math.round(s.splatY - 30), 3, Math.round(s.B.y - s.splatY + 28));
		},
	},
	{
		a: 'kragg', b: 'stormhat', title: 'FLAWLESS VICTORY!', rows: GOLD_ROWS,
		line: 'Fighting-game finishing move: Kragg, a four-armed giant, rips off the head of Stormhat, a lightning monk in a straw hat, spine and all, then stomps the body flat. Flawless victory!',
		toast: 'FLAWLESS VICTORY! Kragg wins.',
		setup(s) {
			s.A.x = s.ax - 6;
			s.head = null;
			s.ax = s.A.x;
			// Where the ripped-off head and its spine are held up (from the
			// victim's spot to Kragg's raised hand): no blood on the glass there.
			s.keep = { x0: s.bx - 34, x1: s.bx + 26, y1: s.G - 16 };
		},
		step(s, t, dt, at, sfx) {
			const { A, B } = s;
			const grabX = s.bx - 24;
			// The walk up: heavy steps that shake the floor.
			if (t < 0.8) A.pose = P.idle;
			else if (t < 2.6) {
				const k = span(t, 0.8, 2.6);
				A.x = lerp(s.ax, grabX, k);
				const ph = (t - 0.8) * Math.PI * 2 * 1.4;
				A.pose = mix(P.walkA, P.walkB, 0.5 + 0.5 * Math.sin(ph));
				const step = Math.floor((t - 0.8) * 2.8);
				at(0.8 + (step + 0.5) / 2.8, () => {
					sfx.thud(0.8);
					s.shake = Math.max(s.shake, 1.6);
				});
			}
			at(0.9, () => sfx.growl());
			if (t >= 2.6 && t < 3.0) A.pose = mix(A.pose, P.grab, ease(span(t, 2.6, 2.85)));
			if (t < 3.5) {
				B.pose = t < 2.9 ? mix(P.dazed, { ...P.dazed, lean: -2 }, 0.5 + 0.5 * Math.sin(t * 3)) : P.limp;
				if (t >= 2.9) {
					B.y = s.G - 3 - (Math.random() < 0.5 ? 1 : 0);
					A.x = grabX + (Math.random() < 0.5 ? 1 : 0);
				}
			}
			at(2.9, () => {
				sfx.growl();
				sfx.crunch();
			});
			at(3.5, () => {
				const [hx, hy] = headPos(B);
				s.head = { x: hx, y: hy };
				B.headless = true;
				B.y = s.G;
				A.x = grabX;
				s.hpB = 0;
				s.shake = 5;
				sfx.crunch();
				sfx.squelch();
				sfx.thud();
				// The spray hits the glass around the edges, never over the
				// trophy: the head and spine have to read the whole time.
				edgeSplat(s, 7, 0, s.keep);
				edgeSplat(s, 5, 0.1, s.keep);
				edgeSplat(s, 4, 0.18, s.keep);
			});
			if (t >= 3.5) {
				// The trophy goes up in a high hand; the body fountains, buckles, falls.
				A.pose = t < 4.6 ? mix(P.rip, P.trophy, ease(span(t, 3.5, 3.9))) : A.pose;
				const [hx, hy] = handPos(A);
				s.head.x = lerp(s.head.x, hx, 0.35);
				s.head.y = lerp(s.head.y, hy - 4, 0.35);
				if (t < 4.6) {
					const [nx, ny] = toWorld(B, joints(B).neck[0], joints(B).neck[1]);
					if (Math.random() < 0.85) spurt(s, nx, ny, 3, { dir: -Math.PI / 2, spread: 0.7, speed: [80, 170], up: 0 });
				}
				const fall = span(t, 3.8, 4.3);
				B.pose = mix(P.limp, { ...P.limp, fl: [60, 120], bl: [40, 110] }, span(t, 3.6, 3.85));
				B.rot = (Math.PI / 2) * fall * fall;
				B.y = s.G - 2 * fall;
				at(4.3, () => {
					sfx.thud();
					s.shake = 3;
				});
			}
			if (t >= 4.6 && s.stompT === undefined) {
				// Step in, knee up...
				const k = span(t, 4.6, 4.9);
				A.x = lerp(grabX, s.bx - 4, ease(k));
				A.pose = mix(P.trophy, P.kneeUp, ease(span(t, 4.7, 5.0)));
				if (t >= 5.05) {
					s.stompT = t;
				}
			}
			if (s.stompT !== undefined) {
				A.pose = mix(P.kneeUp, P.stomp, ease(span(t, s.stompT, s.stompT + 0.08)));
				at(s.stompT + 0.08, () => {
					burst(s, B, 1.2);
					B.hidden = true;
					s.shake = 8;
					s.flash = 0.5;
					s.flashColor = '#ff2a2a';
					sfx.stomp();
					sfx.squelch();
					sfx.crunch();
					sfx.boom();
					for (let i = 0; i < 11; i++) edgeSplat(s, Math.round(rand(3, 12)), rand(0, 0.4), s.keep);
					s.titleAt = t + 0.6;
				});
				if (t > s.stompT + 0.8) A.pose = mix(P.stomp, P.trophy, ease(span(t, s.stompT + 0.8, s.stompT + 1.2)));
			}
		},
		draw(s, g, t) {
			// Stormhat's sparks while dazed, then the head and its dangling spine.
			const h = s.head;
			if (!h) {
				if (t < 2.9) {
					const [hx, hy] = headPos(s.B);
					g.fillStyle = '#bff6ff';
					for (let i = 0; i < 3; i++) {
						const a = t * 4 + (i * Math.PI * 2) / 3;
						g.fillRect(Math.round(hx + Math.cos(a) * 7), Math.round(hy - 9 + Math.sin(a) * 2), 1, 1);
					}
				}
				return;
			}
			const cv = s.B.look.headCv;
			const sway = Math.sin(t * 5) * 0.15;
			const sx = Math.round(h.x);
			const sy = Math.round(h.y + cv.height / 2 - 1);
			for (let i = 0; i < 9; i++) {
				const x = Math.round(sx + Math.sin(sway * i) * i);
				const y = sy + i * 2;
				g.fillStyle = INK;
				g.fillRect(x - 2, y - 1, 5, 3);
				g.fillStyle = i % 2 ? '#c8bc98' : '#efe6c8';
				g.fillRect(x - 1, y, 3, 2);
				if (i % 3 === 1) {
					g.fillStyle = '#c80000';
					g.fillRect(x + 1, y + 1, 1, 1);
				}
			}
			if (Math.random() < 0.3) s.parts.push({ x: sx, y: sy + 18, vx: rand(-5, 5), vy: 10, c: '#a40000', sz: 1, fy: rand(0, 8) });
			g.drawImage(cv, Math.round(h.x - cv.width / 2), Math.round(h.y - cv.height / 2));
		},
	},
];

// ---------------------------------------------------------------- runner

let memNext = 0;
function takeScene() {
	let i = memNext;
	try {
		const v = parseInt(localStorage.getItem(KEY) || '0', 10);
		if (Number.isFinite(v)) i = ((v % SCENE_COUNT) + SCENE_COUNT) % SCENE_COUNT;
	} catch {
		/* storage blocked: keep cycling in memory */
	}
	memNext = (i + 1) % SCENE_COUNT;
	try {
		localStorage.setItem(KEY, String(memNext));
	} catch {
		/* ignore */
	}
	return i;
}

let styled = false;
function injectStyles() {
	if (styled) return;
	styled = true;
	const css = document.createElement('style');
	css.textContent = `
.kombat-layer { position: fixed; inset: 0; z-index: ${Z.effect}; overflow: hidden; cursor: pointer; opacity: 0; transition: opacity 250ms; }
.kombat-layer.on { opacity: 1; }
.kombat-layer canvas { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; }
.kombat-sr { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }
html.motion-off .kombat-layer { transition: none; }
`;
	document.head.append(css);
}

let active = null;
const TITLE_HOLD = 2.6;
const FADE = 0.6;

/**
 * Plays the next finishing move (or opts.scene). Returns a close function,
 * or null when it didn't start (it is already on, or another cheat effect,
 * the Goat or Zeus has the screen).
 * @param {{ scene?: number, onClose?: () => void }} [opts]
 */
export function kombat(opts = {}) {
	if (active) return null;
	buildLooks();
	injectStyles();
	const idx = Number.isInteger(opts.scene) ? ((opts.scene % SCENE_COUNT) + SCENE_COUNT) % SCENE_COUNT : takeScene();
	const sc = SCENES[idx];
	const still = motionOff();
	// One cheat effect at a time (and never over the Goat or Zeus).
	const endEffect = claimCheat({ quiet: true });
	if (!endEffect) return null;

	const scale = innerWidth < 360 ? 2 : Math.max(3, Math.min(7, Math.round(innerWidth / 213)));
	const W = Math.ceil(innerWidth / scale);
	const H = Math.ceil(innerHeight / scale);
	const G = Math.min(H - 14, Math.round(H * 0.5 + 50));
	const d = Math.round(Math.min(W * 0.25, 72));
	const cx = Math.round(W / 2);

	const layer = document.createElement('div');
	layer.className = 'kombat-layer';
	const canvas = document.createElement('canvas');
	canvas.width = W;
	canvas.height = H;
	canvas.setAttribute('aria-hidden', 'true');
	const sr = document.createElement('p');
	sr.className = 'kombat-sr';
	sr.setAttribute('role', 'status');
	layer.append(canvas, sr);
	document.body.append(layer);
	const g = canvas.getContext('2d');
	g.imageSmoothingEnabled = false;
	const stainCv = document.createElement('canvas');
	stainCv.width = W;
	stainCv.height = H;

	const s = {
		W, H, G, t: 0, mute: false,
		A: fighter(LOOKS[sc.a], cx - d, G, 1),
		B: fighter(LOOKS[sc.b], cx + d, G, -1),
		ax: cx - d, bx: cx + d,
		parts: [], chunks: [], splats: [], shake: 0, flash: 0, flashColor: '#fefefe',
		hpA: 1, hpB: 0.12, ghostA: 1, ghostB: 0.12,
		stain: stainCv.getContext('2d'),
		arena: buildArena(W, H, G),
		fired: new Set(),
		title: makeTitle(sc.title, W, sc.rows, 4),
		announce: makeTitle('FINISH!', W, YELLOW_ROWS, 3),
	};
	s.B.pose = P.dazed;
	sc.setup(s);
	const sfx = sfxFor(s);
	// Runs fn once, the first frame at or after the given time.
	const at = (time, fn) => {
		const key = time + ':' + fn.toString();
		if (s.t >= time && !s.fired.has(key)) {
			s.fired.add(key);
			fn();
		}
	};
	const titleY = Math.max(26, Math.min(G - 80, Math.round(H * 0.18)));

	const update = (dt) => {
		s.t += dt;
		sc.step(s, s.t, dt, at, sfx);
		physics(s, dt);
		s.ghostB = Math.max(s.hpB, s.ghostB - dt * 0.35);
		if (s.bubble && s.t > s.bubble.until) s.bubble = null;
		if (s.titleAt !== undefined) at(s.titleAt, () => sfx.voice());
		if (s.titleAt !== undefined && sc.rows === GOLD_ROWS) at(s.titleAt + 0.4, () => sfx.fanfare());
		if (s.titleAt !== undefined) at(s.titleAt, () => sfx.boom());
	};

	const render = (fadeAll) => {
		const t = s.t;
		g.clearRect(0, 0, W, H);
		const sx = s.shake > 0.3 ? Math.round(rand(-s.shake, s.shake)) : 0;
		const sy = s.shake > 0.3 ? Math.round(rand(-s.shake, s.shake) * 0.6) : 0;
		g.save();
		g.globalAlpha = 1;
		g.drawImage(s.arena.cv, 0, 0);
		g.globalAlpha = 1;
		g.translate(sx, sy);
		drawTorches(g, s, t);
		g.drawImage(stainCv, 0, 0);
		// Shadows under the fighters.
		for (const f of [s.A, s.B]) {
			if (f.hidden) continue;
			g.fillStyle = 'rgba(0,0,0,0.4)';
			const w = 9 * f.look.size;
			g.fillRect(Math.round(f.x - w), G, Math.round(w * 2), 2);
		}
		sc.drawBack?.(s, g, t);
		// Dizzy stars over a dazed victim.
		drawFighter(g, s.B, t);
		drawFighter(g, s.A, t);
		if (s.hitT === undefined && s.kickT === undefined && !s.head && sc.b !== 'stormhat' && !s.B.hidden) {
			const [hx, hy] = headPos(s.B);
			for (let i = 0; i < 3; i++) {
				const a = t * 4 + (i * Math.PI * 2) / 3;
				g.fillStyle = i === 1 ? '#fefefe' : '#fff700';
				g.fillRect(Math.round(hx + Math.cos(a) * 6), Math.round(hy - 8 + Math.sin(a) * 2), 2, 1);
				g.fillRect(Math.round(hx + Math.cos(a) * 6) + 0, Math.round(hy - 8 + Math.sin(a) * 2) - 0, 1, 2);
			}
		}
		sc.draw?.(s, g, t);
		for (const c of s.chunks) {
			g.save();
			g.translate(Math.round(c.x), Math.round(c.y));
			g.rotate(c.rot);
			g.drawImage(c.cv, -Math.round(c.cv.width / 2), -Math.round(c.cv.height / 2));
			g.restore();
		}
		for (const p of s.parts) {
			g.fillStyle = p.c;
			g.fillRect(Math.round(p.x), Math.round(p.y), p.sz, p.sz);
		}
		if (s.bubble) {
			const [hx, hy] = headPos(s.bubble.who);
			drawBubble(g, s, { ...s.bubble, x: hx, y: hy - 8 });
		}
		g.restore();
		drawBars(g, s);
		if (t > 0.2 && t < 1.0 && !still) drawTitle(g, s, s.announce, t - 0.2, titleY + 4);
		if (s.flash > 0) {
			g.fillStyle = s.flashColor;
			g.globalAlpha = Math.min(0.6, s.flash);
			g.fillRect(0, 0, W, H);
			g.globalAlpha = 1;
		}
		drawSplats(g, s, fadeAll);
		// Last of all, over the blood on the glass. Red FATALITY sits on a dark
		// band so it can't drown in the red; the gold title reads on its own
		// thick outline and leaves Kragg's trophy in view behind it.
		if (s.titleAt !== undefined) drawTitle(g, s, s.title, t - s.titleAt, titleY, sc.rows === RED_ROWS);
	};

	let stop = () => {};
	let closeTimer = 0;
	const close = () => {
		if (active !== close) return;
		active = null;
		stop();
		clearTimeout(closeTimer);
		document.removeEventListener('keydown', onKey, true);
		layer.removeEventListener('click', close);
		layer.remove();
		endEffect();
		opts.onClose?.();
	};
	// Esc closes. While it's open, other keys stay here, so Enter or Space
	// can't start (or steer) a game underneath. Browser shortcuts still work.
	const onKey = (e) => {
		if (e.key === 'Escape') {
			e.preventDefault();
			e.stopPropagation();
			close();
			return;
		}
		if (e.ctrlKey || e.metaKey || e.altKey || e.key === 'Tab' || /^F\d/.test(e.key)) return;
		e.preventDefault();
		e.stopPropagation();
	};
	document.addEventListener('keydown', onKey, true);
	layer.addEventListener('click', close);
	active = close;

	if (still) {
		// Run the fight silently to its end, then show that one frame.
		s.mute = true;
		for (let i = 0; i < 60 * 12 && (s.titleAt === undefined || s.t < s.titleAt + 1.6); i++) update(1 / 60);
		s.shake = 0;
		s.flash = 0;
		s.bubble = null;
		for (const c of s.chunks) c.rest = true;
		s.parts.length = 0;
		render(1);
		layer.classList.add('on');
		sr.textContent = sc.line;
		toast(sc.toast, 4200, sc.rows === GOLD_ROWS ? '#f5d300' : '#ff3030');
		tone({ freq: 55, to: 30, type: 'sine', dur: 1.2, vol: 0.4 });
		closeTimer = window.setTimeout(close, 4500);
		return close;
	}

	requestAnimationFrame(() => layer.classList.add('on'));
	sr.textContent = sc.line;
	stop = loop((dt) => {
		update(dt);
		const end = s.titleAt !== undefined ? s.titleAt + TITLE_HOLD : Infinity;
		const fadeAll = 1 - span(s.t, end, end + FADE);
		layer.style.opacity = String(fadeAll);
		render(fadeAll);
		if (s.t > end + FADE || s.t > 14) {
			close();
			return false;
		}
	});
	return close;
}
