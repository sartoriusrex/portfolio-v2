// Cheese Feud, the rules: two raccoons on the roofs of an old town throw exploding cheese at each
// other, in turns. No page in here, so scripts/feud-test.mjs can play it. The page is
// grudge-gouda-rooftops.js.

import { DOOM_AT, EXTRA_LIFE_AT, NO_HELP } from './retro-rules.js';

export const W = 320;
export const H = 200;
const GRAVITY = 110;
/** Pixels per second. A curve, so that a few points of power are easy to see where it matters (50 to 75). */
const speed = (/** @type {number} */ power) => 0.305 * power ** 1.5;
const PUSH = 1.7; // what 1 mph of wind does to a wheel, in pixels per second, every second
const BLAST = 12;
const NEAREST = 105; // the rival is at least this far away
const BODY = 7; // a raccoon is a circle, more or less
const STEP = 1 / 60;
/** What it costs, in HP: cheese in the face; cheese close by (from, down to); one crumb. */
const DIRECT = 50;
const CLOSE = [40, 15];
const CRUMB = 4;
/** A fall: HP for every pixel, from this many pixels on, and never more than this. */
const FALL = { each: 0.7, from: 5, most: 25 };
/** 10 points for every HP the rival loses, and for a knockout with 2, 3, 4 throws, or more: */
const BONUS = [500, 300, 200, 100];

/*
	The levels. hp: yours; heal: what a won round gives back; rival: the rival's HP. off: how far
	off the rival's first throw is (in degrees and points of power, roughly); learns: how much of
	that is left for the next one; wind: the strongest there is, in mph.
	grows: what every round adds, without an end. aim: what is left of off and learns; hp: more for
	the rival; heal: less for you; wind: more mph (never more than 34).
*/
export const LEVEL = {
	easy: { hp: 150, heal: 60, rival: 50, off: 42, learns: 0.93, wind: 10, grows: { aim: 0.96, hp: 3, heal: 1, wind: 0.5 } },
	medium: { hp: 120, heal: 50, rival: 60, off: 32, learns: 0.9, wind: 18, grows: { aim: 0.93, hp: 5, heal: 2, wind: 1 } },
	hard: { hp: 100, heal: 60, rival: 80, off: 16, learns: 0.82, wind: 26, grows: { aim: 0.94, hp: 0, heal: 0, wind: 0 } },
	impossible: { hp: 60, heal: 0, rival: 100, off: 6, learns: 0.5, wind: 34, grows: { aim: 0.94, hp: 0, heal: 0, wind: 0 } },
};
/** The level as it is in round n. */
export function inRound(level, n) {
	const { hp, heal, rival, off, learns, wind, grows } = LEVEL[level];
	const k = n - 1;
	return {
		hp,
		heal: Math.max(10, heal - grows.heal * k) * Number(heal > 0),
		rival: rival + grows.hp * k,
		off: Math.max(3, off * grows.aim ** k),
		learns: Math.max(0.5, learns * (1 - (1 - grows.aim) / 4) ** k),
		wind: Math.min(34, wind + grows.wind * k),
	};
}
export const WIN_ROUND = 5; // knocking out this rival on hard wins

/**
 * @param {string} level
 * @param {{ rand?: () => number, help?: typeof NO_HELP, tell?: (what: string, x?: any) => void, held?: Set<string>, lives?: number, paddle?: boolean }} [o]
 */
export function newRun(level, { rand = Math.random, help = NO_HELP, tell = () => {}, held = new Set(), lives = 0, paddle = false } = {}) {
	// A lost life is a third of your HP here. (A spare one helps later: hurt().)
	const hp = Math.round(LEVEL[level].hp * (1 + Math.min(0, lives) / 3));
	/** @type {any} */
	const s = {
		level, rand, help, tell, held, paddle,
		t: 0, n: 1, beaten: 0, score: 0, hp, most: LEVEL[level].hp, foe: 0, foeMost: LEVEL[level].rival, extraGiven: false,
		houses: [], holes: [], you: null, rival: null, wind: 0, gold: false,
		angle: 50, power: 55, hold: {}, wheels: [], crumbs: [], phase: 'aim', wait: 0, next: '', loser: '',
		throws: 0, off: 0, learns: 1, batted: false, town: 0,
		state: 'running', won: false,
	};
	newTown(s);
	return s;
}

