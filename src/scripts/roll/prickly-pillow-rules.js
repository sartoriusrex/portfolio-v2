// Pillow Fort, the rules: a rolled-up hedgehog, a trampoline and a fort made of pillows. No page in
// here, so scripts/fort-test.mjs can play it. The page is prickly-pillow-uprising.js.
//
// Everything is in pixels of the picture. A ball is { x, y, dx, dy }: dx and dy are only the
// direction, how fast it goes is the same for all of them (ballSpeed).

import { addPoints, DOOM_AT, loseLife, NO_HELP } from './retro-rules.js';

export const COLS = 11;
export const PW = 20; // a pillow
export const PH = 10;
export const W = COLS * PW;
export const H = 208;
export const TOP = 20; // where the fort starts
export const PAD_Y = 192; // the trampoline
export const LINE_Y = 126; // the clothesline, for the cat
const R = 4; // the hedgehog
/** Pixels per second. Keys start slowly, for small steps, and are at full speed after 0.2 seconds; most: a mouse or a finger. */
const PAD_SPEED = { from: 230, keys: 440, most: 2400 };
const STEEP = 0.34; // never flatter than this
export const POINTS = { row: 10, gift: 50, biscuit: 200, cat: 100, fort: 500 };
export const GIFTS = ['wide', 'twins', 'tea', 'honey', 'biscuit', 'iron'];
const LASTS = { tea: 12, honey: 14, iron: 12 };

/*
	The levels. speed: of the hedgehog in pixels per second, times `grows` for every later fort,
	without an end; hurry: after so many bounces it is so much faster, up to so much; late: seconds
	in one fort, then everything gets faster and faster; wide: the trampoline, `less` for every fort, down to 60%; firm: how many pillows
	need two hits, more in every fort; trunks: wooden ones that never break, from the second fort
	on; gifts: how many pillows hide something; irons: how many of those are hot irons.
*/
export const LEVEL = {
	easy: { lives: 5, speed: 120, grows: 1.06, hurry: [7, 0.04, 0.3], late: 60, wide: 46, less: 0.98, firm: 0, trunks: 0, gifts: 0.24, irons: 0.05 },
	medium: { lives: 3, speed: 145, grows: 1.07, hurry: [6, 0.04, 0.35], late: 55, wide: 40, less: 0.97, firm: 0.06, trunks: 2, gifts: 0.2, irons: 0.15 },
	hard: { lives: 3, speed: 205, grows: 1.1, hurry: [4, 0.05, 0.5], late: 45, wide: 34, less: 0.96, firm: 0.18, trunks: 3, gifts: 0.17, irons: 0.25 },
	impossible: { lives: 1, speed: 270, grows: 1.08, hurry: [4, 0.05, 0.5], late: 45, wide: 26, less: 0.96, firm: 0.4, trunks: 4, gifts: 0.08, irons: 0.6 },
};
export const WIN_FORT = 3; // taking it down on hard wins

/** The level as it is in fort n. */
export function inFort(level, n) {
	const { speed, grows, wide, less, firm, trunks } = LEVEL[level];
	const k = n - 1;
	return { speed: speed * grows ** k, wide: wide * Math.max(0.6, less ** k), firm: Math.min(0.7, firm + (level === 'easy' ? 0.03 : 0.06) * k), trunks: n < 2 ? 0 : Math.min(6, trunks + Math.floor(k / 2)) };
}

/** Plans of forts, seen from the middle: m is 0 there and 5 at the walls, y goes down. @type {((m: number, y: number) => boolean)[]} */
const PLANS = [
	(m, y) => !(y > 2 && m < 1), // a wall with a door
	(m, y) => y > 0 || m % 2 === 1, // battlements
	(m, y) => m <= y + 1, // a tent
	(m, y) => m !== 2 || y === 1, // three towers and a bridge
	(m, y) => m + Math.abs(y - 2) < 5 && !(m === 0 && y === 2), // a cushion with a button
	(m, y) => (m + y) % 2 === 0 || y === 0, // somebody was in a hurry
	(m, y) => y !== 2 || m > 3, // two floors
];

/**
 * @param {string} level
 * @param {{ rand?: () => number, help?: typeof NO_HELP, tell?: (what: string, x?: any) => void, held?: Set<string>, lives?: number, paddle?: boolean }} [o]
 */
