// Dust Bunnies, the rules: a flying vacuum cleaner, fluff that falls apart, and a lost sock that
// shoots buttons. No page in here, so scripts/bunnies-test.mjs can play it. The page is
// cosmic-dustbunny-roundup.js.
//
// The room has no walls: whatever leaves on one side comes back on the other.

import { addPoints, DOOM_AT, loseLife, NO_HELP } from './retro-rules.js';

export const W = 256;
export const H = 208;
export const RADIUS = { 1: 5, 2: 9, 3: 15 }; // small, middle, big
const POINTS = { 1: 100, 2: 50, 3: 20 };
const SPEED = { 1: 46, 2: 32, 3: 20 };
const SHIP = 5; // its radius
const TURN = 4.4; // radians per second
const PUSH = 150;
const FASTEST = 150;
const SHOT = { speed: 200, life: 0.72, most: 4, pause: 0.16 };
const SNEEZE_PAUSE = 1.5;

/*
	The levels. bunnies: big ones in the first room (one more per room, up to 9); fast: how fast
	they are, and how much faster per room; sock: seconds between two socks; aim: how far off the
	sock shoots (radians).
*/
export const LEVEL = {
	easy: { lives: 5, bunnies: 2, fast: [0.75, 0.05], sock: 24, aim: 0.7 },
	medium: { lives: 3, bunnies: 3, fast: [1, 0.07], sock: 18, aim: 0.45 },
	hard: { lives: 3, bunnies: 4, fast: [1.2, 0.09], sock: 14, aim: 0.25 },
	impossible: { lives: 1, bunnies: 6, fast: [1.6, 0.1], sock: 8, aim: 0.1 },
};
export const WIN_ROOM = 5; // clearing it on hard wins

const wrap = (e) => {
	e.x = (e.x + W) % W;
	e.y = (e.y + H) % H;
};
/** From a to b the short way, over the edges if need be. */
export function way(a, b) {
	const short = (d, size) => ((((d + size / 2) % size) + size) % size) - size / 2;
	return { x: short(b.x - a.x, W), y: short(b.y - a.y, H) };
}
const apart = (a, b) => {
	const d = way(a, b);
	return Math.hypot(d.x, d.y);
};

/**
 * @param {string} level
 * @param {{ rand?: () => number, help?: typeof NO_HELP, tell?: (what: string, x?: any) => void, held?: Set<string>, lives?: number, paddle?: boolean }} [o]
 */
export function newRun(level, { rand = Math.random, help = NO_HELP, tell = () => {}, held = new Set(), lives = 0, paddle = false } = {}) {
	/** @type {any} */
	const s = {
		level, rand, help, tell, held, paddle,
		t: 0, n: 0, score: 0, lives: Math.max(1, LEVEL[level].lives + lives), extraGiven: false,
		ship: null, bunnies: [], shots: [], buttons: [], sock: null, sockIn: LEVEL[level].sock,
		caught: 0, safe: 0, ready: 0, batted: false, sneeze: 0,
		state: 'running', won: false,
	};
	place(s);
	nextRoom(s);
	return s;
}

export const doomed = (s) => s.level === 'impossible' && s.t >= DOOM_AT;

function place(s) {
	s.ship = { x: W / 2, y: H / 2, vx: 0, vy: 0, a: -Math.PI / 2, pause: 0, push: false };
}

function bunny(s, size, x, y) {
	const a = s.rand() * Math.PI * 2;
	const [fast, more] = LEVEL[s.level].fast;
	const v = SPEED[size] * (0.7 + s.rand() * 0.6) * (fast + more * (s.n - 1));
	s.bunnies.push({ size, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, gold: s.help.is('Luck') && s.rand() < 0.2, kind: Math.floor(s.rand() * 3) });
}

function nextRoom(s) {
	s.n += 1;
	s.batted = false;
	s.ready = 1.2;
	s.shots = [];
	for (let i = 0; i < Math.min(9, LEVEL[s.level].bunnies + s.n - 1); i++) {
		const at = { x: 0, y: 0 };
		do {
			at.x = s.rand() * W;
			at.y = s.rand() * H;
		} while (apart(at, s.ship) < 65);
		bunny(s, 3, at.x, at.y);
	}
}