export const doomed = (s) => s.level === 'impossible' && s.t >= DOOM_AT;

function newTown(s) {
	const { rand } = s;
	const { off, wind, rival, learns } = inRound(s.level, s.n);
	s.town += 1;
	s.houses = [];
	s.holes = [];
	s.wheels = [];
	s.crumbs = [];
	s.foe = s.foeMost = rival;
	const hill = rand() * 6.3; // towns go up and down
	for (let x = 0; x < W; ) {
		let w = 28 + Math.floor(rand() * 14);
		if (W - x - w < 28) w = W - x;
		const high = 62 + Math.sin(hill + x / 60) * 22 + (rand() - 0.5) * 34;
		s.houses.push({ x, w, top: Math.round(H - high), look: Math.floor(rand() * 1000) });
		x += w;
	}
	const stand = (/** @type {any} */ b) => ({ x: Math.round(b.x + b.w / 2), y: b.top - BODY, vy: 0, fell: 0 });
	s.you = stand(s.houses[rand() < 0.5 ? 0 : 1]);
	// The rival: any roof that is far enough away, but not about where the last one stood.
	const far = s.houses.filter((b) => b.x + b.w / 2 - s.you.x >= NEAREST);
	const fresh = far.filter((b) => !s.rival || Math.abs(b.x + b.w / 2 - s.rival.x) > 45);
	const list = fresh.length ? fresh : far;
	const home = list[Math.floor(rand() * list.length)];
	home.top = Math.round(limit(home.top + 18 - rand() * 60, 66, 160)); // a tower, or a shed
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
	s.off = off;
	s.learns = learns;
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
	for (let i = 0; i < 10; i++) {
		// The last two are for getting out of a hole.
		const angle = 38 + (i < 8 ? (i + start) % 8 : i) * 5;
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
	s.off *= s.learns + (s.help.slow() < 1 ? 0.12 : 0);
	s.phase = 'fly';
	s.tell('rivalThrow');
}

function pause(s, wait, next) {
	s.phase = 'wait';
	s.wait = wait;
	s.next = next;
}
const blast = (s, w) => BLAST + (w.mine ? (s.help.is('Big Gulp') ? 6 : 0) + (s.help.deus() ? 10 : 0) : 0);

function rivalOut(s, own) {
	const points = BONUS[limit(s.throws - 2, 0, 3)] * (s.gold ? 2 : 1);
	s.beaten += 1;
	s.loser = 'rival';
	s.wheels = [];
	addPoints(s, points);
	s.tell('hit', { x: s.rival.x, y: s.rival.y, n: points, own });
	pause(s, 1.8, 'round');
}
/** Like in the other games, but what 10,000 points bring is all of your HP. */
function addPoints(s, n) {
	s.score += n * s.help.points();
	if (s.extraGiven || s.level === 'impossible' || s.score < EXTRA_LIFE_AT) return;
	s.extraGiven = true;
	s.hp = s.most;
	s.tell('life');
}

/** how: direct, close, crumb or fall. own: by their own cheese. */
function hurt(s, who, n, how, own = false) {
	if (s.loser) return; // already flying
	const me = who === s.you;
	if (me && s.help.deus()) return;
	const lost = Math.min(n, me ? s.hp : s.foe);
	if (me) s.hp -= lost;
	else s.foe -= lost;
	// Invulnerable: it hurts, but the last HP stays.
	if (me && !s.hp && s.help.safe()) s.hp = 1;
	s.tell('hurt', { x: who.x, y: who.y, n: lost, how, me, left: me ? s.hp : s.foe });
	if (!me) {
		addPoints(s, lost * 10 * (s.gold ? 2 : 1));
		if (!s.foe) rivalOut(s, own);
		return;
	}
	if (how === 'direct' && s.help.is('Second Wind')) s.off *= 1.5;
	if (s.hp) return;
	if (s.help.once('Good Health', 'One more try, on the house.') || s.help.spareLife()) {
		s.hp = Math.ceil(s.most / 2);
		return;
	}
	s.loser = 'you';
	s.wheels = [];
	s.tell('caught', { x: who.x, y: who.y, own });
	pause(s, 1.8, 'over');
}

/** A wheel is about to get you. True: it doesn't. */
function saved(s, w) {
	if (s.help.deus()) {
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
	hurt(s, s.rival, DIRECT, 'direct');
	return true;
}

function boom(s, w) {
	const r = blast(s, w);
	const reach = r + BODY - 3;
	s.wheels = s.wheels.filter((x) => x !== w);
	s.tell('boom', { x: w.x, y: w.y, r });
	const struck = [s.rival, s.you].filter((who) => near(w, who) < reach);
	if (struck.includes(s.you) && saved(s, w)) return s.loser || after(s, w); // no hole, either
	// Not too deep under somebody's feet: they have to be able to throw out of it.
	const deep = Math.min(w.y, ...struck.map((who) => who.y + BODY + 10 - r));
	s.holes.push({ x: w.x, y: deep, r });
	for (let i = 0; i < 10; i++) {
		const a = -Math.PI * (0.05 + 0.9 * s.rand());
		const v = 70 + s.rand() * 110;
		s.crumbs.push({ x: w.x, y: deep, vx: Math.cos(a) * v, vy: Math.sin(a) * v, left: 1.4, skip: struck, mine: w.mine });
	}
	for (const who of struck) {
		const d = near(w, who);
		const own = w.mine === (who === s.you);
		if (d < BODY + 2) hurt(s, who, DIRECT, 'direct', own);
		else hurt(s, who, Math.round(CLOSE[0] + ((CLOSE[1] - CLOSE[0]) * (d - BODY - 2)) / (reach - BODY - 2)), 'close', own);
	}
	if (s.loser) return;
	if (w.mine && !struck.includes(s.rival)) s.tell('missed', { by: Math.round(w.x - s.rival.x) });
	after(s, w);
}

/** Crumbs fly, and whoever has no roof left under them comes down. True: all quiet. */
function settle(s, dt) {
	for (const c of s.crumbs) {
		c.left -= dt;
		c.vy += GRAVITY * 1.7 * dt; // fast, but they come down in the neighborhood
		c.x += c.vx * dt;
		c.y += c.vy * dt;
		const who = [s.you, s.rival].find((x) => !c.skip.includes(x) && near(c, x) < BODY + 1);
		if (who) hurt(s, who, CRUMB, 'crumb', c.mine === (who === s.you));
		if (who || solid(s, c.x, c.y)) c.left = 0;
	}
	s.crumbs = s.crumbs.filter((c) => c.left > 0);
	let quiet = !s.crumbs.length;
	for (const who of [s.you, s.rival]) {
		if (!solid(s, who.x, who.y + BODY) && who.y < H - BODY) {
			quiet = false;
			who.vy += 260 * dt;
			who.y += who.vy * dt;
			who.fell += who.vy * dt;
		} else if (who.fell) {
			const { fell } = who;
			who.vy = who.fell = 0;
			if (fell >= FALL.from) hurt(s, who, Math.round(Math.min(FALL.most, fell * FALL.each)), 'fall');
		}
	}
	return quiet;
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
	if (next === 'round' && !(s.level === 'hard' && s.n === WIN_ROUND)) {
		s.hp = Math.min(Math.max(s.hp, s.most), s.hp + inRound(s.level, s.n).heal);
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
	const quiet = settle(s, dt * (help.slow() < 0.6 ? 0.45 : 1));
	if (s.phase === 'wait') {
		s.wait -= dt;
		if (s.wait <= 0 && (quiet || s.loser)) go(s);
		return;
	}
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