export function newRun(level, { rand = Math.random, help = NO_HELP, tell = () => {}, held = new Set(), lives = 0, paddle = false } = {}) {
	/** @type {any} */
	const s = {
		level, rand, help, tell, held, paddle,
		t: 0, n: 1, popped: 0, score: 0, lives: Math.max(1, LEVEL[level].lives + lives), extraGiven: false,
		pillows: [], gone: [], balls: [], falling: [], cat: null, catIn: 0,
		pad: { x: W / 2, dip: 0, push: 0, pushed: 0 }, target: null, wide: false, tea: 0, honey: 0, iron: 0, wind: 0,
		tf: 0, late: false, dull: 0, batted: false, plough: 0, ploughUsed: false,
		phase: 'play', wait: 0, state: 'running', won: false,
	};
	newFort(s);
	return s;
}

function newFort(s) {
	const { rand, n, level } = s;
	const now = inFort(level, n);
	const plan = n === 1 ? PLANS[0] : PLANS[1 + Math.floor(rand() * (PLANS.length - 1))];
	const rows = Math.min(7, 5 + Math.floor((n - 1) / 3));
	s.pillows = [];
	for (let y = 0; y < rows; y++) for (let x = 0; x < COLS; x++) if (plan(Math.abs(x - 5), y % 5)) s.pillows.push({ x, y, row: rows - y, hits: 1, trunk: false, gift: '', paid: false });
	// The same on the left and on the right. Never two trunks side by side: nothing gets locked in.
	const at = (x, y) => s.pillows.find((p) => p.x === x && p.y === y);
	for (const p of s.pillows) if (p.x <= 5 && rand() < now.firm) for (const q of [p, at(10 - p.x, p.y)]) if (q) q.hits = 2;
	for (let tries = 0, left = now.trunks; left > 0 && tries < 80; tries++) {
		const p = s.pillows[Math.floor(rand() * s.pillows.length)];
		if (s.pillows.some((q) => q.trunk && Math.abs(q.x - p.x) < 2 && Math.abs(q.y - p.y) < 2)) continue;
		p.trunk = true;
		left--;
	}
	const { gifts, irons } = LEVEL[level];
	for (const p of s.pillows) {
		if (p.trunk || rand() > gifts * (s.help.is('Luck') ? 1.6 : 1)) continue;
		p.gift = rand() < irons ? 'iron' : GIFTS[Math.floor(rand() * 5)];
	}
	Object.assign(s, { gone: [], cat: null, catIn: 9 + rand() * 8, tf: 0, late: false, dull: 0, batted: false });
	serve(s);
}
/** A hedgehog on the trampoline, ready to go. */
function serve(s) {
	Object.assign(s, { balls: [{ x: s.pad.x, y: PAD_Y - R, dx: 0, dy: -1, stuck: 3, hits: 0, bored: 0 }], falling: [], wide: false, tea: 0, honey: 0, iron: 0, phase: 'play' });
}

export const doomed = (s) => s.level === 'impossible' && s.t >= DOOM_AT;
export const padWide = (s) => inFort(s.level, s.n).wide * (s.wide ? 1.45 : 1) * (s.iron > 0 ? 0.65 : 1) * (s.help.is('Big Gulp') ? 1.2 : 1) * (s.help.deus() ? 1.3 : 1) * (doomed(s) ? 0.5 : 1);
export function ballSpeed(s, b) {
	const { hurry: [every, more, most], late: from } = LEVEL[s.level];
	const late = 1 + Math.max(0, s.tf - from) * 0.008;
	return inFort(s.level, s.n).speed * (1 + Math.min(most, Math.floor(b.hits / every) * more)) * (doomed(s) ? 1.8 + (s.t - DOOM_AT) * 0.08 : late) * (s.tea > 0 || s.wind > 0 ? 0.7 : 1) * s.help.slow();
}
const ploughs = (s) => s.plough > 0 || s.help.deus();
export const left = (s) => s.pillows.filter((p) => !p.trunk).length;

