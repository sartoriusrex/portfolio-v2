// You're Toast, the pictures: a toaster, gulls and crows, and squirrels with umbrellas who came for
// lunch. All our own.

import { pixels } from './moonlit-larder-art.js';
import { GROUND, H, PLATES, W } from './hasty-crumpet-rules.js';

const box = (g, color, x, y, w, h) => {
	g.fillStyle = color;
	g.fillRect(x, y, w, h);
};
const third = (/** @type {number} */ v) => Math.round(v * 3) / 3;
/** Draws at (x, y), turned around if it looks the other way. */
function placed(g, x, y, flip, draw) {
	g.save();
	g.translate(third(x), third(y));
	if (flip) g.scale(-1, 1);
	draw();
	g.restore();
}

/** @type {HTMLCanvasElement | null} */
let meadow = null;
/** The sky, the hills and the blanket. It never changes, so it is painted once. */
export function drawMeadow(g) {
	if (!meadow) {
		meadow = document.createElement('canvas');
		meadow.width = W;
		meadow.height = H;
		const c = meadow.getContext('2d');
		['#3a5a9c', '#4a72b4', '#5e8cc8', '#7aa8d8', '#9cc4e4', '#c4dcea', '#e8e6d0'].forEach((color, i) => box(c, color, 0, i * 22, W, 30));
		c.fillStyle = '#ffe9a0';
		c.beginPath();
		c.arc(228, 34, 11, 0, Math.PI * 2);
		c.fill();
		for (const [x, y, w] of [[34, 30, 34], [120, 48, 26], [196, 66, 40], [60, 82, 22]]) {
			box(c, '#ffffff66', x, y, w, 4);
			box(c, '#ffffff66', x + 5, y - 3, w - 14, 3);
		}
		for (let x = 0; x < W; x++) {
			const far = 130 + Math.sin(x / 31) * 8 + Math.sin(x / 13) * 2;
			box(c, '#6d9a78', x, Math.round(far), 1, H);
			const near = 150 + Math.sin(x / 22 + 2) * 6;
			box(c, '#4f8453', x, Math.round(near), 1, H);
		}
		for (const [x, y] of [[8, 142], [22, 146], [262, 140], [246, 146], [112, 148], [172, 149]]) {
			box(c, '#5a3a22', x - 1, y + 6, 3, 8);
			for (const [w, up] of [[11, 0], [9, -4], [5, -8]]) box(c, '#2f5e3c', x - (w - 1) / 2, y + up, w, 6);
		}
		box(c, '#5f9a48', 0, 166, W, H);
		for (let x = 0; x < W; x += 5) box(c, x % 2 ? '#77b257' : '#4f873c', x, 167 + ((x * 7) % 30), 2, 1);
		// The blanket, in front of the toaster's stump on both sides.
		for (const from of [14, 162]) {
			box(c, '#7a1f2a', from, 176, 104, 18);
			for (let x = 0; x < 13; x++) for (let y = 0; y < 2; y++) box(c, (x + y) % 2 ? '#d8404c' : '#f8ece0', from + x * 8, 176 + y * 8, 8, 8);
			for (let x = 0; x < 104; x += 4) box(c, '#f8ece0', from + x, 194, 2, 2);
		}
		// A tree stump to stand on.
		box(c, '#4a2f1c', 124, 172, 32, 22);
		box(c, '#6e4a2c', 126, 172, 28, 21);
		box(c, '#8a6038', 126, 172, 3, 21);
		box(c, '#d8b078', 124, 170, 32, 4);
		box(c, '#b88c54', 128, 171, 24, 1);
	}
	g.drawImage(meadow, 0, 0);
}

/** A plate, with a sandwich as long as nobody sits there. */
export function drawPlate(g, side, n, taken) {
	const x = PLATES[side][n];
	box(g, '#8898a8', x - 8, GROUND + 8, 16, 2);
	box(g, '#ffffff', x - 8, GROUND + 6, 16, 2);
	box(g, '#dfe8f0', x - 6, GROUND + 7, 12, 1);
	if (taken) return;
	box(g, '#e8b868', x - 4, GROUND + 1, 9, 2);
	box(g, '#58b848', x - 5, GROUND + 3, 11, 1);
	box(g, '#e85848', x - 4, GROUND + 4, 9, 1);
	box(g, '#c89048', x - 4, GROUND + 5, 9, 1);
}

