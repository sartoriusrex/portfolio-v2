// glurpglurp: the screen dims, an orange hamster scurries in to the middle of
// the bottom of the screen, and a giant bare right foot (with a toe ring)
// stomps it flat. ~6 s. A Dungeon Crawler Carl homage; the pixel art and the
// sounds are our own. Esc or a click ends it (and is used up). With animations
// paused: one still frame of the foot, planted in the splatter.

import { claimCheat, dismissOn, flipped, hideToast, loop, motionOff, noise, pixelLayer, rand, sprite, toast, tone } from './fx.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, k) => a + (b - a) * k;
const span = (t, a, b) => clamp((t - a) / (b - a));
const ease = (k) => k * k * (3 - 2 * k);
const INK = '#1a0a0c';

// ---------------------------------------------------------------- the hamster

const FUR = { o: '#f08a24', O: '#ffb35c', d: '#b45a10', w: '#fff1dc', p: '#ffa3a3', k: '#12080a', g: '#ffffff', n: '#e0607a' };
const BODY = [
	'................dd......',
	'........oooo...dppd.....',
	'.....oooooooooooddoo....',
	'...oooOOOOOoooooooooo...',
	'..oooOOOOOOoooooogkooo..',
	'.oooooOOOooooooookkoooon',
	'.oooooooooooooooooowwwww',
	'doooooooooooooooowwwwww.',
	'ddooooooowwwwwooowwwww..',
	'.dooooowwwwwwwwwwwww....',
	'..ddooowwwwwwwwwwdd.....',
];
// Facing right: two running frames, and one standing still.
const [RUN_A, RUN_B, STAND] = [
	['...pp...........pp......', '..pp.............pp.....'],
	['......pp.....pp.........', '.......pp...pp..........'],
	['....ppp.......ppp.......', '........................'],
].map((legs) => sprite([...BODY, ...legs], FUR));
// Cartoon flat, with X's for eyes.
const FLAT = sprite(
	[
		'.....pp..............dppd...pp..',
		'...oooooooooooooooooooddooooo...',
		'.ooOOOOOOooooooooookokoookoko..',
		'poooOOOoooooooooooookoooookooon',
		'pdooowwwwwwwwwwwwookokoookokowp',
		'.ddoowwwwwwwwwwwwwwoooowwwwwwd..',
		'...dddddddddddddddddddddddddd...',
	],
	FUR,
);
const HAM_W = 24;

// ---------------------------------------------------------------- the foot

const SKIN = ['#7c4238', '#b06a5c', '#d99683', '#f0b9a3', '#fad5c2', '#ffebdf'];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const FOOT_W = 76;
const FOOT_CX = 38;
// Big toe first. A right foot seen from the front, so the big toe is on our
// right: [center x, center y (0 = the floor), half width, half height].
const TOES = [
	[21, -12, 9.6, 12],
	[5.5, -12, 6, 12],
	[-6, -12, 5.6, 11],
	[-16.5, -13, 5.2, 10],
	[-26, -14.5, 4.8, 8.5],
];

/** Half width and center of the foot and leg at height h above the floor. */
function profile(h) {
	const keys = [
		// h, center, half width
		[14, -2.5, 27],
		[21, -1.5, 31],
		[30, -0.5, 27.5],
		[40, 1, 20],
		[48, 1.5, 15],
		[56, 1.5, 13],
		[66, 1.5, 13.2],
		[84, 0.8, 17],
		[104, 0, 21],
		[130, 0, 22],
	];
	let i = 0;
	while (i < keys.length - 2 && h > keys[i + 1][0]) i++;
	const [h0, c0, w0] = keys[i];
	const [h1, c1, w1] = keys[i + 1];
	const k = ease(clamp((h - h0) / (h1 - h0)));
	return [lerp(c0, c1, k), lerp(w0, w1, k)];
}

/**
 * The foot as a canvas FOOT_W wide and `tall` high, toes on the bottom edge,
 * the leg running off the top. Shaded from a height field, in six skin tones.
 */
