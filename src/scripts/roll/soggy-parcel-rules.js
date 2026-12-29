// Hop to It, the rules: a kangaroo with the mail, a busy road, a river, and five front doors.
// No page in here, so scripts/hop-test.mjs can play it. The page is soggy-parcel-boulevard.js.
// Places are in tiles, from the left edge of what stands there: (3, 4) covers 3 to 4 across.

import { addPoints, DOOM_AT, loseLife, NO_HELP } from './retro-rules.js';

export const COLS = 13;
export const ROWS = 13;
/** The rows, from the top: doors, river, island, road, post office. */
export const RIVER = [1, 2, 3, 4, 5];
export const ISLAND = 6;
export const ROAD = [7, 8, 9, 10, 11];
export const START = 12;
export const DOORS = [0.5, 3.25, 6, 8.75, 11.5];
export const POINTS = { row: 10, door: 100, second: 5, cookie: 200, parcel: 300, street: 500 };
export const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const HOP = 0.13; // seconds in the air
const HOLD = 0.34; // a key that stays down hops again after this...
const AGAIN = 0.22; // ...and then every so often
const DOOR_WIDE = 0.62; // how far off the middle still gets in
/** A hippo: up, bubbles, under water, and all over again. */
const DIVE = { every: 6, warn: 1, under: 1.5 };
/** The dog: its nose first, then the rest. */
const DOG = { every: 8, nose: 1, out: 3 };

/*
	The levels. speed: of everything that moves, times `grows` for every later street, without an
	end; cars: more of them per lane; clock: seconds per letter, times `shorter`; dive: how many of
	the hippos dive, more in every street; dog: the street from which on there is one.
*/
export const LEVEL = {
	easy: { lives: 5, speed: 0.52, grows: 1.07, cars: 0, clock: 60, shorter: 0.96, dive: 0, dog: 3 },
	medium: { lives: 3, speed: 0.66, grows: 1.1, cars: 0, clock: 45, shorter: 0.95, dive: 0.1, dog: 2 },
	hard: { lives: 3, speed: 1.3, grows: 1.12, cars: 2, clock: 26, shorter: 0.94, dive: 0.7, dog: 1 },
	impossible: { lives: 1, speed: 1.7, grows: 1, cars: 2, clock: 20, shorter: 1, dive: 1, dog: 1 },
};
export const WIN_STREET = 3; // finishing this street on hard wins

/** The level as it is in street n. */
export function inStreet(level, n) {
	const { speed, grows, cars, clock, shorter, dive, dog } = LEVEL[level];
	const k = n - 1;
	return { speed: speed * grows ** k, cars: Math.min(2, cars + Math.floor(k / 3)), clock: Math.max(15, clock * shorter ** k), dive: Math.min(1, dive + 0.15 * k), dog: n >= dog };
}

/** What drives and floats, from the bottom of the road up. most: how many fit at the start. */
const LANES = [
	{ row: 11, kind: 'tractor', dir: -1, len: 2, v: 1.1, n: 3 },
	{ row: 10, kind: 'bike', dir: 1, len: 1, v: 1.6, n: 4 },
	{ row: 9, kind: 'car', dir: -1, len: 1.5, v: 2.1, n: 3 },
	{ row: 8, kind: 'cheese', dir: 1, len: 2.5, v: 1.4, n: 2 },
	{ row: 7, kind: 'tram', dir: -1, len: 5, v: 2.6, n: 1 },
	{ row: 5, kind: 'hippo', dir: -1, len: 3, v: 1.1, n: 4 },
	{ row: 4, kind: 'log', dir: 1, len: 3, v: 0.9, n: 4 },
	{ row: 3, kind: 'log', dir: 1, len: 5, v: 1.7, n: 3 },
	{ row: 2, kind: 'hippo', dir: -1, len: 2, v: 1.2, n: 5 },
	{ row: 1, kind: 'log', dir: 1, len: 4, v: 1.2, n: 3 },
];
const AROUND = 20; // tiles until a lane starts over: more than anybody sees

/**
 * @param {string} level
 * @param {{ rand?: () => number, help?: typeof NO_HELP, tell?: (what: string, x?: any) => void, held?: Set<string>, lives?: number, paddle?: boolean }} [o]
 */
