// All seven dragon balls (issue #91): the screen fades, the dragon appears, and after 3
// seconds he asks for a wish. One wish per visitor; then the balls scatter for good.
//
// Esc before choosing sends him away for now: he is back on the next page (../index.js)
// until there is a wish. Animations paused: all of it at once, and the dragon holds still.

import { BALLS, dragonWaits, grant } from '../../../lib/balls.js';
import { carries } from '../../../lib/inventory.js';
import { DAY_MS, startShield } from '../../../lib/shield.js';
import { ballSvg } from '../ball.js';
import { audio, claimCheat, loop, motionOff, noise, rand, screenBusy, screenTaken, tone } from '../fx.js';
import { dragonPainter, H, W } from './dragon-art.js';
import { roar } from './dragon-roar.js';

/** @type {Record<'safe' | 'paddle' | 'riches', { t: string, title: string, text: string }>} */
const PRIZES = {
	safe: { t: 'Invincibility for 1 day', title: 'So be it.', text: 'Until this time tomorrow, nothing in any game can kill you. Impossible is still impossible. We all have our limitations.' },
	paddle: { t: 'The Golden Paddle of Shenron', title: 'Wield it well.', text: 'It works in every game on this site, except on impossible. We all have our limitations. And in the next inn on your adventure, something is waiting on the table tennis table.' },
	riches: { t: 'Riches', title: 'How original.', text: 'A fat pile of gold is yours. 99,999 of it is on its way to your next adventure.' },
};

const CSS = `
.wish.wish { position: fixed; inset: 0; width: 100vw; height: 100vh; height: 100dvh; max-width: none; max-height: none; margin: 0; padding: 0; overflow: hidden; border: 0; outline: 0; background: none; color: #fefefe; font: 18px/1.4 'Fira Mono', 'Courier New', monospace; text-align: center; }
.wish.wish::backdrop { background: none; }
.wish.wish * { box-sizing: border-box; letter-spacing: normal; text-shadow: none; }
.wish.wish .wish__dark { position: absolute; inset: 0; background: rgba(2, 5, 4, 0.93); }
.wish.wish canvas { position: absolute; left: 50%; top: 44%; width: max(100vw, min(178vh, 620px)); width: min(max(100vw, 620px), 178dvh); aspect-ratio: 16 / 9; translate: -50% -50%; image-rendering: pixelated; }
.wish.wish .wish__dim { position: absolute; inset: 0; background: rgba(2, 5, 4, 0.55); }
.wish.wish .wish__coins { left: 0; top: 0; width: 100%; height: 100%; aspect-ratio: auto; translate: none; pointer-events: none; }
.wish.wish .wish__box { position: absolute; left: 50%; bottom: max(24px, 7dvh); width: min(30rem, calc(100vw - 32px)); max-height: calc(100dvh - 32px); overflow-y: auto; padding: 18px 20px 20px; translate: -50% 0; color: #fefefe; background: #05100a; border: 3px solid #ffc928; box-shadow: 0 0 0 3px #05100a, 0 0 0 5px #2fa03c, 0 0 40px rgba(255, 190, 40, 0.35); }
.wish.wish :is(.wish__dim, .wish__box)[hidden] { display: none; }
.wish.wish h2 { width: auto; margin: 0 0 14px; padding: 0; color: #ffc928; font: 700 22px/1.25 'Fira Mono', 'Courier New', monospace; text-align: center; }
.wish.wish h2:focus { outline: 0 !important; }
.wish.wish p { width: auto; max-width: none; margin: 0 0 14px; padding: 0; color: #fefefe; font: inherit; text-align: center; }
.wish.wish .wish__box button { display: block; width: 100%; min-height: 44px; margin: 8px 0 0; padding: 8px 12px; color: #ffe9a8; background: #0c2417; border: 2px solid #2fa03c; border-radius: 0; box-shadow: none; font: inherit; cursor: pointer; }
.wish.wish .wish__box button:hover { color: #05100a; background: #ffc928; border-color: #ffc928; }
.wish.wish .wish__box button:focus-visible { outline: 2px solid #08f7fe !important; outline-offset: 2px; }
.wish.wish .wish__ball { position: absolute; left: 50%; top: 50%; width: 36px; height: 36px; margin: -18px; }
.wish.wish .wish__ball svg { display: block; width: 100%; height: 100%; fill: none; stroke: none; }
`;

