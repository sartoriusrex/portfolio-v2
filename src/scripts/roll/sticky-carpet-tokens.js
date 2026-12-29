// The arcade: what plays on the cabinets' screens while nobody does, the best scores, and the
// cabinet that is out of order. Which games stand here: lib/games.js (on). A new one
// needs a show below and its colors on the page.

import { vault } from '../../lib/vault.js';
import { drawCat, drawCheese, drawMouse } from './moonlit-larder-art.js';
import { drawGround, drawLog, drawRide, drawRoo } from './soggy-parcel-art.js';
import { drawBubble, drawEarth, drawMole, drawPest, drawPotato, drawPuff, drawTop, drawTrench } from './bargain-burrow-art.js';
import { siteSoundOff } from '../site-sound.js';
import { noteSecret } from '../../lib/achievements.js';
import { tone } from '../secrets/fx.js';

const [W, H] = [64, 72];
const ALIEN = [['.a...a.', '..aaa..', '.akaka.', 'aaaaaaa', 'a.aaa.a', '..a.a..'], ['.a...a.', 'a.aaa.a', 'aakakaa', '.aaaaa.', '..aaa..', '.a...a.']];
const SHIP = ['...c...', '...c...', '..ccc..', '.ccwcc.', 'ccccccc', 'c.c.c.c'];

function put(g, rows, color, x, y) {
	rows.forEach((row, ry) => {
		for (let rx = 0; rx < row.length; rx++) {
			if (row[rx] === '.') continue;
			g.fillStyle = row[rx] === 'k' ? '#05050c' : row[rx] === 'w' ? '#fefefe' : color;
			g.fillRect(Math.round(x) + rx, Math.round(y) + ry, 1, 1);
		}
	});
}