/** A bunny falls apart. */
function burst(s, b, paid = true) {
	s.bunnies.splice(s.bunnies.indexOf(b), 1);
	if (paid) addPoints(s, POINTS[b.size] * (b.gold ? 2 : 1));
	s.tell('burst', b);
	if (b.size > 1) for (let i = 0; i < 2; i++) bunny(s, b.size - 1, b.x, b.y);
}

/** Sneeze: gone from here, back somewhere else. Nobody knows where. */
export function sneeze(s) {
	if (s.caught > 0 || s.sneeze > 0 || s.state !== 'running') return;
	s.sneeze = SNEEZE_PAUSE;
	s.tell('sneeze', { x: s.ship.x, y: s.ship.y });
	Object.assign(s.ship, { x: s.rand() * W, y: s.rand() * H, vx: 0, vy: 0 });
}

function shoot(s) {
	const { ship } = s;
	if (ship.pause > 0 || s.shots.length >= (s.help.deus() ? 12 : SHOT.most)) return;
	ship.pause = s.help.deus() ? 0.08 : SHOT.pause;
	const c = Math.cos(ship.a);
	const d = Math.sin(ship.a);
	s.shots.push({ x: ship.x + c * 8, y: ship.y + d * 8, vx: c * SHOT.speed + ship.vx * 0.4, vy: d * SHOT.speed + ship.vy * 0.4, left: SHOT.life });
	s.tell('shot');
}

/** Something touched the vacuum cleaner. by: the bunny, the sock or a button */
function hit(s, by) {
	const gone = () => {
		if (s.bunnies.includes(by)) burst(s, by, false);
		else if (by === s.sock) s.sock = null;
		else s.buttons = s.buttons.filter((b) => b !== by);
	};
	if (s.help.safe()) return gone();
	if (s.paddle && !s.batted) {
		s.batted = true;
		s.safe = 1;
		s.tell('bat');
		return gone();
	}
	if (s.help.once('Big Burp', 'That blew the dust away.')) {
		s.safe = 1;
		s.buttons = [];
		for (const b of [...s.bunnies]) if (apart(b, s.ship) < 60) burst(s, b, false);
		return;
	}
	if (s.help.once('Toughness', 'You barely felt that one.')) {
		s.safe = 2;
		return gone();
	}
	gone();
	loseLife(s);
	s.caught = 1.3;
	s.tell('caught', { x: s.ship.x, y: s.ship.y });
}

function moveSock(s, dt) {
	const { sock: every, aim } = LEVEL[s.level];
	if (!s.sock) {
		s.sockIn -= dt * (doomed(s) ? 8 : 1);
		if (s.sockIn > 0) return;
		s.sockIn = every * (0.7 + s.rand() * 0.6);
		const right = s.rand() < 0.5;
		const small = s.n > 1 && s.rand() < 0.5;
		s.sock = { x: right ? 1 : W - 1, y: 20 + s.rand() * (H - 40), vx: (right ? 1 : -1) * (small ? 52 : 38), vy: 0, small, turn: 1, shoot: 1.2, gone: W };
		s.tell('sock');
		return;
	}
	const k = s.sock;
	k.gone -= Math.abs(k.vx) * dt;
	if (k.gone <= 0) return void (s.sock = null); // through to the other side
	k.x += k.vx * dt;
	k.y += k.vy * dt;
	wrap(k);
	if ((k.turn -= dt) <= 0) {
		k.turn = 0.8 + s.rand();
		k.vy = (Math.floor(s.rand() * 3) - 1) * 26;
	}
	if ((k.shoot -= dt) > 0 || s.caught > 0) return;
	k.shoot = doomed(s) ? 0.25 : k.small ? 1.1 : 1.5;
	const d = way(k, s.ship);
	const off = (k.small ? aim : aim * 2) + (s.help.is('Sour Face') ? 0.8 : 0);
	const a = Math.atan2(d.y, d.x) + (s.rand() * 2 - 1) * off;
	s.buttons.push({ x: k.x, y: k.y, vx: Math.cos(a) * 95, vy: Math.sin(a) * 95, left: 1.9 });
	s.tell('button');
}

