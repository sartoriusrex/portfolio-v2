import { drawPaddle } from './golden-paddle.js';
import { drawSlowBadge } from './slow-mark.js';
import { retroGame, tone, tune } from './retro-game.js';
import { drawNumber } from './moonlit-larder-art.js';
import { aimAt, FAR, GROUND, heal, newRun, onSide, PLATES, press, SEATS, TOASTER, update, W, WIN_WAVE } from './hasty-crumpet-rules.js';
import { drawBird, drawMeadow, drawNut, drawPlate, drawPlug, drawRunner, drawSeated, drawSquirrel, drawToast, drawToaster } from './hasty-crumpet-art.js';

/*
	You're Toast: a toaster defends a picnic. Gulls drop squirrels, and once all four plates on one
	side are taken, somebody pulls the plug. It has no side of the die: it is a program on C:\>
	(green-glass-terminal).

	- The rules and the levels: hasty-crumpet-rules.js (tested by scripts/toast-test.mjs).
	- The pictures: hasty-crumpet-art.js. Everything around the game: retro-game.js.
*/

const sounds = {
	shoot: () => tone(520, 0.07, { to: 880, type: 'triangle', vol: 0.07 }),
	gull: () => tune([900, 1200, 800], 0.05, 0.06, { type: 'sawtooth', vol: 0.05 }),
	crow: () => tune([320, 260], 0.08, 0.1, { type: 'sawtooth', vol: 0.08 }),
	squirrel: () => tone(700, 0.08, { to: 1200, vol: 0.07 }),
	early: () => tune([880, 1320], 0.05, 0.08, { vol: 0.08 }),
	umbrella: () => tone(1000, 0.25, { to: 200, type: 'sine', vol: 0.1 }),
	nut: () => tune([500, 250], 0.04, 0.07, { type: 'square', vol: 0.08 }),
	bonk: () => tune([160, 120], 0.06, 0.1, { type: 'triangle', vol: 0.18 }),
	thud: () => tone(130, 0.12, { to: 60, type: 'triangle', vol: 0.16 }),
	land: () => tone(240, 0.12, { to: 180, vol: 0.08 }),
	drop: () => tone(1400, 0.7, { to: 500, type: 'sine', vol: 0.05 }),
	clang: () => tone(1800, 0.2, { to: 900, type: 'triangle', vol: 0.12 }),
	shoo: () => tone(300, 0.3, { to: 900, type: 'triangle', vol: 0.12 }),
	bat: () => tone(1400, 0.12, { to: 700, type: 'triangle', vol: 0.16 }),
	burp: () => tone(140, 0.45, { to: 60, type: 'sawtooth', vol: 0.14 }),
	heal: () => tune([523, 659, 784, 1047], 0.07, 0.1, { type: 'triangle', vol: 0.12 }),
	raid: () => tune([440, 392, 330, 262, 131], 0.13, 0.16, { type: 'triangle', vol: 0.16 }),
	'nut hit': () => tune([300, 200, 100], 0.07, 0.12, { type: 'sawtooth', vol: 0.12 }),
	wave: () => tune([523, 659, 784, 659, 1047], 0.09, 0.13, { type: 'triangle', vol: 0.14 }),
	life: () => tune([523, 659, 784, 1047], 0.08, 0.1, { vol: 0.1 }),
};
const SCORED = ['gull', 'crow', 'squirrel', 'early', 'umbrella', 'nut', 'bonk'];
const SIDES = ['left', 'right'];

