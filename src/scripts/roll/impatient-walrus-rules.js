// Hot Water, the rules: a boiler, pipes, and a walrus in a cold bathtub. No page in here, so
// scripts/walrus-test.mjs can play it. The page is impatient-walrus-plumbing.js.
//
// Sides are numbers: 0 up, 1 right, 2 down, 3 left. A pipe is the sum of its open sides (SIDE).
// The water has to get from the boiler to the tub. It is a list of passes (s.flow): { i: the tile,
// from, to: sides }, the last one is where it is now, and s.k says how far through (0 to 1).

import { addPoints, DOOM_AT, loseLife, NO_HELP } from './retro-rules.js';

export const COLS = 9;
export const ROWS = 8;
const SIDE = [1, 2, 4, 8];
const STEP = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const across = (/** @type {number} */ d) => (d + 2) % 4;
export const CROSS = 15;
/** Up-down, left-right, four bends, a bridge. */
export const PIPES = [5, 10, 3, 6, 12, 9, CROSS];
export const POINTS = { pipe: 50, twice: 200, room: 1000, hot: 1000, swap: 25 };
const DETOUR = 6; // pipes more than tiles to the tub, and the water is hot
export const SHOWN = 5; // pipes in the queue
const SWAP = 0.7; // seconds without a wrench after taking a pipe out
const HURRY = 0.16; // seconds per pipe once the line is connected
const PLUG = { bat: 6, tape: 8 };
const BACK = 4; // pipes the water is burped back

/*
	The levels. sec: seconds the water needs per pipe, times `quick` for every later bathroom, without
	an end; wait: before it starts, times `less`; far: tiles from the boiler to the tub, one more in
	every bathroom, up to 11; boxes: tiles where nothing goes, one more every other bathroom; cross:
	there are bridges, two pipes that cross and don't mix.
*/
export const LEVEL = {
	easy: { lives: 5, sec: 11, quick: 0.95, wait: 45, less: 0.96, far: 4, boxes: 0, cross: false },
	medium: { lives: 3, sec: 10, quick: 0.91, wait: 45, less: 0.94, far: 4, boxes: 1, cross: false },
	hard: { lives: 3, sec: 3, quick: 0.88, wait: 14, less: 0.92, far: 8, boxes: 6, cross: true },
	impossible: { lives: 1, sec: 1, quick: 0.8, wait: 5, less: 0.9, far: 10, boxes: 10, cross: true },
};
export const WIN_ROOM = 3; // finishing this bathroom on hard wins

/** The level as it is in bathroom n. */
export function inRoom(level, n) {
	const { sec, quick, wait, less, far, boxes } = LEVEL[level];
	const k = n - 1;
	return { sec: sec * quick ** k, wait: Math.max(3, wait * less ** k), far: Math.min(11, far + k), hot: Math.min(11, far + k) + DETOUR, boxes: Math.min(14, boxes + Math.floor(k / 2)) };
}

/** The tile next to i, or -1 outside. */
export function beside(i, d) {
	const x = (i % COLS) + STEP[d][0];
	const y = Math.floor(i / COLS) + STEP[d][1];
	return x < 0 || y < 0 || x >= COLS || y >= ROWS ? -1 : y * COLS + x;
}
/** Where water that comes in from this side goes. */
export const exit = (kind, from) => (kind === CROSS ? across(from) : SIDE.findIndex((bit, d) => d !== from && kind & bit));
export const open = (kind, d) => Boolean(kind & SIDE[d]);

/**
 * @param {string} level
 * @param {{ rand?: () => number, help?: typeof NO_HELP, tell?: (what: string, x?: any) => void, held?: Set<string>, lives?: number, paddle?: boolean }} [o]
 */
export function newRun(level, { rand = Math.random, help = NO_HELP, tell = () => {}, lives = 0, paddle = false } = {}) {
	/** @type {any} */
	const s = {
		level, rand, help, tell, paddle,
		t: 0, n: 1, laid: 0, cleared: 0, score: 0, lives: Math.max(1, LEVEL[level].lives + lives), extraGiven: false,
		tiles: [], queue: [], bag: [], flow: [], k: 0, at: 0, dry: 0, wrench: 0, plug: 0, hurry: false,
		batted: false, magic: 0, magicUsed: false, spill: null,
		phase: 'play', wait: 0, state: 'running', won: false,
	};
	s.from = s.lives;
	newRoom(s);
	return s;
}

