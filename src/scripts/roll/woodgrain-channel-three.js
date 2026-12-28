// The old console: what is on the TV, the two switches, and two cartridges that aren't worth
// it. The others are plain links. Which games there are: lib/games.js (on). A new one needs a
// show below and the colors of its label on the page.

import { vault } from '../../lib/vault.js';
import { drawNumber } from './moonlit-larder-art.js';
import { drawBunny, drawSock, drawVacuum } from './cosmic-dustbunny-art.js';
import { siteSoundOff } from '../site-sound.js';
import { tone } from '../secrets/fx.js';

const [W, H] = [128, 96];
const canvas = /** @type {HTMLCanvasElement} */ (document.getElementById('den-screen'));
const g = canvas.getContext('2d');
const say = document.getElementById('den-say');
const powerButton = document.getElementById('den-power');
const colorButton = document.getElementById('den-color');
const still = () => document.documentElement.classList.contains('motion-off');
/** From 0 to 1 and back, without a jump. */
const bounce = (/** @type {number} */ t) => Math.abs((((t % 2) + 2) % 2) - 1);
const fill = (/** @type {string} */ color, x = 0, y = 0, w = W, h = H) => {
	g.fillStyle = color;
	g.fillRect(Math.round(x), Math.round(y), w, h);
};
const words = (/** @type {string} */ text, y, color = '#ffffff') => {
	g.fillStyle = color;
	g.font = '16px VT323, monospace';
	g.textAlign = 'center';
	g.fillText(text, W / 2, y);
};

/** What each cartridge shows. t: seconds. @type {Record<string, (t: number) => void>} */
const SHOWS = {
	'paddle-fury-twentyone'(t) {
		fill('#06182a');
		for (let y = 2; y < H; y += 8) fill('#2c5a78', W / 2 - 1, y, 2, 4);
		const [x, y] = [10 + bounce(t * 0.7) * (W - 20), 8 + bounce(t * 0.53 + 0.3) * (H - 16)];
		const lag = 8 + bounce(t * 0.53 + 0.24) * (H - 16);
		fill('#08f7fe', 5, Math.min(H - 20, Math.max(2, y - 9)), 3, 18);
		fill('#ff3cf0', W - 8, Math.min(H - 20, Math.max(2, lag - 9)), 3, 18);
		fill('#ffffff', x - 1.5, y - 1.5, 3, 3);
		drawNumber(g, 9, W / 2 - 16, 6, '#08f7fe', 2);
		drawNumber(g, 7, W / 2 + 16, 6, '#ff3cf0', 2);
	},
	'cosmic-dustbunny-roundup'(t) {
		fill('#0a0714');
		for (let i = 0; i < 20; i++) fill('#574a80', (i * 47) % W, (i * 31) % H, 1, 1);
		const at = (n, v) => ((((n + t * v) % (W + 40)) + W + 40) % (W + 40)) - 20;
		drawBunny(g, { size: 3, kind: 0 }, at(20, 9), 32, 1);
		drawBunny(g, { size: 2, kind: 1 }, at(110, -14), 72, 2);
		drawBunny(g, { size: 1, kind: 2 }, at(60, 20), 82, 3);
		drawSock(g, at(0, 24), 14, {});
		const a = -Math.PI / 2 + Math.sin(t * 0.8) * 1.2;
		drawVacuum(g, 64, 56, a, { push: Math.floor(t * 4) % 3 === 0 });
		const far = 12 + ((t * 70) % 60);
		fill('#c8f6ff', 64 + Math.cos(a) * far, 56 + Math.sin(a) * far, 2, 2);
	},
	cousin(t) {
		fill('#3f6b2c');
		fill('#6b4a24', 0, 62, W, 34);
		fill('#241408', 52, 60, 26, 14);
		fill('#9adf6a', 58, 50 + Math.round(bounce(t * 0.6) * 9), 12, 12);
		fill('#14101f', 60, 53 + Math.round(bounce(t * 0.6) * 9), 3, 3);
		fill('#14101f', 65, 53 + Math.round(bounce(t * 0.6) * 9), 3, 3);
		fill('#6b4a24', 52, 72, 26, 8);
		words('HE FELL IN AGAIN', 24);
	},
	taxes(t) {
		fill('#1c3a8a');
		words('FORM 14-B', 18, '#ffe25a');
		words(`LINE ${1 + Math.floor(t / 2) % 340} OF 340`, 40);
		words('YOU OWE:', 62);
		drawNumber(g, 1979 + Math.floor(t * 3), W / 2, 72, '#ff8f7a', 2);
	},
};