function aimBall(b, dx, dy) {
	const far = Math.hypot(dx, dy) || 1;
	b.dx = dx / far;
	b.dy = dy / far;
	if (Math.abs(b.dy) >= STEEP) return;
	b.dy = (b.dy < 0 ? -1 : 1) * STEEP;
	b.dx = (b.dx < 0 ? -1 : 1) * Math.sqrt(1 - STEEP * STEEP);
}
/** Off the trampoline: the farther from its middle, the flatter. off: -1 to 1 */
const bounceOff = (b, off) => aimBall(b, Math.sin(off * 1.05), -Math.cos(off * 1.05));

export function press(s, key) {
	if (key === 'left' || key === 'right') s.target = null;
	if (key !== 'fire' || s.phase !== 'play') return;
	let sent = false;
	for (const b of s.balls) {
		if (b.stuck === null) continue;
		// Never straight up: that would only come straight back.
		const off = b.stuck / (padWide(s) / 2);
		bounceOff(b, Math.abs(off) < 0.12 ? (off < 0 ? -0.12 : 0.12) : off);
		b.stuck = null;
		sent = true;
	}
	if (sent) s.tell('go');
}
/** The mouse is at x (to), or a finger moved (by), in pixels. */
export function slide(s, { to, by }) {
	const half = padWide(s) / 2;
	s.target = Math.max(half, Math.min(W - half, to ?? (s.target ?? s.pad.x) + by));
}

/** The code kaioken: for 10 seconds, no pillow stops the hedgehog. Once per run. */
export function plough(s) {
	if (s.ploughUsed || s.state !== 'running' || s.level === 'impossible') return false;
	s.ploughUsed = true;
	s.plough = 10;
	s.tell('plough');
	return true;
}

function pop(s, p) {
	s.pillows.splice(s.pillows.indexOf(p), 1);
	s.gone.push(p);
	s.popped += 1;
	s.dull = 0;
	const n = p.paid ? 0 : POINTS.row * p.row;
	if (n) addPoints(s, n);
	p.paid = true;
	const [x, y] = [(p.x + 0.5) * PW, TOP + (p.y + 0.5) * PH];
	if (p.gift && !(p.gift === 'iron' && s.help.is('Sour Face'))) s.falling.push({ what: p.gift, x, y });
	p.gift = '';
	s.tell('pop', { x, y, n, row: p.row });
}
/** The hedgehog hits this one. Does it bounce back? */
function hit(s, b, p) {
	if (p.trunk) {
		b.bored += 1;
		s.tell('trunk');
		return true;
	}
	b.bored = 0;
	if (ploughs(s)) {
		pop(s, p);
		return false;
	}
	p.hits -= 1;
	if (p.hits > 0) s.tell('firm');
	else pop(s, p);
	return true;
}
/** What the hedgehog touches at (x, y), the nearest first. */
function touches(s, x, y) {
	if (y - R > TOP + 8 * PH) return null;
	let best = null;
	for (const p of s.pillows) {
		const [px, py] = [(p.x + 0.5) * PW, TOP + (p.y + 0.5) * PH];
		if (Math.abs(px - x) >= PW / 2 + R - 1 || Math.abs(py - y) >= PH / 2 + R - 1) continue;
		const far = Math.abs(px - x) / PW + Math.abs(py - y) / PH;
		if (!best || far < best.far) best = { p, far };
	}
	return best?.p ?? null;
}

