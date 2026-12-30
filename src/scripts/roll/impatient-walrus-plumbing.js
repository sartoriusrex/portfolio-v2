import { drawPaddle } from './golden-paddle.js';
import { drawSlowBadge } from './slow-mark.js';
import { retroGame, tone, tune } from './retro-game.js';
import { drawNumber } from './moonlit-larder-art.js';
import { check, COLS, connected, CROSS, exit, front, free, goOn, heat, inRoom, isHot, lay, long, newRun, noPipes, press, ROWS, SHOWN, update, way, WIN_ROOM } from './impatient-walrus-rules.js';
import { C, drawArrow, drawBoiler, drawBridge, drawCrate, drawDrop, drawFlame, drawFloor, drawPipe, drawPuddle, drawTub, drawWater, drawWrench, waterColor } from './impatient-walrus-art.js';

/*
	Hot Water: a walrus sits in a cold bathtub, and somebody has to lay the pipes. The water has
	to get from the boiler to the tub. It has no side of the die: it is a program on C:\> (green-glass-terminal).

	- The rules and the levels: impatient-walrus-rules.js (tested by scripts/walrus-test.mjs).
	- The pictures: impatient-walrus-art.js. Everything around the game: retro-game.js.
*/

const LEFT = 3;
const TOP = 26;
const QUEUE = LEFT + COLS * C + 7;
const W = QUEUE + C + 5;
const FLOOR = TOP + ROWS * C + 3;
const H = FLOOR + 17; // a line of help below
const xy = (/** @type {number} */ i) => [LEFT + (i % COLS) * C, TOP + Math.floor(i / COLS) * C];

const sounds = {
	lay: () => tone(420, 0.05, { to: 300, vol: 0.08 }),
	swap: () => tune([200, 150, 260], 0.06, 0.06, { type: 'sawtooth', vol: 0.06 }),
	no: () => tone(140, 0.08, { vol: 0.06 }),
	soon: () => tune([660, 660], 0.16, 0.07, { vol: 0.06 }),
	water: () => tone(180, 0.5, { to: 420, type: 'sine', vol: 0.14 }),
	connected: () => tone(200, 0.35, { to: 900, type: 'triangle', vol: 0.12 }),
	twice: () => tune([784, 1175], 0.06, 0.1, { vol: 0.08 }),
	bat: () => tone(1400, 0.12, { to: 700, type: 'triangle', vol: 0.16 }),
	tape: () => tone(900, 0.2, { to: 300, type: 'sawtooth', vol: 0.06 }),
	burp: () => tone(140, 0.45, { to: 60, type: 'sawtooth', vol: 0.14 }),
	magic: () => tune([392, 523, 659, 880], 0.06, 0.1, { type: 'triangle', vol: 0.12 }),
	flood: () => tune([440, 370, 290, 200], 0.1, 0.14, { type: 'triangle', vol: 0.16 }),
	room: () => tune([392, 523, 659, 523, 659, 784, 1047], 0.09, 0.13, { type: 'triangle', vol: 0.14 }),
	life: () => tune([523, 659, 784, 1047], 0.08, 0.1, { vol: 0.1 }),
};

const NAMES = { 5: 'up and down', 10: 'left and right', 3: 'up and right', 6: 'right and down', 12: 'down and left', 9: 'left and up', 15: 'a bridge, straight on both ways' };
const place = (/** @type {number} */ i) => `Row ${Math.floor(i / COLS) + 1}, column ${(i % COLS) + 1}`;
const what = (t) => ({ floor: 'empty', box: 'a crate of ducks', boiler: 'the boiler', tub: 'the walrus' })[t.is] ?? `a pipe, ${NAMES[t.kind]}${t.wet ? ', full of water' : ''}`;
const coming = (s) => `Next: ${NAMES[s.queue[0].kind]}, then ${NAMES[s.queue[1].kind]}.`;