export function newRun(level, { rand = Math.random, help = NO_HELP, tell = () => {}, held = new Set(), lives = 0, paddle = false } = {}) {
	/** @type {any} */
	const s = {
		level, rand, help, tell, held, paddle,
		t: 0, n: 1, brought: 0, score: 0, lives: Math.max(1, LEVEL[level].lives + lives), extraGiven: false,
		lanes: [], doors: [], dog: null, dogIn: 0, cookie: null, cookieIn: 0, parcelIn: 0,
		hero: { x: 6, y: START, dir: 'up', hop: null, parcel: false }, best: START, left: 0, clock: 0,
		next: null, since: 0, safe: 0, batted: false, rod: 0, rodUsed: false, phase: 'play', wait: 0,
		state: 'running', won: false,
	};
	newStreet(s);
	return s;
}

function newStreet(s) {
	const { rand } = s;
	const now = inStreet(s.level, s.n);
	const flip = s.n % 2 ? 1 : -1; // the other way around in every other street
	s.lanes = LANES.map(({ row, kind, dir, len, v, n }) => {
		const road = row > ISLAND;
		const many = n + (road && len < 3 ? now.cars : 0);
		// Even gaps, then a push for each: never so far that nobody fits through.
		const gap = AROUND / many;
		const push = Math.max(0, Math.min(1.2, gap - len - 2.2));
		const start = rand() * gap;
		const items = Array.from({ length: many }, (_, i) => ({
			x: start + i * gap + rand() * push - len, len, off: 0, parcel: false,
			dives: kind === 'hippo' && rand() < now.dive, at: rand() * DIVE.every,
		}));
		return { row, kind, road, v: v * dir * flip * now.speed * (0.92 + rand() * 0.16), items };
	});
	s.doors = DOORS.map(() => false);
	s.dog = s.cookie = null;
	s.dogIn = 4 + rand() * 3;
	s.cookieIn = 5 + rand() * 5;
	s.parcelIn = 2 + rand() * 6;
	s.batted = false;
	s.clock = now.clock;
	s.dogs = now.dog;
	goHome(s, 0);
}
function goHome(s, safe) {
	Object.assign(s.hero, { x: 6, y: START, dir: 'up', hop: null, parcel: false });
	s.best = START;
	s.left = s.clock;
	s.next = null;
	s.since = s.t;
	s.safe = safe;
	s.phase = 'play';
}

export const doomed = (s) => s.level === 'impossible' && s.t >= DOOM_AT;
export const laneAt = (s, row) => s.lanes.find((l) => l.row === row);
/** How fast a lane goes right now, tiles per second. */
export const pace = (s, lane) => lane.v * s.help.slow() * (doomed(s) ? 2.5 : 1);
/** 'up', 'warn' or 'under', in so many seconds. */
export function dive(s, item, later = 0) {
	if (!item.dives) return 'up';
	const t = (item.at + later) % DIVE.every;
	return t < DIVE.under ? 'under' : t > DIVE.every - DIVE.warn ? 'warn' : 'up';
}

/** Where something is in so many seconds, seen from a place on the same lane. */
const then = (s, lane, item, later) => {
	let x = item.x + pace(s, lane) * later;
	if (lane.v > 0 && x > COLS) x -= AROUND;
	if (lane.v < 0 && x + item.len < 0) x += AROUND;
	return x;
};
/** What would run over somebody at x. */
export function hits(s, row, x, later = 0) {
	const lane = laneAt(s, row);
	if (!lane?.road) return null;
	return lane.items.find((i) => {
		const at = then(s, lane, i, later);
		return i.off <= later && x + 0.8 > at + 0.08 && x + 0.2 < at + i.len - 0.08;
	});
}
/** What somebody at x would land on. */
export function floats(s, row, x, later = 0) {
	const lane = laneAt(s, row);
	if (!lane || lane.road) return null;
	const reach = s.help.is('Big Gulp') ? 0.75 : 0.35;
	return lane.items.find((i) => {
		const at = then(s, lane, i, later);
		return dive(s, i, later) !== 'under' && x + 0.5 > at - reach && x + 0.5 < at + i.len + reach;
	});
}
/** The door in front of somebody at x, or -1. */
export const doorAt = (/** @type {number} */ x) => DOORS.findIndex((d) => Math.abs(d - x) <= DOOR_WIDE);
export const dogOut = (s) => s.dog && s.dog.t >= DOG.nose;

export function press(s, key) {
	if (!(key in DIRS)) return;
	s.next = { key, at: s.t };
	s.since = s.t;
}

