import { summonGoat } from './goat.js';
import { playClock } from './goat-time.js';
import { bringIntoView, wireTouchPause } from './touch.js';
import { holdQuiet, releaseQuiet } from '../secrets/fx.js';
import { shareScore } from './share.js';
import { deusActive, onDeusChange } from '../../lib/deus.js';
import { invulnerable } from '../../lib/shield.js';
import { lifeLost, takeExtraLife } from '../../lib/lives.js';
import { toast } from '../secrets/fx.js';
import { bulletTimeActive, bulletTimePaused, onBulletTimeChange } from '../../lib/bullet-time.js';
import { drawSlowBadge, slowBadgeWidth, slowMark } from './slow-mark.js';
import { noteGamePlayed } from '../../lib/achievements.js';

/*
	Paddle Fury: a neon paddle duel on a 320x180 canvas that CSS scales up with
	chunky pixels. You are the left paddle, the computer is the right one. First to
	21 wins, and every point YOU score makes the computer nastier (the computer
	scoring only nudges things a little).

	- Fixed 240 Hz simulation step, so speed doesn't depend on the monitor and the
	  fast ball can't tunnel through a paddle.
	- All difficulty lives in levelFor(p, c), p = your points, c = computer points.
	- Best scores (points you scored, 21 = a win) live in localStorage (the site forgets everything 30 days after the last visit, see src/components/Keep.astro).
*/

const W = 320;
const H = 180;
const STEP = 1 / 240;
const WIN_AT = 21;

const BALL = 4;
const PAD_W = 4;
const PLAYER_X = 10;
const AI_X = W - 10 - PAD_W;
const MAX_ANGLE = (62 * Math.PI) / 180; // edge hits leave this steeply
const PLAYER_MAX_SPEED = 430; // px/s, mouse/touch follow speed cap
const KEY_SPEED = 300; // px/s with W/S or the arrows
const SERVE_PAUSE = 0.9;
// Deus Mode: your paddle is taller and twice as thick, and your misses don't count.
const DEUS_PAD_H = 64;
const DEUS_PAD_W = 8;

const SCORE_KEY = 'paddle-fury-twentyone.scores';
const SCORES_KEPT = 10;
const SCORES_SHOWN = 5;

const C = {
	screen: '#05050C',
	white: '#FEFEFE',
	gray: '#ACACAC',
	cyan: '#00FFFF',
	pink: '#FF3CF0',
	yellow: '#FFF700',
	green: '#39FF14',
	orange: '#FF9500',
	periwinkle: '#7A8CFF',
	indigo: '#652EC7',
	purple: '#33135C',
	red: '#FF3B3B',
};

/*
	The difficulty curve. p = your points (0-20), c = computer points (0-20).
	Your points do most of the work; the computer's points add a pinch.
*/
function defaultLevel(p, c) {
	return {
		ballBase: 150 + 8 * p + 1.5 * c, // serve-ish speed, px/s
		hitGain: 1.045 + 0.002 * p, // every paddle hit speeds the ball up...
		speedCap: 1.7, // ...up to this multiple of ballBase
		aiSpeed: 105 + 11 * p + 2 * c, // computer paddle top speed, px/s
		reactX: W * Math.max(0.3, 0.64 - 0.016 * p - 0.002 * c), // computer starts reading the ball here
		reactDelay: Math.max(0.03, 0.2 - 0.009 * p), // seconds before it moves after reading
		err: Math.max(5, 17 - 0.7 * p - 0.1 * c), // how far off its read can be, px
		aim: Math.min(1, p / 14), // 0 = returns to the middle, 1 = aims away from you
		readsCurve: p >= 15, // later on it even accounts for curveballs
		playerH: Math.max(19, 36 - 0.85 * p), // your paddle shrinks
		aiH: 30 + 0.4 * p, // its paddle grows
		curve: p >= 8 ? (p - 7) * 26 : 0, // its returns curve (px/s²) from your 8th point on
	};
}

let levelFor = defaultLevel; // the ?debug tuning hook can swap this

// ---------- DOM ----------

