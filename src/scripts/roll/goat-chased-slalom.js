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
import { PADDLE_GOLD, drawPaddle, paddleMark } from './golden-paddle.js';
import { COLA_BUFF } from '../../lib/soda.js';
import { noteGameEnded, noteGamePlayed } from '../../lib/achievements.js';
import { fine, inBetween, third } from './in-between.js';
import { hearThisPage, siteSoundOff } from '../site-sound.js';

// The level of this run (between runs: the one picked). On impossible, no help works.
let level = 'medium';
const { deusActive, onDeusChange, invulnerable, bulletTimeActive, onBulletTimeChange, lifeLost, takeExtraLife, goldenPaddle, soda } = helpFor(() => level, 'goat-chased-slalom');

/*
	Goat Slalom: a top-down downhill ski game on a 240x320 canvas that CSS scales up
	with chunky pixels. The skier stays near the top of the screen; the slope scrolls up.

	- Steer like a ski: each left/right press turns one notch (7 headings). Straight
	  down is fastest, sideways is almost a stop.
	- Fixed 60 Hz simulation step, so speed doesn't depend on the monitor's refresh rate.
	- At a set distance (LEVEL) the Goat starts chasing you down the hill. He only gets faster.
	- Best scores live in localStorage (the site forgets everything 30 days after the last visit, see src/components/Keep.astro), nowhere else.
*/

const SLUG = 'goat-chased-slalom';
const W = 240;
const H = 320;
const STEP = 1 / 60;

const PX_PER_M = 4;
const SKIER_Y = 92; // screen y of the skier's feet
const HEADINGS = [-72, -48, -24, 0, 24, 48, 72].map((d) => (d * Math.PI) / 180);
const HEADING_SPEED = [0.12, 0.62, 0.92, 1, 0.92, 0.62, 0.12];
const BASE_SPEED = 130; // px per second, straight down, at the top
const TUCK_BOOST = 1.45;
const ACCEL = 110; // px/s² toward the target speed
const BRAKE = 260; // px/s² while braking (↑)
const TURN_REPEAT = 0.13; // seconds between notches when holding a turn key

const HOP_TIME = 0.62; // seconds in the air from Space
const RAMP_TIME = 1.25; // seconds in the air off a ramp
const DOWN_TIME = 1.3; // seconds on your back after a crash
const SAFE_TIME = 1.1; // blinking grace after getting up
/*
	The levels. gap: distance between obstacles, ×. goat: [the meters at which he
	comes, his speed (px/s), px/s faster every second]. moguls: how many, ×.
	Hard and impossible are at night: you see little more than what is near you.
	On hard the other skiers wear headlamps; on impossible they don't.
	Medium is the game as it was before there were levels.
*/
const LEVEL = {
	easy: { crashes: 5, gap: 1.35, goat: [3000, 160, 2], moguls: 1 },
	medium: { crashes: 3, gap: 1, goat: [2000, 175, 3], moguls: 1 },
	hard: { crashes: 3, gap: 1, goat: [2000, 175, 3], moguls: 1, night: true, lamps: true },
	impossible: { crashes: 1, gap: 0.62, goat: [2000, 175, 3], moguls: 7, night: true },
};
const WIN_AT = 2500; // meters on hard that count as a win: the last 500 with the Goat behind you
// Deus Mode: crashes don't count, you're back up sooner, jumps go higher and
// last longer (high enough to clear trees), and the Goat can't catch you.
const DEUS_AIR = 1.8; // air time multiplier
const DEUS_LIFT = 2; // jump height multiplier
const DEUS_DOWN_TIME = 0.5;

const GOAT_START_GAP = 360; // px behind you when he appears
// When he appears on medium your straight tuck is ~250 px/s, and a real run averages ~180.
const SCORE_CAP = 99999; // impossibly large: the Goat comes early

const SCORE_KEY = 'goat-chased-slalom.scores';
const SCORES_KEPT = 10; // per level
const SCORES_SHOWN = 5;

const C = {
	snow: '#FEFEFE',
	shade: '#DCE3F2',
	shade2: '#B9C3DE',
	black: '#05050C',
	white: '#FEFEFE',
	gray: '#ACACAC',
	dark: '#5C5C6E',
	cyan: '#00FFFF',
	blue: '#08F7FE',
	pink: '#FF3CF0',
	magenta: '#DE38C8',
	yellow: '#FFF700',
	green: '#39FF14',
	orange: '#FF9500',
	periwinkle: '#7A8CFF',
	indigo: '#652EC7',
	purple: '#33135C',
	teal: '#12B296',
	pine: '#0B6B57',
	bark: '#7A4A1E',
	wood: '#B87333',
	skin: '#F2C29B',
	red: '#FF3B00',
	tan: '#D9D2C5',
	horn: '#8A7F6A',
};

// ---------- DOM ----------

const game = document.getElementById('gcs-game');
const canvas = document.getElementById('gcs-canvas');
const ctx = canvas.getContext('2d');
fine(canvas);
const startOverlay = document.getElementById('gcs-start');
const pausedOverlay = document.getElementById('gcs-paused');
const overOverlay = document.getElementById('gcs-over');
const startButton = document.getElementById('gcs-start-button');
const resumeButton = document.getElementById('gcs-resume-button');
const restartButton = document.getElementById('gcs-restart-button');
const againButton = document.getElementById('gcs-again-button');
const shareButton = document.getElementById('gcs-share-button');
const soundButton = document.getElementById('gcs-sound');
const overTitle = document.getElementById('gcs-over-title');
const resultEl = document.getElementById('gcs-result');
const scoreEl = document.getElementById('gcs-score');
const distEl = document.getElementById('gcs-dist');
const crashEl = document.getElementById('gcs-crashes');
const goatEl = document.getElementById('gcs-goat');
const liveEl = document.getElementById('gcs-live');
const scoreList = document.getElementById('gcs-score-list');
const scoreEmpty = document.getElementById('gcs-score-empty');
const pad = document.getElementById('gcs-pad');

// ---------- helpers ----------

const rand = (min, max) => min + Math.random() * (max - min);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const fmt = (n) => Math.round(n).toLocaleString('en-US');

// ---------- Bullet Time (the bullettime cheat, see src/lib/bullet-time.js) ----------
// Your own speed IS the slope's scroll, so that stays (trees, rocks, ramps and
// gates don't move by themselves). What slows: the Goat (his speed, how fast he
// speeds up, and his sideways tracking) runs at GOAT_SLOW, and the other skiers
// and snowboarders weave sideways at NPC_SLOW. Their downhill drift stays: you
// overtake them from above, and slowing it would bring them up at you faster.
// Checked live every step. A run that had it on at any moment is saved with
// slow: true and a ⏱ in "Best scores".
const GOAT_SLOW = 0.5;
const NPC_SLOW = 0.45;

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