/** Tiles that can be reached from here, without what is already full. */
export function reach(tiles, from) {
	const seen = new Set();
	const todo = from >= 0 && free(tiles[from]) ? [from] : [];
	while (todo.length) {
		const i = todo.pop();
		if (seen.has(i)) continue;
		seen.add(i);
		for (let d = 0; d < 4; d++) {
			const j = beside(i, d);
			if (j >= 0 && !seen.has(j) && free(tiles[j])) todo.push(j);
		}
	}
	return seen;
}
/** Something can still be laid here: nothing, or a pipe without water. */
export const free = (t) => t.is === 'floor' || (t.is === 'pipe' && !t.wet);

function newRoom(s, extra = 0) {
	const { rand } = s;
	const now = inRoom(s.level, s.n);
	const boxes = s.help.is('Sour Face') ? 0 : now.boxes;
	const any = (n) => Math.floor(rand() * n);
	for (;;) {
		s.tiles = Array.from({ length: COLS * ROWS }, () => ({ is: 'floor', kind: 0, wet: 0, paid: 0, gold: false }));
		const start = (1 + any(ROWS - 2)) * COLS + 1 + any(COLS - 2);
		const to = any(4);
		const tub = any(COLS * ROWS);
		const far = Math.abs((tub % COLS) - (start % COLS)) + Math.abs(Math.floor(tub / COLS) - Math.floor(start / COLS));
		if (far < now.far || far > now.far + 1) continue;
		s.tiles[start].is = 'boiler';
		s.tiles[start].kind = SIDE[to];
		s.tiles[tub].is = 'tub';
		for (let left = boxes, tries = 0; left > 0 && tries < 200; tries++) {
			const t = s.tiles[any(COLS * ROWS)];
			if (t.is !== 'floor') continue;
			t.is = 'box';
			left--;
		}
		// There is a way to the tub, and no corner is cut off.
		const first = beside(start, to);
		const room = reach(s.tiles, first);
		if (room.size < COLS * ROWS - 2 - boxes || ![0, 1, 2, 3].some((d) => room.has(beside(tub, d)))) continue;
		s.flow = [{ i: start, from: across(to), to }];
		if (!way(s, first)) continue;
		s.at = first;
		break;
	}
	Object.assign(s, { k: 0, dry: now.wait + extra, wrench: 0, plug: 0, hurry: false, batted: false, spill: null, phase: 'play', bag: [], queue: [] });
	while (s.queue.length < SHOWN + 2) s.queue.push(draw(s));
	if (s.help.is('Big Gulp')) for (let n = 0; n < 2; n++) goOn(s);
}
/** From a bag with two of everything, so that nothing is missing for long. */
function draw(s) {
	if (!s.bag.length) {
		s.bag = [...PIPES, ...PIPES].filter((kind) => kind !== CROSS || LEVEL[s.level].cross);
		for (let i = s.bag.length - 1; i > 0; i--) {
			const j = Math.floor(s.rand() * (i + 1));
			[s.bag[i], s.bag[j]] = [s.bag[j], s.bag[i]];
		}
	}
	return { kind: s.bag.pop(), gold: s.help.is('Luck') && s.rand() < 0.2 };
}

/** Pipes the water has been through. */
export const heat = (s) => Math.max(0, s.flow.length - (s.k < 1 ? 2 : 1));
export const doomed = (s) => s.level === 'impossible' && s.t >= DOOM_AT;

/** Lays a pipe that fits at the end of the line, on the shortest way to the tub. */
export function goOn(s) {
	const end = front(s);
	const list = way(s, end.i, end.used);
	if (!list || list.length < 2) return;
	const to = [0, 1, 2, 3].find((d) => beside(end.i, d) === list[1]);
	Object.assign(s.tiles[end.i], { is: 'pipe', kind: SIDE[end.from] | SIDE[to], gold: false, paid: 0 });
	s.at = list[1];
}

