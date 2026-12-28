import { vault } from '../../lib/vault.js';
import { summonGoat } from './goat.js';
import { goatComes, playClock } from './goat-time.js';
import { DOOM_AT, bestOn, helpFor, keepPerLevel, levelMark, levelPicker, toShow } from './levels.js';
import { PADDLE_GOLD, drawPaddle, paddleMark } from './golden-paddle.js';
import { hidePrize, runDropped, runEnded } from './prize.js';
import { canMark } from './drinks.js';
import { bringIntoView, wireTouchPause } from './touch.js';
import { holdQuiet, releaseQuiet } from '../secrets/fx.js';
import { shareScore } from './share.js';
import { COLA_BUFF } from '../../lib/soda.js';
import { noteGamePlayed } from '../../lib/achievements.js';
import { hearThisPage, siteSoundOff } from '../site-sound.js';

// The level of this run (between runs: the one picked). On impossible, no help works.
let level = 'medium';
const { deusActive, onDeusChange, invulnerable, onShieldChange, goldenPaddle, soda } = helpFor(() => level, 'labyrinth-noodle-crawl');

/*
	Noodle Maze: a grid snake (a neon noodle) inside a maze of glowing walls, on a
	32x18-cell board drawn at 10 px per cell (320x180), scaled up with chunky pixels.

	- Eat a snack: +1 score, the noodle grows by one.
	- Every FOODS_PER_LEVEL snacks: next maze, a bit faster. The noodle keeps its
	  length and re-enters coiled up on a safe start cell.
	- Snacks only spawn on free cells the head can actually reach.
	- Fixed 60 Hz simulation; the noodle moves `speed` cells per second.
	- Best scores (snacks eaten) live in localStorage (the site forgets everything 30 days after the last visit, see src/components/Keep.astro).
*/

const COLS = 32;
const ROWS = 18;
const CELL = 10;
const W = COLS * CELL;
const H = ROWS * CELL;
const STEP = 1 / 60;

const START_LENGTH = 3;
const FOODS_PER_LEVEL = 6;
/*
	The levels. speed, in cells per second: at the start, more per maze, more per
	snack within a maze, and the most. first: the maze it starts with. Impossible
	gets a new maze with paths one noodle wide every time (carveMaze), speeds up
	by the second, and after a minute the noodle doesn't stop growing.
	Medium is the game as it was before there were levels, plus four mazes.
*/
const LEVEL = {
	easy: { speed: [5, 0.7, 0.08, 11], first: 0 },
	medium: { speed: [6, 1.1, 0.12, 16], first: 0 },
	hard: { speed: [8, 0.8, 0.12, 15], first: 2 },
	impossible: { speed: [4.5, 0, 0, 9], first: 0 },
};
const LEVEL_BANNER = 1.4; // seconds of "Level 2" before moving
const GOAT_CAP = 100; // the most there is; on hard it counts as a win

const SCORE_KEY = 'labyrinth-noodle-crawl.scores';
const SCORES_KEPT = 10; // per level
const SCORES_SHOWN = 5;

const C = {
	screen: '#05050C',
	white: '#FEFEFE',
	gray: '#ACACAC',
	cyan: '#00FFFF',
	pink: '#FF3CF0',
	yellow: '#FFF700',
	green: '#39FF14',
	mint: '#09FBD3',
	orange: '#FF9500',
	periwinkle: '#7A8CFF',
	indigo: '#652EC7',
	purple: '#33135C',
	red: '#FF3B3B',
};

