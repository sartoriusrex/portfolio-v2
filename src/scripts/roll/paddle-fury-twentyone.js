import { vault } from '../../lib/vault.js';
import { summonGoat } from './goat.js';
import { goatComes, playClock } from './goat-time.js';
import { DOOM_AT, bestOn, helpFor, keepPerLevel, levelMark, levelPicker, toShow } from './levels.js';
import { hidePrize, runDropped, runEnded } from './prize.js';
import { canMark } from './drinks.js';
import { bringIntoView, wireTouchPause } from './touch.js';
import { holdQuiet, releaseQuiet } from '../secrets/fx.js';
import { shareScore } from './share.js';
import { toast } from '../secrets/fx.js';
import { bulletTimePaused } from '../../lib/bullet-time.js';
import { drawSlowBadge, slowBadgeWidth, slowMark } from './slow-mark.js';
import { PADDLE_GOLD, paddleMark } from './golden-paddle.js';
import { COLA_BUFF } from '../../lib/soda.js';
import { noteGameEnded, noteGamePlayed } from '../../lib/achievements.js';
import { hearThisPage, siteSoundOff } from '../site-sound.js';

// The level of this run (between runs: the one picked). On impossible, no help works.
let level = 'medium';
const { deusActive, onDeusChange, invulnerable, bulletTimeActive, onBulletTimeChange, lifeLost, takeExtraLife, goldenPaddle, soda } = helpFor(() => level, 'paddle-fury-twentyone');

/*
	Paddle Fury: a neon paddle duel on a 320x180 canvas that CSS scales up with
	chunky pixels. You are the left paddle, the computer is the right one. Table
	tennis rules: a game goes to 7 (hard: 9, impossible: 11), by 2; serves change
	every 2 points; a match is best of 3 (impossible: best of 5). Every game is harder than the last,
	and every point YOU score makes the computer a little nastier.

	- Fixed 240 Hz simulation step, so speed doesn't depend on the monitor and the
	  fast ball can't tunnel through a paddle.
	- All difficulty lives in LEVEL and levelFor(p, c, game).
	- Best scores (games and points) live in localStorage (the site forgets everything 30 days after the last visit, see src/components/Keep.astro).
*/

const W = 320;
const H = 180;
const STEP = 1 / 240;
const GAME_PAUSE = 2.4; // seconds between two games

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
	orange: '#FF9500',
	periwinkle: '#7A8CFF',
	indigo: '#652EC7',
	purple: '#33135C',
	red: '#FF3B3B',
};

/*
	The levels. Every game of a match is a step up: `from` is where each game
	starts on the difficulty curve below (0-20), `per` how far each of your points
	pushes it further. `to` is what a game goes to, `quick` how much faster the ball
	gets with every point played in a game, whoever scored it (px/s).
	`steady` (0-1): how many of its mistakes the computer leaves out.
	`miss` (0-1): how many balls it misjudges badly, on top of its usual mistakes.
	On impossible the computer doesn't miss, and one lost point ends the match.
*/
const LEVEL = {
	easy: { to: 7, from: [0, 2, 4], per: 0.5, quick: 11, miss: 0.15 },
	medium: { to: 7, from: [2, 5.5, 9], per: 0.7, quick: 14 },
	hard: { to: 9, from: [4, 6, 8], per: 0.6, quick: 15, steady: 0.3 },
	impossible: { to: 11, from: [6, 6, 6, 6, 6], per: 0, quick: 10 }, // and up to 16 in a minute, see heat()
};
const gameTo = () => LEVEL[level].to;
const bestOf = () => LEVEL[level].from.length;
const gamesNeeded = () => Math.ceil(bestOf() / 2);

/** How far up the curve: game = 1, 2, 3..., p = your points in it. */
const heat = (p, game) => (level === 'impossible' ? Math.min(DOOM_AT, s?.t ?? 0) / 6 : 0) + LEVEL[level].from[Math.min(game, bestOf()) - 1] + LEVEL[level].per * p;

