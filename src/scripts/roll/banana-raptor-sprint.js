import { vault } from '../../lib/vault.js';
import { summonGoat } from './goat.js';
import { goatComes, playClock } from './goat-time.js';
import { DOOM_AT, bestOn, helpFor, keepPerLevel, levelMark, levelPicker, toShow } from './levels.js';
import { hidePrize, runDropped, runEnded } from './prize.js';
import { canMark } from './drinks.js';
import { bringIntoView, wireTouchPause } from './touch.js';
import { holdQuiet, releaseQuiet } from '../secrets/fx.js';
import { toast } from '../secrets/fx.js';
import { bulletTimePaused } from '../../lib/bullet-time.js';
import { drawSlowBadge, slowMark } from './slow-mark.js';
import { PADDLE_GOLD, drawPaddle, paddleMark } from './golden-paddle.js';
import { CANDY_BUFF, COLA_BUFF } from '../../lib/soda.js';
import { noteGameEnded, noteGamePlayed } from '../../lib/achievements.js';
import { fine, inBetween, third } from './in-between.js';

// The level of this run (between runs: the one picked). On impossible, no help works.
let level = 'medium';
const { deusActive, onDeusChange, invulnerable, shieldActive, bulletTimeActive, onBulletTimeChange, lifeLost, takeExtraLife, goldenPaddle, soda } = helpFor(() => level, 'banana-raptor-sprint');

let goatTimer = 0;
/*
	Banana Raptor Sprint: a tiny endless runner on a 320x180 canvas that CSS scales up
	with chunky pixels. The runner stays put; the world scrolls right to left.

	- Fixed 60 Hz simulation step, so speed doesn't depend on the monitor's refresh rate.
	- Velociraptors arrive on a fixed schedule: every RAPTOR_EVERY seconds of survival
	  (world time: in Bullet Time the world's clock, s.wt, runs slow).
	- Best scores live in localStorage (the site forgets everything 30 days after the last visit, see src/components/Keep.astro), nowhere else.
*/

const W = 320;
const H = 180;
const GROUND = 156; // y of the floor surface (runner's feet)
const STEP = 1 / 60;

/*
	The levels. speed: at the start, gained per second alive, and the most (px per
	second). hurt: damage multiplier. fruit: distance between fruit trees, ×.
	from: how early the later obstacles show up, × the times in the pools below.
	boss: first and then every, in seconds (10 s away from the velociraptors).
	Medium is the game as it was before there were levels, plus the new obstacles.
*/
const LEVEL = {
	easy: { speed: [85, 2.2, 230], hurt: 0.6, fruit: 0.65, from: 1.5, boss: [150, 40] },
	medium: { speed: [100, 3.4, 310], hurt: 1, fruit: 1, from: 1, boss: [90, 40] },
	hard: { speed: [118, 3.8, 330], hurt: 1.15, fruit: 1, from: 0.5, boss: [50, 40] },
	impossible: { speed: [150, 5, 420], hurt: 1, fruit: 1.5, from: 0, boss: [30, 20] },
};
const WIN_AT = 5 * 60; // seconds on hard that count as a win

const GRAVITY = 700;
const JUMP_V = -230;
const DOUBLE_V = -210;
const DOUBLE_WINDOW = 0.5; // seconds after the first jump in which a second press double jumps
const JUMP_BUFFER = 0.1; // a press just before landing still counts

const RAPTOR_EVERY = 20; // velociraptors at 20 s, 40 s, 60 s, ...
const RAPTOR_EXTRA = 120; // how much faster than the scrolling ground they run
const RAPTOR_WARN = 1.2;
const BOSS_CROUCH = 1.2; // seconds the alien crouches at the edge before it launches itself

const MAX_HEALTH = 100;
const SCORE_KEY = 'banana-raptor-sprint.scores';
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
};

// ---------- DOM ----------

const game = document.getElementById('brs-game');
const canvas = document.getElementById('brs-canvas');
const ctx = canvas.getContext('2d');
fine(canvas);
const startOverlay = document.getElementById('brs-start');
const pausedOverlay = document.getElementById('brs-paused');
const overOverlay = document.getElementById('brs-over');
const startButton = document.getElementById('brs-start-button');
const resumeButton = document.getElementById('brs-resume-button');
const restartButton = document.getElementById('brs-restart-button');
const againButton = document.getElementById('brs-again-button');
const overTitle = document.getElementById('brs-over-title');
const resultEl = document.getElementById('brs-result');
const healthEl = document.getElementById('brs-health');
const healthMaxEl = document.getElementById('brs-health-max');
const timeEl = document.getElementById('brs-time');
const liveEl = document.getElementById('brs-live');
const scoreList = document.getElementById('brs-score-list');
const scoreEmpty = document.getElementById('brs-score-empty');

const motionIsOff = () => document.documentElement.classList.contains('motion-off');

// ---------- helpers ----------

const rand = (min, max) => min + Math.random() * (max - min);
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const smooth = (x) => x * x * (3 - 2 * x);

// ---------- Bullet Time (the bullettime cheat, see src/lib/bullet-time.js) ----------
// The raptor's own run IS the world scroll, so Bullet Time slows the scroll:
// obstacles, velociraptors, birds and fruit trees all come at SLOW speed (and
// the bird clock ticks at SLOW too, so they don't bunch up). The runner's jump
// (gravity, jump speed, double-jump window) and legs stay at full speed, and the
// score still counts real seconds: you get more time to read and clear each
// obstacle. Checked live every step. A run that had it on at any moment is saved
// with slow: true and a ⏱ in "Best scores".
const SLOW = 0.55;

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

// 3x5 pixel font for the HUD and the little +5 / -12 popups.
const FONT = {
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
	'.': ['0', '0', '0', '0', '1'],
	'+': ['000', '010', '111', '010', '000'],
	'-': ['000', '000', '111', '000', '000'],
	'!': ['1', '1', '1', '0', '1'],
	H: ['101', '101', '111', '101', '101'],
	P: ['110', '101', '110', '100', '100'],
	' ': ['00', '00', '00', '00', '00'],
};

function textWidth(str, scale = 1) {
	let w = 0;
	for (const ch of str) w += ((FONT[ch] || FONT[' '])[0].length + 1) * scale;
	return w - scale;
}

function text(str, x, y, color, scale = 1, shadow = C.screen) {
	const draw = (ox, oy, col) => {
		let cx = Math.round(x) + ox;
		ctx.fillStyle = col;
		for (const ch of str) {
			const g = FONT[ch] || FONT[' '];
			for (let gy = 0; gy < 5; gy++) {
				for (let gx = 0; gx < g[gy].length; gx++) {
					if (g[gy][gx] === '1') ctx.fillRect(cx + gx * scale, Math.round(y) + oy + gy * scale, scale, scale);
				}
			}
			cx += (g[0].length + 1) * scale;
		}
	};
	if (shadow) draw(1, 1, shadow);
	draw(0, 0, color);
}

// ---------- sprites ----------