const GULL = [
	['..ww..........ww..', '...wwg......gww...', '....wwg....gww....', '.....wwwwwwww.....', '......wwwwwwwkw...', '.....wwwwwwwwwwoo.', '...ggwwwwwwww.....', '.......oo.........'],
	['..................', '..................', '.............ww...', '.....wwwwwwwwwkw..', '...ggwwwwwwwwwwwoo', '..ggwwggggwww.....', '....wgg...oo......', '...wg.............'],
];
const FEATHERS = { gull: { w: '#ffffff', g: '#a8b8c8', k: '#1a2030', o: '#ff9a2a' }, gold: { w: '#ffe068', g: '#c89018', k: '#1a2030', o: '#ff7a2a' }, crow: { w: '#2c2c40', g: '#14141f', k: '#ffe25a', o: '#70707c' } };
export const drawBird = (g, b, up) => placed(g, b.x, b.y, b.vx < 0, () => pixels(g, GULL[up ? 0 : 1], FEATHERS[b.crow ? 'crow' : b.gold ? 'gold' : 'gull'], -9, -4));

const SQUIRREL = {
	// Hanging on an umbrella, or falling without one.
	hangs: ['....b.b....', '....bbb..tt', '....bkbn.tt', 'b..bbbbb.tt', '.bbbcccbbt.', '...bcccbtt.', '...bcccbt..', '...bbbbb...', '...b...b...'],
	falls: ['b..b.b...b.', '.b.bbb..b..', '..bbkkbb.tt', '...bmmb.ttt', '...bcccbtt.', '...bcccbt..', '..bbbbbb...', '.b....b....'],
	sits: ['....b.b....', 'tt..bbb....', 'tt..bkbn...', 'tt.bbbbb...', '.trrrrrb...', '.tbrrrbbs..', '.tbcccbss..', '..bbbbbb...'],
	runs: ['......b.b..', 'tt....bbb..', '.tt...bkbn.', '.ttbbbbbb..', '..bbbbccb..', '..bb..bb...', '.b.....bb..'],
};
const FUR = { b: '#b5602c', c: '#f0c896', k: '#1a1010', n: '#3a1a10', t: '#d88444', r: '#e83848', s: '#e8b868', m: '#7a1818' };
const GOLD = { ...FUR, b: '#e0a818', t: '#ffd84a', c: '#fff0b0' };
export function drawUmbrella(g, x, y, hue) {
	const [main, dark] = [['#e84a6a', '#a82848'], ['#4a9ae8', '#2868a8'], ['#58b858', '#2f7a3a'], ['#e8a838', '#a87018']][hue % 4];
	pixels(g, ['.......k.......', '.....mmmmm.....', '...mmmwmwmmm...', '..mmmwmmmwmmm..', '.mmmmmmmmmmmmm.', '.d..dd.k.dd..d.', '.......k.......'], { m: main, w: '#ffffffaa', d: dark, k: '#2a2030' }, x - 7, y);
}
/** Somebody on the way down. */
export function drawSquirrel(g, q, time) {
	const open = q.umbrella && q.t >= 0.55;
	placed(g, q.x + (open ? Math.sin(time * 2 + q.y / 9) * 1.2 : 0), q.y, q.x > W / 2, () => {
		if (open) drawUmbrella(g, 0, -14, q.hue ?? 0);
		pixels(g, open ? SQUIRREL.hangs : SQUIRREL.falls, q.gold ? GOLD : FUR, -5, -5);
	});
}
export const drawSeated = (g, q) => placed(g, q.x, GROUND - 4, q.side === 1, () => {
		// A dark edge, so nobody gets lost on the blanket.
		const edge = Object.fromEntries(Object.keys(FUR).map((k) => [k, '#2a1410']));
		for (const [x, y] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) pixels(g, SQUIRREL.sits, edge, -5 + x, -4 + y);
		pixels(g, SQUIRREL.sits, q.gold ? GOLD : FUR, -5, -4);
	});