/*
	The difficulty curve. h = heat, c = the computer's points (they add a pinch).
*/
function defaultLevel(p, c, game = 1) {
	const h = heat(p, game);
	const L = {
		ballBase: 165 + 8 * h + LEVEL[level].quick * (p + c), // serve-ish speed, px/s
		hitGain: 1.09 + 0.002 * h, // every paddle hit speeds the ball up...
		speedCap: 2.1, // ...up to this multiple of ballBase
		aiSpeed: 105 + 11 * h + 2 * c, // computer paddle top speed, px/s
		reactX: W * Math.max(0.3, 0.64 - 0.016 * h - 0.002 * c), // computer starts reading the ball here
		reactDelay: Math.max(0.03, 0.2 - 0.009 * h), // seconds before it moves after reading
		err: Math.max(5, 17 - 0.7 * h - 0.1 * c), // how far off its read can be, px
		aim: Math.min(1, h / 14), // 0 = returns to the middle, 1 = aims away from you
		readsCurve: h >= 15, // later on it even accounts for curveballs
		playerH: Math.max(19, 36 - 0.85 * h), // your paddle shrinks
		aiH: 30 + 0.4 * h, // its paddle grows
		curve: h >= 8 ? (h - 7) * 26 : 0, // its returns curve (px/s²) from here on
	};
	// A steadier computer: closer reads, a quicker start and quicker feet.
	const { steady = 0 } = LEVEL[level];
	L.err *= 1 - steady;
	L.reactDelay *= 1 - steady;
	L.aiSpeed *= 1 + steady;
	if (level === 'impossible') Object.assign(L, { aiSpeed: 3000, reactX: 0, reactDelay: 0, err: 0, readsCurve: true, aiH: 40 });
	return L;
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
const restartButton = document.getElementById('pf-restart-button');
const againButton = document.getElementById('pf-again-button');
const shareButton = document.getElementById('pf-share-button');
const soundButton = document.getElementById('pf-sound');
const resultEl = document.getElementById('pf-result');
const youEl = document.getElementById('pf-you');
const cpuEl = document.getElementById('pf-cpu');
const gamesEl = document.getElementById('pf-games');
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

let sim = false; // true while the tuning harness runs matches headless
const deusOn = () => !sim && deusActive();
// The Golden Paddle of Shenron: a little thicker and taller (and see drawAim()).
const GOLD_PAD_W = 6;
const playerW = () => (deusOn() ? DEUS_PAD_W : s.gold ? GOLD_PAD_W : PAD_W);
const sip = (buff) => !sim && soda.is(buff);
const playerTargetH = () => (deusOn() ? DEUS_PAD_H : s.L.playerH * (s.gold ? 1.25 : 1) * (sip('Big Gulp') ? 1.15 : sip(COLA_BUFF) ? 0.9 : 1));
/** The score: your points, and what a soda does to them. */
const total = () => Math.round(s.points + s.extra);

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
let soundOn = !siteSoundOff();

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

// ---------- state ----------

let state = 'idle'; // idle | running | paused | over

// Picked before a match; another one halfway means a new match.
const picker = levelPicker('paddle-fury-twentyone', (l) => {
	level = l;
	if (state !== 'idle') return;
	s = newMatch();
	render();
	updateText();
}, {
	playing: () => state === 'running' || state === 'paused',
	pause: () => state === 'running' && pause(),
	restart,
	resumeButton,
});
level = picker.level;

let s;
s = newMatch();
let goatTimer = 0;
let celebrateRaf = 0;
let lastScore = 0;

function newMatch() {
	const m = {
		t: 0,
		p: 0,
		c: 0,
		game: 1,
		gp: 0, // games won
		gc: 0,
		points: 0, // all your points in this match
		extra: 0, // what a soda adds to them, or takes
		wind: false, // Second Wind: a slow ball after a lost point
		games: [], // '11–7' for each game played
		banner: 0, // seconds left of the "GAME 2" sign
		over: false,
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
		gold: !sim && goldenPaddle(),
	};
	m.L = levelFor(0, 0, 1);
	m.player.h = m.L.playerH * (m.gold ? 1.25 : 1);
	m.ai.h = m.L.aiH;
	return m;
}

// Input: where the player wants the paddle centered (pointer), or which way the keys push.
const input = { target: null, up: false, down: false };

// ---------- simulation ----------

/** The ball waits at the server's paddle. */
function serveSpot() {
	const mine = s.serveDir > 0;
	const pad = mine ? s.player : s.ai;
	return { x: mine ? PLAYER_X + playerW() + 1 : AI_X - BALL - 1, y: clamp(pad.y + pad.h / 2 - BALL / 2, 0, H - BALL) };
}

function serve() {
	const L = s.L;
	const a = rand(-0.42, 0.42);
	const speed = L.ballBase * 0.85;
	const at = serveSpot();
	s.ball = { ...at, vx: Math.cos(a) * speed * s.serveDir, vy: Math.sin(a) * speed, curve: 0, speed };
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
	const pace = sim ? 1 : soda.speed();
	if (input.up || input.down) {
		pl.y += ((input.down ? KEY_SPEED : 0) - (input.up ? KEY_SPEED : 0)) * pace * dt;
	} else if (input.target !== null) {
		const want = input.target - pl.h / 2;
		const max = PLAYER_MAX_SPEED * pace * dt;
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
			ai.target = hitY + rand(-1, 1) * L.err * (sip('Sour Face') ? 1.5 : 1) + aim * (ai.h / 2);
			// Badly misjudged: it stops short, on the side where there is room.
			if (Math.random() < (LEVEL[level].miss ?? 0)) ai.target = hitY + (hitY > H / 2 ? -1 : 1) * (ai.h / 2 + BALL + rand(4, 14));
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
	// Impossible: whatever happens, it gets there.
	if (level === 'impossible' && b.vx > 0 && b.x > AI_X - 70) ai.y = clamp(ai.y, Math.max(0, b.y + BALL - ai.h), Math.min(H - ai.h, b.y));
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

/** Has a taken the game? First to 7, 9 or 11, but by at least 2. */
const takesGame = (a, b) => a >= gameTo() && a - b >= 2;

/**
 * Who serves, by the table tennis rules: two serves each in turn, one each from
 * a point before the end on (6-6 in a game to 7). The computer serves first in the first game, you in the second, and so on.
 */
function server() {
	const n = s.p + s.c;
	const turn = s.p >= gameTo() - 1 && s.c >= gameTo() - 1 ? n : Math.floor(n / 2);
	return (turn + s.game) % 2 ? 'cpu' : 'you';
}

function nextServe(wait = SERVE_PAUSE) {
	s.serveIn = wait;
	s.serveDir = server() === 'you' ? 1 : -1;
	s.ai.locked = false;
	s.ball.vx = 0;
	s.ball.vy = 0;
	s.ball.curve = 0;
	s.trail = [];
}

function point(who) {
	const safe = who === 'cpu' && !sim && invulnerable();
	const last = takesGame(s.c + 1, s.p) && s.gc + 1 >= gamesNeeded(); // this one would lose you the match
	const losesGame = takesGame(s.c + 1, s.p);
	const soft = who === 'cpu' && !sim && !safe && (soda.once('Toughness', 'That miss doesn’t count.') || (losesGame && soda.once('Good Health', 'That one was forgiven.')));
	const spared = who === 'cpu' && !sim && !safe && !soft && last && takeExtraLife();
	if (safe || soft || spared) {
		if (safe) s.deus = true;
		// Deus Mode, the shield or a spare life: your misses don't count. No point for the computer.
		s.lastPoint = '';
		nextServe();
		sfx.wall();
		announce(`Missed, but it does not count. You ${s.p}, computer ${s.c}.`);
		return false;
	}
	const before = heat(s.p, s.game);
	if (who === 'you') {
		s.p++;
		s.points++;
		if (!sim) s.extra += soda.score() - 1;
	} else s.c++;
	s.wind = who === 'cpu' && sip('Second Wind');
	s.lastPoint = who;
	s.flash = 0.6;
	const youTook = takesGame(s.p, s.c);
	const cpuTook = takesGame(s.c, s.p) || (level === 'impossible' && who === 'cpu');
	if (!sim) {
		if (who === 'you') sfx.youScore();
		else sfx.cpuScore();
	}
	if (youTook || cpuTook) {
		if (youTook) s.gp++;
		else s.gc++;
		s.games.push(`${s.p}–${s.c}`);
		if (s.gp >= gamesNeeded() || s.gc >= gamesNeeded() || level === 'impossible') {
			s.won = youTook && s.gp >= gamesNeeded();
			s.over = true;
			s.banner = 0;
			nextServe();
			if (!sim) gameOver();
			return true;
		}
		const line = `${youTook ? 'You take' : 'The computer takes'} game ${s.game}, ${s.p} to ${s.c}.`;
		s.game++;
		s.p = s.c = 0;
		s.banner = GAME_PAUSE;
		s.L = levelFor(0, 0, s.game);
		nextServe(GAME_PAUSE);
		if (!sim) {
			announce(`${line} Games: you ${s.gp}, computer ${s.gc}. Game ${s.game} is harder. ${s.serveDir > 0 ? 'You serve' : 'The computer serves'}.`);
			updateText();
		}
		return false;
	}
	s.L = levelFor(s.p, s.c, s.game);
	nextServe();
	if (!sim) {
		announce(`${who === 'you' ? 'You score' : 'Computer scores'}. You ${s.p}, computer ${s.c}. ${s.serveDir > 0 ? 'Your serve' : 'Its serve'}.${who === 'you' ? ' ' + taunt(before, heat(s.p, s.game)) : ''}`);
		updateText();
	}
	return false;
}


function update(dt) {
	s.t += dt;
	s.flash = Math.max(0, s.flash - dt);
	s.banner = Math.max(0, s.banner - dt);
	if (level === 'impossible') {
		// Harder by the second; after a minute the ball takes off and your paddle melts.
		if (s.t < DOOM_AT) s.L = levelFor(s.p, s.c, s.game);
		else {
			s.L.ballBase = Math.min(3000, s.L.ballBase + 350 * dt);
			s.L.speedCap = 1;
			const b = s.ball;
			const v = Math.hypot(b.vx, b.vy);
			if (v && v < s.L.ballBase) {
				b.vx *= s.L.ballBase / v;
				b.vy *= s.L.ballBase / v;
				b.speed = s.L.ballBase;
			}
			s.L.playerH = Math.max(3, s.L.playerH - 4 * dt);
		}
	}
	// Paddle sizes ease toward their level size so a shrink isn't a jump.
	if (deusOn()) s.deus = true;
	const k = (slowOn() ? SLOW : 1) * (sim ? 1 : soda.world()) * (s.wind ? 0.6 : 1);
	if (slowOn()) s.slow = true;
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
		s.wind = false;
		bounceOff(pl.y, pl.h, 1);
		if (!sim) sfx.paddle();
	}
	const ai = s.ai;
	const never = level === 'impossible' && b.vx > 0 && b.x + BALL >= AI_X; // it never misses
	if (never || (b.vx > 0 && b.x + BALL >= AI_X && b.x <= AI_X + PAD_W && b.y + BALL >= ai.y && b.y <= ai.y + ai.h)) {
		b.x = AI_X - BALL;
		bounceOff(ai.y, ai.h, -1);
		ai.locked = false;
		if (!sim) sfx.cpuPaddle();
	}

	if (!sim) {
		s.trail.push({ x: b.x, y: b.y });
		if (s.trail.length > 10) s.trail.shift();
	}

	if (b.x < 0 && b.vx < 0 && !sim && !invulnerable() && soda.once('Big Burp', 'Back over the net it goes.')) {
		b.x = PLAYER_X + pw;
		b.vx = Math.abs(b.vx);
		s.ai.locked = false;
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
function taunt(was, p) {
	if (was < 8 && p >= 8) return TAUNTS[5];
	if (was < 15 && p >= 15) return TAUNTS[7];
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
restartButton.addEventListener('click', restart);
wireTouchPause(document.getElementById('pf-pause'), () => state === 'running', pause);
shareButton.addEventListener('click', () => {
	const text = s.won
		? `I beat the computer ${s.gp}–${s.gc} at Paddle Fury on ${level} 🏓🔥`
		: `I scored ${lastScore} point${lastScore === 1 ? '' : 's'} against the computer in Paddle Fury on ${level} 🏓 Can you do better?`;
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
	if (on) holdQuiet('paddle-fury-twentyone');
	else releaseQuiet('paddle-fury-twentyone');
}

function start() {
	clearTimeout(goatTimer);
	noteGamePlayed('paddle-fury-twentyone');
	cancelAnimationFrame(celebrateRaf);
	ensureAudio();
	audio?.resume?.();
	hidePrize();
	level = picker.level;
	s = newMatch();
	clock.reset();
	soda.newRun();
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
		s.gc = 1;
		s.game = 2;
		s.L = levelFor(0, 0, s.game);
		toast('You start one life down: the first game is lost.', 2600, '#ff8a8a');
	}
	s.player.h = playerTargetH();
	nextServe(1.4);
	announce(
		`Go! Best of ${bestOf()} games to ${gameTo()}. ` +
			'Move with the mouse, a finger, W and S, or the arrow keys.' +
			(s.deus ? ' Deus Mode active: a giant paddle, and your misses do not count.' : '') +
			(s.slow ? ' Bullet time: the ball and the computer move in slow motion.' : '') +
			(s.gold ? ' You hold the Golden Paddle: a dotted line shows where the ball will reach you.' : ''),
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

/** Drop this run and start a new one, on the level picked. */
function restart() {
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
	busy(false);
	cancelAnimationFrame(raf);
	lastScore = total();
	scores = loadScores();
	const prevBest = bestOn(scores, level);
	const now = recordScore(s.deus, s.slow);
	runEnded(level, clock.ms(), s.won);
	noteGameEnded('paddle-fury-twentyone', { level, won: s.won, deus: s.deus });
	const isBest = !prevBest || byRank(now, prevBest) < 0;
	const tally = level === 'impossible' ? `${lastScore} point${lastScore === 1 ? '' : 's'}, ${s.t.toFixed(0)} s.` : `Games ${s.gp}–${s.gc} (${s.games.join(', ')}).`;
	if (s.won) {
		overTitle.textContent = 'YOU WIN!';
		resultEl.textContent = `${tally} The computer is speechless.`;
		sfx.win();
		announce(`You win the match, ${s.gp} games to ${s.gc}!`);
	} else {
		overTitle.textContent = 'Game over';
		resultEl.textContent = tally + (isBest ? ' New best!' : '');
		sfx.lose();
		announce(`Game over. ${tally}` + (isBest ? ' That is your best yet!' : ''));
	}
	show(overOverlay);
	againButton.focus({ preventScroll: true });
	updateText();
	render();
	if (s.won) celebrate();
	// The Goat only comes for a win on hard, after the party.
	if (!goatComes(level, s.won)) return;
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
	G: ['011', '100', '101', '101', '011'],
	A: ['010', '101', '111', '101', '101'],
	M: ['101', '111', '111', '101', '101'],
	E: ['111', '100', '110', '100', '111'],
	' ': ['000', '000', '000', '000', '000'],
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

/** The Golden Paddle knows: a dotted line to where the ball will reach you. */
function drawAim(ball, pw) {
	const dt = 1 / 120;
	let { x, y, vx, vy, curve } = ball;
	let since = 0;
	ctx.fillStyle = PADDLE_GOLD;
	for (let i = 0; i < 1200 && x > PLAYER_X + pw; i++) {
		vy += curve * dt;
		x += vx * dt;
		y += vy * dt;
		if (y < 0 || y > H - BALL) {
			y = y < 0 ? -y : 2 * (H - BALL) - y;
			vy = -vy;
			curve = -curve;
		}
		since += Math.hypot(vx, vy) * dt;
		if (since < 9) continue;
		since -= 9;
		ctx.fillRect(Math.round(x + BALL / 2) - 1, Math.round(y + BALL / 2) - 1, 2, 2);
	}
	ctx.fillRect(PLAYER_X + pw + 2, Math.round(y + BALL / 2) - 3, 1, 6);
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

	// games won: a row of little lamps under each score
	for (let i = 0; i < gamesNeeded(); i++) {
		ctx.fillStyle = i < s.gp ? C.cyan : '#25224A';
		ctx.fillRect(W / 2 - 18 - i * 7, 40, 4, 4);
		ctx.fillStyle = i < s.gc ? C.pink : '#25224A';
		ctx.fillRect(W / 2 + 14 + i * 7, 40, 4, 4);
	}
	if (s.banner > 0) {
		const sign = `GAME ${s.game}`;
		digits(sign, Math.round((W - digitsWidth(sign, 5)) / 2), 78, 5, C.yellow);
	}

	// paddles with a pixel glow
	const pl = s.player;
	const ai = s.ai;
	const deusNow = deusOn();
	const pw = playerW();
	const golden = deusNow || s.gold;
	if ((s.gold || (soda.is('Sharp Eyes') && s.ball.x < W / 2)) && s.ball.vx < 0 && !s.over) drawAim(s.ball, pw);
	ctx.fillStyle = golden ? 'rgba(255, 215, 0, 0.3)' : 'rgba(0, 255, 255, 0.25)';
	ctx.fillRect(PLAYER_X - 2, Math.round(pl.y) - 2, pw + 4, Math.round(pl.h) + 4);
	ctx.fillStyle = deusNow ? DEUS_GOLD : s.gold ? PADDLE_GOLD : C.cyan;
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
	const waiting = s.serveIn > 0 && !s.over;
	const b = waiting ? { ...s.ball, ...serveSpot() } : s.ball;
	if (!s.over) {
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
	gamesEl.textContent = `${s.gp}–${s.gc}`;
	moodEl.textContent = mood(heat(s.p, s.game));
}

function announce(msg) {
	liveEl.textContent = '';
	setTimeout(() => {
		liveEl.textContent = msg;
	}, 50);
}

// { score: your points in the match, games: [yours, its], won?, level }. Scores
// from when a match was one game to 21 have no games; 21 was a win.
const isWin = (e) => Boolean(e.won || (!e.games && e.score === 21));
const byRank = (a, b) => Number(isWin(b)) - Number(isWin(a)) || (b.games?.[0] ?? 0) - (a.games?.[0] ?? 0) || b.score - a.score;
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
			.sort(byRank),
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

function recordScore(deus = false, slow = false) {
	scores = loadScores();
	const e = { score: total(), at: Date.now(), level, games: [s.gp, s.gc], ...(s.won && { won: true }), ...(deus && { deus: true }), ...(slow && { slow: true }), ...(s.gold && { gold: true }), ...soda.mark() };
	scores.push(e);
	scores.sort(byRank);
	scores = keepPerLevel(scores, SCORES_KEPT);
	save(scores);
	renderScores();
	return e;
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
			const pts = `${e.score} point${e.score === 1 ? '' : 's'}`;
			li.textContent = `${e.games ? `${isWin(e) ? 'WON' : 'Lost'} ${e.games.join('–')}, ${pts}` : isWin(e) ? '21 (a WIN!)' : pts}, ${when(e.at)}`;
			li.append(levelMark(e));
			if (e.deus) li.append(deusMark());
			if (e.slow) li.append(slowMark());
			if (e.gold) li.append(paddleMark());
			if (e.can) li.append(canMark());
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

if (import.meta.env.DEV && new URLSearchParams(location.search).has('debug')) {
	// Test hook, only with ?debug in the URL.
	window.pfDebug = {
		LEVEL,
		get state() {
			return state;
		},
		get match() {
			return s;
		},
		get level() {
			return level;
		},
		/** Points in this game, and games won. */
		set score([p, c, gp = s.gp, gc = s.gc]) {
			Object.assign(s, { p, c, gp, gc, game: gp + gc + 1 });
			s.L = levelFor(p, c, s.game);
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
			your paddle by setting input.target (a y to center on).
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
					while (!s.over && guard++ < 240 * 60 * 40) {
						input.target = bot(s, STEP, { W, H, BALL, PLAYER_X, PAD_W, AI_X, predictY });
						update(STEP);
					}
					results.push({ won: s.won, games: s.games.join(' '), t: Math.round(s.t) });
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
