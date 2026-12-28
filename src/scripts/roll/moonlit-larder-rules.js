// Midnight Crumbs, the rules: mazes, the mouse, the four cats. No page and no drawing in here,
// so scripts/crumbs-test.mjs can play it. The page is moonlit-larder-scamper.js.
//
// Everybody moves from cell to cell: { x, y, dir, p } is p (0 to 1) of the way from (x, y) to
// the next cell in dir. Mazes are new every time, the same on the left and the right, without
// dead ends, and with one tunnel from side to side.

export const COLS = 19;
export const ROWS = 21;
export const BASKET = { x: 9, y: 9 };
const START = { x: 9, y: 15 };
export const DOOM_AT = 60;

export const DIRS = {
	up: { x: 0, y: -1 },
	left: { x: -1, y: 0 },
	down: { x: 0, y: 1 },
	right: { x: 1, y: 0 },
};
const ALL = Object.values(DIRS);
const back = (a, b) => Boolean(a && b) && a.x + b.x === 0 && a.y + b.y === 0;
const wrap = (x) => (x + COLS) % COLS;

/*
	The levels. mouse: cells per second; cat: how fast the cats are next to that, per maze more,
	and the most; big: seconds a cheese lasts, per maze less, and the least; bored: seconds the
	cats lose interest, after every 16 seconds; cats: how many in the first maze (one more per maze, up to four).
*/
export const LEVEL = {
	easy: { lives: 5, mouse: 6.2, cat: [0.7, 0.02, 0.88], big: [9, 0.4, 4], bored: 7, cats: 2 },
	medium: { lives: 3, mouse: 6.4, cat: [0.8, 0.025, 1], big: [8, 0.5, 2.5], bored: 6, cats: 3 },
	hard: { lives: 3, mouse: 6.6, cat: [0.86, 0.03, 1.02], big: [6.5, 0.4, 2], bored: 4, cats: 3 },
	impossible: { lives: 1, mouse: 6.6, cat: [0.97, 0.01, 1.04], big: [3, 0, 3], bored: 0, cats: 4 },
};
export const WIN_MAZE = 5; // clearing it on hard wins
const EXTRA_LIFE_AT = 10000;
const SNACK_AFTER = 70; // crumbs until something better lies in the basket

/** The cats, in the order they get up. home: the corner they go to when they are bored. */
export const CATS = [
	{ id: 'duchess', name: 'Duchess', home: { x: 17, y: 1 }, wait: 0 }, // comes straight for you
	{ id: 'slink', name: 'Slink', home: { x: 1, y: 1 }, wait: 2.5 }, // wants to be where you're going
	{ id: 'mitts', name: 'Mitts', home: { x: 17, y: 19 }, wait: 5 }, // guards the cheese
	{ id: 'biscuit', name: 'Biscuit', home: { x: 1, y: 19 }, wait: 8 }, // naps, and wakes up angry
];

// ---------- mazes ----------

export const isWall = (maze, x, y) => y < 0 || y >= ROWS || maze[y][wrap(x)] === '#';

/** @returns {string[]} rows of '#' and '.' */
export function carve(rand = Math.random) {
	const g = Array.from({ length: ROWS }, () => Array(COLS).fill('#'));
	const pick = (list) => list[Math.floor(rand() * list.length)];
	// Rooms sit on odd cells. Only the left half and the middle column are made; the rest is a mirror.
	const room = (x, y) => x >= 1 && x <= 9 && y >= 1 && y <= ROWS - 2;
	const dig = (x, y) => (g[y][x] = g[y][COLS - 1 - x] = '.');
	const open = (x, y) => g[y][x] === '.';
	const stack = [{ x: 9, y: 9 }];
	dig(9, 9);
	while (stack.length) {
		const c = stack[stack.length - 1];
		const next = ALL.filter((d) => room(c.x + 2 * d.x, c.y + 2 * d.y) && !open(c.x + 2 * d.x, c.y + 2 * d.y));
		if (!next.length) {
			stack.pop();
			continue;
		}
		const d = pick(next);
		dig(c.x + d.x, c.y + d.y);
		dig(c.x + 2 * d.x, c.y + 2 * d.y);
		stack.push({ x: c.x + 2 * d.x, y: c.y + 2 * d.y });
	}
	const inside = (x, y) => x >= 1 && x <= COLS - 2 && y >= 1 && y <= ROWS - 2;
	const closed = (x, y) => ALL.filter((d) => inside(x + 2 * d.x, y + 2 * d.y) && !open(x + d.x, y + d.y));
	const exits = (x, y) => ALL.filter((d) => open(x + d.x, y + d.y)).length;
	const breach = (x, y) => {
		const d = pick(closed(x, y));
		dig(x + d.x, y + d.y);
	};
	// Ways round: every dead end gets a second exit, and some more walls go.
	for (let y = 1; y < ROWS; y += 2) for (let x = 1; x <= 9; x += 2) while (exits(x, y) < 2) breach(x, y);
	for (let i = 0; i < 9; i++) {
		const x = 1 + 2 * Math.floor(rand() * 5);
		const y = 1 + 2 * Math.floor(rand() * 10);
		if (closed(x, y).length > 1) breach(x, y);
	}
	dig(0, pick([5, 7, 11, 13]));
	return g.map((r) => r.join(''));
}

