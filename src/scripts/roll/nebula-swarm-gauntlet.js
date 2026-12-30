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
import { fine, inBetween, third } from './in-between.js';
import { hearThisPage, siteSoundOff } from '../site-sound.js';

// The level of this run (between runs: the one picked). On impossible, no help works.
let level = 'medium';
const { deusActive, onDeusChange, invulnerable, bulletTimeActive, onBulletTimeChange, lifeLost, takeExtraLife, goldenPaddle, soda } = helpFor(() => level, 'nebula-swarm-gauntlet');

/*
	Nebula Swarm: a fixed shooter on a 240x320 canvas that CSS scales up with chunky
	pixels. Your ship slides along the bottom; a swarm swoops in, settles into a
	swaying formation, and then peels off one by one to dive at you, shooting.

	- Fixed 60 Hz simulation step, so speed doesn't depend on the monitor's refresh rate.
	- Every wave is harder: more divers at once, faster dives, more bullets.
	- Best scores live in localStorage (the site forgets everything 30 days after the last visit, see src/components/Keep.astro), nowhere else.
*/

const SLUG = 'nebula-swarm-gauntlet';
const W = 240;
const H = 320;
const STEP = 1 / 60;

/*
	The levels. ahead: how many waves further up the difficulty curve it starts;
	calm: longer between dives, and slower bullets. Medium is the game as it was
	before there were levels, plus the new ships.
*/
const LEVEL = {
	easy: { lives: 5, ahead: -1, calm: 1.35 },
	medium: { lives: 3, ahead: 0, calm: 1 },
	hard: { lives: 3, ahead: 2, calm: 1 },
	impossible: { lives: 1, ahead: 4, calm: 1 },
};
const WIN_WAVE = 8; // clearing it on hard counts as a win
const EXTRA_LIVES_AT = [20000, 70000];
const SCORE_CAP = 999990; // nobody gets here honestly; the Goat comes early

const PLAYER_Y = H - 28;
const PLAYER_SPEED = 140; // px per second with the keyboard
const DRAG_SPEED = 215; // px per second chasing a finger/mouse
const SHOT_COOLDOWN = 0.26; // seconds between shots, also when holding fire
const MAX_SHOTS = 2; // player bullets on screen at once
const SHOT_SPEED = 340;
// Deus Mode: rapid fire, and lost ships come back for free.
const DEUS_SHOT_COOLDOWN = 0.08;
const DEUS_MAX_SHOTS = 7;
const RESPAWN_DELAY = 1.6;
const INVULNERABLE = 2.2;

const SCORE_KEY = 'nebula-swarm-gauntlet.scores';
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
	teal: '#12B296',
	mint: '#09FBD3',
	red: '#FF3B3B',
	black: '#05050C',
};

// Difficulty per wave (wave numbers start at 1).
function waveParams(wave) {
	const { ahead, calm } = LEVEL[level];
	const w = Math.max(1, wave + ahead);
	return {
		diveEvery: calm * Math.max(0.42, 1.9 - 0.22 * (w - 1)), // seconds between dive launches
		maxDivers: Math.min(3 + w, 11),
		diveSpeed: Math.min(118 + 14 * (w - 1), 240), // px per second downward
		bulletSpeed: Math.min(130 + 10 * (w - 1), 230) / calm,
		shotsPerDive: Math.min(1 + Math.floor(w / 2), 5),
		formationFire: w >= 2 ? Math.min(0.3 + 0.14 * (w - 2), 1.6) : 0, // shots per second from the formation
		entryFire: w >= 2, // aliens shoot while swooping in
		sway: Math.min(12 + 2 * w, 26),
		groupGap: Math.max(0.6, 0.9 - 0.05 * (w - 1)),
		escorts: w >= 2 ? Math.min(1 + Math.floor((w - 1) / 2), 2) : 0,
	};
}

// speed: of a dive, ×. swing: how wide it weaves, track: how fast it closes in on
// you (px per second). fire: shots per dive, ×.
const STEADY = { speed: 1, swing: 45, track: 95, fire: 1 };
const TYPES = {
	drone: { pts: 50, divePts: 100, hp: 1, w: 11, h: 7, ...STEADY },
	stinger: { pts: 80, divePts: 160, hp: 1, w: 11, h: 9, ...STEADY },
	warden: { pts: 150, divePts: 400, hp: 2, w: 13, h: 9, ...STEADY },
	// Tiny, very fast, all over the place, hardly shoots.
	dart: { pts: 120, divePts: 240, hp: 1, w: 7, h: 7, speed: 1.65, swing: 80, track: 130, fire: 0.5 },
	// Sidesteps in sharp zigzags instead of curving, and shoots a lot.
	phantom: { pts: 180, divePts: 450, hp: 1, w: 11, h: 9, speed: 0.95, swing: 130, track: 45, fire: 1.6, zigzag: true },
	// Big, slow, takes 5 hits, and fires three at a time.
	bruiser: { pts: 300, divePts: 800, hp: 5, w: 17, h: 13, speed: 0.6, swing: 12, track: 50, fire: 1.3, spread: true },
};

// ---------- DOM ----------

const game = document.getElementById('nsg-game');
const canvas = document.getElementById('nsg-canvas');
const ctx = canvas.getContext('2d');
fine(canvas);
const startOverlay = document.getElementById('nsg-start');
const pausedOverlay = document.getElementById('nsg-paused');
const overOverlay = document.getElementById('nsg-over');
const startButton = document.getElementById('nsg-start-button');
const resumeButton = document.getElementById('nsg-resume-button');
const restartButton = document.getElementById('nsg-restart-button');
const againButton = document.getElementById('nsg-again-button');
const shareButton = document.getElementById('nsg-share-button');
const soundButton = document.getElementById('nsg-sound');
const overTitle = document.getElementById('nsg-over-title');
const resultEl = document.getElementById('nsg-result');
const scoreEl = document.getElementById('nsg-score');
const livesEl = document.getElementById('nsg-lives');
const waveEl = document.getElementById('nsg-wave');
const liveEl = document.getElementById('nsg-live');
const scoreList = document.getElementById('nsg-score-list');
const scoreEmpty = document.getElementById('nsg-score-empty');

// ---------- helpers ----------

const rand = (min, max) => min + Math.random() * (max - min);
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const fmt = (n) => n.toLocaleString('en-US');

