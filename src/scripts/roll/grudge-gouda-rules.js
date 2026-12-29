// Cheese Feud, the rules: two raccoons on the roofs of an old town throw exploding cheese at each
// other, in turns. No page in here, so scripts/feud-test.mjs can play it. The page is
// grudge-gouda-rooftops.js.

import { addPoints, DOOM_AT, loseLife, NO_HELP } from './retro-rules.js';

export const W = 320;
export const H = 200;
const GRAVITY = 110;
/** Pixels per second. A curve, so that a few points of power are easy to see where it matters (55 to 80). */
const speed = (/** @type {number} */ power) => 0.305 * power ** 1.5;
const PUSH = 1.7; // what 1 mph of wind does to a wheel, in pixels per second, every second
const BLAST = 12;
const NEAREST = 105; // the rival is at least this far away
const BODY = 7; // a raccoon is a circle, more or less
const STEP = 1 / 60;
/** For the 1st, 2nd, 3rd throw at the same rival, then for all others. */
const POINTS = [1000, 700, 500, 300];

/*
	The levels. off: how far off the rival's first throw is (in degrees and points of power, roughly); learns:
	how much of that is left for the next one; wind: the strongest there is, in mph.
*/
export const LEVEL = {
	easy: { lives: 5, off: 34, learns: 0.9, wind: 10 },
	medium: { lives: 3, off: 24, learns: 0.85, wind: 18 },
	hard: { lives: 3, off: 10, learns: 0.66, wind: 26 },
	impossible: { lives: 1, off: 6, learns: 0.5, wind: 34 },
};
export const WIN_ROUND = 5; // hitting this rival on hard wins

/**
 * @param {string} level
 * @param {{ rand?: () => number, help?: typeof NO_HELP, tell?: (what: string, x?: any) => void, held?: Set<string>, lives?: number, paddle?: boolean }} [o]
 */
export function newRun(level, { rand = Math.random, help = NO_HELP, tell = () => {}, held = new Set(), lives = 0, paddle = false } = {}) {
	/** @type {any} */
	const s = {
		level, rand, help, tell, held, paddle,
		t: 0, n: 1, beaten: 0, score: 0, lives: Math.max(1, LEVEL[level].lives + lives), extraGiven: false,
		houses: [], holes: [], you: null, rival: null, wind: 0, gold: false,
		angle: 50, power: 55, hold: {}, wheels: [], phase: 'aim', wait: 0, next: '', loser: '',
		throws: 0, off: 0, batted: false, town: 0,
		state: 'running', won: false,
	};
	newTown(s);
	return s;
}

export const doomed = (s) => s.level === 'impossible' && s.t >= DOOM_AT;

function newTown(s) {
	const { rand } = s;
	const { off, wind } = LEVEL[s.level];
	s.town += 1;
	s.houses = [];
	s.holes = [];
	s.wheels = [];
	const hill = rand() * 6.3; // towns go up and down
	for (let x = 0; x < W; ) {
		let w = 28 + Math.floor(rand() * 14);
		if (W - x - w < 28) w = W - x;
		const high = 62 + Math.sin(hill + x / 60) * 22 + (rand() - 0.5) * 34;
		s.houses.push({ x, w, top: Math.round(H - high), look: Math.floor(rand() * 1000) });
		x += w;
	}
	const stand = (/** @type {any} */ b) => ({ x: Math.round(b.x + b.w / 2), y: b.top - BODY });
	s.you = stand(s.houses[rand() < 0.5 ? 0 : 1]);
	// The rival: any roof that is far enough away, but not about where the last one stood.
	const far = s.houses.filter((b) => b.x + b.w / 2 - s.you.x >= NEAREST);
	const fresh = far.filter((b) => !s.rival || Math.abs(b.x + b.w / 2 - s.rival.x) > 45);
	const list = fresh.length ? fresh : far;
	const home = list[Math.floor(rand() * list.length)];
	home.top = Math.round(limit(home.top + 18 - rand() * 60, 66, 172)); // a tower, or a shed
	s.rival = stand(home);
	s.wind = Math.round((rand() * 2 - 1) * wind);
	// Both can be hit, or the wind eases until they can. (Not even without wind: another town.)
	while (solve(s, s.you, s.rival, 1).miss || solve(s, s.rival, s.you, -1).miss) {
		if (!s.wind) {
			s.town -= 1;
			return newTown(s);
		}
		s.wind = Math.trunc(s.wind * 0.8);
	}
	s.gold = s.help.is('Luck') && rand() < 0.35;
	s.throws = 0;
	s.off = off * (1 - Math.min(0.45, (s.n - 1) * 0.07));
	s.batted = false;
	s.phase = 'aim';
}

