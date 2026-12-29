import { drawPaddle } from './golden-paddle.js';
import { drawSlowBadge } from './slow-mark.js';
import { retroGame, tone, tune } from './retro-game.js';
import { drawNumber } from './moonlit-larder-art.js';
import { COLS, dive, dogOut, DOORS, hotRod, ISLAND, laneAt, newRun, press, ROWS, START, update, WIN_STREET } from './soggy-parcel-rules.js';
import { drawCookie, drawDog, drawDoors, drawGround, drawHippo, drawLetter, drawLog, drawParcel, drawRide, drawRoo } from './soggy-parcel-art.js';

/*
	Hop to It: a kangaroo brings the mail across a busy road and a river, to five front doors. It
	has no side of the die: it is a cabinet in the arcade (sticky-carpet-tokens).

	- The rules and the levels: soggy-parcel-rules.js (tested by scripts/hop-test.mjs).
	- The pictures: soggy-parcel-art.js. Everything around the game: retro-game.js.
*/

const T = 16;
const TOP = 16; // the bar
const W = COLS * T;

const sounds = {
	hop: () => tone(300, 0.09, { to: 620, type: 'triangle', vol: 0.12 }),
	bump: () => tone(140, 0.09, { to: 90, vol: 0.07 }),
	parcel: () => tune([523, 784, 1047], 0.06, 0.09, { vol: 0.09 }),
	door: () => {
		tone(700, 0.05, { type: 'square', vol: 0.06 });
		tune([523, 659, 784, 1047], 0.08, 0.12, { type: 'triangle', vol: 0.15, at: 0.08 });
	},
	street: () => tune([523, 659, 784, 659, 784, 1047, 1319], 0.1, 0.13, { vol: 0.1 }),
	caught: () => tune([700, 520, 390, 260], 0.09, 0.12, { type: 'triangle', vol: 0.16 }),
	bat: () => tone(1400, 0.12, { to: 700, type: 'triangle', vol: 0.16 }),
	burp: () => tone(140, 0.45, { to: 60, type: 'sawtooth', vol: 0.14 }),
	rod: () => {
		tone(90, 1.4, { to: 260, type: 'sawtooth', vol: 0.12 });
		tune([415, 415], 0.24, 0.18, { vol: 0.07 });
	},
	life: () => tune([523, 659, 784, 1047], 0.08, 0.1, { vol: 0.1 }),
};

const WHY = {
	tractor: 'A tractor got you.', bike: 'You ran into a bike.', car: 'A car got you.', cheese: 'You got hit by a truck full of cheese.', tram: 'The tram got you. It was on time.',
	water: 'Splash! The mail is wet.', edge: 'The river took you along.', dog: 'There was a dog behind that door.', late: 'Too slow. The post office wants a word.',
};
/** Drops and stars, numbers, and what a screen reader says. */
function tell(what, x, s) {
	const { hero } = s;
	const at = [hero.x * T + 8, hero.y * T + 8];
	if (what === 'caught') {
		const wet = x.by === 'water' || x.by === 'edge';
		for (let i = 0; i < 14; i++) s.bits.push({ x: at[0], y: at[1], vx: (Math.random() - 0.5) * 90, vy: -30 - Math.random() * 60, left: 0.4 + Math.random() * 0.4, color: (wet ? ['#bfe8ff', '#ffffff'] : ['#ffffff', '#ffd84a'])[i % 2] });
		if (x.free) return `${WHY[x.by]} You can’t lose${x.back ? ', but one letter comes back: that door is open again.' : '.'}`;
		return `${WHY[x.by]} ${s.lives > 0 ? `Lives left: ${s.lives}.` : ''}`;
	}
	if (what === 'door' || what === 'street') {
		s.pops.push({ x: Math.max(16, Math.min(W - 16, at[0])), y: 24, n: x.n, left: 1.1 });
		const more = `${x.cookie ? ' With a cookie!' : ''}${x.parcel ? ' And the parcel!' : ''}`;
		if (what === 'street') return `Street ${s.n} has all its mail!${more} 500 extra points.`;
		const left = s.doors.filter((d) => !d).length;
		return `Delivered: ${x.n} points.${more} ${left === 1 ? 'One door' : `${left} doors`} left.`;
	}
	if (what === 'parcel') return 'You found a lost parcel. Take it to a door.';
	if (what === 'bump') return x === 'full' ? 'They have their letter.' : 'Only a hedge.';
	if (what === 'next') return `Street ${s.n}. Everybody is faster here.`;
	if (what === 'bat') return 'The Golden Paddle saves you. Once per street.';
	if (what === 'rod') return 'A hot rod clears the road. Nobody drives there for 10 seconds.';
	if (what === 'life') return 'An extra life!';
}

