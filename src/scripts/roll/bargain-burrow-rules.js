// Dirt Cheap, the rules: a mole, its garden, and who else lives in the earth. No page in here, so
// scripts/mole-test.mjs can play it. The page is bargain-burrow-bubbles.js.
//
// Everybody moves from cell to cell: { x, y, step, p } is p (0 to 1) of the way from (x, y) to the
// next cell. A cell is earth or dug, and two dug cells next to each other still have a wall between
// them until somebody digs through it (open()).

import { addPoints, DOOM_AT, loseLife, NO_HELP } from './retro-rules.js';

export const COLS = 13;
export const ROWS = 13; // row 0 is the grass on top
export const START = { x: 6, y: 5 };
/** @type {Record<string, number[]>} */
export const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const NAMES = Object.keys(DIRS);
const BACK = { up: 'down', down: 'up', left: 'right', right: 'left' };

const WALK = 4.6; // cells per second in a tunnel...
const DIG = 3.4; // ...and through earth
export const FULL = 4; // puffs, and somebody floats away
const PUFF = { every: 0.24, stop: 0.16, reach: 2.6 };
/** A chili beetle: hot cheeks first, then fire. */
export const FIRE = { warn: 0.8, on: 0.6, reach: 3 };
const FALL = 7.5;
const WOBBLE = 0.9;
export const POINTS = { cell: 10, garden: 500, deep: [200, 300, 400, 500], crushed: [0, 1000, 2500, 4000, 6000, 8000] };

/*
	The levels. foe: cells per second, times `grows` for every later garden, without an end; foes:
	how many in the first garden (one more in every second one); beetle: the garden from which on
	some of them spit fire; sneak: seconds until one goes straight through the earth; smart: how
	often they take the best way; leak: seconds until a bubble loses a puff; spit: seconds between
	two fires.
*/
export const LEVEL = {
	easy: { lives: 5, foe: 1.8, grows: 1.05, foes: 2, beetle: 2, sneak: [12, 20], smart: 0.5, leak: 1.8, spit: 8 },
	medium: { lives: 3, foe: 2.4, grows: 1.07, foes: 3, beetle: 1, sneak: [8, 14], smart: 0.7, leak: 1.4, spit: 6 },
	hard: { lives: 3, foe: 3.2, grows: 1.08, foes: 4, beetle: 1, sneak: [5, 9], smart: 0.85, leak: 1.1, spit: 4.5 },
	impossible: { lives: 1, foe: 4.2, grows: 1, foes: 6, beetle: 1, sneak: [2, 4], smart: 1, leak: 0.8, spit: 2.5 },
};
export const WIN_GARDEN = 3; // clearing it on hard wins
const MOST = 8;
const LATE = 45; // seconds in one garden, then everybody gets faster and faster

/** The level as it is in garden n. */
export function inGarden(level, n) {
	const { foe, grows, foes, beetle } = LEVEL[level];
	const many = Math.min(MOST, foes + Math.floor((n - 1) / 2));
	return { speed: foe * grows ** (n - 1), foes: many, beetles: n < beetle ? 0 : Math.max(1, Math.min(many - 1, Math.floor(many * (0.25 + 0.05 * n)))), potatoes: 4 + (n % 3) };
}

/**
 * @param {string} level
 * @param {{ rand?: () => number, help?: typeof NO_HELP, tell?: (what: string, x?: any) => void, held?: Set<string>, lives?: number, paddle?: boolean }} [o]
 */
export function newRun(level, { rand = Math.random, help = NO_HELP, tell = () => {}, held = new Set(), lives = 0, paddle = false } = {}) {
	/** @type {any} */
	const s = {
		level, rand, help, tell, held, paddle,
		t: 0, n: 1, beaten: 0, score: 0, lives: Math.max(1, LEVEL[level].lives + lives), extraGiven: false,
		dug: [], east: [], south: [], foes: [], sent: [], potatoes: [], carrot: null, fell: 0,
		hero: null, next: null, puff: null, cool: 0, stop: 0, far: [],
		tg: 0, alone: 0, fleeing: false, late: false, safe: 0, batted: false, clip: 0, clipUsed: false,
		phase: 'ready', wait: 0, state: 'running', won: false,
	};
	newGarden(s);
	return s;
}

