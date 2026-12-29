// Checks Rotten Eggs: yards, walking, bursts, how far a bot gets on every level, and what helps.
// Run: node scripts/eggs-test.mjs
import assert from 'node:assert/strict';
import { cell, COLS, cross, DIRS, eggsOf, GRASS, HAY, henCan, inside, inYard, LEVEL, newRun, POST, press, reachOf, ROWS, soon, update } from '../src/scripts/roll/grumpy-henhouse-rules.js';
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

// Every yard: room to start, everything reachable through hay, nobody close.
for (let i = 0; i < 80; i++) {
	const s = newRun(Object.keys(LEVEL)[i % 4], { rand: seeded(i) });
	assert.ok([cell(0, 0), cell(1, 0), cell(0, 1)].every((k) => s.map[k] === GRASS), 'room to start');
	assert.equal(s.map[s.hatch], HAY);
	assert.ok([...s.goods.keys()].every((k) => s.map[k] === HAY && k !== s.hatch) && s.goods.size === 3);
	assert.ok(s.foes.every((f) => f.x + f.y >= 8 && s.map[cell(f.x, f.y)] === GRASS), 'nobody close');
}
// Every yard is harder than the one before, however far somebody gets.
for (const level of ['easy', 'medium', 'hard']) for (let n = 1; n < 30; n++) assert.ok(inYard(level, n + 1).speed > inYard(level, n).speed && inYard(level, n + 1).clock <= inYard(level, n).clock);

/** An empty yard with nobody in it. */
const empty = (o = {}) => {
	const s = newRun('medium', { rand: seeded(1), ...o });
	s.map = s.map.map((t) => (t === POST ? POST : GRASS));
	s.goods.clear();
	s.foes = [];
	s.safe = 0;
	return s;
};
{
	// Around a corner: right along the top, then down between two posts, a bit too early.
	const held = new Set(['right']);
	const s = empty({ held });
	run(s, 0.45);
	held.clear();
	held.add('down');
	run(s, 1);
	assert.ok(Number.isInteger(s.hen.x) && s.hen.x % 2 === 0 && s.hen.y > 1.5, `finds the lane: ${s.hen.x}, ${s.hen.y}`);
	held.clear();
	held.add('left');
	run(s, 9);
	held.clear();
	held.add('up');
	run(s, 9);
	assert.deepEqual([s.hen.x, s.hen.y], [0, 0], 'the fence holds');
}
{
	// An egg: she can leave it, but not walk back through it, and it stinks in a cross.
	const held = new Set();
	const s = empty({ held });
	press(s, 'fire');
	assert.equal(s.eggs.length, 1);
	held.add('right');
	run(s, 0.6);
	held.clear();
	held.add('left');
	run(s, 0.8);
	assert.ok(s.hen.x >= 0.5, 'the egg is in the way');
	held.clear();
	assert.deepEqual([...cross(s, cell(2, 2), 2)].sort((a, b) => a - b), [cell(2, 0), cell(2, 1), cell(0, 2), cell(1, 2), cell(2, 2), cell(3, 2), cell(4, 2), cell(2, 3), cell(2, 4)].sort((a, b) => a - b));
	const lives = s.lives;
	run(s, 1.8);
	assert.equal(s.lives, lives - 1, 'your own egg gets you, too');
	assert.deepEqual([s.hen.x, s.hen.y].map(Math.round), [Math.round(s.hen.x), 0]);
}

