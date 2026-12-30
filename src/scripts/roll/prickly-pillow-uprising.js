import { drawPaddle } from './golden-paddle.js';
import { drawSlowBadge } from './slow-mark.js';
import { third } from './in-between.js';
import { retroGame, tone, tune } from './retro-game.js';
import { drawNumber } from './moonlit-larder-art.js';
import { H, landing, left, LINE_Y, newRun, PAD_Y, padWide, PH, plough, press, PW, slide, TOP, update, W, WIN_FORT } from './prickly-pillow-rules.js';
import { clothOf, drawCat, drawHog, drawLine, drawPillow, drawThing, drawTrampoline, drawTrunk, drawWall } from './prickly-pillow-art.js';

/*
	Pillow Fort: a rolled-up hedgehog bounces on a trampoline and takes down a fort made of pillows.
	It has no side of the die: it is a cartridge on Channel 3 (woodgrain-channel-three).

	- The rules and the levels: prickly-pillow-rules.js (tested by scripts/fort-test.mjs).
	- The pictures: prickly-pillow-art.js. Everything around the game: retro-game.js.
*/

const BAR = 16;

const sounds = {
	go: () => tone(260, 0.12, { to: 620, type: 'triangle', vol: 0.12 }),
	bounce: () => tone(170, 0.12, { to: 330, type: 'triangle', vol: 0.16 }),
	wall: () => tone(240, 0.03, { type: 'triangle', vol: 0.06 }),
	trunk: () => tone(130, 0.06, { to: 90, vol: 0.07 }),
	firm: () => tone(300, 0.07, { to: 240, type: 'triangle', vol: 0.12 }),
	sticks: () => tone(300, 0.1, { to: 180, type: 'sine', vol: 0.12 }),
	cat: () => tone(560, 0.3, { to: 880, type: 'sawtooth', vol: 0.05 }),
	lost: () => tone(300, 0.2, { to: 140, type: 'triangle', vol: 0.09 }),
	caught: () => tune([520, 390, 290, 200], 0.09, 0.12, { type: 'triangle', vol: 0.16 }),
	fort: () => tune([523, 659, 784, 659, 784, 1047, 1319], 0.1, 0.13, { vol: 0.1 }),
	late: () => tune([440, 440, 440], 0.12, 0.08, { vol: 0.07 }),
	bat: () => tone(1400, 0.12, { to: 700, type: 'triangle', vol: 0.16 }),
	burp: () => tone(140, 0.45, { to: 60, type: 'sawtooth', vol: 0.14 }),
	plough: () => tune([262, 392, 523, 784], 0.05, 0.1, { type: 'sawtooth', vol: 0.08 }),
	life: () => tune([523, 659, 784, 1047], 0.08, 0.1, { vol: 0.1 }),
};

const GIFT = {
	wide: 'A wider trampoline.', twins: 'Two more hedgehogs!', tea: 'Chamomile tea: everybody calms down.',
	honey: 'Honey: the hedgehog sticks. Space or a tap sends it off.', biscuit: 'A biscuit!', iron: 'A hot iron! The trampoline shrinks for a while.',
};
const pillows = (/** @type {number} */ n) => (n === 1 ? 'One pillow' : `${n} pillows`);