// Original layouts. '#' = wall. Every open cell is part of a 2x2 open block (no
// one-wide corridors or dead ends) and all open cells connect; the ?debug hook
// re-checks both.
const MAZES = [
	{
		name: 'Warm-up',
		rows: [
			'################################',
			'#..............................#',
			'#..............................#',
			'#.....#######......#######.....#',
			'#..............................#',
			'#..............................#',
			'#..............................#',
			'#..........##########..........#',
			'#..............................#',
			'#..............................#',
			'#..........##########..........#',
			'#..............................#',
			'#..............................#',
			'#..............................#',
			'#.....#######......#######.....#',
			'#..............................#',
			'#..............................#',
			'################################',
		],
	},
	{
		name: 'Pillars',
		rows: [
			'################################',
			'#..............................#',
			'#..............................#',
			'#...##...##...##...##...##.....#',
			'#...##...##...##...##...##.....#',
			'#..............................#',
			'#..............................#',
			'#...##...##...##...##...##.....#',
			'#...##...##...##...##...##.....#',
			'#..............................#',
			'#..............................#',
			'#...##...##...##...##...##.....#',
			'#...##...##...##...##...##.....#',
			'#..............................#',
			'#..............................#',
			'#..............................#',
			'#..............................#',
			'################################',
		],
	},
	{
		name: 'Comb',
		rows: [
			'################################',
			'#....#.......#.......#.........#',
			'#....#.......#.......#.........#',
			'#....#.......#.......#.........#',
			'#....#.......#.......#.........#',
			'#....#.......#.......#.........#',
			'#....#...#...#...#...#...#.....#',
			'#....#...#...#...#...#...#.....#',
			'#....#...#...#...#...#...#.....#',
			'#....#...#...#...#...#...#.....#',
			'#....#...#...#...#...#...#.....#',
			'#....#...#...#...#...#...#.....#',
			'#........#.......#.......#.....#',
			'#........#.......#.......#.....#',
			'#........#.......#.......#.....#',
			'#........#.......#.......#.....#',
			'#........#.......#.......#.....#',
			'################################',
		],
	},
	{
		name: 'Rooms',
		rows: [
			'################################',
			'#..............##..............#',
			'#..............##..............#',
			'#..............................#',
			'#.....####.....................#',
			'#..............................#',
			'#..............##..............#',
			'#..............##..............#',
			'######...##############...######',
			'######...##############...######',
			'#..............##..............#',
			'#..............##..............#',
			'#..............................#',
			'#.....................####.....#',
			'#..............................#',
			'#..............##..............#',
			'#..............##..............#',
			'################################',
		],
	},
	{
		name: 'Zigzag',
		rows: [
			'################################',
			'#...........................#..#',
			'#...........................#..#',
			'#..............................#',
			'#########################......#',
			'#..............................#',
			'#..............................#',
			'#..............................#',
			'#......#########################',
			'#..............................#',
			'#..............................#',
			'#..............................#',
			'#########################......#',
			'#..............................#',
			'#..............................#',
			'#..............................#',
			'#..............................#',
			'################################',
		],
	},
	{
		name: 'Islands',
		rows: [
			'################################',
			'#..............................#',
			'#..............................#',
			'#...###.....##......####.......#',
			'#...###.....##......####.......#',
			'#...###.....##............##...#',
			'#...........##............##...#',
			'#.........................##...#',
			'#..............................#',
			'#..............###.............#',
			'#.....#####....###.............#',
			'#.....#####....###....###......#',
			'#.....................###......#',
			'#..###.....##.........###..##..#',
			'#..###.....##.........###..##..#',
			'#..............................#',
			'#..............................#',
			'################################',
		],
	},
	{
		name: 'Spiral',
		rows: [
			'################################',
			'#..............................#',
			'#..............................#',
			'#..............................#',
			'###########################....#',
			'#.........................#....#',
			'#.........................#....#',
			'#.........................#....#',
			'#....#################....#....#',
			'#....#....................#....#',
			'#....#....................#....#',
			'#....#....................#....#',
			'#....#....................#....#',
			'#....######################....#',
			'#..............................#',
			'#..............................#',
			'#..............................#',
			'################################',
		],
	},
	{
		name: 'Crossroads',
		rows: [
			'################################',
			'#..............................#',
			'#..............................#',
			'#..###########....###########..#',
			'#..###########....###########..#',
			'#..###########....###########..#',
			'#..###########....###########..#',
			'#..###########....###########..#',
			'#..............................#',
			'#..............................#',
			'#..###########....###########..#',
			'#..###########....###########..#',
			'#..###########....###########..#',
			'#..###########....###########..#',
			'#..###########....###########..#',
			'#..............................#',
			'#..............................#',
			'################################',
		],
	},
	{
		name: 'Fortress',
		rows: [
			'################################',
			'#..............................#',
			'#..............................#',
			'#..............................#',
			'#.....########....########.....#',
			'#.....#..................#.....#',
			'#.....#..................#.....#',
			'#.....#......######......#.....#',
			'#............######............#',
			'#............######............#',
			'#.....#......######......#.....#',
			'#.....#..................#.....#',
			'#.....#..................#.....#',
			'#.....########....########.....#',
			'#..............................#',
			'#..............................#',
			'#..............................#',
			'################################',
		],
	},
	{
		name: 'Stairs',
		rows: [
			'################################',
			'#..............................#',
			'#..............................#',
			'#..####........####............#',
			'#..####........####..####......#',
			'#........####........####......#',
			'#........####..............##..#',
			'#..............####........##..#',
			'#..####........####............#',
			'#..####..............####......#',
			'#........####........####......#',
			'#........####..............##..#',
			'#..............####........##..#',
			'#..............####............#',
			'#....................####......#',
			'#..............................#',
			'#..............................#',
			'################################',
		],
	},
];

const DIRS = {
	up: { x: 0, y: -1 },
	down: { x: 0, y: 1 },
	left: { x: -1, y: 0 },
	right: { x: 1, y: 0 },
};
const OPPOSITE = { up: 'down', down: 'up', left: 'right', right: 'left' };

// ---------- DOM ----------

const game = document.getElementById('nm-game');
const canvas = document.getElementById('nm-canvas');
const ctx = canvas.getContext('2d');
const startOverlay = document.getElementById('nm-start');
const pausedOverlay = document.getElementById('nm-paused');
const overOverlay = document.getElementById('nm-over');
const overTitle = document.getElementById('nm-over-title');
const startButton = document.getElementById('nm-start-button');
const resumeButton = document.getElementById('nm-resume-button');
const restartButton = document.getElementById('nm-restart-button');
const againButton = document.getElementById('nm-again-button');
const shareButton = document.getElementById('nm-share-button');
const soundButton = document.getElementById('nm-sound');
const resultEl = document.getElementById('nm-result');
const scoreEl = document.getElementById('nm-score');
const levelEl = document.getElementById('nm-level');
const mazeEl = document.getElementById('nm-maze');
const liveEl = document.getElementById('nm-live');
const scoreList = document.getElementById('nm-score-list');
const scoreEmpty = document.getElementById('nm-score-empty');
const pad = document.getElementById('nm-pad');

const root = document.documentElement;
const motionIsOff = () => root.classList.contains('motion-off');
const pick = (list) => list[Math.floor(Math.random() * list.length)];

// ---------- Deus Mode (the terminal page's reward, see src/lib/deus.js) ----------
// deusActive() is checked live wherever it matters, so a start or an expiry mid-game
// takes effect right away. A run that had Deus Mode on at any moment gets its score
// saved with deus: true and a ⚡ in "Best scores".

const DEUS_GOLD = '#FFD700';
// "⚡DEUS" in 3x5 pixels (a 5x6 bolt, then the letters).
const DEUS_BADGE = (() => {
	const g = [
		['00110', '01100', '11111', '00110', '01100', '01000'],
		['110', '101', '101', '101', '110', '000'],
		['111', '100', '110', '100', '111', '000'],
		['101', '101', '101', '101', '111', '000'],
		['011', '100', '010', '001', '110', '000'],
	];
	return [0, 1, 2, 3, 4, 5].map((r) => g.map((c, i) => c[r] + (i === 0 ? '00' : '0')).join(''));
})();
const DEUS_INF = ['0100010', '1010101', '1001001', '1010101', '0100010']; // ∞

function deusPixels(rows, x, y, color, scale = 1) {
	ctx.fillStyle = color;
	rows.forEach((row, ry) => {
		for (let rx = 0; rx < row.length; rx++) if (row[rx] === '1') ctx.fillRect(Math.round(x) + rx * scale, Math.round(y) + ry * scale, scale, scale);
	});
}

function drawDeusBadge(x, y, scale = 1) {
	ctx.fillStyle = 'rgba(5, 5, 12, 0.75)';
	ctx.fillRect(Math.round(x) - scale, Math.round(y) - scale, (DEUS_BADGE[0].length + 1) * scale, 8 * scale);
	deusPixels(DEUS_BADGE, x, y, DEUS_GOLD, scale);
}

