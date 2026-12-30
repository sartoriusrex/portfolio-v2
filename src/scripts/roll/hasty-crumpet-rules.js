// You're Toast, the rules: a toaster at a picnic, and squirrels that come from the sky. No page in
// here, so scripts/toast-test.mjs can play it. The page is hasty-crumpet-barrage.js.
//
// Gulls fly over and drop squirrels, who open an umbrella and take a plate. There are four plates on
// each side: once a side is full, they unplug the toaster. Crows drop walnuts on it.

import { addPoints, DOOM_AT, loseLife, NO_HELP } from './retro-rules.js';

export const W = 280;
export const H = 200;
export const GROUND = 180;
/** The toaster: what it turns around, and how long it is from there. */
export const TOASTER = { x: W / 2, y: 166, long: 13 };
export const SEATS = 4; // plates on a side
/** Where the plates are, the ones next to the toaster first. */
export const PLATES = [[100, 76, 52, 28], [180, 204, 228, 252]];
export const FAR = 1.4; // as far as it turns, in radians; 0 is straight up
export const POINTS = { gull: 50, crow: 75, squirrel: 25, early: 100, umbrella: 40, nut: 100, bonk: 100, wave: 500, shot: 1 };
export const WIN_WAVE = 5; // getting through this one on hard wins
const TOAST = 210; // pixels per second
const LOAD = 0.3; // seconds between two slices
const TURN = 3.4; // by key, radians per second
const SPIN = 9; // to where the mouse is
const OPEN = 0.55; // seconds until a squirrel opens its umbrella

/*
	The levels. birds: in the first wave, and more in every later one; every: seconds between them;
	fly, fall: pixels per second; quick: how much faster all that gets in every later wave, without an
	end; two: how likely a gull carries two; crow: the first wave with crows.
*/
export const LEVEL = {
	easy: { lives: 5, birds: 6, more: 1, every: 3.6, fly: 34, fall: 12, quick: 1.09, two: 0, crow: 4 },
	medium: { lives: 3, birds: 8, more: 2, every: 2.7, fly: 42, fall: 15, quick: 1.15, two: 0.15, crow: 3 },
	hard: { lives: 3, birds: 14, more: 3, every: 1.12, fly: 72, fall: 29, quick: 1.125, two: 0.35, crow: 1 },
	impossible: { lives: 1, birds: 30, more: 5, every: 0.9, fly: 85, fall: 32, quick: 1.2, two: 0.5, crow: 1 },
};
/** The level as it is in wave n. */
export function inWave(level, n) {
	const { birds, more, every, fly, fall, quick, two, crow } = LEVEL[level];
	const k = quick ** (n - 1);
	return { birds: birds + more * (n - 1), every: every / k, fly: fly * k, fall: fall * k, two: Math.min(0.9, two + 0.05 * (n - 1)), crows: n >= crow ? Math.min(0.4, 0.15 + 0.03 * (n - crow)) : 0 };
}

/**
 * @param {string} level
 * @param {{ rand?: () => number, help?: typeof NO_HELP, tell?: (what: string, x?: any) => void, held?: Set<string>, lives?: number, paddle?: boolean }} [o]
 */
export function newRun(level, { rand = Math.random, help = NO_HELP, tell = () => {}, held = new Set(), lives = 0, paddle = false } = {}) {
	/** @type {any} */
	const s = {
		level, rand, help, tell, held, paddle,
		t: 0, n: 1, cleared: 0, score: 0, lives: Math.max(1, LEVEL[level].lives + lives), extraGiven: false,
		birds: [], squirrels: [], seated: [], nuts: [], shots: [], leaving: [],
		a: 0, want: null, asked: false, cool: 0, turning: 0, left: 0, next: 0, calm: 0, batted: false, healed: false,
		phase: 'play', wait: 0, side: 0, state: 'running', won: false,
	};
	newWave(s);
	return s;
}

function newWave(s) {
	Object.assign(s, { left: inWave(s.level, s.n).birds, next: 0.8, batted: false });
	clear(s);
}
/** Nobody in the sky, nobody at the table. */
function clear(s) {
	Object.assign(s, { birds: [], squirrels: [], seated: [], nuts: [], shots: [], phase: 'play' });
}

export const doomed = (s) => s.level === 'impossible' && s.t >= DOOM_AT;
export const onSide = (s, side) => s.seated.filter((q) => q.side === side).length;
const tip = (s) => ({ x: TOASTER.x + Math.sin(s.a) * TOASTER.long, y: TOASTER.y - Math.cos(s.a) * TOASTER.long });
const lucky = (s) => s.help.is('Luck') && s.rand() < 0.2;

/** Point at a place in the picture. */
export function aimAt(s, x, y) {
	const a = Math.atan2(x - TOASTER.x, TOASTER.y - y);
	s.want = Math.max(-FAR, Math.min(FAR, a));
}
export function press(s, key) {
	if (key === 'fire') s.asked = s.phase === 'play';
	else s.want = null;
}