/** Feathers, numbers, and what a screen reader says. */
function tell(what, x, s) {
	const feathers = (px, py, n, colors) => {
		for (let i = 0; i < n; i++) s.bits.push({ x: px + (Math.random() - 0.5) * 14, y: py, vx: (Math.random() - 0.5) * 60, vy: -14 - Math.random() * 30, left: 0.5 + Math.random() * 0.7, color: colors[i % colors.length] });
	};
	if (what === 'pop') {
		// Higher up in the fort sounds higher.
		tone(330 * 2 ** (x.row / 7), 0.08, { to: 520 * 2 ** (x.row / 7), type: 'triangle', vol: 0.13 });
		return feathers(x.x, x.y, 6, ['#ffffff', clothOf(x.row)[1], '#ffffff']);
	}
	if (what === 'gift') {
		if (x.what === 'iron') tone(700, 0.35, { to: 120, type: 'sawtooth', vol: 0.09 });
		else tune([523, 784, 1047], 0.06, 0.09, { vol: 0.09 });
		if (x.n) s.pops.push({ x: s.pad.x, y: PAD_Y - 12, n: x.n, left: 1 });
		return GIFT[x.what];
	}
	if (what === 'cat') {
		s.pops.push({ x: x.x, y: x.y, n: x.n, left: 1 });
		return 'You hit the cat. It is fine, and it will remember this.';
	}
	if (what === 'caught') {
		feathers(x.x, H - 6, 8, ['#f4e0c0', '#ffffff']);
		if (x.free) return `The hedgehog fell down. You can’t lose${x.back ? `, but ${x.back === 1 ? 'one pillow is' : `${x.back} pillows are`} back.` : '.'}`;
		return `The hedgehog fell down. ${s.lives > 0 ? `Lives left: ${s.lives}. Space or a tap sends it off.` : ''}`;
	}
	if (what === 'fort') return `Fort ${s.n} is down! 500 extra points.`;
	if (what === 'next') return `Fort ${s.n}. ${pillows(left(s))}. Everything is faster here.`;
	if (what === 'late') return 'It is getting late. The hedgehog is in a hurry.';
	if (what === 'tired') return 'A pillow fell over by itself. No points for that.';
	if (what === 'bat') return 'The Golden Paddle saves the hedgehog. Once per fort.';
	if (what === 'plough') return 'For 10 seconds, no pillow stops the hedgehog.';
	if (what === 'life') return 'An extra life!';
}

/** @param {CanvasRenderingContext2D} g */
function draw(g, s, { running, time, still, slow }) {
	const { help, pad } = s;
	const eyes = help.is('Sharp Eyes') || help.deus();
	const hot = s.plough > 0;
	g.save();
	g.translate(0, BAR);
	g.beginPath();
	g.rect(0, 0, W, H);
	g.clip();
	drawWall(g, W, H, s.n);
	if (s.n > 1) drawLine(g, W, LINE_Y);
	for (const p of s.pillows) {
		const [x, y] = [p.x * PW, TOP + p.y * PH];
		if (p.trunk) drawTrunk(g, x, y);
		else drawPillow(g, x, y, p.row, { firm: p.hits > 1, mark: eyes && Boolean(p.gift) });
	}
	if (s.cat) drawCat(g, s.cat.x, LINE_Y, s.cat.dir < 0, still ? 0 : Math.floor(time * (s.cat.runs ? 14 : 5)) % 2);
	if (eyes && running) {
		for (const b of s.balls) {
			const x = landing(b);
			if (x === null) continue;
			g.fillStyle = '#ffffff';
			g.fillRect(Math.round(x) - 3, H - 5, 7, 1);
			g.fillRect(Math.round(x), H - 8, 1, 7);
		}
	}
	drawTrampoline(g, pad.x, PAD_Y, padWide(s), { dip: still ? 0 : pad.dip / 0.18, honey: s.honey > 0, gold: help.deus() });
	for (const f of s.falling) drawThing(g, f.what, f.x, f.y);
	if (s.phase !== 'done') {
		s.balls.forEach((b, i) => {
			if (hot && !still) {
				for (let k = 1; k < 4; k++) {
					g.fillStyle = ['#ffd84a', '#ff9500', '#ff3b1c'][k - 1];
					g.fillRect(third(b.x - b.dx * k * 5) - 2, third(b.y - b.dy * k * 5) - 2, 5 - k, 5 - k);
				}
			}
			drawHog(g, b.x, b.y, still || b.stuck !== null ? 0 : Math.floor(time * 11 + i) * (b.dx < 0 ? -1 : 1), hot ? 'hot' : help.deus() ? 'gold' : '');
		});
		// Which way it goes from here.
		const b = s.balls[0];
		if (running && b?.stuck !== null && b && (still || Math.floor(time * 3) % 2)) {
			g.fillStyle = '#ffffff';
			for (let k = 1; k < 5; k++) g.fillRect(Math.round(b.x + (b.stuck / padWide(s)) * k * 12), Math.round(b.y - 4 - k * 7), 2, 2);
		}
	}
	for (const b of s.bits) {
		g.globalAlpha = Math.min(1, b.left * 2);
		g.fillStyle = b.color;
		g.fillRect(third(b.x), third(b.y), 3, 1);
		g.fillRect(third(b.x) + 1, third(b.y) - 1, 2, 1);
	}
	g.globalAlpha = 1;
	for (const p of s.pops) {
		const py = Math.round(p.y - (still ? 0 : (1 - p.left) * 14));
		const px = Math.max(16, Math.min(W - 16, p.x));
		drawNumber(g, p.n, px + 1, py + 1, '#181020', 2);
		drawNumber(g, p.n, px, py, '#ffffff', 2);
	}
	g.restore();

	// The bar: pillows to go, and what helps or hurts right now.
	g.fillStyle = '#181020';
	g.fillRect(0, 0, W, BAR);
	drawPillow(g, 3, 3, 5);
	drawNumber(g, left(s), 38, 3, '#ffffff', 2);
	let x = 70;
	for (const what of ['honey', 'tea', 'iron']) {
		if (!(s[what] > 0)) continue;
		drawThing(g, what, x, 8);
		drawNumber(g, Math.ceil(s[what]), x + 17, 3, what === 'iron' ? '#ff8a7a' : '#ffd84a', 2);
		x += 36;
	}
	if (hot) {
		drawHog(g, x, 8, 0, 'hot');
		drawNumber(g, Math.ceil(s.plough), x + 17, 3, '#ffd84a', 2);
	}
	if (!running) return;
	if (s.paddle && !s.batted) drawPaddle(g, W - 44, 1);
	if (slow) drawSlowBadge(g, W - 22, 3);
}

