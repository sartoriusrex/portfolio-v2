import { drawPaddle } from './golden-paddle.js';
import { drawSlowBadge } from './slow-mark.js';
import { retroGame, tone, tune } from './retro-game.js';
import { drawNumber } from './moonlit-larder-art.js';
import { count, marks, newRun, pick, press, update, WIN_ROOM } from './drowsy-cushion-rules.js';
import { drawCat, drawCushion, drawFish, drawRug, NUMBERS } from './drowsy-cushion-art.js';

/*
	Sleeping Cats: a dark room full of cushions, and a cat asleep under some of them. Lift all the
	others. It has no side of the die: it is one of the programs in the Games folder of System alert
	(enormous-butter-seal).

	- The rules, the levels and rooms without guessing: drowsy-cushion-rules.js (tested by
	  scripts/cats-test.mjs).
	- The pictures: drowsy-cushion-art.js. Everything around the game: retro-game.js.
*/

const W = 264;
const H = 294;
const TOP = 28;
/** Where the cushions are. */
function grid(s) {
	const c = Math.floor(W / s.size);
	return { c, left: Math.floor((W - c * s.size) / 2), top: TOP };
}

const sounds = {
	open: () => tone(300, 0.07, { to: 420, type: 'triangle', vol: 0.1 }),
	mark: () => tone(700, 0.06, { to: 900, type: 'triangle', vol: 0.09 }),
	unmark: () => tone(700, 0.06, { to: 500, type: 'triangle', vol: 0.09 }),
	woke: () => {
		tone(500, 0.5, { to: 1100, type: 'sawtooth', vol: 0.07 }); // mrrreow
		tone(1100, 0.3, { to: 380, type: 'sawtooth', vol: 0.07, at: 0.45 });
	},
	flee: () => tone(400, 0.3, { to: 1200, type: 'triangle', vol: 0.12 }),
	asleep: () => tone(110, 0.5, { to: 90, type: 'triangle', vol: 0.18 }),
	bat: () => tone(1400, 0.12, { to: 700, type: 'triangle', vol: 0.16 }),
	burp: () => tone(140, 0.45, { to: 60, type: 'sawtooth', vol: 0.14 }),
	gold: () => tune([988, 1319], 0.08, 0.2, { vol: 0.08 }),
	room: () => tune([392, 494, 587, 784], 0.11, 0.16, { type: 'triangle', vol: 0.14 }),
	late: () => tune([880, 0.1, 880], 0.18, 0.08, { vol: 0.06 }),
	alarm: () => tune([880, 660, 880, 660, 880, 660], 0.12, 0.1, { vol: 0.09 }),
	life: () => tune([523, 659, 784, 1047], 0.08, 0.1, { vol: 0.1 }),
};

const cats = (/** @type {number} */ n) => (n === 1 ? '1 cat' : `${n} cats`);
const lives = (s) => (s.lives === 1 ? '1 life left' : `${s.lives} lives left`);
function what(s, i) {
	const t = s.tiles[i];
	if (t.awake) return 'a cat, wide awake';
	if (t.mark) return 'marked';
	if (!t.open) return s.help.deus() && t.cat ? 'a cushion with ears' : 'a cushion';
	const n = count(s, i);
	return n ? `${cats(n)} next to it` : 'nothing';
}
const place = (s, i) => `Row ${Math.floor(i / s.size) + 1}, column ${(i % s.size) + 1}`;