// "⚡" after a Deus Mode score in the list, spelled out for screen readers.
function deusMark() {
	const span = document.createElement('span');
	span.title = 'Scored in Deus Mode';
	span.style.color = DEUS_GOLD;
	const bolt = document.createElement('span');
	bolt.setAttribute('aria-hidden', 'true');
	bolt.textContent = ' ⚡';
	const sr = document.createElement('span');
	sr.className = 'roll-sr-only';
	sr.textContent = ' (Deus Mode)';
	span.append(bolt, sr);
	return span;
}

// Deus Mode: the noodle goes through walls, through itself, and off one edge of the
// board onto the other. (Never in the headless test harness.)
let sim = false; // true while the headless harness (?debug) runs
const deusOn = () => !sim && deusActive();
// The shield lets the noodle through walls too, or it couldn't survive one.
const ghost = () => !sim && invulnerable();

// ---------- sound (synthesized) ----------

let audio = null;
let soundOn = !siteSoundOff();

function ensureAudio() {
	if (audio || !soundOn) return;
	try {
		audio = new (window.AudioContext || window.webkitAudioContext)();
	} catch (e) {
		audio = null;
	}
}

function tone(freq, dur, { type = 'square', vol = 0.1, slide = 0, delay = 0 } = {}) {
	if (!soundOn || !audio) return;
	const t0 = audio.currentTime + delay;
	const osc = audio.createOscillator();
	const gain = audio.createGain();
	osc.type = type;
	osc.frequency.setValueAtTime(freq, t0);
	if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
	gain.gain.setValueAtTime(vol, t0);
	gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
	osc.connect(gain).connect(audio.destination);
	osc.start(t0);
	osc.stop(t0 + dur + 0.02);
}

const sfx = {
	chomp: () => {
		tone(520, 0.05);
		tone(780, 0.06, { delay: 0.05 });
	},
	level: () => [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, 0.1, { delay: i * 0.07, vol: 0.12 })),
	crash: () => {
		tone(200, 0.45, { type: 'sawtooth', slide: -150, vol: 0.16 });
		tone(90, 0.5, { type: 'square', vol: 0.1, delay: 0.05 });
	},
	turn: () => tone(1200, 0.012, { vol: 0.02 }),
};

const showSound = () => {
	soundButton.setAttribute('aria-pressed', String(soundOn));
	soundButton.textContent = soundOn ? 'Sound: on' : 'Sound: off';
};
showSound();
soundButton.addEventListener('click', () => {
	soundOn = !soundOn;
	showSound();
	if (soundOn) hearThisPage();
	if (soundOn) ensureAudio();
});

// ---------- maze helpers ----------

function mazeFor(n) {
	if (level === 'impossible') return carveMaze();
	return MAZES[(n - 1 + LEVEL[level].first) % MAZES.length];
}

/**
 * A real maze: paths one cell wide, all connected, and no dead ends (a noodle
 * can't turn around in one). Walls are knocked through until every dead end has
 * a second way out. start: the head of the longest straight path.
 */
function carveMaze() {
	const g = Array.from({ length: ROWS }, () => Array(COLS).fill('#'));
	const [mx, my] = [COLS - 3, ROWS - 3]; // rooms sit on odd cells, 15 by 8 of them
	const steps = Object.values(DIRS);
	const room = (x, y) => x > 0 && y > 0 && x <= mx && y <= my;
	const open = (x, y) => g[y][x] === '.';
	const stack = [{ x: 1, y: 1 }];
	g[1][1] = '.';
	while (stack.length) {
		const c = stack[stack.length - 1];
		const next = steps.filter((d) => room(c.x + 2 * d.x, c.y + 2 * d.y) && !open(c.x + 2 * d.x, c.y + 2 * d.y));
		if (!next.length) {
			stack.pop();
			continue;
		}
		const d = pick(next);
		g[c.y + d.y][c.x + d.x] = g[c.y + 2 * d.y][c.x + 2 * d.x] = '.';
		stack.push({ x: c.x + 2 * d.x, y: c.y + 2 * d.y });
	}
	let start = { x: 1, y: 1, dir: 'right', run: 0 };
	for (let y = 1; y <= my; y += 2) {
		for (let x = 1; x <= mx; x += 2) {
			if (steps.filter((d) => open(x + d.x, y + d.y)).length < 2) {
				const d = pick(steps.filter((d) => room(x + 2 * d.x, y + 2 * d.y) && !open(x + d.x, y + d.y)));
				g[y + d.y][x + d.x] = '.';
			}
		}
	}
	for (let y = 1; y <= my; y += 2) {
		for (let x = 1; x <= mx; x += 2) {
			for (const [dir, d] of Object.entries(DIRS)) {
				let run = 0;
				while (open(x + (run + 1) * d.x, y + (run + 1) * d.y)) run++;
				if (run > start.run) start = { x, y, dir, run };
			}
		}
	}
	return { name: 'A real maze', rows: g.map((r) => r.join('')), start };
}

function isWall(maze, x, y) {
	return x < 0 || y < 0 || x >= COLS || y >= ROWS || maze.rows[y][x] === '#';
}

// A start cell with at least 5 open cells straight ahead, nearest the left-middle.
function startFor(maze) {
	if (maze.start) return maze.start;
	let best = null;
	for (let y = 1; y < ROWS - 1; y++) {
		for (let x = 1; x < COLS - 6; x++) {
			let ok = true;
			for (let i = 0; i <= 5; i++) if (isWall(maze, x + i, y)) ok = false;
			if (!ok) continue;
			const score = Math.abs(y - ROWS / 2) * 3 + x;
			if (!best || score < best.score) best = { x, y, score };
		}
	}
	return { x: best.x, y: best.y, dir: 'right' };
}

