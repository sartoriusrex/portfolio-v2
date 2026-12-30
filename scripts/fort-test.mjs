// Checks Pillow Fort: forts, bounces, gifts, how far a bot gets on every level, and what helps.
// Run: node scripts/fort-test.mjs
import assert from 'node:assert/strict';
import { ballSpeed, H, inFort, landing, left, LEVEL, newRun, PAD_Y, padWide, plough, press, slide, update, W } from '../src/scripts/roll/prickly-pillow-rules.js';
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

// Every fort is faster than the one before, and the trampoline never gets wider.
for (const level of Object.keys(LEVEL)) for (let n = 1; n < 40; n++) assert.ok(inFort(level, n + 1).speed > inFort(level, n).speed && inFort(level, n + 1).wide <= inFort(level, n).wide);

/** Only these pillows. */
const quiet = (o = {}, level = 'medium', pillows = [[0, 0]]) => {
	const s = newRun(level, { rand: seeded(1), ...o });
	s.pillows = pillows.map(([x, y, more = {}]) => ({ x, y, row: 5 - y, hits: 1, trunk: false, gift: '', paid: false, ...more }));
	return s;
};
const ball = (s, x, y, dx, dy, i = 0) => Object.assign(s.balls[i], { x, y, dx, dy, stuck: null });
{
	// Waits on the trampoline, moves with it, and starts when told.
	const held = new Set(['left']);
	const s = quiet({ held });
	run(s, 0.3);
	assert.ok(s.pad.x < W / 2 - 40 && Math.abs(s.balls[0].x - s.pad.x - 3) < 0.01 && s.tf === 0);
	run(s, 3);
	assert.equal(s.pad.x, padWide(s) / 2, 'the wall holds the trampoline');
	// The keys: a short press is a small step, a long one gets across in time.
	held.clear();
	run(s, 0.1);
	const from = s.pad.x;
	held.add('right');
	run(s, 0.05);
	assert.ok(s.pad.x - from < 16, `a small step: ${s.pad.x - from}`);
	run(s, 0.5);
	assert.equal(s.pad.x, W - padWide(s) / 2, 'from wall to wall');
	// As fast on every screen.
	for (const hz of [60, 75, 120, 144, 240]) {
		const q = quiet();
		ball(q, 60, 100, 0.6, 0.8);
		for (let i = 0; i < hz / 4; i++) update(q, 1 / hz);
		assert.ok(Math.abs(q.balls[0].x - 60 - 0.6 * 145 * 0.25) < 2, `${hz}: ${q.balls[0].x}`);
	}
	held.clear();
	slide(s, { to: 110 });
	run(s, 0.5);
	slide(s, { by: 20 });
	run(s, 0.5);
	assert.equal(s.pad.x, 130, 'a mouse and a finger move it');
	press(s, 'fire');
	assert.ok(s.balls[0].stuck === null && s.balls[0].dy < 0 && s.balls[0].dx !== 0);
}
{
	// Straight up into one pillow: it pops, once, and the hedgehog comes back.
	const s = quiet({}, 'medium', [[5, 0], [0, 0]]);
	ball(s, 110, 60, 0, -1);
	run(s, 0.5);
	assert.ok(left(s) === 1 && s.score === 50 && s.balls[0].dy === 1);
	// Two hits for a firm one, and none for a trunk.
	const f = quiet({}, 'medium', [[5, 0, { hits: 2 }], [0, 0]]);
	ball(f, 110, 60, 0, -1);
	run(f, 0.5);
	assert.equal(left(f), 2);
	ball(f, 110, 60, 0, -1);
	run(f, 0.5);
	assert.equal(left(f), 1);
	const t = quiet({}, 'medium', [[5, 0, { trunk: true }], [0, 0]]);
	ball(t, 110, 60, 0, -1);
	run(t, 0.5);
	assert.ok(t.pillows.length === 2 && t.balls[0].dy > 0);
}
{
	// The middle sends it up, the edges to the sides.
	const s = quiet();
	ball(s, 110, PAD_Y - 10, 0, 1);
	run(s, 0.1);
	assert.ok(Math.abs(s.balls[0].dx) < 0.01 && s.balls[0].dy < 0);
	ball(s, 110 + padWide(s) / 2 - 1, PAD_Y - 10, 0, 1);
	run(s, 0.1);
	assert.ok(s.balls[0].dx > 0.7 && s.balls[0].dy < -0.3);
	// Landing: the marker of Sharp Eyes is right.
	ball(s, 200, 100, 0.6, 0.8);
	const x = landing(s.balls[0]);
	while (s.balls[0].y < PAD_Y - 5 && s.balls[0].dy > 0) update(s, 1 / 240);
	assert.ok(Math.abs(s.balls[0].x - x) < 3, `${s.balls[0].x} ${x}`);
}
{
	// Gifts.
	const gift = (what) => {
		const s = quiet();
		s.falling = [{ what, x: 110, y: PAD_Y - 8 }];
		run(s, 0.2);
		return s;
	};
	const before = padWide(quiet());
	assert.ok(padWide(gift('wide')) > before && padWide(gift('iron')) < before);
	assert.equal(gift('biscuit').score, 200);
	assert.equal(gift('twins').balls.length, 3);
	const tea = gift('tea');
	assert.ok(ballSpeed(tea, tea.balls[0]) < ballSpeed(quiet(), tea.balls[0]));
	const honey = gift('honey');
	ball(honey, 112, PAD_Y - 10, 0, 1);
	run(honey, 0.2);
	assert.equal(Math.round(honey.balls[0].stuck), 2, 'it sticks');
	// One of three falls: nothing is lost.
	const s = gift('twins');
	press(s, 'fire');
	ball(s, 5, H, 0, 1, 1);
	run(s, 0.2);
	assert.ok(s.balls.length === 2 && s.lives === 3 && s.phase === 'play');
}
{
	// The last pillow falls over by itself, for no points; then the next fort.
	const s = quiet({}, 'medium', [[0, 0]]);
	for (let i = 0; i < 9; i++) {
		ball(s, 110, PAD_Y - 8, 0, 1);
		run(s, 0.1);
	}
	assert.ok(s.phase === 'done' && s.score === 500);
	run(s, 2);
	assert.ok(s.n === 2 && left(s) > 15 && s.balls.length === 1);
}

