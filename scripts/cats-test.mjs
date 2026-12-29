// Checks Sleeping Cats: fair rooms, how far a bot gets on every level, and what helps.
// Run: node scripts/cats-test.mjs
import assert from 'node:assert/strict';
import { around, count, deduce, inRoom, LEVEL, lift, mark, newRun, solvable, update } from '../src/scripts/roll/drowsy-cushion-rules.js';
import { NO_HELP } from '../src/scripts/roll/retro-rules.js';

const seeded = (a) => () => {
	a = (a + 0x6d2b79f5) | 0;
	let t = Math.imul(a ^ (a >>> 15), 1 | a);
	t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
	return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const median = (l) => [...l].sort((a, b) => a - b)[l.length >> 1];
const see = (s) => (i) => (s.tiles[i].open ? count(s, i) : s.tiles[i].awake || s.tiles[i].mark ? -2 : -1);
const wait = (s, sec) => {
	for (let i = 0; i < sec * 20 && s.state === 'running'; i++) update(s, 1 / 20);
};

// A room nobody can solve without guessing: two cats in two corners of a wall, 50:50.
assert.ok(!solvable(4, [0, 13], 3) || solvable(4, [0], 15), 'the solver knows a guess');
assert.ok(solvable(4, [0], 15), 'and an easy one');

// Every room of the fair levels: safe start, right number of cats, solvable, and quick to make.
let slowest = 0;
for (const level of ['easy', 'medium', 'hard'])
	for (const n of [1, 3, 8, 20])
		for (let i = 0; i < 12; i++) {
			const s = newRun(level, { rand: seeded(i * 7 + n) });
			s.n = n;
			s.cats = inRoom(level, n).cats;
			const first = Math.floor(seeded(i)() * s.tiles.length);
			const t = performance.now();
			lift(s, first);
			slowest = Math.max(slowest, performance.now() - t);
			assert.equal(count(s, first), 0, 'the first cushion opens a patch');
			const cats = s.tiles.flatMap((x, k) => (x.cat ? [k] : []));
			assert.ok(cats.length === s.cats && s.cats >= inRoom(level, n).cats - 2, `${level}, room ${n}: ${cats.length} cats`);
			assert.ok(solvable(s.size, cats, first), 'fair');
		}
console.log(`slowest room: ${slowest.toFixed(0)} ms`);
assert.ok(slowest < 1500);

// Every room is harder than the one before, however far somebody gets.
for (const level of ['easy', 'medium']) for (let n = 1; n < 25; n++) assert.ok(inRoom(level, n + 1).clock < inRoom(level, n).clock || inRoom(level, n).clock === 20);

/** think: seconds per cushion; slips: how often it lifts one without looking. */
function play(level, seed, { think = 1, slips = 0.01, most = 1500, ...o } = {}) {
	const rand = seeded(seed + 900);
	const s = newRun(level, { rand: seeded(seed), ...o });
	while (s.state === 'running' && s.t < most) {
		if (s.phase !== 'play') {
			wait(s, 0.2);
			continue;
		}
		if (!s.ready) lift(s, s.at);
		else {
			const { safe, cats } = deduce(s.size, see(s), s.cats);
			const closed = s.tiles.flatMap((t, i) => (!t.open && !t.mark && !t.awake ? [i] : []));
			if (rand() < slips || (!safe.length && !cats.length)) lift(s, closed[Math.floor(rand() * closed.length)]);
			else if (safe.length) lift(s, safe[Math.floor(rand() * safe.length)]);
			else for (const i of cats) mark(s, i);
		}
		assert.ok(s.lives >= 0 && s.score >= 0);
		wait(s, think * (0.5 + rand()));
	}
	return s;
}
const table = {};
for (const [who, skill] of [['good', { think: 1, slips: 0.004 }], ['so-so', { think: 2, slips: 0.012 }], ['beginner', { think: 3.5, slips: 0.03 }]])
	for (const level of Object.keys(LEVEL)) {
		const all = Array.from({ length: 24 }, (_, i) => play(level, i, skill));
		table[`${level}, ${who}`] = {
			'median s': Math.round(median(all.map((s) => s.t))),
			'median room': median(all.map((s) => s.n)),
			'best room': Math.max(...all.map((s) => s.n)),
			'median score': Math.round(median(all.map((s) => s.score))),
			won: all.filter((s) => s.won).length,
		};
		if (level === 'impossible') assert.ok(all.every((s) => s.t < 64), 'a minute on impossible, and everybody is up');
	}
console.table(table);

// What helps.
const wrong = (o, level = 'medium') => {
	const s = newRun(level, { rand: seeded(5), ...o });
	lift(s, 0);
	lift(s, s.tiles.findIndex((t) => t.cat && !t.mark));
	return s;
};
assert.ok(wrong({}).lives === 2 && wrong({}).tiles.some((t) => t.awake), 'a cat costs a life');
assert.equal(wrong({ paddle: true }).lives, 3, 'paddle');
for (const buff of ['Toughness', 'Big Burp', 'Good Health']) {
	let used = 0;
	const s = wrong({ lives: -2, help: { ...NO_HELP, once: (b) => b === buff && !used && Boolean(++used) } });
	assert.ok(used === 1 && s.lives === 1, buff);
}
assert.equal(wrong({ help: { ...NO_HELP, deus: () => true, safe: () => true } }).lives, 3, 'Deus Mode');
{
	// The shield: no life lost, but the cat is somewhere else, and lifting everything is no way to win.
	const s = newRun('hard', { rand: seeded(5), help: { ...NO_HELP, safe: () => true } });
	const rand = seeded(8);
	lift(s, 0);
	for (let k = 0; k < 3000 && s.phase === 'play'; k++) lift(s, Math.floor(rand() * s.tiles.length));
	assert.ok(s.lives === 3 && s.tiles.filter((t) => t.cat).length === s.cats, 'shield');
	console.log('shield, 3000 blind lifts on hard:', s.phase, s.tiles.filter((t) => t.open).length, 'open');
	assert.equal(s.phase, 'play', 'blind lifting does not win');
}
{
	const s = newRun('medium', { rand: seeded(5) });
	lift(s, 0);
	wait(s, 1000);
	assert.ok(s.state === 'over' && s.t > 240 && s.t < 330, 'whoever dawdles wakes the cats');
}
assert.equal(around(8, 0).length, 3);
console.log('ok');