// ---------- Bullet Time (the bullettime cheat, see src/lib/bullet-time.js) ----------
// The swarm lives on its own clock, s.et, which runs at SLOW speed during Bullet
// Time: entry swoops, the formation's sway, dives, how often they dive and
// shoot, and their bullets all slow down (the stars too). Your ship, your shots
// and your fire rate stay at full speed. Checked live every step. A run that
// had it on at any moment is saved with slow: true and a ⏱ in "Best scores".
const SLOW = 0.45;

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

function rect(x, y, w, h, color) {
	ctx.fillStyle = color;
	ctx.fillRect(third(x), third(y), w, h);
}

// Sprites are rows of characters; each character maps to a color, '.' is transparent.
function sprite(rows, colors, x, y) {
	x = third(x);
	y = third(y);
	for (let ry = 0; ry < rows.length; ry++) {
		const row = rows[ry];
		for (let rx = 0; rx < row.length; rx++) {
			const color = colors[row[rx]];
			if (!color) continue;
			ctx.fillStyle = color;
			ctx.fillRect(x + rx, y + ry, 1, 1);
		}
	}
}

// 3x5 pixel font: 15 bits per glyph, row by row.
const GLYPHS = {
	A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110',
	E: '111100110100111', F: '111100110100100', G: '011100101101011', H: '101101111101101',
	I: '111010010010111', J: '001001001101010', K: '101101110101101', L: '100100100100111',
	M: '101111111101101', N: '110101101101101', O: '010101101101010', P: '110101110100100',
	Q: '010101101110011', R: '110101110101101', S: '011100010001110', T: '111010010010010',
	U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101',
	Y: '101101010010010', Z: '111001010100111',
	0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111',
	4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001010010010',
	8: '111101111101111', 9: '111101111001111',
	' ': '000000000000000', '.': '000000000000010', ',': '000000000010100', '!': '010010010000010',
	'+': '000010111010000', '-': '000000111000000', ':': '000010000010000', '/': '001001010100100',
	'?': '110001010000010', "'": '010010000000000', x: '000101010101000',
};

function textWidth(str, scale = 1) {
	return Math.max(0, str.length * 4 * scale - scale);
}

function text(str, x, y, color, scale = 1, shadow = C.black) {
	const draw = (ox, oy, col) => {
		ctx.fillStyle = col;
		let cx = Math.round(x) + ox;
		for (const raw of str) {
			const g = GLYPHS[raw] || GLYPHS[raw.toUpperCase()] || GLYPHS[' '];
			for (let i = 0; i < 15; i++) {
				if (g[i] === '1') ctx.fillRect(cx + (i % 3) * scale, Math.round(y) + oy + Math.floor(i / 3) * scale, scale, scale);
			}
			cx += 4 * scale;
		}
	};
	if (shadow) draw(scale, scale, shadow);
	draw(0, 0, color);
}

function centerText(str, y, color, scale = 1) {
	text(str, (W - textWidth(str, scale)) / 2, y, color, scale);
}

// ---------- sprites (original designs) ----------

const SHIP = [
	'......w......',
	'......w......',
	'.....cwc.....',
	'.....cwc.....',
	'..p..cbc..p..',
	'..p.ccbcc.p..',
	'.pp.ccccc.pp.',
	'.pcccwcwccccp',
	'pccccccccccpp',
	'pp..cc.cc..pp',
];
const SHIP_COLORS = { w: C.white, c: C.cyan, b: C.periwinkle, p: C.pink };
const FLAME = [['.....y.y.....', '......o......'], ['.....o.o.....', '.....y.y.....']];
const FLAME_COLORS = { y: C.yellow, o: C.orange };

const ALIEN_ART = {
	dart: [
		['r.....r', 'rr.y.rr', '.rrrrr.', '.wkrwk.', '..rrr..', '..ryr..', '...r...'],
		['.r...r.', 'rr.y.rr', '.rrrrr.', '.wkrwk.', '..rrr..', '...y...', '...r...'],
	],
	phantom: [
		['...ccccc...', '..cbbbbbc..', '.cbwkbwkbc.', '.cbbbbbbbc.', 'c.cbbbbbc.c', 'c..cbbbc..c', '.c.c.c.c.c.', '...c.c.c...', '..c..c..c..'],
		['...ccccc...', '..cbbbbbc..', '.cbwkbwkbc.', '.cbbbbbbbc.', '.ccbbbbbcc.', 'c..cbbbc..c', 'c.c..c..c.c', '..c..c..c..', '...c.c.c...'],
	],
	bruiser: [
		['...ooooooooooo...', '..ooooooooooooo..', '.oorrrrrrrrrrroo.', 'ooorwwkrrrwwkrooo', 'ooorwwkrrrwwkrooo', 'oooorrrrrrrrroooo', 'ooooooooooooooooo', 'oorwowowowowowroo', 'oorrrrrrrrrrrrroo', '.ooooooooooooooo.', '..ooo..ooo..ooo..', '..oyo..oyo..oyo..', '...y....y....y...'],
		['...ooooooooooo...', '..ooooooooooooo..', '.oorrrrrrrrrrroo.', 'ooorwwkrrrwwkrooo', 'ooorwwkrrrwwkrooo', 'oooorrrrrrrrroooo', 'ooooooooooooooooo', 'oorowowowowowowoo', 'oorrrrrrrrrrrrroo', '.ooooooooooooooo.', '..ooo..ooo..ooo..', '..o.o..o.o..o.o..', '.................'],
	],
	drone: [
		['...ggggg...', '..ggggggg..', '.gwkgggwkg.', '.ggggggggg.', '..gGgGgGg..', '.g.g.g.g.g.', 'g...g.g...g'],
		['...ggggg...', '..ggggggg..', '.gwkgggwkg.', '.ggggggggg.', '..gGgGgGg..', '..g.g.g.g..', '..g.g.g.g..'],
	],
	stinger: [
		['y.........y', '.y.......y.', '..ppppppp..', '.pwkpppwkp.', 'ppyyyyyyypp', '.ppppppppp.', '...pyyyp...', '....ppp....', '.....p.....'],
		['...........', 'yy.......yy', '..ppppppp..', '.pwkpppwkp.', 'ppyyyyyyypp', '.ppppppppp.', '...pyyyp...', '....ppp....', '.....p.....'],
	],
	warden: [
		['..o...o...o..', '..oo.ooo.oo..', '.iiiiiiiiiii.', 'iiwkiiiiiwkii', 'iiiiiiiiiiiii', 'ioioioioioioi', '.iiiiiiiiiii.', '..i.i...i.i..', '.i..i...i..i.'],
		['..o...o...o..', '..oo.ooo.oo..', '.iiiiiiiiiii.', 'iiwkiiiiiwkii', 'iiiiiiiiiiiii', 'ioioioioioioi', '.iiiiiiiiiii.', '...i.i.i.i...', '...i.i.i.i...'],
	],
};
const ALIEN_COLORS = {
	drone: { g: C.green, G: C.teal, w: C.white, k: C.black },
	stinger: { p: C.pink, y: C.yellow, w: C.white, k: C.black },
	warden: { i: C.indigo, o: C.orange, w: C.white, k: C.black },
	dart: { r: C.red, y: C.yellow, w: C.white, k: C.black },
	phantom: { c: C.cyan, b: C.periwinkle, w: C.white, k: C.black },
	bruiser: { o: C.orange, r: '#A83A00', w: C.white, k: C.black, y: C.yellow },
	bruiserHurt: { o: C.red, r: '#6B1200', w: C.white, k: C.black, y: C.orange },
	wardenHurt: { i: C.periwinkle, o: C.red, w: C.white, k: C.black },
};

