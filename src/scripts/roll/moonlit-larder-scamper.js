import { vault } from '../../lib/vault.js';
import { summonGoat } from './goat.js';
import { goatComes, playClock } from './goat-time.js';
import { bestOn, helpFor, keepPerLevel, levelMark, levelPicker, toShow } from './levels.js';
import { drawPaddle, paddleMark } from './golden-paddle.js';
import { hidePrize, runDropped, runEnded } from './prize.js';
import { canMark } from './drinks.js';
import { bringIntoView, isTouch, wireTouchPause } from './touch.js';
import { holdQuiet, releaseQuiet } from '../secrets/fx.js';
import { shareScore } from './share.js';
import { drawSlowBadge, slowMark } from './slow-mark.js';
import { hearThisPage, siteSoundOff } from '../site-sound.js';
import { BASKET, COLS, DIRS, isBig, isWall, newRun, ROWS, scared, steer, target, update, where, WIN_MAZE } from './moonlit-larder-rules.js';
import { COATS, drawBasket, drawBerry, drawCat, drawCheese, drawMouse, drawNumber } from './moonlit-larder-art.js';

/*
	Midnight Crumbs: a mouse in a pantry, four cats, and a wheel of cheese that turns the tables.
	Drawn at 12 px per cell on a 228x252 canvas, scaled up with chunky pixels.

	- The rules, the mazes and the levels are in moonlit-larder-rules.js (no page in there, so a
	  bot can play it: scripts/crumbs-test.mjs), the pictures in moonlit-larder-art.js.
	- Fixed 60 Hz simulation.
	- It has no side of the die: it stands in the arcade (sticky-carpet-tokens).
*/

const SLUG = 'moonlit-larder-scamper';
const SCORE_KEY = `${SLUG}.scores`;
const SCORES_KEPT = 10; // per level
const SCORES_SHOWN = 5;
const STEP = 1 / 60;
const CELL = 12;
const [W, H] = [COLS * CELL, ROWS * CELL];

// The level of this run (between runs: the one picked). On impossible, no help works.
let level = 'medium';
const help = helpFor(() => level, SLUG);
const { deusActive, invulnerable, bulletTimeActive, goldenPaddle, lifeLost, takeExtraLife, soda } = help;

const $ = (id) => document.getElementById(`mlc-${id}`);
const game = $('game');
const canvas = /** @type {HTMLCanvasElement} */ ($('canvas'));
const ctx = canvas.getContext('2d');
const pad = $('pad');
const overlays = { start: $('start'), paused: $('paused'), over: $('over') };
const startButton = $('start-button');
const resumeButton = $('resume-button');
const againButton = $('again-button');
const shareButton = $('share-button');
const soundButton = $('sound');
const motionIsOff = () => document.documentElement.classList.contains('motion-off');

// ---------- sound (synthesized) ----------

let audio = null;
let soundOn = !siteSoundOff();
function ensureAudio() {
	if (!soundOn) return;
	try {
		audio ??= new (window.AudioContext || /** @type {any} */ (window).webkitAudioContext)();
		audio.resume?.();
	} catch {}
}
function tone(freq, dur, { type = /** @type {OscillatorType} */ ('square'), vol = 0.08, to = 0, at = 0 } = {}) {
	if (!soundOn || !audio) return;
	const t0 = audio.currentTime + at;
	const osc = audio.createOscillator();
	const gain = audio.createGain();
	osc.type = type;
	osc.frequency.setValueAtTime(freq, t0);
	if (to) osc.frequency.exponentialRampToValueAtTime(to, t0 + dur);
	gain.gain.setValueAtTime(vol, t0);
	gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
	osc.connect(gain).connect(audio.destination);
	osc.start(t0);
	osc.stop(t0 + dur + 0.02);
}
let nibble = 0;
const sfx = {
	crumb: () => tone(nibble++ % 2 ? 340 : 410, 0.045, { type: 'triangle', vol: 0.11 }),
	cheese: () => [330, 415, 494, 659].forEach((f, i) => tone(f, 0.12, { at: i * 0.07 })),
	bonk: () => tone(900, 0.28, { to: 260, type: 'triangle', vol: 0.16 }),
	snack: () => [784, 988, 1319].forEach((f, i) => tone(f, 0.08, { at: i * 0.06 })),
	life: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.1, { at: i * 0.08, vol: 0.1 })),
	awake: () => tone(210, 0.3, { to: 420, type: 'sawtooth', vol: 0.06 }),
	caught: () => {
		tone(620, 0.5, { to: 90, type: 'sawtooth', vol: 0.12 });
		tone(240, 0.3, { to: 120, at: 0.45, vol: 0.08 });
	},
	cleared: () => [392, 494, 587, 784, 988].forEach((f, i) => tone(f, 0.11, { at: i * 0.08, vol: 0.1 })),
};
const showSound = () => {
	soundButton.setAttribute('aria-pressed', String(soundOn));
	soundButton.textContent = soundOn ? 'Sound: on' : 'Sound: off';
};
showSound();
soundButton.addEventListener('click', () => {
	soundOn = !soundOn;
	showSound();
	if (!soundOn) return;
	hearThisPage();
	ensureAudio();
});