const inside = (x, y) => x >= 0 && x < COLS && y >= 0 && y < ROWS;
export const isDug = (s, x, y) => inside(x, y) && s.dug[y][x];
/** Is there a way from (x, y) to the next cell? */
export function open(s, x, y, dir) {
	const [dx, dy] = DIRS[dir];
	if (!inside(x, y) || !inside(x + dx, y + dy)) return false;
	return dx ? s.east[y][Math.min(x, x + dx)] : s.south[Math.min(y, y + dy)][x];
}
function dig(s, x, y, dir) {
	const [dx, dy] = DIRS[dir];
	if (dx) s.east[y][Math.min(x, x + dx)] = true;
	else s.south[Math.min(y, y + dy)][x] = true;
	s.dug[y][x] = s.dug[y + dy][x + dx] = true;
}
/** How many cells of open tunnel lie ahead. */
export function openFar(s, x, y, dir) {
	const [dx, dy] = DIRS[dir];
	let n = 0;
	while (n < COLS && open(s, x + dx * n, y + dy * n, dir)) n++;
	return n;
}
export const where = (e) => ({ x: e.x + (e.step ? DIRS[e.step][0] * e.p : 0), y: e.y + (e.step ? DIRS[e.step][1] * e.p : 0) });
const lies = (s, x, y) => s.potatoes.find((p) => p.x === x && p.y === y && (p.state === 'lies' || p.state === 'wobbles'));
export const doomed = (s) => s.level === 'impossible' && s.t >= DOOM_AT;
const between = (s, [a, b]) => a + s.rand() * (b - a);
/** Cells per second for whoever lives here. */
export function foeSpeed(s) {
	const late = Math.max(0, s.tg - LATE);
	return inGarden(s.level, s.n).speed * (doomed(s) ? 1.7 : 1 + late * 0.012) * s.help.slow();
}

function newGarden(s) {
	const { rand } = s;
	const now = inGarden(s.level, s.n);
	const grid = () => Array.from({ length: ROWS }, () => Array(COLS).fill(false));
	Object.assign(s, { dug: grid(), east: grid(), south: grid(), sent: [], carrot: null, fell: 0, batted: false });
	s.dug[0].fill(true);
	s.east[0].fill(true, 0, COLS - 1);
	for (let y = 0; y < START.y; y++) dig(s, START.x, y, 'down');
	// A little tunnel for each of them, away from the mole and from each other.
	const homes = [];
	for (let tries = 0; homes.length < now.foes && tries < 4000; tries++) {
		const flat = rand() < 0.6;
		const len = tries > 2000 ? 2 : 3;
		const [x, y] = [Math.floor(rand() * (COLS - (flat ? len - 1 : 0))), 2 + Math.floor(rand() * (ROWS - 2 - (flat ? 0 : len - 1)))];
		const cells = Array.from({ length: len }, (_, i) => [x + (flat ? i : 0), y + (flat ? 0 : i)]);
		if (cells.some(([cx, cy]) => s.dug[cy][cx] || (Math.abs(cx - START.x) < 3 && cy < START.y + 3))) continue;
		for (const [cx, cy] of cells.slice(0, -1)) dig(s, cx, cy, flat ? 'right' : 'down');
		const [hx, hy] = cells[1];
		homes.push({ x: hx, y: hy });
	}
	s.foes = homes.map((home, i) => ({ id: i, kind: i < now.beetles ? 'beetle' : 'slug', home }));
	s.potatoes = [];
	for (let tries = 0; s.potatoes.length < now.potatoes && tries < 900; tries++) {
		const [x, y] = [Math.floor(rand() * COLS), 1 + Math.floor(rand() * (ROWS - 4))];
		if (Math.abs(x - START.x) < 1 || s.dug[y][x] || s.dug[y + 1][x] || s.potatoes.some((p) => Math.abs(p.x - x) < 2 && Math.abs(p.y - y) < 2)) continue;
		s.potatoes.push({ x, y, state: 'lies', t: 0, crushed: [] });
	}
	s.tg = 0;
	s.late = false;
	places(s);
}
/** Everybody back to where they live; the tunnels stay. */
function places(s) {
	s.hero = { ...START, step: null, p: 0, back: false, dir: 'left' };
	const now = LEVEL[s.level];
	for (const f of s.foes) Object.assign(f, { ...f.home, step: null, p: 0, last: null, mode: 'tunnel', steps: 0, air: 0, hold: 0, fire: null, fireIn: between(s, [1, now.spit]), sneakIn: sneakTime(s) });
	Object.assign(s, { next: null, puff: null, cool: 0, stop: 0, alone: 0, fleeing: false, phase: 'ready', wait: 1.3 });
	s.far = distances(s);
}
const sneakTime = (s) => (doomed(s) ? 0 : between(s, LEVEL[s.level].sneak) * (s.help.is('Sour Face') ? 2 : 1));