const game = document.getElementById('pf-game');
const canvas = document.getElementById('pf-canvas');
const ctx = canvas.getContext('2d');
const startOverlay = document.getElementById('pf-start');
const pausedOverlay = document.getElementById('pf-paused');
const overOverlay = document.getElementById('pf-over');
const overTitle = document.getElementById('pf-over-title');
const startButton = document.getElementById('pf-start-button');
const resumeButton = document.getElementById('pf-resume-button');
const againButton = document.getElementById('pf-again-button');
const shareButton = document.getElementById('pf-share-button');
const soundButton = document.getElementById('pf-sound');
const resultEl = document.getElementById('pf-result');
const youEl = document.getElementById('pf-you');
const cpuEl = document.getElementById('pf-cpu');
const moodEl = document.getElementById('pf-mood');
const liveEl = document.getElementById('pf-live');
const scoreList = document.getElementById('pf-score-list');
const scoreEmpty = document.getElementById('pf-score-empty');

const root = document.documentElement;
const motionIsOff = () => root.classList.contains('motion-off');
const rand = (min, max) => min + Math.random() * (max - min);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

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

const deusOn = () => !sim && deusActive();
const playerW = () => (deusOn() ? DEUS_PAD_W : PAD_W);
const playerTargetH = () => (deusOn() ? DEUS_PAD_H : s.L.playerH);

// ---------- Bullet Time (the bullettime cheat, see src/lib/bullet-time.js) ----------
// The ball and the computer's paddle run at SLOW speed (their own clock, so the
// computer's reaction delay stretches too); your paddle doesn't. You can reach
// almost anything, but a slow ball is slow for both sides: it won't win for you.
// Checked live every step. A match that had it on at any moment is saved with
// slow: true and a ⏱ in "Best scores".
const SLOW = 0.45;
const slowOn = () => !sim && bulletTimeActive();

// ---------- sound (synthesized, no files) ----------

let audio = null;
let soundOn = true;

function ensureAudio() {
	if (audio || !soundOn) return;
	try {
		audio = new (window.AudioContext || window.webkitAudioContext)();
	} catch (e) {
		audio = null;
	}
}

function tone(freq, dur, { type = 'square', vol = 0.12, slide = 0, delay = 0 } = {}) {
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
	paddle: () => tone(660, 0.06),
	cpuPaddle: () => tone(520, 0.06),
	wall: () => tone(330, 0.04, { vol: 0.08 }),
	youScore: () => [523, 659, 784].forEach((f, i) => tone(f, 0.1, { delay: i * 0.08 })),
	cpuScore: () => tone(300, 0.35, { type: 'sawtooth', slide: -220, vol: 0.1 }),
	win: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, 0.16, { delay: i * 0.13, vol: 0.14 })),
	lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.22, { type: 'triangle', delay: i * 0.18, vol: 0.16 })),
};

soundButton.addEventListener('click', () => {
	soundOn = !soundOn;
	soundButton.setAttribute('aria-pressed', String(soundOn));
	soundButton.textContent = soundOn ? 'Sound: on' : 'Sound: off';
	if (soundOn) ensureAudio();
});

// ---------- state ----------

let state = 'idle'; // idle | running | paused | over
let s = newMatch();
let goatTimer = 0;
let celebrateRaf = 0;
let lastScore = 0;

function newMatch() {
	const m = {
		t: 0,
		p: 0,
		c: 0,
		player: { y: H / 2 - 18, h: 36, v: 0 },
		ai: { y: H / 2 - 15, h: 30, v: 0, target: H / 2, locked: false, wait: 0, lazy: 0 },
		ball: { x: W / 2 - BALL / 2, y: H / 2 - BALL / 2, vx: 0, vy: 0, curve: 0, speed: 0 },
		serveIn: SERVE_PAUSE,
		serveDir: -1,
		hits: 0,
		flash: 0,
		lastPoint: '',
		trail: [],
		confetti: [],
		won: false,
		deus: false, // Deus Mode was on at some point in this match
		slow: false, // Bullet Time was on at some point in this match
	};
	m.L = levelFor(0, 0);
	m.player.h = m.L.playerH;
	m.ai.h = m.L.aiH;
	return m;
}

