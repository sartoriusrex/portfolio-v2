import { drawPaddle } from './golden-paddle.js';
import { drawSlowBadge } from './slow-mark.js';
import { retroGame, tone, tune } from './retro-game.js';
import { drawNumber } from './moonlit-larder-art.js';
import { H, newRun, RADIUS, sneeze, update, W, WIN_ROOM } from './cosmic-dustbunny-rules.js';
import { drawBunny, drawButton, drawSock, drawVacuum, STRIPES } from './cosmic-dustbunny-art.js';

/*
	Dust Bunnies: a small vacuum cleaner in a room without walls. What it hits falls apart into
	smaller bunnies. It has no side of the die: it stands on the console's shelf
	(woodgrain-channel-three).

	- The rules and the levels: cosmic-dustbunny-rules.js (tested by scripts/bunnies-test.mjs).
	- The pictures: cosmic-dustbunny-art.js. Everything around the game: retro-game.js.
*/

const sounds = {
	shot: () => tone(880, 0.07, { to: 330, vol: 0.05 }),
	burst: () => tone(170, 0.16, { to: 55, type: 'triangle', vol: 0.2 }),
	sock: () => tune([523, 415, 523, 415], 0.12, 0.1, { vol: 0.05 }),
	button: () => tone(300, 0.08, { to: 420, vol: 0.05 }),
	caughtSock: () => tune([659, 880, 1175], 0.07, 0.1),
	sneeze: () => {
		tone(500, 0.12, { to: 900, type: 'sawtooth', vol: 0.05 });
		tone(1200, 0.2, { to: 200, type: 'sawtooth', at: 0.14, vol: 0.08 });
	},
	bat: () => tone(1400, 0.12, { to: 700, type: 'triangle', vol: 0.16 }),
	life: () => tune([523, 659, 784, 1047], 0.08, 0.1, { vol: 0.1 }),
	caught: () => tone(320, 0.9, { to: 40, type: 'sawtooth', vol: 0.13 }),
	cleared: () => tune([392, 494, 587, 784], 0.09, 0.12, { vol: 0.1 }),
};

const fluffs = (s, x, y, n, colors) => {
	for (let i = 0; i < n; i++) {
		const a = Math.random() * Math.PI * 2;
		const v = 15 + Math.random() * 45;
		s.fluff.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, left: 0.3 + Math.random() * 0.5, color: colors[i % colors.length] });
	}
};
/** What just happened: fluff, numbers, and what a screen reader says. */
function tell(what, x, s) {
	if (what === 'burst') fluffs(s, x.x, x.y, 5 * x.size, STRIPES[(s.n - 1) % STRIPES.length]);
	if (what === 'caught') {
		fluffs(s, x.x, x.y, 24, ['#ff4f4f', '#ffffff', '#b8c0d8']);
		return `Clogged! ${s.lives > 0 ? `Lives left: ${s.lives}.` : ''}`;
	}
	if (what === 'sneeze') fluffs(s, x.x, x.y, 12, ['#8fe8ff', '#ffffff']);
	if (what === 'caughtSock') {
		s.pops.push({ x: x.x, y: x.y, n: x.n, left: 0.9 });
		fluffs(s, x.x, x.y, 10, ['#39d98a', '#f4efdc']);
		return `You found the lost sock. ${x.n} points.`;
	}
	if (what === 'cleared') return `Room ${s.n}. ${Math.round(s.score)} points so far.`;
	if (what === 'life') return 'An extra life!';
	if (what === 'bat') return 'The Golden Paddle bats it away. Once per room.';
}

// ---------- drawing ----------

/** Draws it again on the other side when it sticks out over an edge. */
function around(x, y, r, draw) {
	for (const dx of x < r ? [0, W] : x > W - r ? [0, -W] : [0]) for (const dy of y < r ? [0, H] : y > H - r ? [0, -H] : [0]) draw(x + dx, y + dy);
}