/** Numbers that float up, crumbs, and what a screen reader says. */
function tell(event, x, s) {
	if (SCORED.includes(event)) {
		s.pops.push({ x: x.x, y: x.y, n: Math.round(x.n * s.help.points()), left: 0.9 });
		const color = event === 'crow' ? '#2c2c40' : event === 'gull' ? '#ffffff' : event === 'nut' ? '#b07a3e' : '#f0c078';
		for (let i = 0; i < 8; i++) s.bits.push({ x: x.x, y: x.y, vx: Math.cos(i * 0.8) * 40, vy: Math.sin(i * 0.8) * 40 - 20, left: 0.7, color });
		return;
	}
	if (event === 'shoot') s.kick = 1;
	if (event === 'land') return x.n < SEATS ? `A squirrel sits down on the ${SIDES[x.side]}. ${x.n} of ${SEATS} plates taken.` : undefined;
	if (event === 'drop') return 'A walnut is coming down!';
	if (event === 'shoo') return 'Deus Mode sends the whole side home.';
	if (event === 'bat') return 'The Golden Paddle clears the table. Once per wave.';
	if (event === 'heal') return 'Full health! Everybody goes home.';
	if (event === 'raid' || event === 'nut hit') {
		s.shake = 0.4;
		const why = event === 'raid' ? `All four plates on the ${SIDES[x.side]} are taken, and somebody pulls the plug.` : 'A walnut, right in the slot.';
		return `${why} ${x.free ? 'You can’t lose, but the wave starts over.' : s.lives > 0 ? `Lives left: ${s.lives}.` : ''}`;
	}
	if (event === 'wave') {
		s.pops.push({ x: W / 2, y: 90, n: Math.round(x.n * s.help.points()), left: 1.6, big: true });
		return `Wave ${s.n} is over. Everybody goes home.`;
	}
	if (event === 'next') return `Wave ${s.n}.`;
	if (event === 'again') return 'Plugged in again. Go on!';
	if (event === 'life') return 'An extra life!';
}

/** @param {CanvasRenderingContext2D} g @param {string} text */
function say(g, text, y, color = '#ffffff') {
	g.font = '16px VT323, monospace';
	g.textAlign = 'center';
	g.textBaseline = 'middle';
	const w = g.measureText(text).width + 12;
	g.fillStyle = 'rgb(12 18 32 / 0.75)';
	g.fillRect(W / 2 - w / 2, y - 8, w, 16);
	g.fillStyle = color;
	g.fillText(text, W / 2, y);
}

/** @param {CanvasRenderingContext2D} g */
function draw(g, s, { running, time, still, slow }) {
	const blink = still || time % 0.4 < 0.2;
	g.save();
	if (s.shake > 0 && !still) g.translate(Math.round(Math.sin(time * 70) * 2), 0);
	drawMeadow(g);
	const raid = s.phase === 'raid';
	for (const side of [0, 1]) {
		const n = onSide(s, side);
		// One plate left: this side is in danger.
		if (n === SEATS - 1 && blink && running) {
			g.fillStyle = 'rgb(255 60 60 / 0.35)';
			g.fillRect(side ? 162 : 14, 176, 104, 18);
		}
		for (let i = 0; i < SEATS; i++) drawPlate(g, side, i, s.seated.some((q) => q.side === side && q.plate === i));
	}
	const gone = raid ? Math.min(1, (2.4 - s.wait) / 1.1) : 0;
	for (const q of s.seated) {
		if (!raid || q.side !== s.side) drawSeated(g, q);
		else {
			// Off to the plug.
			const x = q.x + (TOASTER.x + (q.side ? 25 : -25) - q.x) * Math.min(1, gone);
			drawRunner(g, x, GROUND + 6 - Math.max(0, (gone - 0.7) / 0.3) * q.plate * 8, q.side === 1, !still && time % 0.2 < 0.1);
		}
	}
	if (raid && gone >= 1) drawPlug(g, TOASTER.x + (s.side ? 33 : -33), GROUND - 22, !s.side, still ? 0 : time);
	for (const q of s.leaving) drawRunner(g, q.x, GROUND + 2, q.side === 0, !still && time % 0.2 < 0.1);

	// Where the toast would fly.
	if (s.help.is('Sharp Eyes') && s.phase === 'play') {
		g.fillStyle = 'rgb(255 255 255 / 0.7)';
		for (let r = 26; r < 220; r += 9) g.fillRect(TOASTER.x + Math.sin(s.a) * r - 0.5, TOASTER.y - Math.cos(s.a) * r - 0.5, 1.4, 1.4);
	}
	const big = s.help.is('Big Gulp');
	for (const shot of s.shots) drawToast(g, shot.x, shot.y, still ? shot.a : shot.a + time * 9, { big, gold: s.help.deus() });
	const off = (raid && gone >= 1) || s.phase === 'nut hit';
	drawToaster(g, TOASTER.x, TOASTER.y, off ? FAR * (s.side ? 0.5 : -0.5) : s.a, { loaded: s.cool <= 0.12, on: !off, gold: s.help.deus(), big, kick: still ? 0 : s.kick, glad: s.phase === 'done' });
	for (const b of s.birds) drawBird(g, b, still || (time + b.y) % 0.36 < 0.18);
	for (const q of s.squirrels) drawSquirrel(g, q, still ? 0 : time);
	for (const n of s.nuts) {
		if (blink) {
			g.strokeStyle = '#ff5a4a';
			g.lineWidth = 1;
			g.beginPath();
			g.arc(n.x, n.y, 7, 0, Math.PI * 2);
			g.stroke();
		}
		drawNut(g, n, still ? 0 : time);
	}
	for (const b of s.bits) {
		g.fillStyle = b.color;
		g.fillRect(b.x, b.y, 1.7, 1.7);
	}
	for (const p of s.pops) drawNumber(g, p.n, Math.max(12, Math.min(W - 12, p.x)), Math.max(4, p.y - (still ? 6 : (1 - p.left) * 14)), p.big ? '#fff4b0' : '#ffffff', p.big ? 4 : 1);
	g.restore();
	if (!running) return;
	const last = [0, 1].find((side) => onSide(s, side) === SEATS - 1);
	if (raid) say(g, 'They pulled the plug!', 62, '#ffb0a0');
	else if (s.phase === 'nut hit') say(g, 'A walnut in the slot!', 62, '#ffb0a0');
	else if (s.phase === 'play' && last !== undefined) say(g, `Watch the ${SIDES[last]} side: one plate to go!`, 10, '#ffb0a0');
	else if (s.phase === 'play' && s.n === 1 && s.t < 7) say(g, 'Keep the squirrels off the plates!', 10);
	if (s.paddle && !s.batted) drawPaddle(g, 6, 6);
	if (slow) drawSlowBadge(g, W - 48, 4);
}

