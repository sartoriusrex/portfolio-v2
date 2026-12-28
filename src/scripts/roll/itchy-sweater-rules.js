// Moth Season, the rules: moths flutter through a dark room, then dive for Grandma's sweater. You
// throw slippers. No page in here, so scripts/moths-test.mjs can play it. The page is
// itchy-sweater-vigil.js.

import { addPoints, DOOM_AT, loseLife, NO_HELP } from './retro-rules.js';

export const W = 256;
export const H = 208;
export const SWEATER = { x: 128, y: 160 };
const AIR = { left: 12, right: W - 12, top: 14, bottom: 118 }; // where they flutter
/** speed: pixels per second; r: how close a slipper has to land. */
export const MOTHS = {
	brown: { points: 100, speed: 48, r: 13 },
	pink: { points: 200, speed: 72, r: 12 },
	silk: { points: 500, speed: 96, r: 11 },
};
const PAUSE = 0.24; // between two slippers
const AIM_SPEED = 170; // the keyboard's cross
export const DARK = 3; // seconds without light

/*
	The levels. lives: holes the sweater can take; fast: how fast moths are, and how much faster
	every night; stay: seconds they flutter before they dive; group: how many at once at first;
	spare: slippers per group, on top of one per moth.
*/
export const LEVEL = {
	easy: { lives: 5, fast: [0.75, 0.1], stay: 5.5, group: 1, spare: 3 },
	medium: { lives: 3, fast: [1, 0.14], stay: 4.5, group: 1, spare: 2 },
	hard: { lives: 3, fast: [1.35, 0.22], stay: 2.9, group: 3, spare: 2 },
	impossible: { lives: 1, fast: [1.5, 0.25], stay: 2.8, group: 3, spare: 1 },
};
export const WIN_NIGHT = 5; // getting through it on hard wins

/**
 * @param {string} level
 * @param {{ rand?: () => number, help?: typeof NO_HELP, tell?: (what: string, x?: any) => void, held?: Set<string>, lives?: number, paddle?: boolean }} [o]
 */
export function newRun(level, { rand = Math.random, help = NO_HELP, tell = () => {}, held = new Set(), lives = 0, paddle = false } = {}) {
	const most = Math.max(1, LEVEL[level].lives + lives);
	/** @type {any} */
	const s = {
		level, rand, help, tell, held, paddle,
		t: 0, n: 0, score: 0, lives: most, most, holes: 0, extraGiven: false,
		moths: [], toCome: 0, wait: 0, slippers: 0, firefly: null, dark: 0,
		aim: { x: W / 2, y: H / 2 }, pause: 0, ready: 0, missed: 0, batted: false, ending: 0,
		state: 'running', won: false,
	};
	nextNight(s);
	return s;
}

export const doomed = (s) => s.level === 'impossible' && s.t >= DOOM_AT;

function nextNight(s) {
	s.n += 1;
	s.toCome = Math.min(30, 8 + s.n * 2);
	s.missed = 0;
	s.batted = false;
	s.ready = 1.4;
	s.wait = 1.4;
}

function turn(s, m) {
	const v = MOTHS[m.kind].speed * m.fast;
	// Rather to the middle than along the edge.
	const home = Math.atan2(66 - m.y, W / 2 - m.x);
	const a = s.rand() < 0.3 ? home : s.rand() * Math.PI * 2;
	m.vx = Math.cos(a) * v;
	m.vy = Math.sin(a) * v * 0.75;
	m.turn = 0.35 + s.rand() * 0.6;
}

function nextGroup(s) {
	const { group, fast, stay, spare } = LEVEL[s.level];
	const doom = doomed(s);
	const many = doom ? 6 : Math.min(s.toCome, 12, group + Math.floor(s.rand() * (1.2 + s.n * 0.7) + s.n / 5));
	s.toCome = Math.max(0, s.toCome - many);
	for (let i = 0; i < many; i++) {
		const p = s.rand();
		const kind = p < 0.04 + s.n * 0.02 ? 'silk' : p < 0.1 + s.n * 0.08 ? 'pink' : 'brown';
		const side = s.rand();
		const m = {
			kind,
			x: side < 0.35 ? AIR.left : side < 0.7 ? AIR.right : 30 + s.rand() * (W - 60),
			y: side < 0.7 ? 20 + s.rand() * 80 : AIR.top,
			vx: 0, vy: 0, turn: 0,
			fast: (fast[0] + fast[1] * (s.n - 1)) * (doom ? 2.6 : 1),
			stay: doom ? 0.4 : (stay * (0.8 + s.rand() * 0.5)) / (1 + (s.n - 1) * 0.1) + i * 0.5 + (s.help.is('Sour Face') ? 1 : 0),
			gold: s.help.is('Luck') && s.rand() < 0.2,
			dive: false, to: 0,
		};
		turn(s, m);
		s.moths.push(m);
	}
	s.slippers = many + spare;
	if (s.n > 1 && !s.firefly && s.rand() < 0.35) {
		const right = s.rand() < 0.5;
		s.firefly = { x: right ? 0 : W, y: 30 + s.rand() * 70, vx: right ? 34 : -34, t: s.rand() * 6 };
	}
	s.tell('group');
}

/** How close is close enough. */
export const reach = (s, m) => MOTHS[m.kind].r + (s.help.is('Big Gulp') ? 6 : 0) + (s.help.deus() ? 10 : 0);

