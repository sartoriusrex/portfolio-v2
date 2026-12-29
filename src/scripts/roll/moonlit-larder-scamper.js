import { drawPaddle } from './golden-paddle.js';
import { drawSlowBadge } from './slow-mark.js';
import { retroGame, tone, tune } from './retro-game.js';
import { BASKET, COLS, DIRS, isBig, isWall, newRun, ROWS, scared, steer, target, update, where, WIN_MAZE } from './moonlit-larder-rules.js';
import { COATS, drawBasket, drawBerry, drawCat, drawCheese, drawMouse, drawNumber } from './moonlit-larder-art.js';

/*
	Midnight Crumbs: a mouse in a pantry, four cats, and a wheel of cheese that turns the tables.
	Drawn at 12 px per cell on a 228x252 canvas, scaled up with chunky pixels. It has no side of
	the die: it stands in the arcade (sticky-carpet-tokens).

	- The rules, the mazes and the levels: moonlit-larder-rules.js (tested by scripts/crumbs-test.mjs).
	- The pictures: moonlit-larder-art.js. Everything around the game: retro-game.js.
*/

const CELL = 12;
const [W, H] = [COLS * CELL, ROWS * CELL];

let nibble = 0;
const sounds = {
	crumb: () => tone(nibble++ % 2 ? 340 : 410, 0.045, { type: 'triangle', vol: 0.11 }),
	cheese: () => tune([330, 415, 494, 659], 0.07, 0.12),
	bonk: () => tone(900, 0.28, { to: 260, type: 'triangle', vol: 0.16 }),
	snack: () => tune([784, 988, 1319], 0.06, 0.08),
	life: () => tune([523, 659, 784, 1047], 0.08, 0.1, { vol: 0.1 }),
	awake: () => tone(210, 0.3, { to: 420, type: 'sawtooth', vol: 0.06 }),
	caught: () => {
		tone(620, 0.5, { to: 90, type: 'sawtooth', vol: 0.12 });
		tone(240, 0.3, { to: 120, at: 0.45, vol: 0.08 });
	},
	cleared: () => tune([392, 494, 587, 784, 988], 0.08, 0.11, { vol: 0.1 }),
};

/** What just happened: the number that floats up, and what a screen reader says. */
function tell(what, x, s) {
	if (what === 'bonk') {
		s.pops.push({ ...where(x.cat), n: x.n, left: 0.9 });
		return `${x.cat.name} runs home. ${x.n} points.`;
	}
	if (what === 'snack') s.pops.push({ ...BASKET, n: x, left: 0.9 });
	if (what === 'cleared') return `Maze ${s.n}. ${Math.round(s.score)} points so far.`;
	if (what === 'life') return 'An extra life!';
	if (what === 'swat') return `The Golden Paddle swats ${x.name} away. Once per maze.`;
	if (what === 'caught') return `${x.name} got you. ${s.lives > 0 ? `Lives left: ${s.lives}.` : ''}`;
}

// ---------- drawing ----------

/** Shelf and floor colors, one set per maze. */
const ROOMS = [
	{ floor: '#120c1f', wall: '#4a3164', top: '#8f6bc2' },
	{ floor: '#0c1620', wall: '#23506a', top: '#5fa9c9' },
	{ floor: '#1c110c', wall: '#6e3f22', top: '#c98a4e' },
	{ floor: '#0e1a12', wall: '#2d5e3c', top: '#74b77f' },
	{ floor: '#1d0c14', wall: '#74304f', top: '#d0709a' },
];
let layer = { maze: null, canvas: null };
function pantry(s) {
	if (layer.maze === s.maze) return layer.canvas;
	const c = document.createElement('canvas');
	c.width = W;
	c.height = H;
	const g = c.getContext('2d');
	const { floor, wall, top } = ROOMS[(s.n - 1) % ROOMS.length];
	g.fillStyle = floor;
	g.fillRect(0, 0, W, H);
	const solid = (x, y) => x >= 0 && x < COLS && y >= 0 && y < ROWS && isWall(s.maze, x, y);
	for (let y = 0; y < ROWS; y++)
		for (let x = 0; x < COLS; x++) {
			if (!solid(x, y)) continue;
			// Shelves are thinner than the way between them.
			const [l, r, u, d] = [solid(x - 1, y), solid(x + 1, y), solid(x, y - 1), solid(x, y + 1)];
			const [x0, y0] = [x * CELL + (l ? 0 : 2), y * CELL + (u ? 0 : 2)];
			const [x1, y1] = [(x + 1) * CELL - (r ? 0 : 2), (y + 1) * CELL - (d ? 0 : 2)];
			g.fillStyle = wall;
			g.fillRect(x0, y0, x1 - x0, y1 - y0);
			g.fillStyle = top;
			if (!u) g.fillRect(x0, y0, x1 - x0, 2);
			// The odd jar.
			if (!u && (x * 7 + y * 13 + s.n) % 5 === 0) {
				g.fillStyle = ['#d0405e', '#e0b040', '#5fae6a'][(x + y) % 3];
				g.fillRect(x * CELL + 4, y * CELL + 5, 4, 4);
				g.fillStyle = '#efe6d2';
				g.fillRect(x * CELL + 4, y * CELL + 4, 4, 1);
			}
		}
	layer = { maze: s.maze, canvas: c };
	return c;
}

const mid = (e) => {
	const p = where(e);
	return { x: p.x * CELL + CELL / 2, y: p.y * CELL + CELL / 2 };
};

