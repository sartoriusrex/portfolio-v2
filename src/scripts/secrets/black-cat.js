// A black cat crosses the main pages from right to left. Then it does it again.
// (A hint to a cheat code; see terminal-mode.js.) Click it for the hint
// card (data-cheat-hint, so hints.js does the rest): "meow" the first time it
// passes, the hint the second time.
// One page load in five, about 12 s in, once per page and visit (sessionStorage),
// and never while something else has the screen. Test with ?cat.

import { testing } from '../../lib/testing.js';
import { effects, flipped, loop, motionOff, screenBusy, sprite } from './fx.js';

const CHANCE = 1 / 5;
const WAIT = 12000;
const PAUSE = 1; // seconds
const SCALE = 4;
const SAYS = ['meow', '...huh...*deja vu* 🐇'];
const COLORS = { k: '#05050c', y: '#f5d300' };
// Facing right; flipped below.
const FRAMES = [
	[
		'kk..............',
		'.k.........k..k.',
		'.k.........kkkk.',
		'.k.........kykyk',
		'.kkkkkkkkkkkkkkk',
		'..kkkkkkkkkkkkk.',
		'..kkkkkkkkkkk...',
		'..kkkkkkkkkkk...',
		'..kk.k...k.kk...',
		'.kk..k...k..kk..',
	],
	[
		'.k..............',
		'kk.........k..k.',
		'k..........kkkk.',
		'kk.........kykyk',
		'.kkkkkkkkkkkkkkk',
		'..kkkkkkkkkkkkk.',
		'..kkkkkkkkkkk...',
		'..kkkkkkkkkkk...',
		'...kkk....kkk...',
		'...kk.....kk....',
	],
];

const force = testing('cat') !== null;
const key = `secrets.cat:${location.pathname}`;
const seen = () => {
	try {
		return Boolean(sessionStorage.getItem(key));
	} catch {
		return false;
	}
};

function cross() {
	try {
		sessionStorage.setItem(key, '1');
	} catch {}
	const frames = FRAMES.map((rows) => flipped(sprite(rows, COLORS)));
	const w = frames[0].width * SCALE;
	const h = frames[0].height * SCALE;
	const cat = document.createElement('button');
	cat.type = 'button';
	cat.dataset.cheatHint = SAYS[0];
	cat.dataset.revealLabel = 'the black cat';
	cat.setAttribute('aria-label', 'A black cat walks by');
	// Start from nothing: the main pages style every button.
	cat.style.cssText =
		`all:initial;position:fixed;left:0;bottom:calc(8px + env(safe-area-inset-bottom, 0px));z-index:2147483300;` +
		`box-sizing:content-box;width:${w}px;height:${h}px;padding:8px;cursor:pointer;touch-action:manipulation;` +
		'-webkit-tap-highlight-color:transparent;will-change:transform;';
	const canvas = document.createElement('canvas');
	canvas.width = frames[0].width;
	canvas.height = frames[0].height;
	canvas.setAttribute('aria-hidden', 'true');
	// A thin pale rim, or it would vanish on the site's dark parts.
	canvas.style.cssText = `display:block;width:${w}px;height:${h}px;image-rendering:pixelated;filter:drop-shadow(0 0 1px #c9c9ff) drop-shadow(0 0 1px #c9c9ff);`;
	cat.append(canvas);
	document.body.append(cat);
	const g = /** @type {CanvasRenderingContext2D} */ (canvas.getContext('2d'));
	const draw = (i) => {
		g.clearRect(0, 0, canvas.width, canvas.height);
		g.drawImage(frames[i], 0, 0);
	};
	const at = (x) => (cat.style.transform = `translateX(${Math.round(x)}px)`);
	const wide = w + 16;
	const focusRing = () => (cat.style.outline = cat.matches(':focus-visible') ? '2px solid #f5d300' : 'none');
	cat.addEventListener('focus', focusRing);
	cat.addEventListener('blur', focusRing);

	draw(0);
	if (motionOff()) {
		// It just sits there. Is gone. And sits there again.
		at(innerWidth - wide - 16);
		setTimeout(() => (cat.style.visibility = 'hidden'), 8000);
		setTimeout(() => {
			cat.dataset.cheatHint = SAYS[1];
			cat.style.visibility = 'visible';
		}, 8600);
		setTimeout(() => cat.remove(), 16600);
		return;
	}
	let x = innerWidth;
	let trips = 0;
	let pause = PAUSE;
	loop((dt, t) => {
		// Three quarters of the way across, it stops for a moment.
		const stop = (innerWidth + wide) / 4 - wide;
		if (x <= stop && pause > 0) {
			pause -= dt;
			draw(0);
			return;
		}
		x -= Math.max(90, innerWidth / 8) * dt;
		if (x < -wide) {
			trips += 1;
			if (trips === 2) {
				cat.remove();
				return false;
			}
			cat.dataset.cheatHint = SAYS[1];
			x = innerWidth;
			pause = PAUSE;
		}
		draw(Math.floor(t * 6) % 2);
		at(x);
	});
}

function soon(ms) {
	setTimeout(() => {
		if (document.hidden || screenBusy() || effects.running || document.querySelector('.container--interactive-cat:not([inert])')) soon(4000);
		else cross();
	}, ms);
}

if (force || (!seen() && Math.random() < CHANCE)) soon(force ? 500 : WAIT);
