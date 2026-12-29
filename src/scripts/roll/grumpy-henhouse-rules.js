// Rotten Eggs, the rules: a hen, a farmyard full of hay, and eggs that burst into a cross of stink.
// No page in here, so scripts/eggs-test.mjs can play it. The page is grumpy-henhouse-fizz.js.
// Places are in tiles: (3, 4) is the middle of that tile.

import { addPoints, DOOM_AT, loseLife, NO_HELP } from './retro-rules.js';

export const COLS = 15;
export const ROWS = 13;
export const GRASS = 0;
export const POST = 1;
export const HAY = 2;
export const FUSE = 2.6;
const STINK = 0.45;
const MOST = { eggs: 7, reach: 7, fast: 4 };
export const POINTS = { weasel: 100, fox: 200, badger: 400, hay: 10, yard: 500, second: 5 };

/*
	The levels. foes: in yard 1; more: in every later one, up to CROWD; speed: how fast they are,
	times `grows` for every later yard, without an end; clock: seconds for yard 1, times `shorter`:
	when it is over, a fox comes, and another one every NAG seconds. wary: how often foes see an egg
	coming, more in every yard.
*/
export const LEVEL = {
	easy: { lives: 5, foes: 2, more: 0.5, speed: 0.65, grows: 1.04, clock: 200, shorter: 0.95, wary: 0 },
	medium: { lives: 3, foes: 3, more: 0.7, speed: 0.9, grows: 1.05, clock: 180, shorter: 0.93, wary: 0.05 },
	hard: { lives: 3, foes: 4, more: 1, speed: 1, grows: 1.05, clock: 150, shorter: 0.92, wary: 0.1 },
	impossible: { lives: 1, foes: 9, more: 0, speed: 1.6, grows: 1, clock: 999, shorter: 1, wary: 0.6 },
};
export const WIN_YARD = 3; // leaving this yard on hard wins
const CROWD = 14;
const NAG = 10;
const SPEED = { weasel: 1.5, fox: 2, badger: 1.3 };

/** The level as it is in yard n. */
export function inYard(level, n) {
	const { foes, more, speed, grows, clock, shorter, wary } = LEVEL[level];
	const k = n - 1;
	const all = Math.min(CROWD, Math.floor(foes + more * k));
	const badgers = Math.min(4, Math.floor(n / 3));
	const foxes = Math.min(all - badgers, Math.floor(all * Math.min(0.75, 0.1 + 0.1 * n)));
	return { badgers, foxes, weasels: all - badgers - foxes, speed: speed * grows ** k, clock: Math.max(25, clock * shorter ** k), wary: Math.min(0.95, wary + 0.05 * k) };
}

export const cell = (/** @type {number} */ x, /** @type {number} */ y) => y * COLS + x;
export const inside = (x, y) => x >= 0 && y >= 0 && x < COLS && y < ROWS;
export const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const STEPS = Object.values(DIRS);
const at = (who) => cell(Math.round(who.x), Math.round(who.y));

/**
 * @param {string} level
 * @param {{ rand?: () => number, help?: typeof NO_HELP, tell?: (what: string, x?: any) => void, held?: Set<string>, lives?: number, paddle?: boolean }} [o]
 */
export function newRun(level, { rand = Math.random, help = NO_HELP, tell = () => {}, held = new Set(), lives = 0, paddle = false } = {}) {
	/** @type {any} */
	const s = {
		level, rand, help, tell, held, paddle,
		t: 0, n: 1, beaten: 0, score: 0, lives: Math.max(1, LEVEL[level].lives + lives), extraGiven: false,
		map: [], goods: new Map(), hatch: 0, open: false, eggs: [], stink: [], foes: [],
		hen: { x: 0, y: 0, dir: 'down', walks: false }, eggsMost: 1, reach: help.is('Big Gulp') ? 3 : 2, fast: 0,
		speed: 1, wary: 0, left: 0, late: false, safe: 0, batted: false, phase: 'play', wait: 0,
		state: 'running', won: false,
	};
	newYard(s);
	return s;
}