// Input: where the player wants the paddle centered (pointer), or which way the keys push.
const input = { target: null, up: false, down: false };

// ---------- simulation ----------

function serve() {
	const L = s.L;
	const a = rand(-0.42, 0.42);
	const speed = L.ballBase * 0.85;
	s.ball = { x: W / 2 - BALL / 2, y: rand(H * 0.3, H * 0.7), vx: Math.cos(a) * speed * s.serveDir, vy: Math.sin(a) * speed, curve: 0, speed };
	s.hits = 0;
	s.ai.locked = false;
}

// Where will the ball's top edge be when it reaches x = tx? Walks the path with
// wall bounces (and curve, if asked to).
function predictY(b, tx, withCurve) {
	let { x, y, vx, vy, curve } = b;
	if (!withCurve) curve = 0;
	if (vx === 0) return y;
	const dt = 1 / 240;
	for (let i = 0; i < 2400; i++) {
		if ((vx > 0 && x >= tx) || (vx < 0 && x <= tx)) break;
		vy += curve * dt;
		x += vx * dt;
		y += vy * dt;
		if (y < 0) {
			y = -y;
			vy = -vy;
			curve = -curve;
		} else if (y > H - BALL) {
			y = 2 * (H - BALL) - y;
			vy = -vy;
			curve = -curve;
		}
	}
	return y;
}

function movePlayer(dt) {
	const pl = s.player;
	const before = pl.y;
	if (input.up || input.down) {
		pl.y += (input.down ? KEY_SPEED : 0) * dt - (input.up ? KEY_SPEED : 0) * dt;
	} else if (input.target !== null) {
		const want = input.target - pl.h / 2;
		const max = PLAYER_MAX_SPEED * dt;
		pl.y += clamp(want - pl.y, -max, max);
	}
	pl.y = clamp(pl.y, 0, H - pl.h);
	pl.v = (pl.y - before) / dt;
}

function moveAi(dt, k = 1) {
	const L = s.L;
	const ai = s.ai;
	const b = s.ball;
	const before = ai.y;
	if (b.vx > 0 && s.serveIn <= 0) {
		if (!ai.locked && b.x >= L.reactX) {
			ai.locked = true;
			// Seconds of AI time before it moves, counted down at k below: bullet
			// time stretches it only while it lasts (an expiry mid-wait speeds it up).
			ai.wait = L.reactDelay;
			const hitY = predictY(b, AI_X - BALL, L.readsCurve) + BALL / 2;
			// Aim: hit with the part of the paddle that sends the ball away from you.
			const playerCenter = s.player.y + s.player.h / 2;
			const wantUp = playerCenter > H / 2;
			const aim = L.aim * rand(0.55, 0.95) * (wantUp ? 1 : -1) + rand(-0.15, 0.15) * (1 - L.aim);
			ai.target = hitY + rand(-1, 1) * L.err + aim * (ai.h / 2);
		} else if (!ai.locked) {
			// Before it reads the ball, it drifts lazily after it.
			ai.target = ai.y + ai.h / 2 + (b.y - (ai.y + ai.h / 2)) * 0.5;
		}
	} else {
		ai.locked = false;
		ai.target = H / 2 + (b.y - H / 2) * (1 - L.aim) * 0.5;
	}
	const waiting = ai.locked && ai.wait > 0;
	if (waiting) ai.wait -= dt * k;
	const speed = waiting ? 0 : ai.locked ? L.aiSpeed : L.aiSpeed * 0.45;
	const want = ai.target - ai.h / 2;
	const max = speed * dt * k;
	ai.y = clamp(ai.y + clamp(want - ai.y, -max, max), 0, H - ai.h);
	ai.v = (ai.y - before) / dt;
}