/** Steps to (x, y) from every cell: a list by y * COLS + x, -1 for walls. */
export function stepsTo(maze, { x, y }) {
	const far = new Int16Array(COLS * ROWS).fill(-1);
	const line = [y * COLS + x];
	far[line[0]] = 0;
	for (let i = 0; i < line.length; i++) {
		const cx = line[i] % COLS;
		const cy = Math.floor(line[i] / COLS);
		for (const d of ALL) {
			const nx = wrap(cx + d.x);
			const ny = cy + d.y;
			const n = ny * COLS + nx;
			if (isWall(maze, nx, ny) || far[n] >= 0) continue;
			far[n] = far[line[i]] + 1;
			line.push(n);
		}
	}
	return far;
}

// ---------- a run ----------

/** What helps the player (Deus Mode, sodas...), asked live. This is nobody helping. */
export const NO_HELP = {
	deus: () => false, // big all the time
	safe: () => false, // nothing costs a life
	slow: () => 1, // how fast the cats are
	speed: () => 1, // how fast the mouse is
	points: () => 1, // what a point is worth
	is: (/** @type {string} */ _buff) => false, // a soda that works all the time
	once: (/** @type {string} */ _buff, /** @type {string} */ _text) => false, // a soda that works once
	spareLife: () => false,
};

/**
 * @param {string} level
 * @param {{ rand?: () => number, help?: typeof NO_HELP, tell?: (what: string, x?: any) => void, lives?: number, paddle?: boolean }} [o]
 *   lives: more or fewer than the level gives; paddle: the Golden Paddle, one cat per maze
 */
export function newRun(level, { rand = Math.random, help = NO_HELP, tell = () => {}, lives = 0, paddle = false } = {}) {
	/** @type {any} */
	const s = {
		level, rand, help, tell, paddle,
		t: 0, n: 0, score: 0, lives: Math.max(1, LEVEL[level].lives + lives), extraGiven: false,
		maze: [], crumbs: new Map(), home: null, mouse: null, cats: [],
		big: 0, chain: 0, ready: 0, caught: 0, safe: 0, cycle: 0, eaten: 0, snack: null, swatted: false,
		state: 'running', won: false,
	};
	nextMaze(s);
	return s;
}

export const doomed = (s) => s.level === 'impossible' && s.t >= DOOM_AT;
const mouseSpeed = (s) => LEVEL[s.level].mouse * s.help.speed();
const catSpeed = (s) => {
	const [from, more, most] = LEVEL[s.level].cat;
	return LEVEL[s.level].mouse * (doomed(s) ? 1.8 : Math.min(most, from + more * (s.n - 1))) * s.help.slow();
};
const bigTime = (s) => {
	const [from, less, least] = LEVEL[s.level].big;
	return Math.max(least, from - less * (s.n - 1));
};
export const isBig = (s) => s.big > 0 || s.help.deus();
/** Does this cat run away from the mouse? */
export const scared = (s, c) => c.state === 'out' && (s.help.deus() || (s.big > 0 && c.scared));
export const where = (e) => ({ x: e.x + (e.dir?.x ?? 0) * e.p, y: e.y + (e.dir?.y ?? 0) * e.p });
const apart = (a, b) => {
	const p = where(a);
	const q = where(b);
	const dx = Math.abs(p.x - q.x);
	return Math.hypot(Math.min(dx, COLS - dx), p.y - q.y);
};

function nextMaze(s) {
	s.n += 1;
	s.maze = carve(s.rand);
	s.home = stepsTo(s.maze, BASKET);
	s.crumbs = new Map();
	for (let y = 0; y < ROWS; y++)
		for (let x = 0; x < COLS; x++) {
			if (isWall(s.maze, x, y) || (x === BASKET.x && y === BASKET.y) || (x === START.x && y === START.y)) continue;
			const corner = (x === 1 || x === COLS - 2) && (y === 3 || y === ROWS - 4);
			s.crumbs.set(y * COLS + x, corner ? 'cheese' : s.help.is('Luck') && s.rand() < 0.2 ? 'lucky' : 'crumb');
		}
	s.eaten = 0;
	s.snack = null;
	s.swatted = false;
	places(s);
}

