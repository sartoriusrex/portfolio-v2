// Typed cheat codes, on every page. Classic codes from famous games, used here
// only as typed easter eggs; every effect, picture and sound is our own.
// Letters typed in form fields or with Ctrl/Alt/Cmd held don't count. Only
// letters go into the buffer: spaces, digits and punctuation are skipped and
// case is ignored, so "I want to play a game!" types iwanttoplayagame.
// (The codes with arrows live in pad-codes.js.)

import { noteCheat } from '../../lib/cheat-log.js';
import { goatStaysAway, summonGoat } from '../roll/goat.js';
import { scare } from './ambient.js';
import { togglePaperclip } from './paperclip.js';
import { deusCheat, pixelCar, revealSecrets, rollMap } from './classics.js';
import { kombat } from './kombat.js';
import { kaioken, playAGame } from './showtime.js';
import { bulletTimeCheat } from './bullet.js';
import { glurp } from './glurp.js';
import { armbar } from './scenes/armbar.js';
import { chooseYou } from './scenes/creatures.js';
import { timecar } from './scenes/timecar.js';
import { bridge } from './scenes/bridge.js';
import { uziJesus } from './scenes/jesus.js';
import { maga } from './scenes/maga.js';
import { papers } from './scenes/papers.js';
import { doll } from './scenes/doll.js';
import { eye } from './scenes/eye.js';
import { enterTerminal, resumeTerminal } from './terminal-mode.js';
import { claimCheat, hideToast, loop, motionOff, noise, pixelLayer, playFile, rand, sprite, flipped, toast, tone } from './fx.js';

// Each returns true if it ran (the badge counts only those), false if it was
// refused (another cheat effect, the Goat or Zeus has the screen).
const CODES = {
	iddqd: fireRain,
	idclip: () => {
		toast(togglePaperclip() ? 'Clipford has joined the chat.' : 'Clipford has left the building.');
		return true;
	},
	thereisnocowlevel: cowLevel,
	motherlode: coins,
	showmethemoney: coins,
	xyzzy,
	goat: () => {
		if (!goatStaysAway()) return Boolean(summonGoat());
		toast('Not even the Goat goes near that pile.');
		return true;
	},
	boo: () => scare() !== false,
	hesoyam,
	// These claim the same cheat lock themselves (and hold data-quiet).
	blacksheepwall: revealSecrets,
	iddt: rollMap,
	howdoyouturnthison: pixelCar,
	whosyourdaddy: deusCheat,
	poweroverwhelming: deusCheat,
	abacabb: () => Boolean(kombat()),
	kaioken: kaioken,
	iwanttoplayagame: playAGame,
	bullettime: bulletTimeCheat,
	glurpglurp: glurp,
	whiterabbit: terminal,
	dejavu: terminal,
	// Pixel-art scenes (scenes/), all on the shared stage.
	heyzoos: uziJesus,
	iwkym: doll,
	iwillkillyourmother: doll,
	ichooseyou: chooseYou,
	wedontneedroads: timecar,
	youshallnotpass: bridge,
	youcannotpass: bridge,
	epsteindidntkillhimself: papers,
	oss: armbar,
	maga,
	myprecious: () => eye(),
};

// Codes that share one badge slot.
const BADGE_NAME = { motherlode: 'money', showmethemoney: 'money', whosyourdaddy: 'deus', poweroverwhelming: 'deus', whiterabbit: 'terminal', dejavu: 'terminal', iwillkillyourmother: 'iwkym', youcannotpass: 'youshallnotpass' };

// One cheat effect at a time, shared with classics.js and kombat.js (see
// fx.js claimCheat). Ambient events don't block cheats; cheats do hold off
// ambient events.

const LONGEST = Math.max(...Object.keys(CODES).map((c) => c.length));
let typed = '';