/** @param {CanvasRenderingContext2D} g */
function draw(g, s, { running, time, still, slow }) {
	g.fillStyle = '#0a0714';
	g.fillRect(0, 0, W, H);
	// Dust that doesn't matter.
	for (let i = 0; i < 46; i++) {
		g.fillStyle = i % 4 ? '#2c2545' : '#574a80';
		g.fillRect((i * 97 + s.n * 31) % W, (i * 61 + s.n * 17) % H, 1, 1);
	}
	const { ship } = s;
	const alive = s.caught <= 0 && s.state === 'running';
	if (running && alive && s.help.is('Sharp Eyes')) {
		g.fillStyle = '#6b8f9c';
		for (let i = 12; i < 145; i += 6) g.fillRect(Math.round((ship.x + Math.cos(ship.a) * i + 2 * W) % W), Math.round((ship.y + Math.sin(ship.a) * i + 2 * H) % H), 1, 1);
	}
	s.bunnies.forEach((b, i) => around(b.x, b.y, RADIUS[b.size] * 2, (x, y) => drawBunny(g, b, x, y, s.n, still ? 0 : Math.round(Math.abs(Math.sin(time * 3 + i)) * -2))));
	if (s.sock) drawSock(g, s.sock.x, s.sock.y + (still ? 0 : Math.round(Math.sin(time * 6))), { small: s.sock.small, left: s.sock.vx < 0 });
	for (const b of s.buttons) drawButton(g, b.x, b.y);
	g.fillStyle = '#c8f6ff';
	const size = s.help.is('Big Gulp') ? 5 : 2;
	for (const p of s.shots) g.fillRect(Math.round(p.x - size / 2), Math.round(p.y - size / 2), size, size);
	for (const f of s.fluff) {
		g.fillStyle = f.color;
		g.fillRect(Math.round(f.x), Math.round(f.y), 2, 2);
	}
	if (alive && !(s.safe > 0 && !still && Math.floor(s.safe * 5) % 2)) around(ship.x, ship.y, 9, (x, y) => drawVacuum(g, x, y, ship.a, { push: ship.push && (still || Math.floor(time * 12) % 2 === 0), gold: s.help.deus() }));
	if (alive && (s.safe > 0 || s.help.safe())) {
		// The bubble that keeps the dust out.
		g.fillStyle = '#8fe8ff';
		for (let i = 0; i < 16; i++) g.fillRect(Math.round(ship.x + Math.cos((i / 8) * Math.PI) * 12), Math.round(ship.y + Math.sin((i / 8) * Math.PI) * 12), 1, 1);
	}
	for (const p of s.pops) drawNumber(g, p.n, p.x, Math.round(p.y - (still ? 0 : (0.9 - p.left) * 12)), '#ffffff');
	if (s.paddle && !s.batted) drawPaddle(g, 3, 3);
	if (slow) drawSlowBadge(g, 14, 4);
	if (running && s.ready > 0) {
		g.fillStyle = '#ffd84a';
		g.font = '22px VT323, monospace';
		g.textAlign = 'center';
		g.textBaseline = 'middle';
		g.fillText(`Room ${s.n}`, W / 2, 24);
	}
}

const move = (list, dt) => {
	for (const f of list) {
		f.left -= dt;
		f.x += (f.vx ?? 0) * dt;
		f.y += (f.vy ?? 0) * dt;
	}
	return list.filter((f) => f.left > 0);
};

retroGame({
	slug: 'cosmic-dustbunny-roundup',
	newRun: (level, o) => Object.assign(newRun(level, o), { pops: [], fluff: [] }),
	update(s, dt) {
		update(s, dt);
		s.pops = move(s.pops, dt);
		s.fluff = move(s.fluff, dt);
	},
	draw,
	moving(s, keep) {
		keep(s.ship, 'x', 'y', 'a');
		for (const list of [s.bunnies, s.shots, s.buttons, s.fluff, s.sock ? [s.sock] : []]) for (const o of list) keep(o, 'x', 'y');
	},
	stats: (s, level) => ({ room: level === 'hard' ? `${s.n} of ${WIN_ROOM}` : String(s.n) }),
	sounds,
	tell,
	keys: { arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right', arrowup: 'up', w: 'up', ' ': 'fire', arrowdown: 'sneeze', s: 'sneeze' },
	press: (s, key) => key === 'sneeze' && sneeze(s),
	hello: (s) => `Go! Room 1. Turn with left and right, fly with up, shoot with Space, sneeze with down.${s.paddle ? ' The Golden Paddle bats away one hit per room.' : ''}`,
	title: (s) => (s.won ? 'Spotless!' : 'Bag full'),
	reached: (s) => `room ${s.n}`,
	share: (points, s) => `I vacuumed up ${points} of space fluff in Dust Bunnies 🐰🧹 (room ${s.n}). They are already growing back. Your turn.`,
	goat: 'Not one speck of dust left. The Goat wipes his hooves before he comes in.',
	drank: (buff, s) => buff === 'Luck' && s.bunnies.forEach((b) => (b.gold ||= Math.random() < 0.25)),
	debug: {
		/** Leaves one small bunny in front of the nose. */
		almost: (s) => (s.bunnies = [{ size: 1, x: s.ship.x + Math.cos(s.ship.a) * 40, y: s.ship.y + Math.sin(s.ship.a) * 40, vx: 0, vy: 0, kind: 0 }]),
		sock: (s) => (s.sockIn = 0),
	},
});