const RUNNER_COLORS = { c: C.cyan, s: '#FFC89A', e: C.screen, t: C.pink, p: C.periwinkle, b: C.white };
const RUNNER_HURT = { c: C.red, s: C.red, e: C.white, t: C.red, p: C.red, b: C.red };
const RUNNER_TOP = [
	'...cccc...',
	'..cccccc..',
	'..cccccccc',
	'..sssse...',
	'..sssss...',
	'...ss.....',
];
const RUNNER_FRAMES = [
	[...RUNNER_TOP, '..tttt....', '.ttttts...', 's.tttt....', '..pppp....', '..pp.pp...', '.pp...pp..', '.p.....p..', 'bb.....bb.'],
	[...RUNNER_TOP, '..tttt....', '..tttt....', '..ttts....', '..pppp....', '..ppp.....', '...pp.....', '...pp.....', '...bbb....'],
];
const RUNNER_JUMP = [...RUNNER_TOP, '.ttttts...', 's.tttt....', '..tttt....', '..pppp....', '.ppppp....', 'pp..pp....', 'bb..bb....', '..........'];

// Obstacles, from least to most damaging. All face left, toward the runner.
const TYPES = {
	rock: {
		dmg: 3,
		extra: 0,
		frames: [['..gggg..', '.gggGgg.', 'gggggGgg', 'gGgggggg', 'gggggggg']],
		colors: { g: C.gray, G: '#6B6B7B' },
	},
	bird: {
		dmg: 6,
		extra: 30,
		frames: [
			['..w...w..', '...w.w...', 'oebbbbb..', '.bbbbbbbb', '...bbbb..'],
			['.........', '.........', 'oebbbbb..', '.bbbbbbbb', '..ww.ww..'],
		],
		colors: { w: C.white, b: C.yellow, o: C.orange, e: C.screen },
	},
	// Faster than anything but a raptor; dives at you from above.
	falcon: {
		dmg: 14,
		extra: 115,
		frames: [
			['w.........', '.ss.......', 'oessssss..', '.sssssssss', '....ss....'],
			['..........', '..........', 'oessssss..', '.sssssssss', '...ss.ss..'],
		],
		colors: { w: C.white, s: C.periwinkle, o: C.yellow, e: C.screen },
	},
	// Big and heavy: slower than a falcon, but it hurts.
	eagle: {
		dmg: 28,
		extra: 55,
		frames: [
			['.....bbb.......', '....bbbbb......', 'ywwbbbbbbbbbb..', '.wwbbbbbbbbbbbb', '....bbbbbbb.bb.', '.....bbbb......', '.......ww......'],
			['...............', '...............', 'ywwbbbbbbbbbb..', '.wwbbbbbbbbbbbb', '...bbbbbbbbb...', '..bbb.....bbb..', '...............'],
		],
		colors: { y: C.yellow, w: C.white, b: '#8B5A2B' },
	},
	chicken: {
		dmg: 9,
		extra: 12,
		frames: [
			['..rr.....', '.rwww....', 'oewww....', '.wwww....', '..www.ww.', '..wwwwwww', '..wwwwwww', '...wwwww.', '....y.y..', '...yy.yy.'],
			['..rr.....', '.rwww....', 'oewww....', '.wwww....', '..www.ww.', '..wwwwwww', '..wwwwwww', '...wwwww.', '.....y...', '....yyy..'],
		],
		colors: { r: C.red, w: C.white, o: C.orange, e: C.screen, y: C.orange },
	},
	cat: {
		dmg: 12,
		extra: 0,
		frames: [
			['k.k.........', 'kkk........k', 'eke.......k.', 'kkkkkkkkkk..', '.kkkkkkkkk..', '.kkkkkkkkk..', '.k.k...k.k..', '.k.k...k.k..'],
			['k.k.........', 'kkk.........', 'eke.......kk', 'kkkkkkkkkk..', '.kkkkkkkkk..', '.kkkkkkkkk..', '.k.k...k.k..', '.k.k...k.k..'],
		],
		colors: { k: '#FFAA01', e: C.green },
	},
	dog: {
		dmg: 16,
		extra: 20,
		frames: [
			['.aa...........', 'dddd..........', 'nedd.........t', 'dddd........t.', '..dddddddddd..', '..dddddddddd..', '..dddddddddd..', '..d.d....d.d..', '..d.d....d.d..', '.dd.dd..dd.dd.'],
			['.aa...........', 'dddd..........', 'nedd..........', 'dddd.........t', '..dddddddddd..', '..dddddddddd..', '..dddddddddd..', '...dd....dd...', '...dd....dd...', '..dd.d..dd.d..'],
		],
		colors: { d: '#D9A066', a: '#8B5A2B', n: C.screen, e: C.screen, t: '#D9A066' },
	},
	fence: { dmg: 20, extra: 0, w: 16, h: 14, draw: drawFence },
	car: { dmg: 30, extra: 25, w: 28, h: 14, draw: drawCar },
	boulder: { dmg: 40, extra: 15, w: 18, h: 18, draw: drawBoulder },
	bus: { dmg: 40, extra: 30, w: 46, h: 22, draw: drawBus },
	jaguar: {
		dmg: 32,
		extra: 95,
		frames: [
			['..a..............', '.yyyy...........y', 'neyyy..........y.', 'wyyyyyyoyyoyyyy..', '..yyoyyyoyyoyyy..', '..yyyyoyyoyyyyy..', '.yy..yy....yy.yy.', 'yy.....y..yy...yy'],
			['..a..............', '.yyyy.........yy.', 'neyyy........y...', 'wyyyyyyoyyoyyyy..', '..yyoyyyoyyoyyy..', '..yyyyoyyoyyyyy..', '....yyy...yyy....', '.....yy....yy....'],
		],
		colors: { y: '#FFB02E', o: '#4A2508', a: '#4A2508', n: C.screen, e: C.green, w: C.white },
	},
	hulk: { dmg: 45, extra: 25, w: 24, h: 30, draw: drawHulk },
	wizard: {
		dmg: 15,
		extra: 0,
		frames: [
			['.....i......', '....iii.....', '....iyi.....', '...iiiii....', '..iiiiiii...', '....sse.....', '...wwws.....', '..wwwwii....', 'o.wwwiiii...', 'bssiiiiii...', 'b..iiiiii...', 'b..iiyiii...', 'b..iiiiii...', 'b.iiiiiiii..', 'b.iiiiiiii..', 'b.iiiiiiiii.'],
		],
		colors: { i: C.indigo, y: C.yellow, s: '#FFC89A', e: C.screen, w: C.white, b: '#8B5A2B', o: C.orange },
	},
	fireball: {
		dmg: 25,
		extra: 130,
		frames: [
			['..rrr.......', '.royyrr.r...', 'rywwyyorr.r.', 'rywwyyoorr..', '.royyrr..r..', '..rrr.......'],
			['..rrr.......', '.royyrrr..r.', 'rywwyyoor...', 'rywwyyorrr.r', '.royyrr.....', '..rrr..r....'],
		],
		colors: { r: C.red, o: C.orange, y: C.yellow, w: C.white },
	},
	// The boss: crouches at the edge of the screen, then launches itself.
	alien: { dmg: 60, extra: 300, w: 30, h: 15, draw: drawAlien },
	raptor: {
		dmg: 50,
		extra: RAPTOR_EXTRA,
		frames: [
			['..ggggg...............', '.gegggggg.............', 'ggggggggg.............', 'wgwgggg...............', '....gggg..............', '.....gggg.............', '.....ggggggggg........', '....gggggggggggg......', '....c.gggggggggggggg..', '......gggggggggg.ggggg', '.......ggggggg......gg', '........gg..gg........', '.......gg....gg.......', '......gg......gg......', '....kkk......kkk......'],
			['..ggggg...............', '.gegggggg.............', 'ggggggggg.............', 'wgwgggg...............', '....gggg..............', '.....gggg.............', '.....ggggggggg........', '....gggggggggggg......', '....c.gggggggggggggg..', '......gggggggggg.ggggg', '.......ggggggg......gg', '........ggggg.........', '.........ggg..........', '........gg.gg.........', '.......kkk.kkk........'],
		],
		colors: { g: C.green, e: C.red, w: C.white, c: C.white, k: C.white },
	},
};

