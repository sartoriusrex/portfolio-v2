// The old console: what is on the TV, the two switches, and two cartridges that aren't worth
// it. The TV itself: tv-set.js. Which games there are: lib/games.js (on). A new one needs a
// show below and the colors of its label on the page.

import { drawNumber } from './moonlit-larder-art.js';
import { drawBunny, drawSock, drawVacuum } from './cosmic-dustbunny-art.js';
import { drawHog, drawPillow, drawTrampoline, drawWall } from './prickly-pillow-art.js';
import { saysOn, showOn } from './channel-three-tv.js';
import { noteSecret } from '../../lib/achievements.js';
import { beep, bounce, fill, g, H, say, still, tvSet, W, words } from './tv-set.js';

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
	'prickly-pillow-uprising'(t) {
		drawWall(g, W, H);
		// The hedgehog has been at it for a while.
		for (let y = 0; y < 3; y++) for (let x = 0; x < 6; x++) if ((x + y * 2) % 5 !== 2) drawPillow(g, 4 + x * 20, 8 + y * 10, 5 - y);
		const [x, y] = [10 + bounce(t * 0.43) * (W - 20), 78 - bounce(t * 0.9) * 32];
		drawTrampoline(g, Math.max(20, Math.min(W - 20, x)), 82, 36, { dip: y > 74 ? 1 : 0 });
		drawHog(g, x, y, Math.floor(t * 9));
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

// ---------- the dial ----------

/** What the channels without a show say (shows: channel-three-tv.js). The others are only static. @type {Record<number, string>} */
const CHANNELS = {
	2: 'Channel 2. A test card. It has been testing since 1974.',
	3: 'Channel 3. The game is still here.',
	7: 'Channel 7. Static. Somebody is talking, very far away.',
	8: 'Channel 8. The weather: indoors.',
	11: 'Channel 11. Static. For a moment it sounded like your name.',
	12: 'Channel 12. You don’t have to turn it any further.',
};
const ODD = 13;
const ODD_LASTS = 9; // seconds
let channel = 3;
let since = 0;
let back = 0;

const snowy = () => {
	for (let y = 0; y < H; y += 3) for (let x = 0; x < W; x += 3) fill(['#141414', '#3c3c3c', '#6e6e6e'][Math.floor(Math.random() * 3)], x, y, 3, 3);
};
/** This room, from behind: the TV, and in the TV the room again. Somebody sits in front of it. */
function thisRoom(/** @type {number} */ sec) {
	const room = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ k, /** @type {number} */ deep) => {
		const box = (color, bx, by, w, h) => fill(color, x + bx * k, y + by * k, Math.ceil(w * k), Math.ceil(h * k));
		box('#4a3a2a', 0, 0, 128, 66);
		for (let i = 0; i < 128; i += 16) box('#544330', i, 0, 7, 66);
		box('#2c2019', 0, 66, 128, 30);
		box('#7d4a24', 14, 54, 100, 14);
		box('#a56d3b', 36, 12, 56, 42);
		box('#17120f', 40, 16, 40, 32);
		box('#8d8478', 83, 18, 5, 5);
		if (deep) room(x + 42 * k, y + 18 * k, k * 0.28, deep - 1);
		else box('#9ab8b0', 42, 18, 36, 28);
	};
	room(0, 0, 1, 2);
	// You.
	const turned = sec > 4.5;
	fill('#171019', 42, 78, 44, 18);
	fill('#171019', 50, 54, 28, 26);
	fill('#221826', 53, 52, 22, 4);
	if (turned) {
		fill('#e8e0d0', 56, 64, 5, 5);
		fill('#e8e0d0', 67, 64, 5, 5);
		fill('#000000', 58, 66, 2, 2);
		fill('#000000', 69, 66, 2, 2);
	}
	for (let y = 1; y < H; y += 3) fill('rgb(0 0 0 / 0.28)', 0, y, W, 1);
	if (still() || Math.floor(sec * 2) % 2) fill('#e0281e', 6, 6, 4, 4);
	g.fillStyle = '#e8e8e8';
	g.font = '16px VT323, monospace';
	g.textAlign = 'left';
	g.fillText('LIVE', 13, 13);
}
const tv = tvSet({
	shows: SHOWS,
	duds: DUDS,
	over(home) {
		if (!home || channel === 3) return false;
		if (channel === ODD) thisRoom((performance.now() - since) / 1000);
		else if (channel === 2) {
			['#c8c8c8', '#c8c832', '#32c8c8', '#32c832', '#c832c8', '#c83232', '#3232c8'].forEach((c, i) => fill(c, i * 18.3, 0, 19, 70));
			fill('#101010', 0, 70, W, 26);
			words('PLEASE STAND BY', 87);
		} else if (!showOn(channel, (performance.now() - since) / 1000)) snowy();
		return true;
	},
	switched: () => tune(3),
});

const dial = document.getElementById('tv-dial');
function tune(/** @type {number} */ to) {
	clearTimeout(back);
	channel = to;
	since = performance.now();
	dial.querySelector('b').textContent = String(to);
	dial.setAttribute('aria-label', `Channel ${to}. Turn the dial.`);
}
dial.addEventListener('click', () => {
	beep(1100, 0.02);
	beep(700, 0.02, 0.04);
	if (!tv.isOn()) return say('Click. The TV is off, but the dial is fun.');
	tune(channel === 13 ? 2 : channel + 1);
	tv.draw();
	if (channel !== ODD) return say(saysOn(channel) ?? CHANNELS[channel] ?? `Channel ${channel}. Static.`);
	say('Channel 13. It’s this room. That’s you, from behind. So who is holding the camera?');
	beep(98, 1.6, 0.1);
	beep(104, 1.6, 0.1);
	noteSecret('channel-13', { zeusAfter: 11000 });
	back = window.setTimeout(() => {
		beep(1100, 0.02);
		tune(3);
		tv.draw();
		say('The dial jumps back to 3. Better not to turn around.');
	}, ODD_LASTS * 1000);
});

const colorButton = document.getElementById('tv-color');
colorButton.addEventListener('click', () => {
	const color = colorButton.getAttribute('aria-pressed') !== 'true';
	colorButton.setAttribute('aria-pressed', String(color));
	colorButton.setAttribute('aria-label', `TV type: ${color ? 'color' : 'black and white'}`);
	tv.canvas.style.filter = color ? '' : 'grayscale(1)';
	say(color ? 'Color! All 128 of them.' : 'Black and white. Like Grandpa’s TV.');
	beep(1500);
});