function newYard(s) {
	const { rand } = s;
	const { weasels, foxes, badgers, speed, clock, wary } = inYard(s.level, s.n);
	s.map = Array.from({ length: COLS * ROWS }, (_, i) => (i % COLS) % 2 && Math.floor(i / COLS) % 2 ? POST : GRASS);
	s.eggs = [];
	s.stink = [];
	s.foes = [];
	s.goods = new Map();
	s.open = s.late = s.batted = false;
	s.speed = speed;
	s.wary = wary;
	s.left = clock;
	const free = s.map.flatMap((t, i) => (t === GRASS && (i % COLS) + Math.floor(i / COLS) > 2 ? [i] : []));
	const some = () => free.splice(Math.floor(rand() * free.length), 1)[0];
	const far = (/** @type {number} */ i) => (i % COLS) + Math.floor(i / COLS) >= 8;
	for (const [kind, n] of /** @type {[string, number][]} */ ([['weasel', weasels], ['fox', foxes], ['badger', badgers]]))
		for (let k = 0; k < n; k++) {
			let i = some();
			while (!far(i)) i = some();
			addFoe(s, kind, i);
		}
	const hay = Array.from({ length: Math.min(free.length, 46) }, some);
	for (const i of hay) s.map[i] = HAY;
	s.hatch = hay.find(far) ?? hay[0];
	const rest = hay.filter((i) => i !== s.hatch);
	const gifts = ['eggs', 'reach', ...(s.n % 2 ? ['eggs'] : ['fast']), ...(s.help.is('Luck') ? ['reach', 'eggs'] : [])];
	gifts.forEach((g, k) => s.goods.set(rest[k], g));
	goHome(s, 2);
}
const addFoe = (s, kind, i) => s.foes.push({ kind, x: i % COLS, y: Math.floor(i / COLS), tx: i % COLS, ty: Math.floor(i / COLS), dir: [0, 1], left: false });
function goHome(s, safe) {
	Object.assign(s.hen, { x: 0, y: 0, dir: 'down', walks: false });
	s.safe = safe;
	s.phase = 'play';
}

const eggAt = (s, i) => s.eggs.find((e) => e.i === i);
/** May the hen walk there? An egg is in the way, unless she is still on it. */
export const henCan = (s, x, y) => inside(x, y) && s.map[cell(x, y)] === GRASS && (!eggAt(s, cell(x, y)) || at(s.hen) === cell(x, y));
const foeCan = (s, f, x, y) => {
	if (!inside(x, y) || eggAt(s, cell(x, y))) return false;
	const t = s.map[cell(x, y)];
	return t === GRASS || (t === HAY && (f.kind === 'badger' || doomed(s)));
};
export const doomed = (s) => s.level === 'impossible' && s.t >= DOOM_AT;

/** Where an egg on tile i would stink. */
export function cross(s, i, reach) {
	const list = [i];
	for (const [dx, dy] of STEPS)
		for (let k = 1; k <= reach; k++) {
			const [x, y] = [(i % COLS) + dx * k, Math.floor(i / COLS) + dy * k];
			if (!inside(x, y) || s.map[cell(x, y)] === POST) break;
			list.push(cell(x, y));
			if (s.map[cell(x, y)] === HAY) break;
		}
	return list;
}
/** All tiles that are about to stink. */
export const soon = (s) => new Set(s.eggs.flatMap((e) => cross(s, e.i, e.reach)));

export function press(s, key) {
	if (key === 'fire') lay(s);
}
export const reachOf = (s) => (s.help.deus() ? COLS : s.reach);
export const eggsOf = (s) => (s.help.deus() ? 9 : s.eggsMost);
function lay(s) {
	const i = at(s.hen);
	if (s.phase !== 'play' || s.state !== 'running' || s.eggs.length >= eggsOf(s) || eggAt(s, i)) return;
	s.eggs.push({ i, left: FUSE, reach: reachOf(s) });
	s.tell('lay');
}

function burst(s, egg) {
	s.eggs = s.eggs.filter((e) => e !== egg);
	const tiles = cross(s, egg.i, egg.reach);
	let hay = 0;
	for (const i of tiles) {
		if (s.map[i] === HAY) {
			s.map[i] = GRASS;
			hay += 1;
			if (i === s.hatch) s.tell('hatch');
		}
		const other = eggAt(s, i);
		if (other) other.left = Math.min(other.left, 0.06);
		const old = s.stink.find((x) => x.i === i);
		if (old) old.left = STINK;
		else s.stink.push({ i, left: STINK });
	}
	s.tell('burst', { i: egg.i, hay });
	if (hay) addPoints(s, hay * POINTS.hay);
}

function outFoe(s, f, n) {
	s.foes = s.foes.filter((x) => x !== f);
	s.beaten += 1;
	const points = POINTS[f.kind] * n;
	addPoints(s, points);
	s.tell('foe', { x: f.x, y: f.y, kind: f.kind, n: points });
	if (s.foes.length || s.open) return;
	s.open = true;
	s.tell('open');
}