/** Watches where it comes down, more or less, and gets there, more or less. */
function play(level, seed, { react = 0.1, miss = 3, fast = 400, most = 300, ...o } = {}) {
	const rand = seeded(seed + 77);
	const bell = () => rand() + rand() + rand() - 1.5;
	const s = newRun(level, { rand: seeded(seed), ...o });
	let look = 0;
	let want = W / 2;
	let from = null;
	let off = 0;
	while (s.state === 'running' && s.t < most) {
		if (s.phase === 'play' && s.t >= look) {
			look = s.t + react * (0.7 + rand() * 0.6);
			if (s.balls.every((b) => b.stuck !== null)) press(s, 'fire');
			const down = s.balls.filter((b) => b.stuck === null && b.dy > 0).sort((a, b) => b.y - a.y)[0];
			if (down) {
				if (down !== from) off = bell() * padWide(s) * 0.5;
				from = down;
				// The farther away, the worse the guess.
				want = landing(down) + off + bell() * miss * (0.4 + (PAD_Y - down.y) / 60);
			} else {
				from = null;
				if (s.balls[0]) want = s.balls[0].x * 0.5 + W / 4;
			}
		}
		slide(s, { to: s.pad.x + Math.max(-fast / 60, Math.min(fast / 60, want - s.pad.x)) });
		update(s, 1 / 60);
		assert.ok(s.lives >= 0 && s.pad.x >= 0 && s.pad.x <= W && s.balls.every((b) => b.x >= 3 && b.x <= W - 3 && b.y >= 3 && Math.abs(Math.hypot(b.dx, b.dy) - 1) < 1e-6), 'in the picture');
	}
	return s;
}
const table = {};
let longest = 0;
for (const [who, skill] of [['good', { react: 0.08, miss: 3, fast: 420 }], ['so-so', { react: 0.24, miss: 17, fast: 240 }], ['beginner', { react: 0.36, miss: 26, fast: 180 }]])
	for (const level of Object.keys(LEVEL)) {
		const all = Array.from({ length: 24 }, (_, i) => play(level, i, skill));
		table[`${level}, ${who}`] = {
			'median s': Math.round(median(all.map((s) => s.t))),
			pillows: median(all.map((s) => s.popped)),
			'median fort': median(all.map((s) => s.n)),
			'best fort': Math.max(...all.map((s) => s.n)),
			'past fort 1': `${Math.round((all.filter((s) => s.n > 1 || s.won).length / all.length) * 100)}%`,
			's per fort': Math.round(median(all.map((s) => s.t / s.n))),
			'median score': Math.round(median(all.map((s) => s.score))),
			won: all.filter((s) => s.won).length,
		};
		if (level === 'impossible') longest = Math.max(longest, ...all.map((s) => s.t));
	}
console.table(table);
assert.ok(longest < 100, `nobody lasts much more than a minute on impossible: ${longest}`);

// What helps: a hedgehog about to hit the floor.
const drop = (o, level) => {
	const s = quiet(o, level, [[0, 0], [1, 0], [3, 1]]);
	s.gone = [{ x: 9, y: 0, row: 5, hits: 0, trunk: false, gift: '', paid: true }];
	ball(s, 20, H, 0.3, 0.95);
	run(s, 0.15);
	return s;
};
assert.equal(drop({}).lives, 2, 'a fall costs a life');
const batted = drop({ paddle: true });
assert.ok(batted.lives === 3 && batted.batted && batted.phase === 'play' && batted.balls[0].dy < 0, 'paddle');
for (const buff of ['Toughness', 'Big Burp', 'Good Health']) {
	let used = 0;
	const s = drop({ lives: -2, help: { ...NO_HELP, once: (b) => b === buff && !used && Boolean(++used) } });
	assert.ok(used === 1 && s.lives === 1, buff);
	if (buff === 'Big Burp') assert.equal(left(s), 2, 'the lowest row is gone');
}
const deus = drop({ help: { ...NO_HELP, deus: () => true, safe: () => true } });
assert.ok(deus.phase === 'play' && deus.balls[0].dy < 0, 'Deus Mode: the floor is soft');
const shield = drop({ help: { ...NO_HELP, safe: () => true } });
assert.ok(shield.lives === 3 && shield.phase === 'hit' && left(shield) === 4, 'the shield: no life lost, but pillows come back');
{
	const s = quiet({}, 'medium', [[5, 0], [5, 1], [5, 2], [0, 0]]);
	assert.ok(plough(s) && !plough(s), 'kaioken works once per run');
	ball(s, 110, 70, 0, -1);
	run(s, 0.6);
	assert.equal(left(s), 1, 'right through all three');
	run(s, 11);
	assert.equal(s.plough, 0);
	assert.ok(!plough(newRun('impossible')), 'nothing works on impossible');
}
console.log('ok');