/** A slipper flies to where the cross is. */
export function throwSlipper(s) {
	if (s.state !== 'running' || s.ending || s.pause > 0 || s.ready > 0) return;
	const free = s.help.deus();
	if (!free && s.slippers <= 0) return void s.tell('empty');
	if (!free) s.slippers -= 1;
	s.pause = (free ? 0.1 : PAUSE) / s.help.speed();
	const { x, y } = s.aim;
	s.tell('throw', { x, y });
	const far = (m) => Math.hypot(m.x - x, m.y - y);
	const near = s.moths.filter((m) => far(m) <= reach(s, m)).sort((a, b) => far(a) - far(b));
	for (const m of free ? near : near.slice(0, 1)) {
		s.moths.splice(s.moths.indexOf(m), 1);
		const n = MOTHS[m.kind].points * (m.gold ? 2 : 1);
		addPoints(s, n);
		s.tell('hit', { ...m, n });
	}
	if (near.length || !s.firefly || free || Math.hypot(s.firefly.x - x, s.firefly.y - y) > 10) return;
	s.firefly = null;
	s.dark = DARK;
	s.tell('dark');
}
/** Where the mouse or the finger is. */
export function aimAt(s, x, y) {
	s.aim.x = Math.max(0, Math.min(W, x));
	s.aim.y = Math.max(0, Math.min(H, y));
}

/** It got to the sweater. */
function bite(s, m) {
	const gone = () => (s.moths = s.moths.filter((x) => x !== m));
	if (s.help.safe()) {
		// No hole. But it comes back with the next ones, until a slipper gets it.
		s.missed += 1;
		s.toCome += 1;
		return gone();
	}
	if (s.paddle && !s.batted) {
		s.batted = true;
		s.tell('bat');
		return gone();
	}
	if (s.help.once('Big Burp', 'That blew every moth out of the room.')) return void (s.moths = []);
	if (s.help.once('Toughness', 'Tough wool. Not a scratch.')) return gone();
	gone();
	s.missed += 1;
	s.holes += 1;
	loseLife(s);
	if (s.help.is('Second Wind'))
		for (const x of s.moths) {
			x.dive = false;
			x.stay = Math.max(0, x.stay) + 2;
		}
	s.tell('bite', { x: m.x, y: m.y });
	if (s.lives <= 0) s.ending = 1.2;
}

export function update(s, dt) {
	if (s.state !== 'running') return;
	const { help, held, aim } = s;
	const world = dt * help.slow();
	s.t += dt;
	s.pause = Math.max(0, s.pause - dt);
	s.ready = Math.max(0, s.ready - dt);
	s.dark = Math.max(0, s.dark - dt);
	if (s.ending) {
		s.ending -= dt;
		if (s.ending > 0) return;
		s.ending = 0;
		s.state = 'over';
		s.tell('over');
		return;
	}

	const step = AIM_SPEED * help.speed() * dt;
	aimAt(s, aim.x + (Number(held.has('right')) - Number(held.has('left'))) * step, aim.y + (Number(held.has('down')) - Number(held.has('up'))) * step);

	for (const m of [...s.moths]) {
		m.stay -= world;
		if (m.stay <= 0 && !m.dive) {
			m.dive = true;
			m.to = SWEATER.x + (s.rand() * 2 - 1) * 20;
			s.tell('dive');
		}
		if (m.dive) {
			// Straight for the wool.
			const d = { x: m.to - m.x, y: SWEATER.y - m.y };
			const far = Math.hypot(d.x, d.y);
			const v = MOTHS[m.kind].speed * m.fast * 1.15;
			m.vx = (d.x / (far || 1)) * v;
			m.vy = (d.y / (far || 1)) * v;
			if (far <= v * world + 2) {
				bite(s, m);
				if (s.ending) return;
				continue;
			}
		} else if ((m.turn -= world) <= 0) turn(s, m);
		m.x += m.vx * world;
		m.y += m.vy * world;
		if (m.dive) continue;
		if (m.x < AIR.left || m.x > AIR.right) m.vx = Math.abs(m.vx) * (m.x < AIR.left ? 1 : -1);
		if (m.y < AIR.top || m.y > AIR.bottom) m.vy = Math.abs(m.vy) * (m.y < AIR.top ? 1 : -1);
		m.x = Math.max(AIR.left, Math.min(AIR.right, m.x));
		m.y = Math.max(AIR.top, Math.min(AIR.bottom, m.y));
	}
	if (s.firefly) {
		const f = s.firefly;
		f.t += world;
		f.x += f.vx * world;
		f.y += Math.sin(f.t * 2.4) * 16 * world;
		if (f.x < -6 || f.x > W + 6) s.firefly = null;
	}

	if (s.moths.length) return;
	if (s.toCome > 0 || doomed(s)) {
		s.wait -= world;
		if (s.wait > 0) return;
		s.wait = 0.7;
		return nextGroup(s);
	}
	// Morning.
	if (!s.missed) {
		addPoints(s, 500);
		if (s.lives < s.most) {
			s.lives += 1;
			s.holes = Math.max(0, s.holes - 1);
		}
	}
	if (s.level === 'hard' && s.n === WIN_NIGHT) {
		s.won = true;
		s.state = 'over';
		s.tell('over');
		return;
	}
	const clean = !s.missed;
	nextNight(s);
	s.tell('cleared', { clean });
}