/** Puffs and numbers, and what a screen reader says. */
function tell(event, x, s) {
	if (event === 'move') return `${place(s, x)}: ${what(s, x)}.`;
	if (event === 'mode') return s.marking ? 'Marking: a tap puts down a fish.' : 'Lifting: a tap lifts a cushion.';
	if (event === 'mark') return `Marked. ${Math.max(0, s.cats - marks(s))} to go.`;
	if (event === 'unmark') return 'Not marked any more.';
	if (event === 'open') return x.n === 1 ? `${cats(count(s, x.i))} next to it.` : `${x.n} cushions lifted.`;
	if (event === 'gold') {
		s.pops.push({ i: x, n: 500, left: 1.4 });
		return 'A golden cushion: 500 points!';
	}
	if (event === 'woke') {
		s.shake = 0.4;
		return `${x.alone ? 'Too late: a cat woke up by itself' : 'You woke a cat'} (${place(s, x.i)}). ${s.lives > 0 ? `${lives(s)}.` : ''}`;
	}
	if (event === 'flee') return 'You can’t lose, but the cat went to sleep somewhere else, and the cushions around it fell back.';
	if (event === 'asleep') return 'It turns over and sleeps on. Marked.';
	if (event === 'bat') return 'The Golden Paddle pats the cat back to sleep. Once per room.';
	if (event === 'burp') return 'You burp. The cat leaves the room.';
	if (event === 'late') return '30 seconds left.';
	if (event === 'alarm') return 'The alarm clock! Every cat is awake.';
	if (event === 'room') {
		s.pops.push({ n: x, left: 1.7 });
		return `Room ${s.n} is done, and everybody is still asleep. ${x} extra points.`;
	}
	if (event === 'next') return `Room ${s.n}: ${cats(s.cats)}, ${Math.ceil(s.left)} seconds.`;
	if (event === 'life') return 'An extra life!';
}

/** @param {CanvasRenderingContext2D} g */
function draw(g, s, { running, time, still, slow }) {
	const { c, left, top } = grid(s);
	const m = Math.floor(c / 2);
	const xy = (/** @type {number} */ i) => [left + (i % s.size) * c, top + Math.floor(i / s.size) * c];
	const ended = s.phase !== 'play';
	const deus = s.help.deus();
	g.fillStyle = '#1c1024';
	g.fillRect(0, 0, W, H);

	g.save();
	if (s.shake > 0 && !still) g.translate(Math.round(Math.sin(time * 70) * 2), 0);
	const big = c > 24 ? 3 : 2;
	s.tiles.forEach((t, i) => {
		const [x, y] = xy(i);
		const look = (i * 7 + s.n * 3 + Math.floor(i / s.size) * 5) % 12;
		if (t.open || t.awake || (t.cat && ended)) drawRug(g, x, y, c, i + Math.floor(i / s.size));
		if (t.awake) {
			g.fillStyle = '#7a2438';
			g.fillRect(x + 1, y + 1, c - 2, c - 2);
			drawCat(g, x + m, y + m + 1, i, true);
		} else if (t.cat && ended) drawCat(g, x + m, y + m, i);
		else if (t.open) {
			const n = count(s, i);
			if (n) drawNumber(g, n, x + m, y + m - Math.floor(big * 2.5), NUMBERS[n], big);
		} else {
			drawCushion(g, x, y, c, look, { gold: t.gold, ears: deus && t.cat && !t.mark });
			if (t.mark) {
				g.fillStyle = 'rgba(16, 10, 28, 0.72)';
				g.fillRect(x + 3, y + m - 5, c - 7, 10);
				drawFish(g, x + m, y + m);
			}
		}
		// Snoring, now and then.
		if (t.cat && !t.awake && s.phase === 'done' && !still) {
			g.fillStyle = '#c8d8ff';
			const k = (time * 0.7 + i * 0.37) % 1;
			for (const [a, b, w] of [[0, 0, 3], [1, 1, 1], [0, 2, 3]]) g.fillRect(x + m + 4 + a, Math.round(y + m - 4 - k * 6) + b, w, 1);
		}
	});
	if (running && s.phase === 'play') {
		// Where the keyboard is. After a click only thin.
		const [x, y] = xy(s.at);
		g.strokeStyle = '#1a0c20';
		g.lineWidth = s.keys ? 4 : 0;
		if (s.keys) g.strokeRect(x + 1, y + 1, c - 2, c - 2);
		g.strokeStyle = s.marking ? '#7ae0f0' : '#fff700';
		g.lineWidth = s.keys ? 2 : 1;
		g.strokeRect(x + 1 - (s.keys ? 0 : 0.5), y + 1 - (s.keys ? 0 : 0.5), c - 2 + (s.keys ? 0 : 1), c - 2 + (s.keys ? 0 : 1));
	}
	g.restore();

	// The bar: cats to find, how they sleep, the clock.
	g.fillStyle = '#0c0814';
	g.fillRect(0, 0, W, TOP - 3);
	g.fillStyle = s.marking ? '#7ae0f0' : '#5a3a68';
	g.fillRect(0, TOP - 3, W, 1);
	drawFish(g, 12, 12);
	drawNumber(g, Math.max(0, s.cats - marks(s)), 32, 7, '#7ae0f0', 2);
	drawCat(g, W / 2, 13, 0, s.phase === 'end' || s.shake > 0);
	if (s.level !== 'impossible') {
		const sec = Math.max(0, Math.ceil(s.left));
		const soon = sec <= 30 && s.ready;
		drawNumber(g, sec, W - 24, 7, soon && !still && time % 0.8 < 0.3 ? '#8a2438' : soon ? '#ff8a7a' : '#ffe28a', 2);
	}
	g.font = '16px VT323, monospace';
	g.textBaseline = 'middle';
	g.textAlign = 'left';
	if (s.marking) {
		g.fillStyle = '#7ae0f0';
		g.fillText('marking', 52, 12);
	}
	for (const p of s.pops) {
		const [x, y] = p.i === undefined ? [W / 2 - m, H / 2 - 10] : xy(p.i);
		const up = still ? 0 : (1.7 - p.left) * 12;
		const size = p.i === undefined ? 4 : 2;
		g.fillStyle = 'rgba(12, 8, 20, 0.75)';
		const w = String(p.n).length * 4 * size + 8;
		g.fillRect(Math.round(x + m - w / 2), Math.round(y - up) - 4, w, 5 * size + 8);
		drawNumber(g, p.n, x + m, Math.round(y - up), '#fff4b0', size);
	}
	if (!running) return;
	if (s.paddle && !s.batted) drawPaddle(g, W / 2 + 22, 3);
	if (slow) drawSlowBadge(g, W / 2 + 38, 5);
}