/** Numbers that float up, and what a screen reader says. */
function tell(event, x, s) {
	if (event === 'move') return `${place(x)}: ${what(s.tiles[x])}.`;
	if (event === 'lay') return coming(s);
	if (event === 'swap') return `Swapped, for ${s.score ? '25 points' : 'nothing'}. ${coming(s)}`;
	if (event === 'no') return `Nothing fits here: ${what(x)}.`;
	if (event === 'soon') return 'The water comes in 5 seconds.';
	if (event === 'water') return 'Here comes the water.';
	if (event === 'connected') return 'Connected! Here comes the water.';
	if (event === 'pipe') {
		// Closer to the tub sounds higher.
		tone(260 * 2 ** Math.min(1.6, heat(s) / 12), 0.07, { type: 'sine', vol: 0.09 });
		return;
	}
	if (event === 'twice') {
		s.pops.push({ i: x.i, n: Math.round(x.n * s.help.points()), left: 1.2 });
		return 'Twice through the same bridge!';
	}
	if (event === 'bat') return 'The Golden Paddle holds the water back for 6 seconds. Once per bathroom.';
	if (event === 'magic') return 'Where this water is going, it doesn’t need pipes. For 10 seconds.';
	if (event === 'flood') {
		s.shake = 0.35;
		return `A leak, and the walrus is still cold. ${x.free ? 'You can’t lose, but the bathroom starts over.' : s.lives > 0 ? `Lives left: ${s.lives}.` : ''}`;
	}
	if (event === 'room') {
		s.pops.push({ n: Math.round(x * s.help.points()), left: 2 });
		return isHot(s) ? 'Hot water, right into the tub. The walrus sings. 2,000 points.' : 'Warm water in the tub. The walrus will take it. 1,000 points. A longer line makes it hot, and that’s worth twice as much.';
	}
	if (event === 'next' || event === 'again') return `Bathroom ${s.n}: water in ${Math.ceil(s.dry)} seconds. ${coming(s)}`;
	if (event === 'life') return 'An extra life!';
}

/** Does the next pipe fit, and if not, why? */
const ADVICE = {
	yes: 'It fits! Put it on the green square.',
	side: 'No opening at the arrow. Put it elsewhere.',
	wall: 'Leads into the wall. Put it elsewhere.',
	box: 'Leads into a crate. Put it elsewhere.',
	boiler: 'Leads to the boiler. Put it elsewhere.',
	end: 'Leads to a dead end. Put it elsewhere.',
	stuck: 'Dead end! Swap one of the dry pipes.',
};
/** What to do now, in a few words. */
function advice(s, end, why) {
	if (s.phase === 'done') return isHot(s) ? 'HOT water! Twice the points!' : 'Warm water. The walrus will take it.';
	if (s.phase === 'hit') return 'It leaked before it got to the tub.';
	if (connected(s, end)) return 'Connected! Here comes the water.';
	if (s.k >= 1) return 'The water is waiting for a pipe!';
	if (end.i < 0 || !way(s, end.i, end.used)) return 'Dead end! Swap one of the dry pipes.';
	return ADVICE[why];
}

