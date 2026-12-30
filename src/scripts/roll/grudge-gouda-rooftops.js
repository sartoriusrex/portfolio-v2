import { drawPaddle } from './golden-paddle.js';
import { drawSlowBadge } from './slow-mark.js';
import { retroGame, tone, tune } from './retro-game.js';
import { drawNumber } from './moonlit-larder-art.js';
import { aimAt, H, newRun, path, press, update, W, WIN_ROUND } from './grudge-gouda-rules.js';
import { chimneyOf, drawChimney, drawHouse, drawRaccoon, drawSky, drawWheel } from './grudge-gouda-art.js';

/*
	Cheese Feud: two raccoons, two roofs, exploding cheese, and the wind. In turns; aimed with the
	arrow keys, the buttons, or by pulling on the game. It has no side of the die: it is one of the
	programs on the DOS computer (green-glass-terminal).

	- The rules and the levels: grudge-gouda-rules.js (tested by scripts/feud-test.mjs).
	- The pictures: grudge-gouda-art.js. Everything around the game: retro-game.js.
*/

const sounds = {
	throw: () => tone(240, 0.35, { to: 760, vol: 0.06 }),
	rivalThrow: () => tone(200, 0.35, { to: 600, type: 'triangle', vol: 0.13 }),
	boom: () => {
		tone(120, 0.4, { to: 30, type: 'sawtooth', vol: 0.15 });
		tone(420, 0.12, { to: 60, vol: 0.08 });
	},
	hit: () => tune([523, 659, 784, 1047, 784, 1047], 0.09, 0.11, { at: 0.2, vol: 0.09 }),
	hurt: () => tone(180, 0.14, { to: 90, type: 'sawtooth', vol: 0.08 }),
	caught: () => tune([392, 330, 262, 196], 0.14, 0.16, { type: 'triangle', vol: 0.16 }),
	bat: () => tone(1400, 0.12, { to: 700, type: 'triangle', vol: 0.16 }),
	bounce: () => tone(300, 0.2, { to: 900, type: 'triangle', vol: 0.12 }),
	life: () => tune([523, 659, 784, 1047], 0.08, 0.1, { vol: 0.1 }),
};

const wind = (s) => (!s.wind ? 'No wind.' : `Wind: ${Math.abs(s.wind)} mph to the ${s.wind > 0 ? 'right' : 'left'}.`);
/** What just happened: crumbs, numbers, and what a screen reader says. */
function tell(what, x, s) {
	if (what === 'boom') {
		s.booms.push({ ...x, left: 0.45 });
		for (let i = 0; i < 14; i++) {
			const a = Math.random() * Math.PI * 2;
			const v = 25 + Math.random() * 70;
			s.bits.push({ x: x.x, y: x.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, left: 0.5 + Math.random() * 0.5, color: ['#ffd84a', '#f0e2b0', '#a0644a'][i % 3] });
		}
	}
	if (what === 'hurt') {
		// Several crumbs at once: one number.
		const last = s.hurts.find((h) => h.me === x.me && h.left > 0.9);
		if (last) last.n += x.n;
		else s.hurts.push({ ...x, y: x.y - 14, left: 1.3 });
		if (x.how === 'crumb') return;
		const hp = x.me ? `You have ${x.left} HP.` : `Your rival has ${x.left} HP.`;
		return `${{ direct: 'Direct hit!', close: 'Close!', fall: x.me ? 'You fall.' : 'Your rival falls.' }[x.how]} ${hp}`;
	}
	if (what === 'hit') {
		s.pops.push({ x: x.x, y: x.y - 34, n: x.n, left: 1.6 });
		return `${x.own ? 'Your rival knocked themselves out.' : 'Knockout!'} ${x.n} more points.`;
	}
	if (what === 'missed') return Math.abs(x.by) < 3 ? 'So close.' : `${Math.abs(x.by)} too ${x.by < 0 ? 'short' : 'far'}.`;
	if (what === 'turn') return `Your turn. You have ${s.hp} HP, your rival ${s.foe}.`;
	if (what === 'caught') return x.own ? 'You knocked yourself out.' : 'You are out. Cheese everywhere.';
	if (what === 'cleared') return `Round ${s.n}. You have ${s.hp} HP, your new rival ${s.foe}. ${wind(s)} Your turn.`;
	if (what === 'life') return '10,000 points: all your HP is back!';
	if (what === 'bat') return 'The Golden Paddle bats the cheese away. Once per round.';
	if (what === 'bounce') return 'It bounces off. Nothing can hurt you.';
}