// Pre-rendered wall layer per maze: dark fill, glowing edges where a wall meets open floor.
const wallLayers = new WeakMap();
function wallLayer(maze) {
	if (wallLayers.has(maze)) return wallLayers.get(maze);
	const layer = document.createElement('canvas');
	layer.width = W;
	layer.height = H;
	const g = layer.getContext('2d');
	for (let y = 0; y < ROWS; y++) {
		for (let x = 0; x < COLS; x++) {
			const px = x * CELL;
			const py = y * CELL;
			if (!isWall(maze, x, y)) {
				g.fillStyle = (x + y) % 2 ? '#08081A' : '#0A0A20';
				g.fillRect(px, py, CELL, CELL);
				continue;
			}
			g.fillStyle = C.purple;
			g.fillRect(px, py, CELL, CELL);
			g.fillStyle = '#4A1E85';
			g.fillRect(px + 2, py + 2, CELL - 4, CELL - 4);
			const edge = (dx, dy) => !isWall(maze, x + dx, y + dy) && x + dx >= 0 && y + dy >= 0 && x + dx < COLS && y + dy < ROWS;
			g.fillStyle = C.cyan;
			if (edge(0, -1)) g.fillRect(px, py, CELL, 1);
			if (edge(0, 1)) g.fillRect(px, py + CELL - 1, CELL, 1);
			if (edge(-1, 0)) g.fillRect(px, py, 1, CELL);
			if (edge(1, 0)) g.fillRect(px + CELL - 1, py, 1, CELL);
			g.fillStyle = 'rgba(0, 255, 255, 0.18)';
			if (edge(0, -1)) g.fillRect(px, py - 1, CELL, 1);
			if (edge(0, 1)) g.fillRect(px, py + CELL, CELL, 1);
			if (edge(-1, 0)) g.fillRect(px - 1, py, 1, CELL);
			if (edge(1, 0)) g.fillRect(px + CELL, py, 1, CELL);
		}
	}
	wallLayers.set(maze, layer);
	return layer;
}

// ---------- snacks: 8x8 pixel sprites ----------

const SNACKS = {
	cheese: {
		rows: ['........', '......yy', '....yyYy', '..yyyYyy', 'yyYyyyyy', 'yyyyyYyy', 'yYyyyyyy', 'oooooooo'],
		colors: { y: C.yellow, Y: '#C9A800', o: C.orange },
	},
	banana: {
		rows: ['......b.', '......yy', '.....yyy', '....yyy.', '..yyyy..', 'yyyyy...', '.yyy....', '........'],
		colors: { y: C.yellow, b: '#5C3B1A' },
	},
	berry: {
		rows: ['...gg...', '....g...', '..pppp..', '.pPpppp.', '.pppppp.', '.ppppPp.', '..pppp..', '...pp...'],
		colors: { p: C.pink, P: C.white, g: C.green },
	},
	dumpling: {
		rows: ['........', '...ww...', '..wWWw..', '.wwwwww.', 'wwwwwwww', 'wwwwwwww', '.gggggg.', '........'],
		colors: { w: '#F3E9D2', W: C.gray, g: '#C9B28A' },
	},
};
const SNACK_KINDS = Object.keys(SNACKS);

// ---------- state ----------

let state = 'idle'; // idle | running | paused | over
let s;

// Picked before a run; another one halfway means a new run.
const picker = levelPicker('labyrinth-noodle-crawl', (l) => {
	level = l;
	if (state !== 'idle') return;
	s = newRun();
	render();
	updateText();
}, {
	playing: () => state === 'running' || state === 'paused',
	pause: () => state === 'running' && pause(),
	restart,
	resumeButton,
});
level = picker.level;
s = newRun();
let goatTimer = 0;
let lastScore = 0;

function newRun() {
	const run = { score: 0, extra: 0, hold: 0, level: 1, levelFoods: 0, banner: LEVEL_BANNER, crashed: null, flash: 0, t: 0, capped: false, won: false, deus: false, gold: false, broke: null };
	enterLevel(run, 1, START_LENGTH);
	return run;
}

function enterLevel(run, n, length) {
	run.level = n;
	run.maze = mazeFor(n);
	run.levelFoods = 0;
	const st = startFor(run.maze);
	// Coiled up on the start cell; it unrolls as it moves.
	run.body = Array.from({ length }, () => ({ x: st.x, y: st.y }));
	run.dir = st.dir;
	run.queue = [];
	run.moveAcc = 0;
	run.banner = LEVEL_BANNER;
	run.food = null;
	spawnFood(run);
}

/** Impossible, after a minute. */
const doomed = (run) => level === 'impossible' && run.t >= DOOM_AT;

/** Snacks eaten, and what a soda adds or takes. */
const total = () => Math.round(s.score + s.extra);

function speedOf(run) {
	const [from, perMaze, perSnack, most] = LEVEL[level].speed;
	if (doomed(run)) return 22;
	if (level === 'impossible') return from + ((most - from) * run.t) / DOOM_AT;
	// Faster is harder here, so Olde Cola speeds it up, too.
	const sip = sim ? 1 : soda.is('Pep') || soda.is(COLA_BUFF) ? 1.1 : soda.world();
	return Math.min(most, from + perMaze * (run.level - 1) + perSnack * run.levelFoods) * sip;
}

// Cells the head can reach without crossing a wall or the body (the tail end is
// treated as free because it moves away).
function reachable(run) {
	const blocked = new Set();
	for (let i = 0; i < run.body.length - 1; i++) blocked.add(run.body[i].y * COLS + run.body[i].x);
	const head = run.body[0];
	const seen = new Set([head.y * COLS + head.x]);
	const out = [];
	const stack = [head];
	while (stack.length) {
		const c = stack.pop();
		for (const d of Object.values(DIRS)) {
			const nx = c.x + d.x;
			const ny = c.y + d.y;
			const k = ny * COLS + nx;
			if (isWall(run.maze, nx, ny) || seen.has(k) || blocked.has(k)) continue;
			seen.add(k);
			out.push({ x: nx, y: ny });
			stack.push({ x: nx, y: ny });
		}
	}
	return out;
}

function openCells(maze) {
	const out = [];
	for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (!isWall(maze, x, y)) out.push({ x, y });
	return out;
}

function spawnFood(run) {
	const onBody = new Set(run.body.map((b) => b.y * COLS + b.x));
	const head = run.body[0];
	// In Deus Mode every open cell is reachable (walls don't stop the noodle).
	const cells = ghost() ? openCells(run.maze) : reachable(run);
	const free = cells.filter((c) => !onBody.has(c.y * COLS + c.x));
	// Not right under its nose, if there's room.
	const roomy = free.filter((c) => Math.abs(c.x - head.x) + Math.abs(c.y - head.y) >= 4);
	const pool = roomy.length ? roomy : free;
	if (!pool.length) {
		run.food = null;
		return false;
	}
	const cell = pick(pool);
	run.food = { x: cell.x, y: cell.y, kind: pick(SNACK_KINDS), lucky: soda.is('Luck') && Math.random() < 0.3 };
	return true;
}

