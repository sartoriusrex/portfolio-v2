// Ambient easter eggs, on every page. Now and then a click or tap sets one of
// these off (never on their own, never while a game is running, the Goat is
// out, or another secret is on screen):
//   - starship: a little pixel starship zooms across the screen;
//   - chomper: Gruyèrebert, a hungry cheese wedge, chomps a row of crumbs
//     along the bottom of the screen;
//   - scare (about 1 in 8): a screaming goat skull with burning eyes fills the
//     screen for a moment. LOUD.
// Everything is click-through.
// With animations paused, the starship and the chomper stay home and the scare
// is a still picture.
//
// Testing: ?ambient=starship|chomper|scare makes the next click run that one.

import { Z, effects, loop, motionOff, noise, pixelLayer, rand, screenBusy, sprite, flipped, tone } from './fx.js';

// ---------------------------------------------------------------- starship

const SHIP = sprite(
	[
		'....cc..........',
		'...cwwc.........',
		'..pppppppp......',
		'.pbbwwbbbbppp...',
		'ppbkkbbbbbbbbpy.',
		'yppppppppppppppy',
		'.pbbbbbbbbbppp..',
		'..pppppppp......',
		'...cwwc.........',
		'....cc..........',
	],
	{ c: '#00ffff', w: '#fefefe', p: '#ff3cf0', b: '#7a8cff', k: '#05050c', y: '#fff700' },
);

export function starship() {
	if (motionOff()) return false;
	const done = effects.start();
	const { g, W, H, remove } = pixelLayer(3);
	const ltr = Math.random() < 0.5;
	const img = ltr ? SHIP : flipped(SHIP);
	const y0 = rand(0.1, 0.5) * H;
	const y1 = y0 + rand(-0.15, 0.25) * H;
	const dur = rand(1.4, 2.1);
	const trail = [];
	noise({ dur: dur, vol: 0.25, type: 'bandpass', freq: 300, to: 3000, q: 2 });
	tone({ freq: 180, to: 900, type: 'sawtooth', dur: dur * 0.8, vol: 0.04 });
	loop((dt, t) => {
		const p = Math.min(1, t / dur);
		const e = p * p * (3 - 2 * p);
		const x = ltr ? -20 + (W + 40) * e : W + 20 - (W + 40) * e;
		const y = y0 + (y1 - y0) * p + Math.sin(p * 9) * 3;
		g.clearRect(0, 0, W, H);
		if (p < 1) trail.push({ x: ltr ? x : x + img.width, y: y + 5, life: 1 });
		for (const s of trail) {
			s.life -= dt * 2.2;
			if (s.life <= 0) continue;
			g.fillStyle = s.life > 0.6 ? '#fff700' : s.life > 0.3 ? '#ff9500' : '#ff3cf0';
			g.fillRect(Math.round(s.x + rand(-1, 1)), Math.round(s.y + rand(-1, 1)), 2, 1);
		}
		g.drawImage(img, Math.round(x), Math.round(y));
		if (p >= 1 && trail.every((s) => s.life <= 0)) {
			remove();
			done();
			return false;
		}
	});
	return true;
}

// ---------------------------------------------------------------- chomper

// Gruyèrebert: a wedge of cheese with holes, a beady eye and a big appetite.
const WEDGE = (open) =>
	sprite(
		open
			? [
					'yyyy..........',
					'ykyyyyy.......',
					'yyyyhyyyyy....',
					'yyyyyyyy......',
					'yhhyyy........',
					'yhhyy.........',
					'yyyyyy........',
					'yyyyhyyy......',
					'yyyyyyyyyy....',
					'oooooooooooo..',
				]
			: [
					'yyyy..........',
					'ykyyyyy.......',
					'yyyyhyyyyy....',
					'yyyyyyyyyyyy..',
					'yhhyyyyyyyyyy.',
					'yhhyyyrrrrrrr.',
					'yyyyyyyyyyyyy.',
					'yyyyhyyyyyyy..',
					'yyyyyyyyyyyy..',
					'oooooooooooo..',
				],
		{ y: '#fff700', h: '#ffaa01', k: '#05050c', o: '#ff9500', r: '#de38c8' },
	);
const WEDGE_OPEN = WEDGE(true);
const WEDGE_SHUT = WEDGE(false);