// ---------- audio (synthesized) ----------

let audio = null;
let soundOn = !siteSoundOff();

function ensureAudio() {
	if (audio) return audio;
	try {
		const Ctx = window.AudioContext || window.webkitAudioContext;
		if (Ctx) audio = new Ctx();
	} catch {
		audio = null;
	}
	return audio;
}

function tone(type, f0, f1, dur, vol, delay = 0) {
	if (!soundOn || !audio) return;
	const t = audio.currentTime + delay;
	const o = audio.createOscillator();
	const g = audio.createGain();
	o.type = type;
	o.frequency.setValueAtTime(f0, t);
	o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
	g.gain.setValueAtTime(vol, t);
	g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
	o.connect(g).connect(audio.destination);
	o.start(t);
	o.stop(t + dur + 0.02);
}

let noiseBuffer = null;
function noise(dur, vol, from = 2400, to = 150) {
	if (!soundOn || !audio) return;
	if (!noiseBuffer) {
		noiseBuffer = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
		const d = noiseBuffer.getChannelData(0);
		for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
	}
	const t = audio.currentTime;
	const src = audio.createBufferSource();
	src.buffer = noiseBuffer;
	const f = audio.createBiquadFilter();
	f.type = 'lowpass';
	f.frequency.setValueAtTime(from, t);
	f.frequency.exponentialRampToValueAtTime(to, t + dur);
	const g = audio.createGain();
	g.gain.setValueAtTime(vol, t);
	g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
	src.connect(f).connect(g).connect(audio.destination);
	src.start(t);
	src.stop(t + dur + 0.02);
}

let lastZap = 0;
const sfx = {
	pew: () => tone('square', 1400, 380, 0.09, 0.05),
	zap: () => {
		if (!audio || audio.currentTime - lastZap < 0.08) return;
		lastZap = audio.currentTime;
		tone('triangle', 520, 180, 0.12, 0.06);
	},
	hit: () => tone('square', 220, 90, 0.08, 0.06),
	boom: () => noise(0.35, 0.35, 2600, 200),
	bigBoom: () => {
		noise(0.9, 0.7, 3000, 60);
		tone('sawtooth', 300, 40, 0.8, 0.12);
	},
	dive: () => tone('sine', 1500, 420, 0.55, 0.035),
	wave: () => [523, 659, 784, 1047].forEach((f, i) => tone('square', f, f, 0.1, 0.05, i * 0.1)),
	life: () => [784, 988, 1175, 1568].forEach((f, i) => tone('square', f, f, 0.09, 0.05, i * 0.08)),
};

// ---------- state ----------

let state = 'idle'; // idle | running | paused | over
let s = null;

// Picked before a run; another one halfway means a new run.
const picker = levelPicker('nebula-swarm-gauntlet', (l) => {
	level = l;
	if (state !== 'idle') return;
	render();
	updateText(true);
}, {
	playing: () => state === 'running' || state === 'paused',
	pause: () => state === 'running' && pause(),
	restart,
	resumeButton,
});
level = picker.level;
let goatTimer = 0;
let lastScore = 0;
let lastWave = 1;

const keys = { left: false, right: false, fire: false };
const pointer = { active: false, x: W / 2, id: null };

function makeStars() {
	const layers = [
		{ n: 34, speed: 8, color: C.purple },
		{ n: 26, speed: 22, color: C.periwinkle },
		{ n: 14, speed: 55, color: C.white },
	];
	const stars = [];
	for (const l of layers) {
		for (let i = 0; i < l.n; i++) stars.push({ x: rand(0, W), y: rand(0, H), speed: l.speed, color: l.color });
	}
	return stars;
}

let stars = makeStars();

function newRun() {
	return {
		t: 0,
		et: 0, // the swarm's clock (slow during Bullet Time)
		score: 0,
		lives: LEVEL[level].lives,
		wave: 0,
		extraIdx: 0,
		player: { x: W / 2, alive: true, cooldown: 0, invuln: 0 },
		respawnAt: 0,
		overAt: 0,
		shots: [],
		bullets: [],
		aliens: [],
		particles: [],
		popups: [],
		banner: null,
		waveStart: 0,
		nextDoom: DOOM_AT,
		won: false, // cleared wave WIN_WAVE on hard
		entryEnd: 0,
		diveTimer: 0,
		nextWaveAt: 0,
		p: waveParams(1),
		capped: false,
		deus: false, // Deus Mode was on at some point in this run
		slow: false, // Bullet Time was on at some point in this run
		gold: false, // the Golden Paddle of Shenron: golden double shots
	};
}

// Formation layouts: 5 rows on a 10-column grid. The first is the classic one;
// after it come the ones with the new ships, over and over.
const CLASSIC = [
	{ type: 'warden', cols: [3, 4, 5, 6] },
	{ type: 'stinger', cols: [1, 2, 3, 4, 5, 6, 7, 8] },
	{ type: 'stinger', cols: [1, 2, 3, 4, 5, 6, 7, 8] },
	{ type: 'drone', cols: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] },
	{ type: 'drone', cols: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] },
];
const every = (n, from = 0) => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((c) => c >= from && (c - from) % n === 0);
const LAYOUTS = [
	[CLASSIC[0], CLASSIC[1], { type: 'dart', cols: every(1) }, CLASSIC[3], CLASSIC[4]],
	[CLASSIC[0], { type: 'phantom', cols: [1, 2, 3, 6, 7, 8] }, CLASSIC[2], { type: 'dart', cols: every(2) }, CLASSIC[4]],
	[{ type: 'bruiser', cols: [3, 6] }, { type: 'warden', cols: [1, 3, 6, 8] }, CLASSIC[2], CLASSIC[3], { type: 'dart', cols: every(2, 1) }],
	[{ type: 'bruiser', cols: [1, 4, 7] }, { type: 'phantom', cols: [1, 3, 4, 5, 6, 8] }, CLASSIC[2], { type: 'dart', cols: every(1) }, CLASSIC[4]],
];
/** Easy meets the new ships from wave 3, medium from wave 2, hard and impossible right away. */
function layoutFor(wave) {
	const n = wave + Math.min(1, LEVEL[level].ahead) - 2;
	return n < 0 ? CLASSIC : LAYOUTS[n % LAYOUTS.length];
}
const ENTRY_TIME = 1.9;