/** Something else is going on: a game, an effect, an open box, terminal mode, another tab. */
const busy = () =>
	document.hidden || screenBusy() || screenTaken() || Boolean(document.querySelector('dialog[open], .container--interactive-cat:not([inert]), .type-box__pop:not([hidden])'));
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));

let coming = false;
/** He comes as soon as the screen is calm. @param {number} [delay] */
export async function dragon(delay = 0) {
	if (coming) return;
	coming = true;
	await wait(delay);
	/** @type {(() => void) | null} */
	let release = null;
	while (dragonWaits() && (busy() || !(release = claimCheat({ quiet: true })))) await wait(400);
	if (release) show(release);
	else coming = false;
}

/** @param {() => void} release */
function show(release) {
	const still = motionOff();
	const css = Object.assign(document.createElement('style'), { textContent: CSS });
	document.head.append(css);
	const back = document.activeElement;
	const scene = document.createElement('dialog');
	scene.className = 'wish';
	scene.setAttribute('aria-label', 'A green dragon with red eyes fills the sky.');
	scene.innerHTML = `
		<div class="wish__dark"></div>
		<canvas class="wish__dragon" width="${W}" height="${H}" role="img" aria-label="A huge green dragon with a long snake’s body, a yellow belly, wooden horns and glowing red eyes winds through dark clouds."></canvas>
		<div class="wish__dim" hidden></div>
		<div class="wish__box" hidden>
			${carries('rocks') ? '<p>“Oooohh, nice rocks.”</p>' : ''}
			<h2 tabindex="-1">Choose your prize, mortal</h2>
			${Object.entries(PRIZES).map(([id, p]) => `<button type="button" data-wish="${id}">${p.t}</button>`).join('')}
		</div>`;
	const $ = (/** @type {string} */ s) => /** @type {HTMLElement} */ (scene.querySelector(s));
	const [dark, dim, box] = ['.wish__dark', '.wish__dim', '.wish__box'].map($);
	const canvas = /** @type {HTMLCanvasElement} */ (scene.querySelector('.wish__dragon'));
	const g = /** @type {CanvasRenderingContext2D} */ (canvas.getContext('2d'));
	const paint = dragonPainter();
	document.body.append(scene);
	scene.showModal();

	let gone = false;
	let chosen = false;
	let scattering = false;
	let timer = 0;
	let stop = () => {};
	let hush = () => {};
	const roarIn = (s) => {
		const a = audio();
		if (a) hush = roar(a, a.out, a.currentTime + s);
	};
	const end = () => {
		if (gone) return;
		gone = true;
		stop();
		hush();
		clearTimeout(timer);
		if (scene.open) scene.close();
		scene.remove();
		css.remove();
		if (back instanceof HTMLElement && back.isConnected) back.focus({ preventScroll: true });
		release();
		coming = false;
	};

	const ask = () => {
		if (!box.hidden) return;
		clearTimeout(timer);
		dim.hidden = box.hidden = false;
		if (!still) {
			dim.animate([{ opacity: 0 }, { opacity: 1 }], 700);
			box.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 600, easing: 'ease-out' });
		}
		tone({ freq: 70, to: 48, type: 'sawtooth', dur: 1.4, vol: 0.12 });
		$('h2').focus({ preventScroll: true });
	};

	/** The balls rise, stop for a moment, and are gone in seven directions. */
	const scatter = () => {
		// Esc while they fly: enough of it.
		if (still || scattering) return end();
		scattering = true;
		box.hidden = true;
		const far = Math.hypot(innerWidth, innerHeight) * 0.6;
		BALLS.forEach(({ n }, i) => {
			const b = Object.assign(document.createElement('span'), { className: 'wish__ball', innerHTML: ballSvg(n) });
			const a = (i / 7) * Math.PI * 2 - Math.PI / 2;
			const at = (r) => `translate(${Math.cos(a) * r}px, ${Math.sin(a) * r}px)`;
			scene.append(b);
			b.animate([{ transform: 'scale(0)', opacity: 0 }, { transform: `${at(70)} rotate(180deg)`, opacity: 1, offset: 0.35 }, { transform: `${at(78)} rotate(220deg)`, opacity: 1, offset: 0.6, easing: 'ease-in' }, { transform: `${at(far)} rotate(720deg)`, opacity: 1 }], { duration: 2200, fill: 'both', easing: 'ease-out' });
		});
		canvas.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1500, fill: 'forwards' });
		for (const el of [dark, dim]) el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, delay: 1400, fill: 'forwards' });
		noise({ at: 1.3, dur: 0.8, vol: 0.14, type: 'bandpass', freq: 500, to: 3000 });
		timer = window.setTimeout(end, 2300);
	};

	const leave = () => {
		if (chosen) return scatter();
		end(); // he'll be back
	};

	for (const b of box.querySelectorAll('button'))
		b.addEventListener('click', () => {
			if (chosen) return;
			chosen = true;
			hush(); // where the browser held all sound back until this click, it would come only now
			const kind = /** @type {keyof typeof PRIZES} */ (b.dataset.wish);
			// Another tab may already have wished.
			if (!dragonWaits()) return end();
			grant(kind);
			if (kind === 'safe') startShield(DAY_MS);
			const p = PRIZES[kind];
			const thanks = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Thank you, dragon' });
			const h = Object.assign(document.createElement('h2'), { textContent: p.title, tabIndex: -1 });
			box.replaceChildren(h, Object.assign(document.createElement('p'), { textContent: p.text }), thanks);
			thanks.addEventListener('click', () => scatter(), { once: true });
			h.focus({ preventScroll: true });
			[262, 330, 392, 523, 659].forEach((freq, i) => tone({ freq, at: i * 0.1, dur: 0.6, type: 'triangle', vol: 0.1 }));
			if (kind === 'riches') coins(scene, still);
		});
	scene.addEventListener('cancel', (e) => {
		e.preventDefault();
		if (box.hidden && !chosen) ask();
		else leave();
	});
	// Some browsers close it on a second Esc whatever the page says.
	scene.addEventListener('close', end);

	paint(g, 0.8);
	if (still) {
		roarIn(0.05);
		return ask();
	}
	const start = performance.now();
	let last = -1;
	stop = loop(() => {
		// 15 pictures a second are plenty for this many pixels.
		const f = Math.floor((performance.now() - start) / 66);
		if (f !== last) paint(g, 0.8 + (last = f) * 0.066);
	});
	dark.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1200, fill: 'backwards' });
	canvas.animate([{ opacity: 0, transform: 'translateY(30px) scale(0.94)' }, { opacity: 1, transform: 'none' }], { duration: 1500, delay: 900, fill: 'backwards', easing: 'ease-out' });
	noise({ at: 0.5, dur: 2.8, vol: 0.25, freq: 90, to: 220 });
	roarIn(1.4);
	// 3 seconds of only him.
	timer = window.setTimeout(ask, 2000 + 3000);
}