/** @param {CanvasRenderingContext2D} g */
function draw(g, s, { running, time, still, slow }) {
	const shown = (s.level === 'impossible' ? 3 : SHOWN) + (s.help.is('Sharp Eyes') ? 2 : 0);
	const blink = still || time % 0.6 < 0.3;
	const { hot } = inRoom(s.level, s.n);
	const hue = (/** @type {number} */ n) => waterColor(n / hot);
	const now = heat(s);
	const end = front(s);
	const why = check(s, end);
	const good = why === 'yes';
	g.fillStyle = '#0c141c';
	g.fillRect(0, 0, W, H);

	g.save();
	if (s.shake > 0 && !still) g.translate(Math.round(Math.sin(time * 70) * 2), 0);
	s.tiles.forEach((t, i) => {
		const [x, y] = xy(i);
		drawFloor(g, x, y, (i + Math.floor(i / COLS)) % 2 === 1);
		if (t.is === 'pipe') drawPipe(g, x, y, t.kind, t.gold);
		else if (t.is === 'box') drawCrate(g, x, y);
		else if (t.is === 'boiler') drawBoiler(g, x, y, t.kind, still ? 0 : Math.floor(time * 5) % 2);
	});
	// Where two pipes cross, the one from side to side goes below, the other one is a bridge over it.
	const below = (/** @type {{ i: number, from: number }} */ f) => s.tiles[f.i].kind === CROSS && f.from % 2 === 1;
	const water = (/** @type {typeof s.flow[number]} */ f, /** @type {number} */ n) => {
		const [x, y] = xy(f.i);
		const last = n === s.flow.length - 1;
		if (n) drawWater(g, x, y, f.from, f.to, last ? s.k : 1, hue(n));
		else if (s.dry <= 0) drawWater(g, x, y, -1, f.to, last ? s.k : 1, hue(0));
	};
	s.flow.forEach((f, n) => below(f) && water(f, n));
	s.tiles.forEach((t, i) => t.is === 'pipe' && t.kind === CROSS && drawBridge(g, ...xy(i), t.gold));
	s.flow.forEach((f, n) => !below(f) && water(f, n));
	// The tub is on top: the walrus is taller than a tile.
	const tub = s.tiles.findIndex((t) => t.is === 'tub');
	const [tx, ty] = xy(tub);
	const cold = s.phase === 'hit';
	drawTub(g, tx, ty, { mood: s.phase === 'done' ? 'happy' : cold ? 'cold' : 'waits', up: !still && (s.phase === 'done' ? time % 0.4 < 0.2 : now > 0 && time % 1.6 < 0.2) ? 1 : 0, gold: s.help.deus() });
	if (s.phase === 'done' && isHot(s)) {
		// Steam.
		for (let i = 0; i < 6; i++) {
			const k = ((still ? 0 : time * 0.6) + i / 6) % 1;
			g.fillStyle = `rgba(255 255 255 / ${0.55 * (1 - k)})`;
			g.fillRect(Math.round(tx + 3 + ((i * 7) % 20) + Math.sin(k * 6 + i) * 2), Math.round(ty + 8 - k * 20), 3, 3);
		}
	}
	const last = s.flow.at(-1);
	const [ex, ey] = xy(last.i);
	const mouth = [ex + C / 2 + [0, C / 2, 0, -C / 2][last.to], ey + C / 2 + [-C / 2, 0, C / 2, 0][last.to]];
	if (s.spill) drawPuddle(g, mouth[0], mouth[1], still ? 1 : Math.min(1, (2 - s.wait) * 1.6), hue(now));
	else if (s.phase === 'play' && s.k >= 1) {
		// Held back, for now.
		for (let i = 0; i < 3; i++) drawDrop(g, Math.round(mouth[0] - 7 + i * 5), Math.round(mouth[1] - 3 + (still ? 0 : ((time * 2 + i / 3) % 1) * 8)), hue(now));
	}

	if (running && s.phase === 'play') {
		const [x, y] = xy(s.at);
		const ok = free(s.tiles[s.at]);
		if (ok && s.wrench <= 0) {
			g.globalAlpha = 0.5;
			drawPipe(g, x, y, s.queue[0].kind, s.queue[0].gold);
			g.globalAlpha = 1;
		}
		g.lineWidth = 2;
		g.strokeStyle = ok ? '#fff27a' : '#ff6a5a';
		g.strokeRect(x, y, C - 1, C - 1);
		if (s.wrench > 0) drawWrench(g, x + 8, y + 8 + (still ? 0 : Math.round(Math.sin(time * 24))));
		// Where the line goes on: green if the next pipe fits, red if not.
		if (end.i >= 0 && free(s.tiles[end.i]) && !end.used.has(end.i)) {
			const [a, b] = xy(end.i);
			const color = good ? '90 230 110' : '255 100 90';
			g.fillStyle = `rgb(${color} / ${blink ? 0.45 : 0.25})`;
			g.fillRect(a + 1, b + 1, C - 3, C - 3);
			g.lineWidth = 2;
			g.strokeStyle = `rgb(${color})`;
			if (end.i !== s.at) g.strokeRect(a + 2, b + 2, C - 5, C - 5);
			// Where the water comes in, and where this pipe would send it.
			const { kind } = s.queue[0];
			if (end.i !== s.at && why !== 'side') {
				g.globalAlpha = 0.55;
				drawPipe(g, a, b, kind, s.queue[0].gold);
				g.globalAlpha = 1;
			}
			drawArrow(g, a, b, end.from, true, why === 'side' ? '#ff8a7a' : '#ffffff');
			if (why !== 'side') drawArrow(g, a, b, exit(kind, end.from), false, good ? '#8dff9a' : '#ff8a7a');
		}
	}
	g.restore();

	// The next pipes: the first one is the one in your hand.
	for (let n = 0; n < shown; n++) {
		const y = TOP + n * 29 + (n ? 6 : 0);
		if (y + C > FLOOR) break;
		g.globalAlpha = n ? 0.8 : 1;
		g.fillStyle = n ? '#182632' : '#3a5a70';
		g.fillRect(QUEUE, y, C, C);
		drawPipe(g, QUEUE, y, s.queue[n].kind, s.queue[n].gold);
		g.globalAlpha = 1;
		if (n) continue;
		g.lineWidth = 2;
		g.strokeStyle = '#fff27a';
		g.strokeRect(QUEUE - 1, y - 1, C + 2, C + 2);
	}

	// What to do.
	g.font = '16px VT323, monospace';
	g.textAlign = 'center';
	g.textBaseline = 'middle';
	g.fillStyle = s.phase !== 'done' && !good && !connected(s, end) ? '#ffb0a0' : '#c8f0b0';
	if (running) g.fillText(advice(s, end, why), W / 2, FLOOR + 7);

	// The bar: how long the line is, and how long it has to be for hot water.
	const pipes = Math.min(hot, long(s, end));
	g.textAlign = 'right';
	g.fillStyle = pipes >= hot ? '#ffb04a' : '#8aa0b0';
	g.fillText(pipes >= hot ? 'HOT! x2' : `${pipes}/${hot}`, 200, 13);
	drawFlame(g, 203, 8, pipes >= hot);
	// The bar: when the water comes.
	if (running && s.phase === 'play' && s.dry <= 0 && s.plug <= 0 && s.magic <= 0 && !connected(s, end)) {
		drawDrop(g, 6, 9, '#ff8a7a');
		g.textAlign = 'left';
		g.fillStyle = '#ff8a7a';
		g.fillText('The water is running!', 17, 13);
	}
	if (s.phase === 'play' && s.dry > 0) {
		drawDrop(g, 6, 9, '#5ab4ff');
		drawNumber(g, Math.ceil(s.dry), 24, 7, s.dry <= 5 && blink ? '#ff8a7a' : '#8fd0ff', 2);
	} else if (s.plug > 0) {
		drawPaddle(g, 6, 8);
		drawNumber(g, Math.ceil(s.plug), 24, 7, '#ffd84a', 2);
	} else if (s.magic > 0) drawNumber(g, Math.ceil(s.magic), 24, 7, '#9aff8a', 2);
	for (const p of s.pops) {
		const [x, y] = p.i === undefined ? [LEFT + (COLS * C) / 2 - C / 2, H / 2 - 10] : xy(p.i);
		const size = p.i === undefined ? 4 : 2;
		const w = String(p.n).length * 4 * size + 8;
		const up = still ? 0 : (2 - p.left) * 10;
		const px = Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, x + C / 2));
		g.fillStyle = 'rgb(8 14 20 / 0.8)';
		g.fillRect(Math.round(px - w / 2), Math.round(y - up) - 4, w, 5 * size + 8);
		drawNumber(g, p.n, px, Math.round(y - up), '#fff4b0', size);
	}
	if (!running) return;
	if (s.paddle && !s.batted) drawPaddle(g, 212, 8);
	if (slow) drawSlowBadge(g, W - 48, 8);
}