/** @param {CanvasRenderingContext2D} g */
function draw(g, s, { running, time, still, slow }) {
	const { hero, help } = s;
	const step = still ? 0 : Math.floor(time * 8) % 2;
	g.fillStyle = '#181828';
	g.fillRect(0, 0, W, TOP);
	g.save();
	g.translate(0, TOP);
	g.beginPath();
	g.rect(0, 0, W, ROWS * T);
	g.clip();
	const eyes = help.is('Sharp Eyes') || help.deus();
	drawDoors(g, 0, W, DOORS, s.doors);
	if (s.cookie) drawCookie(g, DOORS[s.cookie.door] * T + 8, 9);
	if (s.dog) {
		const x = DOORS[s.dog.door] * T + 8;
		drawDog(g, x, 9, dogOut(s) || eyes);
		if (eyes && !dogOut(s)) {
			g.strokeStyle = '#ff3b3b';
			g.lineWidth = 1;
			g.strokeRect(x - 7.5, 0.5, 15, 15);
		}
	}
	for (let row = 1; row < ROWS; row++) {
		const lane = laneAt(s, row);
		const y = row * T;
		const way = lane && !still ? Math.sign(lane.v) * time : 0;
		drawGround(g, row === ISLAND ? 'grass' : row === START ? 'walk' : lane.road ? 'road' : 'river', y, W, way);
		lane?.items.forEach((i, k) => {
			const x = i.x * T;
			const w = i.len * T;
			if (i.off > 0 || x > W || x + w < 0) return;
			if (lane.road) return drawRide(g, lane.kind, k, x, y, w, lane.v < 0, step);
			const how = dive(s, i);
			if (lane.kind === 'hippo') for (let h = 0; h < i.len; h++) drawHippo(g, x + h * T, y, how);
			else if (how !== 'under') drawLog(g, x, y + (how === 'warn' ? 3 : 0), w);
			if (eyes && i.dives && how !== 'under') {
				g.strokeStyle = '#ff3b3b';
				g.lineWidth = 1;
				g.strokeRect(Math.round(x) + 0.5, y + 1.5, w - 1, 13);
			}
			if (i.parcel) drawParcel(g, x + w / 2, y + 5);
		});
	}
	if (s.rod > 0) for (const lane of s.lanes) if (lane.road) drawRide(g, 'rod', 0, lane.v < 0 ? W - ((1.8 - s.rod) / 1.8) * (W + 40) : -40 + ((1.8 - s.rod) / 1.8) * (W + 40), lane.row * T, 26, lane.v < 0, step);

	// Halfway through a hop she is highest.
	const up = hero.hop && !still ? Math.sin(Math.min(1, hero.hop.t) * Math.PI) * 6 : 0;
	const blink = s.safe > 0 && running && !still && Math.floor(time * 10) % 2 === 0;
	const [x, y] = [hero.x * T, hero.y * T];
	if (s.phase === 'hit') {
		const wet = s.by === 'water' || s.by === 'edge';
		if (!wet) drawRoo(g, 'down', x, y, { dizzy: true });
		else {
			// Only the cap still swims there.
			g.fillStyle = '#bfe8ff';
			g.fillRect(Math.round(x) + 1, y + 11, 14, 1);
			g.fillStyle = '#2f6fd6';
			g.fillRect(Math.round(x) + 4, y + 7, 8, 4);
			g.fillRect(Math.round(x) + 10, y + 9, 5, 2);
		}
	} else if ((s.phase === 'play' && !blink) || (s.phase !== 'play' && hero.y > 0)) drawRoo(g, hero.dir, x, y, { up, parcel: hero.parcel, gold: help.deus() });
	if (still && s.safe > 0 && running) {
		g.strokeStyle = '#ffffff';
		g.lineWidth = 1;
		g.strokeRect(Math.round(x) - 0.5, y - 0.5, 17, 17);
	}
	for (const b of s.bits) {
		g.fillStyle = b.color;
		g.fillRect(Math.round(b.x), Math.round(b.y), 2, 2);
	}
	for (const p of s.pops) {
		const py = Math.max(2, Math.round(p.y - (still ? 0 : (1.1 - p.left) * 10)));
		drawNumber(g, p.n, p.x + 1, py + 1, '#181828', 2);
		drawNumber(g, p.n, p.x, py, '#ffffff', 2);
	}
	g.restore();

	// The bar: letters to go, and how long the post office waits.
	const left = s.doors.filter((d) => !d).length;
	for (let i = 0; i < left; i++) drawLetter(g, 8 + i * 12, 8);
	if (!help.deus()) {
		const k = Math.max(0, Math.min(1, s.left / s.clock));
		const wide = 72;
		g.fillStyle = '#3a3a52';
		g.fillRect(72, 5, wide, 6);
		g.fillStyle = s.left < 8 ? '#ff6b5a' : '#74e08a';
		g.fillRect(72, 5, Math.round(wide * k), 6);
		drawNumber(g, Math.max(0, Math.ceil(s.left)), 156, 3, s.left < 8 ? '#ff8a7a' : '#ffffff', 2);
	}
	if (!running) return;
	if (s.paddle && !s.batted) drawPaddle(g, 170, 4);
	if (slow) drawSlowBadge(g, 180, 5);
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
	slug: 'soggy-parcel-boulevard',
	newRun: (level, o) => Object.assign(newRun(level, o), { pops: [], bits: [] }),
	update(s, dt) {
		update(s, dt);
		for (const k of ['pops', 'bits']) s[k] = fall(s[k], dt);
	},
	draw,
	stats: (s, level) => ({ street: level === 'hard' ? `${s.n} of ${WIN_STREET}` : String(s.n) }),
	sounds,
	tell,
	keys: { arrowup: 'up', w: 'up', ' ': 'up', arrowdown: 'down', s: 'down', arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right' },
	press,
	swipes: 'once',
	// A slow swipe is one hop, too: only a finger that rests hops on.
	swiping: (s) => (s.since = s.t),
	tap: 'up',
	codes: { howdoyouturnthison: hotRod },
	// Standing at the post office isn't worth gold.
	worth: (s) => s.brought > 0,
	hello: (s) => `Go! Street 1. Five doors. The arrow keys hop: across the road, then over logs and hippos.${s.paddle ? ' The Golden Paddle saves you once per street.' : ''}`,
	title: (s) => (s.won ? 'Special delivery!' : 'Return to sender'),
	reached: (s) => `street ${s.n}`,
	share: (points, s) => `I delivered ${s.brought} ${s.brought === 1 ? 'letter' : 'letters'} for ${points} 🦘✉️ in Hop to It (street ${s.n}). The mail must go through. Your turn.`,
	goat: 'Three streets, and every letter arrived. The Goat never got one. The Goat ate the mailman. The one before you.',
	debug: {
		/** One door left, and an empty road. */
		almost(s) {
			s.doors = s.doors.map((_, d) => d !== 2);
			for (const l of s.lanes) if (l.road) for (const i of l.items) i.off = 99;
		},
		/** On the last row of the river, on a log that stands still, below the middle door. */
		river(s) {
			const lane = laneAt(s, 1);
			lane.v = 0;
			lane.items.forEach((i, k) => Object.assign(i, { x: 5 + k * 7, dives: false }));
			Object.assign(s.hero, { x: 6, y: 1, hop: null });
		},
	},
});
