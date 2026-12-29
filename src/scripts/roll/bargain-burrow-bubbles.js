import { drawPaddle } from './golden-paddle.js';
import { drawSlowBadge } from './slow-mark.js';
import { retroGame, tone, tune } from './retro-game.js';
import { drawNumber } from './moonlit-larder-art.js';
import { clip, COLS, DIRS, FIRE, fireFar, newRun, press, ROWS, update, where, WIN_GARDEN } from './bargain-burrow-rules.js';
import { drawBubble, drawBump, drawCarrot, drawEarth, drawFire, drawMash, drawMole, drawPest, drawPotato, drawPuff, drawTop, drawTrench, drawTunnel, frame } from './bargain-burrow-art.js';

/*
	Dirt Cheap: a mole bought a garden, and there are slugs and chili beetles in it. It digs, blows
	soap bubbles around them, and lets potatoes fall on them. It has no side of the die: it is a
	cabinet in the arcade (sticky-carpet-tokens).

	- The rules and the levels: bargain-burrow-rules.js (tested by scripts/mole-test.mjs).
	- The pictures: bargain-burrow-art.js. Everything around the game: retro-game.js.
*/

const T = 16;
const TOP = 16; // the bar
const W = COLS * T;
const mid = (/** @type {number} */ v) => v * T + T / 2;

const sounds = {
	dig: () => tone(110 + Math.random() * 40, 0.05, { type: 'triangle', vol: 0.1 }),
	puff: () => tone(500, 0.1, { to: 760, type: 'sine', vol: 0.09 }),
	hit: () => tone(620, 0.14, { to: 1040, type: 'sine', vol: 0.16 }),
	gone: () => tune([784, 1047, 1319], 0.06, 0.1, { type: 'triangle', vol: 0.15 }),
	wobble: () => tune([200, 170, 200, 170], 0.1, 0.07, { vol: 0.06 }),
	land: () => tone(120, 0.3, { to: 45, type: 'sawtooth', vol: 0.14 }),
	warn: () => tone(240, 0.5, { to: 520, type: 'sawtooth', vol: 0.05 }),
	grows: () => tune([659, 880], 0.08, 0.1, { vol: 0.07 }),
	carrot: () => tune([523, 784, 1047], 0.06, 0.09, { vol: 0.09 }),
	garden: () => tune([523, 659, 784, 659, 784, 1047, 1319], 0.1, 0.13, { vol: 0.1 }),
	late: () => tune([440, 440, 440], 0.12, 0.08, { vol: 0.07 }),
	away: () => tune([660, 520, 400], 0.08, 0.1, { vol: 0.08 }),
	caught: () => tune([700, 520, 390, 260], 0.09, 0.12, { type: 'triangle', vol: 0.16 }),
	bat: () => tone(1400, 0.12, { to: 700, type: 'triangle', vol: 0.16 }),
	burp: () => tone(140, 0.45, { to: 60, type: 'sawtooth', vol: 0.14 }),
	clip: () => tune([262, 392, 523, 784], 0.05, 0.1, { type: 'triangle', vol: 0.14 }),
	life: () => tune([523, 659, 784, 1047], 0.08, 0.1, { vol: 0.1 }),
};

const WHY = { slug: 'A slug got you.', beetle: 'A beetle got you.', fire: 'That beetle ate too many chilies.', potato: 'You were under the potato.' };
const NAME = { slug: 'slug', beetle: 'chili beetle' };
const left = (/** @type {number} */ n) => (n === 1 ? 'One of them is left.' : `${n} of them are left.`);

