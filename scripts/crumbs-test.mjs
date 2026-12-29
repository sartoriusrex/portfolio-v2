// Checks Midnight Crumbs: the mazes, and how far a bot gets on every level.
// Run: node scripts/crumbs-test.mjs
import assert from 'node:assert/strict';
import { BASKET, carve, COLS, DIRS, isWall, LEVEL, newRun, ROWS, scared, steer, stepsTo, update } from '../src/scripts/roll/moonlit-larder-rules.js';
import { NO_HELP } from '../src/scripts/roll/retro-rules.js';

const seeded = (a) => () => {
	a = (a + 0x6d2b79f5) | 0;
	let t = Math.imul(a ^ (a >>> 15), 1 | a);
	t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
	return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const steps = Object.entries(DIRS);

for (let i = 0; i < 3000; i++) {
	const m = carve(seeded(i));
	const far = stepsTo(m, BASKET);
	for (let y = 0; y < ROWS; y++)
		for (let x = 0; x < COLS; x++) {
			assert.equal(m[y][x], m[y][COLS - 1 - x], 'the same on both sides');
			if (isWall(m, x, y)) continue;
			assert.ok(far[y * COLS + x] >= 0, `maze ${i}: all in one piece`);
			assert.ok(steps.filter(([, d]) => !isWall(m, x + d.x, y + d.y)).length >= 2, `maze ${i}: no dead ends`);
		}
}

/** Goes to the nearest crumb it can reach before the cats; if there is none, to the safest place. */
function bot(s) {
	const m = s.mouse;
	if (m.dir && m.p < 0.75) return; // decides just before the next cell
	const from = m.dir ? { x: (m.x + m.dir.x + COLS) % COLS, y: m.y + m.dir.y } : m;
	const danger = new Int16Array(COLS * ROWS).fill(99);
	for (const c of s.cats) {
		if (c.state !== 'out' || scared(s, c)) continue;
		stepsTo(s.maze, c).forEach((d, i) => d >= 0 && d < danger[i] && (danger[i] = d));
	}
	const start = from.y * COLS + from.x;
	const first = new Map([[start, null]]);
	let line = [start];
	let safest = null;
	for (let depth = 1; line.length; depth++) {
		const next = [];
		for (const at of line)
			for (const [name, d] of steps) {
				const x = ((at % COLS) + d.x + COLS) % COLS;
				const y = Math.floor(at / COLS) + d.y;
				const n = y * COLS + x;
				if (isWall(s.maze, x, y) || first.has(n) || danger[n] <= depth + 2) continue;
				first.set(n, first.get(at) ?? name);
				if (s.crumbs.has(n)) return steer(s, first.get(n));
				next.push(n);
				if (!safest || danger[n] - depth > safest.worth) safest = { worth: danger[n] - depth, name: first.get(n) };
			}
		line = next;
	}
	if (safest) steer(s, safest.name);
}

const median = (l) => [...l].sort((a, b) => a - b)[l.length >> 1];
function play(level, seed, o = {}, most = 600) {
	const s = newRun(level, { rand: seeded(seed), ...o });
	for (let k = 0; s.state === 'running' && s.t < most; k++) {
		if (s.ready <= 0) bot(s);
		const before = s.score;
		update(s, 1 / 60);
		assert.ok(s.score >= before && s.lives >= 0);
		for (const e of [s.mouse, ...s.cats]) assert.ok(!isWall(s.maze, e.x, e.y) && e.p >= 0 && e.p <= 1, `nobody in a wall: ${JSON.stringify(e)}`);
	}
	return s;
}
// Medium starts gently, and every maze is harder than the one before.
for (let n = 1; n < 15; n++) {
	const [from, more, most] = LEVEL.medium.cat;
	assert.ok(from + more * n <= most, `medium: the cats are faster in maze ${n + 1}`);
}
LEVEL.easy.cats.forEach((n, i) => assert.ok(n >= LEVEL.medium.cats[i] && LEVEL.medium.cats[i] >= LEVEL.hard.cats[i], 'no cat is earlier on an easier level'));

const table = {};
for (const [level, runs] of [['easy', 8], ['medium', 16], ['hard', 24], ['impossible', 60]]) {
	const all = Array.from({ length: runs }, (_, i) => play(level, i));
	table[level] = {
		'median s': Math.round(median(all.map((s) => s.t))),
		'longest s': Math.round(Math.max(...all.map((s) => s.t))),
		'median maze': median(all.map((s) => s.n)),
		'median score': Math.round(median(all.map((s) => s.score))),
		won: all.filter((s) => s.won).length,
	};
	if (level === 'impossible') assert.ok(all.every((s) => s.t < 75), 'nobody lasts much more than a minute on impossible');
}
console.table(table);

// Help: with the shield or in Deus Mode nobody dies, and a soda that works once saves once.
for (const k of ['safe', 'deus']) assert.ok(play('hard', 1, { help: { ...NO_HELP, [k]: () => true } }, 90).lives >= 3, k);
for (const buff of ['Toughness', 'Good Health', 'Big Burp']) {
	let used = 0;
	play('impossible', 3, { help: { ...NO_HELP, once: (b) => b === buff && !used && Boolean(++used) } });
	assert.equal(used, 1, buff);
}
console.log('ok');