export function solid(s, x, y) {
	if (y >= H) return true;
	const b = s.houses.find((h) => x >= h.x && x < h.x + h.w);
	return Boolean(b) && y >= b.top && !s.holes.some((o) => (x - o.x) ** 2 + (y - o.y) ** 2 < o.r ** 2);
}

/** A wheel as it leaves a paw. dir: 1 to the right, -1 to the left. */
export function wheel(from, dir, angle, power) {
	const a = (angle * Math.PI) / 180;
	return { x: from.x + dir * 4, y: from.y - 10, vx: Math.cos(a) * speed(power) * dir, vy: -Math.sin(a) * speed(power), t: 0 };
}
export function fly(s, w, dt) {
	w.t += dt;
	w.vx += s.wind * PUSH * dt;
	w.vy += GRAVITY * dt;
	w.x += w.vx * dt;
	w.y += w.vy * dt;
}
const near = (w, who) => Math.hypot(w.x - who.x, w.y - who.y);
const gone = (w) => w.x < -30 || w.x > W + 30;

/** Where a throw would end: how far from the target, and x. */
function tryOut(s, from, to, dir, angle, power) {
	const w = wheel(from, dir, angle, power);
	for (let i = 0; i < 400; i++) {
		fly(s, w, STEP * 1.5);
		if (near(w, to) < BODY + 2) return { miss: 0, x: w.x };
		if (gone(w) || solid(s, w.x, w.y)) break;
	}
	return { miss: near(w, to), x: w.x };
}
/** A throw that hits, or the best there is. */
export function solve(s, from, to, dir) {
	let best = { miss: 1e9, angle: 45, power: 60 };
	const start = Math.floor(s.rand() * 8);
	for (let i = 0; i < 8; i++) {
		const angle = 38 + ((i + start) % 8) * 5;
		for (let power = 30; power <= 100; power += 0.75) {
			const { miss } = tryOut(s, from, to, dir, angle, power);
			if (miss < best.miss) best = { miss, angle, power };
			if (!miss) return best;
		}
	}
	return best;
}
/** The way your wheel would take, a point every 1/15 s. part: how much of it (1 = all). */
export function path(s, part) {
	const w = wheel(s.you, 1, s.angle, s.power);
	const list = [];
	for (let i = 0; i < 300 && !gone(w) && !solid(s, w.x, w.y); i++) {
		fly(s, w, STEP);
		if (i % 4 === 3) list.push({ x: w.x, y: w.y });
	}
	return list.slice(0, Math.ceil(list.length * part));
}

const limit = (v, low, high) => Math.max(low, Math.min(high, v));
export function setAim(s, angle, power) {
	s.angle = limit(angle, 0, 90);
	s.power = limit(power, 5, 100);
}
/** A finger or the mouse pulls the aim to where it is. */
export function aimAt(s, x, y) {
	if (s.phase !== 'aim') return;
	const [dx, dy] = [x - s.you.x, s.you.y - 10 - y];
	setAim(s, (Math.atan2(dy, Math.max(0, dx)) * 180) / Math.PI, Math.hypot(dx, dy));
}
const TURN = { up: [1, 0], down: [-1, 0], right: [0, 1], left: [0, -1] };
/** One press is one step; whoever holds it gets more (update). */
export function press(s, key) {
	if (key === 'fire') return throwIt(s);
	if (s.phase !== 'aim') return;
	const [a, p] = TURN[key];
	setAim(s, Math.round(s.angle) + a, Math.round(s.power) + p);
	s.hold[key] = 0;
}

function throwIt(s) {
	if (s.phase !== 'aim' || s.state !== 'running') return;
	s.throws += 1;
	s.wheels.push({ ...wheel(s.you, 1, s.angle, s.power), mine: true });
	s.phase = 'fly';
	s.tell('throw');
}
function rivalThrows(s, exact = false) {
	const best = solve(s, s.rival, s.you, -1);
	// A throw at somebody close goes less wrong: more of it, so that every place is as safe.
	const close = (250 / (s.rival.x - s.you.x)) ** 0.67;
	const off = exact ? 0 : s.off * close * (s.help.is('Sour Face') ? 1.6 : 1);
	const wide = () => s.rand() + s.rand() - 1; // mostly a little
	const w = wheel(s.rival, -1, limit(best.angle + wide() * off * 0.6, 10, 88), limit(best.power + wide() * off * 0.6, 10, 100));
	s.wheels.push({ ...w, mine: false });
	s.off *= LEVEL[s.level].learns + (s.help.slow() < 1 ? 0.12 : 0);
	s.phase = 'fly';
	s.tell('rivalThrow');
}