function bounceOff(paddleY, paddleH, dir) {
	const b = s.ball;
	const L = s.L;
	const offset = clamp((b.y + BALL / 2 - (paddleY + paddleH / 2)) / (paddleH / 2 + BALL / 2), -1, 1);
	const angle = offset * MAX_ANGLE;
	s.hits++;
	let speed = Math.min(L.ballBase * L.speedCap, Math.max(b.speed, L.ballBase * 0.85) * L.hitGain);
	if (dir > 0) {
		// Your smash: swinging the paddle fast adds a little extra speed.
		speed *= 1 + Math.min(0.12, Math.abs(s.player.v) / 4000);
		b.curve = 0;
	} else {
		b.curve = L.curve ? L.curve * (Math.random() < 0.5 ? -1 : 1) * rand(0.6, 1) : 0;
	}
	b.speed = speed;
	b.vx = Math.cos(angle) * speed * dir;
	b.vy = Math.sin(angle) * speed;
}

function point(who) {
	const safe = who === 'cpu' && !sim && invulnerable();
	const spared = who === 'cpu' && !sim && !safe && s.c + 1 >= WIN_AT && takeExtraLife();
	if (spared) toast('Extra life! The mushroom saves you.', 2600, '#39ff14');
	if (safe || spared) {
		if (safe) s.deus = true;
		// Deus Mode, the shield or a spare life: your misses don't count. No point for the computer, the ball comes back to you.
		s.lastPoint = '';
		s.serveIn = SERVE_PAUSE;
		s.serveDir = -1;
		s.ai.locked = false;
		s.ball.vx = 0;
		s.ball.vy = 0;
		s.trail = [];
		sfx.wall();
		announce(`Missed, but it does not count. You ${s.p}, computer ${s.c}.`);
		return false;
	}
	if (who === 'you') s.p++;
	else s.c++;
	s.lastPoint = who;
	s.flash = 0.6;
	s.serveIn = SERVE_PAUSE;
	s.serveDir = who === 'you' ? 1 : -1; // the one who conceded receives
	s.L = levelFor(s.p, s.c);
	s.ai.locked = false;
	s.ball.vx = 0;
	s.ball.vy = 0;
	s.trail = [];
	if (!sim) {
		if (who === 'you') sfx.youScore();
		else sfx.cpuScore();
		announce(`${who === 'you' ? 'You score' : 'Computer scores'}. You ${s.p}, computer ${s.c}.${who === 'you' && s.p < WIN_AT ? ' ' + taunt(s.p) : ''}`);
		updateText();
	}
	if (s.p >= WIN_AT || s.c >= WIN_AT) {
		s.won = s.p >= WIN_AT;
		if (!sim) gameOver();
		return true;
	}
	return false;
}

let sim = false; // true while the tuning harness runs matches headless

function update(dt) {
	s.t += dt;
	s.flash = Math.max(0, s.flash - dt);
	// Paddle sizes ease toward their level size so a shrink isn't a jump.
	if (deusOn()) s.deus = true;
	const k = slowOn() ? SLOW : 1;
	if (k !== 1) s.slow = true;
	s.player.h += (playerTargetH() - s.player.h) * Math.min(1, dt * 3);
	s.ai.h += (s.L.aiH - s.ai.h) * Math.min(1, dt * 3);
	movePlayer(dt);
	moveAi(dt, k);

	if (s.serveIn > 0) {
		s.serveIn -= dt;
		if (s.serveIn <= 0) serve();
		return;
	}

	const b = s.ball;
	const bdt = dt * k; // the ball's own (slow-motion) clock
	b.vy += b.curve * bdt;
	b.x += b.vx * bdt;
	b.y += b.vy * bdt;
	if (b.y < 0) {
		b.y = -b.y;
		b.vy = Math.abs(b.vy);
		b.curve = -b.curve;
		if (!sim) sfx.wall();
	} else if (b.y > H - BALL) {
		b.y = 2 * (H - BALL) - b.y;
		b.vy = -Math.abs(b.vy);
		b.curve = -b.curve;
		if (!sim) sfx.wall();
	}

	const pl = s.player;
	const pw = playerW();
	if (b.vx < 0 && b.x <= PLAYER_X + pw && b.x + BALL >= PLAYER_X && b.y + BALL >= pl.y && b.y <= pl.y + pl.h) {
		b.x = PLAYER_X + pw;
		bounceOff(pl.y, pl.h, 1);
		if (!sim) sfx.paddle();
	}
	const ai = s.ai;
	if (b.vx > 0 && b.x + BALL >= AI_X && b.x <= AI_X + PAD_W && b.y + BALL >= ai.y && b.y <= ai.y + ai.h) {
		b.x = AI_X - BALL;
		bounceOff(ai.y, ai.h, -1);
		ai.locked = false;
		if (!sim) sfx.cpuPaddle();
	}

	if (!sim) {
		s.trail.push({ x: b.x, y: b.y });
		if (s.trail.length > 10) s.trail.shift();
	}

	if (b.x < -BALL * 2) point('cpu');
	else if (b.x > W + BALL) point('you');
}

