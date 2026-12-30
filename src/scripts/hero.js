import { testing } from '../lib/testing.js';
import { starAnimation, animateCat } from './animations';
import { enableScroll, disableScroll } from './enableDisableScrolling';
import { noteSecret } from '../lib/achievements.js';
import { randomCatFact } from '../lib/cat-facts.js';
import { showRollHint } from './roll-hint';
import { insertCoin } from './knot/coin.js';
import { dropToken } from './knot/token-drop.js';
import { hasD20 } from '../lib/d20.js';
import { useUp } from '../lib/inventory.js';
import { gotLost, tone } from './secrets/fx.js';
import { loading } from './loading.js';

dropToken(); // the golden token

starAnimation.pause();

/*
	The arcade hero: a pixel-art d20 (icosahedron) drawn on a tiny 192x144 canvas that CSS
	scales up with crisp, chunky pixels. Around it: a scrolling starfield, bugs crawling
	past, and 0/1 "bits" that pop off the corners. Clicking the screen fires a burst.

	It is a small game: a click is 100 points, a bug 1,000, the fast golden one 10,000, and
	every second on the page 10. Whoever beats the high score (with at least one click) gets
	the golden d20 (secrets/scenes/golden-d20.js), once. /?d20 starts just below it.
	"Insert coin" opens the old Cat Facts box.
*/

const W = 192;
const H = 144;
const FRAME_MS = 1000 / 30; // 30 fps feels more 1985 than 60

// A bit brighter than the site's neon palette.
const PALETTE = ['#00FFFF', '#FF3CF0', '#FFF700', '#39FF14', '#FF9500', '#7A8CFF'];
const STAR_COLORS = ['#FFFFFF', '#9FFFFF', '#FFB3F7'];

// Night mode (00:00 to 03:59 local time): the arcade turns spooky.
const NIGHT_BG = '#12030A';
const NIGHT_PALETTE = ['#FF1A1A', '#C8001E', '#FF4D4D', '#8B0016', '#FF2A2A', '#E0002B'];
const NIGHT_STAR_COLORS = ['#FF2A2A', '#B3001B', '#FF6B6B'];
const BLOOD = '#B3001B';
const BLOOD_LIGHT = '#FF2A2A';
const BLOOD_DARK = '#6E0012';
const NIGHT_CRITTER = '#5E1530';
const NIGHT_EYES = '#FF2020'; // not in LIGHT_INK: they glow on the dark bugs in both themes
const FLOOR_Y = H - 7; // where drips land, just above the dotted ground line
const MAX_DRIPS = 6;
const MAX_SPLASHES = 40;
const MAX_PUDDLES = 10;
const DAY_LABEL =
	'Arcade game: a rotating pixel-art 20-sided die in bright neon colors, with little pixel bugs crawling past. Click the bugs, or press Enter to hit the one closest to the middle. The high score is 91,988.';
const NIGHT_LABEL =
	"It's after midnight. The arcade is not itself. The pixel 20-sided die glows blood red and drips onto the floor, red stars crawl past and the bugs have glowing red eyes. Click them, or press Enter to hit the one closest to the middle. The high score is 91,988.";

// Light mode: everything below is written in the dark colors, and ink() swaps them as they
// are painted. What is not in the list looks fine on both.
const LIGHT_INK = {
	'#05050C': '#FFFDF6', // the screen, the same as --arcade-bg (hero.scss, Hero.astro)
	[NIGHT_BG]: '#FFEFEA',
	'#FFFFFF': '#1E0A3C',
	'#00FFFF': '#006C7A',
	'#FF3CF0': '#B8006B',
	'#FFF700': '#8A5A00',
	'#39FF14': '#0A6B30',
	'#FF9500': '#B34000',
	'#7A8CFF': '#3634B0',
	'#FFC928': '#9A6200',
	'#9FFFFF': '#006C7A',
	'#FFB3F7': '#B8006B',
	'#FF1A1A': '#C40012',
	'#FF4D4D': '#A80F24',
	'#FF2A2A': '#BE0A26',
	'#FFB3B3': '#4A0010',
};
let light = false;
const ink = (color) => (light && LIGHT_INK[color]) || color;
const themeIsLight = () => document.documentElement.classList.contains('light');