for (const t of Object.values(TYPES)) {
	if (t.frames) {
		t.w = Math.max(...t.frames[0].map((r) => r.length));
		t.h = t.frames[0].length;
	}
}

// Regular obstacles; harder ones join the mix as time goes on.
// Ground obstacles: [type, weight, joins at (s)]. Flyers come from their own spawner.
const GROUND_POOL = [
	['rock', 3, 0],
	['chicken', 3, 0],
	['cat', 3, 0],
	['dog', 3, 8],
	['fence', 2, 8],
	['car', 2, 20],
	['boulder', 2, 28],
	['bus', 2, 38],
	['jaguar', 2, 46],
	['hulk', 2, 56],
	['wizard', 2, 66],
];
// Flyers: [type, weight, joins at (s)].
const SKY_POOL = [
	['bird', 6, 0],
	['falcon', 3, 10],
	['eagle', 2, 22],
];
const FLYERS = new Set(['bird', 'falcon', 'eagle']);

function weighted(pool, t) {
	const open = pool.filter(([, , at]) => t >= at * LEVEL[level].from);
	let n = Math.random() * open.reduce((sum, [, w]) => sum + w, 0);
	for (const [type, w] of open) if ((n -= w) < 0) return type;
	return open[0][0];
}

function drawFence(o) {
	const x = third(o.x);
	const y = third(o.y);
	for (const px of [1, 5, 9, 13]) {
		rect(x + px, y + 1, 2, 13, C.white);
		rect(x + px, y, 2, 1, C.gray);
	}
	rect(x, y + 4, 16, 2, C.white);
	rect(x, y + 9, 16, 2, C.white);
	rect(x, y + 6, 16, 1, C.gray);
	rect(x, y + 11, 16, 1, C.gray);
}

function drawCar(o) {
	const x = third(o.x);
	const y = third(o.y);
	rect(x + 7, y, 14, 2, C.pink);
	rect(x + 5, y + 2, 18, 4, C.pink);
	rect(x + 7, y + 2, 6, 3, C.cyan);
	rect(x + 15, y + 2, 6, 3, C.cyan);
	rect(x, y + 6, 28, 5, C.pink);
	rect(x, y + 7, 2, 2, C.yellow); // headlight, facing the runner
	rect(x + 26, y + 7, 2, 2, C.red);
	rect(x + 2, y + 10, 24, 1, '#B02AA6');
	for (const wx of [3, 19]) {
		rect(wx + x, y + 10, 6, 4, '#1A1A22');
		rect(wx + x + 1, y + 9, 4, 1, '#1A1A22');
		rect(wx + x + 2, y + 11, 2, 2, C.gray);
	}
}

function drawBus(o) {
	const x = third(o.x);
	const y = third(o.y);
	rect(x + 1, y, 44, 1, '#C98A00');
	rect(x, y + 1, 46, 17, C.orange);
	rect(x, y + 11, 46, 2, C.screen); // the stripe
	for (let i = 0; i < 5; i++) rect(x + 8 + i * 7, y + 4, 5, 5, C.cyan);
	rect(x + 1, y + 3, 4, 7, C.cyan); // windshield, facing the runner
	rect(x, y + 14, 2, 2, C.yellow);
	rect(x + 44, y + 14, 2, 2, C.red);
	for (const wx of [6, 33]) {
		rect(x + wx, y + 15, 8, 7, '#1A1A22');
		rect(x + wx + 3, y + 18, 2, 2, C.gray);
	}
}

// Big, green, angry, and out of shirts.
function drawHulk(o) {
	const x = third(o.x);
	const y = third(o.y);
	const step = Math.floor((s.dist + o.x) / 26) % 2;
	const [skin, dark, shorts] = ['#3FA34D', '#256B31', '#7B2FBF'];
	rect(x + 7, y, 9, 3, '#14351A'); // hair
	rect(x + 6, y + 2, 9, 6, skin);
	rect(x + 6, y + 4, 4, 1, '#14351A'); // one eyebrow does it
	rect(x + 7, y + 5, 1, 1, C.white);
	rect(x + 7, y + 7, 4, 1, C.white); // teeth
	rect(x + 2, y + 8, 20, 6, skin);
	rect(x + 5, y + 14, 14, 4, skin);
	rect(x + 8, y + 10, 1, 4, dark);
	rect(x + 5, y + 13, 14, 1, dark);
	// fists: one up, one down, then the other way around
	rect(x, y + (step ? 4 : 10), 5, 7, skin);
	rect(x - 1, y + (step ? 1 : 16), 6, 5, dark);
	rect(x + 19, y + (step ? 10 : 6), 5, 8, skin);
	rect(x + 19, y + (step ? 17 : 3), 6, 5, dark);
	rect(x + 5, y + 18, 14, 5, shorts);
	rect(x + (step ? 3 : 6), y + 22, 6, 6, shorts);
	rect(x + (step ? 15 : 12), y + 22, 6, 6, shorts);
	rect(x + (step ? 1 : 5), y + 28, 7, 2, skin);
	rect(x + (step ? 14 : 11), y + 28, 7, 2, skin);
}

// All black, a long smooth head, no eyes, teeth, and a tail with a blade.
const ALIEN_CROUCH = ['.........hhhhhhh..............', '......hhhhhhhhhhhh............', '....hhhhlllllhhhhhh...........', '..hhhhhhhhhhhhhhhh..........e.', '.hhhhhhhhhhhhh.............eh.', 'wwwwhhhhh.hhhhhhh.........hh..', '.rrrr.....hhhhhhhhhh.....hh...', 'wwwhh.....hhhhhhhhhhhh..hh....', '.hhhh...hhhhh.hhhhhhhhhhh.....', '......hhh.hh....hhhhhhhh......', '.....hh..hh......hhh.hhh......', '....hh..hh......hh....hh......', '...hh..hh......hh......hh.....', '..ee..ee.......hhh.....hhh....'];
const ALIEN_LEAP = ['.......hhhhhhhh...............', '....hhhhhhhhhhhhh.............', '..hhhhhllllllhhhhh............', '.hhhhhhhhhhhhhhhhhh..........e', 'wwwwhhhhhhh.hhhhhhhhhh......ee', '.rrrr......hhhhhhhhhhhhh...hh.', 'wwwhh...hhhhhhh.hhhhhhhhhhhh..', '.hhhh.hhhh.hhhh...hhhhhhhhh...', 'eehhhhh..hhhh.......hhhh..hhh.', '....eehhhh............hhhh..ee', '........................hhee..'];
const ALIEN_COLORS = { h: '#0B0B12', l: '#8A8FA6', w: C.white, r: '#7A0014', e: '#8A8FA6' };
function drawAlien(o) {
	const rows = o.crouch > 0 ? ALIEN_CROUCH : ALIEN_LEAP;
	// A thin sickly outline, or it would vanish into the night.
	const glow = { h: '#5E8C3A', l: '#5E8C3A', w: '#5E8C3A', r: '#5E8C3A', e: '#5E8C3A' };
	for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1]]) sprite(rows, glow, o.x + dx, o.y + dy);
	sprite(rows, ALIEN_COLORS, o.x, o.y);
}