function slotPos(a) {
	const sway = Math.sin(s.et * 0.9) * s.p.sway;
	return { x: W / 2 + (a.col - 4.5) * 17 + sway, y: 40 + a.row * 15 };
}

function startWave() {
	s.wave += 1;
	s.p = waveParams(s.wave);
	s.aliens = [];
	const list = [];
	layoutFor(s.wave).forEach((r, row) => {
		for (const col of r.cols) list.push({ type: r.type, row, col });
	});
	const groups = 5;
	const per = Math.ceil(list.length / groups);
	list.forEach((a, i) => {
		const g = Math.floor(i / per);
		const side = g % 2 ? 1 : -1;
		const fromSide = g >= 2 && g < 4;
		const start = fromSide
			? { x: side > 0 ? W + 14 : -14, y: H * 0.55 }
			: { x: W / 2 + side * 30, y: -14 };
		const c1 = fromSide ? { x: W / 2, y: H * 0.9 } : { x: side > 0 ? W * 0.95 : W * 0.05, y: H * 0.5 };
		const c2 = fromSide ? { x: side > 0 ? W * 0.1 : W * 0.9, y: H * 0.3 } : { x: side > 0 ? W * 0.15 : W * 0.85, y: H * 0.78 };
		s.aliens.push({
			...a,
			hp: TYPES[a.type].hp,
			state: 'entry',
			enterAt: s.et + 1.2 + g * s.p.groupGap + (i % per) * 0.13,
			start,
			c1,
			c2,
			x: start.x,
			y: start.y,
			shotsLeft: s.p.entryFire ? 1 : 0,
			nextShot: rand(0.6, 1.6),
		});
	});
	s.entryEnd = s.et + 1.2 + (groups - 1) * s.p.groupGap + per * 0.13 + ENTRY_TIME;
	s.diveTimer = s.p.diveEvery;
	s.banner = { text: `WAVE ${s.wave}`, until: s.t + 1.8 };
	lastWave = s.wave;
	sfx.wave();
	if (s.wave > 1) announce(`Wave ${s.wave}.`);
	updateText(true);
}

// ---------- input ----------

const isLeft = (k) => k === 'ArrowLeft' || k === 'a' || k === 'A';
const isRight = (k) => k === 'ArrowRight' || k === 'd' || k === 'D';
const isFire = (k) => k === ' ' || k === 'Spacebar';

function onKeyDown(e) {
	if (state !== 'running') return;
	const t = document.activeElement;
	if (t && t !== document.body && !game.contains(t)) return; // typing in some other control
	if (isLeft(e.key)) keys.left = true;
	else if (isRight(e.key)) keys.right = true;
	else if (isFire(e.key)) {
		keys.fire = true;
		if (!e.repeat) tryFire();
	} else return;
	e.preventDefault();
}

function onKeyUp(e) {
	if (isLeft(e.key)) keys.left = false;
	else if (isRight(e.key)) keys.right = false;
	else if (isFire(e.key)) keys.fire = false;
}

document.addEventListener('keydown', onKeyDown);
document.addEventListener('keyup', onKeyUp);
window.addEventListener('blur', () => {
	keys.left = keys.right = keys.fire = false;
});

game.addEventListener('keydown', (e) => {
	if (e.target !== game) return; // buttons handle their own Enter/Space
	if (e.key === 'Enter' && (state === 'idle' || state === 'over')) {
		e.preventDefault();
		start();
	} else if (e.key === 'Enter' && state === 'paused') {
		e.preventDefault();
		resume();
	} else if ((e.key === 'Escape' || e.key === 'p' || e.key === 'P') && state === 'running') {
		e.preventDefault();
		pause();
	} else if (isFire(e.key) && state !== 'running') {
		e.preventDefault();
	}
});

// Esc / P also pause when focus drifted to the page body.
document.addEventListener('keydown', (e) => {
	if (state !== 'running' || game.contains(document.activeElement)) return;
	if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
		e.preventDefault();
		pause();
	}
});

function canvasX(clientX) {
	const r = canvas.getBoundingClientRect();
	return clamp(((clientX - r.left) / r.width) * W, 0, W);
}

canvas.addEventListener('pointerdown', (e) => {
	if (state !== 'running') return;
	if (e.button !== undefined && e.button !== 0) return;
	e.preventDefault();
	game.focus({ preventScroll: true });
	pointer.active = true;
	pointer.id = e.pointerId;
	pointer.x = canvasX(e.clientX);
	try {
		canvas.setPointerCapture(e.pointerId);
	} catch {}
	tryFire();
});
canvas.addEventListener('pointermove', (e) => {
	if (!pointer.active || e.pointerId !== pointer.id) return;
	pointer.x = canvasX(e.clientX);
});
const release = (e) => {
	if (e.pointerId === pointer.id) pointer.active = false;
};
canvas.addEventListener('pointerup', release);
canvas.addEventListener('pointercancel', release);

startButton.addEventListener('click', start);
againButton.addEventListener('click', start);
resumeButton.addEventListener('click', resume);
restartButton.addEventListener('click', restart);
wireTouchPause(document.getElementById('nsg-pause'), () => state === 'running', pause);
shareButton.addEventListener('click', () => {
	const how = s && s.capped ? 'broke the scoreboard' : `scored ${fmt(lastScore)} points`;
	shareScore(shareButton, `I ${how} and reached wave ${lastWave} in Nebula Swarm 👾 Your turn.`).then((r) => {
		if (r === 'copied') announce('Score copied to the clipboard.');
	});
});
const showSound = () => {
	soundButton.textContent = soundOn ? 'Sound: on' : 'Sound: off';
	soundButton.setAttribute('aria-pressed', String(soundOn));
};
showSound();
soundButton.addEventListener('click', () => {
	soundOn = !soundOn;
	showSound();
	if (soundOn) hearThisPage();
});

