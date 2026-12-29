import { drawPaddle } from './golden-paddle.js';
import { drawSlowBadge } from './slow-mark.js';
import { retroGame, tone, tune } from './retro-game.js';
import { drawNumber } from './moonlit-larder-art.js';
import { COLS, eggsOf, FUSE, GRASS, HAY, newRun, POST, press, reachOf, ROWS, update, WIN_YARD } from './grumpy-henhouse-rules.js';
import { drawEgg, drawFoe, drawGift, drawGrass, drawHatch, drawHay, drawHen, drawPost, drawStink } from './grumpy-henhouse-art.js';

/*
	Rotten Eggs: a hen lays eggs that burst into a cross of stink. It clears hay, and drives away
	weasels, foxes and badgers. Then find the hatch. It has no side of the die: it is one of the
	cartridges next to the gray box (dusty-cartridge-breath).

	- The rules and the levels: grumpy-henhouse-rules.js (tested by scripts/eggs-test.mjs).
	- The pictures: grumpy-henhouse-art.js. Everything around the game: retro-game.js.
*/

const T = 16;
const TOP = 16; // the bar
const W = COLS * T;
const mid = (/** @type {number} */ v) => v * T + T / 2;

const sounds = {
	lay: () => tone(520, 0.12, { to: 260, type: 'triangle', vol: 0.14 }),
	burst: () => {
		tone(150, 0.35, { to: 45, type: 'sawtooth', vol: 0.13 });
		tone(90, 0.3, { to: 60, type: 'square', vol: 0.06, at: 0.05 });
	},
	foe: () => tune([660, 880], 0.07, 0.1, { at: 0.08, vol: 0.09 }),
	gift: () => tune([523, 784, 1047], 0.06, 0.09, { vol: 0.09 }),
	open: () => tune([392, 523, 659, 784], 0.09, 0.14, { type: 'triangle', vol: 0.15, at: 0.2 }),
	caught: () => tune([900, 700, 900, 600, 400, 250], 0.08, 0.1, { type: 'triangle', vol: 0.16 }),
	yard: () => tune([523, 659, 784, 659, 784, 1047], 0.1, 0.13, { vol: 0.1 }),
	late: () => tone(300, 0.5, { to: 620, type: 'sawtooth', vol: 0.08 }),
	bat: () => tone(1400, 0.12, { to: 700, type: 'triangle', vol: 0.16 }),
	burp: () => tone(140, 0.45, { to: 60, type: 'sawtooth', vol: 0.14 }),
	life: () => tune([523, 659, 784, 1047], 0.08, 0.1, { vol: 0.1 }),
};

const foes = (/** @type {number} */ n) => (n === 1 ? '1 of them is left' : `${n} of them are left`);
/** Straw and feathers, numbers, and what a screen reader says. */
function tell(what, x, s) {
	const bits = (/** @type {number} */ px, py, colors, n) => {
		for (let i = 0; i < n; i++) s.bits.push({ x: px, y: py, vx: (Math.random() - 0.5) * 90, vy: -20 - Math.random() * 60, left: 0.4 + Math.random() * 0.4, color: colors[i % colors.length] });
	};
	if (what === 'burst') bits(mid(x.i % COLS), mid(Math.floor(x.i / COLS)), x.hay ? ['#f4d070', '#e0b040', '#c08c2c'] : ['#d0f07a', '#8ac83a'], 8 + x.hay * 4);
	if (what === 'foe') {
		s.pops.push({ x: mid(x.x), y: mid(x.y), n: x.n, left: 1.1 });
		s.gone.push({ kind: x.kind, x: mid(x.x), y: mid(x.y), left: 0.7 });
		return `A ${x.kind} runs away: ${x.n} points. ${s.foes.length ? `${foes(s.foes.length)}.` : ''}`;
	}
	if (what === 'open') return s.map[s.hatch] === GRASS ? 'That was the last one. The hatch is open!' : 'That was the last one. The hatch is open, under the hay that shakes.';
	if (what === 'gift') return { eggs: `One more egg at a time: ${s.eggsMost}.`, reach: `More stink: ${s.reach} tiles.`, fast: 'New boots: you are faster.' }[x];
	if (what === 'hatch') return s.open ? 'There is the hatch!' : 'A hatch! It opens when nobody is left.';
	if (what === 'caught') {
		bits(mid(s.hen.x), mid(s.hen.y), ['#fffaf0', '#d8ccc0'], 14);
		const why = x.by === 'stink' ? 'Your own egg got you.' : `A ${x.by} got you.`;
		return x.free ? `${why} You can’t lose, but now there is one more of them.` : `${why} ${s.lives > 0 ? `Lives left: ${s.lives}.` : ''}`;
	}
	if (what === 'yard') return `Out of yard ${s.n}! ${x} extra points.`;
	if (what === 'next') return `Yard ${s.n}. ${foes(s.foes.length)}.`;
	if (what === 'late') return 'It is getting late: one more fox.';
	if (what === 'bat') return 'The Golden Paddle saves you. Once per yard.';
	if (what === 'life') return 'An extra life!';
}