const fall = (list, dt) => {
	for (const f of list) {
		f.left -= dt;
		if (!f.color) continue;
		// Feathers take their time.
		f.vx *= 1 - 1.6 * dt;
		f.vy = Math.min(26, f.vy + 70 * dt);
		f.x += f.vx * dt;
		f.y += f.vy * dt;
	}
	return list.filter((f) => f.left > 0);
};

retroGame({
	slug: 'prickly-pillow-uprising',
	newRun: (level, o) => Object.assign(newRun(level, o), { pops: [], bits: [] }),
	update(s, dt) {
		update(s, dt);
		for (const k of ['pops', 'bits']) s[k] = fall(s[k], dt);
	},
	draw,
	stats: (s, level) => ({ fort: level === 'hard' ? `${s.n} of ${WIN_FORT}` : String(s.n) }),
	sounds,
	tell,
	keys: { arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right', ' ': 'fire', arrowup: 'fire', w: 'fire' },
	press,
	slide,
	smooth: 3,
	tap: 'fire',
	codes: { kaioken: plough },
	// Holding the hedgehog isn't worth gold.
	worth: (s) => s.popped > 0,
	hello: (s) => `Fort 1. ${pillows(left(s))}. Move the trampoline with the mouse, a finger or the arrow keys. Space, a click or a tap sends the hedgehog off.${s.paddle ? ' The Golden Paddle saves it once per fort.' : ''}`,
	title: (s) => (s.won ? 'Feathers everywhere!' : 'Lights out'),
	reached: (s) => `fort ${s.n}`,
	share: (points, s) => `I popped ${s.popped} ${s.popped === 1 ? 'pillow' : 'pillows'} with a hedgehog for ${points} 🦔🪶 in Pillow Fort (fort ${s.n}). It volunteered. Your turn.`,
	goat: 'Three forts, and nobody will ever get the feathers out of the carpet. The Goat ate the evidence. And two pillows.',
	debug: {
		/** One pillow left, right above the hedgehog. */
		almost(s) {
			s.pillows = [{ x: 5, y: 4, row: 1, hits: 1, trunk: false, gift: '', paid: false }];
			Object.assign(s.balls[0], { x: 110, y: 100, dx: 0, dy: -1, stuck: null });
		},
	},
});