/** @param {CanvasRenderingContext2D} ctx */
function draw(ctx, s, { running, time, still, slow }) {
	ctx.drawImage(pantry(s), 0, 0);
	drawBasket(ctx, BASKET.x * CELL + 6, BASKET.y * CELL + 6);
	for (const [at, what] of s.crumbs) {
		const x = (at % COLS) * CELL + 6;
		const y = Math.floor(at / COLS) * CELL + 6;
		if (what === 'cheese') drawCheese(ctx, x, y + (!still && Math.floor(time * 2) % 2 ? 1 : 0));
		else {
			ctx.fillStyle = what === 'lucky' ? '#ffd84a' : '#d9b98a';
			const n = what === 'lucky' ? 4 : 2;
			ctx.fillRect(x - n / 2, y - n / 2, n, n);
		}
	}
	if (s.snack) drawBerry(ctx, BASKET.x * CELL + 6, BASKET.y * CELL + 4);

	if (running && s.help.is('Sharp Eyes'))
		for (const c of s.cats) {
			if (c.state !== 'out' || scared(s, c) || c.nap > 0) continue;
			const [from, t] = [mid(c), target(s, c)];
			ctx.strokeStyle = COATS[c.id].b;
			ctx.setLineDash([2, 4]);
			ctx.beginPath();
			ctx.moveTo(from.x, from.y);
			ctx.lineTo(t.x * CELL + 6, t.y * CELL + 6);
			ctx.stroke();
			ctx.setLineDash([]);
		}

	const m = mid(s.mouse);
	const big = isBig(s) && !s.caught;
	if (s.caught <= 0 || still || Math.floor(s.caught * 5) % 2) {
		const facing = s.caught > 0 && !still ? Math.floor(s.caught * 8) % 4 : [DIRS.up, DIRS.right, DIRS.down, DIRS.left].indexOf(s.mouse.last);
		if (!(s.safe > 0 && !still && Math.floor(s.safe * 5) % 2)) drawMouse(ctx, m.x, m.y, facing, !still && Math.floor(time * 6) % 2 ? 1 : 0, { size: big ? 1.75 : 1, gold: big });
	}
	for (const c of s.cats) {
		const p = mid(c);
		if (c.state === 'basket') {
			// Only the head shows. The next one to get up is awake.
			drawCat(ctx, c.id, p.x + (CATS_AT[c.id] ?? 0), p.y - 3, { mood: 'kitten' });
			continue;
		}
		const afraid = scared(s, c);
		const ending = afraid && !s.help.deus() && s.big < 1.6 && !still && Math.floor(s.big * 5) % 2;
		const mood = c.state === 'kitten' ? 'kitten' : afraid ? (ending ? 'blink' : 'scared') : c.nap > 0 ? 'nap' : c.angry ? 'angry' : '';
		drawCat(ctx, c.id, p.x + (afraid && !still ? Math.floor(time * 9) % 2 : 0), p.y, { look: c.last ?? undefined, mood });
	}
	for (const p of s.pops) drawNumber(ctx, p.n, p.x * CELL + 6, Math.round(p.y * CELL - (still ? 0 : (0.9 - p.left) * 10)), '#ffffff');
	if (s.paddle && !s.swatted) drawPaddle(ctx, 3, 2);
	if (slow) drawSlowBadge(ctx, 14, 3);
	if (running && s.ready > 0) {
		// "MAZE 3" over the mouse's head.
		ctx.fillStyle = 'rgba(5, 5, 12, 0.72)';
		ctx.fillRect(W / 2 - 44, 11.5 * CELL - 13, 88, 26);
		ctx.fillStyle = '#ffd84a';
		ctx.font = '22px VT323, monospace';
		ctx.textAlign = 'center';
		ctx.textBaseline = 'middle';
		ctx.fillText(`Maze ${s.n}`, W / 2, 11.5 * CELL);
	}
}
/** Where the heads in the basket are. @type {Record<string, number>} */
const CATS_AT = { duchess: 0, slink: -4, mitts: 4, biscuit: 0 };

retroGame({
	slug: 'moonlit-larder-scamper',
	newRun: (level, o) => Object.assign(newRun(level, o), { pops: [] }),
	update(s, dt) {
		update(s, dt);
		for (const p of s.pops) p.left -= dt;
		s.pops = s.pops.filter((p) => p.left > 0);
	},
	draw,
	stats: (s, level) => ({ maze: level === 'hard' ? `${s.n} of ${WIN_MAZE}` : String(s.n) }),
	sounds,
	tell,
	keys: { arrowup: 'up', arrowdown: 'down', arrowleft: 'left', arrowright: 'right', w: 'up', s: 'down', a: 'left', d: 'right' },
	press: steer,
	swipes: true,
	repeats: true, // the next maze, or the next life: a key that is still down steers
	hello: (s) => `Go! Maze 1. Steer with the arrow keys, W A S D, a finger anywhere on the screen, or the arrow buttons.${s.paddle ? ' The Golden Paddle swats away one cat per maze.' : ''}`,
	title: (s) => (s.won ? 'The pantry is yours!' : 'Cat got you'),
	reached: (s) => `maze ${s.n}`,
	share: (points, s) => `I raided the pantry for ${points} in Midnight Crumbs 🐭🧀 (maze ${s.n}). The cats are furious. Can you beat it?`,
	goat: 'Four cats, one mouse, no crumbs left. The Goat takes his hat off.',
	// Lucky crumbs, also in the maze that is being played.
	drank: (buff, s) => buff === 'Luck' && s.crumbs.forEach((what, at) => what === 'crumb' && Math.random() < 0.2 && s.crumbs.set(at, 'lucky')),
	debug: {
		/** Leaves one crumb. */
		almost: (s) => [...s.crumbs.keys()].slice(1).forEach((k) => s.crumbs.delete(k)),
	},
});
