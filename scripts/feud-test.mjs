// Checks Cheese Feud: towns, throws, how far a bot gets on every level, and what helps.
// Run: node scripts/feud-test.mjs
import assert from 'node:assert/strict';
import { H, inRound, newRun, press, setAim, solid, solve, update, W } from '../src/scripts/roll/grudge-gouda-rules.js';
import { NO_HELP } from '../src/scripts/roll/retro-rules.js';

const seeded = (a) => () => {
	a = (a + 0x6d2b79f5) | 0;
	let t = Math.imul(a ^ (a >>> 15), 1 | a);
	t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
	return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const median = (l) => [...l].sort((a, b) => a - b)[l.length >> 1];

// Every town: no gaps, both on a roof, and there is a throw that hits, both ways.
for (let i = 0; i < 600; i++) {
	const s = newRun(i % 2 ? 'hard' : 'impossible', { rand: seeded(i) });
	assert.equal(s.houses.reduce((x, b) => (assert.equal(b.x, x), x + b.w), 0), W);
	assert.ok(s.houses.every((b) => b.top > 60 && b.top < H - 5));
	assert.ok(s.rival.x - s.you.x >= 105, 'not too close');
	for (const who of [s.you, s.rival]) assert.ok(solid(s, who.x, who.y + 7) && !solid(s, who.x, who.y));
	assert.equal(solve(s, s.you, s.rival, 1).miss, 0, `town ${i}: you can hit`);
	assert.equal(solve(s, s.rival, s.you, -1).miss, 0, `town ${i}: so can the rival`);
}

/** Guesses, sees where it lands, does better. off: how far off the first throw is; think: seconds per throw. */
function play(level, seed, { off = 14, learns = 0.6, think = 4, most = 600, ...o } = {}) {
	const rand = seeded(seed + 500);
	const s = newRun(level, { rand: seeded(seed), ...o });
	let [at, town, wide] = [think, 0, off];
	while (s.state === 'running' && s.t < most) {
		if (s.town !== town) [town, wide] = [s.town, off];
		if (s.phase === 'aim' && s.t >= at) {
			const best = solve(s, s.you, s.rival, 1);
			setAim(s, best.angle + (rand() + rand() - 1) * wide * 0.4, best.power + (rand() + rand() - 1) * wide);
			press(s, 'fire');
			wide *= learns;
			at = Infinity;
		}
		if (s.phase !== 'aim') at = s.t + think;
		const before = s.score;
		update(s, 1 / 60);
		assert.ok(s.score >= before && s.hp >= 0 && s.hp <= s.most && s.foe >= 0 && s.wheels.length < 5);
	}
	return s;
}
const table = {};
for (const [who, skill, runs] of [['good', { off: 11, learns: 0.55, think: 4 }, 24], ['so-so', { off: 20, learns: 0.72, think: 6 }, 24]])
	for (const level of ['easy', 'medium', 'hard', 'impossible']) {
		const all = Array.from({ length: runs }, (_, i) => play(level, i, skill));
		table[`${level}, ${who}`] = {
			'median s': Math.round(median(all.map((s) => s.t))),
			'longest s': Math.round(Math.max(...all.map((s) => s.t))),
			'median round': median(all.map((s) => s.n)),
			'median score': Math.round(median(all.map((s) => s.score))),
			won: all.filter((s) => s.won).length,
		};
		if (level === 'impossible') assert.ok(all.every((s) => s.t < 80), 'nobody lasts much more than a minute on impossible');
	}
console.table(table);

// Every round is harder than the one before, however far somebody gets.
for (const level of ['easy', 'medium'])
	for (let n = 1; n < 30; n++) {
		const [a, b] = [inRound(level, n), inRound(level, n + 1)];
		assert.ok(b.rival > a.rival && b.off < a.off && b.learns < a.learns && b.heal <= a.heal && b.wind >= a.wind && b.wind <= 34, `${level}, round ${n + 1}`);
	}

// Waiting doesn't help, either.
const idle = play('impossible', 2, { think: 1e9, most: 90 });
assert.ok(idle.state === 'over' && idle.t > 59 && idle.t < 80, 'after a minute on impossible the rival stops waiting');

const safe = play('hard', 1, { off: 0, think: 1e9, most: 90, help: { ...NO_HELP, safe: () => true } });
assert.ok(safe.hp === 100, 'safe');
// Somebody who never throws: the rival waits, too, so make them throw into their own roof.
const bad = (o) => {
	const s = newRun('impossible', { rand: seeded(2), ...o }); // the wind blows away from you: your own cheese doesn't come back
	for (; s.state === 'running' && s.t < 59; update(s, 1 / 60)) if (s.phase === 'aim') (setAim(s, 60, 40), press(s, 'fire'));
	return s;
};
for (const buff of ['Toughness', 'Good Health', 'Big Burp']) {
	let used = 0;
	bad({ help: { ...NO_HELP, once: (b) => b === buff && !used && Boolean(++used) } });
	assert.equal(used, 1, buff);
}
assert.ok(bad({ paddle: true }).batted || bad({ paddle: true }).beaten, 'paddle');
const shield = bad({ help: { ...NO_HELP, safe: () => true } });
assert.ok(shield.hp === 1 && shield.state === 'running', 'the shield: it hurts, but the last HP stays');
const zeus = bad({ help: { ...NO_HELP, safe: () => true, deus: () => true } });
assert.equal(zeus.hp, zeus.most, 'Deus Mode: nothing hurts');
console.log('ok');
