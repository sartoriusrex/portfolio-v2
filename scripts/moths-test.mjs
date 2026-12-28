// Checks Moth Season: how far a bot gets on every level, and what helps.
// Run: node scripts/moths-test.mjs
import assert from 'node:assert/strict';
import { aimAt, H, newRun, throwSlipper, update, W } from '../src/scripts/roll/itchy-sweater-rules.js';
import { NO_HELP } from '../src/scripts/roll/retro-rules.js';

const seeded = (a) => () => {
	a = (a + 0x6d2b79f5) | 0;
	let t = Math.imul(a ^ (a >>> 15), 1 | a);
	t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
	return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** Looks, takes `slow` seconds to get there, and lands up to `off` pixels beside where it looked. */
function play(level, seed, { slow = 0.55, off = 13, most = 500, ...o } = {}) {
	const rand = seeded(seed + 1000);
	const s = newRun(level, { rand: seeded(seed), ...o });
	let plan = null;
	while (s.state === 'running' && s.t < most) {
		if (!plan && s.moths.length && !s.dark) {
			const m = [...s.moths].sort((a, b) => Number(b.dive) - Number(a.dive) || a.stay - b.stay)[0];
			const [a, far] = [rand() * 6.3, rand() * off];
			plan = { at: s.t + slow * (0.7 + rand() * 0.6), m, x: Math.cos(a) * far, y: Math.sin(a) * far };
		}
		if (plan && s.t >= plan.at) {
			// It sees where the moth is going, but not that it turns.
			aimAt(s, plan.m.x + plan.x, plan.m.y + plan.y);
			if (s.moths.includes(plan.m)) throwSlipper(s);
			plan = null;
		}
		const before = s.score;
		update(s, 1 / 60);
		assert.ok(s.score >= before && s.lives >= 0 && s.slippers >= 0);
		for (const m of s.moths) assert.ok(m.x >= 0 && m.x <= W && m.y >= 0 && m.y <= H, 'every moth in the room');
	}
	return s;
}
const median = (l) => [...l].sort((a, b) => a - b)[l.length >> 1];
const table = {};
for (const [who, skill] of [['good', { slow: 0.55, off: 13 }], ['so-so', { slow: 0.8, off: 19 }]])
	for (const level of ['easy', 'medium', 'hard', 'impossible']) {
		const all = Array.from({ length: 60 }, (_, i) => play(level, i, skill));
		table[`${level}, ${who}`] = {
			'median s': Math.round(median(all.map((s) => s.t))),
			'longest s': Math.round(Math.max(...all.map((s) => s.t))),
			'median night': median(all.map((s) => s.n)),
			'median score': Math.round(median(all.map((s) => s.score))),
			won: all.filter((s) => s.won).length,
		};
	}
console.table(table);
// Even somebody who never misses.
assert.ok(Array.from({ length: 40 }, (_, i) => play('impossible', i, { slow: 0.25, off: 0 })).every((s) => s.t < 80), 'nobody lasts much more than a minute on impossible');

const none = { off: 400, most: 60 };
const safe = newRun('hard', { rand: seeded(1), help: { ...NO_HELP, safe: () => true } }); // and nobody throws
while (safe.state === 'running' && safe.t < 60) update(safe, 1 / 60);
assert.equal(safe.n, 1, 'safe: the moths come back until somebody hits them');
assert.equal(safe.lives, 3, 'safe: no holes');
assert.equal(safe.score, 0);
assert.ok(play('hard', 1, { slow: 0.8, off: 19, help: { ...NO_HELP, safe: () => true } }).won, 'safe: but so-so players win');
for (const buff of ['Toughness', 'Good Health', 'Big Burp']) {
	let used = 0;
	play('impossible', 3, { ...none, help: { ...NO_HELP, once: (b) => b === buff && !used && Boolean(++used) } });
	assert.equal(used, 1, buff);
}
console.log('ok');