// ---------- drawing ----------

/** The town is only drawn again when it has a new hole. */
const layer = { houses: null, holes: -1, sky: null, town: null };
function town(s) {
	if (layer.houses !== s.houses) {
		layer.houses = s.houses;
		layer.holes = -1;
		for (const k of ['sky', 'town']) {
			layer[k] = document.createElement('canvas');
			layer[k].width = W;
			layer[k].height = H;
		}
		drawSky(layer.sky.getContext('2d'), W, H, s.town);
	}
	if (layer.holes === s.holes.length) return;
	layer.holes = s.holes.length;
	const g = layer.town.getContext('2d');
	g.globalCompositeOperation = 'source-over';
	g.clearRect(0, 0, W, H);
	for (const b of s.houses) {
		const c = chimneyOf(b);
		if (c) drawChimney(g, c);
		drawHouse(g, b, H);
	}
	g.globalCompositeOperation = 'destination-out';
	for (const o of s.holes) for (let y = -o.r; y <= o.r; y++) for (let x = -o.r; x <= o.r; x++) if (x * x + y * y < o.r * o.r) g.fillRect(Math.round(o.x) + x, Math.round(o.y) + y, 1, 1);
}

/** Under the feet, where no cheese comes from. The more HP somebody can have, the longer. */
function drawHP(g, who, hp, most) {
	const part = hp / most;
	const long = Math.max(14, Math.min(44, Math.round(most / 5)));
	const x = Math.max(1, Math.min(W - long - 3, Math.round(who.x - long / 2) - 1));
	const y = Math.round(who.y) + 9;
	g.fillStyle = '#14101c';
	g.fillRect(x, y, long + 2, 4);
	g.fillStyle = part > 0.5 ? '#6ae06a' : part > 0.25 ? '#ffc83a' : '#ff5a4a';
	g.fillRect(x + 1, y + 1, Math.max(1, Math.round(long * part)), 2);
}

