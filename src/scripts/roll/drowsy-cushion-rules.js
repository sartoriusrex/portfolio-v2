// Sleeping Cats, the rules: cushions in a dark room, and under some of them a cat is asleep. Lift
// the others. No page in here, so scripts/cats-test.mjs can play it. The page is
// drowsy-cushion-parade.js.

import { addPoints, DOOM_AT, loseLife, NO_HELP } from './retro-rules.js';

/*
	The levels. size: cushions per side; cats: in room 1; more: in every later room, until `most`.
	clock: seconds for room 1, times `faster` for every later one, without an end: when it is over,
	a cat wakes up by itself, and every NAG seconds another one.
	fair: every room can be solved without guessing.
*/
export const LEVEL = {
	easy: { size: 8, cats: 8, more: 0.5, most: 12, clock: 240, faster: 0.88, lives: 5, fair: true },
	medium: { size: 10, cats: 14, more: 1, most: 21, clock: 210, faster: 0.82, lives: 3, fair: true },
	hard: { size: 12, cats: 27, more: 2, most: 31, clock: 150, faster: 0.82, lives: 3, fair: true },
	impossible: { size: 12, cats: 38, more: 0, most: 38, clock: 999, faster: 1, lives: 1, fair: false },
};
export const WIN_ROOM = 3; // clearing this room on hard wins
const NAG = 20;
const GOLD = 500;

/** The level as it is in room n. */
export function inRoom(level, n) {
	const { size, cats, more, most, clock, faster, fair } = LEVEL[level];
	return { size, cats: Math.min(most, Math.floor(cats + more * (n - 1))), clock: Math.max(20, clock * faster ** (n - 1)), fair };
}

/**
 * @param {string} level
 * @param {{ rand?: () => number, help?: typeof NO_HELP, tell?: (what: string, x?: any) => void, lives?: number, paddle?: boolean }} [o]
 */
export function newRun(level, { rand = Math.random, help = NO_HELP, tell = () => {}, lives = 0, paddle = false } = {}) {
	/** @type {any} */
	const s = {
		level, rand, help, tell, paddle,
		t: 0, n: 1, cleared: 0, score: 0, lives: Math.max(1, LEVEL[level].lives + lives), extraGiven: false,
		size: 0, cats: 0, tiles: [], ready: false, at: 0, keys: false, marking: false,
		clock: 0, left: 0, phase: 'play', wait: 0, batted: false,
		state: 'running', won: false,
	};
	newRoom(s);
	return s;
}

function newRoom(s) {
	const { size, cats, clock } = inRoom(s.level, s.n);
	s.size = size;
	s.cats = cats - (s.help.is('Sour Face') ? 2 : 0);
	s.tiles = Array.from({ length: size * size }, () => ({ cat: false, open: false, mark: false, awake: false, gold: false, paid: false }));
	s.at = Math.floor(size / 2) * size + Math.floor(size / 2);
	s.ready = false; // the cats lie down after the first cushion
	s.clock = s.left = clock;
	s.batted = false;
	s.phase = 'play';
}

/** The up to 8 cushions around one. */
const known = {};
export function around(size, i) {
	const all = (known[size] ??= Array.from({ length: size * size }, (_, k) => {
		const [x, y] = [k % size, Math.floor(k / size)];
		const list = [];
		for (let b = y - 1; b <= y + 1; b++) for (let a = x - 1; a <= x + 1; a++) if (a >= 0 && b >= 0 && a < size && b < size && (a !== x || b !== y)) list.push(b * size + a);
		return list;
	}));
	return all[i];
}
/** How many cats sleep (or slept) next to it. */
export const count = (s, i) => around(s.size, i).reduce((n, k) => n + Number(s.tiles[k].cat), 0);

// ---------- rooms without guessing ----------

/**
 * What follows for sure from the open cushions. Only looks at what a player can see.
 * @param {number} size
 * @param {(i: number) => number} see the number on an open cushion, -1: closed, -2: a cat for sure
 * @param {number} cats in the whole room
 * @returns {{ safe: number[], cats: number[] }}
 */