/** The one in the console: it is on whenever nobody points at another. */
const home = /** @type {HTMLElement} */ (document.querySelector('.cart'));
let shown = home;
let power = true;
let t = 1;
let snow = 0;

function draw() {
	g.imageSmoothingEnabled = false;
	if (!power) return fill('#0b0d0c');
	if (snow > 0) {
		for (let y = 0; y < H; y += 3) for (let x = 0; x < W; x += 3) fill(['#1c1c1c', '#4a4a4a', '#787878'][Math.floor(Math.random() * 3)], x, y, 3, 3);
		return;
	}
	SHOWS[shown.dataset.show]?.(t);
}
document.fonts?.load('16px VT323').then(draw, () => {});
draw();
setInterval(() => {
	if (still() || document.hidden) return;
	t += 1 / 15;
	snow = Math.max(0, snow - 1 / 15);
	draw();
}, 1000 / 15);

const beep = (/** @type {number} */ freq, dur = 0.03, at = 0) => siteSoundOff() || tone({ freq, type: 'square', at, dur, vol: 0.06 });

const DUDS = {
	cousin: ['They buried this one in the desert. Somebody dug it up. It still isn’t good.', 'You fall into a hole. You climb out. You fall into a hole.', 'The hole wins.'],
	taxes: ['Fun for the whole accounting department.', 'Page 1 of 340. There is no page 2.', 'It wants to know about 1978, too.'],
};
let tries = 0;
const joke = () => {
	const lines = DUDS[shown.dataset.show];
	say.textContent = lines[tries++ % lines.length];
	beep(220, 0.12);
	beep(147, 0.25, 0.14);
};
/** Puts it on the TV. @param {HTMLElement} cart */
function show(cart) {
	if (cart === shown) return;
	shown = cart;
	snow = still() ? 0 : 0.25;
	draw();
}
const best = [];
for (const el of /** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll('[data-show]'))) {
	for (const type of ['pointerenter', 'focus']) el.addEventListener(type, () => show(el));
	for (const type of ['pointerleave', 'blur']) el.addEventListener(type, () => show(home));
	if ('dud' in el.dataset) {
		el.addEventListener('click', () => {
			show(el);
			if (power) joke();
			else say.textContent = 'It is better with the power off.';
		});
		continue;
	}
	try {
		const top = Math.max(...JSON.parse(vault.getItem(`${el.dataset.show}.scores`) || '[]').map((/** @type {{ score: number }} */ e) => e.score));
		if (top > 0) best.push(`${el.textContent.trim()} ${top.toLocaleString('en-US')}`);
	} catch {}
}
if (best.length) say.textContent = `Pick a cartridge. Your best: ${best.join(', ')}.`;

powerButton.addEventListener('click', () => {
	power = !power;
	powerButton.setAttribute('aria-pressed', String(power));
	say.textContent = power ? 'It hums. That is normal.' : 'Now you could go outside. Or not.';
	if (power && !still()) snow = 0.4;
	beep(1500);
	draw();
});
colorButton.addEventListener('click', () => {
	const color = colorButton.getAttribute('aria-pressed') !== 'true';
	colorButton.setAttribute('aria-pressed', String(color));
	colorButton.setAttribute('aria-label', `TV type: ${color ? 'color' : 'black and white'}`);
	canvas.style.filter = color ? '' : 'grayscale(1)';
	say.textContent = color ? 'Color! All 128 of them.' : 'Black and white. Like Grandpa’s TV.';
	beep(1500);
});