export const drawRunner = (g, x, y, left, step) => placed(g, x, y - (step ? 1 : 0), left, () => pixels(g, SQUIRREL.runs, FUR, -5, -3));

export const drawNut = (g, n, time) =>
	placed(g, n.x, n.y, false, () => {
		g.rotate(Math.floor(time * 8) * (Math.PI / 2));
		pixels(g, ['..ddd..', '.dnnnd.', 'dnlndnd', 'dnnndnd', 'dnlndnd', '.dnnnd.', '..ddd..'], { d: '#5a3418', n: '#b07a3e', l: '#dcae70' }, -3.5, -3.5);
	});

const TOAST = ['.cccccc.', 'cttttttc', 'cttttttc', '.cttttc.', '.cttttc.', '.cttttc.', '.cccccc.'];
export function drawToast(g, x, y, a, { big = false, gold = false } = {}) {
	g.save();
	g.translate(third(x), third(y));
	g.rotate(a);
	if (big) g.scale(1.5, 1.5);
	pixels(g, TOAST, gold ? { c: '#b87a08', t: '#ffd84a' } : { c: '#8a4a1c', t: '#f0c078' }, -4, -3.5);
	g.restore();
}

/** The plug, out of the wall, and the cord it hangs on. */
export function drawPlug(g, x, y, left, time) {
	g.strokeStyle = '#20242c';
	g.lineWidth = 1.5;
	g.beginPath();
	g.moveTo(W / 2, 172);
	g.quadraticCurveTo((x + W / 2) / 2, 196, x, y);
	g.stroke();
	box(g, '#20242c', x - 3, y - 2, 6, 5);
	for (const up of [-1, 2]) box(g, '#e8c040', x + (left ? -6 : 3), y + up, 3, 1);
	if (time % 0.2 < 0.1) for (const [dx, dy] of [[-9, -4], [-10, 3], [-7, -7]]) box(g, '#fff27a', x + (left ? dx : -dx), y + dy, 1.7, 1.7);
}

/** The toaster. a: where it points; loaded: a slice looks out; on: it has power; glad: just got through a wave */
export function drawToaster(g, x, y, a, { loaded = true, on = true, gold = false, big = false, kick = 0, glad = false } = {}) {
	const [edge, main, light, dark] = gold ? ['#5a3c04', '#f0b828', '#fff0a0', '#b07c10'] : ['#262c38', '#a8b4c4', '#eef4fa', '#6c7a8c'];
	g.save();
	g.translate(x, y);
	box(g, '#262c38', -7, 3, 14, 3);
	g.rotate(a);
	g.translate(0, kick * 3);
	if (loaded && on) drawToast(g, 0, -12, 0, { big });
	box(g, edge, -11, -9, 22, 17);
	box(g, edge, -10, -10, 20, 19);
	box(g, main, -10, -9, 20, 17);
	box(g, light, -10, -9, 20, 2);
	box(g, light, -10, -9, 2, 15);
	box(g, dark, 8, -7, 2, 15);
	box(g, dark, -8, 6, 18, 2);
	box(g, '#14181f', -6, -10, 12, 2);
	if (on) box(g, '#ff7a2a', -5, -9, 10, 1);
	// The lever, down while it loads.
	box(g, '#e84a4a', 11, loaded ? -4 : 2, 3, 3);
	// Two eyes and a mouth.
	const ink = '#1a2030';
	if (!on) for (const ex of [-5, 3]) for (const [dx, dy] of [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]]) box(g, ink, ex + dx, -4 + dy, 1, 1);
	else if (glad) for (const ex of [-5, 3]) box(g, ink, ex, -3, 3, 1), box(g, ink, ex, -2, 1, 1), box(g, ink, ex + 2, -2, 1, 1);
	else for (const ex of [-5, 3]) box(g, '#ffffff', ex, -5, 3, 4), box(g, ink, ex + 1, -4, 1, 2), box(g, ink, ex, -6, 3, 1);
	box(g, ink, -2, 2, 4, 1);
	if (glad) box(g, ink, -3, 1, 1, 1), box(g, ink, 2, 1, 1, 1);
	g.restore();
}