export function update(s, dt) {
	if (s.state !== 'running') return;
	const { ship, help, held } = s;
	const world = dt * help.slow();
	s.t += dt;
	s.safe = Math.max(0, s.safe - dt);
	s.ready = Math.max(0, s.ready - dt);
	s.sneeze = Math.max(0, s.sneeze - dt);

	// The room goes on, whatever happens to the vacuum cleaner.
	const doom = doomed(s);
	for (const b of s.bunnies) {
		if (doom) {
			// They have had enough.
			const d = way(b, ship);
			const far = Math.hypot(d.x, d.y) || 1;
			b.vx += (d.x / far) * 260 * dt;
			b.vy += (d.y / far) * 260 * dt;
		}
		b.x += b.vx * world;
		b.y += b.vy * world;
		wrap(b);
	}
	moveSock(s, world);
	for (const b of s.buttons) {
		b.x += b.vx * world;
		b.y += b.vy * world;
		b.left -= world;
		wrap(b);
	}
	s.buttons = s.buttons.filter((b) => b.left > 0);

	if (s.caught > 0) {
		s.caught -= dt;
		if (s.caught > 0) return;
		s.caught = 0;
		if (s.lives <= 0) {
			s.state = 'over';
			s.tell('over');
			return;
		}
		place(s);
		s.safe = 2 + (help.is('Second Wind') ? 2 : 0);
		return;
	}

	const quick = help.speed();
	if (held.has('left')) ship.a -= TURN * quick * dt;
	if (held.has('right')) ship.a += TURN * quick * dt;
	ship.push = held.has('up');
	if (ship.push) {
		ship.vx += Math.cos(ship.a) * PUSH * quick * dt;
		ship.vy += Math.sin(ship.a) * PUSH * quick * dt;
	}
	const drag = Math.exp(-0.7 * dt);
	const v = Math.hypot(ship.vx, ship.vy);
	const k = drag * Math.min(1, (FASTEST * quick) / (v || 1));
	ship.vx *= k;
	ship.vy *= k;
	ship.x += ship.vx * dt;
	ship.y += ship.vy * dt;
	wrap(ship);
	ship.pause -= dt;
	if (held.has('fire')) shoot(s);

	const wide = help.is('Big Gulp') ? 5 : 1.5;
	for (const p of s.shots) {
		p.x += p.vx * dt;
		p.y += p.vy * dt;
		p.left -= dt;
		wrap(p);
		const b = s.bunnies.find((x) => apart(x, p) < RADIUS[x.size] + wide);
		if (b) {
			burst(s, b);
			if (!help.deus()) p.left = 0;
		} else if (s.sock && apart(s.sock, p) < (s.sock.small ? 6 : 10) + wide) {
			const n = s.sock.small ? 500 : 200;
			addPoints(s, n);
			s.tell('caughtSock', { x: s.sock.x, y: s.sock.y, n });
			s.sock = null;
			p.left = 0;
		}
	}
	s.shots = s.shots.filter((p) => p.left > 0);

	if (!s.safe) {
		const by = s.bunnies.find((b) => apart(b, ship) < RADIUS[b.size] + SHIP - 2) ?? s.buttons.find((b) => apart(b, ship) < SHIP + 1) ?? (s.sock && apart(s.sock, ship) < (s.sock.small ? 9 : 12) ? s.sock : null);
		if (by) {
			hit(s, by);
			if (s.caught) return;
		}
	}
	if (s.bunnies.length) return;
	if (s.level === 'hard' && s.n === WIN_ROOM) {
		s.won = true;
		s.state = 'over';
		s.tell('over');
		return;
	}
	nextRoom(s);
	s.tell('cleared');
}