function shoot(s) {
	const { x, y } = tip(s);
	s.shots.push({ x, y, vx: Math.sin(s.a) * TOAST, vy: -Math.cos(s.a) * TOAST, a: s.a });
	s.score = Math.max(0, s.score - POINTS.shot);
	s.cool = LOAD;
	s.asked = false;
	s.tell('shoot');
}

function newBird(s, now) {
	const right = s.rand() < 0.5;
	const crow = !s.help.is('Sour Face') && s.rand() < now.crows;
	const bird = { crow, x: right ? -12 : W + 12, y: 20 + s.rand() * 34, vx: (right ? 1 : -1) * (crow ? 1.25 : 1), drops: [], gold: !crow && lucky(s) };
	const spot = () => {
		const x = 20 + s.rand() * 82;
		return s.rand() < 0.5 ? x : W - x;
	};
	for (let n = crow || s.rand() >= now.two ? 1 : 2; n > 0; n--) bird.drops.push(spot());
	s.birds.push(bird);
}

/** Points for something, and the number that floats up. */
function worth(s, what, at, times = 1) {
	const n = POINTS[what] * times * (at.gold ? 2 : 1);
	addPoints(s, n);
	s.tell(what, { x: at.x, y: at.y, n });
}

/** Somebody with a place at the table goes home. */
const goHome = (s, q) => s.leaving.push({ x: q.x, side: q.side, left: 1.6 });

/** The code hesoyam: everybody goes home, and a lost life comes back. Once per run. */
export function heal(s) {
	if (s.healed || s.state !== 'running' || s.phase !== 'play' || s.level === 'impossible') return false;
	s.healed = true;
	s.seated.forEach((q) => goHome(s, q));
	s.seated = [];
	if (s.lives < LEVEL[s.level].lives) s.lives += 1;
	s.tell('heal');
	return true;
}

/** Lunch is over: a full side, or a walnut in the slot. */
function lose(s, why, side = 0) {
	const { help } = s;
	const free = help.safe();
	if (!free) loseLife(s);
	// Whoever was still on the way comes back, one at least: losing a life doesn't end a wave.
	const left = Math.max(1, s.left + s.birds.filter((b) => b.drops.length).length);
	Object.assign(s, { phase: why, side, left, wait: why === 'raid' ? 2.4 : 1.6, over: free });
	s.tell(why, { free, side });
}
/** All four plates of a side are taken. */
function full(s, side) {
	const { help } = s;
	const home = (/** @type {string} */ how) => {
		s.seated.filter((q) => q.side === side).forEach((q) => goHome(s, q));
		s.seated = s.seated.filter((q) => q.side !== side);
		s.tell(how);
	};
	if (help.deus()) return home('shoo');
	if (s.paddle && !s.batted) {
		s.batted = true;
		return home('bat');
	}
	if (help.once('Big Burp', 'What a burp! That side of the table is empty again.')) return home('burp');
	lose(s, 'raid', side);
}

function land(s, q) {
	const side = q.x < W / 2 ? 0 : 1;
	if (!q.umbrella) {
		// Ouch. Whoever sits below is out, too.
		const below = s.seated.find((o) => Math.abs(o.x - q.x) < 10);
		if (below) {
			s.seated = s.seated.filter((o) => o !== below);
			goHome(s, below);
			worth(s, 'bonk', { ...q, y: GROUND - 10 });
		}
		goHome(s, { x: q.x, side });
		return s.tell('thud');
	}
	const taken = s.seated.filter((o) => o.side === side).map((o) => o.plate);
	const plate = [0, 1, 2, 3].filter((n) => !taken.includes(n)).sort((a, b) => Math.abs(PLATES[side][a] - q.x) - Math.abs(PLATES[side][b] - q.x))[0];
	s.seated.push({ x: q.x, side, plate, gold: q.gold });
	s.tell('land', { side, n: taken.length + 1 });
	if (taken.length + 1 >= SEATS) full(s, side);
}

/** What a slice of toast has hit, if anything. */
function hit(s, shot, r) {
	const near = (/** @type {{ x: number, y: number }} */ o, w, h) => Math.abs(o.x - shot.x) < w + r && Math.abs(o.y - shot.y) < h + r;
	const nut = s.nuts.find((o) => near(o, 4, 4));
	if (nut) {
		s.nuts = s.nuts.filter((o) => o !== nut);
		worth(s, 'nut', nut);
		return true;
	}
	const q = s.squirrels.find((o) => near(o, 4, 5));
	if (q) {
		s.squirrels = s.squirrels.filter((o) => o !== q);
		worth(s, q.t < OPEN ? 'early' : 'squirrel', q);
		return true;
	}
	const under = s.squirrels.find((o) => o.umbrella && o.t >= OPEN && near({ x: o.x, y: o.y - 10 }, 7, 3));
	if (under) {
		under.umbrella = false;
		worth(s, 'umbrella', under);
		return true;
	}
	const bird = s.birds.find((o) => near(o, 9, 4));
	if (bird) {
		s.birds = s.birds.filter((o) => o !== bird);
		worth(s, bird.crow ? 'crow' : 'gull', bird);
		return true;
	}
	return false;
}