export function chomper() {
	if (motionOff()) return false;
	const done = effects.start();
	const { g, W, H, remove } = pixelLayer(5);
	const ltr = Math.random() < 0.5;
	const frames = ltr ? [WEDGE_OPEN, WEDGE_SHUT] : [flipped(WEDGE_OPEN), flipped(WEDGE_SHUT)];
	const y = H - 22; // above the corner die (5 screen px per canvas px)
	const crumbs = [];
	for (let x = 8; x < W - 8; x += 8) crumbs.push({ x, eaten: false });
	const speed = Math.max(28, W / 6); // canvas px per second
	let x = ltr ? -16 : W + 2;
	let blip = 0;
	loop((dt, t) => {
		x += (ltr ? 1 : -1) * speed * dt;
		g.clearRect(0, 0, W, H);
		const mouth = ltr ? x + 12 : x + 2;
		for (const c of crumbs) {
			if (!c.eaten && (ltr ? mouth >= c.x : mouth <= c.x)) {
				c.eaten = true;
				tone({ freq: blip++ % 2 ? 330 : 494, to: blip % 2 ? 260 : 392, type: 'triangle', dur: 0.07, vol: 0.12 });
			}
			if (c.eaten) continue;
			g.fillStyle = '#ffaa01';
			g.fillRect(c.x, y + 4, 2, 2);
		}
		const img = frames[Math.floor(t * 8) % 2];
		g.drawImage(img, Math.round(x), y);
		if ((ltr && x > W + 4) || (!ltr && x < -18)) {
			// A satisfied little burp offstage.
			tone({ freq: 120, to: 70, type: 'sawtooth', dur: 0.25, vol: 0.12 });
			remove();
			done();
			return false;
		}
	});
	return true;
}

// ---------------------------------------------------------------- scare

const SKULL_ROWS = [
	'HH......................HH',
	'HHH....................HHH',
	'.HHH..................HHH.',
	'..HHHH..............HHHH..',
	'...HHHHWWWWWWWWWWWWHHHH...',
	'.....HWWWWWWWWWWWWWWWH....',
	'.....WWWWWWWWWWWWWWWWW....',
	'....WWWWWWWWWWWWWWWWWWW...',
	'....WWKKKKWWWWWWWWKKKKWW..',
	'....WKRRRRKWWWWWWKRRRRKW..',
	'....WKRYYRKWWWWWWKRYYRKW..',
	'....WKRYYRKWWWWWWKRYYRKW..',
	'....WKRRRRKWWWWWWKRRRRKW..',
	'....WWKKKKWWWWWWWWKKKKWW..',
	'.....WWWWWWWWKKWWWWWWWW...',
	'.....WWWWWWWKKKKWWWWWWW...',
	'......WWWWWWWWWWWWWWWW....',
	'......WKKKKKKKKKKKKKKW....',
	'......KTKTKTKTKTKTKTKK....',
	'......KKKKKKKKKKKKKKKK....',
	'......KKKKKKMMMMKKKKKK....',
	'......KKKKKMMMMMMKKKKK....',
	'......KTKTKTKTKTKTKTKK....',
	'.......WKKKKKKKKKKKKW.....',
	'........WWWWWWWWWWWW......',
	'..........WW....WW........',
	'..........W......W........',
];
const SKULL = sprite(SKULL_ROWS, {
	H: '#5a4a3a',
	W: '#e8e0d0',
	K: '#05050c',
	R: '#ff2200',
	Y: '#fff700',
	T: '#fefefe',
	M: '#8a0010',
});
// Eye centers, in sprite pixels (for the flames).
const EYES = [
	[8, 10.5],
	[19, 10.5],
];

function scream(loud = 1) {
	noise({ dur: 1.3, vol: 0.9 * loud, type: 'bandpass', freq: 1800, to: 900, q: 0.8 });
	tone({ freq: 620, to: 380, type: 'sawtooth', dur: 1.3, vol: 0.5 * loud });
	tone({ freq: 930, to: 520, type: 'square', dur: 1.2, vol: 0.3 * loud });
	tone({ freq: 90, to: 40, type: 'sine', dur: 0.6, vol: 0.9 * loud });
}