function pause(s, wait, next) {
	s.phase = 'wait';
	s.wait = wait;
	s.next = next;
}
const blast = (s, w) => BLAST + (w.mine ? (s.help.is('Big Gulp') ? 6 : 0) + (s.help.deus() ? 10 : 0) : 0);

function rivalOut(s, w, n) {
	const points = n * (s.gold ? 2 : 1);
	s.beaten += 1;
	s.loser = 'rival';
	addPoints(s, points);
	s.tell('hit', { x: s.rival.x, y: s.rival.y, n: points, own: !w.mine });
	s.wheels = [];
	pause(s, 1.8, 'round');
}

/** A wheel is about to get you. True: it doesn't. */
function saved(s, w) {
	if (s.help.safe()) {
		s.tell('bounce');
		return true;
	}
	if (s.paddle && !s.batted) {
		s.batted = true;
		s.tell('bat');
		return true;
	}
	if (s.help.once('Toughness', 'You barely felt that one.')) return true;
	if (w.mine || !s.help.once('Big Burp', 'Return to sender.')) return false;
	rivalOut(s, w, 300);
	return true;
}

function boom(s, w) {
	const r = blast(s, w);
	s.holes.push({ x: w.x, y: w.y, r });
	s.wheels = s.wheels.filter((x) => x !== w);
	s.tell('boom', { x: w.x, y: w.y, r });
	if (near(w, s.rival) < r + BODY - 3) return rivalOut(s, w, w.mine ? POINTS[Math.min(3, s.throws - 1)] : 200);
	if (near(w, s.you) < r + BODY - 3) {
		if (saved(s, w)) return s.phase === 'wait' || after(s, w);
		loseLife(s);
		s.loser = 'you';
		s.wheels = [];
		s.tell('caught', { x: s.you.x, y: s.you.y, own: w.mine });
		return pause(s, 1.8, s.lives > 0 ? 'again' : 'over');
	}
	if (w.mine) s.tell('missed', { by: Math.round(w.x - s.rival.x) });
	after(s, w);
}
/** Whose turn it is once a wheel is gone. */
function after(s, w) {
	if (s.wheels.length) return;
	pause(s, w.mine ? 0.9 : 0.5, w.mine ? 'rival' : 'you');
}

function go(s) {
	const { next } = s;
	s.loser = '';
	if (next === 'rival') return rivalThrows(s, doomed(s));
	if (next === 'you') {
		s.phase = 'aim';
		return s.tell('turn');
	}
	if (next === 'again') {
		newTown(s);
		if (s.help.is('Second Wind')) s.off *= 1.6;
		return s.tell('again');
	}
	if (next === 'round' && !(s.level === 'hard' && s.n === WIN_ROUND)) {
		s.n += 1;
		newTown(s);
		return s.tell('cleared');
	}
	s.won = next === 'round';
	s.state = 'over';
	s.tell('over');
}

export function update(s, dt) {
	if (s.state !== 'running') return;
	const { held, help } = s;
	s.t += dt;
	if (s.phase === 'wait') {
		s.wait -= dt;
		if (s.wait <= 0) go(s);
		return;
	}
	// Whoever has no roof left comes down with it.
	for (const who of [s.you, s.rival]) if (!solid(s, who.x, who.y + BODY)) who.y = Math.min(H - BODY, who.y + 70 * dt);

	if (s.phase === 'aim') {
		for (const key of Object.keys(TURN)) {
			if (!held.has(key)) continue;
			s.hold[key] = (s.hold[key] ?? 0) + dt;
			if (s.hold[key] > 0.28) setAim(s, s.angle + TURN[key][0] * 34 * help.speed() * dt, s.power + TURN[key][1] * 38 * help.speed() * dt);
		}
		if (doomed(s)) rivalThrows(s, true); // no more turns
		return;
	}

	const slow = help.slow() < 0.6; // Bullet Time
	const time = dt * (slow ? 0.45 : 1);
	for (const w of [...s.wheels]) {
		if (slow && w.mine) w.vx += (Number(held.has('right')) - Number(held.has('left'))) * 90 * time;
		fly(s, w, time);
		const target = w.mine ? s.rival : s.you;
		const own = w.t > 0.35 && near(w, w.mine ? s.you : s.rival) < BODY;
		if (near(w, target) < BODY + 2 || own || solid(s, w.x, w.y)) {
			boom(s, w);
			if (s.phase === 'wait') return;
		} else if (gone(w)) {
			s.wheels = s.wheels.filter((x) => x !== w);
			if (w.mine) s.tell('missed', { by: Math.round(w.x - s.rival.x) });
			after(s, w);
		}
	}
}