document.addEventListener('visibilitychange', () => {
	if (document.hidden && state === 'running') pause();
});

// ---------- states ----------

let raf = 0;
let last = 0;
let acc = 0;

// Time played in this game: the Goat only comes after a long one.
const clock = playClock();
function setQuiet(on) {
	clock.run(on);
	soda.run(on);
	if (on) holdQuiet('nebula-swarm-gauntlet');
	else releaseQuiet('nebula-swarm-gauntlet');
}

function show(overlay) {
	for (const o of [startOverlay, pausedOverlay, overOverlay]) o.hidden = o !== overlay;
}

function start() {
	clearTimeout(goatTimer);
	noteGamePlayed('nebula-swarm-gauntlet');
	ensureAudio();
	audio?.resume?.();
	hidePrize();
	level = picker.level;
	s = newRun();
	clock.reset();
	soda.newRun();
	keys.left = keys.right = keys.fire = false;
	pointer.active = false;
	state = 'running';
	setQuiet(true);
	show(null);
	bringIntoView(game);
	game.focus({ preventScroll: true });
	startWave();
	s.deus = deusActive();
	s.slow = bulletTimeActive();
	s.gold = goldenPaddle();
	if (lifeLost()) {
		s.lives -= 1;
		toast('You start one life down.', 2600, '#ff8a8a');
	}
	announce(
		'Wave 1. Move with the arrow keys, hold Space to fire.' +
			(s.deus ? ' Deus Mode active: rapid fire, and you never run out of ships.' : '') +
			(s.slow ? ' Bullet time: the aliens and their bullets move in slow motion.' : '') +
			(s.gold ? ' You hold the Golden Paddle: golden double shots.' : ''),
	);
	loop();
}

function pause() {
	state = 'paused';
	setQuiet(false);
	cancelAnimationFrame(raf);
	show(pausedOverlay);
	if (game.contains(document.activeElement) || document.activeElement === document.body) {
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
		recordScore(s.score, s.deus, s.slow);
	}
	runDropped(level, clock.ms());
	start();
}

function resume() {
	if (state !== 'paused') return;
	state = 'running';
	setQuiet(true);
	audio?.resume?.();
	show(null);
	game.focus({ preventScroll: true });
	loop();
}

function gameOver() {
	state = 'over';
	setQuiet(false);
	cancelAnimationFrame(raf);
	keys.left = keys.right = keys.fire = false;
	pointer.active = false;
	const score = s.score;
	lastScore = score;
	scores = loadScores();
	const prevBest = bestOn(scores, level)?.score ?? 0;
	recordScore(score, s.deus, s.slow);
	runEnded(level, clock.ms(), s.won || clock.ms() >= 60000);
	noteGameEnded('nebula-swarm-gauntlet', { level, won: s.won, deus: s.deus });
	const best = bestOn(scores, level).score;
	const isBest = score >= best && score > prevBest;
	overTitle.textContent = s.won ? 'You win!' : s.capped ? 'Too good' : 'Game over';
	resultEl.textContent =
		`${fmt(score)} points, wave ${s.wave}. ` + (isBest ? 'New best!' : `Best: ${fmt(best)}`);
	show(overOverlay);
	againButton.focus({ preventScroll: true });
	updateText(true);
	announce(
		`Game over. ${fmt(score)} points, wave ${s.wave}.` +
			(isBest ? ' That is your best yet!' : ` Your best: ${fmt(best)}.`),
	);
	render();
	// The Goat only comes for a win on hard.
	if (!goatComes(level, s.won)) return;
	const summon = () => {
		if (state === 'over')
			summonGoat({
				from: SLUG,
				caption: s.capped ? 'That score is impossible. The Goat is suspicious.' : undefined,
				onClose: () => againButton.focus({ preventScroll: true }),
			});
	};
	clearTimeout(goatTimer);
	goatTimer = setTimeout(summon, s.capped ? 300 : 2200);
}

const between = inBetween((keep) => {
	keep(s.player, 'x');
	for (const list of [stars, s.shots, s.bullets, s.aliens, s.particles]) for (const o of list) keep(o, 'x', 'y');
});

function loop() {
	last = performance.now();
	acc = 0;
	between.forget();
	cancelAnimationFrame(raf);
	raf = requestAnimationFrame(frame);
}

function frame(now) {
	if (state !== 'running') return;
	acc += Math.min(0.25, (now - last) / 1000);
	last = now;
	while (acc >= STEP && state === 'running') {
		between.note();
		update(STEP);
		acc -= STEP;
	}
	if (state !== 'running') return;
	between.draw(acc / STEP, render);
	updateText();
	raf = requestAnimationFrame(frame);
}

// ---------- simulation ----------

function addScore(n, x, y) {
	n = Math.round(n * soda.score());
	s.score += n;
	if (x !== undefined && n >= 100) s.popups.push({ str: String(n), x, y, until: s.t + 0.8 });
	while (level !== 'impossible' && s.extraIdx < EXTRA_LIVES_AT.length && s.score >= EXTRA_LIVES_AT[s.extraIdx]) {
		s.extraIdx++;
		s.lives++;
		sfx.life();
		s.banner = { text: 'EXTRA SHIP', until: s.t + 1.4 };
		announce('Extra ship!');
	}
	if (s.score >= SCORE_CAP && !s.capped) {
		s.capped = true;
		s.overAt = s.t + 0.01;
	}
}

function tryFire() {
	const pl = s && s.player;
	const deus = deusActive();
	if (!pl || !pl.alive || pl.cooldown > 0 || s.shots.length >= (deus ? DEUS_MAX_SHOTS : MAX_SHOTS) * (s.gold ? 2 : 1)) return;
	if (s.gold) s.shots.push({ x: pl.x - 3, y: PLAYER_Y - 2 }, { x: pl.x + 3, y: PLAYER_Y - 2 });
	else s.shots.push({ x: pl.x, y: PLAYER_Y - 2 });
	pl.cooldown = deus ? DEUS_SHOT_COOLDOWN : SHOT_COOLDOWN;
	sfx.pew();
}

function burst(x, y, colors, n, speed = 60, life = 0.5) {
	for (let i = 0; i < n; i++) {
		const a = rand(0, Math.PI * 2);
		const v = rand(speed * 0.3, speed);
		s.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, until: s.t + rand(life * 0.5, life), color: pick(colors) });
	}
}