function drawBoulder(o) {
	const x = third(o.x);
	const y = third(o.y);
	const r = 8.6;
	// The shading pattern turns as it rolls.
	const spin = Math.floor(o.roll || 0) % 4;
	for (let py = 0; py < 18; py++) {
		for (let px = 0; px < 18; px++) {
			const dx = px - 8.5;
			const dy = py - 8.5;
			const d = Math.hypot(dx, dy);
			if (d > r) continue;
			let color = '#8C8CA0';
			if (dx + dy > 6) color = '#55556A';
			else if (dx + dy < -8) color = '#C4C4D4';
			if ((px + py * 2 + spin) % 7 === 0 && d < r - 2) color = '#55556A';
			ctx.fillStyle = color;
			ctx.fillRect(x + px, y + py, 1, 1);
		}
	}
}

const BANANA = ['...n..', '...yy.', '..yy..', '.yy...', '.yy...', '..yy..', '...yyy'];
const PINEAPPLE = ['..g.g..', '.ggggg.', '..ggg..', '.ooooo.', 'odoodoo', 'ooodooo', 'odoodoo', 'ooodooo', 'odoodoo', '.ooooo.'];
const FRUIT = {
	banana: { rows: BANANA, colors: { n: '#8B5A2B', y: C.yellow }, heal: 5, w: 6, h: 7 },
	pineapple: { rows: PINEAPPLE, colors: { g: C.green, o: '#FFAA01', d: '#B0600A' }, heal: 10, w: 7, h: 10 },
};

// ---------- static background (sky, stars, moon), drawn once ----------

const sky = document.createElement('canvas');
sky.width = W;
sky.height = H;
(function paintSky() {
	const s = sky.getContext('2d');
	const bands = ['#05050C', '#0B0820', '#140D33', '#1F1046', '#33135C'];
	const bandH = GROUND / bands.length;
	for (let y = 0; y < GROUND; y++) {
		const f = y / bandH;
		const i = Math.min(bands.length - 1, Math.floor(f));
		const next = Math.min(bands.length - 1, i + 1);
		// dither the top quarter of each band into the next one
		const into = f - i > 0.75 && (y % 2 === 0);
		for (let x = 0; x < W; x++) {
			s.fillStyle = into && (x + y) % 2 === 0 ? bands[next] : bands[i];
			s.fillRect(x, y, 1, 1);
		}
	}
	let seed = 7;
	const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
	for (let i = 0; i < 60; i++) {
		s.fillStyle = pick(['#FFFFFF', '#9FFFFF', '#FFB3F7']);
		s.fillRect(Math.floor(rnd() * W), Math.floor(rnd() * 100), 1, 1);
	}
	// moon
	s.fillStyle = '#FFF7C2';
	for (let y = -7; y <= 7; y++) {
		for (let x = -7; x <= 7; x++) {
			if (x * x + y * y <= 49 && (x + 3) * (x + 3) + (y - 2) * (y - 2) > 30) s.fillRect(262 + x, 26 + y, 1, 1);
		}
	}
})();

// Distant hills: a periodic height profile, so it tiles.
const HILLS = Array.from({ length: W }, (_, x) => {
	const a = (x / W) * Math.PI * 2;
	return Math.round(22 + 9 * Math.sin(a * 2 + 1) + 6 * Math.sin(a * 5) + 3 * Math.sin(a * 11 + 2));
});

// Background trees, a repeating strip 400 px wide.
const BG_TREES = [];
(function () {
	let x = 0;
	while (x < 400) {
		BG_TREES.push({ x, kind: pick(['pine', 'round', 'pine']), h: Math.round(rand(16, 30)) });
		x += Math.round(rand(18, 40));
	}
})();

const CLOUD = [
	'.....wwww.........',
	'...wwwwwwww..ww...',
	'.wwwwwwwwwwwwwwww.',
	'wwwwwwwwwwwwwwwwww',
	'.ssssssssssssssss.',
];
const CLOUDS = [
	{ x: 20, y: 18 },
	{ x: 120, y: 40 },
	{ x: 210, y: 12 },
	{ x: 300, y: 50 },
];

// ---------- game state ----------

let state = 'idle'; // idle | running | paused | over
// While a run is on, mark the page busy so the random surprises wait.
const clock = playClock(); // time played in this run
function quiet() {
	clock.run(state === 'running');
	soda.run(state === 'running');
	if (state === 'running') holdQuiet('banana-raptor-sprint');
	else releaseQuiet('banana-raptor-sprint');
}
let s; // the current run

// Picked before a run; another one halfway means a new run.
const picker = levelPicker('banana-raptor-sprint', (l) => {
	level = l;
	if (state !== 'idle') return;
	s = newRun();
	render();
	updateText(true);
}, {
	playing: () => state === 'running' || state === 'paused',
	pause: () => state === 'running' && pause(),
	restart,
	resumeButton,
});
level = picker.level;

function newRun() {
	return {
		t: 0,
		extra: 0, // seconds a soda adds to the score, or takes
		safe: 0, // seconds left in which nothing hurts (Second Wind)
		wt: 0, // the world's clock: runs at k in Bullet Time (velociraptors, the quiet around them)
		speed: LEVEL[level].speed[0],
		dist: 0,
		health: level === 'impossible' ? 1 : MAX_HEALTH, // one mistake, and that's it
		maxHealth: level === 'impossible' ? 1 : MAX_HEALTH,
		runner: { x: 44, y: GROUND, vy: 0, onGround: true, jumps: 0, lastJumpAt: -10, phase: 0 },
		bufferedJump: -10,
		obstacles: [],
		trees: [],
		popups: [],
		sinceSpawn: 0,
		nextGap: 240,
		sinceBird: 0,
		nextBird: 2.5,
		sinceTree: 0,
		nextTreeGap: 320,
		nextRaptor: RAPTOR_EVERY,
		nextBoss: LEVEL[level].boss[0],
		quietUntil: 0, // nothing else spawns while the alien crouches
		nextDoom: DOOM_AT,
		won: false, // 5 minutes on hard
		shielded: false, // the shield saved this run: a win needs full health
		told: false, // ... and the player knows
		hurt: 0,
		shake: 0,
		off: { cloud: 0, hill: 0, tree: 0, floor: 0 },
		deus: false, // Deus Mode was on at some point in this run
		slow: false, // Bullet Time was on at some point in this run
		gold: false, // the Golden Paddle of Shenron
		blows: 0, // hits taken with it: it swats away the 1st, 5th, 9th...
		swing: 0, // seconds left of the swing
		swatted: [], // what it hit, flying off
	};
}