/** Steps through the tunnels to the mole, from every cell; -1: no way. */
function distances(s) {
	const at = where(s.hero);
	const far = new Int16Array(COLS * ROWS).fill(-1);
	const line = [Math.round(at.y) * COLS + Math.round(at.x)];
	far[line[0]] = 0;
	for (let i = 0; i < line.length; i++) {
		const [x, y] = [line[i] % COLS, Math.floor(line[i] / COLS)];
		for (const d of NAMES) {
			if (!open(s, x, y, d)) continue;
			const n = (y + DIRS[d][1]) * COLS + x + DIRS[d][0];
			if (far[n] >= 0) continue;
			far[n] = far[line[i]] + 1;
			line.push(n);
		}
	}
	return far;
}

export function press(s, key) {
	if (key === 'puff') s.next = { puff: true, at: s.t };
	else if (key in DIRS) s.next = { key, at: s.t };
}

/** The mole walks and digs. */
function walk(s, dt) {
	const h = s.hero;
	const pressed = s.next?.key && s.t - s.next.at < 0.25 ? s.next.key : null;
	const want = pressed ?? [...s.held].filter((k) => k in DIRS).pop() ?? null;
	if (h.step && want) {
		// Halfway, only turning around works at once.
		const to = h.back ? BACK[h.step] : h.step;
		if (want === BACK[to]) h.back = !h.back;
		if (want === h.step || want === BACK[h.step]) h.dir = want;
	}
	let left = dt * s.help.speed();
	for (let i = 0; i < 5 && left > 0; i++) {
		if (!h.step) {
			if (!want) return;
			h.dir = want;
			if (pressed) s.next = null;
			const [x, y] = [h.x + DIRS[want][0], h.y + DIRS[want][1]];
			if (!inside(x, y) || (lies(s, x, y) && !s.clip)) return;
			Object.assign(h, { step: want, p: 0, back: false });
		}
		const v = open(s, h.x, h.y, h.step) ? WALK : DIG;
		const dist = v * (s.clip ? 1.8 : 1) * left;
		if (h.back) {
			h.p -= dist;
			if (h.p > 0) return;
			left = -h.p / v;
			Object.assign(h, { step: null, p: 0, back: false });
			continue;
		}
		h.p += dist;
		if (h.p >= 0.5 && !open(s, h.x, h.y, h.step)) {
			const [x, y] = [h.x + DIRS[h.step][0], h.y + DIRS[h.step][1]];
			if (!s.dug[y][x]) {
				addPoints(s, POINTS.cell);
				s.tell('dig');
			}
			dig(s, h.x, h.y, h.step);
		}
		if (h.p < 1) return;
		left = (h.p - 1) / v;
		h.x += DIRS[h.step][0];
		h.y += DIRS[h.step][1];
		Object.assign(h, { step: null, p: 0 });
		// Pressed for a moment: one cell.
		if (pressed) return;
	}
}