const TAUNTS = [
	'The computer did not like that.',
	'The computer is paying attention now.',
	'The ball got faster. So did the computer.',
	'Your paddle feels a little smaller.',
	'The computer is starting to aim.',
	'Careful: it curves now.',
	'The computer has stopped blinking.',
	'It reads curveballs now, too.',
	'Nobody gets this far. Nobody.',
];
function taunt(p) {
	if (p === 8) return TAUNTS[5];
	if (p === 15) return TAUNTS[7];
	if (p >= 18) return TAUNTS[8];
	return TAUNTS[Math.min(TAUNTS.length - 1, Math.floor(p / 3))];
}

// ---------- input ----------

function pointerY(e) {
	const r = canvas.getBoundingClientRect();
	return ((e.clientY - r.top) / r.height) * H;
}

game.addEventListener('pointermove', (e) => {
	if (state !== 'running') return;
	input.target = pointerY(e);
});
game.addEventListener('pointerdown', (e) => {
	if (state !== 'running') return;
	if (e.button !== undefined && e.button !== 0) return;
	if (e.target.closest('button')) return;
	e.preventDefault();
	game.focus({ preventScroll: true });
	input.target = pointerY(e);
});

const UP = new Set(['ArrowUp', 'w', 'W']);
const DOWN = new Set(['ArrowDown', 's', 'S']);

function onKey(e, down) {
	if (UP.has(e.key)) {
		if (state === 'running') e.preventDefault();
		input.up = down;
		if (down) input.target = null;
		return true;
	}
	if (DOWN.has(e.key)) {
		if (state === 'running') e.preventDefault();
		input.down = down;
		if (down) input.target = null;
		return true;
	}
	return false;
}

document.addEventListener('keydown', (e) => {
	const inGame = game.contains(document.activeElement) || document.activeElement === document.body;
	if (state === 'running' && inGame && onKey(e, true)) return;
	if (state === 'running' && (e.key === 'Escape' || e.key === 'p' || e.key === 'P')) {
		e.preventDefault();
		pause();
		return;
	}
	if (e.target !== game) return; // let buttons handle their own Enter
	if (e.key === 'Enter' && (state === 'idle' || state === 'over')) {
		e.preventDefault();
		start();
	} else if (e.key === 'Enter' && state === 'paused') {
		e.preventDefault();
		resume();
	}
});
document.addEventListener('keyup', (e) => onKey(e, false));
// Switching windows swallows the keyup: let go of the keys.
window.addEventListener('blur', () => {
	input.up = input.down = false;
});

