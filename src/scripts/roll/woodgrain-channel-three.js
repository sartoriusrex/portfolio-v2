// The old console: what is on the TV, the two switches, and two cartridges that aren't worth
// it. The TV itself: tv-set.js. Which games there are: lib/games.js (on). A new one needs a
// show below and the colors of its label on the page.

import { drawNumber } from './moonlit-larder-art.js';
import { drawBunny, drawSock, drawVacuum } from './cosmic-dustbunny-art.js';
import { beep, bounce, fill, g, H, say, tvSet, W, words } from './tv-set.js';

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

const DUDS = {
	cousin: ['They buried this one in the desert. Somebody dug it up. It still isn’t good.', 'You fall into a hole. You climb out. You fall into a hole.', 'The hole wins.'],
	taxes: ['Fun for the whole accounting department.', 'Page 1 of 340. There is no page 2.', 'It wants to know about 1978, too.'],
};

const tv = tvSet({ shows: SHOWS, duds: DUDS });

const colorButton = document.getElementById('tv-color');
colorButton.addEventListener('click', () => {
	const color = colorButton.getAttribute('aria-pressed') !== 'true';
	colorButton.setAttribute('aria-pressed', String(color));
	colorButton.setAttribute('aria-label', `TV type: ${color ? 'color' : 'black and white'}`);
	tv.canvas.style.filter = color ? '' : 'grayscale(1)';
	say(color ? 'Color! All 128 of them.' : 'Black and white. Like Grandpa’s TV.');
	beep(1500);
});