/** Lays the next pipe here. */
export function lay(s, i) {
	// Connected: hands off, or a double click takes the last pipe out again.
	if (s.state !== 'running' || s.phase !== 'play' || s.wrench > 0 || s.hurry) return false;
	s.at = i;
	const t = s.tiles[i];
	if (!free(t)) {
		s.tell('no', t);
		return false;
	}
	const swap = t.is === 'pipe';
	const { kind, gold } = s.queue.shift();
	Object.assign(t, { is: 'pipe', kind, gold, paid: 0 });
	s.queue.push(draw(s));
	s.laid += 1;
	if (swap) {
		s.wrench = SWAP;
		s.score = Math.max(0, s.score - POINTS.swap);
	}
	s.tell(swap ? 'swap' : 'lay', i);
	if (connected(s)) {
		s.hurry = true;
		s.dry = 0;
		s.tell('connected');
	}
	return true;
}
export function press(s, key) {
	if (s.phase !== 'play') return;
	const d = ['up', 'right', 'down', 'left'].indexOf(key);
	if (d >= 0) {
		const to = beside(s.at, d);
		if (to >= 0) s.at = to;
		s.tell('move', s.at);
	} else if (key === 'fire') lay(s, s.at);
}

/** The code wedontneedroads: for 10 seconds, the water doesn't need pipes. Once per run. */
export function noPipes(s) {
	if (s.magicUsed || s.state !== 'running' || s.level === 'impossible') return false;
	s.magicUsed = true;
	s.magic = 10;
	s.dry = 0;
	s.tell('magic');
	return true;
}

/** Points for the pipe the water just left. */
function pay(s) {
	const { i, from, to } = s.flow.at(-1);
	const t = s.tiles[i];
	if (t.is !== 'pipe' || t.paid & SIDE[from]) return;
	const twice = t.paid > 0;
	t.paid |= SIDE[from] | SIDE[to];
	const n = (POINTS.pipe + (twice ? POINTS.twice : 0)) * (t.gold ? 2 : 1) * (s.hurry ? 1.5 : 1);
	addPoints(s, n);
	s.tell(twice ? 'twice' : 'pipe', { i, n });
}
/** The water goes on. 'ok', 'tub' or why not: 'gap' (a pipe would help) or 'wall' */
function next(s) {
	const last = s.flow.at(-1);
	const i = beside(last.i, last.to);
	const from = across(last.to);
	if (i < 0) return 'wall';
	const t = s.tiles[i];
	if (t.is === 'tub') return 'tub';
	if (t.is !== 'pipe' || !open(t.kind, from) || t.wet & SIDE[from]) {
		if (!free(t)) return 'wall';
		if (s.magic <= 0) return 'gap';
		// Its own way: the shortest one to the tub.
		const list = way(s, i);
		if (!list) return 'wall';
		Object.assign(t, { is: 'pipe', kind: SIDE[from] | SIDE[[0, 1, 2, 3].find((d) => beside(i, d) === list[1])], gold: false, paid: 0 });
	}
	const to = exit(t.kind, from);
	t.wet |= SIDE[from] | SIDE[to];
	s.flow.push({ i, from, to });
	return 'ok';
}
/** A burp: the water goes a few pipes back. */
function burp(s) {
	for (let n = 0; n < BACK && s.flow.length > 1; n++) {
		const { i, from, to } = s.flow.pop();
		s.tiles[i].wet &= ~(SIDE[from] | SIDE[to]);
	}
	s.k = 0;
	s.tell('burp');
}

function done(s) {
	s.cleared += 1;
	const n = POINTS.room + (isHot(s) ? POINTS.hot : 0);
	addPoints(s, n);
	s.phase = 'done';
	s.wait = 2.2;
	s.tell('room', n);
}
/** Water where it shouldn't be. */
function flood(s) {
	const { help } = s;
	s.spill = true;
	const free = help.safe();
	if (!free) loseLife(s);
	s.phase = 'hit';
	s.wait = 2;
	s.tell('flood', { free });
}