/** @param {CanvasRenderingContext2D} g */
function draw(g, s, { running, time, still, slow }) {
	g.fillStyle = '#18202c';
	g.fillRect(0, 0, W, TOP);
	g.save();
	g.translate(0, TOP);
	g.beginPath();
	g.rect(0, 0, W, ROWS * T);
	g.clip();
	const eyes = s.help.is('Sharp Eyes') || s.help.deus();
	s.map.forEach((t, i) => {
		const [x, y] = [(i % COLS) * T, Math.floor(i / COLS) * T];
		drawGrass(g, x, y, i);
		if (t === GRASS && i === s.hatch) drawHatch(g, x, y, s.open);
		if (t === GRASS && s.goods.has(i)) drawGift(g, s.goods.get(i), x + 8, y + 8 + (still ? 0 : Math.round(Math.sin(time * 4 + i))));
		if (t === POST) drawPost(g, x, y);
		if (t === HAY) {
			const here = i === s.hatch && (s.open || eyes);
			drawHay(g, x + (here && s.open && !still ? Math.round(Math.sin(time * 22)) : 0), y, i);
			if (here) {
				g.strokeStyle = '#fff700';
				g.lineWidth = 1;
				g.strokeRect(x + 1.5, y + 1.5, 13, 13);
			}
		}
	});
	for (const e of s.eggs) {
		const k = 1 - e.left / FUSE;
		drawEgg(g, mid(e.i % COLS), mid(Math.floor(e.i / COLS)) + 1, k, still ? 0 : Math.sin(time * (8 + k * 30)) * k * 1.6);
	}
	for (const x of s.stink) drawStink(g, mid(x.i % COLS), mid(Math.floor(x.i / COLS)), x.left / 0.45, x.i);
	const step = (/** @type {number} */ k) => (still ? 0 : Math.floor(time * 8 + k) % 2);
	s.foes.forEach((f, k) => drawFoe(g, f.kind, mid(f.x), mid(f.y), { left: f.left, step: step(k) }));
	for (const f of s.gone) {
		// Up and away, holding its nose.
		g.globalAlpha = Math.max(0, f.left / 0.7);
		drawFoe(g, f.kind, f.x, f.y - (still ? 0 : (0.7 - f.left) * 26), { left: f.left % 0.2 < 0.1 });
		g.globalAlpha = 1;
	}
	const { hen } = s;
	if (hen.dir === 'left' || hen.dir === 'right') s.left0 = hen.dir === 'left';
	const blink = s.safe > 0 && running && !still && Math.floor(time * 10) % 2 === 0;
	if (s.phase === 'hit') {
		const k = still ? 0 : Math.sin(Math.min(1, (1.3 - s.wait) / 1.3) * Math.PI) * 26;
		drawHen(g, mid(hen.x), mid(hen.y) - k, { left: Math.floor(time * 12) % 2 === 0 && !still, sad: true });
	} else if (!blink) drawHen(g, mid(hen.x), mid(hen.y) - 1, { left: s.left0, step: hen.walks ? step(0) : 0, gold: s.help.deus() });
	if (still && s.safe > 0 && running) {
		g.strokeStyle = '#ffffff';
		g.strokeRect(mid(hen.x) - 8.5, mid(hen.y) - 9.5, 17, 17);
	}
	for (const b of s.bits) {
		g.fillStyle = b.color;
		g.fillRect(Math.round(b.x), Math.round(b.y), 2, 1);
	}
	for (const p of s.pops) {
		const y = Math.max(2, Math.round(p.y - 8 - (still ? 0 : (1.1 - p.left) * 12)));
		drawNumber(g, p.n, p.x + 1, y + 1, '#18202c', 2);
		drawNumber(g, p.n, p.x, y, '#ffffff', 2);
	}
	g.restore();

	// The bar: who is left, eggs at a time, how far they stink, the clock.
	drawFoe(g, 'weasel', 10, 7);
	drawNumber(g, s.foes.length, 26, 3, '#ffffff', 2);
	drawEgg(g, 72, 8, 0);
	drawNumber(g, Math.max(0, eggsOf(s) - s.eggs.length), 86, 3, '#ffffff', 2);
	drawStink(g, 116, 8, 0, 1);
	drawNumber(g, Math.min(15, reachOf(s)), 134, 3, '#d0f07a', 2);
	if (s.level !== 'impossible') {
		const sec = Math.max(0, Math.ceil(s.left));
		drawNumber(g, sec, W - 18, 3, sec <= 20 && !s.open ? '#ff8a7a' : '#ffe28a', 2);
	}
	if (!running) return;
	if (s.paddle && !s.batted) drawPaddle(g, 158, 0);
	if (slow) drawSlowBadge(g, 178, 2);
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
	slug: 'grumpy-henhouse-fizz',
	newRun: (level, o) => Object.assign(newRun(level, o), { pops: [], bits: [], gone: [], left0: false }),
	update(s, dt) {
		update(s, dt);
		for (const k of ['pops', 'bits', 'gone']) s[k] = fall(s[k], dt);
	},
	draw,
	stats: (s, level) => ({ yard: level === 'hard' ? `${s.n} of ${WIN_YARD}` : String(s.n) }),
	sounds,
	tell,
	keys: { arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down', arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right', ' ': 'fire' },
	press,
	swipes: true,
	tap: 'fire',
	// Sitting in a corner isn't worth gold.
	worth: (s) => s.beaten > 0,
	hello: (s) => `Go! Yard 1. ${foes(s.foes.length)}. The arrow keys walk, Space lays an egg. Then run.${s.paddle ? ' The Golden Paddle saves you once per yard.' : ''}`,
	title: (s) => (s.won ? 'Queen of the yard!' : 'Plucked'),
	reached: (s) => `yard ${s.n}`,
	share: (points, s) => `I stank ${s.beaten} ${s.beaten === 1 ? 'animal' : 'animals'} out of the farmyard for ${points} 🐔🥚 in Rotten Eggs (yard ${s.n}). Hold your nose. Your turn.`,
	goat: 'Three yards, and the smell will never go away. The Goat says it has smelled worse. The Goat was the reason.',
	debug: {
		/** Nobody left, and the hatch is next to the hen. */
		almost(s) {
			s.foes = [];
			s.open = true;
			s.hatch = 2;
			s.map[1] = s.map[2] = GRASS;
		},
	},
});