/** @param {CanvasRenderingContext2D} g */
function draw(g, s, { running, time, still, slow }) {
	town(s);
	g.drawImage(layer.sky, 0, 0);
	// Smoke goes where the wind goes.
	for (const b of s.houses) {
		const c = chimneyOf(b);
		if (!c || s.holes.some((o) => Math.hypot(o.x - c.x, o.y - c.y) < o.r + 4)) continue;
		for (let i = 0; i < 6; i++) {
			const k = ((still ? 0 : time * 0.45) + i / 6 + b.look * 0.13) % 1;
			g.fillStyle = `rgba(226, 222, 240, ${0.5 * (1 - k)})`;
			const size = 2 + Math.round(k * 3);
			g.fillRect(Math.round(c.x + 2 + s.wind * k * k * 2.6), Math.round(c.y - 3 - k * 24), size, size);
		}
	}
	g.drawImage(layer.town, 0, 0);

	const aiming = running && s.phase === 'aim';
	if (aiming) {
		const part = s.help.deus() ? 1 : s.help.is('Sharp Eyes') ? 0.5 : 0;
		if (part) {
			g.fillStyle = '#9ae8ff';
			for (const p of path(s, part)) g.fillRect(Math.round(p.x), Math.round(p.y), 1, 1);
		}
		// As long as the throw is strong.
		const a = (s.angle * Math.PI) / 180;
		for (let i = 8; i <= s.power; i += 6) {
			g.fillStyle = i % 12 < 6 ? '#ffffff' : '#ffd84a';
			g.fillRect(Math.round(s.you.x + Math.cos(a) * i), Math.round(s.you.y - 10 - Math.sin(a) * i), 2, 2);
		}
		drawWheel(g, s.you.x + 4, s.you.y - 11, { size: 0.75 });
	}
	const falls = (who, name) => {
		const out = s.loser === name;
		if (!out || still) return { x: who.x, y: who.y, sad: out, spin: 0 };
		const k = 1.8 - s.wait; // up, over, and gone
		return { x: who.x + (name === 'you' ? -30 : 30) * k, y: who.y - 90 * k + 130 * k * k, sad: true, spin: k * 7 };
	};
	const cheers = s.loser && !still && Math.floor(time * 6) % 2 === 0;
	const you = falls(s.you, 'you');
	drawRaccoon(g, you.x, you.y - (cheers && s.loser === 'rival' ? 3 : 0), { ...you, gold: s.help.deus(), up: aiming || s.loser === 'rival' });
	const rival = falls(s.rival, 'rival');
	drawRaccoon(g, rival.x, rival.y - (cheers && s.loser === 'you' ? 3 : 0), { ...rival, left: true, scarf: '#3f8cff', gold: s.gold, up: s.loser === 'you' });

	if (running) {
		if (s.loser !== 'you') drawHP(g, s.you, s.hp, s.most);
		if (s.loser !== 'rival') drawHP(g, s.rival, s.foe, s.foeMost);
	}
	for (const c of s.crumbs) {
		g.fillStyle = c.mine ? '#ffd84a' : '#f0e2b0';
		g.fillRect(Math.round(c.x) - 1, Math.round(c.y) - 1, 3, 3);
		g.fillStyle = '#a06a18';
		g.fillRect(Math.round(c.x), Math.round(c.y) + 1, 2, 1);
	}
	for (const w of s.wheels) {
		const size = w.mine && (s.help.is('Big Gulp') || s.help.deus()) ? 1.6 : 1;
		if (w.y < -4) {
			// Above the picture: an arrow where it is.
			g.fillStyle = '#ffd84a';
			for (let i = 0; i < 3; i++) g.fillRect(Math.round(w.x) - i, 2 + i, i * 2 + 1, 1);
		} else drawWheel(g, w.x, w.y, { a: still ? 0 : w.t * 9, size, gold: w.mine });
	}
	for (const b of s.booms) {
		const k = 1 - b.left / 0.45;
		for (const [c, r] of /** @type {[string, number][]} */ ([['#e8743a', 1], ['#ffd84a', 0.75], ['#fff8d8', 0.4]])) {
			g.fillStyle = c;
			g.beginPath();
			g.arc(Math.round(b.x), Math.round(b.y), b.r * r * (still ? 1 : Math.sin(Math.min(1, k * 1.3) * Math.PI * 0.8) + 0.2), 0, Math.PI * 2);
			g.fill();
		}
	}
	for (const f of s.bits) {
		g.fillStyle = f.color;
		g.fillRect(Math.round(f.x), Math.round(f.y), 2, 2);
	}
	for (const p of s.pops) drawNumber(g, p.n, p.x, Math.max(16, Math.round(p.y - (still ? 0 : (1.6 - p.left) * 10))), '#ffffff', 2);

	g.font = '16px VT323, monospace';
	g.textAlign = 'center';
	g.textBaseline = 'middle';
	for (const h of s.hurts) {
		const y = Math.max(26, Math.round(h.y - (still ? 0 : (1.3 - h.left) * 14)));
		g.fillStyle = '#1a1020';
		for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.fillText(`-${h.n}`, h.x + dx, y + dy);
		g.fillStyle = h.me ? '#ff8a7a' : '#ffffff';
		g.fillText(`-${h.n}`, h.x, y);
	}

	if (!running) return;
	// The wind: how fast, and an arrow that is longer when it is stronger.
	const mph = Math.abs(s.wind);
	g.fillStyle = 'rgba(10, 8, 24, 0.6)';
	g.fillRect(W / 2 - 50, 3, 100, 16);
	g.fillStyle = '#ffffff';
	g.font = '16px VT323, monospace';
	g.textBaseline = 'middle';
	g.textAlign = 'center';
	if (!mph) g.fillText('no wind', W / 2, 11);
	else {
		// The number stays in the middle, the arrow is on the side the wind blows to.
		const dir = Math.sign(s.wind);
		const long = 6 + Math.round(mph * 0.5);
		g.fillText(`${mph} mph`, W / 2 - dir * 12, 11);
		const from = W / 2 + dir * 14;
		g.fillRect(dir > 0 ? from : from - long, 10, long, 2);
		for (let i = 0; i < 5; i++) g.fillRect(dir > 0 ? from + long + 3 - i : from - long - 4 + i, 11 - i, 1, i * 2);
	}
	g.textAlign = 'left';
	if (aiming) {
		// Down in the middle: below every roof somebody can stand on.
		g.fillStyle = 'rgba(10, 8, 24, 0.6)';
		g.fillRect(W / 2 - 66, H - 19, 132, 16);
		g.fillStyle = '#ffe28a';
		g.textAlign = 'center';
		g.fillText(`Angle ${Math.round(s.angle)}  Power ${Math.round(s.power)}`, W / 2, H - 11);
		g.textAlign = 'left';
	}
	if (s.paddle && !s.batted) drawPaddle(g, 3, 3);
	if (slow) drawSlowBadge(g, 14, 4);
}