function hop(s, key) {
	const { hero } = s;
	const [dx, dy] = DIRS[key];
	hero.dir = key;
	let [x, y] = [hero.x + dx, hero.y + dy];
	if (y > START) return;
	x = Math.max(0, Math.min(COLS - 1, x));
	if (y === 0) {
		const d = doorAt(x);
		if (d < 0 || s.doors[d]) return s.tell('bump', d < 0 ? 'hedge' : 'full');
		x = DOORS[d];
	}
	hero.hop = { fromX: hero.x, fromY: hero.y, x, y, t: 0 };
	s.tell('hop');
}

/** For a while, nothing drives near row and x (or anywhere). It comes back from the side. */
function clear(s, sec, near = null) {
	for (const lane of s.lanes) {
		if (!lane.road || (near && Math.abs(lane.row - near.y) > 1.5)) continue;
		for (const i of lane.items) if (!near || Math.abs(i.x + i.len / 2 - near.x - 0.5) < 4 + i.len / 2) i.off = Math.max(i.off, sec);
	}
}
/** A hot rod drives through and clears the road, once per run (the code howdoyouturnthison). */
export function hotRod(s) {
	if (s.rodUsed || s.state !== 'running' || s.level === 'impossible') return false;
	s.rodUsed = true;
	s.rod = 1.8;
	clear(s, 10);
	s.tell('rod');
	return true;
}

/** @param {string} by what drives there, or 'water', 'edge', 'dog', 'late' */
function caught(s, by) {
	const { help, hero } = s;
	if (s.safe > 0 || help.deus()) return;
	const saved = () => {
		s.safe = 2.5;
		if (by === 'late') s.left = 10;
		if (by === 'dog') s.dog = null;
		clear(s, 2.5, hero);
	};
	if (s.paddle && !s.batted) {
		s.batted = true;
		saved();
		return s.tell('bat');
	}
	if (help.once('Toughness', 'Only a bump.')) return saved();
	if (help.once('Big Burp', 'The road is empty.')) {
		saved();
		clear(s, 6);
		return s.tell('burp');
	}
	const free = help.safe();
	let back = false;
	if (!free) loseLife(s);
	else {
		// Invulnerable: no life lost, but one letter comes back.
		const d = s.doors.lastIndexOf(true);
		if (d >= 0) {
			s.doors[d] = false;
			back = true;
		}
	}
	hero.hop = null;
	s.phase = 'hit';
	s.by = by;
	s.wait = 1.2;
	s.tell('caught', { by, free, back });
}

function arrive(s) {
	const { hero, help } = s;
	if (hero.y < s.best) {
		addPoints(s, POINTS.row * (s.best - hero.y));
		s.best = hero.y;
	}
	if (hero.y > 0) {
		// On something that floats: with both feet.
		const on = floats(s, hero.y, hero.x);
		if (!on) return;
		hero.x = Math.max(on.x - 0.2, Math.min(on.x + on.len - 0.8, hero.x));
		if (!on.parcel || hero.parcel) return;
		on.parcel = false;
		hero.parcel = true;
		s.tell('parcel');
		return;
	}
	const d = doorAt(hero.x);
	if (s.dog?.door === d) {
		if (dogOut(s) && !help.deus() && s.safe <= 0) {
			caught(s, 'dog');
			// Saved: back on the last row of the river, still safe.
			if (s.phase === 'play') hero.y = 1;
			return;
		}
		s.dog = null;
	}
	const lucky = help.is('Luck') ? 2 : 1;
	const extra = (s.cookie?.door === d ? POINTS.cookie * lucky : 0) + (hero.parcel ? POINTS.parcel * lucky : 0);
	const n = POINTS.door + POINTS.second * Math.ceil(Math.max(0, s.left)) + extra;
	const what = { d, n, cookie: s.cookie?.door === d, parcel: hero.parcel };
	if (what.cookie) s.cookie = null;
	s.doors[d] = true;
	s.brought += 1;
	addPoints(s, n);
	const all = s.doors.every(Boolean);
	if (all) addPoints(s, POINTS.street);
	s.phase = all ? 'done' : 'door';
	s.wait = all ? 1.7 : 0.7;
	s.tell(all ? 'street' : 'door', what);
}