/** Runs from eggs, blows up hay and foes, looks for the hatch. wild: how often it doesn't think. */
function play(level, seed, { wild = 0.02, react = 0.1, most = 600, ...o } = {}) {
	const rand = seeded(seed + 77);
	const held = new Set();
	const s = newRun(level, { rand: seeded(seed), held, ...o });
	/** Where to go first to reach the nearest tile that is good. null: nowhere. */
	const way = (good, bad, extra = null) => {
		const start = cell(Math.round(s.hen.x), Math.round(s.hen.y));
		const from = new Map([[start, null]]);
		const todo = [start];
		for (let k = 0; k < todo.length; k++) {
			const i = todo[k];
			if (good(i)) {
				let step = i;
				while (from.get(step) && from.get(step).i !== start) step = from.get(step).i;
				return { to: i, dir: from.get(step)?.dir ?? '', steps: k };
			}
			for (const [dir, [dx, dy]] of Object.entries(DIRS)) {
				const [x, y] = [(i % COLS) + dx, Math.floor(i / COLS) + dy];
				const j = inside(x, y) ? cell(x, y) : -1;
				if (j < 0 || from.has(j) || !henCan(s, x, y) || j === extra || bad(j)) continue;
				from.set(j, { i, dir });
				todo.push(j);
			}
		}
		return null;
	};
	let next = 0;
	while (s.state === 'running' && s.t < most) {
		if (s.phase === 'play' && s.t >= next) {
			next = s.t + react * (0.6 + rand() * 0.8);
			held.clear();
			const danger = soon(s);
			const stink = new Set(s.stink.map((x) => x.i));
			const foeNear = (i, r) => s.foes.some((f) => Math.abs(f.x - (i % COLS)) + Math.abs(f.y - Math.floor(i / COLS)) < r);
			const here = cell(Math.round(s.hen.x), Math.round(s.hen.y));
			const bad = (i) => stink.has(i) || foeNear(i, 1.6);
			const cautious = (i) => bad(i) || danger.has(i);
			let go = '';
			if (rand() < wild) go = Object.keys(DIRS)[Math.floor(rand() * 4)];
			else if (danger.has(here) || stink.has(here)) go = (way((i) => !cautious(i), bad) ?? way((i) => !danger.has(i) && !stink.has(i), () => false))?.dir ?? '';
			else {
				const mine = new Set(cross(s, here, reachOf(s)));
				const worth = [...mine].some((i) => s.map[i] === HAY || s.foes.some((f) => Math.round(f.x) === i % COLS && Math.round(f.y) === Math.floor(i / COLS)));
				const out = way((i) => !mine.has(i) && !cautious(i), cautious); // not past another egg
				if (s.open && s.map[s.hatch] === GRASS) go = way((i) => i === s.hatch, cautious)?.dir ?? '';
				else if (worth && s.eggs.length < eggsOf(s) && out && out.to !== here) {
					press(s, 'fire');
					go = out.dir;
				} else if (foeNear(here, 2.6)) go = way((i) => !cautious(i) && !foeNear(i, 3.5), cautious)?.dir ?? '';
				else {
					const gift = way((i) => s.goods.has(i), cautious);
					const target = s.open ? (i) => cross(s, i, reachOf(s)).includes(s.hatch) : (i) => i !== here && cross(s, i, 1).some((k) => s.map[k] === HAY);
					go = (gift ?? way(target, cautious) ?? way((i) => cross(s, i, reachOf(s)).some((k) => foeNear(k, 1)), cautious))?.dir ?? '';
				}
			}
			if (go) held.add(go);
		}
		update(s, 1 / 60);
		assert.ok(s.lives >= 0 && inside(Math.round(s.hen.x), Math.round(s.hen.y)) && s.map[cell(Math.round(s.hen.x), Math.round(s.hen.y))] !== POST, 'in the yard');
	}
	return s;
}
const table = {};
for (const [who, skill] of [['good', { wild: 0.02, react: 0.1 }], ['so-so', { wild: 0.08, react: 0.22 }], ['beginner', { wild: 0.16, react: 0.35 }]])
	for (const level of Object.keys(LEVEL)) {
		const all = Array.from({ length: 10 }, (_, i) => play(level, i, skill));
		table[`${level}, ${who}`] = {
			'median s': Math.round(median(all.map((s) => s.t))),
			'median yard': median(all.map((s) => s.n)),
			'best yard': Math.max(...all.map((s) => s.n)),
			'median score': Math.round(median(all.map((s) => s.score))),
			won: all.filter((s) => s.won).length,
		};
		if (level === 'impossible') assert.ok(all.every((s) => s.t < 80), 'nobody lasts much more than a minute on impossible');
	}
console.table(table);

// What helps: a fox on top of her.
const eaten = (o) => {
	const s = empty(o);
	s.foes = [{ kind: 'fox', x: 0, y: 0, tx: 0, ty: 0, dir: [0, 1] }];
	run(s, 0.1);
	return s;
};
assert.equal(eaten({}).lives, 2, 'a fox costs a life');
assert.equal(eaten({ paddle: true }).lives, 3, 'paddle');
for (const buff of ['Toughness', 'Big Burp', 'Good Health']) {
	let used = 0;
	const s = eaten({ lives: -2, help: { ...NO_HELP, once: (b) => b === buff && !used && Boolean(++used) } });
	assert.ok(used === 1 && s.lives === 1, buff);
}
assert.equal(eaten({ help: { ...NO_HELP, deus: () => true, safe: () => true } }).phase, 'play', 'Deus Mode');
const shield = eaten({ help: { ...NO_HELP, safe: () => true } });
assert.ok(shield.lives === 3 && shield.phase === 'hit' && shield.foes.length === 2, 'the shield: no life lost, but one more foe');
console.log('ok');