function sprite(rows, colors, x, y, flip = false, scale = 1) {
	x = third(x);
	y = third(y);
	for (let ry = 0; ry < rows.length; ry++) {
		const row = rows[ry];
		const n = row.length;
		for (let rx = 0; rx < n; rx++) {
			const color = colors[row[rx]];
			if (!color) continue;
			ctx.fillStyle = color;
			ctx.fillRect(x + (flip ? n - 1 - rx : rx) * scale, y + ry * scale, scale, scale);
		}
	}
}

function line(x0, y0, x1, y1, color) {
	ctx.fillStyle = color;
	const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
	for (let i = 0; i <= n; i++) {
		ctx.fillRect(third(x0 + ((x1 - x0) * i) / n), third(y0 + ((y1 - y0) * i) / n), 1, 1);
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

function centerText(str, y, color, scale = 1, shadow = C.black) {
	text(str, (W - textWidth(str, scale)) / 2, y, color, scale, shadow);
}

// ---------- sprites (original designs) ----------

// The player: pink helmet, cyan jacket, indigo pants. Skis are drawn as lines by heading.
const BODY = ['...pp...', '..pppp..', '..kyyk..', '...ss...', '.cccccc.', 'c.cccc.c', 's.cccc.s', '..iiii..', '..i..i..', '..i..i..'];
const TUCK = ['...pp...', '..pppp..', '.ckyykc.', 'scccccs.', '..iiii..', '..i..i..'];
const BODY_COLORS = { p: C.pink, k: C.black, y: C.yellow, s: C.skin, c: C.cyan, i: C.indigo };
const DOWN = ['....pp..........', '...pppp..y.......', '...kyyk.y........', 'sccccccciiii.....', '.cccccc.i..iyyyy.', '..yyyyyy..yy.....'];
const NPC_COLORS = { p: C.orange, k: C.black, y: C.yellow, s: C.skin, c: C.green, i: C.teal };

const TREE = [
	'......w......',
	'.....wgw.....',
	'.....ggg.....',
	'....wgggw....',
	'....ggggg....',
	'...gggGggg...',
	'..wgggggggw..',
	'....gggGg....',
	'...gggggggg..',
	'..ggGgggggGg.',
	'.wgggggggggw.',
	'...ggggGggg..',
	'..ggggggggggg',
	'.gGgggggggGgg',
	'gggggggggggggg',
	'.....bbb.....',
	'.....bbb.....',
];
const TREE_COLORS = { w: C.snow, g: C.pine, G: C.teal, b: C.bark };
const ROCK = ['...dddd...', '..dgggwd..', '.dggggwwd.', 'dgggggggdd', 'dddggggddd', '.dddddddd.'];
const ROCK_COLORS = { d: C.dark, g: C.gray, w: C.white };
const STUMP = ['..bbbbb..', '.bwwwwwb.', 'bwwbbbwwb', '.bwwwwwb.', '.bbbbbbb.', '..b...b..'];
const STUMP_COLORS = { b: C.bark, w: C.wood };
const MOGUL = ['....wwww....', '..wwwwllll..', '.wwwllllllss', 'llllllllsss.', '.sssssssss..'];
const MOGUL_COLORS = { w: C.white, l: C.shade, s: C.shade2 };
const RAMP = ['.oooooooooooo.', 'oyyyyyyyyyyyyo', 'oyoyoyoyoyoyoo', 'oyyyyyyyyyyyyo', 'oooooooooooooo', 'b............b'];
const RAMP_COLORS = { o: C.orange, y: C.yellow, b: C.bark };
const FLAG = ['fff.', 'ffff', 'fff.', 'p...', 'p...', 'p...', 'p...', 'p...'];

const BOARDER = ['....mm....', '...mmmm...', '...kyyk...', '..sppppps.', '...pppp...', '...i..i...', 'MMMMMMMMMM'];
const BOARDER_COLORS = { m: C.magenta, k: C.black, y: C.yellow, s: C.skin, p: C.purple, i: C.indigo, M: C.yellow };

// The Goat, running down the hill at you: body behind (above), head in front.
const GOAT_BODY = [
	['....tttttt....', '...tttttttt...', '..tttttttttt..', '..tttttttttt..', 'k.tttttttttt.k', 'kk.tttttttt.kk', '.k..tttttt..k.'],
	['....tttttt....', '...tttttttt...', 'k.tttttttttt.k', 'kktttttttttttkk', '..tttttttttt..', '...tttttttt...', '....tttttt....'],
];
const GOAT_HEAD = [
	'h..............h',
	'hh............hh',
	'.hh..........hh.',
	'..hhttttttttthh.',
	'...tttttttttt...',
	'..ttEEttttEEtt..',
	'..ttEEttttEEtt..',
	'...tttttttttt...',
	'....tttttttt....',
	'.....ttnntt.....',
	'.....tttttt.....',
	'......bbbb......',
	'.......bb.......',
];
const GOAT_COLORS = { t: C.tan, h: C.horn, k: C.dark, E: C.red, n: C.black, b: C.horn };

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

function bleat(vol = 0.25) {
	if (!soundOn || !audio) return;
	const t = audio.currentTime;
	const o = audio.createOscillator();
	o.type = 'sawtooth';
	o.frequency.setValueAtTime(520, t);
	o.frequency.linearRampToValueAtTime(610, t + 0.15);
	o.frequency.linearRampToValueAtTime(470, t + 0.8);
	const trem = audio.createOscillator();
	trem.frequency.value = 26; // the "ehehehe" of a bleat
	const tg = audio.createGain();
	tg.gain.value = 0.5;
	const g = audio.createGain();
	g.gain.setValueAtTime(0.0001, t);
	g.gain.exponentialRampToValueAtTime(vol, t + 0.04);
	g.gain.setValueAtTime(vol, t + 0.6);
	g.gain.exponentialRampToValueAtTime(0.0001, t + 0.85);
	const am = audio.createGain();
	am.gain.value = 0.5;
	trem.connect(tg).connect(am.gain);
	const f = audio.createBiquadFilter();
	f.type = 'bandpass';
	f.frequency.value = 1300;
	f.Q.value = 1.2;
	o.connect(am).connect(f).connect(g).connect(audio.destination);
	o.start(t);
	trem.start(t);
	o.stop(t + 0.9);
	trem.stop(t + 0.9);
}

const sfx = {
	jump: () => tone('square', 300, 900, 0.14, 0.05),
	land: () => noise(0.12, 0.15, 1800, 300),
	crash: () => {
		noise(0.5, 0.45, 2200, 120);
		tone('square', 260, 60, 0.4, 0.08);
	},
	gate: () => [880, 1320].forEach((f, i) => tone('square', f, f, 0.07, 0.04, i * 0.07)),
	trick: () => tone('triangle', 600, 1200, 0.1, 0.05),
	ramp: () => [523, 784, 1047].forEach((f, i) => tone('square', f, f, 0.08, 0.05, i * 0.06)),
	bump: () => tone('sine', 180, 90, 0.1, 0.12),
	scrape: () => noise(0.08, 0.05, 5000, 2500),
};

// ---------- state ----------

let state = 'idle'; // idle | running | paused | over
let s = null;

// Picked before a run; another one halfway means a new run.
const picker = levelPicker('goat-chased-slalom', (l) => {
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
const goatAt = () => LEVEL[level].goat[0];
const crashesAllowed = () => LEVEL[level].crashes;
let goatTimer = 0;
let lastScore = 0;
let lastDist = 0;
let lastCaught = false;

const keys = { left: false, right: false, down: false, up: false };
let turnHeld = 0; // -1, 0, 1
let turnClock = 0;

function newRun() {
	return {
		t: 0,
		y: 0, // distance travelled, px (world y of the skier)
		x: W / 2,
		heading: 3,
		speed: 40,
		air: 0, // seconds left in the air
		airTotal: 0,
		tricks: 0,
		down: 0,
		safe: 0,
		crashes: 0,
		style: 0,
		extra: 0, // points a soda adds, or takes
		objects: [],
		tracks: [],
		popups: [],
		nextSpawn: H,
		goat: null,
		goatWarned: false,
		overAt: 0,
		caught: false,
		won: false, // reached WIN_AT on hard
		capped: false,
		banner: null,
		lastSpeedText: '',
		deus: false, // Deus Mode was on at some point in this run
		slow: false, // Bullet Time was on at some point in this run
		gold: false, // the Golden Paddle of Shenron
		swatted: false, // ...has swatted the Goat away; it works once
	};
}

const meters = () => Math.floor(s.y / PX_PER_M);
const score = () => Math.round(meters() + s.style + s.extra);

// ---------- input ----------

const isLeft = (k) => k === 'ArrowLeft' || k === 'a' || k === 'A';
const isRight = (k) => k === 'ArrowRight' || k === 'd' || k === 'D';
const isDown = (k) => k === 'ArrowDown' || k === 's' || k === 'S';
const isUp = (k) => k === 'ArrowUp' || k === 'w' || k === 'W';
const isJump = (k) => k === ' ' || k === 'Spacebar';

function turn(dir) {
	if (!s || s.down > 0) return;
	if (s.air > 0) {
		// In the air a turn is a trick: a spin.
		if (s.tricks < 4) {
			s.tricks++;
			s.spin = (s.spin || 0) + dir;
			sfx.trick();
		}
		return;
	}
	s.heading = clamp(s.heading + dir, 0, HEADINGS.length - 1);
}

function setTurnHeld(dir) {
	if (dir && dir !== turnHeld) {
		turn(dir);
		turnClock = TURN_REPEAT * 1.6;
	}
	turnHeld = dir;
}

function jump(big = false) {
	if (!s || s.down > 0 || s.air > 0) return;
	s.deusJump = deusActive();
	s.airTotal = (big ? RAMP_TIME : HOP_TIME) * (s.deusJump ? DEUS_AIR : 1);
	s.air = s.airTotal;
	s.tricks = 0;
	s.spin = 0;
	s.big = big;
	if (big) sfx.ramp();
	else sfx.jump();
}

function onKeyDown(e) {
	if (state !== 'running') return;
	const t = document.activeElement;
	if (t && t !== document.body && !game.contains(t)) return;
	if (isLeft(e.key)) {
		keys.left = true;
		if (!e.repeat) setTurnHeld(-1);
	} else if (isRight(e.key)) {
		keys.right = true;
		if (!e.repeat) setTurnHeld(1);
	} else if (isDown(e.key)) keys.down = true;
	else if (isUp(e.key)) keys.up = true;
	else if (isJump(e.key)) {
		if (!e.repeat) jump();
	} else return;
	e.preventDefault();
}

function onKeyUp(e) {
	if (isLeft(e.key)) keys.left = false;
	else if (isRight(e.key)) keys.right = false;
	else if (isDown(e.key)) keys.down = false;
	else if (isUp(e.key)) keys.up = false;
	else return;
	const dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
	turnHeld = dir;
}

document.addEventListener('keydown', onKeyDown);
document.addEventListener('keyup', onKeyUp);
window.addEventListener('blur', releaseAll);

function releaseAll() {
	keys.left = keys.right = keys.down = keys.up = false;
	turnHeld = 0;
}

game.addEventListener('keydown', (e) => {
	if (e.target !== game) return;
	if (e.key === 'Enter' && (state === 'idle' || state === 'over')) {
		e.preventDefault();
		start();
	} else if (e.key === 'Enter' && state === 'paused') {
		e.preventDefault();
		resume();
	} else if ((e.key === 'Escape' || e.key === 'p' || e.key === 'P') && state === 'running') {
		e.preventDefault();
		pause();
	} else if (isJump(e.key) && state !== 'running') {
		e.preventDefault();
	}
});

document.addEventListener('keydown', (e) => {
	if (state !== 'running' || game.contains(document.activeElement)) return;
	if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
		e.preventDefault();
		pause();
	}
});

// Mouse / touch on the slope: press the left or right side to turn that way.
canvas.addEventListener('pointerdown', (e) => {
	if (state !== 'running') return;
	if (e.button !== undefined && e.button !== 0) return;
	e.preventDefault();
	game.focus({ preventScroll: true });
	const r = canvas.getBoundingClientRect();
	const fx = (e.clientX - r.left) / r.width;
	if (fx < 0.4) turn(-1);
	else if (fx > 0.6) turn(1);
	else jump();
});

// On-screen pad for touch: ◀ ▶ hold to keep turning, Jump, Tuck (hold).
for (const b of pad.querySelectorAll('button')) {
	const act = b.dataset.act;
	const down = (e) => {
		e.preventDefault();
		if (state !== 'running') return;
		if (act === 'left') setTurnHeld(-1);
		else if (act === 'right') setTurnHeld(1);
		else if (act === 'jump') jump();
		else if (act === 'tuck') keys.down = true;
	};
	const up = () => {
		if (act === 'left' || act === 'right') turnHeld = 0;
		if (act === 'tuck') keys.down = false;
	};
	b.addEventListener('pointerdown', down);
	b.addEventListener('pointerup', up);
	b.addEventListener('pointercancel', up);
	b.addEventListener('pointerleave', up);
	b.addEventListener('contextmenu', (e) => e.preventDefault());
}

startButton.addEventListener('click', start);
againButton.addEventListener('click', start);
resumeButton.addEventListener('click', resume);
restartButton.addEventListener('click', restart);
wireTouchPause(document.getElementById('gcs-pause'), () => state === 'running', pause);
shareButton.addEventListener('click', () => {
	const how = lastCaught
		? `made it ${fmt(lastDist)} m down Goat Slalom before the Goat got me (${fmt(lastScore)} points) 🐐⛷️`
		: `scored ${fmt(lastScore)} points skiing ${fmt(lastDist)} m in Goat Slalom ⛷️`;
	shareScore(shareButton, `I ${how} Your turn.`).then((r) => {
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
	if (on) holdQuiet('goat-chased-slalom');
	else releaseQuiet('goat-chased-slalom');
}

function show(overlay) {
	for (const o of [startOverlay, pausedOverlay, overOverlay]) o.hidden = o !== overlay;
}

function start() {
	clearTimeout(goatTimer);
	noteGamePlayed('goat-chased-slalom');
	ensureAudio();
	audio?.resume?.();
	hidePrize();
	level = picker.level;
	s = newRun();
	clock.reset();
	soda.newRun();
	releaseAll();
	state = 'running';
	setQuiet(true);
	show(null);
	bringIntoView(game, pad);
	game.focus({ preventScroll: true });
	s.deus = deusActive();
	s.slow = bulletTimeActive();
	s.gold = goldenPaddle();
	if (lifeLost()) {
		s.crashes = 1;
		toast('You start one life down.', 2600, '#ff8a8a');
	}
	announce(
		'Go! Steer with the arrow keys, Space jumps, Down tucks.' +
			(s.deus ? ' Deus Mode active: crashes do not count, you jump over trees, and the Goat cannot catch you.' : '') +
			(s.slow ? ' Bullet time: the Goat and the other skiers move in slow motion.' : '') +
			(s.gold ? ' You hold the Golden Paddle: it swats the Goat away, once.' : ''),
	);
	updateText(true);
	loop();
}

function pause() {
	state = 'paused';
	setQuiet(false);
	releaseAll();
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
	if (score() > 0) {
		scores = loadScores();
		recordScore(Math.min(score(), SCORE_CAP), s.deus, s.slow);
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
	releaseAll();
	cancelAnimationFrame(raf);
	const pts = Math.min(score(), SCORE_CAP);
	lastScore = pts;
	lastDist = meters();
	lastCaught = s.caught;
	scores = loadScores();
	const prevBest = bestOn(scores, level)?.score ?? 0;
	recordScore(pts, s.deus, s.slow);
	runEnded(level, clock.ms(), s.won || clock.ms() >= 60000);
	noteGameEnded('goat-chased-slalom', { level, won: s.won, deus: s.deus });
	const best = bestOn(scores, level).score;
	const isBest = pts >= best && pts > prevBest;
	overTitle.textContent = s.won ? 'You win!' : s.capped ? 'Too good' : s.caught ? 'The Goat got you' : 'Wipeout';
	resultEl.textContent =
		`${fmt(pts)} points (${fmt(lastDist)} m + ${fmt(s.style)} style${Math.round(s.extra) ? ` ${s.extra > 0 ? '+' : '−'} ${fmt(Math.abs(s.extra))} soda` : ''}). ` + (isBest ? 'New best!' : `Best: ${fmt(best)}`);
	show(overOverlay);
	againButton.focus({ preventScroll: true });
	updateText(true);
	announce(
		`${overTitle.textContent}. ${fmt(pts)} points, ${fmt(lastDist)} meters.` +
			(isBest ? ' That is your best yet!' : ` Your best: ${fmt(best)}.`),
	);
	render();
	// The Goat (the big one, not the one on the slope) only comes for a win on hard.
	if (!goatComes(level, s.won)) return;
	const summon = () => {
		if (state === 'over')
			summonGoat({
				from: SLUG,
				caption: s.capped
					? 'That score is impossible. The Goat is suspicious.'
					: s.caught
						? 'The Goat caught you. The Goat always catches you.'
						: undefined,
				onClose: () => againButton.focus({ preventScroll: true }),
			});
	};
	clearTimeout(goatTimer);
	// Caught: he's already here. Otherwise the usual pause first.
	goatTimer = setTimeout(summon, s.caught || s.capped ? 400 : 2200);
}

const between = inBetween((keep) => {
	keep(s, 'x', 'y');
	for (const o of s.objects) keep(o, 'x', 'y');
	if (s.goat) keep(s.goat, 'x', 'y');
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

// ---------- world ----------

// Hitboxes are relative to the object's (x, y) = bottom-center, in px.
const KINDS = {
	tree: { art: TREE, colors: TREE_COLORS, hit: { w: 6, h: 6 }, jumpable: false },
	rock: { art: ROCK, colors: ROCK_COLORS, hit: { w: 9, h: 5 }, jumpable: true },
	stump: { art: STUMP, colors: STUMP_COLORS, hit: { w: 8, h: 5 }, jumpable: true },
	mogul: { art: MOGUL, colors: MOGUL_COLORS, hit: { w: 11, h: 4 }, jumpable: true },
	ramp: { art: RAMP, colors: RAMP_COLORS, hit: { w: 13, h: 6 }, jumpable: true },
	skier: { art: BODY, colors: NPC_COLORS, hit: { w: 7, h: 6 }, jumpable: true },
	boarder: { art: BOARDER, colors: BOARDER_COLORS, hit: { w: 10, h: 6 }, jumpable: true },
};

function spawnRow() {
	const m = s.y / PX_PER_M;
	const roll = Math.random();
	const y = s.nextSpawn;
	if (roll < (soda.is('Luck') ? 0.13 : 0.06) && m > 80) {
		// a slalom gate: two flags, ride between them for style
		const gap = clamp(46 - m / 100, 26, 46);
		const cx = rand(20 + gap / 2, W - 20 - gap / 2);
		s.objects.push({ kind: 'gate', x: cx, y, gap, done: false });
		return;
	}
	const pool = [
		['tree', 46],
		['rock', 14],
		['stump', 9],
		['mogul', 12 * LEVEL[level].moguls],
		['ramp', m > 150 ? (soda.is('Luck') ? 12 : 5) : 0],
		['skier', m > 250 ? 6 : 0],
		['boarder', m > 500 ? 5 : 0],
	];
	const total = pool.reduce((a, [, w]) => a + w, 0);
	let r = Math.random() * total;
	let kind = 'tree';
	for (const [k, w] of pool) {
		if ((r -= w) < 0) {
			kind = k;
			break;
		}
	}
	const o = { kind, x: rand(6, W - 6), y, hit: false };
	if (kind === 'skier') {
		o.vy = rand(45, 70);
		o.vx = rand(25, 45) * (Math.random() < 0.5 ? -1 : 1);
		o.zig = rand(0.8, 1.6);
		o.zt = 0;
	} else if (kind === 'boarder') {
		o.vy = rand(75, 105);
		o.vx = rand(55, 85) * (Math.random() < 0.5 ? -1 : 1);
	} else if (kind === 'tree' && Math.random() < 0.25) {
		// trees like company
		for (let i = 0; i < 2; i++) s.objects.push({ kind: 'tree', x: clamp(o.x + rand(-22, 22), 6, W - 6), y: y + rand(-14, 14), hit: false });
	}
	s.objects.push(o);
}

function spawnGap() {
	const m = s.y / PX_PER_M;
	return Math.max(13, 34 - m / 90) * rand(0.6, 1.4) * LEVEL[level].gap;
}

function crash(why) {
	if (s.down > 0 || s.safe > 0) return;
	if (invulnerable()) {
		// Deus Mode or the shield: you still go down (briefly), but it doesn't count.
		s.down = DEUS_DOWN_TIME;
		s.speed = 0;
		s.air = 0;
		s.heading = 3;
		sfx.crash();
		s.popups.push({ str: 'OUCH', x: s.x, y: s.y - 20, until: s.t + 0.9, color: DEUS_GOLD });
		announce(`Crashed into ${why}. You are protected: it does not count.`);
		updateText(true);
		return;
	}
	if (soda.once('Toughness', 'You went right through it.')) {
		s.safe = 1;
		return;
	}
	if (soda.once('Big Burp', 'The slope is yours.')) {
		s.safe = 1;
		s.objects = s.objects.filter((o) => Math.hypot(o.x - s.x, o.y - s.y) > 80);
		return;
	}
	s.crashes++;
	if (s.crashes >= crashesAllowed() && soda.once('Good Health', 'That crash is forgiven.')) s.crashes = crashesAllowed() - 1;
	if (s.crashes >= crashesAllowed() && takeExtraLife()) s.crashes = crashesAllowed() - 1;
	s.down = DOWN_TIME;
	s.speed = 0;
	s.air = 0;
	s.heading = 3;
	sfx.crash();
	s.popups.push({ str: 'OUCH', x: s.x, y: s.y - 20, until: s.t + 0.9, color: C.pink });
	if (s.crashes >= crashesAllowed()) {
		s.overAt = s.t + 1.2;
		announce(`Crashed into ${why}. That was your last crash.`);
	} else {
		const left = crashesAllowed() - s.crashes;
		announce(`Crashed into ${why}. ${left} ${left === 1 ? 'crash' : 'crashes'} left.`);
	}
	updateText(true);
}

function addStyle(n, label) {
	s.style += n;
	s.extra += n * (soda.score() - 1);
	s.popups.push({ str: `${label} +${n}`, x: s.x, y: s.y - 24, until: s.t + 1, color: C.indigo });
	if (score() >= SCORE_CAP && !s.capped) {
		s.capped = true;
		s.overAt = s.t + 0.01;
	}
}

function update(dt) {
	s.t += dt;
	if (invulnerable()) s.deus = true; // the shield counts as divine help too

	// steering repeat while a turn key is held
	if (turnHeld && s.down <= 0) {
		turnClock -= dt;
		if (turnClock <= 0) {
			turn(turnHeld);
			turnClock = TURN_REPEAT;
		}
	}

	// speed
	const a = HEADINGS[s.heading];
	const m = s.y / PX_PER_M;
	const slope = 1 + Math.min(0.35, m / 6000);
	const straightish = Math.abs(s.heading - 3) <= 1;
	s.tucking = keys.down && straightish && s.down <= 0;
	if (s.down > 0) {
		s.down -= dt;
		if (s.down <= 0) s.safe = SAFE_TIME + (soda.is('Second Wind') ? 2 : 0);
	} else {
		s.safe = Math.max(0, s.safe - dt);
		const target = BASE_SPEED * slope * HEADING_SPEED[s.heading] * (s.tucking ? TUCK_BOOST : 1) * soda.speed();
		if (keys.up && s.air <= 0) s.speed = Math.max(0, s.speed - BRAKE * dt);
		else if (s.speed < target) s.speed = Math.min(target, s.speed + ACCEL * dt);
		else s.speed = Math.max(target, s.speed - ACCEL * 1.6 * dt);
		if (s.air <= 0 && s.speed > 60 && Math.abs(s.heading - 3) >= 2 && Math.random() < 0.08) sfx.scrape();
	}
	const vy = s.speed * Math.cos(a);
	const vx = s.speed * Math.sin(a) * 1.1;
	s.y += vy * dt;
	s.extra += ((vy * dt) / PX_PER_M) * (soda.score() - 1);
	s.x = clamp(s.x + vx * dt, 6, W - 6);

	// air time
	if (s.air > 0) {
		s.air -= dt;
		if (s.air <= 0) {
			s.air = 0;
			const spins = Math.abs(s.spin || 0);
			if (s.tricks) addStyle(s.tricks * 25 + (spins >= 2 ? 50 : 0), spins >= 2 ? 'SPIN' : 'TRICK');
			s.tricks = 0;
			s.spin = 0;
			sfx.land();
		}
	}

	// ski tracks (world coords), only on the ground
	if (s.air <= 0 && s.down <= 0 && s.speed > 5) {
		const lastT = s.tracks[s.tracks.length - 1];
		if (!lastT || s.y - lastT.y >= 2 || Math.abs(s.x - lastT.x) >= 2) s.tracks.push({ x: s.x, y: s.y, h: s.heading });
	} else if (s.tracks.length && !s.tracks[s.tracks.length - 1].gap) s.tracks.push({ gap: true, x: s.x, y: s.y });
	while (s.tracks.length && s.tracks[0].y < s.y - SKIER_Y - 10) s.tracks.shift();

	// spawn ahead (below the screen)
	while (s.nextSpawn < s.y + H - SKIER_Y + (soda.is('Sharp Eyes') ? 80 : 30)) {
		spawnRow();
		s.nextSpawn += spawnGap();
	}

	// move the moving things (sideways in slow motion during Bullet Time)
	const slow = bulletTimeActive();
	if (slow) s.slow = true;
	const ndt = dt * (slow ? NPC_SLOW : 1) * soda.world();
	for (const o of s.objects) {
		if (o.kind === 'skier') {
			o.zt += ndt;
			if (o.zt > o.zig) {
				o.zt = 0;
				o.vx = -o.vx;
			}
			o.y += o.vy * dt;
			o.x += o.vx * ndt;
			if (o.x < 6 || o.x > W - 6) o.vx = -o.vx;
		} else if (o.kind === 'boarder') {
			o.y += o.vy * dt;
			o.x += o.vx * ndt;
			if (o.x < 8 || o.x > W - 8) o.vx = -o.vx;
		}
	}
	s.objects = s.objects.filter((o) => o.y > s.y - SKIER_Y - 30);

	// collisions
	if (s.down <= 0) {
		const wide = soda.is('Big Gulp') ? 9 : -1;
		const fat = soda.is(COLA_BUFF) ? 2 : 0;
		for (const o of s.objects) {
			if (o.kind === 'gate') {
				if (!o.done && s.y >= o.y) {
					o.done = true;
					if (Math.abs(s.x - o.x) < o.gap / 2 + wide) {
						addStyle(50, 'GATE');
						sfx.gate();
					}
				}
				continue;
			}
			if (o.hit) continue;
			const k = KINDS[o.kind];
			if (Math.abs(o.x - s.x) > k.hit.w / 2 + 2 + fat || s.y < o.y - k.hit.h || s.y > o.y + 1) continue;
			const overTree = o.kind === 'tree' && s.air > 0 && s.deusJump && deusActive();
			if ((s.air > 0 && k.jumpable) || overTree) {
				if (!o.jumped) {
					o.jumped = true;
					if (overTree) addStyle(20, 'OVER');
					if (o.kind === 'rock' || o.kind === 'stump' || o.kind === 'skier' || o.kind === 'boarder') addStyle(o.kind === 'rock' || o.kind === 'stump' ? 10 : 30, 'OVER');
				}
				continue;
			}
			if (o.kind === 'ramp') {
				o.hit = true;
				jump(true);
				addStyle(40, 'AIR');
			} else if (o.kind === 'mogul') {
				o.hit = true;
				s.speed *= 0.7;
				s.air = s.airTotal = 0.22;
				s.deusJump = false;
				s.tricks = 0;
				sfx.bump();
			} else if (s.safe <= 0) {
				o.hit = true;
				crash(o.kind === 'boarder' ? 'a snowboarder' : o.kind === 'skier' ? 'another skier' : `a ${o.kind}`);
				break;
			}
		}
	}

	// the Goat
	if (level === 'hard' && !s.won && m >= WIN_AT) {
		s.won = true;
		toast(`${fmt(WIN_AT)} m on hard: you win! Now see how far you get.`, 4000, '#39ff14');
		announce(`${fmt(WIN_AT)} meters on hard: you win! The run goes on.`);
	}
	// Impossible: he comes after a minute at the latest, and nobody outruns this one.
	const doom = level === 'impossible' && s.t >= DOOM_AT;
	const [, goatSpeed, goatGain] = LEVEL[level].goat;
	if (!s.goat && (m >= goatAt() || doom)) {
		s.goat = { y: s.y - GOAT_START_GAP, x: W / 2, speed: goatSpeed, born: s.t };
		s.banner = { str: 'THE GOAT IS COMING', until: s.t + 2.5 };
		bleat(0.3);
		announce('The Goat is chasing you down the hill. Go straight and tuck to outrun him.');
		updateText(true);
	}
	if (s.goat && !s.caught) {
		const g = s.goat;
		const gdt = dt * (slow ? GOAT_SLOW : 1) * soda.world(); // the Goat's own clock
		g.speed = doom ? Math.max(420, g.speed) : g.speed + goatGain * gdt;
		g.y += g.speed * gdt;
		const swerve = doom ? 500 : soda.is('Sour Face') ? 30 : 70;
		g.x += clamp(s.x - g.x, -swerve * gdt, swerve * gdt);
		const gap = s.y - g.y;
		if (!s.goatWarned && gap < SKIER_Y) {
			s.goatWarned = true;
			bleat(0.35);
		}
		if (gap <= 4 && Math.abs(g.x - s.x) < 12 && s.gold && !s.swatted && !invulnerable()) {
			// The Golden Paddle of Shenron: all the way back up the hill, once.
			s.swatted = true;
			g.y = s.y - 260;
			g.speed = Math.max(goatSpeed, g.speed * 0.6);
			s.goatWarned = false;
			bleat(0.45);
			s.popups.push({ str: 'SWAT', x: s.x, y: s.y - 30, until: s.t + 1.4, color: PADDLE_GOLD });
			announce('You swatted the Goat away with the Golden Paddle. It will not work twice.');
		} else if (gap <= 4 && Math.abs(g.x - s.x) < 12 && (invulnerable() || soda.once('Big Burp', 'Even the Goat steps back.') || takeExtraLife())) {
			// Protected: he bounces off you, stunned, and has to start over from further back.
			g.y = s.y - 120;
			g.speed = Math.max(goatSpeed, g.speed * 0.75);
			s.goatWarned = false;
			bleat(0.3);
			s.popups.push({ str: 'BOING', x: s.x, y: s.y - 30, until: s.t + 1, color: DEUS_GOLD });
			announce('The Goat bounced off you.');
		} else if (gap <= 4 && Math.abs(g.x - s.x) < 12) {
			s.caught = true;
			s.speed = 0;
			s.down = 9;
			s.overAt = s.t + 0.8;
			sfx.crash();
			bleat(0.45);
			announce('The Goat caught you.');
		} else if (gap < -10) {
			// he overshot sideways; he just turns around and comes back up behind you
			g.y = s.y - 30;
			g.speed *= 0.8;
		}
	}

	s.popups = s.popups.filter((p) => p.until > s.t);

	if (s.overAt && s.t >= s.overAt) gameOver();
}

// ---------- drawing ----------

const sy = (worldY) => worldY - s.y + SKIER_Y; // world y to screen y

function drawSnow() {
	rect(0, 0, W, H, C.snow);
	// fixed speckles that scroll with the slope
	const off = s ? s.y : 0;
	for (let i = 0; i < 70; i++) {
		const x = (i * 97) % W;
		const y = (((i * 53 + i * i * 7) % 400) - (off % 400) + 400) % 400;
		if (y < H) rect(x, y, i % 3 ? 1 : 2, 1, i % 4 ? C.shade : C.shade2);
	}
}

function drawSkis(x, y, heading, color = C.yellow) {
	const a = HEADINGS[heading];
	const dx = Math.sin(a);
	const dy = Math.cos(a);
	const px = dy; // perpendicular
	const py = -dx;
	for (const off of [-1.6, 1.6]) {
		const cx = x + px * off;
		const cy = y + py * off;
		line(cx - dx * 4, cy - dy * 4, cx + dx * 6, cy + dy * 6, color);
	}
}

function drawPlayer() {
	const x = third(s.x);
	const y = SKIER_Y;
	if (s.down > 0 || s.caught) {
		sprite(DOWN, BODY_COLORS, x - 8, y - 6);
		if (s.down > 0 && Math.floor(s.t * 6) % 2) {
			rect(x - 6, y - 12, 1, 1, C.yellow);
			rect(x + 4, y - 14, 1, 1, C.pink);
			rect(x - 1, y - 16, 1, 1, C.cyan);
		}
		return;
	}
	// a soft blink while safe after a crash (well under 3 per second)
	if (s.safe > 0 && Math.floor(s.t * 5) % 2) ctx.globalAlpha = 0.45;
	let lift = 0;
	if (s.air > 0) {
		const u = 1 - s.air / s.airTotal;
		lift = Math.round(Math.sin(u * Math.PI) * (s.big ? 14 : 7) * (s.deusJump ? DEUS_LIFT : 1));
		rect(x - 5, y, 10, 2, C.shade2); // shadow on the snow
	}
	const heading = s.air > 0 && s.spin ? (((s.heading + Math.floor((1 - s.air / s.airTotal) * 4) * Math.sign(s.spin) * 2) % 7) + 7) % 7 : s.heading;
	drawSkis(x, y - lift, heading);
	const art = s.tucking ? TUCK : BODY;
	const lean = heading < 3 ? -1 : heading > 3 ? 1 : 0;
	sprite(art, BODY_COLORS, x - 4 + lean, y - art.length - lift + 1);
	ctx.globalAlpha = 1;
}

function drawObject(o) {
	const y = sy(o.y);
	if (y < -30 || y > H + 30) return;
	if (o.kind === 'gate') {
		const l = o.x - o.gap / 2;
		const r = o.x + o.gap / 2;
		sprite(FLAG, { f: o.done ? C.gray : C.pink, p: C.dark }, l - 1, y - 8);
		sprite(FLAG, { f: o.done ? C.gray : C.cyan, p: C.dark }, r - 1, y - 8);
		return;
	}
	const k = KINDS[o.kind];
	if (o.kind === 'skier') {
		const h = o.vx < 0 ? 1 : 5;
		drawSkis(o.x, y, h, C.pink);
		sprite(BODY, NPC_COLORS, o.x - 4, y - BODY.length + 1);
		return;
	}
	const art = k.art;
	const flip = o.kind === 'boarder' && o.vx < 0;
	sprite(art, k.colors, o.x - art[0].length / 2, y - art.length + 1, flip);
}

function drawTracks() {
	ctx.fillStyle = C.shade2;
	for (let i = 1; i < s.tracks.length; i++) {
		const a = s.tracks[i - 1];
		const b = s.tracks[i];
		if (a.gap || b.gap) continue;
		const ya = sy(a.y);
		const yb = sy(b.y);
		for (const off of [-1.6, 1.6]) {
			const ang = HEADINGS[b.h];
			const ox = Math.cos(ang) * off;
			line(a.x + ox, ya, b.x + ox, yb, C.shade2);
		}
	}
}

function drawGoat() {
	const g = s.goat;
	if (!g) return;
	const y = sy(g.y);
	if (y < -4) {
		// off screen: a little warning arrow at the top
		if (Math.floor(s.t * 2.5) % 2) {
			const x = Math.round(g.x);
			rect(x - 3, 12, 7, 1, C.red);
			rect(x - 2, 13, 5, 1, C.red);
			rect(x - 1, 14, 3, 1, C.red);
			rect(x, 15, 1, 1, C.red);
		}
		return;
	}
	const x = third(g.x);
	drawGoatAt(x, y, s.t);
}

// Twice the size of everything else on the slope: he's big. (x, y) = his chin.
function drawGoatAt(x, y, t) {
	const legs = Math.floor(t * 10) % 2;
	sprite(GOAT_BODY[legs], GOAT_COLORS, x - 14, y - 36, false, 2);
	sprite(GOAT_HEAD, GOAT_COLORS, x - 16, y - 26, false, 2);
	// flames rising from the eyes; the shape flickers at 5 Hz (not a strobe)
	const f = Math.floor(t * 5) % 2;
	for (const ex of [x - 8, x + 4]) {
		rect(ex, y - 18, 4, 2, C.orange);
		rect(ex + (f ? 0 : 2), y - 20, 2, 2, C.yellow);
		rect(ex + (f ? 2 : 0), y - 22, 2, 2, C.orange);
		rect(ex + 1, y - 24 + f * 2, 2, 2, C.red);
		rect(ex + (f ? 0 : 2), y - 27 + f, 2, 2, C.orange);
	}
}

// Night: everything goes dark, except a small pool of light around you, in four
// rough steps. The cone of an oncoming headlamp is drawn on top (drawLamp).
const dark = document.createElement('canvas');
dark.width = W * 2;
dark.height = H * 2;
{
	const d = /** @type {CanvasRenderingContext2D} */ (dark.getContext('2d'));
	const img = d.createImageData(W * 2, H * 2);
	for (let y = 0; y < H * 2; y++) {
		for (let x = 0; x < W * 2; x++) {
			// Longer ahead of you (down) than behind.
			const dy = y - H;
			const r = Math.hypot(x - W, dy > 0 ? dy * 0.72 : dy * 1.3) + ((x + y) % 2) * 3;
			const a = r < 26 ? 0.3 : r < 40 ? 0.55 : r < 54 ? 0.78 : 0.94;
			img.data.set([8, 10, 38, Math.round(a * 255)], (y * W * 2 + x) * 4);
		}
	}
	d.putImageData(img, 0, 0);
}
function drawNight(x, y) {
	ctx.drawImage(dark, third(x) - W, third(y) - H);
}

/** Another skier's headlamp: a cone down the slope, and the skier in its glow. */
function drawLamp(o) {
	const y = third(sy(o.y));
	if (y < -30 || y > H + 30) return;
	const x = third(o.x);
	const lean = o.vx < 0 ? -1 : 1;
	for (let i = 0; i < 26; i += 2) {
		ctx.fillStyle = `rgba(255, 247, 178, ${0.5 - i * 0.017})`;
		ctx.fillRect(third(x + lean * i * 0.6 - 2 - i * 0.35), y - 6 + i, Math.round(5 + i * 0.7), 2);
	}
	ctx.globalAlpha = 0.6;
	drawObject(o);
	ctx.globalAlpha = 1;
	rect(x - 1, y - (o.kind === 'boarder' ? 6 : 8), 2, 2, '#FFFFFF');
}

/** The Goat needs no headlamp. */
function drawEyes(g) {
	const y = third(sy(g.y));
	if (y < 0) return;
	const f = Math.floor(s.t * 5) % 2;
	for (const ex of [third(g.x) - 8, third(g.x) + 4]) {
		rect(ex, y - 18, 4, 3, C.red);
		rect(ex, y - 20, 4, 2, C.orange);
		rect(ex + (f ? 0 : 2), y - 22, 2, 2, C.yellow);
		rect(ex + (f ? 2 : 0), y - 25, 2, 3, C.orange);
	}
}

function drawHud() {
	rect(0, 0, W, 10, C.black);
	text(`${fmt(meters())}M`, 3, 3, C.cyan, 1, null);
	const pts = `${fmt(score())} PTS`;
	text(pts, (W - textWidth(pts)) / 2, 3, C.yellow, 1, null);
	if (deusActive()) {
		// Deus Mode: crashes without end
		deusPixels(DEUS_INF, W - 12, 3, DEUS_GOLD);
		drawDeusBadge(4, 14);
	}
	if (bulletTimeActive()) drawSlowBadge(ctx, W - 3 - slowBadgeWidth(), 14);
	if (s.gold && !s.swatted) drawPaddle(ctx, 4, 24);
	for (let i = 0; i < crashesAllowed() && !deusActive(); i++) {
		const used = i < s.crashes;
		const cx = W - 8 - i * 8;
		rect(cx, 3, 5, 5, used ? C.dark : C.pink);
		if (used) {
			rect(cx + 1, 4, 1, 1, C.black);
			rect(cx + 3, 6, 1, 1, C.black);
		}
	}
	if (s.goat) {
		const gap = Math.max(0, Math.round((s.y - s.goat.y) / PX_PER_M));
		rect(0, H - 10, W, 10, C.black);
		text(`GOAT ${gap}M BEHIND`, 3, H - 7, C.red, 1, null);
	} else if (meters() > goatAt() - 300) {
		rect(0, H - 10, W, 10, C.black);
		text(`GOAT IN ${goatAt() - meters()}M`, 3, H - 7, C.orange, 1, null);
	}
}

function render() {
	drawSnow();
	if (!s) {
		drawIdle();
		return;
	}
	drawTracks();
	// draw objects above the skier's line first, then the skier, then the rest (simple depth)
	const sorted = s.objects.slice().sort((a, b) => a.y - b.y);
	let drewPlayer = false;
	for (const o of sorted) {
		if (!drewPlayer && o.y > s.y) {
			drawPlayer();
			drewPlayer = true;
		}
		drawObject(o);
	}
	if (!drewPlayer) drawPlayer();
	drawGoat();
	if (LEVEL[level].night) {
		drawNight(s.x, SKIER_Y);
		if (LEVEL[level].lamps) for (const o of s.objects) if (o.kind === 'skier' || o.kind === 'boarder') drawLamp(o);
		if (s.goat) drawEyes(s.goat);
	}
	for (const p of s.popups) text(p.str, clamp(p.x - textWidth(p.str) / 2, 2, W - 2 - textWidth(p.str)), sy(p.y) - 8, p.color, 1, C.white);
	if (soda.is('Sharp Eyes'))
		for (const o of s.objects) {
			// What comes up from below the edge: an arrow where it is.
			const kind = KINDS[o.kind];
			if (sy(o.y) < H || sy(o.y) > H + 55) continue;
			for (let i = 0; i < 3; i++) rect(o.x - i, H - 15 + i, 1 + 2 * i, 1, kind && o.kind !== 'ramp' ? C.red : C.indigo);
		}
	drawHud();
	if (s.banner && s.t < s.banner.until) {
		rect(0, H / 2 - 6, W, 18, C.black);
		centerText(s.banner.str, H / 2, C.red, 1, null);
	}
}

function drawIdle() {
	sprite(TREE, TREE_COLORS, 30, 70);
	sprite(TREE, TREE_COLORS, 190, 84);
	sprite(TREE, TREE_COLORS, 205, 60);
	sprite(ROCK, ROCK_COLORS, 60, 120);
	sprite(RAMP, RAMP_COLORS, 160, 130);
	sprite(FLAG, { f: C.pink, p: C.dark }, 96, 100);
	sprite(FLAG, { f: C.cyan, p: C.dark }, 136, 100);
	drawSkis(W / 2, 120, 4);
	sprite(BODY, BODY_COLORS, W / 2 - 4 + 1, 120 - BODY.length + 1);
	drawGoatAt(W / 2, 282, 0);
	if (LEVEL[level].night) drawNight(W / 2, 120);
	centerText('GOAT SLALOM', 38, C.indigo, 2, C.pink);
	centerText(`AT ${goatAt()}M HE COMES`, 296, C.red, 1, null);
}

// ---------- text mirror ----------

let lastText = 0;
function updateText(force = false) {
	const now = performance.now();
	if (!force && now - lastText < 250) return;
	lastText = now;
	scoreEl.textContent = fmt(s ? score() : 0);
	distEl.textContent = `${fmt(s ? meters() : 0)} m`;
	crashEl.textContent = `${s ? s.crashes : 0} / ${crashesAllowed()}` + (s && deusActive() ? ' (Deus Mode: crashes do not count)' : '');
	if (!s || !s.goat) goatEl.textContent = s ? `in ${fmt(Math.max(0, goatAt() - meters()))} m` : `at ${fmt(goatAt())} m`;
	else goatEl.textContent = `${fmt(Math.max(0, (s.y - s.goat.y) / PX_PER_M))} m behind you`;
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

function recordScore(pts, deus = false, slow = false) {
	scores = loadScores();
	scores.push({ score: pts, at: Date.now(), level, ...(deus && { deus: true }), ...(slow && { slow: true }), ...(s.gold && { gold: true }), ...soda.mark() });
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
		announce(
			on
				? 'Deus Mode active: crashes do not count, you jump over trees, and the Goat cannot catch you.'
				: `Deus Mode is over. ${crashesAllowed() - s.crashes} ${crashesAllowed() - s.crashes === 1 ? 'crash' : 'crashes'} left.`,
		);
	}
	if (state === 'paused') render();
});

// Bullet Time switched on or off (the cheat, its timer, or another tab).
onBulletTimeChange((on) => {
	if (state === 'running' || state === 'paused') {
		if (on) s.slow = true;
		announce(on ? 'Bullet time: the Goat and the other skiers move in slow motion.' : bulletTimePaused() ? 'Bullet time is on hold.' : 'Bullet time is over. Full speed again.');
	}
	if (state === 'paused') render();
});

// ---------- boot: one still frame, no idle animation ----------

renderScores();
render();
updateText(true);

if (import.meta.env.DEV && new URLSearchParams(location.search).has('debug')) {
	// Test hook, only with ?debug in the URL.
	window.gcsDebug = {
		get state() {
			return state;
		},
		get run() {
			return s;
		},
		keys,
		crash,
		jump,
		turn,
		addStyle,
		update,
		get level() {
			return level;
		},
		KINDS,
		HEADINGS,
		HEADING_SPEED,
	};
}