/** How far a bubble gets, and who is in its way. */
export function aim(s) {
	const h = s.hero;
	const at = where(h);
	const [dx, dy] = DIRS[h.dir];
	const ahead = openFar(s, h.x, h.y, h.dir) + (h.step ? (h.step === h.dir ? -h.p : h.p) : 0);
	const most = Math.min(PUFF.reach + (s.help.is('Big Gulp') ? 1 : 0), Math.max(0, ahead) + 0.35);
	let hit = null;
	for (const f of s.foes) {
		const w = where(f);
		const along = (w.x - at.x) * dx + (w.y - at.y) * dy;
		const beside = Math.abs((w.x - at.x) * dy) + Math.abs((w.y - at.y) * dx);
		if (along > -0.2 && along <= most + 0.3 && beside < 0.55 && (!hit || along < hit.along)) hit = { f, along };
	}
	return { len: hit ? Math.max(0.3, hit.along) : most, foe: hit?.f ?? null };
}
function blow(s) {
	const { len, foe } = aim(s);
	s.cool = PUFF.every;
	s.stop = PUFF.stop;
	s.puff = { t: 0.2, len, dir: s.hero.dir };
	if (!foe) return s.tell('puff');
	foe.air = s.help.deus() ? FULL : Math.min(FULL, foe.air + 1);
	foe.hold = LEVEL[s.level].leak;
	foe.fire = null;
	if (foe.air < FULL) return s.tell('hit', foe);
	const side = s.hero.dir === 'left' || s.hero.dir === 'right';
	const n = POINTS.deep[Math.min(3, Math.max(0, Math.ceil(where(foe).y / 3) - 1))] * (foe.kind === 'beetle' && side ? 2 : 1);
	send(s, foe);
	addPoints(s, n);
	s.tell('gone', { foe, n, ...where(foe) });
}
/** Out of the garden. */
function send(s, foe) {
	s.foes = s.foes.filter((f) => f !== foe);
	s.sent.push(foe);
	s.beaten += 1;
}

// ---------- those who live here ----------

const least = (list, cost) => list.reduce((a, b) => (cost(b) < cost(a) ? b : a));
/** Where somebody in a cell goes next; null: stays. */
function wayOf(s, f) {
	const at = where(s.hero);
	const [hx, hy] = [Math.round(at.x), Math.round(at.y)];
	const cell = f.y * COLS + f.x;
	const next = (/** @type {string} */ d) => [f.x + DIRS[d][0], f.y + DIRS[d][1]];
	const free = NAMES.filter((d) => inside(...next(d)) && !lies(s, ...next(d)));
	if (s.fleeing) {
		// The last one doesn't want this garden anymore: up, and off to the nearer side.
		f.mode = 'flee';
		if (f.y > 0) return free.includes('up') ? 'up' : (free.find((d) => d !== 'down') ?? null);
		return f.x < COLS / 2 ? 'left' : 'right';
	}
	if (f.mode === 'sneak') {
		if (f.steps > 0 && s.dug[f.y][f.x] && s.far[cell] >= 0 && !doomed(s)) {
			f.mode = 'tunnel';
			f.sneakIn = sneakTime(s);
		} else {
			f.steps += 1;
			const ways = free.filter((d) => next(d)[1] > 0 || hy === 0);
			return ways.length && (f.x !== hx || f.y !== hy) ? least(ways, (d) => Math.hypot(next(d)[0] - hx, next(d)[1] - hy) + (d === BACK[f.last] ? 0.4 : 0)) : null;
		}
	}
	if (f.kind === 'beetle' && f.fireIn <= 0 && Math.abs(at.y - f.y) < 0.4 && Math.abs(at.x - f.x) > 0.8 && Math.abs(at.x - f.x) <= FIRE.reach + 0.5) {
		const dir = at.x < f.x ? 'left' : 'right';
		if (openFar(s, f.x, f.y, dir) >= 1) {
			f.fire = { dir, t: 0 };
			f.last = dir;
			s.tell('warn', f);
			return null;
		}
	}
	if (f.sneakIn <= 0) {
		f.mode = 'sneak';
		f.steps = 0;
		return wayOf(s, f);
	}
	const ways = NAMES.filter((d) => open(s, f.x, f.y, d) && !lies(s, ...next(d)));
	if (!ways.length) return null;
	if (s.far[cell] >= 0 && s.rand() < LEVEL[s.level].smart) return least(ways, (d) => s.far[next(d)[1] * COLS + next(d)[0]]);
	const on = ways.filter((d) => d !== BACK[f.last]);
	const list = on.length ? on : ways;
	return list[Math.floor(s.rand() * list.length)];
}
/** How far a fire reaches right now, in cells; 0: not yet. */
export const fireFar = (s, f) => (f.fire && f.fire.t > FIRE.warn ? Math.min(FIRE.reach, openFar(s, f.x, f.y, f.fire.dir) + 0.3) * Math.min(1, (f.fire.t - FIRE.warn) / 0.2) : 0);

