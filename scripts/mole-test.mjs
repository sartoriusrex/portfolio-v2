// Checks Dirt Cheap: gardens, digging, bubbles, potatoes, fire, how far a bot gets on every level,
// and what helps. Run: node scripts/mole-test.mjs
import assert from 'node:assert/strict';
import { aim, clip, COLS, DIRS, FULL, inGarden, isDug, LEVEL, newRun, open, press, ROWS, START, update, where } from '../src/scripts/roll/bargain-burrow-rules.js';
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

// Every garden: everybody has a home of their own, away from the mole, and potatoes that hold.
for (let i = 0; i < 300; i++) {
	const level = Object.keys(LEVEL)[i % 4];
	const s = newRun(level, { rand: seeded(i) });
	assert.equal(s.foes.length, inGarden(level, 1).foes, 'nobody is missing');
	for (const f of s.foes) assert.ok(isDug(s, f.x, f.y) && Math.hypot(f.x - START.x, f.y - START.y) > 2);
	for (const p of s.potatoes) assert.ok(!isDug(s, p.x, p.y) && !isDug(s, p.x, p.y + 1));
	assert.ok(s.potatoes.length >= 3);
}
// Every garden is harder than the one before, however far somebody gets.
for (const level of ['easy', 'medium', 'hard']) for (let n = 1; n < 40; n++) assert.ok(inGarden(level, n + 1).speed > inGarden(level, n).speed && inGarden(level, n + 1).foes >= inGarden(level, n).foes);

/** A garden with one slug far away that never moves, and no potatoes. */
const quiet = (o = {}, level = 'medium') => {
	const s = newRun(level, { rand: seeded(1), ...o });
	s.potatoes = [];
	s.foes = [{ ...s.foes[0], kind: 'slug', home: { x: 0, y: 12 }, x: 0, y: 12, air: 1, hold: 1e9 }];
	s.alone = -1e9;
	s.phase = 'play';
	return s;
};
const slug = (s, x, y, more = {}) => {
	const f = { ...s.foes[0], id: s.foes.length, home: { x, y }, x, y, step: null, p: 0, air: 0, hold: 0, mode: 'tunnel', sneakIn: 1e9, fireIn: 1e9, fire: null, ...more };
	s.foes.push(f);
	return f;
};
{
	// One press digs one cell; a key that is held digs on; a wall stays between two tunnels.
	const held = new Set();
	const s = quiet({ held });
	press(s, 'left');
	run(s, 0.6);
	assert.deepEqual([s.hero.x, s.hero.y, s.hero.step, s.score], [5, 5, null, 10]);
	held.add('up');
	run(s, 0.9);
	held.clear();
	run(s, 0.4);
	assert.ok(s.hero.y < 4 && s.hero.x === 5 && !s.hero.step, 'stops in the middle of a cell');
	assert.ok(isDug(s, 5, 4) && isDug(s, 6, 4) && !open(s, 5, 4, 'right'), 'a wall in between');
	const before = s.score;
	held.add('down');
	run(s, 0.4);
	assert.equal(s.score, before, 'the same earth pays once');
	held.clear();
	held.add('left');
	run(s, 5);
	assert.equal(s.hero.x, 0, 'the garden ends there');
}
{
	// Turning around halfway into the earth leaves nothing behind.
	const held = new Set(['left']);
	const s = quiet({ held });
	run(s, 0.1);
	held.clear();
	held.add('right');
	run(s, 0.05);
	held.clear();
	run(s, 0.3);
	assert.ok(!isDug(s, 5, 5) && s.score === 0 && s.hero.x === 6);
}
{
	// Four puffs along a tunnel; not through earth.
	const s = quiet();
	const f = slug(s, 6, 3);
	press(s, 'up');
	s.hero.dir = 'up';
	s.next = null;
	for (let i = 0; i < FULL; i++) {
		assert.equal(aim(s).foe, f);
		press(s, 'puff');
		run(s, 0.27);
	}
	assert.ok(s.beaten === 1 && s.score === 200 && s.sent[0] === f, 'it floats away');
	const g = slug(s, 4, 5, { sneakIn: 1e9 });
	s.dug[5][4] = true;
	s.hero.dir = 'left';
	assert.equal(aim(s).foe, null, 'not through earth');
	g.air = 2;
	g.hold = 0.1;
	run(s, 0.2);
	assert.equal(g.air, 1, 'a bubble leaks');
}
/** A potato over a tunnel. */
const dropped = (o) => {
	const s = quiet(o);
	for (let y = 0; y < 9; y++) (s.dug[y][2] = y >= 3), (s.south[y][2] = y >= 3 && y < 8);
	s.potatoes = [{ x: 2, y: 2, state: 'lies', t: 0, crushed: [] }];
	return s;
};
{
	const s = dropped();
	slug(s, 2, 8, { air: 1, hold: 1e9 });
	slug(s, 2, 7, { air: 1, hold: 1e9 });
	run(s, 0.5);
	assert.equal(s.potatoes[0].state, 'wobbles');
	run(s, 2);
	assert.ok(s.beaten === 2 && s.score === 2500, `two under one potato: ${s.score}`);
	const m = dropped();
	Object.assign(m.hero, { x: 2, y: 3 });
	run(m, 2);
	assert.equal(m.potatoes[0].state, 'lies', 'it holds while the mole is below');
	Object.assign(m.hero, { x: 2, y: 8 });
	run(m, 2);
	assert.ok(m.lives === 2 && m.by === 'potato');
	run(m, 3);
	assert.ok(m.phase === 'play' && m.hero.x === START.x, 'and on it goes');
}
{
	// A beetle warns first, and its fire stays in the tunnel.
	const s = quiet();
	for (const x of [3, 4, 5]) (s.dug[5][x] = true), (s.east[5][x] = true);
	const b = slug(s, 3, 5, { kind: 'beetle', fireIn: 0 });
	run(s, 0.1);
	assert.ok(b.fire && s.phase === 'play');
	run(s, 1);
	assert.ok(s.phase === 'hit' && s.by === 'fire' && s.lives === 2);
	// The last one runs away, and that ends the garden, too.
	const l = quiet();
	l.foes = [];
	slug(l, 3, 9);
	l.alone = 0;
	run(l, 25);
	assert.ok(l.n === 2 && l.beaten === 0, 'it left');
	// Straight through the earth to the mole.
	const e = quiet();
	const f = slug(e, 1, 9, { sneakIn: 0 });
	run(e, 12);
	assert.ok(e.lives < 3 && !isDug(e, 1, 9), `it got there: ${f.mode}`);
}