/** One picture of each show. t: seconds. @type {Record<string, (g: CanvasRenderingContext2D, t: number) => void>} */
const SHOWS = {
	'nebula-swarm-gauntlet'(g, t) {
		for (let i = 0; i < 22; i++) {
			g.fillStyle = i % 3 ? '#4a4a66' : '#acacac';
			g.fillRect((i * 29) % W, (i * 17 + t * (6 + (i % 3) * 5)) % H, 1, 1);
		}
		const sway = Math.round(Math.sin(t * 1.4) * 5);
		const shipX = 32 + Math.sin(t * 0.9) * 20;
		const shot = (t * 1.1) % 1;
		['#ff3cf0', '#39ff14', '#00ffff'].forEach((color, row) => {
			for (let i = 0; i < 5; i++) if ((row * 5 + i) % 15 !== Math.floor(t * 1.1) % 15) put(g, ALIEN[Math.floor(t * 2) % 2], color, 6 + i * 11 + sway, 8 + row * 10);
		});
		g.fillStyle = '#fff700';
		g.fillRect(Math.round(shipX), Math.round(60 - shot * 58), 1, 4);
		put(g, SHIP, '#00ffff', shipX - 3, 62);
	},
	'moonlit-larder-scamper'(g, t) {
		g.fillStyle = '#4a3164';
		for (const y of [10, 28, 46, 64]) g.fillRect(0, y, W, 5);
		g.fillStyle = '#8f6bc2';
		for (const y of [10, 28, 46, 64]) g.fillRect(0, y, W, 1);
		// The cats chase the mouse to the right; then it comes back, and it has had cheese.
		const lap = t % 9;
		const there = lap < 4.5;
		const x = there ? -10 + lap * 24 : 98 - (lap - 4.5) * 24;
		g.fillStyle = '#d9b98a';
		for (let i = 0; i < 8; i++) {
			g.fillRect(3 + i * 8, 21, 2, 2);
			if (there && 3 + i * 8 > x) g.fillRect(3 + i * 8, 39, 2, 2);
			g.fillRect(3 + i * 8, 57, 2, 2);
		}
		if (there) drawCheese(g, 59, 39);
		const tail = Math.floor(t * 5) % 2;
		drawMouse(g, x, 39, there ? 1 : 3, tail, { size: there ? 1 : 1.6, gold: !there });
		['duchess', 'slink', 'mitts'].forEach((id, i) => drawCat(g, id, there ? x - 18 - i * 13 : x - 20 - i * 13, 39, { look: { x: there ? 1 : -1, y: 0 }, mood: there ? '' : 'scared' }));
	},
	'bargain-burrow-bubbles'(g, t) {
		for (let y = 1; y < 5; y++) for (let x = 0; x < 4; x++) drawEarth(g, x, y);
		drawTop(g, W);
		drawTrench(g, 8, 40, 56, 40);
		drawTrench(g, 24, 20, 24, 40);
		drawPotato(g, 40, 49);
		// Four puffs, and up it goes.
		const lap = t % 5;
		const puffs = Math.max(0, Math.min(4, Math.floor((lap - 1) / 0.5)));
		const up = Math.max(0, lap - 3);
		const x = 54 - Math.min(lap, 1) * 8;
		drawPest(g, 'slug', x, 40 - up * 34, { left: true, step: puffs ? 0 : Math.floor(t * 6) % 2 });
		if (puffs) drawBubble(g, x, 40 - up * 34, 5 + puffs * 2.4);
		if (puffs < 4 && lap > 1 && lap % 0.5 < 0.2) drawPuff(g, 14, 40, [1, 0], 24);
		drawMole(g, 'right', 13, 40);
	},
	'soggy-parcel-boulevard'(g, t) {
		drawGround(g, 'river', -2, W, t);
		drawLog(g, ((t * 9) % 100) - 36, -2, 34);
		drawGround(g, 'grass', 14, W, 0);
		drawGround(g, 'road', 30, W, 0);
		drawGround(g, 'road', 46, W, 0);
		drawGround(g, 'walk', 62, W, 0);
		// She looks, lets one pass, and hops over; then somebody else has mail.
		const lap = t % 5;
		const hops = Math.max(0, Math.min(3, (lap - 1.6) / 0.35));
		const k = hops % 1;
		drawRide(g, 'car', Math.floor(t / 5), 80 - lap * 60, 46, 24, true);
		drawRide(g, 'cheese', 0, lap * 44 - 170, 30, 40, false);
		drawRoo(g, 'up', 24, 58 - Math.floor(hops) * 15 - k * 15, { up: Math.sin(k * Math.PI) * 5 });
	},
};

const still = () => document.documentElement.classList.contains('motion-off');
const screens = [.../** @type {NodeListOf<HTMLCanvasElement>} */ (document.querySelectorAll('[data-show]'))].map((c) => ({ g: c.getContext('2d'), show: SHOWS[c.dataset.show] }));
let t = 2;
function draw() {
	for (const { g, show } of screens) {
		g.fillStyle = '#05050c';
		g.fillRect(0, 0, W, H);
		g.imageSmoothingEnabled = false;
		show?.(g, t);
	}
}
draw();
// 15 pictures a second are enough for an old monitor.
setInterval(() => {
	if (still() || document.hidden) return;
	t += 1 / 15;
	draw();
}, 1000 / 15);

for (const el of /** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll('[data-best]'))) {
	try {
		const best = Math.max(...JSON.parse(vault.getItem(`${el.dataset.best}.scores`) || '[]').map((e) => e.score));
		if (best > 0) el.textContent = `HI ${best.toLocaleString('en-US')}`;
	} catch {}
}

function tell(/** @type {string} */ text) {
	const say = document.getElementById('hall-say');
	say.textContent = '';
	setTimeout(() => (say.textContent = text), 30);
}