/** The dog, the cookie and the parcel come and go. */
function visitors(s, dt) {
	const { rand, help } = s;
	const free = () => s.doors.flatMap((full, d) => (full || s.dog?.door === d || s.cookie?.door === d ? [] : [d]));
	const some = (/** @type {any[]} */ list) => list[Math.floor(rand() * list.length)];
	if (s.dog) {
		s.dog.t += dt;
		if (s.dog.t > DOG.nose + DOG.out || s.doors[s.dog.door]) s.dog = null;
	} else if (s.dogs && !help.is('Sour Face') && (s.dogIn -= dt) <= 0) {
		s.dogIn = DOG.every * (0.6 + rand() * 0.8);
		// Never at the only door that is left.
		const doors = free();
		if (doors.length > 1) s.dog = { door: some(doors), t: 0 };
	}
	if (s.cookie) {
		s.cookie.left -= dt;
		if (s.cookie.left <= 0 || s.doors[s.cookie.door]) s.cookie = null;
	} else if ((s.cookieIn -= dt) <= 0) {
		s.cookieIn = 9 + rand() * 8;
		const doors = free();
		if (doors.length) s.cookie = { door: some(doors), left: 7 };
	}
	if (s.hero.parcel || (s.parcelIn -= dt) > 0) return;
	s.parcelIn = 14 + rand() * 8;
	const logs = s.lanes.filter((l) => l.kind === 'log').flatMap((l) => l.items.filter((i) => (l.v > 0 ? i.x + i.len < 0 : i.x > COLS)));
	if (logs.length && !s.lanes.some((l) => l.items.some((i) => i.parcel))) some(logs).parcel = true;
}

export function update(s, dt) {
	if (s.state !== 'running') return;
	const { hero, help } = s;
	s.t += dt;
	s.rod = Math.max(0, s.rod - dt);
	const slow = help.slow();
	for (const lane of s.lanes) {
		const v = pace(s, lane);
		for (const i of lane.items) {
			i.x += v * dt;
			i.at += dt * slow;
			// On impossible, everything sinks in the end.
			if (doomed(s) && !lane.road && !i.dives) Object.assign(i, { dives: true, at: DIVE.every - DIVE.warn });
			const out = lane.v > 0 ? i.x > COLS : i.x + i.len < 0;
			if (out) {
				i.x -= Math.sign(lane.v) * AROUND;
				i.parcel = false;
			}
			// Gone for a while: it comes back where nobody sees it.
			if (i.off > 0) i.off = i.off - dt > 0 || (i.x < COLS && i.x + i.len > 0) ? Math.max(0.01, i.off - dt) : 0;
		}
	}
	if (s.phase !== 'play') {
		s.wait -= dt;
		if (s.wait > 0) return;
		if (s.phase === 'hit' && s.lives > 0) {
			goHome(s, 0);
			if (help.is('Second Wind')) s.left += 10;
			return;
		}
		if (s.phase === 'door') return goHome(s, 0);
		if (s.phase === 'done' && !(s.level === 'hard' && s.n === WIN_STREET)) {
			s.n += 1;
			newStreet(s);
			return s.tell('next');
		}
		s.won = s.phase === 'done';
		s.state = 'over';
		return s.tell('over');
	}
	s.safe -= dt;
	visitors(s, dt * slow);

	if (!hero.hop) {
		const down = [...s.held].filter((k) => k in DIRS).pop();
		if (s.next && s.t - s.next.at < 0.25) hop(s, s.next.key);
		else if (down && s.t - s.since >= HOLD) {
			s.since = s.t - HOLD + AGAIN;
			hop(s, down);
		}
		s.next = null;
	}
	if (hero.hop) {
		const h = hero.hop;
		h.t += (dt * help.speed()) / HOP;
		const k = Math.min(1, h.t);
		hero.x = h.fromX + (h.x - h.fromX) * k;
		hero.y = h.fromY + (h.y - h.fromY) * k;
		if (k === 1) {
			hero.hop = null;
			hero.y = h.y;
			arrive(s);
			if (s.phase !== 'play') return;
		}
	}
	const row = Math.round(hero.y);
	const car = hits(s, row, hero.x);
	if (car) caught(s, laneAt(s, row).kind);
	else if (!hero.hop && RIVER.includes(row)) {
		const on = floats(s, row, hero.x);
		if (on) {
			hero.x += pace(s, laneAt(s, row)) * dt;
			if (hero.x < -0.5 || hero.x > COLS - 0.5) caught(s, 'edge');
			// Saved, or it doesn't matter: just not out of the picture.
			hero.x = Math.max(-0.5, Math.min(COLS - 0.5, hero.x));
		} else caught(s, 'water');
	}
	if (s.phase !== 'play' || help.deus()) return;
	s.left -= dt * slow * (doomed(s) ? 3 : 1);
	if (s.left <= 0) caught(s, 'late');
}