/** Everybody back to where they start. */
function places(s) {
	s.mouse = { ...START, dir: null, p: 0, last: DIRS.left, want: null };
	s.cats = CATS.slice(0, LEVEL[s.level].cats + s.n - 1).map((c) => ({ id: c.id, name: c.name, home: c.home, ...BASKET, dir: null, p: 0, last: null, state: 'basket', wait: c.wait, scared: false, nap: 0, angry: 0, awake: 8 }));
	s.big = 0;
	s.cycle = 0;
	s.ready = 1.6;
}

/** @param {string} name one of DIRS */
export function steer(s, name) {
	const m = s.mouse;
	const d = DIRS[name];
	m.want = d;
	if (back(d, m.dir)) turnBack(m);
}
function turnBack(e) {
	e.x = wrap(e.x + e.dir.x);
	e.y += e.dir.y;
	e.dir = e.last = ALL.find((d) => back(d, e.dir));
	e.p = 1 - e.p;
}

/** @param {(e: any) => any} choose the next way, or null to stand still @param {(e: any) => any} arrive in a cell; false: stop there */
function move(e, dist, choose, arrive) {
	for (let i = 0; i < 9; i++) {
		if (!e.dir) {
			e.dir = choose(e);
			if (!e.dir) return;
			e.last = e.dir;
		}
		if (e.p + dist < 1) {
			e.p += dist;
			return;
		}
		dist = Math.max(0, dist - (1 - e.p));
		e.x = wrap(e.x + e.dir.x);
		e.y += e.dir.y;
		e.p = 0;
		e.dir = null;
		if (arrive(e) === false) return;
	}
}

function points(s, n) {
	s.score += n * s.help.points();
	if (!s.extraGiven && s.level !== 'impossible' && s.score >= EXTRA_LIFE_AT) {
		s.extraGiven = true;
		s.lives += 1;
		s.tell('life');
	}
}

function eat(s, x, y) {
	const at = y * COLS + x;
	const what = s.crumbs.get(at);
	if (!what) return;
	s.crumbs.delete(at);
	s.eaten += 1;
	points(s, what === 'cheese' ? 50 : what === 'lucky' ? 20 : 10);
	s.tell(what === 'cheese' ? 'cheese' : 'crumb');
	if (what === 'cheese' && !doomed(s)) {
		s.big = bigTime(s);
		s.chain = 0;
		for (const c of s.cats) {
			if (c.state !== 'out') continue;
			c.scared = true;
			c.nap = 0;
			if (c.dir) turnBack(c);
		}
	}
	if (s.eaten === SNACK_AFTER) s.snack = { left: 10 };
}

/** A cat is sent back to the basket, as a kitten. */
function shoo(c) {
	c.state = 'kitten';
	c.scared = false;
	c.nap = c.angry = 0;
}

/** @param {any[]} ways @param {(d: any) => number} cost */
const cheapest = (ways, cost) => ways.reduce((a, b) => (cost(b) < cost(a) ? b : a));

/** Where a cat wants to be. */
export function target(s, c) {
	const m = s.mouse;
	const { bored } = LEVEL[s.level];
	if (bored && s.cycle % (16 + bored) >= 16) return c.home;
	if (c.id === 'slink') return { x: m.x + m.last.x * 4, y: m.y + m.last.y * 4 };
	if (c.id === 'mitts') {
		let best = null;
		for (const [at, what] of s.crumbs) {
			if (what !== 'cheese') continue;
			const p = { x: at % COLS, y: Math.floor(at / COLS) };
			const far = Math.hypot(p.x - m.x, p.y - m.y);
			if (!best || far < best.far) best = { ...p, far };
		}
		// He doesn't sit on it, and when the mouse is near he comes for it.
		if (best && Math.hypot(best.x - c.x, best.y - c.y) > 2 && Math.hypot(m.x - c.x, m.y - c.y) > 5) return best;
	}
	return { x: m.x, y: m.y };
}

function catWay(s, c) {
	const all = ALL.filter((d) => !isWall(s.maze, c.x + d.x, c.y + d.y));
	const steps = (far) => (d) => far[(c.y + d.y) * COLS + wrap(c.x + d.x)];
	if (c.state === 'kitten') return cheapest(all, steps(s.home));
	const on = all.filter((d) => !back(d, c.last)); // cats don't turn around
	const ways = on.length ? on : all;
	if (ways.length === 1) return ways[0];
	const any = () => ways[Math.floor(s.rand() * ways.length)];
	const m = s.mouse;
	const to = (p) => (d) => Math.hypot(c.x + d.x - p.x, c.y + d.y - p.y);
	if (scared(s, c)) return s.rand() < 0.3 ? any() : cheapest(ways, (d) => -to(m)(d));
	if (doomed(s)) return cheapest(ways, steps(stepsTo(s.maze, m)));
	if (s.help.is('Sour Face') && s.rand() < 0.35) return any();
	return cheapest(ways, to(target(s, c)));
}