function enemyShot(a, aimed = true) {
	if (soda.is('Sour Face') && Math.random() < 1 / 3) return;
	const sp = s.p.bulletSpeed;
	const pl = s.player;
	let vx = 0;
	if (aimed && pl.alive) vx = clamp(((pl.x - a.x) / Math.max(40, PLAYER_Y - a.y)) * sp, -sp * 0.45, sp * 0.45);
	s.bullets.push({ x: a.x, y: a.y + 5, vx, vy: sp });
	if (TYPES[a.type].spread) for (const d of [-0.4, 0.4]) s.bullets.push({ x: a.x, y: a.y + 5, vx: vx + d * sp, vy: sp });
	sfx.zap();
}

function startDive(a) {
	a.state = 'dive';
	a.phase = 'turn';
	a.ang = -Math.PI / 2;
	a.turnDir = a.x < W / 2 ? -1 : 1;
	a.turned = 0;
	a.shotsLeft = Math.max(1, Math.round(s.p.shotsPerDive * TYPES[a.type].fire));
	a.nextShot = rand(0.3, 0.7);
	a.weave = rand(2.5, 4.2);
	a.weavePhase = rand(0, Math.PI * 2);
	a.t0 = s.et;
}

function launchDives() {
	const inFormation = s.aliens.filter((a) => a.state === 'formation');
	const diving = s.aliens.filter((a) => a.state === 'dive').length;
	if (!inFormation.length || diving >= s.p.maxDivers) return;
	const leader = pick(inFormation);
	startDive(leader);
	sfx.dive();
	if (leader.type === 'warden' && s.p.escorts) {
		const escorts = inFormation
			.filter((a) => a !== leader && a.type === 'stinger')
			.sort((a, b) => Math.abs(a.col - leader.col) - Math.abs(b.col - leader.col))
			.slice(0, s.p.escorts);
		for (const e of escorts) startDive(e);
	}
}

function killPlayer() {
	const pl = s.player;
	if (!pl.alive || pl.invuln > 0) return;
	if (!invulnerable()) {
		if (soda.once('Toughness', 'It bounced right off your ship.')) {
			pl.invuln = 1.5;
			return;
		}
		if (soda.once('Big Burp', 'Everything near you is gone.')) {
			pl.invuln = 1.5;
			s.bullets = s.bullets.filter((b) => Math.hypot(b.x - pl.x, b.y - PLAYER_Y) > 90);
			for (const a of s.aliens) {
				if (a.dead || a.state !== 'dive' || Math.hypot(a.x - pl.x, a.y - PLAYER_Y) > 90) continue;
				a.hp = 1;
				hitAlien(a);
			}
			return;
		}
	}
	pl.alive = false;
	const free = invulnerable() || soda.once('Good Health', 'That ship was on the house.');
	if (!free) s.lives -= 1;
	if (!free && s.lives <= 0 && takeExtraLife()) s.lives = 1;
	burst(pl.x, PLAYER_Y + 4, [C.cyan, C.pink, C.white, C.yellow], 40, 90, 1.1);
	sfx.bigBoom();
	if (free) {
		// Deus Mode or the shield: the ship comes back and no life is lost.
		s.respawnAt = s.t + RESPAWN_DELAY;
		announce('Ship destroyed. You are protected: no ship lost.');
	} else if (s.lives <= 0) {
		s.overAt = s.t + 1.4;
		announce('Ship destroyed. No ships left.');
	} else {
		s.respawnAt = s.t + RESPAWN_DELAY;
		announce(`Ship destroyed. ${s.lives} ${s.lives === 1 ? 'ship' : 'ships'} left.`);
	}
	updateText(true);
}

function hitAlien(a) {
	a.hp -= 1;
	const T = TYPES[a.type];
	if (a.hp > 0) {
		sfx.hit();
		burst(a.x, a.y, [C.periwinkle, C.white], 5, 40, 0.3);
		return;
	}
	a.dead = true;
	const pts = (a.state === 'formation' ? T.pts : T.divePts) * (soda.is('Luck') && Math.random() < 0.25 ? 2 : 1);
	addScore(pts, a.x, a.y);
	const colors = a.type === 'drone' ? [C.green, C.teal, C.white] : a.type === 'stinger' ? [C.pink, C.yellow, C.white] : a.type === 'phantom' ? [C.cyan, C.periwinkle, C.white] : a.type === 'dart' ? [C.red, C.yellow, C.white] : [C.indigo, C.orange, C.white];
	burst(a.x, a.y, colors, 14, 70, 0.55);
	sfx.boom();
}