s = newRun();
/** The score: the seconds, and what a soda does to them. */
const lasted = () => s.t + s.extra;

function inRaptorQuiet(t) {
	if (t < s.quietUntil) return true;
	// No regular obstacles shortly before and after a velociraptor, so it's always dodgeable.
	// t is world time (s.wt): in Bullet Time everything in the world, velociraptors
	// included, runs slow, so the gap holds in distance, not just in seconds.
	const k = Math.round(t / RAPTOR_EVERY);
	if (k < 1) return false;
	const tr = k * RAPTOR_EVERY;
	return t > tr - 4 && t < tr + 1;
}

function spawnObstacle(type) {
	const def = TYPES[type];
	const o = { type, x: W + 8, y: GROUND - def.h, w: def.w, h: def.h, hit: false, roll: 0 };
	if (type === 'alien') o.crouch = BOSS_CROUCH;
	if (FLYERS.has(type)) {
		// Every flyer picks its own cruise height, dive point and target height:
		// knee height (jump it), head height (stay down), or none (just passing by).
		o.high = rand(28, 80);
		o.low = Math.random() < (soda.is('Sour Face') ? 0.5 : 0.2) ? o.high : pick([GROUND - def.h, GROUND - def.h - 3, GROUND - 24]);
		o.diveAt = type === 'falcon' ? rand(150, 230) : rand(90, 170);
		o.diveLen = type === 'falcon' ? rand(70, 110) : rand(90, 130);
		o.y = o.high;
	}
	s.obstacles.push(o);
	return o;
}

function spawnTree() {
	const tree = { x: W + 30, fruits: [] };
	const count = pick([1, 1, 1, 2]);
	const slots = [-12, 0, 12].sort(() => Math.random() - 0.5).slice(0, count);
	for (const dx of slots) {
		const kind = Math.random() < 0.2 ? 'pineapple' : 'banana';
		// Bananas dangle low (one jump), pineapples sit up in the leaves (double jump).
		const y = kind === 'banana' ? pick([104, 108]) : pick([82, 85]);
		tree.fruits.push({ kind, dx, y, taken: false });
	}
	s.trees.push(tree);
}

function popup(str, x, y, color) {
	s.popups.push({ str, x, y, color, life: 0.9 });
}

// ---------- input ----------

function jump() {
	if (state !== 'running') return;
	const r = s.runner;
	if (r.onGround) {
		r.vy = JUMP_V * (soda.is('Pep') ? 1.06 : soda.is(CANDY_BUFF) ? 1.02 : soda.is(COLA_BUFF) ? 0.95 : 1);
		r.onGround = false;
		r.jumps = 1;
		r.lastJumpAt = s.t;
	} else if (r.jumps === 1 && s.t - r.lastJumpAt <= DOUBLE_WINDOW) {
		r.vy = DOUBLE_V;
		r.jumps = 2;
		r.lastJumpAt = s.t;
	} else if (r.jumps === 2 && deusActive() && s.t - r.lastJumpAt <= DOUBLE_WINDOW) {
		// Deus Mode: a third jump, with the same window after the second one.
		r.vy = DOUBLE_V;
		r.jumps = 3;
		r.lastJumpAt = s.t;
	} else {
		s.bufferedJump = s.t;
	}
}

game.addEventListener('keydown', (e) => {
	if (e.key === ' ' || e.key === 'Spacebar' || e.key === 'ArrowUp') {
		if (state === 'running') {
			e.preventDefault();
			if (!e.repeat) jump();
		} else if (e.target === game) {
			e.preventDefault();
		}
		return;
	}
	if (e.target !== game) return; // let buttons handle their own Enter
	if (e.key === 'Enter' && (state === 'idle' || state === 'over')) {
		e.preventDefault();
		start();
	} else if (e.key === 'Enter' && state === 'paused') {
		e.preventDefault();
		resume();
	} else if ((e.key === 'Escape' || e.key === 'p' || e.key === 'P') && state === 'running') {
		e.preventDefault();
		pause();
	}
});

// If focus wandered to the page body mid-run (e.g. a click outside), keys still work.
document.addEventListener('keydown', (e) => {
	if (state !== 'running' || game.contains(document.activeElement)) return;
	if (document.activeElement && document.activeElement !== document.body) return;
	if (e.key === ' ' || e.key === 'ArrowUp') {
		e.preventDefault();
		if (!e.repeat) jump();
	}
});

game.addEventListener('pointerdown', (e) => {
	if (state !== 'running') return;
	if (e.button !== undefined && e.button !== 0) return;
	e.preventDefault();
	game.focus({ preventScroll: true });
	jump();
});

startButton.addEventListener('click', start);

async function copyText(str) {
	try {
		await navigator.clipboard.writeText(str);
	} catch {
		// Older or stricter browsers: the classic hidden-textarea copy.
		const area = document.createElement('textarea');
		area.value = str;
		area.setAttribute('readonly', '');
		area.style.cssText = 'position:fixed;left:-9999px';
		document.body.append(area);
		area.select();
		const ok = document.execCommand('copy');
		area.remove();
		if (!ok) throw new Error('copy failed');
	}
}

// Share: the phone share sheet where there is one, otherwise the clipboard.
const shareButton = document.getElementById('brs-share-button');
let lastScore = 0;
shareButton?.addEventListener('click', async () => {
	const text = `I survived ${lastScore.toFixed(1)} s in Banana Raptor Sprint 🦖🍌 Can you beat it?`;
	const url = location.origin + location.pathname;
	try {
		if (navigator.share && matchMedia('(pointer: coarse)').matches) {
			await navigator.share({ text, url });
			return;
		}
		await copyText(`${text} ${url}`);
		shareButton.textContent = 'Copied! Paste it anywhere.';
		announce('Score copied to the clipboard.');
	} catch (err) {
		if (err && err.name === 'AbortError') return; // closed the share sheet
		shareButton.textContent = 'Could not copy, sorry.';
	}
	setTimeout(() => (shareButton.textContent = 'Share my score'), 2500);
});
againButton.addEventListener('click', start);
resumeButton.addEventListener('click', resume);
restartButton.addEventListener('click', restart);
wireTouchPause(document.getElementById('brs-pause'), () => state === 'running', pause);

document.addEventListener('visibilitychange', () => {
	if (document.hidden && state === 'running') pause();
});

// ---------- states ----------

let raf = 0;
let last = 0;
let acc = 0;
let lastTextUpdate = 0;

function show(overlay) {
	for (const o of [startOverlay, pausedOverlay, overOverlay]) o.hidden = o !== overlay;
}

function start() {
	clearTimeout(goatTimer);
	noteGamePlayed('banana-raptor-sprint');
	hidePrize();
	level = picker.level;
	s = newRun();
	clock.reset();
	soda.newRun();
	state = 'running';
	quiet();
	show(null);
	game.focus({ preventScroll: true });
	bringIntoView(game);
	s.deus = deusActive();
	s.slow = bulletTimeActive();
	s.gold = goldenPaddle();
	if (lifeLost()) {
		s.health = 1;
		toast('You start one life down.', 2600, '#ff8a8a');
	}
	announce(
		'Go! Jump with Space, Arrow Up, a click or a tap.' +
			(s.deus ? ' Deus Mode active: nothing hurts you, and you can jump three times.' : '') +
			(s.slow ? ' Bullet time: the obstacles come in slow motion.' : '') +
			(s.gold ? ' You hold the Golden Paddle: it swats away the first hit, and every fourth one after that.' : ''),
	);
	updateText(true);
	loop();
}