retroGame({
	slug: 'hasty-crumpet-barrage',
	newRun: (level, o) => Object.assign(newRun(level, o), { pops: [], bits: [], shake: 0, kick: 0, hues: 0 }),
	update(s, dt) {
		update(s, dt);
		s.shake -= dt;
		s.kick = Math.max(0, s.kick - dt * 8);
		for (const q of s.squirrels) q.hue ??= s.hues++;
		for (const p of s.pops) p.left -= dt;
		s.pops = s.pops.filter((p) => p.left > 0);
		for (const b of s.bits) {
			b.left -= dt;
			b.x += b.vx * dt;
			b.y += b.vy * dt;
			b.vy += 160 * dt;
		}
		s.bits = s.bits.filter((b) => b.left > 0);
	},
	draw,
	smooth: 3,
	stats: (s, level) => ({ wave: level === 'hard' ? `${s.n} of ${WIN_WAVE}` : String(s.n) }),
	sounds,
	tell,
	keys: { arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right', ' ': 'fire', arrowup: 'fire', w: 'fire' },
	press,
	aim(s, x, y, fire) {
		aimAt(s, x, y);
		if (fire) press(s, 'fire');
	},
	codes: { hesoyam: heal },
	// Shooting at nothing is fine, but it isn't worth gold.
	worth: (s) => s.cleared > 0,
	drank: (buff, s) => buff === 'Luck' && s.squirrels.forEach((q) => (q.gold ||= Math.random() < 0.25)),
	hello: (s) => `Wave 1. Turn with left and right, shoot toast with Space. Don’t let squirrels take all four plates on one side.${s.paddle ? ' The Golden Paddle clears one full side per wave.' : ''}`,
	title: (s) => (s.won ? 'Best thing since sliced bread!' : 'You’re toast'),
	reached: (s) => `wave ${s.n}`,
	share: (points, s) => `I defended a picnic with toast and got ${points} 🍞🐿️ in You’re Toast (wave ${s.n}). They brought umbrellas. Your turn.`,
	goat: 'The table is safe from squirrels. Nobody said anything about the Goat.',
	debug: {
		/** Three on the left, and a fourth on the way. */
		almost(s) {
			s.seated = [0, 1, 2].map((plate) => ({ x: PLATES[0][plate], side: 0, plate }));
			s.squirrels = [{ x: 30, y: GROUND - 40, t: 1, vy: 0, umbrella: true, gold: false }];
		},
		/** The wave is over once the sky is empty. */
		last(s) {
			Object.assign(s, { left: 0, birds: [], squirrels: [], nuts: [] });
		},
		nut: (s) => s.nuts.push({ x: 60, y: 40, vx: 0.54, vy: 0.84 }),
	},
});
