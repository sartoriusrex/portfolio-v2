// glurpglurp: the screen dims, an orange hamster scurries in to the middle of
// the bottom of the screen, and a giant bare right foot (with two toe rings,
// turned 45 degrees) on a muscular leg in heart-print boxers (foot-art.js) stomps it
// flat. ~6 s. A Dungeon Crawler Carl homage; the pixel art and the sounds are our own. Esc or a click ends it (and is used up). With animations
// paused: one still frame of the foot, planted in the splatter.

import { FOOT, FOOT_COLORS } from './foot-art.js';
import { claimCheat, dismissOn, flipped, hideToast, loop, motionOff, noise, pixelLayer, rand, sprite, toast, tone } from './fx.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, k) => a + (b - a) * k;
const span = (t, a, b) => clamp((t - a) / (b - a));
const ease = (k) => k * k * (3 - 2 * k);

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

const FOOT_CX = 37; // the middle of the foot itself (the thigh is wider)
// How far the lowest toe reaches below the floor line (the hamster's feet): the
// foot is seen a little from above, so its toes are nearer and lower than its heel.
const FOOT_DROP = 11;

/** The foot and the leg above it, `tall` pixels high (a very tall window gets more boxers). */
function makeFoot(tall) {
	const more = Array(Math.max(0, tall - FOOT.length)).fill(FOOT[0]);
	return sprite([...more, ...FOOT].slice(-tall), FOOT_COLORS);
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
		disc(g, cx, gy, 40 * k + grow, 8 * k + grow);
		for (const b of pool) disc(g, cx + b.x * k, gy + b.y, b.r * k + grow, b.r * 0.5 * k + grow);
	}
	g.fillStyle = '#e81414';
	for (const b of pool) if (b.shine) g.fillRect(Math.round(cx + b.x * k), Math.round(gy + b.y - 1), Math.ceil(b.r * 0.6 * k), 1);
}

function makePool() {
	const pool = [];
	for (let i = 0; i < 26; i++) {
		const side = i % 2 ? 1 : -1;
		pool.push({ x: side * rand(24, 56), y: rand(-7, 7), r: rand(1.5, 7), shine: i % 3 === 0 });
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
	// Wide screens show the leg up to the knee (about 125 px); upright ones have room
	// for the hem of the boxers too (166 px up). The foot (75 px wide) must fit a
	// phone. Half steps, so small screens don't lose too much.
	const rows = innerWidth > innerHeight ? 128 : 190;
	const { g, W, H, remove } = pixelLayer(clamp(Math.floor(Math.min(innerWidth / 92, innerHeight / rows) * 2) / 2, 1.5, 9));
	const cx = Math.round(W / 2);
	const gy = H - Math.max(13, Math.round(H * 0.11)); // the floor
	const foot = makeFoot(gy + FOOT_DROP + 4); // spare rows on top: the landing jolts it down 3
	const footX = cx - FOOT_CX;
	const footY = gy + FOOT_DROP - foot.height; // where it stands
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
	const verdict = () => toast('Hnnnnnnnggggggghhh!', 2600, '#ff8a8a');
	const dim = (a) => {
		g.fillStyle = `rgba(8,4,12,${0.74 * a})`;
		g.fillRect(0, 0, W, H);
	};

	if (motionOff()) {
		dim(1);
		drawPool(g, pool, cx, gy, 1);
		g.drawImage(foot, footX, footY);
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
				g.drawImage(foot, footX, Math.round(lerp(-foot.height, footY, f * f)));
			}
		} else {
			at(t, STOMP, 'stomp', () => {
				thud();
				squelch();
				verdict();
				for (let i = 0; i < 150; i++) {
					const side = i % 2 ? 1 : -1;
					drops.push({ x: cx + side * rand(18, 36), y: gy - rand(0, 4), vx: side * rand(15, 130), vy: -rand(20, 150), c: BLOOD[i % 4], s: Math.random() < 0.35 ? 2 : 1, z: rand(-8, 9), rest: false });
				}
			});
			at(t, LIFT, 'lift', peel);
			drawPool(g, pool, cx, gy, 0.35 + 0.65 * (1 - (1 - span(t, STOMP, STOMP + 0.5)) ** 3));
			if (t > LIFT) g.drawImage(FLAT, cx - 16, gy - 4);
			// It rests a moment, twists once to be sure, then goes back up.
			const up = ease(span(t, LIFT, LIFT + 0.6));
			const twist = t > 3.4 && t < 3.9 ? Math.round(Math.sin(((t - 3.4) / 0.5) * Math.PI * 2) * 2) : 0;
			if (up < 1) g.drawImage(foot, footX + twist, Math.round(footY - up * (foot.height + 4)));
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
