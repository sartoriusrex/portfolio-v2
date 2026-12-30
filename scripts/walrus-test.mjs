// Checks Hot Water: bathrooms, pipes, the water, how far a bot gets on every level, and what helps.
// Run: node scripts/walrus-test.mjs
import assert from 'node:assert/strict';
import { beside, check, COLS, connected, CROSS, exit, fits, free, front, heat, inRoom, isHot, lay, LEVEL, newRun, noPipes, open, press, reach, ROWS, update, way } from '../src/scripts/roll/impatient-walrus-rules.js';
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

// Every bathroom is harder than the one before.
for (const level of Object.keys(LEVEL)) for (let n = 1; n < 40; n++) {
	const [a, b] = [inRoom(level, n), inRoom(level, n + 1)];
	assert.ok(b.sec < a.sec && b.wait <= a.wait && b.far >= a.far && b.boxes >= a.boxes);
}
// Pipes: what goes in comes out, and back.
for (const kind of [5, 10, 3, 6, 12, 9, CROSS]) for (let d = 0; d < 4; d++) if (open(kind, d)) assert.equal(exit(kind, exit(kind, d)), d);
assert.equal(beside(0, 3), -1);
assert.equal(beside(COLS - 1, 1), -1);
// Rooms: one boiler, one tub, a way there, nothing cut off.
for (let seed = 0; seed < 300; seed++) {
	const s = newRun(seed % 2 ? 'impossible' : 'medium', { rand: seeded(seed) });
	const count = (is) => s.tiles.filter((t) => t.is === is).length;
	assert.ok(count('boiler') === 1 && count('tub') === 1);
	assert.equal(reach(s.tiles, front(s).i).size, COLS * ROWS - 2 - count('box'));
	assert.ok(way(s, front(s).i).length >= inRoom(s.level, 1).far - 1);
}