const canvas = document.getElementById('arcade-screen');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('arcade-score');
const hiEl = document.getElementById('arcade-hi');
const coinButton = document.querySelector('.insert-coin');
// Set by the layout from the visitor's choice or their system's reduced-motion setting.
const arcadeEl = canvas.closest('.arcade');
const motionIsOff = () => document.documentElement.classList.contains('motion-off');

// ---------- icosahedron (d20) geometry ----------

// 12 vertices: (0, ±1, ±φ) and its cyclic permutations. Scaled so the die is
// the same size the old dodecahedron was (circumradius √3).
const PHI = (1 + Math.sqrt(5)) / 2;
const SCALE = Math.sqrt(3) / Math.sqrt(1 + PHI * PHI);
const vertices = [];
for (const a of [-1, 1]) {
	for (const b of [-PHI, PHI]) {
		vertices.push([0, a, b], [a, b, 0], [b, 0, a]);
	}
}
for (const v of vertices) for (let k = 0; k < 3; k++) v[k] *= SCALE;

// Edges join vertices exactly 2 apart (before scaling): 30 of them.
const EDGE_SQ = (2 * SCALE) ** 2;
const edges = [];
for (let i = 0; i < vertices.length; i++) {
	for (let j = i + 1; j < vertices.length; j++) {
		const [a, b] = [vertices[i], vertices[j]];
		const d = (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
		if (Math.abs(d - EDGE_SQ) < 1e-6) edges.push([i, j]);
	}
}

function project(angleX, angleY, angleZ) {
	const [sx, cx] = [Math.sin(angleX), Math.cos(angleX)];
	const [sy, cy] = [Math.sin(angleY), Math.cos(angleY)];
	const [sz, cz] = [Math.sin(angleZ), Math.cos(angleZ)];
	return vertices.map(([x, y, z]) => {
		let y1 = y * cx - z * sx;
		let z1 = y * sx + z * cx;
		let x2 = x * cy + z1 * sy;
		let z2 = -x * sy + z1 * cy;
		let x3 = x2 * cz - y1 * sz;
		let y3 = x2 * sz + y1 * cz;
		const f = 4 / (4 + z2);
		return { x: Math.round(W / 2 + x3 * 27 * f), y: Math.round(H / 2 + y3 * 27 * f), z: z2 };
	});
}

// ---------- pixel helpers ----------

function px(x, y, color) {
	ctx.fillStyle = ink(color);
	ctx.fillRect(x | 0, y | 0, 1, 1);
}

// Bresenham, optionally skipping every other pixel for a dithered look.
function line(x0, y0, x1, y1, color, dotted) {
	const dx = Math.abs(x1 - x0);
	const dy = -Math.abs(y1 - y0);
	const sx = x0 < x1 ? 1 : -1;
	const sy = y0 < y1 ? 1 : -1;
	let err = dx + dy;
	let n = 0;
	ctx.fillStyle = ink(color);
	for (;;) {
		if (!dotted || n % 2 === 0) ctx.fillRect(x0, y0, 1, 1);
		if (x0 === x1 && y0 === y1) break;
		const e2 = 2 * err;
		if (e2 >= dy) { err += dy; x0 += sx; }
		if (e2 <= dx) { err += dx; y0 += sy; }
		n++;
	}
}

function sprite(rows, x, y, color, scale = 1) {
	ctx.fillStyle = ink(color);
	rows.forEach((row, ry) => {
		for (let rx = 0; rx < row.length; rx++) {
			if (row[rx] === '1') ctx.fillRect((x + rx * scale) | 0, (y + ry * scale) | 0, scale, scale);
		}
	});
}

// 3x5 digits for the bits and the points
const GLYPHS = {
	'+': ['000', '010', '111', '010', '000'],
	0: ['111', '101', '101', '101', '111'],
	1: ['010', '110', '010', '010', '111'],
};

// Five original little bugs, two animation frames each. The last one is the fast one.
const CRITTERS = [
	[
		['..1111..', '.111111.', '11.11.11', '11111111', '.1.11.1.', '1......1'],
		['..1111..', '.111111.', '11.11.11', '11111111', '.1.11.1.', '.1....1.'],
	],
	[
		['..111..', '.11111.', '1.1.1.1', '1111111', '1.1.1.1'],
		['..111..', '.11111.', '1.1.1.1', '1111111', '.1.1.1.'],
	],
	[
		['.1.....1.', '..11111..', '.1.111.1.', '111111111', '..11111..', '.1.1.1.1.'],
		['1.......1', '..11111..', '.1.111.1.', '111111111', '..11111..', '1..1.1..1'],
	],
	[
		['1..1.1..1', '.1.111.1.', '..1.1.1..', '.1111111.', '1..111..1'],
		['.1.1.1.1.', '1..111..1', '..1.1.1..', '.1111111.', '.1.111.1.'],
	],
	[
		['.11...11.', '..11.11..', '111111111', '11.111.11', '..11111..'],
		['.........', '111...111', '111111111', '11.111.11', '..11111..'],
	],
];
const FAST = 4;

// ---------- world state ----------

const rand = (min, max) => min + Math.random() * (max - min);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

const stars = Array.from({ length: 70 }, () => ({
	x: rand(0, W),
	y: rand(0, H),
	speed: pick([0.15, 0.35, 0.7]),
	color: pick(STAR_COLORS),
}));

// vx: canvas pixels per frame. back: when a bug that is gone returns (ms, 0: it's here).
const critters = [
	{ kind: 0, x: -10, y: 18, vx: 0.6, color: '#39FF14', back: 0 },
	{ kind: 1, x: W + 30, y: H - 22, vx: -0.45, color: '#FF9500', back: 0 },
	{ kind: 2, x: W + 8, y: 36, vx: -0.75, color: '#00FFFF', back: 0 },
	{ kind: 3, x: -40, y: H - 42, vx: 0.5, color: '#FF3CF0', back: 0 },
	{ kind: 0, x: W + 70, y: 66, vx: -0.6, color: '#FFF700', back: 0 },
	{ kind: FAST, x: -10, y: 40, vx: 2.6, color: '#FFC928', back: performance.now() + 9000 },
];
const POINTS = { miss: 100, bug: 1000, fast: 10000, second: 10 };
// The holes in each critter's face row, lit up red at night.
const CRITTER_EYES = [
	[[2, 2], [5, 2]],
	[[1, 2], [3, 2], [5, 2]],
	[[2, 2], [6, 2]],
	[[3, 2], [5, 2]],
	[[2, 3], [6, 3]],
];

let bits = [];
let labels = []; // "+1000", floating up
let rings = []; // shock waves
let score = 0;
let hi = 91988;
let played = false; // clicked anywhere on the screen
let won = hasD20();
let angle = 0;
let frame = 0;
let paused = false;
let night = false;
let drips = []; // { v: vertex index, len, max, hold } while forming; { x, y, vy } once falling
let splashes = [];
let puddles = [];

function spawnBit(x, y, burst = false, power = 1) {
	const speed = burst ? rand(0.6, 1.8) * power : rand(0.2, 0.6);
	const dir = burst ? rand(0, Math.PI * 2) : rand(-Math.PI * 0.85, -Math.PI * 0.15);
	bits.push({
		x,
		y,
		vx: Math.cos(dir) * speed,
		vy: Math.sin(dir) * speed,
		glyph: Math.random() < 0.5 ? 0 : 1,
		color: pick(night ? NIGHT_PALETTE : PALETTE),
		life: burst ? 45 : 70,
	});
}

function addScore(points) {
	score = (score + points) % 1000000;
	scoreEl.textContent = String(score).padStart(6, '0');
	if (score <= hi) return;
	hi = score;
	hiEl.textContent = scoreEl.textContent;
	if (won || !played) return;
	won = true;
	loading(import('./secrets/scenes/golden-d20.js')).then(
		({ goldenD20 }) => goldenD20(canvas),
		(error) => {
			won = false; // the next points try again
			gotLost(error);
		},
	);
}

// ---------- the bugs ----------

const isFast = (c) => c.kind === FAST;
const width = (c) => CRITTERS[c.kind][0][0].length;

/** Gone, hit or not: back in a few seconds, on a new course. The fast one is rare. */
function sendAway(c) {
	c.back = performance.now() + (isFast(c) ? rand(18000, 30000) : rand(5000, 9000));
}

function bringBack(c) {
	c.back = 0;
	c.vx = Math.abs(c.vx) * pick([-1, 1]);
	c.y = c.lane = rand(12, H - 26);
	c.x = c.vx > 0 ? -10 : W + 2;
	if (motionIsOff()) c.x = rand(10, W - 20); // nothing crawls in: it's just there
	c.until = performance.now() + 4000; // how long the fast one stays with animations paused
}

function stepCritters() {
	for (const c of critters) {
		if (c.back) {
			if (performance.now() >= c.back) bringBack(c);
			continue;
		}
		c.x += c.vx;
		if (isFast(c)) c.y = (c.lane ?? c.y) + Math.sin(c.x / 14) * 9;
		if (c.vx > 0 ? c.x < W + 10 : c.x > -12) continue;
		if (isFast(c)) sendAway(c);
		else c.x = c.vx > 0 ? -10 : W + 10;
	}
}

/** The bug at this spot (the fast one first), slop: how many canvas pixels off is still a hit. */
function bugAt(x, y, slop) {
	let best = null;
	let bestFar = Infinity;
	for (const c of critters) {
		if (c.back) continue;
		const dx = Math.abs(x - (c.x + width(c) / 2)) - width(c) / 2;
		const dy = Math.abs(y - (c.y + 3)) - 3;
		const far = Math.max(dx, dy) - (isFast(c) ? 100 : 0);
		if (Math.max(dx, dy) <= slop && far < bestFar) [best, bestFar] = [c, far];
	}
	return best;
}

function explode(c) {
	const big = isFast(c);
	const [x, y] = [c.x + width(c) / 2, c.y + 3];
	for (let i = 0; i < (big ? 110 : 30); i++) spawnBit(x, y, true, big ? 2.2 : 1);
	rings.push({ x, y, r: 2, max: big ? 74 : 16, color: c.color });
	if (big) rings.push({ x, y, r: -14, max: 74, color: '#FFFFFF' }, { x, y, r: -30, max: 74, color: '#FF9500' });
	const text = `+${big ? POINTS.fast : POINTS.bug}`;
	const scale = big ? 2 : 1;
	const wide = text.length * 4 * scale;
	labels.push({ text, scale, color: big ? '#FFF700' : '#FFFFFF', x: Math.max(2, Math.min(W - wide, x - wide / 2)), y: Math.max(8, y - 8), life: big ? 50 : 30 });
	if (big) {
		tone({ freq: 660, to: 60, type: 'sawtooth', dur: 0.6, vol: 0.12 });
		[660, 880, 1320].forEach((freq, i) => tone({ freq, at: 0.08 * i, dur: 0.12, vol: 0.08 }));
	} else tone({ freq: 720, to: 180, dur: 0.12, vol: 0.06 });
	sendAway(c);
}

/** One shot at a spot on the canvas. @param {object | null} bug what it hits */
function shoot(x, y, bug) {
	played = true;
	noteSecret('home-arcade');
	if (bug) explode(bug);
	else for (let i = 0; i < 24; i++) spawnBit(x, y, true);
	// With animations paused nothing ever ages the bits away: keep the newest.
	const most = motionIsOff() ? 120 : 400;
	if (bits.length > most) bits = bits.slice(-most);
	addScore(bug ? (isFast(bug) ? POINTS.fast : POINTS.bug) : POINTS.miss);
	if (motionIsOff()) draw();
}

// Time on the page counts too. With animations paused the bugs come and go here.
setInterval(() => {
	if (document.hidden) return;
	addScore(POINTS.second);
	if (!motionIsOff()) return;
	const now = performance.now();
	for (const c of critters) {
		if (c.back ? now >= c.back : false) bringBack(c);
		else if (!c.back && isFast(c) && now > (c.until ?? 0)) sendAway(c);
		else if (!c.back && (c.x < 0 || c.x > W - width(c))) c.x = rand(10, W - 20);
	}
	labels = [];
	rings = [];
	draw();
}, 1000);

// ---------- drawing ----------

function draw() {
	light = themeIsLight();
	ctx.fillStyle = ink(night ? NIGHT_BG : '#05050C');
	ctx.fillRect(0, 0, W, H);

	ctx.globalAlpha = light ? 0.55 : 1; // dark specks on a pale screen are louder than stars
	stars.forEach((s, i) => {
		if (night) {
			// slow, uneven twinkle: each star goes dark for a while now and then
			if ((Math.floor(frame / 3) + i * 13) % 61 < 9) return;
			px(s.x, s.y, NIGHT_STAR_COLORS[i % NIGHT_STAR_COLORS.length]);
			return;
		}
		// twinkle: occasionally skip a star for a frame
		if ((frame + s.x) % 47 < 1) return;
		px(s.x, s.y, s.color);
	});

	ctx.globalAlpha = 1;

	// pixel ground line with a moving dash, very 1983
	for (let x = 0; x < W; x++) {
		if ((x + frame) % 8 < 5) px(x, H - 6, night ? BLOOD_DARK : '#7A8CFF');
	}

	const points = project(angle * 0.7, angle, angle * 0.3);
	const shift = Math.floor(frame / 4);
	const palette = night ? NIGHT_PALETTE : PALETTE;
	edges.forEach(([a, b], i) => {
		const p = points[a];
		const q = points[b];
		const back = (p.z + q.z) / 2 > 0.2;
		const color = palette[(i + shift) % palette.length];
		line(p.x, p.y, q.x, q.y, back ? ink(color) + (light ? 'BB' : '88') : color, back);
		// dark lines on a pale screen look thinner than glowing ones: two pixels wide
		if (light && !back) {
			const flat = Math.abs(p.x - q.x) > Math.abs(p.y - q.y);
			const [ox, oy] = flat ? [0, 1] : [1, 0];
			line(p.x + ox, p.y + oy, q.x + ox, q.y + oy, color, false);
		}
	});

	// blinking 2x2 corner pixels on the near side
	points.forEach((p, i) => {
		if (p.z < 0 && (frame + i * 3) % 20 < 14) {
			ctx.fillStyle = ink(night ? '#FFB3B3' : '#FFFFFF');
			ctx.fillRect(p.x - 1, p.y - 1, 2, 2);
		}
	});

	if (night) {
		if (motionIsOff() && drips.length === 0) seedStillDrips(points);
		drawBlood(points);
	}

	for (const c of critters) {
		if (c.back) continue;
		const frames = CRITTERS[c.kind];
		const bob = Math.floor(frame / 8) % 2;
		sprite(frames[bob], c.x, c.y + bob, night ? (isFast(c) ? BLOOD_LIGHT : NIGHT_CRITTER) : c.color);
		// the fast one leaves a trail
		if (isFast(c) && !motionIsOff()) for (let i = 1; i < 6; i++) px(c.x + width(c) / 2 - c.vx * i * 2.4, c.y + 3 + (i % 2), night ? BLOOD : '#FF9500');
		if (night && !isFast(c) && (frame + c.kind * 37) % 90 > 3) {
			// red eyes, with a slow blink
			for (const [ex, ey] of CRITTER_EYES[c.kind]) px(c.x + ex, c.y + bob + ey, NIGHT_EYES);
		}
	}

	for (const b of bits) {
		if (b.life < 15 && b.life % 4 < 2) continue; // blink out
		sprite(GLYPHS[b.glyph], b.x, b.y, b.color);
	}

	for (const r of rings) {
		const dots = r.r > 0 ? Math.ceil(r.r * 3) : 0;
		for (let i = 0; i < dots; i++) {
			const a = (i / dots) * Math.PI * 2;
			px(r.x + Math.cos(a) * r.r, r.y + Math.sin(a) * r.r, r.color);
		}
	}
	for (const l of labels) [...l.text].forEach((ch, i) => sprite(GLYPHS[ch], l.x + i * 4 * l.scale, l.y, l.color, l.scale));

	return points;
}

// ---------- night mode: blood drips ----------

// The lowest few vertices on screen: where drops gather.
function lowVertices(points, count) {
	return points
		.map((_, i) => i)
		.sort((a, b) => points[b].y - points[a].y)
		.slice(0, count);
}

function maybeDrip(points) {
	if (frame % 10 !== 0 || drips.length >= MAX_DRIPS) return;
	const busy = new Set(drips.filter((d) => d.v !== undefined).map((d) => d.v));
	const free = lowVertices(points, 3).filter((v) => !busy.has(v));
	if (free.length === 0) return;
	drips.push({ v: pick(free), len: 0, max: Math.floor(rand(4, 10)), hold: Math.floor(rand(6, 20)) });
}

function stepBlood() {
	const points = project(angle * 0.7, angle, angle * 0.3);
	drips = drips.filter((d) => {
		if (d.v !== undefined) {
			// forming: swell under the vertex, hang there a moment, then let go
			if (d.len < d.max) {
				if (frame % 2 === 0) d.len++;
				return true;
			}
			if (d.hold-- > 0) return true;
			const p = points[d.v];
			d.x = p.x;
			d.y = p.y + d.len;
			d.vy = 0.3;
			d.v = undefined;
			return true;
		}
		d.vy = Math.min(d.vy + 0.12, 3);
		d.y += d.vy;
		if (d.y < FLOOR_Y) return true;
		splat(d.x);
		return false;
	});

	splashes = splashes.filter((s) => {
		s.x += s.vx;
		s.vy += 0.15;
		s.y += s.vy;
		s.life--;
		return s.life > 0 && s.y <= FLOOR_Y;
	});

	puddles = puddles.filter((p) => {
		if (p.w < p.max && frame % 2 === 0) p.w++;
		p.life--;
		return p.life > 0;
	});
}

function splat(x) {
	for (let i = 0; i < 5 && splashes.length < MAX_SPLASHES; i++) {
		splashes.push({ x, y: FLOOR_Y - 1, vx: rand(-0.9, 0.9), vy: rand(-1.4, -0.6), life: 14 });
	}
	if (puddles.length >= MAX_PUDDLES) puddles.shift();
	puddles.push({ x, w: 2, max: Math.floor(rand(5, 10)), life: 150 });
}

function drawBlood(points) {
	for (const p of puddles) {
		const left = Math.round(p.x - p.w / 2);
		ctx.fillStyle = p.life > 50 ? BLOOD : BLOOD_DARK;
		ctx.fillRect(left, FLOOR_Y, p.w, 1);
		if (p.w > 3) ctx.fillRect(left + 1, FLOOR_Y - 1, p.w - 2, 1);
		if (p.life > 50 && p.w > 3) px(left + 1, FLOOR_Y - 1, BLOOD_LIGHT);
	}
	for (const d of drips) {
		if (d.v !== undefined) {
			// hanging from its vertex, with a fat bulb at the end
			const p = points[d.v];
			ctx.fillStyle = BLOOD;
			ctx.fillRect(p.x, p.y + 1, 1, d.len);
			if (d.len > 2) {
				ctx.fillRect(p.x - 1, p.y + d.len - 1, 3, 3);
				px(p.x - 1, p.y + d.len - 1, BLOOD_LIGHT);
			}
		} else {
			// falling: a head plus a streak that stretches with speed
			const x = Math.round(d.x);
			const y = Math.round(d.y);
			const tail = Math.min(7, Math.round(d.vy * 2.5));
			ctx.fillStyle = BLOOD;
			ctx.fillRect(x, y - tail, 1, tail);
			ctx.fillRect(x - 1, y, 3, 3);
			px(x - 1, y, BLOOD_LIGHT);
		}
	}
	for (const s of splashes) px(s.x, s.y, s.life > 6 ? BLOOD_LIGHT : BLOOD);
}

// Motion off: one still frame, so put a few drips in it by hand.
function seedStillDrips(points) {
	const [a, b] = lowVertices(points, 2);
	const p = points[a];
	const q = points[b];
	drips.push(
		{ v: a, len: 8, max: 8, hold: 0 },
		{ v: b, len: 4, max: 4, hold: 0 },
		{ x: p.x, y: Math.round((p.y + FLOOR_Y) / 2) + 8, vy: 3 },
	);
	puddles.push({ x: p.x, w: 8, max: 8, life: 150 }, { x: q.x, w: 5, max: 5, life: 150 });
}

function setNight(on) {
	if (on === night) return;
	night = on;
	drips = [];
	splashes = [];
	puddles = [];
	arcadeEl.classList.toggle('is-night', night);
	canvas.setAttribute('aria-label', night ? NIGHT_LABEL : DAY_LABEL);
	if (!running) draw();
}

// ?night=1 forces night, ?night=0 forces day; otherwise the visitor's clock decides.
const forcedNight = testing('night');
const isNightNow = () => new Date().getHours() < 4;

function checkClock() {
	setNight(isNightNow());
	// look again just after the next full minute, so midnight and 4 a.m. switch live
	const now = new Date();
	setTimeout(checkClock, (60 - now.getSeconds()) * 1000 - now.getMilliseconds() + 50);
}

function step() {
	frame++;
	if (!paused) angle += 0.025;

	for (const s of stars) {
		s.x -= night ? s.speed * 0.4 : s.speed;
		if (s.x < 0) {
			s.x = W;
			s.y = rand(0, H - 8);
		}
	}

	stepCritters();
	rings = rings.filter((r) => (r.r += r.max > 20 ? 2.4 : 1.2) < r.max);
	labels = labels.filter((l) => ((l.y -= 0.3), --l.life > 0));

	bits = bits.filter((b) => {
		b.x += b.vx;
		b.y += b.vy;
		b.life--;
		return b.life > 0 && b.x > -4 && b.x < W && b.y > -6 && b.y < H;
	});

	if (night) stepBlood();

	const points = draw();

	if (night) maybeDrip(points);

	if (frame % 6 === 0 && bits.length < 60) {
		const p = pick(points.filter((pt) => pt.z < 0));
		if (p) {
			spawnBit(p.x, p.y);
		}
	}
}

// ---------- loop: paused off-screen and when motion is off ----------

let visible = true;
let running = false;
let last = 0;

function loop(time) {
	if (!visible || motionIsOff()) {
		running = false;
		return;
	}
	if (time - last >= FRAME_MS) {
		last = time;
		step();
	}
	requestAnimationFrame(loop);
}

function start() {
	if (running || !visible || motionIsOff()) return;
	running = true;
	requestAnimationFrame(loop);
}

new IntersectionObserver(([entry]) => {
	visible = entry.isIntersecting;
	start();
}).observe(canvas);

document.addEventListener('motionchange', () => (motionIsOff() ? draw() : start()));
// Light or dark was switched while the picture stands still.
new MutationObserver(() => {
	if (!running && light !== themeIsLight()) draw();
}).observe(document.documentElement, { attributeFilter: ['class'] });

if (forcedNight === '1' || forcedNight === '0') setNight(forcedNight === '1');
else checkClock();

draw();
start();

let shots = 0;
function shot(x, y, bug) {
	shoot(x, y, bug);
	// A die that only spins can't take you anywhere: point to the real one, once.
	shots += 1;
	if (shots !== 3) return;
	showRollHint({
		text: 'This die only spins. The real one rolls you somewhere weird.',
		link: 'Roll it →',
		after: canvas.closest('.container--hero'),
	});
}

const spot = (e) => {
	const rect = canvas.getBoundingClientRect();
	return [((e.clientX - rect.left) / rect.width) * W, ((e.clientY - rect.top) / rect.height) * H];
};
// What the pointer went down on counts: by the time of the click the bug has moved on.
// (Not shot right here: on phones this may turn into scrolling.)
let aimed = null;
canvas.addEventListener('pointerdown', (e) => {
	aimed = bugAt(...spot(e), e.pointerType === 'mouse' ? 3 : 7);
});
canvas.addEventListener('click', (e) => {
	// Pressed by a screen reader: no place on the screen, so the same as Enter.
	if (!e.detail) return shot(W / 2, H / 2, bugAt(W / 2, H / 2, 26));
	shot(...spot(e), aimed && !aimed.back ? aimed : null);
	aimed = null;
});
canvas.addEventListener('keydown', (e) => {
	if (e.key !== 'Enter' && e.key !== ' ') return;
	e.preventDefault();
	if (!e.repeat) shot(W / 2, H / 2, bugAt(W / 2, H / 2, 26));
});

// For testing: /?d20 takes the golden d20 away and starts one click below the high score.
if (testing('d20') !== null) {
	useUp('d20');
	document.querySelector('.smart-roll')?.remove();
	won = false;
	addScore(91900);
}

// ---------- Cat Facts, behind the coin slot ----------

const catContainer = document.querySelector('.container--interactive-cat');
const allCats = document.querySelectorAll('.cat');
const factContainer = document.querySelector('#cat-fact');
const catMessage = document.querySelector('#cat-message');
const cancelBtn = document.querySelector('.cancel');
const subscribeBtn = document.querySelector('.subscribe');

const updateFact = function () {
	factContainer.innerText = randomCatFact();
};

const clearCatStyle = function () {
	allCats.forEach((cat) => {
		cat.style.cssText = '';
	});
};

const animateRandomCat = function () {
	clearCatStyle();
	const randCat = document.querySelector(`#cat${Math.floor(Math.random() * 6) + 1}`);
	animateCat(randCat);
};

const resetCatBox = function () {
	cancelCount = 0;
	catMessage.innerText = 'Thank you for subscribing to Cat Facts!';
	cancelBtn.innerText = 'No?';
	subscribeBtn.innerText = 'Absolutely!';
};

const closeCatBox = function () {
	catContainer.inert = true;
	catContainer.style.transform = 'scale(0)';
	catContainer.style.borderRadius = '50%';
	clearCatStyle();
	enableScroll();
	paused = false;
	coinButton.focus();
};

// Keep clicks inside the box from reaching anything behind it.
catContainer.addEventListener('click', (e) => e.stopPropagation());

// Escape closes the box, like any dialog.
catContainer.addEventListener('keydown', (e) => {
	if (e.key !== 'Escape') return;
	resetCatBox();
	closeCatBox();
});

let cancelCount = 0;

// "No?" keeps serving more cat facts, twice, before letting you go.
cancelBtn.addEventListener('click', (e) => {
	e.stopPropagation();

	switch (cancelCount) {
		case 0:
			catMessage.innerText = 'Are you crazy?! Here, have another Cat Fact! to change your mind.';
			cancelBtn.innerText = 'No!';
			subscribeBtn.innerText = 'Shyeah!';
			updateFact();
			animateRandomCat();
			cancelCount++;
			break;
		case 1:
			catMessage.innerHTML =
				"You clicked 'No?' again? Ugh. In case you're out of the loop, check <a href='https://www.reddit.com/r/funny/comments/owx3v/so_my_little_cousin_posted_on_fb_that_he_was/' target='_blank' rel='noopener noreferrer'>this page</a> out.";
			cancelBtn.innerText = '..please..no..';
			subscribeBtn.innerText = 'okay';
			updateFact();
			animateRandomCat();
			cancelCount++;
			break;
		default:
			resetCatBox();
			closeCatBox();
	}
});

subscribeBtn.addEventListener('click', () => {
	alert('Seriously? \n\nOkay, well, I might implement that another time.\n\nWeirdo.');
	resetCatBox();
	closeCatBox();
});

const openCatBox = function () {
	paused = true;
	catContainer.inert = false;
	window.scrollTo(0, 0);
	catContainer.style.transform = 'scale(1)';
	catContainer.style.borderRadius = '0';
	updateFact();
	animateRandomCat();
	starAnimation.restart();
	disableScroll();
	cancelBtn.focus();
};

// With a golden token, "Insert coin" asks about the labyrinth first (knot/coin.js).
coinButton.addEventListener('click', () => insertCoin(coinButton, openCatBox));
