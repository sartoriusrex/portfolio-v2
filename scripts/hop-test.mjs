// Checks Hop to It: streets, hops, how far a bot gets on every level, and what helps.
// Run: node scripts/hop-test.mjs
import assert from 'node:assert/strict';
import { COLS, doorAt, DOORS, floats, hits, hotRod, inStreet, ISLAND, laneAt, LEVEL, newRun, pace, press, RIVER, START, update } from '../src/scripts/roll/soggy-parcel-rules.js';
import { NO_HELP } from '../src/scripts/roll/retro-rules.js';

const seeded = (a) => () => {
	a = (a + 0x6d2b79f5) | 0;
	let t = Math.imul(a ^ (a >>> 15), 1 | a);
	t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
	return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const median = (l) => [...l].sort((a, b) => a - b)[l.length >> 1];
const run = (s, sec) => {
	for (let i = 0; i < sec * 60 && s.state === 'running'; i++) update(s, 1 / 60);
};

// Every lane has gaps to get through, and nothing overlaps.
for (let i = 0; i < 200; i++) {
	const s = newRun(Object.keys(LEVEL)[i % 4], { rand: seeded(i) });
	for (const lane of s.lanes) {
		const at = lane.items.map((v) => [v.x, v.len]).sort((a, b) => a[0] - b[0]);
		at.forEach(([x, len], k) => assert.ok((k + 1 < at.length ? at[k + 1][0] : at[0][0] + 20) - x - len >= (lane.road ? 1.5 : 0.2), `${lane.kind}: a gap`));
	}
}
// Every street is harder than the one before, however far somebody gets.
for (const level of ['easy', 'medium', 'hard']) for (let n = 1; n < 40; n++) assert.ok(inStreet(level, n + 1).speed > inStreet(level, n).speed && inStreet(level, n + 1).clock <= inStreet(level, n).clock);

/** A street with nobody on the road; the river stands still under one long log. */
const quiet = (o = {}, level = 'medium') => {
	const s = newRun(level, { rand: seeded(1), ...o });
	s.dogs = false;
	for (const l of s.lanes) {
		l.v = 0;
		l.items = l.road ? [] : [{ x: 0, len: COLS, off: 0, dives: false, at: 0, parcel: false }];
	}
	return s;
};
const hopTo = (s, ...keys) => {
	for (const k of keys) {
		press(s, k);
		run(s, 0.2);
	}
};
{
	// One press is one hop; a key that stays down hops on, but not at once.
	const held = new Set();
	const s = quiet({ held });
	hopTo(s, 'up');
	assert.deepEqual([s.hero.x, s.hero.y, s.score], [6, START - 1, 10]);
	hopTo(s, 'down', 'up');
	assert.equal(s.score, 10, 'the same row pays once');
	held.add('up');
	press(s, 'up');
	run(s, 0.3);
	assert.equal(s.hero.y, START - 2, 'not yet');
	run(s, 0.5);
	assert.ok(s.hero.y < START - 3, 'holding it hops on');
	held.clear();
	run(s, 0.3);
	hopTo(s, ...Array(12).fill('left'));
	assert.equal(s.hero.x, 0, 'the edge of the road holds');
}
{
	// Up the middle, into the door; then the same door is full.
	const s = quiet();
	hopTo(s, ...Array(12).fill('up'));
	assert.ok(s.doors[2] && s.brought === 1 && s.phase === 'door');
	run(s, 1);
	assert.deepEqual([s.hero.x, s.hero.y], [6, START]);
	hopTo(s, ...Array(12).fill('up'));
	assert.ok(s.hero.y === 1 && s.brought === 1 && s.lives === 3, 'a full door and a hedge only stop you');
	for (const [d, x] of DOORS.entries()) assert.equal(doorAt(x + 0.5), d);
	s.doors = s.doors.map((_, d) => d !== 3);
	s.hero.x = 9;
	hopTo(s, 'up');
	assert.equal(s.phase, 'done');
	run(s, 2);
	assert.ok(s.n === 2 && s.doors.every((d) => !d), 'the next street');
}
{
	// Water, the edge, a dog, the clock.
	const s = quiet();
	hopTo(s, ...Array(6).fill('up'));
	s.lanes.find((l) => l.row === 5).items = [];
	hopTo(s, 'up');
	assert.ok(s.lives === 2 && s.by === 'water');
	const e = quiet();
	e.lanes.find((l) => l.row === 5).v = 3;
	hopTo(e, ...Array(7).fill('up'));
	run(e, 3);
	assert.ok(e.lives === 2 && e.by === 'edge');
	const d = quiet();
	hopTo(d, ...Array(11).fill('up'));
	d.dog = { door: 2, t: 2 };
	hopTo(d, 'up');
	assert.ok(d.lives === 2 && d.by === 'dog' && !d.doors[2]);
	const l = quiet();
	l.left = 0.1;
	run(l, 0.2);
	assert.ok(l.lives === 2 && l.by === 'late');
}

/**
 * Thinks a little ahead: hop or wait, so that nothing hits it for a while, and gets closer to a door.
 * react: seconds between two looks; ahead: how many moves it plans; blunder: how often it just hops.
 */
function play(level, seed, { react = 0.1, ahead = 9, blunder = 0.01, most = 300, ...o } = {}) {
	const rand = seeded(seed + 77);
	const s = newRun(level, { rand: seeded(seed), ...o });
	const MOVE = 0.15;
	const WAYS = { up: [0, -1], '': [0, 0], left: [-1, 0], right: [1, 0], down: [0, 1] };
	const open = (x) => doorAt(x) >= 0 && !s.doors[doorAt(x)] && !(s.dog?.door === doorAt(x));
	/** Still fine on (row, x) from then on, for one move? Where it drifts to, or null. */
	const stay = (row, x, t, dt) => {
		const lane = laneAt(s, row);
		if (!lane) return x;
		if (lane.road) return [0, 0.5, 1].some((k) => hits(s, row, x, t + dt * k)) ? null : x;
		const to = x + pace(s, lane) * dt;
		return floats(s, row, x, t) && floats(s, row, to, t + dt) && to > -0.3 && to < COLS - 0.7 ? to : null;
	};
	/** The best first move from here, and how good it gets. */
	const think = () => {
		const seen = new Set();
		let best = { worth: -Infinity, first: '' };
		const doors = DOORS.filter((d) => open(d));
		const worth = (row, x) => (row === 0 ? 100 : -row * 3 - (row <= ISLAND ? Math.min(...doors.map((d) => Math.abs(d - x)), 13) * (row === 1 ? 2 : 0.5) : 0));
		const go = (row, x, t, n, first) => {
			const key = `${row} ${Math.round(x * 3)} ${n}`;
			if (seen.has(key) || seen.size > 700 || best.worth >= 100) return;
			seen.add(key);
			if (n === ahead || row === 0) {
				const w = worth(row, x) + (ahead - n) * 0.01;
				if (w > best.worth) best = { worth: w, first };
				return;
			}
			for (const [name, [dx, dy]] of Object.entries(WAYS)) {
				const [r, h] = [row + dy, Math.max(0, Math.min(COLS - 1, x + dx))];
				if (r > START || (r === 0 && !open(h))) continue;
				if (name && stay(row, x, t, 0.05) === null && laneAt(s, row)?.road) continue;
				const to = r === 0 ? h : name ? (hits(s, r, h, t + 0.07) ? null : stay(r, h, t + 0.13, MOVE - 0.13)) : stay(r, h, t, MOVE);
				if (to !== null) go(r, to, t + MOVE, n + 1, n ? first : name);
			}
		};
		go(Math.round(s.hero.y), s.hero.x, 0, 0, '');
		return best.worth === -Infinity ? 'up' : best.first;
	};
	let look = 0;
	while (s.state === 'running' && s.t < most) {
		if (s.phase === 'play' && !s.hero.hop && s.t >= look) {
			look = s.t + react * (0.6 + rand() * 0.8);
			const way = rand() < blunder ? 'up' : think();
			if (way) press(s, way);
		}
		update(s, 1 / 60);
		assert.ok(s.lives >= 0 && s.hero.x >= -0.51 && s.hero.x <= COLS - 0.49 && s.hero.y >= 0 && s.hero.y <= START, 'in the picture');
	}
	return s;
}
const table = {};
const why = {};
for (const [who, skill] of [['good', { react: 0.1, ahead: 9, blunder: 0.003 }], ['so-so', { react: 0.25, ahead: 6, blunder: 0.03 }], ['beginner', { react: 0.4, ahead: 4, blunder: 0.07 }]])
	for (const level of Object.keys(LEVEL)) {
		const all = Array.from({ length: who === 'good' ? 7 : 24 }, (_, i) => play(level, i, { ...skill, tell: (w, x) => w === 'caught' && (why[x.by] = (why[x.by] ?? 0) + 1) }));
		table[`${level}, ${who}`] = {
			'median s': Math.round(median(all.map((s) => s.t))),
			letters: median(all.map((s) => s.brought)),
			'median street': median(all.map((s) => s.n)),
			'best street': Math.max(...all.map((s) => s.n)),
			'past street 1': `${Math.round((all.filter((s) => s.n > 1 || s.won).length / all.length) * 100)}%`,
			'median score': Math.round(median(all.map((s) => s.score))),
			won: all.filter((s) => s.won).length,
		};
		if (level === 'impossible') assert.ok(all.every((s) => s.t < 90), 'nobody lasts much more than a minute on impossible');
	}
console.table(table);
console.log(why);

// What helps: a car on top of her.
const hit = (o, level) => {
	const s = quiet(o, level);
	s.doors[0] = true;
	s.hero.y = 9;
	laneAt(s, 9).items = [{ x: 5.8, len: 1.5, off: 0, dives: false, at: 0, parcel: false }];
	run(s, 0.05);
	return s;
};
assert.equal(hit({}).lives, 2, 'a car costs a life');
const batted = hit({ paddle: true });
assert.ok(batted.lives === 3 && batted.batted && batted.phase === 'play', 'paddle');
run(batted, 4);
assert.equal(batted.lives, 3, 'and the car is gone');
for (const buff of ['Toughness', 'Big Burp', 'Good Health']) {
	let used = 0;
	const s = hit({ lives: -2, help: { ...NO_HELP, once: (b) => b === buff && !used && Boolean(++used) } });
	assert.ok(used === 1 && s.lives === 1, buff);
}
assert.equal(hit({ help: { ...NO_HELP, deus: () => true, safe: () => true } }).phase, 'play', 'Deus Mode');
const shield = hit({ help: { ...NO_HELP, safe: () => true } });
assert.ok(shield.lives === 3 && shield.phase === 'hit' && !shield.doors[0], 'the shield: no life lost, but a letter comes back');
{
	const s = newRun('medium', { rand: seeded(3) });
	assert.ok(hotRod(s) && !hotRod(s), 'the hot rod comes once per run');
	s.paddle = true;
	s.left = 0.01;
	run(s, 0.1);
	assert.ok(s.batted && s.lives === 3 && s.left > 9, 'the paddle also wins time');
	run(s, 5);
	assert.ok(s.lanes.filter((l) => l.road).every((l) => l.items.every((i) => i.off > 0)), 'an empty road');
	run(s, 30);
	assert.ok(s.lanes.filter((l) => l.road).every((l) => l.items.every((i) => i.off === 0)), 'and they come back');
	assert.ok(!hotRod(newRun('impossible')), 'nothing works on impossible');
}
console.log('ok');