const ATE = ['It ate your franc. It isn’t sorry.', 'Clunk. That was another franc.', 'You read the note, right?', 'The machine burps. Your money is gone.', 'Somewhere inside, a small light goes on. Then it goes off again.'];
let eaten = 0;
for (const cab of document.querySelectorAll('.cab--broken'))
	cab.addEventListener('click', () => {
		tell(ATE[eaten++ % ATE.length]);
		cab.classList.remove('ate');
		void (/** @type {HTMLElement} */ (cab).offsetWidth);
		cab.classList.add('ate');
		if (siteSoundOff()) return;
		tone({ freq: 1800, type: 'square', dur: 0.05, vol: 0.06 });
		tone({ freq: 140, type: 'square', at: 0.12, dur: 0.14, vol: 0.12 });
	});

// ---------- the loose corner of the carpet ----------

const GUM = ['...ppppp...', '..pPPpppp..', '.pPpppppppp', '.pwwpppwwp.', 'ppwkpppwkpp', 'ppppppppppp', 'pppprrrpppp', '.ppppppppp.'];
const GUM_COLORS = { p: '#f08ac0', P: '#ffc4e4', w: '#ffffff', k: '#1a1024', r: '#8a2f62' };
const TALK = ['Somebody made of chewing gum looks up at you. “Is it still 1988?”', '“Have you got a coin? I dropped mine in 1991.”', '“You are standing on my sister.”', '“Close it, please. There’s a draft.”'];
const corner = document.getElementById('corner');
const floor = corner.querySelector('canvas').getContext('2d');
let lifted = 0; // 0 to 1
let open = false;
let looks = 0;
let closing = 0;

function drawCorner() {
	const g = floor;
	const shape = (/** @type {string} */ color, /** @type {number[][]} */ ...points) => {
		g.fillStyle = color;
		g.beginPath();
		for (const [x, y] of points) g.lineTo(x, y);
		g.fill();
	};
	g.clearRect(0, 0, 72, 44);
	// The hole reaches from the bottom left to the right edge; the fold lies on top of it.
	const left = 48 - lifted * 44;
	const top = 26 - lifted * 24;
	shape('#0a0610', [left, 44], [72, top], [72, 44]);
	if (lifted > 0.3) {
		g.save();
		g.beginPath();
		for (const [x, y] of [[left, 44], [72, top], [72, 44]]) g.lineTo(x, y);
		g.clip();
		const y = Math.round(44 - (lifted - 0.3) * 38);
		GUM.forEach((row, ry) => [...row].forEach((c, rx) => c !== '.' && ((g.fillStyle = GUM_COLORS[c]), g.fillRect(38 + rx * 2, y + ry * 2, 2, 2))));
		g.restore();
	}
	const tip = [left + 6 - lifted * 4, top + 6 - lifted * 4];
	shape('#8d7ab8', [left, 44], [72, top], tip);
	shape('#6a5894', [left, 44], [left + 6, 40], tip);
}
function moveCorner(/** @type {boolean} */ up) {
	open = up;
	if (still()) {
		lifted = up ? 1 : 0;
		return drawCorner();
	}
	const id = setInterval(() => {
		lifted = Math.min(1, Math.max(0, lifted + (up ? 0.08 : -0.12)));
		drawCorner();
		if (open !== up || lifted === (up ? 1 : 0)) clearInterval(id);
	}, 33);
}
drawCorner();
corner.addEventListener('click', () => {
	clearTimeout(closing);
	closing = window.setTimeout(() => moveCorner(false), 7000);
	tell(TALK[looks++ % TALK.length]);
	if (!open) {
		moveCorner(true);
		if (!siteSoundOff()) for (let i = 0; i < 6; i++) tone({ freq: 180 + i * 45, type: 'sawtooth', at: i * 0.05, dur: 0.05, vol: 0.05 }); // sticky
	}
	if (!siteSoundOff()) [330, 262, 392].forEach((f, i) => tone({ freq: f, type: 'triangle', at: 0.45 + i * 0.11, dur: 0.1, vol: 0.1 }));
	noteSecret('arcade-carpet', { zeusAfter: 8000 });
});