function update(dt) {
	s.t += dt;
	if (invulnerable()) s.deus = true; // the shield counts as divine help too
	const slow = bulletTimeActive();
	const k = (slow ? SLOW : 1) * soda.world();
	if (slow) s.slow = true;
	const edt = dt * k; // the swarm's step
	s.et += edt;
	const pl = s.player;

	for (const st of stars) {
		st.y += st.speed * edt;
		if (st.y >= H) {
			st.y -= H;
			st.x = rand(0, W);
		}
	}

	// player
	pl.cooldown = Math.max(0, pl.cooldown - dt);
	pl.invuln = Math.max(0, pl.invuln - dt);
	if (pl.alive) {
		if (pointer.active) {
			const d = pointer.x - pl.x;
			const most = DRAG_SPEED * soda.speed() * dt;
			pl.x += clamp(d, -most, most);
		} else {
			const dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
			pl.x += dir * PLAYER_SPEED * soda.speed() * dt;
		}
		pl.x = clamp(pl.x, 8, W - 8);
		if (keys.fire || pointer.active) tryFire();
	} else if (s.lives > 0 && s.respawnAt && s.t >= s.respawnAt) {
		pl.alive = true;
		pl.x = W / 2;
		pl.invuln = INVULNERABLE + (soda.is('Second Wind') ? 2 : 0);
		s.respawnAt = 0;
	}

	// player shots
	for (const sh of s.shots) sh.y -= SHOT_SPEED * dt;
	s.shots = s.shots.filter((sh) => sh.y > -6 && !sh.used);

	// aliens
	for (const a of s.aliens) {
		if (a.dead) continue;
		const T = TYPES[a.type];
		if (a.state === 'entry') {
			if (s.et < a.enterAt) continue;
			const u = Math.min(1, (s.et - a.enterAt) / ENTRY_TIME);
			const end = slotPos(a);
			const v = 1 - u;
			a.x = v * v * v * a.start.x + 3 * v * v * u * a.c1.x + 3 * v * u * u * a.c2.x + u * u * u * end.x;
			a.y = v * v * v * a.start.y + 3 * v * v * u * a.c1.y + 3 * v * u * u * a.c2.y + u * u * u * end.y;
			if (a.shotsLeft > 0 && u > 0.2 && u < 0.6 && (a.nextShot -= edt) <= 0) {
				a.shotsLeft--;
				enemyShot(a);
			}
			if (u >= 1) a.state = 'formation';
		} else if (a.state === 'formation') {
			const p = slotPos(a);
			a.x = p.x;
			a.y = p.y;
		} else if (a.state === 'dive') {
			if (a.phase === 'turn') {
				const rot = 4.4;
				const sp = s.p.diveSpeed * 0.75 * T.speed;
				a.ang += a.turnDir * rot * edt;
				a.turned += rot * edt;
				a.x += Math.cos(a.ang) * sp * edt;
				a.y += Math.sin(a.ang) * sp * edt;
				if (a.turned >= Math.PI) a.phase = 'attack';
			} else if (a.phase === 'attack') {
				const target = pl.alive ? pl.x : W / 2;
				const wave = Math.sin((s.et - a.t0) * a.weave + a.weavePhase);
				const vx = clamp((target - a.x) * 1.6, -T.track, T.track) + (T.zigzag ? Math.sign(wave) : wave) * T.swing;
				a.x = clamp(a.x + vx * edt, 6, W - 6);
				a.y += s.p.diveSpeed * T.speed * edt;
				if (a.shotsLeft > 0 && a.y > 40 && a.y < PLAYER_Y - 60 && (a.nextShot -= edt) <= 0) {
					a.shotsLeft--;
					a.nextShot = 0.3;
					enemyShot(a);
				}
				if (a.y > H + 12) {
					a.y = -14;
					a.phase = 'return';
				}
			} else {
				const p = slotPos(a);
				const dx = p.x - a.x;
				const dy = p.y - a.y;
				const d = Math.hypot(dx, dy);
				const step = 120 * edt;
				if (d <= step) {
					a.state = 'formation';
					a.x = p.x;
					a.y = p.y;
				} else {
					a.x += (dx / d) * step;
					a.y += (dy / d) * step;
				}
			}
		}
	}

	// formation fire
	if (s.p.formationFire && Math.random() < s.p.formationFire * edt) {
		const shooters = s.aliens.filter((a) => !a.dead && a.state === 'formation');
		if (shooters.length) enemyShot(pick(shooters), Math.random() < 0.5);
	}

	// dives
	const alive = s.aliens.filter((a) => !a.dead);
	if (s.et >= s.entryEnd && alive.length) {
		s.diveTimer -= edt;
		if (s.diveTimer <= 0) {
			launchDives();
			const frenzy = alive.length <= 6 ? 0.45 : 1;
			s.diveTimer = s.p.diveEvery * rand(0.7, 1.3) * frenzy;
		}
	}

	// Impossible, after a minute: walls of bullets with no gap a ship fits through.
	if (level === 'impossible' && s.t >= s.nextDoom) {
		s.nextDoom += 0.6;
		for (let x = 2; x < W; x += 8) s.bullets.push({ x, y: -4, vx: 0, vy: 300 });
	}

	// enemy bullets
	for (const b of s.bullets) {
		b.x += b.vx * edt;
		b.y += b.vy * edt;
	}
	s.bullets = s.bullets.filter((b) => b.y < H + 6 && b.x > -4 && b.x < W + 4 && !b.used);

	// collisions: shots vs aliens
	const gulp = soda.is('Big Gulp') ? 3 : 0;
	for (const sh of s.shots) {
		for (const a of s.aliens) {
			if (a.dead || sh.used || (a.state === 'entry' && s.et < a.enterAt)) continue;
			const T = TYPES[a.type];
			if (Math.abs(sh.x - a.x) <= T.w / 2 + gulp && sh.y <= a.y + T.h / 2 && sh.y + 5 >= a.y - T.h / 2) {
				sh.used = true;
				hitAlien(a);
			}
		}
	}

	// bullets / divers vs player
	if (pl.alive && pl.invuln <= 0) {
		const fat = soda.is(COLA_BUFF) ? 2 : 0;
		for (const b of s.bullets) {
			if (Math.abs(b.x - pl.x) <= 5 + fat && b.y + 4 >= PLAYER_Y + 1 && b.y <= PLAYER_Y + 9) {
				b.used = true;
				killPlayer();
				break;
			}
		}
		for (const a of s.aliens) {
			if (a.dead || a.state !== 'dive' || !pl.alive) continue;
			if (Math.abs(a.x - pl.x) <= 3.5 + fat + TYPES[a.type].w / 2 && Math.abs(a.y - (PLAYER_Y + 5)) <= 3.5 + TYPES[a.type].h / 2) {
				hitAlien(a);
				if (!a.dead) {
					a.dead = true;
					burst(a.x, a.y, [C.indigo, C.orange], 10, 60, 0.5);
				}
				killPlayer();
			}
		}
	}

	// particles and popups
	for (const p of s.particles) {
		p.x += p.vx * dt;
		p.y += p.vy * dt;
	}
	s.particles = s.particles.filter((p) => p.until > s.t);
	s.popups = s.popups.filter((p) => p.until > s.t);

	// wave clear
	if (!s.aliens.some((a) => !a.dead) && !s.nextWaveAt && s.lives > 0 && !s.overAt) {
		const bonus = s.wave * 500;
		addScore(bonus);
		s.banner = { text: `WAVE CLEAR +${bonus}`, until: s.t + 1.8 };
		s.nextWaveAt = s.t + 2.2;
		if (level === 'hard' && !s.won && s.wave >= WIN_WAVE) {
			s.won = true;
			toast(`Wave ${WIN_WAVE} cleared on hard: you win! Now see how far you get.`, 4000, '#39ff14');
			announce(`Wave ${WIN_WAVE} cleared on hard: you win! The run goes on.`);
		}
		s.bullets = [];
	}
	if (s.nextWaveAt && s.t >= s.nextWaveAt) {
		s.nextWaveAt = 0;
		startWave();
	}

	if (s.overAt && s.t >= s.overAt) gameOver();
}

// ---------- drawing ----------