/** An empty room: the boiler at the left, open to the right, the tub in the same row. */
const quiet = (o = {}, level = 'medium', tub = 7) => {
	const s = newRun(level, { rand: seeded(1), ...o });
	for (const t of s.tiles) Object.assign(t, { is: 'floor', kind: 0, wet: 0, paid: 0, gold: false });
	Object.assign(s.tiles[COLS], { is: 'boiler', kind: 2 });
	s.tiles[COLS + tub].is = 'tub';
	s.flow = [{ i: COLS, from: 3, to: 1 }];
	return s;
};
const put = (s, x, y, kind, more = {}) => Object.assign(s.tiles[y * COLS + x], { is: 'pipe', kind, ...more });
const line = (s, n) => {
	for (let x = 1; x <= n; x++) put(s, x, 1, 10);
};
{
	const s = quiet();
	const next = s.queue.map((q) => q.kind);
	assert.ok(lay(s, 40) && s.tiles[40].kind === next[0] && s.queue[0].kind === next[1]);
	assert.ok(!lay(s, COLS), 'not on the boiler');
	s.score = 100;
	assert.ok(lay(s, 40) && s.score === 75 && !lay(s, 41), 'taking one out costs points and time');
	run(s, 1);
	assert.ok(lay(s, 41));
	press(s, 'down');
	assert.equal(s.at, 41 + COLS);
	for (let i = 0; i < 20; i++) press(s, 'left');
	assert.equal(s.at % COLS, 0, 'the wall stops the wrench');
}
{
	// The last pipe connects the line, and the water rushes through.
	const s = quiet({}, 'medium', 5);
	line(s, 3);
	assert.ok(!connected(s) && fits(s, front(s), 10) && !fits(s, front(s), 5) && fits(s, front(s), 9));
	s.queue[0].kind = 10;
	assert.ok(lay(s, COLS + 4) && connected(s) && s.hurry);
	assert.ok(!lay(s, COLS + 4) && connected(s), 'a double click changes nothing');
	run(s, 1.2);
	assert.ok(s.phase === 'done' && heat(s) === 4 && s.score === 4 * 75 + 1000, `${s.phase} ${s.score}`);
	run(s, 3);
	assert.ok(s.n === 2 && s.phase === 'play' && s.lives === 3);
}
{
	// Twice through a crossing, and into the wall.
	const s = quiet();
	put(s, 1, 1, 10);
	put(s, 2, 1, CROSS);
	put(s, 3, 1, 12);
	put(s, 3, 2, 9);
	put(s, 2, 2, 3);
	Object.assign(s, { hurry: true, dry: 0 });
	run(s, 1.5);
	assert.ok(heat(s) === 6 && s.phase === 'hit' && s.tiles[COLS + 2].wet === 15, `${heat(s)} ${s.phase}`);
	assert.equal(s.score, 6 * 75 + 300);
}
{
	// The clock waits for the first pipe. Then the water comes, and a wet pipe stays where it is.
	const s = quiet();
	line(s, 1);
	const { dry } = s;
	run(s, 30);
	assert.equal(s.dry, dry, 'not before the first pipe');
	lay(s, 60);
	run(s, s.dry + inRoom('medium', 1).sec * 1.2);
	assert.ok(s.flow.length === 2 && !free(s.tiles[COLS + 1]) && !lay(s, COLS + 1));
	// Shut off by crates.
	for (const i of [COLS + 6, COLS + 8, 7, 2 * COLS + 7]) s.tiles[i].is = 'box';
	assert.ok(way(s, front(s).i, front(s).used) === null && !fits(s, front(s), 10));
}
{
	// A detour makes the water hot, and the bathroom worth twice as much.
	const s = quiet({}, 'medium', 2);
	const { hot } = inRoom('medium', 1);
	assert.equal(hot, 10);
	// Down, along, up again and into the tub from below: 11 pipes.
	put(s, 1, 1, 12);
	for (const y of [2, 3, 4, 5]) put(s, 1, y, 5);
	put(s, 1, 6, 3);
	put(s, 2, 6, 9);
	for (const y of [2, 3, 4, 5]) put(s, 2, y, 5);
	assert.ok(connected(s) && !isHot(s));
	Object.assign(s, { hurry: true, dry: 0 });
	run(s, 2.6);
	assert.ok(s.phase === 'done' && heat(s) === 11 && isHot(s), `${s.phase} ${heat(s)}`);
	assert.equal(s.score, 11 * 75 + 2000);
}
{
	// Why a pipe doesn't fit.
	const s = quiet();
	line(s, 1);
	const say = (kind) => check(s, front(s), kind);
	assert.deepEqual([10, 5, 9].map(say), ['yes', 'side', 'yes']);
	s.tiles[2].is = 'box';
	assert.equal(say(9), 'box');
	put(s, 1, 1, 9);
	assert.equal(check(s, front(s), 5), 'wall');
	assert.ok(['easy', 'medium'].every((l) => Array.from({ length: 60 }, (_, i) => newRun(l, { rand: seeded(i) })).every((r) => r.queue.every((q) => q.kind !== CROSS))), 'no bridges yet');
}