/** Lines up with the nearest one, blows, and runs when they come too close. */
function play(level, seed, { react = 0.12, blunder = 0.02, most = 300, ...o } = {}) {
	const rand = seeded(seed + 77);
	const held = new Set();
	const s = newRun(level, { rand: seeded(seed), held, ...o });
	const names = Object.keys(DIRS);
	let look = 0;
	const think = () => {
		const at = where(s.hero);
		const [hx, hy] = [Math.round(at.x), Math.round(at.y)];
		const awake = s.foes.filter((f) => !f.air);
		const danger = (x, y) => {
			let bad = 0;
			for (const f of awake) {
				const w = where(f);
				const d = Math.hypot(w.x - x, w.y - y);
				if (d < 2.2) bad += (2.2 - d) * 6;
				if (f.fire && Math.abs(w.y - y) < 0.6 && Math.abs(w.x - x) < 4) bad += 9;
			}
			for (const p of s.potatoes) if (p.state !== 'broken' && p.state !== 'lies' && p.x === x && y > p.y) bad += 12;
			return bad;
		};
		const { foe } = aim(s);
		const close = awake.filter((f) => f !== foe && Math.hypot(where(f).x - at.x, where(f).y - at.y) < 1.5);
		if (foe && (!close.length || foe.air >= 2)) return 'puff';
		if (danger(hx, hy) > 4) {
			const line = names.find((d) => {
				const f = awake.find((q) => {
					const w = where(q);
					const along = (w.x - at.x) * DIRS[d][0] + (w.y - at.y) * DIRS[d][1];
					return along > 1.6 && along < 3 && Math.abs((w.x - at.x) * DIRS[d][1]) + Math.abs((w.y - at.y) * DIRS[d][0]) < 0.5;
				});
				return f && open(s, hx, hy, d);
			});
			if (line) return line;
		}
		const target = [...s.foes].sort((a, b) => Math.hypot(where(a).x - at.x, where(a).y - at.y) - Math.hypot(where(b).x - at.x, where(b).y - at.y))[0];
		if (!target) return '';
		const t = where(target);
		let best = { worth: Infinity, d: '' };
		for (const d of ['', ...names]) {
			const [x, y] = d ? [hx + DIRS[d][0], hy + DIRS[d][1]] : [hx, hy];
			if (x < 0 || y < 0 || x >= COLS || y >= ROWS || s.potatoes.some((p) => p.state !== 'broken' && p.x === x && p.y === y)) continue;
			const [ax, ay] = [Math.abs(t.x - x), Math.abs(t.y - y)];
			const worth = danger(x, y) + Math.max(0, Math.hypot(ax, ay) - 2) + Math.min(ax, ay) * 0.7 + (d ? 0 : 0.6) + rand() * 0.2;
			if (worth < best.worth) best = { worth, d };
		}
		return best.d;
	};
	while (s.state === 'running' && s.t < most) {
		if (s.phase === 'play' && s.t >= look) {
			look = s.t + react * (0.6 + rand() * 0.8);
			const what = rand() < blunder ? names[Math.floor(rand() * 4)] : think();
			held.clear();
			if (what === 'puff') press(s, 'puff');
			else if (what) held.add(what);
		}
		update(s, 1 / 60);
		const at = where(s.hero);
		assert.ok(s.lives >= 0 && at.x >= 0 && at.x <= COLS - 1 && at.y >= 0 && at.y <= ROWS - 1, 'in the garden');
	}
	return s;
}
const table = {};
const why = {};
for (const [who, skill] of [['good', { react: 0.1, blunder: 0.003 }], ['so-so', { react: 0.25, blunder: 0.06 }], ['beginner', { react: 0.45, blunder: 0.15 }]])
	for (const level of Object.keys(LEVEL)) {
		const all = Array.from({ length: 24 }, (_, i) => play(level, i, { ...skill, tell: (w, x) => w === 'caught' && (why[x.by] = (why[x.by] ?? 0) + 1) }));
		table[`${level}, ${who}`] = {
			'median s': Math.round(median(all.map((s) => s.t))),
			sent: median(all.map((s) => s.beaten)),
			'median garden': median(all.map((s) => s.n)),
			'best garden': Math.max(...all.map((s) => s.n)),
			'past garden 1': `${Math.round((all.filter((s) => s.n > 1 || s.won).length / all.length) * 100)}%`,
			'median score': Math.round(median(all.map((s) => s.score))),
			won: all.filter((s) => s.won).length,
		};
		if (level === 'impossible') assert.ok(all.every((s) => s.t < 100), 'nobody lasts much more than a minute on impossible');
	}