export function update(s, dt) {
	if (s.state !== 'running') return;
	const { help } = s;
	s.t += dt;
	if (s.phase !== 'play') {
		s.wait -= dt;
		if (s.wait > 0) return;
		if (s.phase === 'hit' && s.lives > 0) {
			newRoom(s, help.is('Second Wind') ? 10 : 0);
			s.tell('again');
		} else if (s.phase === 'done' && !(s.level === 'hard' && s.n === WIN_ROOM)) {
			s.n += 1;
			newRoom(s);
			s.tell('next');
		} else {
			s.won = s.phase === 'done';
			s.state = 'over';
			s.tell('over');
		}
		return;
	}
	s.wrench = Math.max(0, s.wrench - dt * help.speed());
	s.magic = Math.max(0, s.magic - dt);
	const time = (dt * help.slow()) / help.speed();
	if (s.dry > 0) {
		// Take a look around first: in the first bathroom, the clock waits for the first pipe.
		if (s.n === 1 && !s.laid && s.lives === s.from && s.level !== 'impossible') return;
		const before = s.dry;
		s.dry -= doomed(s) ? before : time;
		if (before > 5 && s.dry <= 5) s.tell('soon');
		if (s.dry > 0) return;
		s.tell('water');
	}
	const waiting = s.k >= 1;
	if (!waiting) s.k += time / (s.hurry || s.magic > 0 ? Math.min(HURRY, inRoom(s.level, s.n).sec) : inRoom(s.level, s.n).sec / (doomed(s) ? 2 + (s.t - DOOM_AT) * 0.3 : 1));
	if (s.k < 1) return;
	const rest = waiting ? 0 : s.k - 1;
	s.k = 1;
	pay(s);
	const what = next(s);
	if (what === 'ok') {
		s.k = Math.min(0.99, rest);
		s.plug = 0;
		return;
	}
	if (what === 'tub') return done(s);
	if (what === 'gap') {
		if (help.deus()) return; // the water waits
		if (s.plug > 0) {
			s.plug -= time;
			if (s.plug > 0) return;
		} else if (s.paddle && !s.batted) {
			s.batted = true;
			s.plug = PLUG.bat;
			return s.tell('bat');
		} else if (help.once('Toughness', 'Tape! It holds for 8 seconds.')) {
			s.plug = PLUG.tape;
			return s.tell('tape');
		}
	}
	if (help.once('Big Burp', 'The water went four pipes back.')) return burp(s);
	flood(s);
}

/** Where the line ends that starts at the water: the tile that comes next, and the side it is entered from. */
export function front(s) {
	const used = new Map();
	let { i, to } = s.flow.at(-1);
	let long = 0;
	for (;;) {
		const j = beside(i, to);
		const from = across(to);
		const t = s.tiles[j];
		if (j < 0 || t.is !== 'pipe' || !open(t.kind, from) || (t.wet | (used.get(j) ?? 0)) & SIDE[from]) return { i: j, from, long, used };
		to = exit(t.kind, from);
		used.set(j, (used.get(j) ?? 0) | SIDE[from] | SIDE[to]);
		i = j;
		long += 1;
	}
}

/** The shortest way from here to the tub over tiles where something can still be laid, both ends included, or null. */
export function way(s, from, used = new Map()) {
	const ok = (i) => i >= 0 && (s.tiles[i].is === 'tub' || (free(s.tiles[i]) && !used.has(i)));
	if (!ok(from)) return null;
	const back = new Map([[from, -1]]);
	for (const i of back.keys()) {
		if (s.tiles[i].is === 'tub') {
			const list = [];
			for (let j = i; j >= 0; j = back.get(j)) list.unshift(j);
			return list;
		}
		for (let d = 0; d < 4; d++) {
			const j = beside(i, d);
			if (ok(j) && !back.has(j)) back.set(j, i);
		}
	}
	return null;
}
/**
	Does the next pipe go on where the line ends? 'yes', or why not: 'stuck' (nothing goes there), 'side' (no
	opening where the water comes from), 'wall', 'box' or 'boiler' (that's where it leads), 'end' (no way to the tub from there).
*/
export function check(s, end = front(s), kind = s.queue[0].kind) {
	if (end.i < 0 || !free(s.tiles[end.i]) || end.used.has(end.i)) return 'stuck';
	if (!open(kind, end.from)) return 'side';
	// It may lead into pipes that are already there.
	const tiles = s.tiles.slice();
	tiles[end.i] = { ...tiles[end.i], is: 'pipe', kind };
	const after = front({ ...s, tiles });
	if (connected(s, after) || way(s, after.i, after.used)) return 'yes';
	if (after.i < 0) return 'wall';
	const { is } = s.tiles[after.i];
	return is === 'box' || is === 'boiler' ? is : 'end';
}
export const fits = (s, end = front(s), kind = s.queue[0].kind) => check(s, end, kind) === 'yes';
/** The line goes all the way to the tub. */
export const connected = (s, end = front(s)) => end.i >= 0 && s.tiles[end.i].is === 'tub';
/** How many pipes the water will have been through at the end of the line. */
export const long = (s, end = front(s)) => heat(s) + end.long + (s.phase === 'play' && s.k < 1 && s.flow.length > 1 ? 1 : 0);
/** Enough pipes behind it: the water is hot, and worth more in the tub. */
export const isHot = (s) => heat(s) >= inRoom(s.level, s.n).hot;