function pause() {
	state = 'paused';
	quiet();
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
	if (s.t >= 1) {
		scores = loadScores();
		recordScore(Math.round(lasted() * 10) / 10, s.deus, s.slow);
	}
	runDropped(level, clock.ms());
	start();
}

function resume() {
	if (state !== 'paused') return;
	state = 'running';
	quiet();
	show(null);
	game.focus({ preventScroll: true });
	loop();
}

function gameOver() {
	state = 'over';
	quiet();
	cancelAnimationFrame(raf);
	const score = Math.round(lasted() * 10) / 10;
	lastScore = score;
	scores = loadScores(); // another tab may have changed them
	const prevBest = bestOn(scores, level)?.score ?? 0;
	recordScore(score, s.deus, s.slow);
	runEnded(level, clock.ms(), s.won || clock.ms() >= 60000);
	noteGameEnded('banana-raptor-sprint', { level, won: s.won, deus: s.deus });
	const best = bestOn(scores, level).score;
	const isBest = score >= best && score > prevBest;
	overTitle.textContent = s.won ? 'You win!' : 'Game over';
	resultEl.textContent = isBest ? `${fmt(score)}. New best!` : `${fmt(score)} · Best: ${fmt(best)}`;
	show(overOverlay);
	againButton.focus({ preventScroll: true });
	updateText(true);
	announce(
		`Game over. You lasted ${score.toFixed(1)} seconds.` +
			(isBest ? ' That is your best run yet!' : ` Your best: ${best.toFixed(1)} seconds.`),
	);
	render();
	// The Goat only comes for a win on hard. Esc or "stay" returns to Play again.
	if (!goatComes(level, s.won)) return;
	goatTimer = setTimeout(() => {
		if (state === 'over') summonGoat({ from: 'banana-raptor-sprint', onClose: () => againButton.focus({ preventScroll: true }) });
	}, 2200);
}