/** One small step. false: it fell down. */
function fly(s, b, dist) {
	let x = b.x + b.dx * dist;
	if (x < R || x > W - R) {
		b.dx = x < R ? Math.abs(b.dx) : -Math.abs(b.dx);
		x = Math.max(R, Math.min(W - R, x));
		b.bored += 1;
		s.tell('wall');
	}
	let p = touches(s, x, b.y);
	if (p && hit(s, b, p)) b.dx = x < (p.x + 0.5) * PW ? -Math.abs(b.dx) : Math.abs(b.dx);
	else b.x = x;
	let y = b.y + b.dy * dist;
	if (y < R) {
		b.dy = Math.abs(b.dy);
		y = R;
		b.bored += 1;
		s.tell('wall');
	}
	p = touches(s, b.x, y);
	if (p && hit(s, b, p)) b.dy = y < TOP + (p.y + 0.5) * PH ? -Math.abs(b.dy) : Math.abs(b.dy);
	else b.y = y;

	const { cat } = s;
	if (cat && !cat.runs && Math.abs(b.x - cat.x) < 10 + R && Math.abs(b.y - (LINE_Y - 6)) < 6 + R) {
		cat.runs = true;
		b.dy = b.y < LINE_Y - 6 ? -Math.abs(b.dy) : Math.abs(b.dy);
		addPoints(s, POINTS.cat);
		s.tell('cat', { x: cat.x, y: LINE_Y - 8, n: POINTS.cat });
	}
	// Going around in circles between things that never break.
	if (b.bored > 14) {
		b.bored = 0;
		const a = Math.atan2(b.dy, b.dx) + (s.rand() < 0.5 ? -0.35 : 0.35);
		aimBall(b, Math.cos(a), Math.sin(a));
	}
	const half = padWide(s) / 2;
	if (b.dy > 0 && b.y >= PAD_Y - R && b.y < PAD_Y + 6 && Math.abs(b.x - s.pad.x) <= half + R - 1) {
		const off = Math.max(-1, Math.min(1, (b.x - s.pad.x) / half));
		b.y = PAD_Y - R;
		b.hits += 1;
		b.bored = 0;
		s.pad.dip = 0.18;
		if (s.honey > 0) {
			b.stuck = b.x - s.pad.x;
			s.tell('sticks');
			return true;
		}
		bounceOff(b, off);
		s.tell('bounce');
		tired(s);
		return true;
	}
	if (b.y > H - R && s.help.deus()) {
		b.y = H - R;
		b.dy = -Math.abs(b.dy);
		s.tell('bounce');
	}
	return b.y < H + 8;
}
/** The last three don't make anybody wait forever: after 9 bounces without a hit, one falls over. */
function tired(s) {
	if (left(s) > 3 || (s.dull += 1) < 9) return;
	s.dull = 0;
	const p = s.pillows.find((q) => !q.trunk);
	p.paid = true;
	p.gift = '';
	pop(s, p);
	s.tell('tired');
}

function catchGift(s, what) {
	if (what === 'biscuit') {
		const n = POINTS.biscuit * (s.help.is('Luck') ? 2 : 1);
		addPoints(s, n);
		return s.tell('gift', { what, n });
	}
	if (what !== 'iron') addPoints(s, POINTS.gift);
	if (what === 'wide') s.wide = true;
	else if (what === 'twins') {
		const b = s.balls.find((q) => q.stuck === null) ?? s.balls[0];
		for (const turn of [-0.5, 0.5]) {
			if (s.balls.length >= 6) break;
			const twin = { ...b, stuck: null, bored: 0, y: Math.min(b.y, PAD_Y - R - 1) };
			const a = Math.atan2(b.stuck === null ? b.dy : -1, b.stuck === null ? b.dx : 0) + turn;
			aimBall(twin, Math.cos(a), Math.sin(a));
			s.balls.push(twin);
		}
	} else s[what] = LASTS[what];
	s.tell('gift', { what, n: what === 'iron' ? 0 : POINTS.gift });
}

/** The last hedgehog is on the floor. b: that one */
function fell(s, b) {
	const { help } = s;
	const up = () => {
		b.x = Math.max(R, Math.min(W - R, b.x));
		b.y = PAD_Y - R - 1;
		aimBall(b, b.dx, -Math.abs(b.dy));
		s.balls = [b];
	};
	if (s.paddle && !s.batted) {
		s.batted = true;
		up();
		return s.tell('bat');
	}
	if (help.once('Toughness', 'The floor is soft. This once.')) return up();
	if (help.once('Big Burp', 'That one went up again.')) {
		up();
		const low = Math.max(...s.pillows.filter((p) => !p.trunk).map((p) => p.y));
		for (const p of s.pillows.filter((q) => q.y === low && !q.trunk)) pop(s, p);
		return s.tell('burp');
	}
	const free = help.safe();
	let back = 0;
	if (!free) loseLife(s);
	else {
		// Invulnerable: no life lost, but some pillows are put back.
		for (; back < 5 && s.gone.length; back++) s.pillows.push(Object.assign(s.gone.pop(), { hits: 1 }));
	}
	s.phase = 'hit';
	s.wait = 1.1;
	s.tell('caught', { free, back, x: b.x });
}