retroGame({
	slug: 'drowsy-cushion-parade',
	newRun: (level, o) => Object.assign(newRun(level, o), { pops: [], shake: 0 }),
	update(s, dt) {
		update(s, dt);
		s.shake -= dt;
		for (const p of s.pops) p.left -= dt;
		s.pops = s.pops.filter((p) => p.left > 0);
	},
	draw,
	stats: (s, level) => ({ room: level === 'hard' ? `${s.n} of ${WIN_ROOM}` : String(s.n) }),
	sounds,
	tell,
	keys: {
		arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down', arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right',
		' ': 'fire', enter: 'fire', f: 'mark', m: 'mark',
	},
	repeats: true,
	press,
	pick(s, x, y, other) {
		const { c, left, top } = grid(s);
		const [a, b] = [Math.floor((x - left) / c), Math.floor((y - top) / c)];
		if (a >= 0 && b >= 0 && a < s.size && b < s.size) pick(s, b * s.size + a, other);
	},
	// Sitting around is fine, but it isn't worth gold.
	worth: (s) => s.cleared > 0,
	hello: (s) => `Go! Room 1: ${s.size} by ${s.size} cushions, ${cats(s.cats)}. The arrow keys move, Space lifts, F marks.${s.paddle ? ' The Golden Paddle saves you from one cat per room.' : ''}`,
	title: (s) => (s.won ? 'Sweet dreams!' : 'Meow.'),
	reached: (s) => `room ${s.n}`,
	share: (points, s) => `I tiptoed through ${s.cleared} ${s.cleared === 1 ? 'room' : 'rooms'} of sleeping cats for ${points} 🐈💤 in Sleeping Cats. Shhh. Your turn.`,
	goat: 'Three rooms, and nobody woke up. The Goat takes the last free cushion.',
	debug: {
		/** All but one cushion of this room lifted. */
		almost(s) {
			if (!s.ready) return;
			const rest = s.tiles.filter((t) => !t.cat && !t.open);
			for (const t of rest.slice(1)) t.open = t.paid = true;
		},
	},
});