// ---------- simulation ----------

function update(dt) {
	s.t += dt;
	if (ghost()) s.deus = true;
	s.flash = Math.max(0, s.flash - dt);
	if (s.banner > 0) {
		s.banner -= dt;
		return;
	}
	if (s.hold > 0) {
		s.hold -= dt;
		return;
	}
	s.moveAcc += dt * speedOf(s);
	while (s.moveAcc >= 1 && s.hold <= 0 && state === 'running') {
		s.moveAcc -= 1;
		step();
	}
}

/** The Golden Paddle of Shenron breaks through one wall per run, however thick, but never out of the maze. */
function breaksWall(head, x, y) {
	if (!s.gold || x < 1 || y < 1 || x >= COLS - 1 || y >= ROWS - 1 || !isWall(s.maze, x, y)) return false;
	return !s.broke || (s.broke.x === head.x && s.broke.y === head.y);
}

/** The hole stays until the next maze. (A copy: the mazes are used again.) */
function openWall(nx, ny) {
	const rows = s.maze.rows.map((r, y) => (y === ny ? r.slice(0, nx) + '.' + r.slice(nx + 1) : r));
	s.maze = { ...s.maze, rows };
	s.flash = 0.25;
}

/** A soda takes this bonk: the noodle waits a second, so there is time to turn. tail: which piece of it was hit, or -1 */
function sodaSaves(nx, ny, tail) {
	if (sim) return false;
	const inside = nx > 0 && ny > 0 && nx < COLS - 1 && ny < ROWS - 1;
	if (soda.once('Big Burp', tail > 0 ? 'There goes your tail.' : inside ? 'Mind the hole.' : 'That wall is too thick, but it’s impressed. Turn!')) {
		if (tail > 0) s.body.length = tail;
		else if (inside) openWall(nx, ny);
	} else if (!soda.once('Toughness', 'Bonk! You barely felt it. Turn!') && !soda.once('Good Health', 'Bonk! You’re forgiven. Turn!')) return false;
	s.hold = 1;
	s.queue = [];
	s.moveAcc = 0;
	return true;
}

function step() {
	if (s.queue.length) {
		const next = s.queue.shift();
		if (next !== OPPOSITE[s.dir]) s.dir = next;
	}
	const d = DIRS[s.dir];
	const head = s.body[0];
	const deus = ghost();
	// Deus Mode or the shield: off one edge, back in on the other.
	const nx = deus ? (head.x + d.x + COLS) % COLS : head.x + d.x;
	const ny = deus ? (head.y + d.y + ROWS) % ROWS : head.y + d.y;
	const eating = s.food && Math.abs(s.food.x - nx) + Math.abs(s.food.y - ny) <= (!sim && soda.is('Big Gulp') ? 1 : 0);
	// The tail moves out of the way this step unless we're eating.
	const bodyToCheck = eating ? s.body : s.body.slice(0, -1);
	const hitsSelf = bodyToCheck.some((b) => b.x === nx && b.y === ny);
	if (!deus && !hitsSelf && breaksWall(head, nx, ny)) {
		if (!s.broke) {
			sfx.crash();
			announce('The Golden Paddle broke through the wall. It will not work twice.');
		}
		openWall(nx, ny);
		s.broke = { x: nx, y: ny };
	} else if (s.broke) s.broke = { x: -1, y: -1 }; // out on the other side: coming back into the hole breaks nothing more
	if (!deus && (isWall(s.maze, nx, ny) || hitsSelf)) {
		if (sodaSaves(nx, ny, hitsSelf ? bodyToCheck.findIndex((b) => b.x === nx && b.y === ny) : -1)) return;
		s.crashed = { x: nx, y: ny, wall: isWall(s.maze, nx, ny) };
		if (!sim) sfx.crash();
		gameOver();
		return;
	}
	s.body.unshift({ x: nx, y: ny });
	if (eating) {
		s.score++;
		if (!sim) s.extra += soda.score() - 1 + (s.food.lucky ? 1 : 0);
		s.levelFoods++;
		s.flash = 0.25;
		if (!sim) {
			sfx.chomp();
			updateText();
		}
		if (s.score >= GOAT_CAP) {
			s.capped = true;
			s.won = level === 'hard';
			gameOver();
			return;
		}
		if (s.levelFoods >= FOODS_PER_LEVEL && !doomed(s)) {
			enterLevel(s, s.level + 1, s.body.length);
			if (!sim) {
				sfx.level();
				announce(`Level ${s.level}: ${s.maze.name}. ${total()} snacks so far.`);
				updateText();
			}
			return;
		}
		if (!spawnFood(s)) {
			// No reachable free cell left: the noodle has filled its world.
			s.capped = true;
			gameOver();
		}
	} else if (!doomed(s)) {
		s.body.pop();
	}
}


// ---------- input ----------

function queueDir(dir) {
	if (state !== 'running') return;
	const last = s.queue.length ? s.queue[s.queue.length - 1] : s.dir;
	if (dir === last || dir === OPPOSITE[last]) return;
	if (s.queue.length >= 3) return;
	s.queue.push(dir);
	if (!sim) sfx.turn();
}

const KEYS = {
	ArrowUp: 'up',
	ArrowDown: 'down',
	ArrowLeft: 'left',
	ArrowRight: 'right',
	w: 'up',
	W: 'up',
	s: 'down',
	S: 'down',
	a: 'left',
	A: 'left',
	d: 'right',
	D: 'right',
};

document.addEventListener('keydown', (e) => {
	const inGame = game.contains(document.activeElement) || pad.contains(document.activeElement) || document.activeElement === document.body;
	if (state === 'running' && inGame && KEYS[e.key]) {
		e.preventDefault();
		queueDir(KEYS[e.key]);
		return;
	}
	if (state === 'running' && (e.key === 'Escape' || e.key === 'p' || e.key === 'P')) {
		e.preventDefault();
		pause();
		return;
	}
	if (e.target !== game) return;
	if (e.key === 'Enter' && (state === 'idle' || state === 'over')) {
		e.preventDefault();
		start();
	} else if (e.key === 'Enter' && state === 'paused') {
		e.preventDefault();
		resume();
	}
});