export function update(s, dt) {
	if (s.state !== 'running') return;
	const { pad, help } = s;
	s.t += dt;
	pad.dip = Math.max(0, pad.dip - dt);
	if (s.phase !== 'play') {
		s.wait -= dt;
		if (s.wait > 0) return;
		if (s.phase === 'hit' && s.lives > 0) {
			serve(s);
			s.wind = help.is('Second Wind') ? 8 : 0;
		} else if (s.phase === 'done' && !(s.level === 'hard' && s.n === WIN_FORT)) {
			s.n += 1;
			newFort(s);
			s.tell('next');
		} else {
			s.won = s.phase === 'done';
			s.state = 'over';
			s.tell('over');
		}
		return;
	}
	const slow = help.slow();
	const flying = s.balls.some((b) => b.stuck === null);
	if (flying) s.tf += dt * slow;
	if (!s.late && s.tf > LEVEL[s.level].late) {
		s.late = true;
		s.tell('late');
	}
	for (const k of ['tea', 'honey', 'iron', 'plough', 'wind']) if (flying || k === 'plough') s[k] = Math.max(0, s[k] - dt);

	// The trampoline.
	const half = padWide(s) / 2;
	const push = (s.held.has('right') ? 1 : 0) - (s.held.has('left') ? 1 : 0);
	pad.pushed = push && push === pad.push ? pad.pushed + dt : 0;
	pad.push = push;
	if (push) {
		s.target = null;
		pad.x += push * (PAD_SPEED.from + (PAD_SPEED.keys - PAD_SPEED.from) * Math.min(1, pad.pushed / 0.2)) * help.speed() * dt;
	} else if (s.target !== null) {
		const most = PAD_SPEED.most * help.speed() * dt;
		pad.x += Math.max(-most, Math.min(most, s.target - pad.x));
	}
	pad.x = Math.max(half, Math.min(W - half, pad.x));

	for (const b of [...s.balls]) {
		if (b.stuck !== null) {
			b.stuck = Math.max(-half, Math.min(half, b.stuck));
			b.x = Math.max(R, Math.min(W - R, pad.x + b.stuck));
			b.y = PAD_Y - R;
			continue;
		}
		let dist = ballSpeed(s, b) * dt;
		while (dist > 0 && b.stuck === null) {
			if (!fly(s, b, Math.min(2, dist))) {
				s.balls = s.balls.filter((q) => q !== b);
				if (!s.balls.length) fell(s, b);
				else s.tell('lost');
				break;
			}
			dist -= 2;
		}
		if (s.phase !== 'play') return;
	}

	for (const f of [...s.falling]) {
		f.y += 52 * slow * dt;
		const got = f.y > PAD_Y - 6 && f.y < PAD_Y + 8 && Math.abs(f.x - pad.x) < half + 6;
		if (got || f.y > H + 8) s.falling = s.falling.filter((q) => q !== f);
		if (got) catchGift(s, f.what);
	}

	// The cat, on the clothesline.
	if (s.cat) {
		s.cat.x += s.cat.dir * (s.cat.runs ? 120 : 22) * slow * dt;
		if (s.cat.x < -14 || s.cat.x > W + 14) s.cat = null;
	} else if (s.n > 1 && flying && !help.is('Sour Face') && (s.catIn -= dt * slow) <= 0) {
		const dir = s.rand() < 0.5 ? 1 : -1;
		s.cat = { x: dir > 0 ? -12 : W + 12, dir, runs: false };
		s.catIn = 12 + s.rand() * 10;
	}

	if (left(s)) return;
	addPoints(s, POINTS.fort);
	s.phase = 'done';
	s.wait = 1.8;
	s.tell('fort');
}

/** Where this hedgehog comes down, if nothing is in its way. */
export function landing(b) {
	if (b.stuck !== null || b.dy <= 0) return null;
	const wide = W - 2 * R;
	const x = b.x - R + (b.dx / b.dy) * (PAD_Y - R - b.y);
	const k = ((x % (2 * wide)) + 2 * wide) % (2 * wide);
	return R + (k > wide ? 2 * wide - k : k);
}