/** @param {string} by a foe, or 'stink' */
function caught(s, by) {
	const { help } = s;
	if (s.safe > 0 || help.deus()) return;
	if (s.paddle && !s.batted) {
		s.batted = true;
		s.safe = 2;
		return s.tell('bat');
	}
	if (help.once('Toughness', 'Only a few feathers.')) return void (s.safe = 2);
	if (help.once('Big Burp', 'They need some fresh air.')) {
		s.safe = 2;
		for (const f of [...s.foes]) if (Math.hypot(f.x - s.hen.x, f.y - s.hen.y) < 4) outFoe(s, f, 1);
		return s.tell('burp');
	}
	const free = help.safe();
	if (!free) loseLife(s);
	else if (s.foes.length < CROWD) {
		// Invulnerable: no life lost, but they bring a friend.
		addFoe(s, 'weasel', s.open || s.map[s.hatch] !== GRASS ? cell(COLS - 1, ROWS - 1) : s.hatch);
		s.map[cell(COLS - 1, ROWS - 1)] = GRASS;
		s.open = false;
	}
	s.phase = 'hit';
	s.wait = 1.3;
	s.tell('caught', { by, free });
}

/** The hen goes where the newest key says, and around corners by herself. */
function walk(s, dt) {
	const { hen, held, help } = s;
	const dir = [...held].filter((k) => k in DIRS).pop();
	hen.walks = Boolean(dir);
	if (!dir) return;
	hen.dir = dir;
	const [dx, dy] = DIRS[dir];
	const [main, side, d] = dx ? ['x', 'y', dx] : ['y', 'x', dy];
	const far = (4 + s.fast * 0.4) * help.speed() * dt;
	const can = (/** @type {number} */ m, /** @type {number} */ l) => (dx ? henCan(s, m, l) : henCan(s, l, m));
	const here = Math.round(hen[main]);
	const lane = Math.round(hen[side]);
	const off = hen[side] - lane;
	if (Math.abs(off) > 0.001) {
		// Between two lanes: to the one that leads somewhere.
		const other = lane + Math.sign(off);
		const to = can(here + d, lane) ? lane : can(here + d, other) && can(here, other) ? other : null;
		if (to === null) return;
		const step = Math.min(far, Math.abs(to - hen[side]));
		hen[side] += Math.sign(to - hen[side]) * step;
		if (Math.abs(hen[side] - Math.round(hen[side])) < 0.002) hen[side] = Math.round(hen[side]);
		if (step < far && can(here + d, Math.round(hen[side]))) hen[main] += d * (far - step);
		return;
	}
	if (can(here + d, lane)) hen[main] += d * far;
	else if ((here - hen[main]) * d > 0) hen[main] += d * Math.min(far, Math.abs(here - hen[main]));
}

/** How many steps from the hen, for everybody who walks on grass. */
function scent(s) {
	const steps = new Int16Array(COLS * ROWS).fill(-1);
	const todo = [at(s.hen)];
	steps[todo[0]] = 0;
	for (let k = 0; k < todo.length; k++) {
		const i = todo[k];
		for (const [dx, dy] of STEPS) {
			const [x, y] = [(i % COLS) + dx, Math.floor(i / COLS) + dy];
			if (!inside(x, y) || s.map[cell(x, y)] !== GRASS || steps[cell(x, y)] >= 0) continue;
			steps[cell(x, y)] = steps[i] + 1;
			todo.push(cell(x, y));
		}
	}
	return steps;
}