export function update(s, dt) {
	if (s.state !== 'running') return;
	const { help, held } = s;
	s.t += dt;
	for (const q of s.leaving) {
		q.left -= dt;
		q.x += (q.side ? 70 : -70) * dt;
	}
	s.leaving = s.leaving.filter((q) => q.left > 0);
	if (s.phase !== 'play') {
		s.wait -= dt;
		if (s.wait > 0) return;
		if (s.phase === 'done') {
			if (s.level === 'hard' && s.n === WIN_WAVE) s.won = true;
			else {
				s.n += 1;
				newWave(s);
				return s.tell('next');
			}
		} else if (s.lives > 0) {
			// The wave goes on. With the shield it starts over: a win has to be earned.
			if (s.over) newWave(s);
			else clear(s);
			s.next = 1;
			s.calm = help.is('Second Wind') ? 10 : 0;
			return s.tell('again');
		}
		s.state = 'over';
		return s.tell('over');
	}

	// The toaster.
	const quick = help.speed();
	const turn = Number(held.has('right')) - Number(held.has('left'));
	if (turn) {
		s.want = null;
		// A short press only turns it a little.
		s.turning = Math.min(1, s.turning + dt * 5);
		s.a += turn * TURN * (0.35 + 0.65 * s.turning) * quick * dt;
	} else s.turning = 0;
	if (s.want !== null) s.a += Math.max(-SPIN * dt, Math.min(SPIN * dt, s.want - s.a));
	s.a = Math.max(-FAR, Math.min(FAR, s.a));
	s.cool -= dt * quick;
	const there = s.want === null || Math.abs(s.want - s.a) < 0.03;
	if (s.cool <= 0 && there && (s.asked || held.has('fire') || held.has('aim'))) shoot(s);
	const r = help.is('Big Gulp') ? 5 : 3;
	s.shots = s.shots.filter((shot) => {
		shot.x += shot.vx * dt;
		shot.y += shot.vy * dt;
		if (hit(s, shot, r) && !help.deus()) return false;
		return shot.x > -8 && shot.x < W + 8 && shot.y > -8;
	});

	// The sky.
	const now = inWave(s.level, s.n);
	s.calm = Math.max(0, s.calm - dt);
	const rush = doomed(s) ? 2 + (s.t - DOOM_AT) * 0.2 : 1;
	const time = dt * help.slow() * (s.calm > 0 ? 0.6 : 1) * rush;
	s.next -= time;
	if (s.left > 0 && s.next <= 0) {
		s.left -= 1;
		s.next = now.every * (0.7 + s.rand() * 0.6);
		newBird(s, now);
	}
	for (const b of s.birds) {
		const was = b.x;
		b.x += b.vx * now.fly * time;
		b.drops = b.drops.filter((x) => {
			if ((was - x) * (b.x - x) > 0) return true;
			if (b.crow) {
				const long = Math.hypot(TOASTER.x - b.x, TOASTER.y - b.y);
				s.nuts.push({ x: b.x, y: b.y + 5, vx: (TOASTER.x - b.x) / long, vy: (TOASTER.y - b.y) / long });
				s.tell('drop');
			} else s.squirrels.push({ x: b.x, y: b.y + 8, t: 0, vy: 0, umbrella: true, gold: b.gold });
			return false;
		});
	}
	s.birds = s.birds.filter((b) => (b.vx > 0 ? b.x < W + 14 : b.x > -14));
	for (const q of s.squirrels) {
		q.t += time;
		if (q.umbrella && q.t >= OPEN) q.vy = now.fall;
		else q.vy = Math.min(150, q.vy + 90 * time);
		q.y += q.vy * time;
	}
	for (const q of s.squirrels.filter((o) => o.y >= GROUND - 6)) {
		s.squirrels = s.squirrels.filter((o) => o !== q);
		land(s, q);
		if (s.phase !== 'play') return;
	}
	for (const n of s.nuts) {
		n.x += n.vx * now.fall * 2.4 * time;
		n.y += n.vy * now.fall * 2.4 * time;
	}
	const nut = s.nuts.find((n) => Math.hypot(n.x - TOASTER.x, n.y - TOASTER.y) < 12);
	if (nut) {
		s.nuts = s.nuts.filter((n) => n !== nut);
		if (help.deus() || help.once('Toughness', 'The walnut bounced off.')) s.tell('clang');
		else return lose(s, 'nut hit');
	}
	for (const q of s.seated) {
		const to = PLATES[q.side][q.plate];
		q.x += Math.max(-40 * dt, Math.min(40 * dt, to - q.x));
	}
	if (s.left > 0 || s.birds.length || s.squirrels.length || s.nuts.length) return;
	s.cleared += 1;
	addPoints(s, POINTS.wave);
	s.seated.forEach((q) => goHome(s, q));
	s.seated = [];
	s.phase = 'done';
	s.wait = 1.8;
	s.tell('wave', { n: POINTS.wave });
}