function live(s, f, dt) {
	dt *= s.help.slow();
	if (f.air > 0) {
		f.hold -= dt;
		if (f.hold <= 0) {
			f.air -= 1;
			f.hold = LEVEL[s.level].leak;
		}
		return;
	}
	if (f.fire) {
		f.fire.t += dt;
		if (f.fire.t > FIRE.warn + FIRE.on) {
			f.fire = null;
			f.fireIn = LEVEL[s.level].spit * (0.7 + s.rand() * 0.6);
		}
		return;
	}
	f.fireIn -= dt;
	if (f.mode === 'tunnel') f.sneakIn -= dt;
	let dist = (foeSpeed(s) / s.help.slow()) * (f.mode === 'sneak' ? (doomed(s) ? 0.9 : 0.6) : 1) * dt;
	for (let i = 0; i < 4 && dist > 0; i++) {
		if (!f.step) {
			f.step = wayOf(s, f);
			if (!f.step) return;
			f.last = f.step;
		}
		f.p += dist;
		if (f.p < 1) return;
		dist = f.p - 1;
		f.x += DIRS[f.step][0];
		f.y += DIRS[f.step][1];
		f.step = null;
		f.p = 0;
		if (f.x < 0 || f.x >= COLS) {
			s.foes = s.foes.filter((o) => o !== f);
			s.tell('away', f);
			return;
		}
	}
}

// ---------- potatoes ----------

const canFall = (s, p) => p.y < ROWS - 1 && isDug(s, p.x, p.y + 1) && !lies(s, p.x, p.y + 1);
function potatoes(s, dt) {
	const at = where(s.hero);
	for (const p of s.potatoes) {
		if (p.state === 'lies') {
			// As long as the mole stands below, it holds.
			const under = Math.round(at.x) === p.x && Math.round(at.y) === p.y + 1;
			if (!canFall(s, p) || under) continue;
			p.state = 'wobbles';
			p.t = WOBBLE;
			s.tell('wobble');
		} else if (p.state === 'wobbles') {
			p.t -= dt;
			if (p.t > 0) continue;
			p.state = 'falls';
			p.off = 0;
			s.dug[p.y][p.x] = true;
		} else if (p.state === 'falls') {
			p.off += FALL * dt;
			while (p.off >= 1 && canFall(s, p)) {
				dig(s, p.x, p.y, 'down');
				p.y += 1;
				p.off -= 1;
			}
			if (!canFall(s, p)) {
				p.off = 0;
				p.state = 'broken';
				p.t = 0.8;
				s.fell += 1;
				const many = p.crushed.length;
				const n = POINTS.crushed[Math.min(5, many)];
				addPoints(s, n);
				s.tell('land', { many, n, x: p.x, y: p.y });
				if (s.fell === (s.help.is('Luck') ? 1 : 2)) {
					s.carrot = { ...START, left: 12 };
					s.tell('grows');
				}
			}
			const py = p.y + p.off;
			for (const f of [...s.foes]) {
				const w = where(f);
				if (Math.abs(w.x - p.x) > 0.65 || Math.abs(w.y - py) > 0.75) continue;
				send(s, f);
				p.crushed.push(f);
				// The potato lies already: this one still counts.
				if (p.state === 'broken') addPoints(s, POINTS.crushed[Math.min(5, p.crushed.length)] - POINTS.crushed[Math.min(5, p.crushed.length - 1)]);
			}
			if (Math.abs(at.x - p.x) < 0.6 && Math.abs(at.y - py) < 0.7) caught(s, 'potato', null);
			if (s.phase === 'hit') return;
		} else p.t -= dt;
	}
	s.potatoes = s.potatoes.filter((p) => p.state !== 'broken' || p.t > 0);
}

/** The code idclip: for 10 seconds, neither earth nor anybody in it stops the mole. Once per run. */
export function clip(s) {
	if (s.clipUsed || s.state !== 'running' || s.level === 'impossible') return false;
	s.clipUsed = true;
	s.clip = 10;
	s.tell('clip');
	return true;
}