startButton.addEventListener('click', start);
againButton.addEventListener('click', start);
resumeButton.addEventListener('click', resume);
wireTouchPause(document.getElementById('pf-pause'), () => state === 'running', pause);
shareButton.addEventListener('click', () => {
	const text = s.won
		? `I beat the computer 21–${s.c} at Paddle Fury 🏓🔥 (they said it was impossible)`
		: `I scored ${lastScore} of 21 against the computer in Paddle Fury 🏓 Can you do better?`;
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
	if (on) holdQuiet('paddle-fury-twentyone');
	else releaseQuiet('paddle-fury-twentyone');
}

function start() {
	clearTimeout(goatTimer);
	noteGamePlayed('paddle-fury-twentyone');
	cancelAnimationFrame(celebrateRaf);
	ensureAudio();
	audio?.resume?.();
	s = newMatch();
	clock.reset();
	input.target = null;
	input.up = input.down = false;
	state = 'running';
	busy(true);
	show(null);
	bringIntoView(game);
	game.focus({ preventScroll: true });
	s.deus = deusActive();
	s.slow = bulletTimeActive();
	if (lifeLost()) {
		// One point and it's over.
		s.c = WIN_AT - 1;
		s.L = levelFor(s.p, s.c);
		toast('You start one life down.', 2600, '#ff8a8a');
	}
	s.player.h = playerTargetH();
	announce(
		'Go! First to 21. Move with the mouse, a finger, W and S, or the arrow keys.' +
			(s.deus ? ' Deus Mode active: a giant paddle, and your misses do not count.' : '') +
			(s.slow ? ' Bullet time: the ball and the computer move in slow motion.' : ''),
	);
	updateText();
	loop();
}

function pause() {
	state = 'paused';
	busy(false);
	cancelAnimationFrame(raf);
	input.up = input.down = false;
	show(pausedOverlay);
	if (game.contains(document.activeElement) || document.activeElement === document.body) {
		resumeButton.focus({ preventScroll: true });
	}
	announce('Paused.');
	render();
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
	busy(false);
	cancelAnimationFrame(raf);
	lastScore = s.p;
	scores = loadScores();
	const prevBest = scores.length ? scores[0].score : 0;
	recordScore(s.p, s.deus, s.slow);
	const best = scores[0].score;
	const isBest = s.p >= best && s.p > prevBest;
	if (s.won) {
		overTitle.textContent = 'YOU WIN!';
		resultEl.textContent = `21–${s.c}. The computer is speechless.`;
		sfx.win();
		announce(`You win, 21 to ${s.c}! Almost nobody does that.`);
	} else {
		overTitle.textContent = 'Game over';
		resultEl.textContent = `You ${s.p}, computer 21.` + (isBest ? ' New best!' : ` Best: ${best}`);
		sfx.lose();
		announce(
			`Game over. You scored ${s.p}, the computer reached 21.` +
				(isBest ? ' That is your best yet!' : ` Your best: ${best}.`),
		);
	}
	show(overOverlay);
	againButton.focus({ preventScroll: true });
	updateText();
	render();
	if (s.won) celebrate();
	if (!clock.long()) return;
	// The Goat comes for everyone who plays for more than 5 minutes. A winner gets a longer party first.
	goatTimer = setTimeout(
		() => {
			if (state !== 'over') return;
			summonGoat({
				from: 'paddle-fury-twentyone',
				caption: s.won ? 'Even the Goat is impressed. Roll the die.' : undefined,
				onClose: () => againButton.focus({ preventScroll: true }),
			});
		},
		s.won ? 4500 : 2200,
	);
}

function celebrate() {
	const colors = [C.cyan, C.pink, C.yellow, C.green, C.orange, C.periwinkle];
	s.confetti = Array.from({ length: 160 }, () => ({
		x: rand(0, W),
		y: motionIsOff() ? rand(0, H) : rand(-H, -4),
		vy: rand(30, 90),
		vx: rand(-20, 20),
		w: Math.random() < 0.5 ? 2 : 3,
		c: colors[Math.floor(Math.random() * colors.length)],
	}));
	render();
	if (motionIsOff()) return;
	let prev = performance.now();
	const until = prev + 6000;
	const tick = (now) => {
		if (state !== 'over') return;
		const dt = Math.min(0.05, (now - prev) / 1000);
		prev = now;
		for (const c of s.confetti) {
			c.y += c.vy * dt;
			c.x += c.vx * dt;
			if (c.y > H) c.y -= H + 10;
		}
		render();
		if (now < until) celebrateRaf = requestAnimationFrame(tick);
	};
	celebrateRaf = requestAnimationFrame(tick);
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

// 3x5 digits, drawn big for the score.
const DIGITS = {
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

function digits(str, x, y, scale, color) {
	ctx.fillStyle = color;
	let cx = x;
	for (const ch of str) {
		const g = DIGITS[ch];
		for (let gy = 0; gy < 5; gy++) for (let gx = 0; gx < 3; gx++) if (g[gy][gx] === '1') ctx.fillRect(cx + gx * scale, y + gy * scale, scale, scale);
		cx += 4 * scale;
	}
}

function digitsWidth(str, scale) {
	return str.length * 4 * scale - scale;
}

function render() {
	ctx.fillStyle = C.screen;
	ctx.fillRect(0, 0, W, H);

	// faint grid, for that arcade-monitor feeling
	ctx.fillStyle = '#0D0B22';
	for (let x = 0; x < W; x += 16) ctx.fillRect(x, 0, 1, H);
	for (let y = 0; y < H; y += 16) ctx.fillRect(0, y, W, 1);

	// net
	ctx.fillStyle = C.indigo;
	for (let y = 2; y < H; y += 10) ctx.fillRect(W / 2 - 1, y, 2, 6);

	// score; the side that just scored flashes (slowly, about twice a second)
	const flashOn = s.flash > 0 && Math.floor(s.flash * 4) % 2 === 0;
	const ps = String(s.p);
	const cs = String(s.c);
	digits(ps, W / 2 - 14 - digitsWidth(ps, 5), 10, 5, flashOn && s.lastPoint === 'you' ? C.white : C.cyan);
	digits(cs, W / 2 + 14, 10, 5, flashOn && s.lastPoint === 'cpu' ? C.white : C.pink);

	// paddles with a pixel glow
	const pl = s.player;
	const ai = s.ai;
	const deusNow = deusOn();
	const pw = deusNow ? DEUS_PAD_W : PAD_W;
	ctx.fillStyle = deusNow ? 'rgba(255, 215, 0, 0.3)' : 'rgba(0, 255, 255, 0.25)';
	ctx.fillRect(PLAYER_X - 2, Math.round(pl.y) - 2, pw + 4, Math.round(pl.h) + 4);
	ctx.fillStyle = deusNow ? DEUS_GOLD : C.cyan;
	ctx.fillRect(PLAYER_X, Math.round(pl.y), pw, Math.round(pl.h));
	ctx.fillStyle = 'rgba(255, 60, 240, 0.25)';
	ctx.fillRect(AI_X - 2, Math.round(ai.y) - 2, PAD_W + 4, Math.round(ai.h) + 4);
	ctx.fillStyle = C.pink;
	ctx.fillRect(AI_X, Math.round(ai.y), PAD_W, Math.round(ai.h));
	// the computer's angry little eyes
	ctx.fillStyle = C.screen;
	const ey = Math.round(ai.y + ai.h / 2);
	ctx.fillRect(AI_X + 1, ey - 4, 2, 2);
	ctx.fillRect(AI_X + 1, ey + 2, 2, 2);

	// ball (+ trail, unless animations are paused)
	const b = s.ball;
	if (s.serveIn <= 0 || state !== 'running') {
		if (!motionIsOff()) {
			s.trail.forEach((t, i) => {
				ctx.fillStyle = `rgba(255, 247, 0, ${(i + 1) / 40})`;
				ctx.fillRect(Math.round(t.x), Math.round(t.y), BALL, BALL);
			});
		}
		ctx.fillStyle = b.curve ? C.orange : C.yellow;
		ctx.fillRect(Math.round(b.x), Math.round(b.y), BALL, BALL);
	}

	for (const c of s.confetti) {
		ctx.fillStyle = c.c;
		ctx.fillRect(Math.round(c.x), Math.round(c.y), c.w, c.w);
	}

	if (deusOn()) drawDeusBadge(24, H - 9);
	if (slowOn()) drawSlowBadge(ctx, W - 24 - slowBadgeWidth() + 1, H - 9);
}

// ---------- text mirror, scores ----------

function mood(p) {
	if (p >= 18) return 'Computer: furious';
	if (p >= 15) return 'Computer: livid';
	if (p >= 11) return 'Computer: angry';
	if (p >= 7) return 'Computer: annoyed';
	if (p >= 3) return 'Computer: awake';
	return 'Computer: napping';
}

function updateText() {
	youEl.textContent = String(s.p);
	cpuEl.textContent = String(s.c);
	moodEl.textContent = mood(s.p);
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
		raw = localStorage.getItem(SCORE_KEY);
		const parsed = raw ? JSON.parse(raw) : [];
		if (Array.isArray(parsed)) list = parsed;
	} catch (e) {
		list = [];
	}
	const now = Date.now();
	const fresh = list
		.filter((e) => e && typeof e.score === 'number' && typeof e.at === 'number' && e.at <= now + 60000)
		.sort((a, b) => b.score - a.score)
		.slice(0, SCORES_KEPT);
	if (raw !== null && JSON.stringify(fresh) !== raw) save(fresh);
	return fresh;
}

function save(list) {
	try {
		if (list.length) localStorage.setItem(SCORE_KEY, JSON.stringify(list));
		else localStorage.removeItem(SCORE_KEY);
	} catch (e) {
		// storage blocked: scores just won't stick around
	}
}

function recordScore(score, deus = false, slow = false) {
	scores = loadScores();
	scores.push({ score, at: Date.now(), ...(deus && { deus: true }), ...(slow && { slow: true }) });
	scores.sort((a, b) => b.score - a.score);
	scores = scores.slice(0, SCORES_KEPT);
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
		...scores.slice(0, SCORES_SHOWN).map((e) => {
			const li = document.createElement('li');
			li.textContent = `${e.score === WIN_AT ? '21 (a WIN!)' : `${e.score} point${e.score === 1 ? '' : 's'}`}, ${when(e.at)}`;
			if (e.deus) li.append(deusMark());
			if (e.slow) li.append(slowMark());
			return li;
		}),
	);
	scoreEmpty.hidden = scores.length > 0;
}

// Deus Mode switched on or off (here, by its timer, or in another tab).
onDeusChange((on) => {
	s.player.h = playerTargetH();
	s.player.y = clamp(s.player.y, 0, H - s.player.h);
	if (state === 'running' || state === 'paused') {
		if (on) s.deus = true;
		announce(on ? 'Deus Mode active: a giant paddle, and your misses do not count.' : 'Deus Mode is over. Back to normal.');
	}
	if (state === 'paused' || state === 'idle') render();
});

// Bullet Time switched on or off (the cheat, its timer, or another tab).
onBulletTimeChange((on) => {
	if (state === 'running' || state === 'paused') {
		if (on) s.slow = true;
		announce(on ? 'Bullet time: the ball and the computer move in slow motion.' : bulletTimePaused() ? 'Bullet time is on hold.' : 'Bullet time is over. Full speed again.');
	}
	if (state === 'paused' || state === 'idle') render();
});

// ---------- boot: one still frame ----------

renderScores();
s.serveIn = 0;
s.ball.vx = 0;
render();
s.serveIn = SERVE_PAUSE;
updateText();

if (new URLSearchParams(location.search).has('debug')) {
	// Test hook, only with ?debug in the URL.
	window.pfDebug = {
		get state() {
			return state;
		},
		get match() {
			return s;
		},
		set score([p, c]) {
			s.p = p;
			s.c = c;
			s.L = levelFor(p, c);
			updateText();
		},
		point,
		get levelFor() {
			return levelFor;
		},
		set levelFor(fn) {
			levelFor = fn || defaultLevel;
		},
		predictY,
		/*
			Tuning harness: plays `n` full matches headless, with bot(match, dt) steering
			your paddle by setting input.target (a y to center on). Returns your points per match.
		*/
		simulate(n, bot) {
			const saved = s;
			const results = [];
			sim = true;
			try {
				for (let i = 0; i < n; i++) {
					s = newMatch();
					input.up = input.down = false;
					let guard = 0;
					while (s.p < WIN_AT && s.c < WIN_AT && guard++ < 240 * 60 * 40) {
						input.target = bot(s, STEP, { W, H, BALL, PLAYER_X, PAD_W, AI_X, predictY });
						const before = s.p + s.c;
						update(STEP);
						if (s.p + s.c !== before && (s.p >= WIN_AT || s.c >= WIN_AT)) break;
					}
					results.push(s.p);
				}
			} finally {
				sim = false;
				s = saved;
				input.target = null;
			}
			return results;
		},
	};
}