let scaring = false;
export function scare() {
	if (scaring) return false;
	scaring = true;
	const done = effects.start();
	const still = motionOff();
	const layer = document.createElement('div');
	layer.setAttribute('role', 'img');
	layer.setAttribute('aria-label', 'BOO! A screaming goat skull with burning eyes.');
	layer.style.cssText = `position:fixed;inset:0;z-index:${Z.scare};pointer-events:none;background:#05050c;overflow:hidden;`;
	const canvas = document.createElement('canvas');
	canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;';
	layer.append(canvas);
	document.body.append(layer);
	const W = (canvas.width = Math.ceil(innerWidth / 4));
	const H = (canvas.height = Math.ceil(innerHeight / 4));
	const g = canvas.getContext('2d');
	g.imageSmoothingEnabled = false;
	scream();

	const size = Math.floor(Math.min(W / SKULL.width, H / SKULL.height) * 1.05);
	const flames = [];
	const draw = (t) => {
		g.fillStyle = '#05050c';
		g.fillRect(0, 0, W, H);
		const s = still ? size : size * (1 + Math.min(0.25, t * 0.6)); // lunges at you
		const w = SKULL.width * s;
		const h = SKULL.height * s;
		const ox = (W - w) / 2;
		const oy = (H - h) / 2;
		if (still) {
			g.drawImage(SKULL, ox, oy, w, h);
		} else {
			// Glitchy: horizontal slices jitter sideways.
			for (let row = 0; row < SKULL.height; row++) {
				const jit = Math.random() < 0.25 ? rand(-3, 3) * s * 0.4 : 0;
				g.drawImage(SKULL, 0, row, SKULL.width, 1, ox + jit, oy + row * s, w, s + 1);
			}
		}
		// Burning eyes.
		for (const [ex, ey] of EYES) {
			const cx = ox + ex * s;
			const cy = oy + ey * s;
			const n = still ? 18 : 6;
			for (let i = 0; i < n; i++) {
				flames.push({ x: cx + rand(-1.5, 1.5) * s, y: cy - s, vy: rand(0.8, 2) * s, life: 1, k: still ? rand(0, 0.9) : 0 });
			}
		}
		for (const f of flames) {
			if (!still) {
				f.life -= 0.05;
				f.y -= f.vy * 0.05;
				f.x += rand(-0.3, 0.3) * s;
			}
			const life = still ? 1 - f.k : f.life;
			if (life <= 0) continue;
			const fy = still ? f.y - f.k * 4 * s : f.y;
			g.fillStyle = life > 0.7 ? '#fff700' : life > 0.4 ? '#ff9500' : '#ff2200';
			g.fillRect(Math.round(f.x), Math.round(fy), Math.max(1, Math.round(s * 0.8)), Math.max(1, Math.round(s * 0.8)));
		}
		if (flames.length > 400) flames.splice(0, flames.length - 400);
	};

	const end = () => {
		layer.remove();
		scaring = false;
		done();
	};

	if (still) {
		draw(0);
		setTimeout(end, 1500);
		return true;
	}

	// Two flashes in 1.2 s (well under 3 per second), plus a hard shake.
	const flashAt = [0, 0.55];
	loop((dt, t) => {
		draw(t);
		const flash = flashAt.some((f) => t >= f && t < f + 0.07);
		if (flash) {
			g.globalCompositeOperation = 'difference';
			g.fillStyle = '#fefefe';
			g.fillRect(0, 0, W, H);
			g.globalCompositeOperation = 'source-over';
		}
		const k = Math.max(0, 1 - t / 1.2) * 18;
		layer.style.transform = `translate(${rand(-k, k)}px, ${rand(-k, k)}px) rotate(${rand(-k, k) / 6}deg)`;
		if (t >= 1.2) {
			end();
			return false;
		}
	});
	return true;
}

// ---------------------------------------------------------------- schedule

const EVENTS = { starship, chomper, scare };

function pick() {
	if (Math.random() < 1 / 8) return 'scare';
	return Math.random() < 0.5 ? 'starship' : 'chomper';
}

// Surprises only happen as a reaction to the visitor doing something: each
// click or tap (not one that follows a link away) has a 1 in 10 chance, with
// at least 30 s between surprises. Nothing ever fires on its own.
const CHANCE = 1 / 10;
const COOLDOWN = 30_000;
let last = -Infinity;
// ?ambient=starship|chomper|scare: that one fires on the next click (testing).
const forced = new URLSearchParams(location.search).get('ambient');
let pending = forced && EVENTS[forced] ? forced : null;

document.addEventListener('click', (e) => {
	const link = e.target instanceof Element && e.target.closest('a[href]');
	if (link && !link.getAttribute('href').startsWith('#')) return;
	if (screenBusy() || effects.running) return;
	const now = performance.now();
	if (!pending && (now - last < COOLDOWN || Math.random() >= CHANCE)) return;
	const name = pending ?? pick();
	pending = null;
	// Let the click's own effect land first.
	setTimeout(() => {
		if (EVENTS[name]()) last = performance.now();
	}, 250);
});