function makeFoot(tall) {
	const c = document.createElement('canvas');
	c.width = FOOT_W;
	c.height = tall;
	const g = c.getContext('2d');
	const field = (x, y) => {
		const h = tall - y;
		const dx = x - FOOT_CX;
		let z = -1;
		if (h > 15) {
			const [mid, half] = profile(h);
			const u = (dx - mid) / half;
			if (Math.abs(u) < 1) {
				// The top of the foot slopes toward us as it nears the toes.
				z = Math.sqrt(1 - u * u) * half * 0.62 + Math.max(0, 50 - h) * 0.42;
				// Tendons fanning out to the toes.
				if (h > 23 && h < 46) for (const [tx] of TOES) z += 0.5 * Math.exp(-(((dx - lerp(tx, 1.5, (h - 12) / 40)) / 1.3) ** 2));
				// Shin bone.
				if (h > 58) z += 1.1 * Math.exp(-(((dx - 3) / 3) ** 2));
			}
		}
		// Ankle bones: the inner one (our right) sits higher.
		for (const [ax, ah, r] of [
			[13.5, 53, 5.2],
			[-10.5, 48, 5],
		]) {
			const q = ((dx - ax) / r) ** 2 + ((h - ah) / r) ** 2;
			if (q < 1) z = Math.max(z, Math.sqrt(1 - q) * r * 0.9 + 4.5);
		}
		for (const [tx, ty, rx, ry] of TOES) {
			const q = ((dx - tx) / rx) ** 2 + ((-h - ty) / ry) ** 2;
			if (q < 1) z = Math.max(z, Math.sqrt(1 - q) * rx * 1.15 + 23);
		}
		return z;
	};
	for (let y = 0; y < tall; y++)
		for (let x = 0; x < FOOT_W; x++) {
			const z = field(x, y);
			if (z < 0) continue;
			const l = field(x - 1, y);
			const r = field(x + 1, y);
			const u = y ? field(x, y - 1) : z;
			const d = y < tall - 1 ? field(x, y + 1) : -1;
			if (l < 0 || r < 0 || u < 0 || d < 0) {
				g.fillStyle = INK;
			} else {
				// Light from the upper left.
				const nx = clamp((r - l) / 2, -3, 3);
				const ny = clamp((d - u) / 2, -3, 3);
				const lit = (nx * 0.45 + ny * 0.5 + 0.85) / Math.hypot(nx, ny, 1);
				const v = clamp(0.2 + lit * 0.72) * 5 + (BAYER[(y % 4) * 4 + (x % 4)] / 16 - 0.5) * 0.7;
				g.fillStyle = SKIN[clamp(Math.round(v), 0, 5)];
			}
			g.fillRect(x, y, 1, 1);
		}
	const px = (color, x, h, w = 1, hh = 1) => {
		g.fillStyle = color;
		g.fillRect(Math.round(FOOT_CX + x), Math.round(tall - h), w, hh);
	};
	// Toenails.
	TOES.forEach(([tx, ty, rx], i) => {
		const w = Math.round(rx * (i ? 0.95 : 1.1));
		const h = i ? 5 : 7;
		const top = -ty + (i ? -2 : -1);
		const x = tx - w / 2;
		px('#c98476', x - 1, top + 1, w + 2, h + 1);
		px('#ffd9d2', x, top, w, h);
		px('#fff4f0', x, top, w, 1);
		px('#fffaf5', x, top - h + 1, w, 1);
	});
	// The toe ring, on the second toe: a gold band with a pink stone.
	const [rx0] = TOES[1];
	px('#7a4b00', rx0 - 6, 17, 12, 4);
	px('#f5c400', rx0 - 6, 17, 12, 3);
	px('#fff3a0', rx0 - 5, 17, 4, 1);
	px('#7a1050', rx0 - 2, 19, 5, 5);
	px('#ff3cc8', rx0 - 1, 18, 3, 3);
	px('#ffd0f2', rx0 - 1, 18, 1, 1);
	// A few leg hairs.
	for (let h = 68, i = 0; h < tall - 2; h += 5, i++) px(SKIN[1], [-8, 6, -3, 9, -11, 2][i % 6], h, 1, 2);
	return c;
}

// ---------------------------------------------------------------- blood

const BLOOD = ['#c80000', '#a40000', '#e81414', '#820000'];