function moveFoes(s, dt) {
	const { rand, help } = s;
	const doom = doomed(s);
	const steps = scent(s);
	const danger = soon(s);
	const hunts = !help.is('Sour Face');
	for (const f of s.foes) {
		let far = Math.min(8, SPEED[f.kind] * s.speed) * help.slow() * (doom ? 3 : 1) * dt;
		while (far > 0) {
			const gap = Math.abs(f.tx - f.x) + Math.abs(f.ty - f.y);
			if (gap > 0.0001) {
				const step = Math.min(far, gap);
				f.x += Math.sign(f.tx - f.x) * Math.min(step, Math.abs(f.tx - f.x));
				f.y += Math.sign(f.ty - f.y) * Math.min(step, Math.abs(f.ty - f.y));
				far -= step;
				continue;
			}
			f.x = f.tx;
			f.y = f.ty;
			let ways = STEPS.filter(([dx, dy]) => foeCan(s, f, f.x + dx, f.y + dy));
			if (!ways.length) break;
			// They have learned what an egg does.
			if (danger.size && rand() < s.wary) {
				const good = ways.filter(([dx, dy]) => !danger.has(cell(f.x + dx, f.y + dy)));
				if (good.length) ways = good;
				else if (!danger.has(cell(f.x, f.y))) break; // waits
			}
			const on = ways.filter(([dx, dy]) => dx !== -f.dir[0] || dy !== -f.dir[1]);
			if (on.length) ways = on;
			let way = ways.find(([dx, dy]) => dx === f.dir[0] && dy === f.dir[1] && rand() < 0.6) ?? ways[Math.floor(rand() * ways.length)];
			const near = steps[cell(f.x, f.y)];
			if (f.kind === 'badger' || doom) {
				if (hunts && rand() < (doom ? 1 : 0.5)) way = [...ways].sort((a, b) => dist(s, f, a) - dist(s, f, b))[0];
			} else if (f.kind === 'fox' && hunts && near > 0 && near < 9 && rand() < 0.8) {
				const back = STEPS.filter(([dx, dy]) => foeCan(s, f, f.x + dx, f.y + dy) && steps[cell(f.x + dx, f.y + dy)] === near - 1);
				const good = back.filter(([dx, dy]) => ways.some(([a, b]) => a === dx && b === dy));
				way = good[0] ?? way;
			}
			f.dir = way;
			if (way[0]) f.left = way[0] < 0;
			f.tx = f.x + way[0];
			f.ty = f.y + way[1];
		}
	}
}
const dist = (s, f, [dx, dy]) => Math.abs(f.x + dx - s.hen.x) + Math.abs(f.y + dy - s.hen.y);

const GIFTS = { eggs: 'eggsMost', reach: 'reach', fast: 'fast' };
export function update(s, dt) {
	if (s.state !== 'running') return;
	const { hen, help } = s;
	s.t += dt;
	if (s.phase !== 'play') {
		s.wait -= dt;
		if (s.wait > 0) return;
		if (s.phase === 'hit') {
			if (s.lives > 0) {
				s.eggs = [];
				s.stink = [];
				return goHome(s, help.is('Second Wind') ? 5 : 2.5);
			}
		} else if (!(s.level === 'hard' && s.n === WIN_YARD)) {
			s.n += 1;
			newYard(s);
			return s.tell('next');
		}
		s.won = s.phase === 'done';
		s.state = 'over';
		return s.tell('over');
	}
	s.safe -= dt;
	walk(s, dt);
	moveFoes(s, dt);

	for (const x of s.stink) x.left -= dt;
	s.stink = s.stink.filter((x) => x.left > 0);
	for (const e of [...s.eggs]) {
		e.left -= dt;
		if (e.left <= 0 && s.eggs.includes(e)) burst(s, e);
	}
	if (s.stink.length) {
		const bad = new Set(s.stink.map((x) => x.i));
		let n = 0; // several at once: double, triple...
		for (const f of [...s.foes]) if (bad.has(at(f))) outFoe(s, f, ++n);
		// Forgiving at the edges: with one foot out, she is out.
		const [x, y] = [Math.round(hen.x), Math.round(hen.y)];
		if (bad.has(cell(x, y)) && Math.abs(hen.x - x) < 0.36 && Math.abs(hen.y - y) < 0.36) caught(s, 'stink');
	}
	if (s.phase !== 'play') return;
	const foe = s.foes.find((f) => Math.hypot(f.x - hen.x, f.y - hen.y) < 0.62);
	if (foe) caught(s, foe.kind);
	if (s.phase !== 'play') return;

	const here = at(hen);
	const gift = s.goods.get(here);
	if (gift && s.map[here] === GRASS) {
		s.goods.delete(here);
		const what = GIFTS[gift];
		s[what] = Math.min(MOST[gift], s[what] + 1);
		addPoints(s, 50);
		s.tell('gift', gift);
	}
	if (s.open && here === s.hatch && s.map[here] === GRASS && Math.hypot(hen.x - (here % COLS), hen.y - Math.floor(here / COLS)) < 0.3) {
		const bonus = POINTS.yard + POINTS.second * (s.level === 'impossible' ? 0 : Math.ceil(Math.max(0, s.left)));
		s.phase = 'done';
		s.wait = 1.4;
		addPoints(s, bonus);
		return s.tell('yard', bonus);
	}
	if (s.level === 'impossible' || s.open) return;
	s.left -= dt * help.slow();
	if (s.left > 0) return;
	s.left = NAG;
	if (s.foes.length < CROWD) addFoe(s, 'fox', s.map[s.hatch] === GRASS ? s.hatch : farCorner(s));
	s.tell('late');
}
function farCorner(s) {
	const i = s.hen.x + s.hen.y > 13 ? cell(0, 0) : cell(COLS - 1, ROWS - 1);
	s.map[i] = GRASS;
	return i;
}