// ---------- what helps ----------

const helps = {
	deus: deusActive,
	safe: invulnerable,
	slow: () => (bulletTimeActive() ? 0.45 : 1) * soda.world(),
	speed: () => soda.speed(),
	points: () => soda.score(),
	is: (buff) => soda.is(buff),
	once: (buff, text) => soda.once(buff, text),
	spareLife: () => {
		if (!takeExtraLife()) return false;
		announce('Your spare life saves you.');
		return true;
	},
};

/** What just happened in the game. */
function tell(what, x) {
	sfx[what]?.();
	if (what === 'bonk') {
		pops.push({ ...where(x.cat), n: x.n, left: 0.9 });
		announce(`${x.cat.name} runs home. ${x.n} points.`);
	} else if (what === 'snack') pops.push({ ...BASKET, n: x, left: 0.9 });
	else if (what === 'cleared') announce(`Maze ${s.n}. ${score()} points so far.`);
	else if (what === 'life') announce('An extra life!');
	else if (what === 'swat') announce(`The Golden Paddle swats ${x.name} away. Once per maze.`);
	else if (what === 'caught') announce(`${x.name} got you. ${s.lives > 0 ? `Lives left: ${s.lives}.` : ''}`);
	else if (what === 'over') over();
	if (what !== 'crumb') updateText();
}

// ---------- states ----------

let state = 'idle';
let s = newRun(level); // behind the Start button
let pops = [];
let goatTimer = 0;
let raf = 0;
let last = 0;
let acc = 0;
let blink = 0;
const score = () => Math.round(s.score);
const clock = playClock();

function busy(on) {
	clock.run(on);
	soda.run(on);
	if (on) holdQuiet(SLUG);
	else releaseQuiet(SLUG);
}
const show = (name) => Object.entries(overlays).forEach(([k, el]) => (el.hidden = k !== name));

function start() {
	clearTimeout(goatTimer);
	ensureAudio();
	hidePrize();
	level = picker.level;
	clock.reset();
	soda.newRun();
	pops = [];
	s = newRun(level, { help: helps, tell, lives: lifeLost() ? -1 : 0, paddle: goldenPaddle() });
	s.deus = s.slowed = false;
	state = 'running';
	busy(true);
	show('');
	bringIntoView(game, pad);
	// A maze needs all of itself on screen, also on a computer.
	const box = game.getBoundingClientRect();
	if (box.top < 0 || (!isTouch() && box.bottom > innerHeight)) game.scrollIntoView({ block: 'center' });
	game.focus({ preventScroll: true });
	announce(`Go! Maze 1. Steer with the arrow keys, W A S D, swipes, or the arrow buttons.${s.paddle ? ' The Golden Paddle swats away one cat per maze.' : ''}`);
	updateText();
	loop();
}

function pause() {
	state = 'paused';
	busy(false);
	cancelAnimationFrame(raf);
	show('paused');
	resumeButton.focus({ preventScroll: true });
	announce('Paused.');
}
function resume() {
	if (state !== 'paused') return;
	state = 'running';
	busy(true);
	show('');
	game.focus({ preventScroll: true });
	loop();
}
/** Drop this run and start a new one, on the level picked. What was reached so far still counts. */
function restart() {
	if (s.score > 0) recordScore();
	runDropped(level, clock.ms());
	start();
}

function over() {
	state = 'over';
	busy(false);
	cancelAnimationFrame(raf);
	const before = bestOn(loadScores(), level)?.score ?? 0;
	recordScore();
	runEnded(level, clock.ms(), s.won || clock.ms() >= 60000);
	const points = `${score().toLocaleString('en-US')} points`;
	const best = score() > before ? 'New best!' : `Best: ${before.toLocaleString('en-US')}`;
	$('over-title').textContent = s.won ? 'The pantry is yours!' : 'Cat got you';
	$('result').textContent = `${points}, maze ${s.n}. ${best}`;
	announce(`${s.won ? 'You win!' : 'Game over.'} ${points} in maze ${s.n}. ${best}`);
	show('over');
	againButton.focus({ preventScroll: true });
	updateText();
	render();
	if (!goatComes(level, s.won)) return;
	goatTimer = window.setTimeout(() => state === 'over' && summonGoat({ from: SLUG, caption: 'Four cats, one mouse, no crumbs left. The Goat takes his hat off.', onClose: () => againButton.focus({ preventScroll: true }) }), 2200);
}

