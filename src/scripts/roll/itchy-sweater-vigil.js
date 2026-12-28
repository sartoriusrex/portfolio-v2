import { drawPaddle } from './golden-paddle.js';
import { drawSlowBadge } from './slow-mark.js';
import { retroGame, tone, tune } from './retro-game.js';
import { drawNumber } from './moonlit-larder-art.js';
import { aimAt, DARK, H, newRun, reach, SWEATER, throwSlipper, update, W, WIN_NIGHT } from './itchy-sweater-rules.js';
import { drawGrandma, drawMoth, drawRoom, drawSlipper, drawSweater } from './itchy-sweater-art.js';

/*
	Moth Season: moths, Grandma's favorite sweater, and a pile of slippers. Aimed with the mouse, a
	finger or the arrow keys. It has no side of the die: it stands next to the gray box
	(dusty-cartridge-breath).

	- The rules and the levels: itchy-sweater-rules.js (tested by scripts/moths-test.mjs).
	- The pictures: itchy-sweater-art.js. Everything around the game: retro-game.js.
*/

const sounds = {
	throw: () => tone(260, 0.12, { to: 620, type: 'triangle', vol: 0.12 }),
	hit: () => {
		tone(190, 0.09, { to: 70, vol: 0.12 });
		tone(990, 0.09, { to: 1480, at: 0.05, vol: 0.06 });
	},
	empty: () => tone(130, 0.08, { vol: 0.07 }),
	dive: () => tone(1300, 0.28, { to: 700, type: 'sawtooth', vol: 0.035 }),
	bite: () => tune([150, 110, 150, 90], 0.09, 0.08, { type: 'sawtooth', vol: 0.12 }),
	dark: () => tone(700, 0.5, { to: 60, type: 'triangle', vol: 0.16 }),
	bat: () => tone(1400, 0.12, { to: 700, type: 'triangle', vol: 0.16 }),
	life: () => tune([523, 659, 784, 1047], 0.08, 0.1, { vol: 0.1 }),
	cleared: () => tune([392, 523, 659, 784], 0.1, 0.13, { vol: 0.1 }),
};

/** What just happened: what flies around, how Grandma takes it, and what a screen reader says. */
function tell(what, x, s) {
	const mood = (/** @type {string} */ m, left = 0.9) => (s.mood = { m, left });
	if (what === 'throw') s.flying.push({ ...x, left: 0.16 });
	if (what === 'hit') {
		s.pops.push({ x: x.x, y: x.y, n: x.n, left: 0.8 });
		for (let i = 0; i < 9; i++) {
			const a = Math.random() * Math.PI * 2;
			s.dust.push({ x: x.x, y: x.y, vx: Math.cos(a) * 34, vy: Math.sin(a) * 34, left: 0.3 + Math.random() * 0.4, color: i % 2 ? '#e8d8b8' : '#b98a5a' });
		}
		if (s.mood.m !== 'upset') mood('glad', 0.5);
	}
	if (what === 'bite') {
		for (let i = 0; i < 10; i++) s.dust.push({ x: x.x, y: x.y, vx: (Math.random() - 0.5) * 70, vy: -20 - Math.random() * 40, left: 0.6, color: i % 2 ? '#d8503c' : '#f0c850' });
		mood('upset', 1.3);
		return `A moth ate a hole into the sweater. ${s.lives > 0 ? `Holes it can still take: ${s.lives}.` : ''}`;
	}
	if (what === 'group') return `${s.moths.length} ${s.moths.length === 1 ? 'moth' : 'moths'}.`;
	if (what === 'dark') return 'That was the firefly. Now it is dark.';
	if (what === 'cleared') {
		mood('glad', 1.4);
		return `Night ${s.n}. ${x.clean ? 'Not one bite last night: 500 points, and Grandma mends a hole. ' : ''}${Math.round(s.score)} points so far.`;
	}
	if (what === 'life') return 'An extra life!';
	if (what === 'bat') return 'The Golden Paddle bats the moth away. Once per night.';
}