/** @param {string} by 'slug', 'beetle', 'fire' or 'potato' @param {any} foe who it was */
function caught(s, by, foe) {
	const { help } = s;
	if (s.safe > 0 || s.clip || help.deus() || s.phase !== 'play') return;
	if (s.paddle && !s.batted) {
		s.batted = true;
		s.safe = 2;
		if (foe) Object.assign(foe, { ...foe.home, step: null, p: 0, mode: 'tunnel', fire: null });
		return s.tell('bat');
	}
	if (help.once('Toughness', 'Only a bump.')) return void (s.safe = 2);
	if (help.once('Big Burp', 'That was a big bubble.')) {
		const at = where(s.hero);
		s.safe = 2;
		for (const f of [...s.foes]) if (Math.hypot(where(f).x - at.x, where(f).y - at.y) < 5) Object.assign(f, { air: FULL - 1, hold: 2.5, fire: null });
		return s.tell('burp');
	}
	const free = help.safe();
	let back = null;
	if (!free) loseLife(s);
	else if (s.sent.length) {
		// Invulnerable: no life lost, but somebody moves back in.
		back = s.sent.pop();
		s.foes.push(back);
	}
	s.phase = 'hit';
	s.by = by;
	s.wait = 1.2;
	s.tell('caught', { by, free, back });
}

export function update(s, dt) {
	if (s.state !== 'running') return;
	s.t += dt;
	if (s.puff && (s.puff.t -= dt) <= 0) s.puff = null;
	if (s.phase !== 'play') {
		s.wait -= dt;
		if (s.wait > 0) return;
		if (s.phase === 'ready') s.phase = 'play';
		else if (s.phase === 'hit' && s.lives > 0) {
			places(s);
			s.safe = s.help.is('Second Wind') ? 5 : 1;
		} else if (s.phase === 'done' && !(s.level === 'hard' && s.n === WIN_GARDEN)) {
			s.n += 1;
			newGarden(s);
			s.tell('next');
		} else {
			s.won = s.phase === 'done';
			s.state = 'over';
			s.tell('over');
		}
		return;
	}
	s.tg += dt * s.help.slow();
	if (!s.late && s.tg > LATE) {
		s.late = true;
		s.tell('late');
	}
	s.safe = Math.max(0, s.safe - dt);
	s.clip = Math.max(0, s.clip - dt);
	s.cool -= dt;
	s.stop -= dt;

	if ((s.held.has('puff') || (s.next?.puff && s.t - s.next.at < 0.3)) && s.cool <= 0) {
		if (s.next?.puff) s.next = null;
		blow(s);
	}
	if (s.stop <= 0) walk(s, dt);
	s.far = distances(s);
	for (const f of [...s.foes]) live(s, f, dt);
	potatoes(s, dt * s.help.slow());
	if (s.phase !== 'play') return;

	const at = where(s.hero);
	if (s.carrot) {
		s.carrot.left -= dt;
		if (Math.hypot(at.x - s.carrot.x, at.y - s.carrot.y) < 0.6) {
			const n = (400 + 200 * Math.min(8, s.n)) * (s.help.is('Luck') ? 2 : 1);
			s.carrot = null;
			addPoints(s, n);
			s.tell('carrot', n);
		} else if (s.carrot.left <= 0) s.carrot = null;
	}
	for (const f of [...s.foes]) {
		if (f.air > 0 || s.phase !== 'play') continue;
		const w = where(f);
		if (Math.hypot(w.x - at.x, w.y - at.y) < 0.62) caught(s, f.kind, f);
		else if (f.fire) {
			const far = fireFar(s, f);
			const along = (at.x - w.x) * DIRS[f.fire.dir][0];
			if (far && Math.abs(at.y - w.y) < 0.5 && along > 0 && along <= far + 0.3) caught(s, 'fire', f);
		}
	}
	if (s.phase !== 'play') return;
	if (!s.foes.length) {
		addPoints(s, POINTS.garden);
		s.phase = 'done';
		s.wait = 1.8;
		return s.tell('garden');
	}
	if (s.foes.length > 1 || doomed(s)) s.alone = 0;
	else if ((s.alone += dt) > 7 && !s.fleeing) {
		s.fleeing = true;
		s.tell('flees');
	}
}