function render() {
	rect(0, 0, W, H, C.screen);
	for (const st of stars) rect(st.x, st.y, 1, st.speed > 40 ? 2 : 1, st.color);
	if (!s) {
		drawIdle();
		return;
	}

	const flap = Math.floor(s.et / 0.4) % 2;
	for (const a of s.aliens) {
		if (a.dead || (a.state === 'entry' && s.et < a.enterAt)) continue;
		const art = ALIEN_ART[a.type][flap];
		const hurt = a.hp <= TYPES[a.type].hp / 2 ? ALIEN_COLORS[`${a.type}Hurt`] : null;
		const colors = hurt ?? ALIEN_COLORS[a.type];
		sprite(art, colors, a.x - art[0].length / 2, a.y - art.length / 2);
	}

	for (const sh of s.shots) {
		rect(sh.x, sh.y, 1, 5, s.gold ? PADDLE_GOLD : C.cyan);
		rect(sh.x, sh.y, 1, 2, C.white);
	}
	for (const b of s.bullets) {
		rect(b.x - 1, b.y, 2, 4, C.yellow);
		rect(b.x - 1, b.y + 3, 2, 1, C.orange);
	}

	const pl = s.player;
	// Sharp Eyes: where each bullet will come down.
	if (soda.is('Sharp Eyes')) for (const b of s.bullets) if (b.y < PLAYER_Y) rect(b.x + (b.vx * (PLAYER_Y - b.y)) / b.vy - 2, PLAYER_Y + 5, 5, 1, C.red);
	if (pl.alive) {
		// Invulnerable: a steady soft pulse (no strobing).
		ctx.globalAlpha = pl.invuln > 0 ? 0.45 + 0.35 * Math.sin(s.t * 6) : 1;
		sprite(SHIP, SHIP_COLORS, pl.x - 6, PLAYER_Y);
		sprite(FLAME[Math.floor(s.t / 0.12) % 2], FLAME_COLORS, pl.x - 6, PLAYER_Y + 10);
		ctx.globalAlpha = 1;
	}

	for (const p of s.particles) rect(p.x, p.y, 1, 1, p.color);
	for (const p of s.popups) text(p.str, p.x - textWidth(p.str) / 2, p.y - 10, C.yellow);

	// HUD
	text(String(s.score).padStart(6, '0'), 4, 4, C.white);
	const best = Math.max(bestOn(scores, level)?.score ?? 0, s.score);
	const hi = `HI ${best}`;
	text(hi, W - 4 - textWidth(hi), 4, C.pink);
	if (bulletTimeActive()) drawSlowBadge(ctx, W - 3 - slowBadgeWidth(), 14);
	if (deusActive()) {
		// Deus Mode: ships without end
		sprite(SHIP, SHIP_COLORS, 4, H - 12);
		deusPixels(DEUS_INF, 20, H - 9, DEUS_GOLD);
		drawDeusBadge(4, 13);
	} else {
		for (let i = 0; i < Math.min(s.lives - (pl.alive ? 1 : 0), 6); i++) {
			sprite(SHIP, SHIP_COLORS, 4 + i * 15, H - 12);
		}
	}
	const wv = `W${s.wave}`;
	text(wv, W - 4 - textWidth(wv), H - 9, C.cyan);

	if (s.banner && s.t < s.banner.until) centerText(s.banner.text, H / 2 - 20, C.yellow, 2);
}

function drawIdle() {
	centerText('NEBULA SWARM', 70, C.yellow, 2);
	const rows = Object.entries(TYPES).map(([type, T]) => [type, `${String(T.pts).padEnd(5)}DIVING ${T.divePts}`]);
	rows.forEach(([type, label], i) => {
		const art = ALIEN_ART[type][0];
		const y = 94 + i * 17;
		sprite(art, ALIEN_COLORS[type], 60 - art[0].length / 2, y - art.length / 2);
		text(label, 78, y - 2, C.white);
	});
	centerText('WARDENS TAKE 2 HITS, BRUISERS 5', 198, C.gray);
	sprite(SHIP, SHIP_COLORS, W / 2 - 6, PLAYER_Y);
}

// ---------- text mirror ----------

let lastText = 0;
function updateText(force = false) {
	const now = performance.now();
	if (!force && now - lastText < 200) return;
	lastText = now;
	scoreEl.textContent = fmt(s ? s.score : 0);
	livesEl.textContent = s && deusActive() ? '∞ (Deus Mode)' : String(s ? Math.max(0, s.lives) : LEVEL[level].lives);
	waveEl.textContent = String(s ? Math.max(1, s.wave) : 1);
}

function announce(msg) {
	liveEl.textContent = '';
	setTimeout(() => {
		liveEl.textContent = msg;
	}, 50);
}

// ---------- scores ----------

let scores = loadScores();

function loadScores() {
	let list = [];
	let raw = null;
	try {
		raw = vault.getItem(SCORE_KEY);
		const parsed = raw ? JSON.parse(raw) : [];
		if (Array.isArray(parsed)) list = parsed;
	} catch {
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
	} catch {
		// storage blocked: scores just won't stick around
	}
}

function recordScore(score, deus = false, slow = false) {
	scores = loadScores();
	scores.push({ score, at: Date.now(), level, ...(deus && { deus: true }), ...(slow && { slow: true }), ...(s.gold && { gold: true }), ...soda.mark() });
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
			li.textContent = `${fmt(e.score)} points (${when(e.at)})`;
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
	updateText(true);
	if (state === 'running' || state === 'paused') {
		if (on) s.deus = true;
		announce(on ? 'Deus Mode active: rapid fire, and you never run out of ships.' : `Deus Mode is over. ${s.lives} ${s.lives === 1 ? 'ship' : 'ships'} left.`);
	}
	if (state === 'paused') render();
});

// Bullet Time switched on or off (the cheat, its timer, or another tab).
onBulletTimeChange((on) => {
	if (state === 'running' || state === 'paused') {
		if (on) s.slow = true;
		announce(on ? 'Bullet time: the aliens and their bullets move in slow motion.' : bulletTimePaused() ? 'Bullet time is on hold.' : 'Bullet time is over. Full speed again.');
	}
	if (state === 'paused') render();
});

// ---------- boot: one still frame, no idle animation ----------

renderScores();
render();
updateText(true);

if (import.meta.env.DEV && new URLSearchParams(location.search).has('debug')) {
	// Test hook, only with ?debug in the URL.
	window.nsgDebug = {
		get state() {
			return state;
		},
		get run() {
			return s;
		},
		keys,
		killPlayer,
		update,
		get level() {
			return level;
		},
		TYPES,
		PLAYER_Y,
		tryFire,
		addScore,
		clearWave() {
			for (const a of s.aliens) a.dead = true;
		},
	};
}
