// The arcade: what plays on the cabinets' screens while nobody does, the best scores, and the
// two cabinets that are out of order. Which games stand here: lib/games.js (on). A new one
// needs a show below and its colors on the page.

import { vault } from '../../lib/vault.js';
import { drawCat, drawCheese, drawMouse } from './moonlit-larder-art.js';
import { siteSoundOff } from '../site-sound.js';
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

const ATE = ['It ate your franc. It isn’t sorry.', 'Clunk. That was another franc.', 'You read the note, right?', 'The machine burps. Your money is gone.', 'Somewhere inside, a small light goes on. Then it goes off again.'];
let eaten = 0;
for (const cab of document.querySelectorAll('.cab--broken'))
	cab.addEventListener('click', () => {
		const say = document.getElementById('hall-say');
		say.textContent = '';
		setTimeout(() => (say.textContent = ATE[eaten++ % ATE.length]), 30);
		cab.classList.remove('ate');
		void (/** @type {HTMLElement} */ (cab).offsetWidth);
		cab.classList.add('ate');
		if (siteSoundOff()) return;
		tone({ freq: 1800, type: 'square', dur: 0.05, vol: 0.06 });
		tone({ freq: 140, type: 'square', at: 0.12, dur: 0.14, vol: 0.12 });
	});