const between = inBetween((keep) => {
	keep(s.off, 'cloud', 'hill', 'tree', 'floor');
	keep(s.runner, 'x', 'y');
	for (const o of s.obstacles) keep(o, 'x', 'y');
	for (const list of [s.swatted, s.popups]) for (const o of list) keep(o, 'x', 'y');
	for (const tree of s.trees) keep(tree, 'x');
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

function overlaps(a, b) {
	return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function runnerBox() {
	const r = s.runner;
	const fat = soda.is(COLA_BUFF) ? 1 : 0;
	return { x: r.x + 2 - fat, y: r.y - 13 - fat, w: 6 + 2 * fat, h: 13 + fat };
}

function update(dt) {
	s.t += dt;
	if (invulnerable()) s.deus = true; // the shield counts as divine help too
	const slow = bulletTimeActive();
	const k = (slow ? SLOW : 1) * soda.world();
	if (slow) s.slow = true;
	s.extra += dt * (soda.score() - 1);
	s.safe = Math.max(0, s.safe - dt);
	s.wt += dt * k;
	const [from, gain, most] = LEVEL[level].speed;
	s.speed = Math.min(most, from + gain * s.t);
	const move = s.speed * dt * k; // the world, in slow motion during Bullet Time
	s.dist += move;
	s.off.cloud += move * 0.12;
	s.off.hill += move * 0.05;
	s.off.tree += move * 0.45;
	s.off.floor += move;
	s.hurt = Math.max(0, s.hurt - dt);
	s.shake = Math.max(0, s.shake - dt);

	// runner
	const r = s.runner;
	r.phase += move / k; // legs at full speed
	// Sharp Eyes: further back, so there is more to see.
	r.x += ((soda.is('Sharp Eyes') ? 18 : 44) - r.x) * Math.min(1, dt * 2);
	if (!r.onGround) {
		r.vy += GRAVITY * dt;
		r.y += r.vy * dt;
		if (r.y >= GROUND) {
			r.y = GROUND;
			r.vy = 0;
			r.onGround = true;
			r.jumps = 0;
			if (s.t - s.bufferedJump <= JUMP_BUFFER) {
				s.bufferedJump = -10;
				jump();
			}
		}
	}

	// velociraptors, on schedule (world time: in Bullet Time they come slower too)
	if (s.wt >= s.nextRaptor) {
		spawnObstacle('raptor');
		s.nextRaptor += RAPTOR_EVERY;
	}

	// the boss, on its own schedule
	if (s.wt >= s.nextBoss) {
		spawnObstacle('alien');
		s.nextBoss += LEVEL[level].boss[1];
		s.quietUntil = s.wt + BOSS_CROUCH + 0.9;
	}

	// Impossible, after a minute: a wall of them, taller than any jump, twice a second.
	if (level === 'impossible' && s.t >= s.nextDoom) {
		s.nextDoom += 0.5;
		for (let i = 0; i < 6; i++) {
			const o = spawnObstacle('alien');
			o.crouch = 0;
			o.y = GROUND - 15 * (i + 1);
		}
	}

	if (level === 'hard' && !s.won && s.t >= WIN_AT) {
		// Nobody dies with the shield, so lasting 5 minutes proves nothing: it takes full health, too.
		if (!deusActive() && (shieldActive() || s.shielded) && s.health < s.maxHealth) {
			if (!s.told) {
				toast('5 minutes! You can’t die, so you only win with full health. Eat something.', 5000, '#ff9be8');
				announce('5 minutes on hard. You cannot die, so you only win with full health: eat fruit.');
			}
			s.told = true;
		} else {
			s.won = true;
			toast('5 minutes on hard: you win! Now see how far you get.', 4000, '#39ff14');
			announce('5 minutes on hard: you win! The run goes on.');
		}
	}

	// regular obstacles, spaced by distance
	s.sinceSpawn += move;
	if (s.sinceSpawn >= s.nextGap && !inRaptorQuiet(s.wt)) {
		spawnObstacle(weighted(GROUND_POOL, s.t));
		s.sinceSpawn = 0;
		// Uneven spacing: sometimes a breather, sometimes two in quick succession.
		const roll = Math.random();
		s.nextGap =
			roll < 0.18 ? rand(70, 95) + s.speed * 0.18 : roll < 0.85 ? rand(130, 260) + s.speed * 0.35 : rand(280, 380);
	}

	// birds, on their own clock, more often as time goes on
	s.sinceBird += dt * k;
	if (s.sinceBird >= s.nextBird && !inRaptorQuiet(s.wt)) {
		spawnObstacle(weighted(SKY_POOL, s.t));
		s.sinceBird = 0;
		s.nextBird = Math.max(0.6, 2.6 - s.t * 0.025) * rand(0.5, 1.5);
	}

	// fruit trees, now rarer and less loaded
	s.sinceTree += move;
	if (s.sinceTree >= s.nextTreeGap) {
		spawnTree();
		s.sinceTree = 0;
		s.nextTreeGap = rand(480, 900) * LEVEL[level].fruit * (soda.is('Luck') ? 0.5 : 1);
	}

	const box = runnerBox();

	for (const o of s.obstacles) {
		const def = TYPES[o.type];
		if (o.crouch > 0) {
			// Slinks in to the edge of the screen and waits there, hissing.
			o.crouch -= dt * k;
			o.x = Math.max(W - o.w - 4, o.x - 160 * dt * k);
			continue;
		}
		o.x -= (s.speed + def.extra) * dt * k;
		if (o.type === 'wizard' && !o.shot && o.x < W - 40) {
			o.shot = true;
			const ball = spawnObstacle('fireball');
			ball.x = o.x - 10;
			ball.y = GROUND - pick([12, 12, 40]); // jump over the low ones, stay under the high ones
		}
		if (o.type === 'boulder') o.roll += (s.speed + def.extra) * dt * k * 0.25;
		if (FLYERS.has(o.type)) {
			// Cruise, swoop down to the target height, then climb away.
			const dx = o.x - r.x;
			const { high, low, diveAt, diveLen } = o;
			const bottom = diveAt - diveLen;
			if (dx >= diveAt) o.y = high;
			else if (dx >= bottom) o.y = high + (low - high) * smooth((diveAt - dx) / diveLen);
			else if (dx >= -10) o.y = low;
			else o.y = low - Math.min(low - 20, (-10 - dx) * 1.2);
		}
		if (!o.hit) {
			const inset = o.type === 'raptor' ? 3 : 1;
			const hb = { x: o.x + inset, y: o.y + inset, w: o.w - inset * 2, h: o.h - inset };
			if (overlaps(box, hb)) {
				o.hit = true;
				if (deusActive()) {
					// Deus Mode: nothing hurts. (The shield: it hurts, but nobody dies.)
					popup('-0', r.x, r.y - 22, DEUS_GOLD);
					continue;
				}
				if (s.gold && s.blows++ % 4 === 0) {
					// The Golden Paddle of Shenron: back where it came from.
					popup('SWAT', r.x, r.y - 26, PADDLE_GOLD);
					s.swing = 0.35;
					s.swatted.push({ ...o, vx: 260, vy: -170 });
					o.x = -100;
					continue;
				}
				if (s.safe > 0) continue;
				if (soda.once('Toughness', 'You barely felt that.')) {
					popup('-0', r.x, r.y - 22, C.cyan);
					continue;
				}
				if (soda.once('Big Burp', 'Everything near you is gone.')) {
					for (const p of s.obstacles) {
						if (p.crouch > 0 || Math.abs(p.x - r.x) > 100) continue;
						s.swatted.push({ ...p, vx: 260, vy: -170 });
						p.x = -100;
					}
					continue;
				}
				const dmg = level === 'impossible' ? 1 : Math.round(def.dmg * LEVEL[level].hurt);
				const had = s.health;
				s.health = Math.max(0, had - dmg);
				const spared = s.health < 1 && shieldActive();
				if (spared) {
					s.health = 1;
					s.shielded = true;
				}
				s.hurt = 0.45;
				if (soda.is('Second Wind')) s.safe = 2;
				if (def.dmg >= 30) s.shake = 0.3;
				popup(`-${spared ? had - 1 : dmg}`, r.x, r.y - 22, C.red);
				if (s.health <= 0 && soda.once('Good Health', 'That should have been it. It wasn’t.')) s.health = 25;
				if (s.health <= 0 && takeExtraLife()) s.health = MAX_HEALTH;
				if (s.health <= 0) {
					gameOver();
					return;
				}
			}
		}
	}
	s.obstacles = s.obstacles.filter((o) => o.x > -40);
	s.swing = Math.max(0, s.swing - dt);
	for (const o of s.swatted) {
		o.x += o.vx * dt;
		o.y += o.vy * dt;
	}
	if (s.swatted.length) s.swatted = s.swatted.filter((o) => o.y + o.h > 0 && o.x < W);

	for (const tree of s.trees) {
		tree.x -= move;
		for (const f of tree.fruits) {
			if (f.taken) continue;
			const def = FRUIT[f.kind];
			const reach = soda.is('Big Gulp') ? 9 : 1;
			const fb = { x: tree.x + f.dx - reach, y: f.y - reach, w: def.w + 2 * reach, h: def.h + 2 * reach };
			if (overlaps(box, fb)) {
				f.taken = true;
				const before = s.health;
				s.health = Math.min(s.maxHealth, s.health + def.heal);
				popup(`+${s.health - before}`, tree.x + f.dx, f.y - 8, C.yellow);
			}
		}
	}
	s.trees = s.trees.filter((t) => t.x > -50);

	for (const p of s.popups) {
		p.life -= dt;
		p.y -= 14 * dt;
	}
	s.popups = s.popups.filter((p) => p.life > 0);
}

// ---------- rendering ----------

function mod(a, n) {
	return ((a % n) + n) % n;
}

function drawBackground() {
	ctx.drawImage(sky, 0, 0);

	// hills
	ctx.fillStyle = '#2A1250';
	const ho = Math.floor(s.off.hill);
	for (let x = 0; x < W; x++) {
		const h = HILLS[mod(x + ho, W)];
		ctx.fillRect(x, GROUND - h - 14, 1, h + 14);
	}

	// clouds
	for (const c of CLOUDS) {
		const x = mod(c.x - s.off.cloud + 40, W + 60) - 40;
		sprite(CLOUD, { w: '#9AA6FF', s: C.periwinkle }, x, c.y);
	}

	// background trees
	const to = s.off.tree;
	for (const t of BG_TREES) {
		const x = third(mod(t.x - to + 30, 400) - 30);
		if (x < -20 || x > W) continue;
		const base = GROUND;
		if (t.kind === 'pine') {
			rect(x + 4, base - 4, 2, 4, '#3B2A1A');
			for (let i = 0; i < t.h - 4; i++) {
				const half = Math.floor(((i % 6) + 2 + i / 4) / 1.6);
				rect(x + 5 - half, base - t.h + i, half * 2, 1, i % 6 === 5 ? '#0A5A4C' : '#0E7362');
			}
		} else {
			rect(x + 4, base - 7, 2, 7, '#3B2A1A');
			const rr = Math.floor(t.h / 3);
			for (let yy = -rr; yy <= rr; yy++) {
				const half = Math.floor(Math.sqrt(rr * rr - yy * yy));
				rect(x + 5 - half, base - 7 - rr + yy, half * 2 + 1, 1, yy < -rr / 2 ? '#12B296' : '#0E7362');
			}
		}
	}
}

function drawFruitTree(tree) {
	const x = third(tree.x);
	// trunk
	rect(x - 2, 90, 5, GROUND - 90, '#8B5A2B');
	rect(x - 2, 90, 1, GROUND - 90, '#A8743D');
	rect(x - 6, 104, 4, 2, '#8B5A2B');
	rect(x + 3, 100, 5, 2, '#8B5A2B');
	// canopy: a chunky blob
	const blobs = [
		[-14, 72, 14],
		[0, 66, 16],
		[14, 72, 14],
		[-6, 80, 12],
		[8, 80, 12],
	];
	for (const [bx, by, br] of blobs) {
		for (let yy = -br / 2; yy <= br / 2; yy++) {
			const half = Math.floor(Math.sqrt((br / 2) ** 2 - yy * yy) * 1.3);
			rect(x + bx - half, by + yy, half * 2 + 1, 1, yy < -br / 4 ? C.teal : '#0E7362');
		}
	}
	for (const f of tree.fruits) {
		if (f.taken) continue;
		const def = FRUIT[f.kind];
		const fx = x + f.dx;
		if (f.kind === 'banana') rect(fx + 3, 86, 1, f.y - 86, '#5C3B1A'); // stalk
		sprite(def.rows, def.colors, fx, f.y);
	}
}

function drawFloor() {
	rect(0, GROUND, W, 2, C.green);
	rect(0, GROUND + 2, W, H - GROUND - 2, C.purple);
	const fo = third(s.off.floor);
	ctx.fillStyle = '#4A1E85';
	for (let row = 0; row < 3; row++) {
		const y = GROUND + 5 + row * 7;
		const shift = row % 2 ? 10 : 0;
		for (let x = -mod(fo + shift, 20); x < W; x += 20) {
			ctx.fillRect(x, y, 12, 3);
		}
	}
	ctx.fillStyle = '#2BC40E';
	for (let x = -mod(fo, 9); x < W; x += 9) ctx.fillRect(x, GROUND - 1, 1, 1);
}

function drawObstacle(o) {
	const def = TYPES[o.type];
	if (def.draw) {
		def.draw(o);
		return;
	}
	const flapRate = o.type === 'bird' ? 90 : 60;
	const f = def.frames.length > 1 ? Math.floor((s.dist + o.x) / flapRate) % 2 : 0;
	sprite(def.frames[f], def.colors, o.x, o.y);
}

function drawRunner() {
	const r = s.runner;
	if (s.hurt > 0 && Math.floor(s.hurt * 20) % 2 === 0) {
		sprite(r.onGround ? RUNNER_FRAMES[0] : RUNNER_JUMP, RUNNER_HURT, r.x, r.y - 14);
		return;
	}
	const rows = !r.onGround ? RUNNER_JUMP : state === 'idle' ? RUNNER_FRAMES[1] : RUNNER_FRAMES[Math.floor(r.phase / 14) % 2];
	sprite(rows, RUNNER_COLORS, r.x, r.y - 14);
	if (r.jumps === 3 && !r.onGround) {
		// a bigger, golden sparkle on a Deus Mode triple jump
		rect(r.x - 1, r.y + 1, 1, 1, DEUS_GOLD);
		rect(r.x + 3, r.y + 4, 1, 1, DEUS_GOLD);
		rect(r.x + 7, r.y + 1, 1, 1, DEUS_GOLD);
		rect(r.x + 10, r.y + 3, 1, 1, DEUS_GOLD);
	}
	if (r.jumps >= 2 && !r.onGround) {
		// little sparkle under the feet on a double jump
		rect(r.x + 1, r.y + 2, 1, 1, C.yellow);
		rect(r.x + 5, r.y + 3, 1, 1, C.cyan);
		rect(r.x + 8, r.y + 2, 1, 1, C.pink);
	}
}

function drawHud() {
	text('HP', 6, 6, C.white);
	rect(16, 5, 52, 7, C.white);
	rect(17, 6, 50, 5, C.screen);
	if (deusActive()) {
		// Deus Mode: infinite health, a full golden bar
		rect(17, 6, 50, 5, DEUS_GOLD);
		deusPixels(DEUS_INF, 72, 6, DEUS_GOLD);
		drawDeusBadge(84, 6);
	} else {
		const hpColor = s.health > 50 ? C.green : s.health > 25 ? C.yellow : C.red; // impossible: always red
		rect(17, 6, Math.round((50 * s.health) / s.maxHealth), 5, hpColor);
		text(String(s.health), 72, 6, C.white);
	}

	if (bulletTimeActive()) drawSlowBadge(ctx, 6, 15);

	const time = lasted().toFixed(1);
	text(time, W - 6 - textWidth(time, 2), 5, C.yellow, 2);

	// velociraptor warning, blinking at the right edge: 2.5 blinks per real
	// second (under the 3/s flash limit), steady when animations are paused.
	const until = s.nextRaptor - s.wt;
	const blinkOn = document.documentElement.classList.contains('motion-off') || Math.floor(performance.now() / 200) % 2 === 0;
	if (state === 'running' && until > 0 && until < RAPTOR_WARN && blinkOn) {
		text('!', W - 12, GROUND - 26, C.red, 3);
	}
}

function render() {
	ctx.save();
	if (s.shake > 0 && !motionIsOff()) {
		ctx.translate(Math.round(rand(-2, 2)), Math.round(rand(-1, 1)));
	}
	drawBackground();
	for (const tree of s.trees) drawFruitTree(tree);
	drawFloor();
	for (const o of s.obstacles) drawObstacle(o);
	for (const o of s.swatted) drawObstacle(o);
	drawRunner();
	if (s.gold) {
		ctx.save();
		ctx.translate(third(s.runner.x), third(s.runner.y));
		drawPaddle(ctx, s.swing > 0 ? 12 : 9, s.swing > 0 ? -16 : -11);
		ctx.restore();
	}
	for (const p of s.popups) text(p.str, p.x, p.y, p.color);
	ctx.restore();
	drawHud();
}

// ---------- text mirror, scores ----------

function fmt(seconds) {
	return `${seconds.toFixed(1)} s`;
}

function updateText(force = false) {
	const now = performance.now();
	if (!force && now - lastTextUpdate < 250) return;
	lastTextUpdate = now;
	const deus = deusActive();
	healthEl.textContent = deus ? '∞ (Deus Mode)' : String(s.health);
	if (healthMaxEl) {
		healthMaxEl.hidden = deus;
		healthMaxEl.textContent = ` / ${s.maxHealth}`;
	}
	timeEl.textContent = fmt(Math.floor(lasted() * 10) / 10);
}

function announce(msg) {
	liveEl.textContent = '';
	// a tick later, so repeated messages are announced again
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
			li.textContent = `${fmt(e.score)} (${when(e.at)})`;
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
		announce(on ? 'Deus Mode active: nothing hurts you, and you can jump three times.' : `Deus Mode is over. Health ${s.health}.`);
	}
	if (state === 'paused' || state === 'idle') render();
});

// Bullet Time switched on or off (the cheat, its timer, or another tab).
onBulletTimeChange((on) => {
	if (state === 'running' || state === 'paused') {
		if (on) s.slow = true;
		announce(on ? 'Bullet time: the obstacles come in slow motion.' : bulletTimePaused() ? 'Bullet time is on hold.' : 'Bullet time is over. Full speed again.');
	}
	if (state === 'paused' || state === 'idle') render();
});

// ---------- boot: one still frame, no idle animation ----------

renderScores();
render();
updateText(true);

if (import.meta.env.DEV && new URLSearchParams(location.search).has('debug')) {
	// Test hook, only with ?debug in the URL.
	window.brsDebug = {
		get state() {
			return state;
		},
		get run() {
			return s;
		},
		spawnObstacle,
		get level() {
			return level;
		},
		overlaps,
		TYPES,
		spawnTree,
		jump,
		update,
	};
}