function loop() {
	last = performance.now();
	acc = 0;
	cancelAnimationFrame(raf);
	raf = requestAnimationFrame(frame);
}
function frame(now) {
	if (state !== 'running') return;
	const dt = Math.min(0.1, (now - last) / 1000);
	acc += dt;
	last = now;
	blink += dt;
	for (const p of pops) p.left -= dt;
	pops = pops.filter((p) => p.left > 0);
	if (deusActive() || invulnerable()) s.deus = true;
	if (bulletTimeActive()) s.slowed = true;
	while (acc >= STEP && state === 'running') {
		update(s, STEP);
		acc -= STEP;
	}
	if (state !== 'running') return;
	updateText();
	render();
	raf = requestAnimationFrame(frame);
}

// ---------- input ----------

const KEYS = { arrowup: 'up', arrowdown: 'down', arrowleft: 'left', arrowright: 'right', w: 'up', s: 'down', a: 'left', d: 'right' };
document.addEventListener('keydown', (e) => {
	if (e.ctrlKey || e.altKey || e.metaKey) return;
	const at = document.activeElement;
	const key = e.key.toLowerCase();
	if (state === 'running') {
		if (KEYS[key] && (game.contains(at) || pad.contains(at) || at === document.body)) {
			e.preventDefault();
			steer(s, KEYS[key]);
		} else if (key === 'escape' || key === 'p') {
			e.preventDefault();
			pause();
		}
	} else if (e.target === game && key === 'enter') {
		e.preventDefault();
		if (state === 'paused') resume();
		else start();
	}
});