// Swipes on the board.
let swipe = null;
game.addEventListener('pointerdown', (e) => {
	if (state !== 'running' || e.target.closest('button')) return;
	swipe = { x: e.clientX, y: e.clientY, id: e.pointerId };
	game.focus({ preventScroll: true });
});
game.addEventListener('pointermove', (e) => {
	if (!swipe || e.pointerId !== swipe.id) return;
	const dx = e.clientX - swipe.x;
	const dy = e.clientY - swipe.y;
	if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
	queueDir(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up');
	swipe = { x: e.clientX, y: e.clientY, id: e.pointerId }; // chain swipes without lifting
});
const endSwipe = () => (swipe = null);
game.addEventListener('pointerup', endSwipe);
game.addEventListener('pointercancel', endSwipe);

// On-screen arrows (phones, or anyone).
for (const button of pad.querySelectorAll('button[data-dir]')) {
	button.addEventListener('pointerdown', (e) => {
		e.preventDefault(); // keep focus where it is, react on touch-down
		queueDir(button.dataset.dir);
	});
	button.addEventListener('click', (e) => {
		if (e.detail === 0) queueDir(button.dataset.dir); // keyboard activation
	});
}

startButton.addEventListener('click', start);
againButton.addEventListener('click', start);
resumeButton.addEventListener('click', resume);
restartButton.addEventListener('click', restart);
wireTouchPause(document.getElementById('nm-pause'), () => state === 'running', pause);
shareButton.addEventListener('click', () => {
	const text = s.capped
		? `I ate ${lastScore} snacks and broke Noodle Maze 🍜🧀 The Goat had to step in.`
		: `My noodle ate ${lastScore} snack${lastScore === 1 ? '' : 's'} in Noodle Maze 🍜🧀 (level ${s.level}). Can you beat it?`;
	shareScore(shareButton, text);
});

document.addEventListener('visibilitychange', () => {
	if (document.hidden && state === 'running') pause();
});

// ---------- states ----------

let raf = 0;
let last = 0;
let acc = 0;

function show(overlay) {
	for (const o of [startOverlay, pausedOverlay, overOverlay]) o.hidden = o !== overlay;
}

// Time played in this game: the Goat only comes after a long one.
const clock = playClock();
function busy(on) {
	clock.run(on);
	soda.run(on);
	if (on) holdQuiet('labyrinth-noodle-crawl');
	else releaseQuiet('labyrinth-noodle-crawl');
}

function start() {
	clearTimeout(goatTimer);
	noteGamePlayed('labyrinth-noodle-crawl');
	ensureAudio();
	audio?.resume?.();
	hidePrize();
	level = picker.level;
	s = newRun();
	clock.reset();
	soda.newRun();
	state = 'running';
	busy(true);
	show(null);
	bringIntoView(game, pad);
	game.focus({ preventScroll: true });
	s.deus = deusActive();
	s.gold = goldenPaddle();
	announce(
		`Go! Level 1: ${s.maze.name}. Steer with the arrow keys, W A S D, swipes, or the arrow buttons.` +
			(s.deus ? ' Deus Mode active: you pass through walls, yourself, and the edges.' : '') +
			(s.gold ? ' You hold the Golden Paddle: it breaks through one wall.' : ''),
	);
	updateText();
	loop();
}

function pause() {
	state = 'paused';
	busy(false);
	cancelAnimationFrame(raf);
	show(pausedOverlay);
	if (game.contains(document.activeElement) || pad.contains(document.activeElement) || document.activeElement === document.body) {
		resumeButton.focus({ preventScroll: true });
	}
	announce('Paused.');
	render();
}

/** Drop this run and start a new one, on the level picked. */
function restart() {
	// What was reached so far still counts.
	if (s.score > 0) {
		scores = loadScores();
		recordScore(total(), s.deus);
	}
	runDropped(level, clock.ms());
	start();
}

function resume() {
	if (state !== 'paused') return;
	state = 'running';
	busy(true);
	show(null);
	game.focus({ preventScroll: true });
	loop();
}

function gameOver() {
	state = 'over';
	if (sim) return;
	busy(false);
	cancelAnimationFrame(raf);
	const ate = total();
	lastScore = ate;
	scores = loadScores();
	const prevBest = bestOn(scores, level)?.score ?? 0;
	recordScore(total(), s.deus);
	runEnded(level, clock.ms(), s.won || clock.ms() >= 60000);
	const best = bestOn(scores, level).score;
	const isBest = ate >= best && ate > prevBest;
	const snacks = `${ate} snack${ate === 1 ? '' : 's'}`;
	if (s.capped) {
		overTitle.textContent = s.won ? 'You win!' : 'Too much noodle!';
		resultEl.textContent = `${snacks}. The maze gives up.`;
		announce(`You ate ${snacks}. That is more than the maze can take.`);
	} else {
		overTitle.textContent = s.crashed?.wall ? 'Bonk!' : 'Tangled!';
		resultEl.textContent = `${snacks}, level ${s.level}.` + (isBest ? ' New best!' : ` Best: ${best}`);
		announce(
			`Game over: you ${s.crashed?.wall ? 'hit a wall' : 'ran into yourself'}. ${snacks} on level ${s.level}.` +
				(isBest ? ' That is your best yet!' : ` Your best: ${best}.`),
		);
	}
	show(overOverlay);
	againButton.focus({ preventScroll: true });
	updateText();
	render();
	// The Goat only comes for a win on hard.
	if (!goatComes(level, s.won)) return;
	goatTimer = setTimeout(
		() => {
			if (state !== 'over') return;
			summonGoat({
				from: 'labyrinth-noodle-crawl',
				caption: s.capped ? 'That is enough noodle. The Goat has spoken. Roll the die.' : undefined,
				onClose: () => againButton.focus({ preventScroll: true }),
			});
		},
		s.capped ? 600 : 2200,
	);
}

function loop() {
	last = performance.now();
	acc = 0;
	cancelAnimationFrame(raf);
	raf = requestAnimationFrame(frame);
}

function frame(now) {
	if (state !== 'running') return;
	acc += Math.min(0.1, (now - last) / 1000);
	last = now;
	while (acc >= STEP && state === 'running') {
		update(STEP);
		acc -= STEP;
	}
	if (state !== 'running') return;
	render();
	raf = requestAnimationFrame(frame);
}

// ---------- rendering ----------

function sprite(rows, colors, x, y) {
	for (let ry = 0; ry < rows.length; ry++) {
		for (let rx = 0; rx < rows[ry].length; rx++) {
			const color = colors[rows[ry][rx]];
			if (!color) continue;
			ctx.fillStyle = color;
			ctx.fillRect(x + rx, y + ry, 1, 1);
		}
	}
}

// 3x5 font for the banner.
const FONT = {
	L: ['100', '100', '100', '100', '111'],
	E: ['111', '100', '110', '100', '111'],
	V: ['101', '101', '101', '101', '010'],
	' ': ['000', '000', '000', '000', '000'],
	0: ['111', '101', '101', '101', '111'],
	1: ['010', '110', '010', '010', '111'],
	2: ['111', '001', '111', '100', '111'],
	3: ['111', '001', '111', '001', '111'],
	4: ['101', '101', '111', '001', '001'],
	5: ['111', '100', '111', '001', '111'],
	6: ['111', '100', '111', '101', '111'],
	7: ['111', '001', '010', '010', '010'],
	8: ['111', '101', '111', '101', '111'],
	9: ['111', '101', '111', '001', '111'],
};

function bigText(str, cx, y, scale, color) {
	const w = str.length * 4 * scale - scale;
	let x = Math.round(cx - w / 2);
	for (const ch of str) {
		const g = FONT[ch] || FONT[' '];
		for (let gy = 0; gy < 5; gy++) {
			for (let gx = 0; gx < 3; gx++) {
				if (g[gy][gx] !== '1') continue;
				ctx.fillStyle = C.screen;
				ctx.fillRect(x + gx * scale + scale, y + gy * scale + scale, scale, scale);
				ctx.fillStyle = color;
				ctx.fillRect(x + gx * scale, y + gy * scale, scale, scale);
			}
		}
		x += 4 * scale;
	}
}

function drawNoodle() {
	const body = s.body;
	for (let i = body.length - 1; i >= 0; i--) {
		const b = body[i];
		const px = b.x * CELL;
		const py = b.y * CELL;
		if (i === 0) continue;
		// Glow, then a striped neon body that fades a little toward the tail.
		ctx.fillStyle = 'rgba(57, 255, 20, 0.18)';
		ctx.fillRect(px, py, CELL, CELL);
		ctx.fillStyle = i % 4 < 2 ? C.green : C.mint;
		ctx.fillRect(px + 1, py + 1, CELL - 2, CELL - 2);
		// connect to the previous segment so it reads as one noodle
		const prev = body[i - 1];
		const dx = prev.x - b.x;
		const dy = prev.y - b.y;
		if (Math.abs(dx) + Math.abs(dy) === 1) {
			ctx.fillRect(px + 1 + Math.max(0, dx) * (CELL - 2), py + 1 + Math.max(0, dy) * (CELL - 2), dx ? 2 : CELL - 2, dy ? 2 : CELL - 2);
		}
	}
	const head = body[0];
	const hx = head.x * CELL;
	const hy = head.y * CELL;
	ctx.fillStyle = s.crashed ? C.red : C.yellow;
	ctx.fillRect(hx, hy, CELL, CELL);
	// eyes look where it's going
	const d = DIRS[s.dir];
	ctx.fillStyle = C.screen;
	const ex = d.x === 0 ? [2, 6] : [d.x > 0 ? 6 : 2, d.x > 0 ? 6 : 2];
	const ey = d.y === 0 ? [2, 6] : [d.y > 0 ? 6 : 2, d.y > 0 ? 6 : 2];
	ctx.fillRect(hx + ex[0], hy + ey[0], 2, 2);
	ctx.fillRect(hx + ex[1], hy + ey[1], 2, 2);
	if (s.crashed) {
		ctx.fillStyle = C.white;
		ctx.fillRect(hx + 3, hy + 3, 4, 1);
		ctx.fillRect(hx + 3, hy + 6, 4, 1);
	}
}

function render() {
	ctx.drawImage(wallLayer(s.maze), 0, 0);
	if (s.gold && !s.broke) drawPaddle(ctx, 2, 2);
	if (s.food) {
		const f = SNACKS[s.food.kind];
		const bob = !motionIsOff() && state === 'running' && Math.floor(s.t * 3) % 2 ? -1 : 0;
		sprite(f.rows, f.colors, s.food.x * CELL + 1, s.food.y * CELL + 1 + bob);
		if (s.food.lucky) {
			// Counts double: a golden frame.
			ctx.strokeStyle = PADDLE_GOLD;
			ctx.lineWidth = 1;
			ctx.strokeRect(s.food.x * CELL - 0.5, s.food.y * CELL - 0.5, CELL + 1, CELL + 1);
		}
	}
	if (state === 'running' && soda.is('Sharp Eyes')) {
		// Where the noodle is headed, up to the next wall.
		const d = DIRS[s.queue[0] ?? s.dir];
		ctx.fillStyle = C.yellow;
		for (let x = s.body[0].x + d.x, y = s.body[0].y + d.y, n = 0; n < COLS && !isWall(s.maze, x, y); x += d.x, y += d.y, n++) ctx.fillRect(x * CELL + 4, y * CELL + 4, 2, 2);
	}
	drawNoodle();
	if (deusOn()) drawDeusBadge(3, 3);
	if (s.crashed) {
		const cx = s.crashed.x * CELL + CELL / 2;
		const cy = s.crashed.y * CELL + CELL / 2;
		ctx.fillStyle = C.orange;
		for (const [ox, oy] of [[-7, 0], [6, 0], [0, -7], [0, 6], [-5, -5], [4, -5], [-5, 4], [4, 4]]) ctx.fillRect(cx + ox, cy + oy, 2, 2);
	}
	if (state === 'running' && s.banner > 0) {
		ctx.fillStyle = 'rgba(5, 5, 12, 0.55)';
		ctx.fillRect(0, H / 2 - 22, W, 36);
		bigText(`LEVEL ${s.level}`, W / 2, H / 2 - 15, 4, C.yellow);
	}
}

// ---------- text mirror, scores ----------

function updateText() {
	scoreEl.textContent = String(total());
	levelEl.textContent = String(s.level);
	mazeEl.textContent = s.maze.name;
}

function announce(msg) {
	liveEl.textContent = '';
	setTimeout(() => {
		liveEl.textContent = msg;
	}, 50);
}

let scores = loadScores();

function loadScores() {
	let list = [];
	let raw = null;
	try {
		raw = vault.getItem(SCORE_KEY);
		const parsed = raw ? JSON.parse(raw) : [];
		if (Array.isArray(parsed)) list = parsed;
	} catch (e) {
		list = [];
	}
	const now = Date.now();
	const fresh = keepPerLevel(
		list
			.filter((e) => e && typeof e.score === 'number' && typeof e.at === 'number' && e.at <= now + 60000)
			.sort((a, b) => b.score - a.score),
		SCORES_KEPT,
	);
	if (raw !== null && JSON.stringify(fresh) !== raw) save(fresh);
	return fresh;
}

function save(list) {
	try {
		if (list.length) vault.setItem(SCORE_KEY, JSON.stringify(list));
		else vault.removeItem(SCORE_KEY);
	} catch (e) {
		// storage blocked: scores just won't stick around
	}
}

function recordScore(score, deus = false) {
	scores = loadScores();
	scores.push({ score, at: Date.now(), level, ...(deus && { deus: true }), ...(s.gold && { gold: true }), ...soda.mark() });
	scores.sort((a, b) => b.score - a.score);
	scores = keepPerLevel(scores, SCORES_KEPT);
	save(scores);
	renderScores();
}

function when(at) {
	const days = Math.floor((Date.now() - at) / 86400000);
	if (days <= 0) return 'today';
	if (days === 1) return 'yesterday';
	return `${days} days ago`;
}

function renderScores() {
	scoreList.replaceChildren(
		...toShow(scores, SCORES_SHOWN).map((e) => {
			const li = document.createElement('li');
			li.textContent = `${e.score} snack${e.score === 1 ? '' : 's'}, ${when(e.at)}`;
			li.append(levelMark(e));
			if (e.deus) li.append(deusMark());
			if (e.gold) li.append(paddleMark());
			if (e.can) li.append(canMark());
			return li;
		}),
	);
	scoreEmpty.hidden = scores.length > 0;
}

// Deus Mode switched on or off (here, by its timer, or in another tab).
const onGhostChange = (name) => () => {
	const on = ghost(); // the other one may still be running
	if (state === 'running' || state === 'paused') {
		if (on) s.deus = true;
		// Back to normal: a snack that only a ghost noodle could reach moves somewhere reachable.
		if (!on && s.food && !reachable(s).some((c) => c.x === s.food.x && c.y === s.food.y) && !spawnFood(s)) {
			// Nowhere reachable left for a snack: same ending as a full maze.
			if (state === 'running' || state === 'paused') {
				s.capped = true;
				gameOver();
				return;
			}
		}
		announce(on ? 'You pass through walls, yourself, and the edges.' : `${name} is over. Walls are walls again.`);
	}
	if (state === 'paused' || state === 'idle') render();
};
onDeusChange(onGhostChange('Deus Mode'));
onShieldChange(onGhostChange('Invulnerability'));

// ---------- boot: one still frame ----------

renderScores();
render();
updateText();

if (import.meta.env.DEV && new URLSearchParams(location.search).has('debug')) {
	// Test hook, only with ?debug in the URL.
	window.nmDebug = {
		get state() {
			return state;
		},
		get run() {
			return s;
		},
		MAZES,
		get level() {
			return level;
		},
		carveMaze,
		isWall,
		speedOf,
		update,
		COLS,
		ROWS,
		startFor,
		reachable,
		spawnFood,
		enterLevel,
		step,
		queueDir,
		// Checks every maze: all open cells connected, every open cell in a 2x2 open
		// block, and the start has room ahead.
		validate() {
			return MAZES.map((m) => {
				const open = [];
				for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (!isWall(m, x, y)) open.push({ x, y });
				const fake = { maze: m, body: [open[0]] };
				const conn = reachable(fake).length + 1 === open.length;
				const o = (x, y) => !isWall(m, x, y);
				const narrow = open.filter(({ x, y }) => ![-1, 1].some((dx) => [-1, 1].some((dy) => o(x + dx, y) && o(x, y + dy) && o(x + dx, y + dy))));
				const st = startFor(m);
				return { name: m.name, rows: m.rows.length, widths: [...new Set(m.rows.map((r) => r.length))], conn, narrow: narrow.length, start: st };
			});
		},
		// Headless: plays `n` runs with a food-chasing bot and checks every snack the
		// moment it spawns (not in a wall, not on the noodle, reachable from the head).
		foodAudit(n) {
			const saved = s;
			let bad = 0;
			let spawns = 0;
			const check = () => {
				if (!s.food) return;
				spawns++;
				const f = s.food;
				const onBody = s.body.some((b) => b.x === f.x && b.y === f.y);
				const reach = reachable(s).some((c) => c.x === f.x && c.y === f.y);
				if (onBody || isWall(s.maze, f.x, f.y) || !reach) bad++;
			};
			sim = true;
			try {
				for (let i = 0; i < n; i++) {
					s = newRun();
					enterLevel(s, 1 + (i % MAZES.length), 3 + (i % 40));
					check();
					state = 'running';
					for (let k = 0; k < 3000 && state === 'running'; k++) {
						const h = s.body[0];
						const dirs = Object.keys(DIRS).filter((d) => {
							const nx = h.x + DIRS[d].x;
							const ny = h.y + DIRS[d].y;
							return d !== OPPOSITE[s.dir] && !isWall(s.maze, nx, ny) && !s.body.slice(0, -1).some((b) => b.x === nx && b.y === ny);
						});
						if (!dirs.length) break;
						const dist = (d) => Math.abs(h.x + DIRS[d].x - s.food.x) + Math.abs(h.y + DIRS[d].y - s.food.y);
						dirs.sort((a, b) => dist(a) - dist(b));
						s.queue = [Math.random() < 0.8 ? dirs[0] : pick(dirs)];
						const before = s.score;
						step();
						if (s.score !== before && state === 'running') check();
					}
				}
			} finally {
				sim = false;
				state = 'idle';
				s = saved;
			}
			return { spawns, bad };
		},
	};
}