export function deduce(size, see, cats) {
	const safe = new Set();
	const sure = new Set();
	const rules = [];
	const closed = [];
	let found = 0;
	for (let i = 0; i < size * size; i++) {
		const n = see(i);
		if (n === -2) found += 1;
		if (n === -1) closed.push(i);
		if (n < 0) continue;
		const near = around(size, i);
		const open = near.filter((k) => see(k) === -1);
		if (open.length) rules.push({ open, left: n - near.filter((k) => see(k) === -2).length });
	}
	if (found === cats) return { safe: closed, cats: [] };
	if (closed.length === cats - found) return { safe: [], cats: closed };
	for (const r of rules) {
		if (r.left === 0) r.open.forEach((k) => safe.add(k));
		else if (r.left === r.open.length) r.open.forEach((k) => sure.add(k));
	}
	if (!safe.size && !sure.size)
		for (const a of rules)
			for (const b of rules) {
				// All of a's cushions are b's, too: the rest of b has the rest of the cats.
				if (a === b || a.open.length >= b.open.length || !a.open.every((k) => b.open.includes(k))) continue;
				const rest = b.open.filter((k) => !a.open.includes(k));
				if (b.left === a.left) rest.forEach((k) => safe.add(k));
				else if (b.left - a.left === rest.length) rest.forEach((k) => sure.add(k));
			}
	return { safe: [...safe], cats: [...sure] };
}

/** Can this room be solved from its first cushion on, without guessing? */
export function solvable(size, cats, first) {
	const cat = new Set(cats);
	const seen = new Int8Array(size * size).fill(-1);
	const lift = (/** @type {number} */ i) => {
		const todo = [i];
		while (todo.length) {
			const k = todo.pop();
			if (seen[k] !== -1) continue;
			seen[k] = around(size, k).filter((x) => cat.has(x)).length;
			if (!seen[k]) todo.push(...around(size, k));
		}
	};
	lift(first);
	for (;;) {
		const { safe, cats: sure } = deduce(size, (i) => seen[i], cats.length);
		if (!safe.length && !sure.length) break;
		for (const i of sure) seen[i] = -2;
		safe.forEach(lift);
	}
	return seen.every((n) => n !== -1);
}

/** The cats lie down, but not under or next to the first cushion. */
function lieDown(s, first) {
	const { size, rand } = s;
	const free = new Set([first, ...around(size, first)]);
	if (s.help.is('Big Gulp')) for (const k of [...free]) for (const x of around(size, k)) free.add(x);
	const spots = s.tiles.map((_, i) => i).filter((i) => !free.has(i));
	const { fair } = inRoom(s.level, s.n);
	let list = [];
	for (let tries = 1; ; tries++) {
		for (let i = 0; i < s.cats; i++) {
			const k = i + Math.floor(rand() * (spots.length - i));
			[spots[i], spots[k]] = [spots[k], spots[i]];
		}
		list = spots.slice(0, s.cats);
		if (!fair || solvable(size, list, first)) break;
		if (tries % 300 === 0) s.cats -= 1; // too crowded to be fair
	}
	for (const i of list) s.tiles[i].cat = true;
	if (s.help.is('Sharp Eyes')) for (const i of list.slice(0, 3)) s.tiles[i].mark = true;
	if (s.help.is('Luck')) {
		const lucky = spots.slice(s.cats);
		s.tiles[lucky[Math.floor(rand() * lucky.length)]].gold = true;
	}
	s.ready = true;
}

// ---------- playing ----------

export const marks = (s) => s.tiles.filter((t) => t.mark || t.awake).length;

export function move(s, dx, dy) {
	const { size } = s;
	const x = Math.max(0, Math.min(size - 1, (s.at % size) + dx));
	const y = Math.max(0, Math.min(size - 1, Math.floor(s.at / size) + dy));
	s.at = y * size + x;
	s.keys = true;
	s.tell('move', s.at);
}

export function press(s, key) {
	const go = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[key];
	if (go) return move(s, go[0], go[1]);
	if (key === 'mode') {
		s.marking = !s.marking;
		return s.tell('mode');
	}
	s.keys = true;
	if (key === 'mark') mark(s, s.at);
	else lift(s, s.at);
}
/** A click or a tap. other: the right button, or a long tap. */
export function pick(s, i, other) {
	s.keys = false;
	s.at = i;
	if (s.tiles[i].open || other === s.marking) lift(s, i);
	else mark(s, i);
}

export function mark(s, i) {
	const t = s.tiles[i];
	if (s.phase !== 'play' || t.open || t.awake || !s.ready) return;
	t.mark = !t.mark;
	s.tell(t.mark ? 'mark' : 'unmark', i);
}

