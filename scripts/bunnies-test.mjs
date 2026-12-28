// Checks Dust Bunnies: how far a bot gets on every level, and what helps.
// Run: node scripts/bunnies-test.mjs
import assert from 'node:assert/strict';
import { H, newRun, RADIUS, sneeze, update, W, way } from '../src/scripts/roll/cosmic-dustbunny-rules.js';
import { NO_HELP } from '../src/scripts/roll/retro-rules.js';

const seeded = (a) => () => {
	a = (a + 0x6d2b79f5) | 0;
	let t = Math.imul(a ^ (a >>> 15), 1 | a);
	t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
	return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** Turns to the most dangerous thing and shoots it; flies away from what is about to hit; sneezes when it's too late. */
function bot(s) {
	const { ship, held } = s;
	held.clear();
	const things = [...s.bunnies.map((b) => ({ ...b, r: RADIUS[b.size] })), ...s.buttons.map((b) => ({ ...b, r: 2, small: true })), ...(s.sock ? [{ ...s.sock, r: 9 }] : [])];
	let aim = null;
	let threat = null;
	for (const o of things) {
		const d = way(ship, o);
		const v = { x: o.vx - ship.vx, y: o.vy - ship.vy };
		const vv = v.x ** 2 + v.y ** 2 || 1;
		const t = Math.max(0, -(d.x * v.x + d.y * v.y) / vv); // when it is closest
		const miss = Math.hypot(d.x + v.x * t, d.y + v.y * t) - o.r - 5;
		if (miss < 5 && t < 1.1 && (!threat || t < threat.t)) threat = { t, d, v };
		const far = Math.hypot(d.x, d.y);
		if (!o.small && (!aim || far - o.r < aim.far)) {
			const lead = far / 200;
			aim = { far: far - o.r, a: Math.atan2(d.y + o.vy * lead, d.x + o.vx * lead) };
		}
	}
	const turnTo = (a) => {
		const off = Math.atan2(Math.sin(a - ship.a), Math.cos(a - ship.a));
		if (Math.abs(off) > 0.06) held.add(off < 0 ? 'left' : 'right');
		return Math.abs(off);
	};
	if (threat && threat.t < 0.18 && !s.safe) return sneeze(s);
	if (aim && turnTo(aim.a) < 0.2) held.add('fire');
	if (threat && threat.t < 0.7 && Math.cos(Math.atan2(threat.d.y, threat.d.x) - ship.a) < 0.3) held.add('up');
}

const median = (l) => [...l].sort((a, b) => a - b)[l.length >> 1];
function play(level, seed, o = {}, most = 400) {
	const s = newRun(level, { rand: seeded(seed), ...o });
	for (let k = 0; s.state === 'running' && s.t < most; k++) {
		if (k % 6 === 0) bot(s); // ten times a second, like a good player
		const before = s.score;
		update(s, 1 / 60);
		assert.ok(s.score >= before && s.lives >= 0);
		for (const e of [s.ship, ...s.bunnies]) assert.ok(e.x >= 0 && e.x <= W && e.y >= 0 && e.y <= H, 'everybody in the room');
		assert.ok(s.bunnies.length <= 40);
	}
	return s;
}
const table = {};
for (const [level, runs] of [['easy', 15], ['medium', 25], ['hard', 40], ['impossible', 80]]) {
	const all = Array.from({ length: runs }, (_, i) => play(level, i));
	table[level] = {
		'median s': Math.round(median(all.map((s) => s.t))),
		'longest s': Math.round(Math.max(...all.map((s) => s.t))),
		'median room': median(all.map((s) => s.n)),
		'median score': Math.round(median(all.map((s) => s.score))),
		won: all.filter((s) => s.won).length,
	};
	if (level === 'impossible') assert.ok(all.every((s) => s.t < 75), 'nobody lasts much more than a minute on impossible');
}
console.table(table);

for (const k of ['safe', 'deus']) assert.ok(play('hard', 1, { help: { ...NO_HELP, safe: () => true, [k]: () => true } }, 60).lives >= 3, k);
for (const buff of ['Toughness', 'Good Health', 'Big Burp']) {
	let used = 0;
	play('impossible', 3, { help: { ...NO_HELP, once: (b) => b === buff && !used && Boolean(++used) } });
	assert.equal(used, 1, buff);
}
console.log('ok');