/** Goes on where the line ends; what doesn't fit goes somewhere out of the way. */
function play(level, seed, { think = 1, slip = 0, most = 400, ...o } = {}) {
	const rand = seeded(seed + 77);
	const s = newRun(level, { rand: seeded(seed), ...o });
	let look = 1;
	while (s.state === 'running' && s.t < most) {
		if (s.phase === 'play' && s.t >= look && s.wrench <= 0 && !connected(s)) {
			look = s.t + think * (0.7 + rand() * 0.6);
			const end = front(s);
			const { kind } = s.queue[0];
			const used = new Map([...end.used, [end.i, 1]]);
			const far = (k) => (fits(s, end, k) ? way(s, beside(end.i, exit(k, end.from)), used)?.length ?? 1 : 99);
			const best = Math.min(...[5, 10, 3, 6, 12, 9].map(far));
			const list = way(s, end.i, end.used);
			// Stuck: out with the last dry pipe of the line.
			if (!list && !fits(s, end)) {
				const last = [...end.used.keys()].reverse().find((j) => free(s.tiles[j]));
				if (last !== undefined) lay(s, last);
			} else if (fits(s, end) && (far(kind) <= best + 2 || rand() < slip * 2)) lay(s, end.i);
			else {
				const near = new Set(list);
				const spare = s.tiles.map((t, j) => j).filter((j) => free(s.tiles[j]) && !end.used.has(j) && j !== end.i);
				const away = (j) => (s.tiles[j].is === 'floor' ? 10 : 0) - (near.has(j) ? 20 : 0) + Math.abs((j % COLS) - (end.i % COLS)) + Math.abs(Math.floor(j / COLS) - Math.floor(end.i / COLS));
				if (spare.length) lay(s, rand() < slip ? spare[Math.floor(rand() * spare.length)] : spare.sort((a, b) => away(b) - away(a))[0]);
			}
		}
		update(s, 1 / 60);
		assert.ok(s.lives >= 0 && s.score >= 0 && s.k >= 0 && s.k <= 1);
	}
	return s;
}
const table = {};
let longest = 0;
for (const [who, skill] of [['good', { think: 0.8 }], ['so-so', { think: 1.7, slip: 0.12 }], ['beginner', { think: 2.8, slip: 0.25 }], ['newcomer', { think: 4.5, slip: 0.35 }]])
	for (const level of Object.keys(LEVEL)) {
		const all = Array.from({ length: 40 }, (_, i) => play(level, i, skill));
		const past = (n) => `${Math.round((all.filter((s) => s.cleared >= n).length / all.length) * 100)}%`;
		table[`${level}, ${who}`] = { 'median s': Math.round(median(all.map((s) => s.t))), rooms: median(all.map((s) => s.cleared)), most: Math.max(...all.map((s) => s.cleared)), 'past 1': past(1), 'past 2': past(2), 'past 3': past(3), 'past 6': past(6), score: Math.round(median(all.map((s) => s.score))), won: all.filter((s) => s.won).length };
		if (level === 'impossible') longest = Math.max(longest, ...all.map((s) => s.t));
	}
console.table(table);
assert.ok(longest < 100, `nobody lasts much more than a minute on impossible: ${longest}`);

// What helps: a line that ends too early.
const leak = (o, level) => {
	const s = quiet(o, level);
	line(s, 5);
	Object.assign(s, { hurry: true, dry: 0 });
	run(s, 1.4);
	return s;
};
assert.ok(leak({}).lives === 2 && leak({}).phase === 'hit', 'a leak costs a life');
const batted = leak({ paddle: true });
assert.ok(batted.lives === 3 && batted.plug > 4 && batted.phase === 'play', 'paddle');
put(batted, 6, 1, 12);
run(batted, 0.1);
assert.equal(batted.flow.length, 7, 'and the water goes on');
run(batted, 1);
assert.ok(batted.phase === 'hit', 'only once per bathroom');
for (const buff of ['Toughness', 'Big Burp', 'Good Health']) {
	let used = 0;
	const s = leak({ lives: -2, help: { ...NO_HELP, once: (b) => b === buff && !used && Boolean(++used) } });
	assert.ok(used === 1 && s.lives === 1, buff);
	if (buff === 'Toughness') assert.ok(s.plug > 6);
}
assert.equal(front(newRun('medium', { rand: seeded(3), help: { ...NO_HELP, is: (b) => b === 'Big Gulp' } })).long, 2, 'two pipes to start with');
const deus = leak({ help: { ...NO_HELP, deus: () => true, safe: () => true } });
run(deus, 30);
assert.ok(deus.phase === 'play' && deus.k === 1, 'Deus Mode: the water waits');
const shield = leak({ help: { ...NO_HELP, safe: () => true } });
assert.ok(shield.lives === 3 && shield.phase === 'hit', 'the shield: no life lost, but the bathroom starts over');
{
	const s = quiet();
	assert.ok(noPipes(s) && !noPipes(s), 'the code works once per run');
	run(s, 3);
	assert.equal(s.cleared, 1, 'the water finds the tub');
	assert.ok(!noPipes(newRun('impossible')), 'nothing works on impossible');
}
console.log('ok');