export function lift(s, i) {
	const t = s.tiles[i];
	if (s.phase !== 'play' || s.state !== 'running' || t.mark || t.awake) return;
	if (!s.ready) lieDown(s, i);
	if (t.mark) return; // Sharp Eyes just did that
	if (!t.open) return t.cat ? wake(s, i) : open(s, [i]);
	// On a number with all its cats marked: the rest around it at once.
	const near = around(s.size, i);
	const n = count(s, i);
	if (!n || near.filter((k) => s.tiles[k].mark || s.tiles[k].awake).length !== n) return;
	const rest = near.filter((k) => !s.tiles[k].open && !s.tiles[k].mark && !s.tiles[k].awake);
	const cats = rest.filter((k) => s.tiles[k].cat);
	open(s, rest.filter((k) => !s.tiles[k].cat));
	for (const k of cats) if (s.phase === 'play' && s.tiles[k].cat && !s.tiles[k].open) wake(s, k);
}

function open(s, list) {
	const todo = [...list];
	let points = 0;
	let n = 0;
	while (todo.length) {
		const i = todo.pop();
		const t = s.tiles[i];
		if (t.open || t.cat || t.mark) continue;
		t.open = true;
		n += 1;
		if (!t.paid) points += 10 + (t.gold ? GOLD : 0);
		if (t.gold && !t.paid) s.tell('gold', i);
		t.paid = true;
		if (!count(s, i)) todo.push(...around(s.size, i));
	}
	if (!n) return;
	addPoints(s, points);
	s.tell('open', { i: list[0], n });
	done(s);
}
function done(s) {
	if (s.phase !== 'play' || s.tiles.some((t) => !t.cat && !t.open)) return;
	const bonus = 200 + 5 * Math.ceil(Math.max(0, s.level === 'impossible' ? 0 : s.left));
	s.cleared += 1;
	s.phase = 'done';
	s.wait = 1.8;
	addPoints(s, bonus);
	s.tell('room', bonus);
}

/** You lifted the wrong cushion, or (alone) it was time. */
function wake(s, i, alone = false) {
	const t = s.tiles[i];
	const { help } = s;
	const again = (/** @type {string} */ why) => {
		t.mark = true; // back to sleep, and now you know
		s.tell(why, i);
	};
	if (help.deus()) return again('asleep');
	if (help.safe()) return flee(s, i);
	if (s.paddle && !s.batted) {
		s.batted = true;
		return again('bat');
	}
	if (help.once('Toughness', 'It only scratched the cushion.')) return again('asleep');
	if (help.once('Big Burp', 'The cat has left the building.')) {
		t.cat = false;
		s.cats -= 1;
		s.tell('burp', i);
		return open(s, [i]);
	}
	t.awake = true;
	t.mark = false;
	loseLife(s);
	if (help.is('Second Wind')) s.left += 30;
	s.tell('woke', { i, alone });
	if (s.lives <= 0) end(s);
}
/** Invulnerable: no life lost, but the cat goes to sleep elsewhere, and cushions fall back. */
function flee(s, i) {
	const near = around(s.size, i);
	const spots = s.tiles.map((_, k) => k).filter((k) => k !== i && !s.tiles[k].open && !s.tiles[k].cat && !s.tiles[k].awake);
	if (spots.length) {
		const to = s.tiles[spots[Math.floor(s.rand() * spots.length)]];
		s.tiles[i].cat = false;
		s.tiles[i].mark = false;
		to.cat = true;
	}
	for (const k of near) s.tiles[k].open = false;
	s.tell('flee', i);
}
function end(s) {
	s.phase = 'end';
	s.wait = 1.8;
	s.tell('end');
}

export function update(s, dt) {
	if (s.state !== 'running') return;
	const { help } = s;
	s.t += dt;
	if (s.phase !== 'play') {
		s.wait -= dt;
		if (s.wait > 0) return;
		if (s.phase === 'done' && !(s.level === 'hard' && s.n === WIN_ROOM)) {
			s.n += 1;
			newRoom(s);
			return s.tell('next');
		}
		s.won = s.phase === 'done';
		s.state = 'over';
		return s.tell('over');
	}
	if (s.level === 'impossible') {
		if (s.t < DOOM_AT) return;
		// Everybody up.
		for (const t of s.tiles) if (t.cat) t.awake = true;
		s.lives = 0;
		s.tell('alarm');
		return end(s);
	}
	if (!s.ready) return;
	const before = s.left;
	s.left -= (dt * help.slow()) / help.speed();
	if (before > 30 && s.left <= 30) s.tell('late');
	if (s.left > 0) return;
	s.left = NAG;
	const asleep = s.tiles.map((_, i) => i).filter((i) => s.tiles[i].cat && !s.tiles[i].awake && !s.tiles[i].mark);
	const list = asleep.length ? asleep : s.tiles.map((_, i) => i).filter((i) => s.tiles[i].cat && !s.tiles[i].awake);
	if (list.length) wake(s, list[Math.floor(s.rand() * list.length)], true);
}