console.table(table);
console.log(why);

// What helps: a slug right next to the mole.
const hit = (o, level) => {
	const s = quiet(o, level);
	s.sent = [{ ...s.foes[0], id: 9, home: { x: 12, y: 12 } }];
	slug(s, 6, 5);
	run(s, 0.05);
	return s;
};
assert.equal(hit({}).lives, 2, 'a slug costs a life');
const batted = hit({ paddle: true });
assert.ok(batted.lives === 3 && batted.batted && batted.phase === 'play', 'paddle');
for (const buff of ['Toughness', 'Big Burp', 'Good Health']) {
	let used = 0;
	const s = hit({ lives: -2, help: { ...NO_HELP, once: (b) => b === buff && !used && Boolean(++used) } });
	assert.ok(used === 1 && s.lives === 1, buff);
}
assert.equal(hit({ help: { ...NO_HELP, deus: () => true, safe: () => true } }).phase, 'play', 'Deus Mode');
const shield = hit({ help: { ...NO_HELP, safe: () => true } });
assert.ok(shield.lives === 3 && shield.phase === 'hit' && shield.foes.length === 3 && !shield.sent.length, 'the shield: no life lost, but somebody moves back in');
run(shield, 3);
assert.ok(shield.foes.every((f) => f.mode), 'and it lives there again');
{
	const held = new Set(['left']);
	const s = quiet({ held });
	s.potatoes = [{ x: 4, y: 5, state: 'lies', t: 0, crushed: [] }];
	run(s, 1.5);
	assert.equal(s.hero.x, 5, 'a potato is in the way');
	assert.ok(clip(s) && !clip(s), 'idclip works once per run');
	slug(s, 2, 5);
	run(s, 1.5);
	assert.ok(s.hero.x < 2 && s.lives === 3, 'through the potato and the slug');
	run(s, 12);
	assert.equal(s.clip, 0);
	assert.ok(!clip(newRun('impossible')), 'nothing works on impossible');
}
console.log('ok');