// Swipes, also several without lifting the finger.
let swipe = null;
game.addEventListener('pointerdown', (e) => {
	if (state !== 'running' || /** @type {Element} */ (e.target).closest('button')) return;
	swipe = { x: e.clientX, y: e.clientY, id: e.pointerId };
	game.focus({ preventScroll: true });
});
game.addEventListener('pointermove', (e) => {
	if (!swipe || e.pointerId !== swipe.id || state !== 'running') return;
	const dx = e.clientX - swipe.x;
	const dy = e.clientY - swipe.y;
	if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
	steer(s, Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up');
	swipe = { x: e.clientX, y: e.clientY, id: e.pointerId };
});
for (const type of ['pointerup', 'pointercancel']) game.addEventListener(type, () => (swipe = null));

for (const button of /** @type {NodeListOf<HTMLElement>} */ (pad.querySelectorAll('button[data-dir]'))) {
	const go = () => state === 'running' && steer(s, button.dataset.dir);
	button.addEventListener('pointerdown', (e) => {
		e.preventDefault(); // the focus stays where it is
		go();
	});
	button.addEventListener('click', (e) => e.detail === 0 && go()); // by keyboard
}

startButton.addEventListener('click', start);
againButton.addEventListener('click', start);
resumeButton.addEventListener('click', resume);
$('restart-button').addEventListener('click', restart);
wireTouchPause($('pause'), () => state === 'running', pause);
shareButton.addEventListener('click', () => shareScore(shareButton, `I raided the pantry for ${score().toLocaleString('en-US')} points in Midnight Crumbs 🐭🧀 (maze ${s.n}). The cats are furious. Can you beat it?`));
document.addEventListener('visibilitychange', () => document.hidden && state === 'running' && pause());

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
function pantry() {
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

function render() {
	const still = motionIsOff();
	ctx.imageSmoothingEnabled = false;
	ctx.drawImage(pantry(), 0, 0);
	drawBasket(ctx, BASKET.x * CELL + 6, BASKET.y * CELL + 6);
	for (const [at, what] of s.crumbs) {
		const x = (at % COLS) * CELL + 6;
		const y = Math.floor(at / COLS) * CELL + 6;
		if (what === 'cheese') drawCheese(ctx, x, y + (!still && Math.floor(blink * 2) % 2 ? 1 : 0));
		else {
			ctx.fillStyle = what === 'lucky' ? '#ffd84a' : '#d9b98a';
			const n = what === 'lucky' ? 4 : 2;
			ctx.fillRect(x - n / 2, y - n / 2, n, n);
		}
	}
	if (s.snack) drawBerry(ctx, BASKET.x * CELL + 6, BASKET.y * CELL + 4);

	if (state === 'running' && soda.is('Sharp Eyes'))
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
		if (!(s.safe > 0 && !still && Math.floor(s.safe * 5) % 2)) drawMouse(ctx, m.x, m.y, facing, !still && Math.floor(blink * 6) % 2 ? 1 : 0, { size: big ? 1.75 : 1, gold: big });
	}
	for (const c of s.cats) {
		const p = mid(c);
		if (c.state === 'basket') {
			// Only the head shows. The next one to get up is awake.
			drawCat(ctx, c.id, p.x + (CATS_AT[c.id] ?? 0), p.y - 3, { mood: 'kitten' });
			continue;
		}
		const afraid = scared(s, c);
		const ending = afraid && !deusActive() && s.big < 1.6 && !still && Math.floor(s.big * 5) % 2;
		const mood = c.state === 'kitten' ? 'kitten' : afraid ? (ending ? 'blink' : 'scared') : c.nap > 0 ? 'nap' : c.angry ? 'angry' : '';
		drawCat(ctx, c.id, p.x + (afraid && !still ? Math.floor(blink * 9) % 2 : 0), p.y, { look: c.last ?? undefined, mood });
	}
	for (const p of pops) drawNumber(ctx, p.n, p.x * CELL + 6, Math.round(p.y * CELL - (still ? 0 : (0.9 - p.left) * 10)), '#ffffff');
	if (s.paddle && !s.swatted) drawPaddle(ctx, 3, 2);
	if (bulletTimeActive()) drawSlowBadge(ctx, 14, 3);
	if (state === 'running' && s.ready > 0) {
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

// ---------- text, scores ----------

const text = {};
function updateText() {
	for (const [id, value] of [['score', score().toLocaleString('en-US')], ['lives', invulnerable() ? '∞' : String(s.lives)], ['maze', level === 'hard' ? `${s.n} of ${WIN_MAZE}` : String(s.n)]]) {
		if (text[id] !== value) $(id).textContent = text[id] = value;
	}
}
function announce(msg) {
	const live = $('live');
	live.textContent = '';
	setTimeout(() => (live.textContent = msg), 50);
}

function loadScores() {
	try {
		const list = JSON.parse(vault.getItem(SCORE_KEY) || '[]');
		if (!Array.isArray(list)) return [];
		return keepPerLevel(
			list.filter((e) => e && typeof e.score === 'number' && typeof e.at === 'number' && e.at <= Date.now() + 60000).sort((a, b) => b.score - a.score),
			SCORES_KEPT,
		);
	} catch {
		return [];
	}
}
function recordScore() {
	const mine = { score: score(), at: Date.now(), level, ...(s.deus && { deus: true }), ...(s.slowed && { slow: true }), ...(s.paddle && { gold: true }), ...soda.mark() };
	const list = keepPerLevel([...loadScores(), mine].sort((a, b) => b.score - a.score), SCORES_KEPT);
	try {
		vault.setItem(SCORE_KEY, JSON.stringify(list));
	} catch {}
	renderScores(list);
}
const days = (at) => {
	const n = Math.floor((Date.now() - at) / 864e5);
	return n <= 0 ? 'today' : n === 1 ? 'yesterday' : `${n} days ago`;
};
function deusMark() {
	const span = document.createElement('span');
	span.title = 'Scored in Deus Mode';
	span.innerHTML = '<span aria-hidden="true"> ⚡</span><span class="roll-sr-only"> (Deus Mode)</span>';
	return span;
}
function renderScores(list = loadScores()) {
	$('score-empty').hidden = list.length > 0;
	$('score-list').replaceChildren(
		...toShow(list, SCORES_SHOWN).map((e) => {
			const li = document.createElement('li');
			li.append(`${e.score.toLocaleString('en-US')} points, ${days(e.at)}`, levelMark(e), ...[e.deus && deusMark(), e.slow && slowMark(), e.gold && paddleMark(), e.can && canMark()].filter(Boolean));
			return li;
		}),
	);
}

const picker = levelPicker(
	SLUG,
	(l) => {
		level = l;
		s = newRun(level);
		state = 'idle';
		show('start');
		updateText();
		render();
	},
	{
		playing: () => state === 'running' || state === 'paused',
		pause: () => state === 'running' && pause(),
		restart,
		resumeButton,
		// Lucky crumbs, also in the maze that is being played.
		drank: (buff) => buff === 'Luck' && s.crumbs.forEach((what, at) => what === 'crumb' && Math.random() < 0.2 && s.crumbs.set(at, 'lucky')),
	},
);
level = picker.level;
s = newRun(level);
updateText();
renderScores();
render();

if (import.meta.env.DEV && new URLSearchParams(location.search).has('debug')) {
	/** @type {any} */ (window).mlcDebug = {
		get run() {
			return s;
		},
		/** Plays on without drawing. */
		skip: (sec) => {
			for (let i = 0; i < sec * 60 && state === 'running'; i++) update(s, STEP);
			render();
		},
		/** Leaves one crumb next to the mouse. */
		almost: () => [...s.crumbs.keys()].slice(1).forEach((k) => s.crumbs.delete(k)),
	};
}