function disc(g, cx, cy, rx, ry) {
	for (let dy = -Math.floor(ry); dy <= ry; dy++) {
		const w = Math.round(rx * Math.sqrt(1 - (dy / (ry + 0.5)) ** 2));
		g.fillRect(Math.round(cx - w), Math.round(cy + dy), w * 2 + 1, 1);
	}
}

/** The pool on the floor: k 0..1 is how far it has spread. */
function drawPool(g, pool, cx, gy, k) {
	for (const [color, grow] of [
		['#5a0008', 1],
		['#a4000a', 0],
	]) {
		g.fillStyle = color;
		disc(g, cx, gy + 1, 40 * k + grow, 3 + grow);
		for (const b of pool) disc(g, cx + b.x * k, gy + b.y, b.r * k + grow, b.r * 0.4 * k + grow);
	}
	g.fillStyle = '#e81414';
	for (const b of pool) if (b.shine) g.fillRect(Math.round(cx + b.x * k), Math.round(gy + b.y - 1), Math.ceil(b.r * 0.6 * k), 1);
}

function makePool() {
	const pool = [];
	for (let i = 0; i < 26; i++) {
		const side = i % 2 ? 1 : -1;
		pool.push({ x: side * rand(24, 56), y: rand(-1, 4), r: rand(1.5, 7), shine: i % 3 === 0 });
	}
	return pool;
}

// ---------------------------------------------------------------- the scene

const squeal = () => {
	tone({ freq: 2100, to: 3400, type: 'triangle', dur: 0.09, vol: 0.12 });
	tone({ freq: 3200, to: 2300, type: 'triangle', at: 0.1, dur: 0.12, vol: 0.12 });
};
const patter = () => noise({ dur: 0.03, vol: 0.06, type: 'highpass', freq: 2600 });
const thud = () => {
	tone({ freq: 80, to: 28, type: 'sine', dur: 0.55, vol: 0.6 });
	noise({ dur: 0.3, vol: 0.45, type: 'lowpass', freq: 260 });
};
const squelch = () => {
	noise({ at: 0.04, dur: 0.38, vol: 0.4, type: 'lowpass', freq: 1700, to: 170, q: 7 });
	tone({ freq: 180, to: 50, type: 'sawtooth', at: 0.04, dur: 0.3, vol: 0.12 });
};
/** The foot peeling off again. */
const peel = () => noise({ dur: 0.3, vol: 0.22, type: 'bandpass', freq: 300, to: 1500, q: 6 });