function moveCat(s, c, dt) {
	if (c.state === 'basket') {
		c.wait -= dt * s.help.slow();
		if (c.wait > 0) return;
		c.state = 'out';
		c.last = null;
		c.awake = 6 + s.rand() * 4;
	}
	let v = catSpeed(s);
	if (c.state === 'kitten') v = LEVEL[s.level].mouse * 1.9;
	else if (scared(s, c)) v *= 0.6;
	else if (c.id === 'biscuit' && !doomed(s)) {
		// Naps where he is, until the mouse comes near or his time is up. Then he is angry for a while.
		const near = apart(c, s.mouse) < 4.5;
		if (c.nap > 0) {
			c.nap -= dt;
			if (!near && c.nap > 0) return;
			c.nap = 0;
			c.awake = 8 + s.rand() * 4;
			if (near) {
				c.angry = 4;
				s.tell('awake');
			}
		} else if (!near && !c.angry && (c.awake -= dt) <= 0) {
			c.nap = 5;
			return;
		}
		c.angry = Math.max(0, c.angry - dt);
		if (c.angry) v *= 1.12;
	}
	move(
		c,
		v * dt,
		(e) => catWay(s, e),
		(e) => {
			if (e.state !== 'kitten' || e.x !== BASKET.x || e.y !== BASKET.y) return true;
			e.state = 'basket';
			e.wait = 2;
			return false;
		},
	);
}

/** A cat has the mouse. */
function caught(s, c) {
	if (s.help.safe()) return shoo(c);
	if (s.paddle && !s.swatted) {
		s.swatted = true;
		s.tell('swat', c);
		return shoo(c);
	}
	if (s.help.once('Big Burp', 'The cats leave. So would I.')) {
		for (const x of s.cats) if (x.state === 'out' && apart(x, s.mouse) < 6) shoo(x);
		return;
	}
	if (s.help.once('Toughness', 'You barely felt that one.')) {
		s.safe = 2;
		return shoo(c);
	}
	s.lives -= 1;
	s.caught = 1.1;
	s.tell('caught', c);
	if (s.lives <= 0 && (s.help.once('Good Health', 'One more try, on the house.') || s.help.spareLife())) s.lives = 1;
}

export function update(s, dt) {
	if (s.state !== 'running') return;
	if (s.caught > 0) {
		s.caught -= dt;
		if (s.caught > 0) return;
		s.caught = 0;
		if (s.lives <= 0) {
			s.state = 'over';
			s.tell('over');
			return;
		}
		places(s);
		s.safe = s.help.is('Second Wind') ? 2 : 0;
		return;
	}
	if (s.ready > 0) {
		s.ready -= dt;
		return;
	}
	s.t += dt;
	s.safe = Math.max(0, s.safe - dt);
	if (s.big > 0) {
		s.big = Math.max(0, s.big - dt);
		if (!s.big) for (const c of s.cats) c.scared = false;
	} else s.cycle += dt;
	if (s.snack && (s.snack.left -= dt) <= 0) s.snack = null;

	const m = s.mouse;
	const gulp = s.help.is('Big Gulp');
	move(
		m,
		mouseSpeed(s) * dt,
		(e) => [e.want, e.last].find((d) => d && !isWall(s.maze, e.x + d.x, e.y + d.y)) ?? null,
		(e) => {
			eat(s, e.x, e.y);
			if (gulp) for (const d of ALL) if (!isWall(s.maze, e.x + d.x, e.y + d.y)) eat(s, wrap(e.x + d.x), e.y + d.y);
			if (s.snack && e.x === BASKET.x && e.y === BASKET.y) {
				const n = 100 * Math.min(10, s.n);
				s.snack = null;
				points(s, n);
				s.tell('snack', n);
			}
		},
	);
	if (!s.crumbs.size) {
		if (s.level === 'hard' && s.n === WIN_MAZE) {
			s.won = true;
			s.state = 'over';
			s.tell('over');
			return;
		}
		nextMaze(s);
		s.tell('cleared');
		return;
	}
	for (const c of s.cats) {
		moveCat(s, c, dt);
		if (c.state !== 'out' || apart(c, m) > 0.65) continue;
		if (scared(s, c)) {
			// In Deus Mode the cats are always afraid: there the row doesn't grow.
			const n = 200 * 2 ** (s.big > 0 ? Math.min(3, s.chain++) : 0);
			points(s, n);
			s.tell('bonk', { cat: c, n });
			shoo(c);
		} else if (!s.safe) {
			caught(s, c);
			if (s.caught) return;
		}
	}
}
