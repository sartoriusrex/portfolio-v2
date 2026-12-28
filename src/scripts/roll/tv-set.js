// The TV on the pages of the consoles: it shows what is on the cartridge somebody points at, or
// the one in the console. Games are plain links; cartridges that aren't worth it (data-dud) only
// say something. The page has #tv-screen, #tv-say, #tv-power, one .cart (in the console) and
// any number of [data-show].

import { vault } from '../../lib/vault.js';
import { siteSoundOff } from '../site-sound.js';
import { tone } from '../secrets/fx.js';

const canvas = /** @type {HTMLCanvasElement} */ (document.getElementById('tv-screen'));
export const g = canvas.getContext('2d');
export const [W, H] = [canvas.width, canvas.height];
export const still = () => document.documentElement.classList.contains('motion-off');
/** From 0 to 1 and back, without a jump. */
export const bounce = (/** @type {number} */ t) => Math.abs((((t % 2) + 2) % 2) - 1);
export const fill = (/** @type {string} */ color, x = 0, y = 0, w = W, h = H) => {
	g.fillStyle = color;
	g.fillRect(Math.round(x), Math.round(y), w, h);
};
export const words = (/** @type {string} */ text, /** @type {number} */ y, color = '#ffffff') => {
	g.fillStyle = color;
	g.font = '16px VT323, monospace';
	g.textAlign = 'center';
	g.textBaseline = 'alphabetic';
	g.fillText(text, W / 2, y);
};
export const beep = (/** @type {number} */ freq, dur = 0.03, at = 0) => siteSoundOff() || tone({ freq, type: 'square', at, dur, vol: 0.06 });
export const say = (/** @type {string} */ text) => (document.getElementById('tv-say').textContent = text);

/**
 * @param {{
 *   shows: Record<string, (t: number) => void>,
 *   duds: Record<string, string[]>,
 *   over?: (home: boolean, t: number) => boolean | void,
 *   switched?: (on: boolean) => void,
 * }} set
 *   shows: what each cartridge shows, t in seconds. duds: what the bad ones say, in turn.
 *   over: draws instead of the show if it returns true. home: the one in the console is on.
 */
export function tvSet({ shows, duds, over, switched }) {
	/** It is on whenever nobody points at another. */
	const home = /** @type {HTMLElement} */ (document.querySelector('.cart'));
	const powerButton = document.getElementById('tv-power');
	let shown = home;
	let power = true;
	let t = 1;
	let snow = 0;
	let tries = 0;

	function draw() {
		g.imageSmoothingEnabled = false;
		if (!power) return fill('#0b0d0c');
		if (snow > 0) {
			for (let y = 0; y < H; y += 3) for (let x = 0; x < W; x += 3) fill(['#1c1c1c', '#4a4a4a', '#787878'][Math.floor(Math.random() * 3)], x, y, 3, 3);
			return;
		}
		if (!over?.(shown === home, t)) shows[shown.dataset.show]?.(t);
	}
	/** Puts it on the TV. @param {HTMLElement} cart */
	function show(cart) {
		if (cart === shown) return;
		shown = cart;
		snow = still() ? 0 : 0.25;
		draw();
	}
	const best = [];
	for (const el of /** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll('[data-show]'))) {
		const { show: id } = el.dataset;
		for (const type of ['pointerenter', 'focus']) el.addEventListener(type, () => show(el));
		for (const type of ['pointerleave', 'blur']) el.addEventListener(type, () => show(home));
		if ('dud' in el.dataset) {
			el.addEventListener('click', () => {
				show(el);
				if (!power) return say('It is better with the power off.');
				say(duds[id][tries++ % duds[id].length]);
				beep(220, 0.12);
				beep(147, 0.25, 0.14);
			});
			continue;
		}
		try {
			const top = Math.max(...JSON.parse(vault.getItem(`${id}.scores`) || '[]').map((/** @type {{ score: number }} */ e) => e.score));
			if (top > 0) best.push(`${el.textContent.trim()} ${top.toLocaleString('en-US')}`);
		} catch {}
	}
	if (best.length) say(`Pick a cartridge. Your best: ${best.join(', ')}.`);

	powerButton.addEventListener('click', () => {
		power = !power;
		powerButton.setAttribute('aria-pressed', String(power));
		say(power ? 'It hums. That’s totally normal.' : 'Now you could go outside. Or not.');
		if (power && !still()) snow = 0.4;
		switched?.(power);
		beep(1500);
		draw();
	});

	document.fonts?.load('16px VT323').then(draw, () => {});
	draw();
	setInterval(() => {
		if (still() || document.hidden) return;
		t += 1 / 15;
		snow = Math.max(0, snow - 1 / 15);
		draw();
	}, 1000 / 15);
	return { draw, isOn: () => power, canvas };
}