/** Crumbs and stars, numbers, and what a screen reader says. */
function tell(what, x, s) {
	const at = where(s.hero);
	const bits = (px, py, colors, n) => {
		for (let i = 0; i < n; i++) s.bits.push({ x: px, y: py, vx: (Math.random() - 0.5) * 80, vy: -20 - Math.random() * 50, left: 0.3 + Math.random() * 0.4, color: colors[i % colors.length] });
	};
	if (what === 'dig') bits(mid(at.x) + DIRS[s.hero.dir][0] * 6, mid(at.y) + DIRS[s.hero.dir][1] * 6, ['#e4aa5c', '#9c5424'], 3);
	if (what === 'gone') {
		s.pops.push({ x: mid(x.x), y: mid(x.y), n: x.n, left: 1.1 });
		s.gone.push({ kind: x.foe.kind, x: mid(x.x), y: mid(x.y), left: 1.4 });
		return `A ${NAME[x.foe.kind]} floats away: ${x.n} points. ${s.foes.length ? left(s.foes.length) : ''}`;
	}
	if (what === 'land') {
		bits(mid(x.x), mid(x.y), ['#fff0c0', '#e0b870'], 10);
		if (!x.many) return;
		s.pops.push({ x: mid(x.x), y: mid(x.y) - 6, n: x.n, left: 1.4 });
		return `Mashed! ${x.many === 1 ? 'One' : x.many} under one potato: ${x.n.toLocaleString('en-US')} points. ${s.foes.length ? left(s.foes.length) : ''}`;
	}
	if (what === 'wobble') return 'A potato wobbles.';
	if (what === 'warn') return 'A beetle gets hot cheeks.';
	if (what === 'grows') return 'A golden carrot, in the middle of the garden.';
	if (what === 'carrot') {
		s.pops.push({ x: mid(at.x), y: mid(at.y), n: x, left: 1.1 });
		return `A golden carrot: ${x} points.`;
	}
	if (what === 'caught') {
		bits(mid(at.x), mid(at.y), ['#ffffff', '#ffd84a'], 14);
		if (x.free) return `${WHY[x.by]} You can’t lose${x.back ? `, but a ${NAME[x.back.kind]} moves back in.` : '.'}`;
		return `${WHY[x.by]} ${s.lives > 0 ? `Lives left: ${s.lives}.` : ''}`;
	}
	if (what === 'garden') return `Garden ${s.n} is yours! 500 extra points.`;
	if (what === 'next') return `Garden ${s.n}. ${left(s.foes.length)}`;
	if (what === 'late') return 'It is getting late. They are in a hurry.';
	if (what === 'flees') return 'The last one wants to leave. Catch it!';
	if (what === 'away') return 'It got away.';
	if (what === 'bat') return 'The Golden Paddle saves you. Once per garden.';
	if (what === 'clip') return 'For 10 seconds you run through the earth, and through everybody in it.';
	if (what === 'life') return 'An extra life!';
}

/** @param {CanvasRenderingContext2D} g */
function draw(g, s, { running, time, still, slow }) {
	const { hero, help } = s;
	const at = where(hero);
	const [x, y] = [mid(at.x), mid(at.y)];
	const step = (/** @type {number} */ k) => (still ? 0 : Math.floor(time * 7 + k) % 2);
	const eyes = help.is('Sharp Eyes') || help.deus();
	g.fillStyle = '#181020';
	g.fillRect(0, 0, W, TOP);
	g.save();
	g.translate(0, TOP);
	g.beginPath();
	g.rect(0, 0, W, ROWS * T);
	g.clip();
	for (let cy = 1; cy < ROWS; cy++) for (let cx = 0; cx < COLS; cx++) drawEarth(g, cx, cy);
	for (let cy = 1; cy < ROWS; cy++) for (let cx = 0; cx < COLS; cx++) if (s.dug[cy][cx]) drawTunnel(g, cx, cy, s.east[cy][cx], s.south[cy]?.[cx]);
	if (hero.step) drawTrench(g, mid(hero.x), mid(hero.y), x, y);
	drawTop(g, W);
	// Where the grass has a hole.
	for (let cx = 0; cx < COLS; cx++) if (s.south[0][cx]) drawTrench(g, mid(cx), 21, mid(cx), 23);

	for (const p of s.potatoes) {
		const shake = p.state === 'wobbles' && !still ? Math.round(Math.sin(time * 34)) : 0;
		if (p.state === 'broken') drawMash(g, p.x * T, p.y * T, p.t / 0.8);
		else drawPotato(g, p.x * T + shake, (p.y + (p.state === 'falls' ? p.off : 0)) * T);
		if (p.state === 'wobbles' && still) frame(g, p.x * T, p.y * T, '#fff700');
	}
	if (s.carrot && (still || s.carrot.left > 3 || Math.floor(time * 6) % 2)) drawCarrot(g, mid(s.carrot.x), mid(s.carrot.y));

	s.foes.forEach((f, k) => {
		const w = where(f);
		const [fx, fy] = [mid(w.x), mid(w.y)];
		if (f.last === 'left' || f.last === 'right') f.left = f.last === 'left';
		// In the earth, only its eyes show.
		if (!s.dug[Math.round(w.y)]?.[Math.round(w.x)]) drawBump(g, f.kind, fx, fy, step(k), eyes);
		else {
			const hot = f.fire && f.fire.t < FIRE.warn;
			drawPest(g, f.kind, fx, fy, { left: f.fire ? f.fire.dir === 'left' : f.left, step: f.air ? 0 : step(k), hot: hot && (still || Math.floor(time * 12) % 2 === 0) });
			if (eyes && f.mode === 'tunnel' && f.sneakIn < 2 && !f.air) frame(g, fx - 8, fy - 8);
		}
		if (f.air) drawBubble(g, fx, fy, 5 + f.air * 2.4);
		const far = fireFar(s, f);
		if (far) drawFire(g, fx, fy, f.fire.dir === 'left' ? -1 : 1, far * T + 4, step(k));
	});
	if (s.puff) drawPuff(g, x, y, DIRS[s.puff.dir], s.puff.len * T);

	const blink = (s.safe > 0 || s.clip > 0) && running && !still && Math.floor(time * 10) % 2 === 0;
	if (s.phase === 'hit') drawMole(g, 'down', x, y, { flat: s.by === 'potato', pale: true });
	else if (!blink || s.clip > 0) drawMole(g, hero.dir, x, y, { step: hero.step ? step(0) : 0, gold: help.deus(), pale: s.clip > 0 && blink });
	if (still && (s.safe > 0 || s.clip > 0) && running) frame(g, x - 8, y - 8, '#ffffff');

	for (const f of s.gone) {
		// Up, through the earth, and away.
		const fy = f.y - (still ? 0 : (1.4 - f.left) * 60);
		g.globalAlpha = Math.max(0, Math.min(1, f.left));
		drawPest(g, f.kind, f.x, fy);
		drawBubble(g, f.x, fy, 14);
		g.globalAlpha = 1;
	}
	for (const b of s.bits) {
		g.fillStyle = b.color;
		g.fillRect(Math.round(b.x), Math.round(b.y), 2, 2);
	}
	for (const p of s.pops) {
		const px = Math.max(18, Math.min(W - 18, p.x));
		const py = Math.max(2, Math.round(p.y - 8 - (still ? 0 : (1.1 - p.left) * 12)));
		drawNumber(g, p.n, px + 1, py + 1, '#181020', 2);
		drawNumber(g, p.n, px, py, '#ffffff', 2);
	}
	g.restore();

	// The bar: who is left, and what helps right now.
	['slug', 'beetle'].forEach((kind, i) => {
		drawPest(g, kind, 12 + i * 44, 6);
		drawNumber(g, s.foes.filter((f) => f.kind === kind).length, 29 + i * 44, 3, '#ffffff', 2);
	});
	if (s.clip > 0) {
		drawMole(g, 'right', 106, 8);
		drawNumber(g, Math.ceil(s.clip), 124, 3, '#ffd84a', 2);
	}
	if (!running) return;
	if (s.paddle && !s.batted) drawPaddle(g, 150, 1);
	if (slow) drawSlowBadge(g, 178, 3);
}