/** @param {CanvasRenderingContext2D} g */
function draw(g, s, { running, time, still, slow }) {
	drawRoom(g, W, H, s.n);
	drawGrandma(g, 202, H - 58, { mood: s.mood.left > 0 ? s.mood.m : '', breath: still ? 0 : Math.round(Math.sin(time * 1.6)) });
	drawSweater(g, SWEATER.x, SWEATER.y, s.holes);
	if (s.dark) {
		g.fillStyle = `rgba(6, 4, 14, ${Math.min(0.9, s.dark * 1.8, still ? 0.9 : (DARK - s.dark) * 8)})`;
		g.fillRect(0, 0, W, H);
	}
	s.moths.forEach((m, i) => {
		if (s.dark > 0.3) {
			// Only their eyes.
			g.fillStyle = m.dive ? '#ff2a2a' : '#ffe0a0';
			for (const dx of [-1, 1]) g.fillRect(Math.round(m.x) + dx, Math.round(m.y) - 1, 1, 1);
			return;
		}
		if (running && !m.dive && s.help.is('Sharp Eyes')) {
			g.fillStyle = '#8fa8c8';
			for (let k = 0.12; k < Math.min(m.turn, m.stay); k += 0.1) g.fillRect(Math.round(m.x + m.vx * k), Math.round(m.y + m.vy * k), 1, 1);
		}
		drawMoth(g, m.gold ? 'gold' : m.kind, m.x, m.y + (still ? 0 : Math.sin(time * 9 + i) * 1.5), { flap: !still && Math.floor(time * 11 + i) % 2 === 0, hungry: m.dive });
	});
	if (s.firefly) {
		const { x, y } = s.firefly;
		g.fillStyle = 'rgba(214, 255, 120, 0.25)';
		g.fillRect(Math.round(x) - 4, Math.round(y) - 4, 9, 9);
		g.fillStyle = '#3a3020';
		g.fillRect(Math.round(x) - 1, Math.round(y) - 3, 3, 3);
		g.fillStyle = '#e6ff7a';
		g.fillRect(Math.round(x) - 1, Math.round(y), 3, 3);
	}
	for (const d of s.dust) {
		g.fillStyle = d.color;
		g.fillRect(Math.round(d.x), Math.round(d.y), 2, 2);
	}
	for (const f of s.flying) {
		const k = f.left / 0.16; // from the bottom of the screen to there
		drawSlipper(g, f.x + (W / 2 - f.x) * k, f.y + (H + 10 - f.y) * k, { size: 1 + k * 1.6 + (s.help.is('Big Gulp') ? 0.6 : 0), a: still ? 0 : k * 5 });
	}
	for (const p of s.pops) drawNumber(g, p.n, p.x, Math.round(p.y - (still ? 0 : (0.8 - p.left) * 14)), '#ffffff');
	if (!running) return;
	// Slippers left, and the moths still to come.
	if (!s.help.deus()) for (let i = 0; i < Math.min(12, s.slippers); i++) drawSlipper(g, 12 + i * 13, H - 8, { size: 0.8 });
	if (s.paddle && !s.batted) drawPaddle(g, 3, 3);
	if (slow) drawSlowBadge(g, 14, 4);
	if (s.ready > 0) {
		g.fillStyle = '#ffe25a';
		g.font = '22px VT323, monospace';
		g.textAlign = 'center';
		g.textBaseline = 'middle';
		g.fillText(`Night ${s.n}`, W / 2, 96);
	}
	// The cross: red when it would hit.
	const { x, y } = s.aim;
	const on = s.moths.some((m) => Math.hypot(m.x - x, m.y - y) <= reach(s, m));
	g.fillStyle = on && !s.dark ? '#ff4f5e' : '#ffffff';
	for (const [dx, dy, w, h] of [[-8, 0, 5, 1], [4, 0, 5, 1], [0, -8, 1, 5], [0, 4, 1, 5], [0, 0, 1, 1]]) g.fillRect(Math.round(x) + dx, Math.round(y) + dy, w, h);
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
	slug: 'itchy-sweater-vigil',
	newRun: (level, o) => Object.assign(newRun(level, o), { pops: [], dust: [], flying: [], mood: { m: '', left: 0 } }),
	update(s, dt) {
		update(s, dt);
		s.pops = move(s.pops, dt);
		s.dust = move(s.dust, dt);
		s.flying = move(s.flying, dt);
		s.mood.left -= dt;
	},
	draw,
	stats: (s, level) => ({ night: level === 'hard' ? `${s.n} of ${WIN_NIGHT}` : String(s.n) }),
	sounds,
	tell,
	keys: { arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right', arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down', ' ': 'throw' },
	press: (s, key) => key === 'throw' && throwSlipper(s),
	aim(s, x, y, fire) {
		aimAt(s, x, y);
		if (fire) throwSlipper(s);
	},
	hello: (s) => `Go! Night 1. Click or tap a moth to throw a slipper, or aim with the arrow keys and throw with Space.${s.paddle ? ' The Golden Paddle bats away one moth per night.' : ''}`,
	title: (s) => (s.won ? 'Not a moth left!' : 'All holes, no sweater'),
	reached: (s) => `night ${s.n}`,
	share: (points, s) => `I guarded Grandma's sweater for ${points} in Moth Season 🧶🩴 (night ${s.n}). It is itchy, but it is hers. Your turn.`,
	goat: 'The sweater is safe. The Goat asks if he may eat it, then.',
	drank: (buff, s) => buff === 'Luck' && s.moths.forEach((m) => (m.gold ||= Math.random() < 0.25)),
	debug: {
		/** The last moth of this night, in the middle and in no hurry. */
		almost: (s) => Object.assign(s, { toCome: 0, ready: 0, slippers: 3, moths: [{ kind: 'brown', x: W / 2, y: 70, vx: 0, vy: 0, turn: 99, stay: 99, fast: 1, dive: false, to: 0 }] }),
		firefly: (s) => (s.firefly = { x: W / 2, y: 60, vx: 1, t: 0 }),
	},
});