/** Gold rains into the scene. */
function coins(scene, still) {
	const c = Object.assign(document.createElement('canvas'), { className: 'wish__coins' });
	const k = 3;
	const w = (c.width = Math.ceil(innerWidth / k)), h = (c.height = Math.ceil(innerHeight / k));
	c.setAttribute('aria-hidden', 'true');
	scene.querySelector('.wish__box').before(c);
	const g = c.getContext('2d');
	const all = Array.from({ length: Math.min(260, Math.round(w * 0.7)) }, () => ({ x: rand(0, w), y: rand(-h * 1.6, still ? h : -4), v: rand(70, 130), p: rand(0, 6), s: rand(3, 7) }));
	const draw = (dt) => {
		g.clearRect(0, 0, w, h);
		let left = 0;
		for (const o of all) {
			o.v += 60 * dt;
			o.y += o.v * dt;
			o.p += dt * o.s;
			if (o.y > h) continue;
			left += 1;
			const wide = Math.max(1, Math.round(Math.abs(Math.cos(o.p)) * 6));
			const x = Math.round(o.x - wide / 2), y = Math.round(o.y);
			g.fillStyle = '#8a5208';
			g.fillRect(x - 1, y - 1, wide + 2, 8);
			g.fillStyle = '#ffc928';
			g.fillRect(x, y, wide, 6);
			g.fillStyle = '#fff2a0';
			g.fillRect(x, y, Math.max(1, wide >> 1), 2);
		}
		return left > 0 && c.isConnected;
	};
	if (still) return void draw(0);
	loop((dt) => draw(dt) || (c.remove(), false));
	for (let i = 0; i < 14; i++) tone({ freq: rand(1400, 2600), at: 0.3 + i * 0.13, dur: 0.09, type: 'sine', vol: 0.05 });
}