const fall = (list, dt) => {
	for (const f of list) {
		f.left -= dt;
		if (!f.color) continue;
		f.vy += 170 * dt;
		f.x += f.vx * dt;
		f.y += f.vy * dt;
	}
	return list.filter((f) => f.left > 0);
};

retroGame({
	slug: 'bargain-burrow-bubbles',
	newRun: (level, o) => Object.assign(newRun(level, o), { pops: [], bits: [], gone: [] }),
	update(s, dt) {
		update(s, dt);
		for (const k of ['pops', 'bits', 'gone']) s[k] = fall(s[k], dt);
	},
	draw,
	stats: (s, level) => ({ garden: level === 'hard' ? `${s.n} of ${WIN_GARDEN}` : String(s.n) }),
	sounds,
	tell,
	keys: { arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down', arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right', ' ': 'puff' },
	press,
	swipes: true,
	tap: 'puff',
	codes: { idclip: clip },
	// Sitting in a tunnel isn't worth gold.
	worth: (s) => s.beaten > 0,
	hello: (s) => `Go! Garden 1. ${left(s.foes.length)} The arrow keys dig, Space blows bubbles.${s.paddle ? ' The Golden Paddle saves you once per garden.' : ''}`,
	title: (s) => (s.won ? 'Home sweet hole!' : 'Evicted'),
	reached: (s) => `garden ${s.n}`,
	share: (points, s) => `I threw ${s.beaten} ${s.beaten === 1 ? 'pest' : 'pests'} out of my garden for ${points} 🥔🫧 in Dirt Cheap (garden ${s.n}). No refunds. Your turn.`,
	goat: 'Three gardens, all yours. The Goat was the one who sold them. The Goat also ate the lawn.',
	debug: {
		/** One slug left, right next to the mole. */
		almost(s) {
			const f = s.foes[0];
			s.foes = [Object.assign(f, { kind: 'slug', x: 6, y: 3, step: null, p: 0, air: 3, hold: 99, fire: null })];
			Object.assign(s.hero, { x: 6, y: 5, step: null, p: 0, dir: 'up' });
			s.wait = 0;
		},
	},
});