addEventListener(
	'keydown',
	(e) => {
		if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
		// Terminal mode (terminal/) has the keyboard to itself.
		if (document.documentElement.classList.contains('term-on')) return;
		const t = e.target;
		// (The games' level buttons are radio inputs: nothing to type in there.)
		if (t instanceof HTMLElement && !t.matches('input[type="radio"]') && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
		// Skip (without resetting the buffer) anything that isn't a letter.
		if (!/^[a-z]$/i.test(e.key)) return;
		typed = (typed + e.key.toLowerCase()).slice(-LONGEST);
		for (const code in CODES) {
			if (typed.endsWith(code)) {
				run(code);
				return;
			}
		}
	},
	true,
);

/** @param {string} word */
const isCode = (word) => Object.hasOwn(CODES, word.toLowerCase().replace(/[^a-z]/g, ''));
function terminal() {
	return enterTerminal({ isCode });
}
// Still open from before a reload (or from another page in this tab).
resumeTerminal({ isCode });

function run(code) {
	typed = '';
	const ran = CODES[code]() === true;
	if (ran) noteCheat(BADGE_NAME[code] ?? code);
	return ran;
}

/**
 * A code entered as a whole phrase instead of typed key by key (the T box,
 * type-box.js, which phones need to open a keyboard). Case, spaces and
 * punctuation don't matter.
 * @param {string} phrase
 * @returns {'ran' | 'busy' | 'unknown'}
 */
export function sayCheat(phrase) {
	const code = String(phrase).toLowerCase().replace(/[^a-z]/g, '');
	if (!Object.hasOwn(CODES, code)) return 'unknown';
	return run(code) ? 'ran' : 'busy';
}

// ---------------------------------------------------------------- iddqd: rain of fire

const FIREBALL = sprite(
	['..r..', '.ror.', 'royor', 'oyWyo', 'royor', '.ror.', '..r..'],
	{ r: '#ff2200', o: '#ff9500', y: '#fff700', W: '#fefefe' },
);

function fireRain() {
	const done = claimCheat();
	if (!done) return false;
	toast('GOD MODE: it is raining fire.', 3000, '#ff9500');
	const { g, W, H, remove } = pixelLayer(4);
	const still = motionOff();
	// Rumble: low noise for the whole storm, plus crackles.
	noise({ dur: still ? 2.5 : 7.5, vol: 0.5, type: 'lowpass', freq: 120, to: 60 });
	tone({ freq: 45, to: 35, type: 'sine', dur: still ? 2.5 : 7.5, vol: 0.4 });
	if (still) {
		// A tinted screen with flames along the bottom edge, no motion.
		g.fillStyle = 'rgba(255,34,0,0.18)';
		g.fillRect(0, 0, W, H);
		for (let x = 0; x < W; x += 2) {
			const h = 3 + Math.round(Math.abs(Math.sin(x * 0.7)) * 6 + Math.random() * 4);
			for (let y = 0; y < h; y++) {
				g.fillStyle = y < h * 0.3 ? '#ff2200' : y < h * 0.7 ? '#ff9500' : '#fff700';
				g.fillRect(x, H - h + y, 2, 1);
			}
		}
		setTimeout(() => {
			remove();
			done();
		}, 3000);
		return true;
	}
	const balls = [];
	const sparks = [];
	let spawn = 0;
	loop((dt, t) => {
		g.clearRect(0, 0, W, H);
		const tint = Math.min(1, t / 0.6, Math.max(0, (8 - t) / 0.8));
		g.fillStyle = `rgba(255,34,0,${0.2 * tint})`;
		g.fillRect(0, 0, W, H);
		if (t < 6.2) {
			spawn += dt * (6 + t * 3);
			while (spawn > 1) {
				spawn -= 1;
				balls.push({ x: rand(0, W), y: -8, vy: rand(40, 90), vx: rand(-8, 4) });
			}
		}
		for (let i = balls.length - 1; i >= 0; i--) {
			const b = balls[i];
			b.y += b.vy * dt;
			b.x += b.vx * dt;
			b.vy += 30 * dt;
			if (b.y > H - 6) {
				balls.splice(i, 1);
				for (let k = 0; k < 10; k++)
					sparks.push({ x: b.x + 2, y: H - 3, vx: rand(-40, 40), vy: rand(-60, -15), life: rand(0.4, 0.9) });
				if (Math.random() < 0.25) noise({ dur: 0.15, vol: 0.12, type: 'highpass', freq: 1500 });
				continue;
			}
			// Smoke trail.
			g.fillStyle = 'rgba(255,149,0,0.35)';
			g.fillRect(Math.round(b.x + 1), Math.round(b.y - 4), 3, 3);
			g.drawImage(FIREBALL, Math.round(b.x), Math.round(b.y));
		}
		for (let i = sparks.length - 1; i >= 0; i--) {
			const s = sparks[i];
			s.life -= dt;
			if (s.life <= 0) {
				sparks.splice(i, 1);
				continue;
			}
			s.x += s.vx * dt;
			s.y += s.vy * dt;
			s.vy += 120 * dt;
			g.fillStyle = s.life > 0.5 ? '#fff700' : '#ff2200';
			g.fillRect(Math.round(s.x), Math.round(s.y), 1, 1);
		}
		if (t > 8 && !balls.length && !sparks.length) {
			remove();
			done();
			return false;
		}
	});
	return true;
}

// ---------------------------------------------------------------- cow level (a goat)

const GOAT_FRAMES = [
	[
		'hh..........',
		'.hh.........',
		'.wwwe.......',
		'wwkwwwwwwwww',
		'.bwwwwwwwwww',
		'.b.wwwwwwwwt',
		'...ww.....ww',
		'...w.w...w.w',
		'..kk..k.k..k',
	],
	[
		'hh..........',
		'.hh.........',
		'.wwwe.......',
		'wwkwwwwwwwww',
		'.bwwwwwwwwww',
		'.b.wwwwwwwwt',
		'....ww...ww.',
		'....ww...ww.',
		'....kk...kk.',
	],
].map((rows) => sprite(rows, { h: '#8a7f6a', w: '#fefefe', e: '#fefefe', k: '#05050c', b: '#acacac', t: '#acacac' }));

function cowLevel() {
	const done = claimCheat();
	if (!done) return false;
	toast('There is no cow level.', 0);
	tone({ freq: 220, to: 110, type: 'square', dur: 0.4, vol: 0.1 });
	setTimeout(() => {
		const { g, W, H, remove } = pixelLayer(6);
		const y = H - 13;
		const finish = () => {
			remove();
			hideToast();
			done();
		};
		if (motionOff()) {
			g.drawImage(GOAT_FRAMES[0], Math.round(W / 2 - 6), y);
			playFile('/sounds/goat.mp3');
			toast('...but there is a goat.', 0);
			setTimeout(finish, 3000);
			return;
		}
		const ltr = Math.random() < 0.5;
		const frames = ltr ? GOAT_FRAMES.map(flipped) : GOAT_FRAMES;
		const speed = Math.max(20, W / 7);
		let x = ltr ? -14 : W + 2;
		let bleated = false;
		loop((dt, t) => {
			x += (ltr ? 1 : -1) * speed * dt;
			g.clearRect(0, 0, W, H);
			const hop = Math.floor(t * 6) % 2;
			g.drawImage(frames[hop], Math.round(x), y - hop);
			if (!bleated && Math.abs(x + 6 - W / 2) < 4) {
				bleated = true;
				playFile('/sounds/goat.mp3');
				toast('...but there is a goat.', 0);
			}
			if ((ltr && x > W + 4) || (!ltr && x < -16)) {
				finish();
				return false;
			}
		});
	}, 1600);
	return true;
}

// ---------------------------------------------------------------- motherlode / showmethemoney

// 3x5 letters for the coin's stamp.
const GLYPH = {
	C: ['###', '#..', '#..', '#..', '###'],
	H: ['#.#', '#.#', '###', '#.#', '#.#'],
	F: ['###', '#..', '##.', '#..', '#..'],
};

function makeCoin() {
	const n = 17;
	const c = document.createElement('canvas');
	c.width = c.height = n;
	const g = c.getContext('2d');
	const r = n / 2;
	for (let y = 0; y < n; y++)
		for (let x = 0; x < n; x++) {
			const d = Math.hypot(x + 0.5 - r, y + 0.5 - r);
			if (d > r) continue;
			g.fillStyle = d > r - 1.2 ? '#b8860b' : x + y < n - 4 ? '#ffe45c' : '#f5c400';
			g.fillRect(x, y, 1, 1);
		}
	// Cheese holes.
	g.fillStyle = '#c99a00';
	for (const [x, y, s] of [
		[4, 3, 2],
		[11, 3, 1],
		[6, 13, 1],
		[11, 12, 2],
	])
		g.fillRect(x, y, s, s);
	// "CHF".
	g.fillStyle = '#8a5a00';
	['C', 'H', 'F'].forEach((ch, i) =>
		GLYPH[ch].forEach((row, y) =>
			[...row].forEach((p, x) => p === '#' && g.fillRect(3 + i * 4 + x, 6 + y, 1, 1)),
		),
	);
	return c;
}

let COIN = null;

function coins() {
	const done = claimCheat();
	if (!done) return false;
	COIN ??= makeCoin();
	toast('+50,000 Simoleons... I mean, francs.', 3500, '#ffe45c');
	const { g, W, H, remove } = pixelLayer(3);
	const ding = (at = 0) => {
		const f = 1400 + Math.random() * 400;
		tone({ freq: f, type: 'square', at, dur: 0.06, vol: 0.06 });
		tone({ freq: f * 1.5, type: 'square', at: at + 0.06, dur: 0.25, vol: 0.06 });
	};
	if (motionOff()) {
		for (let i = 0; i < 40; i++) g.drawImage(COIN, Math.round(rand(0, W - 17)), Math.round(H - 17 - Math.random() ** 2 * 40));
		for (let i = 0; i < 5; i++) ding(i * 0.15);
		setTimeout(() => {
			remove();
			done();
		}, 3000);
		return true;
	}
	const list = [];
	for (let i = 0; i < 70; i++)
		list.push({ x: rand(0, W - 17), y: rand(-H * 1.4, -20), vy: rand(10, 50), spin: rand(0, 6), rate: rand(5, 10), bounced: false });
	let dings = 0;
	loop((dt, t) => {
		g.clearRect(0, 0, W, H);
		let alive = 0;
		for (const c of list) {
			c.vy += 140 * dt;
			c.y += c.vy * dt;
			c.spin += c.rate * dt;
			if (c.y > H - 17 && !c.bounced) {
				c.bounced = true;
				c.y = H - 17;
				c.vy = -c.vy * 0.45;
				if (dings < 16 && Math.random() < 0.5) {
					dings += 1;
					ding();
				}
			}
			if (c.y > H + 2) continue;
			alive += 1;
			const w = Math.max(1, Math.round(17 * Math.abs(Math.cos(c.spin))));
			g.drawImage(COIN, Math.round(c.x + (17 - w) / 2), Math.round(c.y), w, 17);
		}
		if (!alive || t > 8) {
			remove();
			done();
			return false;
		}
	});
	return true;
}

// ---------------------------------------------------------------- xyzzy

function xyzzy() {
	const done = claimCheat();
	if (!done) return false;
	toast('Nothing happens.', 0);
	setTimeout(() => {
		toast('...or does it?', 3500);
		tone({ freq: 196, to: 98, type: 'sawtooth', dur: 0.6, vol: 0.1 });
		if (motionOff()) {
			setTimeout(done, 3500);
			return;
		}
		const b = document.body;
		const prev = { transform: b.style.transform, transition: b.style.transition, origin: b.style.transformOrigin };
		b.style.transformOrigin = '50% ' + (scrollY + innerHeight / 2) + 'px';
		b.style.transition = 'transform 600ms cubic-bezier(0.5, -0.3, 0.4, 1.3)';
		b.style.transform = 'rotate(180deg)';
		setTimeout(() => {
			b.style.transform = prev.transform;
			setTimeout(() => {
				b.style.transition = prev.transition;
				b.style.transformOrigin = prev.origin;
				done();
			}, 650);
		}, 3600);
	}, 2000);
	return true;
}

// ---------------------------------------------------------------- hesoyam

const HEART = sprite(['.rr.rr.', 'rwrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'], { r: '#ff3cf0', w: '#fefefe' });

function hesoyam() {
	const done = claimCheat();
	if (!done) return false;
	toast('+HEALTH  +ARMOR  +$250,000', 3200, '#39ff14');
	// Power-up jingle.
	[523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone({ freq: f, type: 'square', at: i * 0.07, dur: 0.12, vol: 0.08 }));
	const { g, W, H, remove } = pixelLayer(4);
	if (motionOff()) {
		for (let x = 4; x < W - 8; x += 10) g.drawImage(HEART, x, H - 12);
		setTimeout(() => {
			remove();
			done();
		}, 3000);
		return true;
	}
	const hearts = [];
	for (let i = 0; i < 40; i++) hearts.push({ x: rand(0, W - 7), y: H + rand(0, H * 0.8), vy: rand(25, 60), ph: rand(0, 6) });
	loop((dt, t) => {
		g.clearRect(0, 0, W, H);
		let alive = 0;
		for (const h of hearts) {
			h.y -= h.vy * dt;
			if (h.y < -8) continue;
			alive += 1;
			g.drawImage(HEART, Math.round(h.x + Math.sin(t * 3 + h.ph) * 3), Math.round(h.y));
		}
		if (!alive || t > 7) {
			remove();
			done();
			return false;
		}
	});
	return true;
}