const ARROWS = ['up', 'right', 'down', 'left'];
retroGame({
	slug: 'impatient-walrus-plumbing',
	newRun: (level, o) => Object.assign(newRun(level, o), { pops: [], shake: 0, holds: 0, held: o?.held ?? new Set() }),
	update(s, dt) {
		update(s, dt);
		s.shake -= dt;
		for (const p of s.pops) p.left -= dt;
		s.pops = s.pops.filter((p) => p.left > 0);
		// An arrow that stays down goes on.
		const down = ARROWS.find((k) => s.held.has(k));
		s.holds = down ? s.holds + dt : 0;
		if (s.holds > 0.3) {
			s.holds -= 0.08;
			press(s, down);
		}
	},
	draw,
	stats: (s, level) => ({ room: level === 'hard' ? `${s.n} of ${WIN_ROOM}` : String(s.n) }),
	sounds,
	tell,
	keys: {
		arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down', arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right',
		' ': 'fire', enter: 'fire',
	},
	press,
	aim(s, x, y) {
		const i = tileAt(x, y);
		if (i >= 0) s.at = i;
	},
	pick(s, x, y) {
		const i = tileAt(x, y);
		if (i >= 0) lay(s, i);
	},
	codes: { wedontneedroads: noPipes },
	// Sitting around is fine, but it isn't worth gold.
	worth: (s) => s.cleared > 0,
	hello: (s) => `Bathroom 1. Connect the boiler to the tub before the water comes. The arrow keys move, Space lays the next pipe. ${coming(s)}${s.paddle ? ' The Golden Paddle holds one leak per bathroom.' : ''}`,
	title: (s) => (s.won ? 'Bath time!' : 'Cold feet'),
	reached: (s) => `bathroom ${s.n}`,
	share: (points, s) => `I ran ${s.cleared} hot ${s.cleared === 1 ? 'bath' : 'baths'} for a walrus and got ${points} 🦭🛁 in Hot Water. No tip. Your turn.`,
	goat: 'Three hot baths, and not one for the Goat. It gets in anyway.',
	debug: {
		/** All but the last pipe. */
		almost(s) {
			for (let n = 0; n < 40 && (way(s, front(s).i, front(s).used)?.length ?? 0) > 2; n++) goOn(s);
		},
		/** The last one, too. */
		last: goOn,
	},
});
/** The tile at a place in the picture, or -1. */
function tileAt(x, y) {
	const [a, b] = [Math.floor((x - LEFT) / C), Math.floor((y - TOP) / C)];
	return a >= 0 && b >= 0 && a < COLS && b < ROWS ? b * COLS + a : -1;
}