const move = (list, dt) => {
	for (const f of list) {
		f.left -= dt;
		f.vy = (f.vy ?? 0) + (f.color ? 160 * dt : 0);
		f.x += (f.vx ?? 0) * dt;
		f.y += (f.vy ?? 0) * dt;
	}
	return list.filter((f) => f.left > 0);
};

retroGame({
	slug: 'grudge-gouda-rooftops',
	newRun: (level, o) => Object.assign(newRun(level, o), { pops: [], bits: [], booms: [], hurts: [] }),
	update(s, dt) {
		update(s, dt);
		s.pops = move(s.pops, dt);
		s.bits = move(s.bits, dt);
		s.booms = move(s.booms, dt);
		for (const h of s.hurts) h.left -= dt;
		s.hurts = s.hurts.filter((h) => h.left > 0);
	},
	draw,
	moving(s, keep) {
		for (const list of [[s.you, s.rival], s.wheels, s.bits, s.crumbs]) for (const o of list) keep(o, 'x', 'y');
	},
	stats: (s, level) => ({ lives: s.help.deus() ? '∞' : String(s.hp), round: level === 'hard' ? `${s.n} of ${WIN_ROUND}` : String(s.n) }),
	sounds,
	tell,
	keys: { arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down', arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right', ' ': 'fire' },
	press,
	aim: (s, x, y, fire, down) => down && aimAt(s, x, y),
	// Taking your time is fine, but it isn't worth gold.
	worth: (s) => s.beaten > 0,
	hello: (s) => `Go! Round 1. Up and down change the angle, left and right the power, Space throws. ${wind(s)}${s.paddle ? ' The Golden Paddle bats away one cheese per round.' : ''}`,
	title: (s) => (s.won ? 'The roofs are yours!' : 'Cheesed'),
	reached: (s) => `round ${s.n}`,
	share: (points, s) => `I settled ${s.beaten} ${s.beaten === 1 ? 'grudge' : 'grudges'} for ${points} in Cheese Feud 🦝🧀 (round ${s.n}). The old town will never smell the same. Your turn.`,
	goat: 'Five knockouts, and hardly a roof left. The Goat has brought crackers.',
	debug: {
		/** One more crumb, and the rival is out. */
		almost: (s) => (s.foe = 1),
	},
});
