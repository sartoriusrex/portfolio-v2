// You're Toast: the rules (src/scripts/roll/hasty-crumpet-rules.js), and bots that play every level.
// Part of npm run check:games.
import assert from 'node:assert/strict';
import { aimAt, FAR, GROUND, heal, inWave, LEVEL, newRun, onSide, PLATES, press, TOASTER, update, W, WIN_WAVE } from '../src/scripts/roll/hasty-crumpet-rules.js';
import { NO_HELP } from '../src/scripts/roll/retro-rules.js';

const STEP = 1 / 60;
const seeded = (/** @type {number} */ n) => () => {
	n = (n + 0x6d2b79f5) | 0;
	let t = Math.imul(n ^ (n >>> 15), 1 | n);
	t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
	return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const median = (/** @type {number[]} */ list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];
const run = (s, seconds) => {
	for (let t = 0; t < seconds && s.state === 'running'; t += STEP) update(s, STEP);
};
/** Nothing comes by itself. */
const quiet = (o = {}, level = 'medium') => Object.assign(newRun(level, { rand: seeded(1), ...o }), { left: 1, next: 1e9 });
const squirrel = (x, y, more = {}) => ({ x, y, t: 1, vy: 0, umbrella: true, gold: false, ...more });

// Every wave is harder than the one before, without an end.
for (const level of Object.keys(LEVEL))
	for (let n = 1; n < 30; n++) {
		const [a, b] = [inWave(level, n), inWave(level, n + 1)];
		assert.ok(b.birds > a.birds && b.every < a.every && b.fly > a.fly && b.fall > a.fall);
	}

{
	// Turning, by key and by mouse, and shooting.
	const s = quiet();
	s.held.add('right');
	run(s, 0.1);
	assert.ok(s.a > 0.05 && s.a < 0.3, `a short press turns it a little: ${s.a}`);
	run(s, 2);
	assert.equal(s.a, FAR);
	s.held.clear();
	aimAt(s, TOASTER.x - 60, TOASTER.y - 60);
	press(s, 'fire');
	run(s, 0.05);
	assert.equal(s.shots.length, 0, 'it turns first');
	run(s, 0.4);
	assert.ok(s.shots.length === 1 && Math.abs(s.a + Math.PI / 4) < 0.03);
	s.held.add('fire');
	run(s, 1);
	assert.ok(s.shots.length >= 2 && s.shots.length <= 4);
}
{
	// A body, an umbrella, and somebody below.
	const s = quiet();
	s.score = 10;
	s.squirrels = [squirrel(140, 100)];
	press(s, 'fire');
	run(s, 0.5);
	assert.ok(s.squirrels.length === 0 && s.score === 34, `${s.score}`);
	s.squirrels = [squirrel(74, 90)];
	s.seated = [{ x: 76, side: 0, plate: 1 }, { x: 28, side: 0, plate: 3 }];
	s.shots = [{ x: 74, y: 79, vx: 0, vy: 0, a: 0 }];
	run(s, STEP);
	assert.ok(s.squirrels[0]?.umbrella === false && s.score === 74);
	run(s, 3);
	assert.ok(s.squirrels.length === 0 && onSide(s, 0) === 1 && s.score === 174, 'both go home');
}
/** Four squirrels land on the left. */
const raid = (o, level) => {
	const s = quiet(o, level);
	s.seated = [0, 1, 2].map((plate) => ({ x: PLATES[0][plate], side: 0, plate }));
	s.squirrels = [squirrel(30, GROUND - 8)];
	run(s, 0.5);
	return s;
};
{
	const s = raid({});
	assert.ok(s.phase === 'raid' && s.lives === 2);
	run(s, 3);
	assert.ok(s.phase === 'play' && s.seated.length === 0 && s.n === 1 && s.left === 1, 'the wave goes on');
	// A lost life doesn't end the wave, not even the last one of it.
	const late = quiet();
	Object.assign(late, { left: 0, seated: [0, 1, 2].map((plate) => ({ x: PLATES[0][plate], side: 0, plate })), squirrels: [squirrel(30, GROUND - 8)] });
	late.birds = [{ x: 100, y: 30, vx: 1, drops: [250], crow: false }, { x: 60, y: 30, vx: 1, drops: [], crow: false }, { x: 90, y: 30, vx: 1, drops: [240], crow: false }];
	run(late, 0.5);
	press(late, 'fire');
	assert.ok(late.phase === 'raid' && late.left === 2 && !late.asked);
	run(late, 2.5);
	assert.ok(late.phase === 'play' && late.cleared === 0 && late.score === 0);
	const alone = quiet();
	Object.assign(alone, { left: 0, nuts: [{ x: 140, y: 140, vx: 0, vy: 1 }] });
	run(alone, 3);
	assert.ok(alone.lives === 2 && alone.cleared === 0 && alone.phase === 'play');
	const bat = raid({ paddle: true });
	assert.ok(bat.phase === 'play' && bat.lives === 3 && bat.seated.length === 0 && bat.batted);
	const deus = raid({ help: { ...NO_HELP, deus: () => true, safe: () => true } });
	assert.ok(deus.phase === 'play' && deus.lives === 3);
	const shield = raid({ help: { ...NO_HELP, safe: () => true } });
	assert.ok(shield.phase === 'raid' && shield.lives === 3);
	run(shield, 2.5);
	assert.equal(shield.left, inWave('medium', 1).birds, 'the wave starts over');
	for (const buff of ['Big Burp', 'Good Health']) {
		let used = 0;
		const q = raid({ lives: -2, help: { ...NO_HELP, once: (b) => b === buff && !used && Boolean(++used) } });
		assert.ok(used === 1 && q.lives === 1, buff);
	}
}
{
	// Walnuts.
	const nut = (o) => {
		const s = quiet(o);
		s.nuts = [{ x: 140, y: 140, vx: 0, vy: 1 }];
		run(s, 1);
		return s;
	};
	assert.equal(nut({}).lives, 2);
	assert.equal(nut({ help: { ...NO_HELP, once: (b) => b === 'Toughness' } }).lives, 3);
	const s = quiet();
	s.nuts = [{ x: 140, y: 90, vx: 0, vy: 1 }];
	press(s, 'fire');
	run(s, 0.5);
	assert.ok(!s.nuts.length && s.lives === 3 && s.score === 100, 'the score never goes below 0');
}
{
	const s = quiet();
	s.lives = 1;
	s.seated = [{ x: 100, side: 0, plate: 0 }];
	assert.ok(heal(s) && s.lives === 2 && !s.seated.length && !heal(s), 'the code works once per run');
	assert.ok(!heal(newRun('impossible')), 'nothing works on impossible');
}

/**
 * Shoots at what is most dangerous. think: seconds between two looks; off: how badly it aims, in
 * pixels; lead: how much of the way things move until the toast is there it thinks of (0 to 1).
 */
function play(level, seed, { think, off, lead, most = 420, ...o }) {
	const rand = seeded(seed + 77);
	const s = newRun(level, { rand: seeded(seed), ...o });
	let look = 0.5;
	while (s.state === 'running' && s.t < most) {
		if (s.phase === 'play' && s.t >= look) {
			look = s.t + think * (0.7 + rand() * 0.6);
			const now = inWave(level, s.n);
			const list = [
				...s.nuts.map((n) => ({ x: n.x, y: n.y, vx: n.vx * now.fall * 2.4, vy: n.vy * now.fall * 2.4, bad: 300 + n.y })),
				...s.squirrels.filter((q) => q.umbrella).map((q) => ({ x: q.x, y: q.y - 2, vx: 0, vy: q.vy, bad: q.y + 40 * onSide(s, q.x < W / 2 ? 0 : 1) })),
				...s.birds.filter((b) => b.x > 10 && b.x < W - 10).map((b) => ({ x: b.x, y: b.y, vx: b.vx * now.fly, vy: 0, bad: b.drops.length ? 60 : 5 })),
			].sort((a, b) => b.bad - a.bad);
			if (list.length) {
				const q = list[0];
				const t = (Math.hypot(q.x - TOASTER.x, q.y - TOASTER.y) / 210 + 0.12) * lead;
				aimAt(s, q.x + q.vx * t + (rand() + rand() - 1) * off, Math.min(q.y + q.vy * t + (rand() + rand() - 1) * off, TOASTER.y - 4));
				press(s, 'fire');
			}
		}
		update(s, STEP);
		assert.ok(s.lives >= 0 && s.score >= 0 && onSide(s, 0) <= 4 && onSide(s, 1) <= 4);
	}
	return s;
}
const table = {};
let longest = 0;
for (const [who, skill] of [['good', { think: 0.4, off: 5, lead: 1 }], ['so-so', { think: 0.7, off: 12, lead: 0.8 }], ['beginner', { think: 1, off: 18, lead: 0.5 }], ['newcomer', { think: 1.4, off: 24, lead: 0.2 }]])
	for (const level of Object.keys(LEVEL)) {
		const all = Array.from({ length: 24 }, (_, i) => play(level, i, skill));
		const past = (n) => `${Math.round((all.filter((s) => s.cleared >= n).length / all.length) * 100)}%`;
		table[`${level}, ${who}`] = { 'median s': Math.round(median(all.map((s) => s.t))), waves: median(all.map((s) => s.cleared)), most: Math.max(...all.map((s) => s.cleared)), 'past 1': past(1), 'past 3': past(3), 'past 5': past(5), 'past 8': past(8), score: Math.round(median(all.map((s) => s.score))), won: all.filter((s) => s.won).length };
		if (level === 'impossible') longest = Math.max(longest, ...all.map((s) => s.t));
	}
console.table(table);
assert.ok(longest < 110, `nobody lasts much more than a minute on impossible: ${longest}`);
assert.ok(WIN_WAVE > 1);
console.log('ok');