/** The hamster and the foot. Returns false if the screen is taken. */
export function glurp() {
	const release = claimCheat({ quiet: true });
	if (!release) return false;
	// The foot is 76 px wide: about half the height of a wide screen, or most
	// of the width of a phone.
	const { g, W, H, remove } = pixelLayer(clamp(Math.floor(Math.min(innerWidth / 92, innerHeight / 112)), 2, 9));
	const cx = Math.round(W / 2);
	const gy = H - Math.max(8, Math.round(H * 0.09)); // the floor
	const foot = makeFoot(gy + 6);
	const footX = cx - FOOT_CX;
	const pool = makePool();
	let ended = false;
	let stopLoop = () => {};
	let timer = 0;

	const finish = () => {
		if (ended) return;
		ended = true;
		stopLoop();
		clearTimeout(timer);
		undo();
		remove();
		hideToast();
		release();
	};
	const undo = dismissOn(finish, { swallowClicks: true });
	const verdict = () => toast('Splat. The crowd goes wild!', 2600, '#ff8a8a');
	const dim = (a) => {
		g.fillStyle = `rgba(8,4,12,${0.74 * a})`;
		g.fillRect(0, 0, W, H);
	};

	if (motionOff()) {
		dim(1);
		drawPool(g, pool, cx, gy, 1);
		g.drawImage(foot, footX, gy + 2 - foot.height);
		for (let i = 0; i < 70; i++) {
			g.fillStyle = BLOOD[i % 4];
			const s = Math.round(rand(1, 3));
			g.fillRect(Math.round(cx + (i % 2 ? 1 : -1) * rand(32, 60)), Math.round(gy - rand(0, 26)), s, s);
		}
		thud();
		squelch();
		verdict();
		timer = window.setTimeout(finish, 3400);
		return true;
	}

	const ARRIVE = 2.0; // the hamster stops in the middle
	const STOMP = 2.75; // the foot lands
	const LIFT = 4.3;
	const OUT = 5.7;
	const DUR = 6.4;
	const FALL = 0.13; // seconds the foot takes to come down
	const drops = [];
	const done = new Set();
	/** Runs fn once, the first frame at or after `when`. */
	const at = (t, when, name, fn) => {
		if (t < when || done.has(name)) return;
		done.add(name);
		fn();
	};
	let steps = 0;

	stopLoop = loop((dt, t) => {
		if (ended) return false;
		g.setTransform(1, 0, 0, 1, 0, 0);
		g.clearRect(0, 0, W, H);
		const fade = Math.min(ease(span(t, 0, 0.4)), 1 - ease(span(t, OUT, DUR)));
		dim(fade);
		g.globalAlpha = fade;
		// One short jolt when it lands.
		const jolt = t > STOMP ? Math.max(0, 1 - (t - STOMP) / 0.45) : 0;
		g.setTransform(1, 0, 0, 1, 0, Math.round(Math.sin((t - STOMP) * 50) * 3 * jolt));

		if (t < STOMP) {
			const k = span(t, 0.35, ARRIVE);
			const x = lerp(-HAM_W - 2, cx - HAM_W / 2, 1 - (1 - k) ** 1.5);
			// The foot's shadow grows around him.
			const sh = span(t, ARRIVE + 0.15, STOMP);
			if (sh > 0) {
				g.fillStyle = `rgba(0,0,0,${0.55 * sh})`;
				disc(g, cx, gy, 10 + 28 * sh, 2 + sh);
			}
			const running = k > 0 && k < 1;
			const step = Math.floor(t * 14);
			if (running && step !== steps) {
				steps = step;
				patter();
			}
			let img = running ? (step % 2 ? RUN_A : RUN_B) : STAND;
			// He stops, looks back... and sees it coming.
			if (t > ARRIVE + 0.25 && t < ARRIVE + 0.5) img = LOOK_BACK;
			g.drawImage(img, Math.round(x), gy - 12 - (running && step % 2 ? 1 : 0));
			at(t, 0.6, 'squeak1', squeal);
			at(t, STOMP - 0.22, 'squeak2', squeal);
			if (t > STOMP - FALL) {
				const f = span(t, STOMP - FALL, STOMP);
				g.drawImage(foot, footX, Math.round(lerp(-foot.height, gy + 2 - foot.height, f * f)));
			}
		} else {
			at(t, STOMP, 'stomp', () => {
				thud();
				squelch();
				verdict();
				for (let i = 0; i < 150; i++) {
					const side = i % 2 ? 1 : -1;
					drops.push({ x: cx + side * rand(18, 36), y: gy - rand(0, 4), vx: side * rand(15, 130), vy: -rand(20, 150), c: BLOOD[i % 4], s: Math.random() < 0.35 ? 2 : 1, z: rand(-1, 5), rest: false });
				}
			});
			at(t, LIFT, 'lift', peel);
			drawPool(g, pool, cx, gy, 0.35 + 0.65 * (1 - (1 - span(t, STOMP, STOMP + 0.5)) ** 3));
			if (t > LIFT) g.drawImage(FLAT, cx - 16, gy - 4);
			// It rests a moment, twists once to be sure, then goes back up.
			const up = ease(span(t, LIFT, LIFT + 0.6));
			const twist = t > 3.4 && t < 3.9 ? Math.round(Math.sin(((t - 3.4) / 0.5) * Math.PI * 2) * 2) : 0;
			if (up < 1) g.drawImage(foot, footX + twist, Math.round(gy + 2 - foot.height - up * (foot.height + 4)));
			for (const d of drops) {
				if (!d.rest) {
					d.vy += 260 * dt;
					d.x += d.vx * dt;
					d.y += d.vy * dt;
					if (d.vy > 0 && d.y >= gy + d.z) {
						d.y = gy + d.z;
						d.rest = true;
					}
				}
				g.fillStyle = d.c;
				g.fillRect(Math.round(d.x), Math.round(d.y), d.rest ? d.s + 1 : d.s, d.s);
			}
		}
		g.globalAlpha = 1;
		if (t > DUR) {
			finish();
			return false;
		}
	});
	return true;
}

const LOOK_BACK = flipped(STAND);
