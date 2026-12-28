// A green mushroom rolls across the page, left to right, a little faster than
// the black cat. Click it: "bling", an extra life (src/lib/lives.js), "Yummy!".
// One page load in ten, on any page, at most once per load, and never while a
// spare life is already waiting. ?oneup in the address
// always brings it, spare life or not (?mushroom does the same).

import { testing } from '../../lib/testing.js';
import { gainLife, hasExtraLife } from '../../lib/lives.js';
import { effects, loop, motionOff, screenBusy, sprite, toast, tone } from './fx.js';

const CHANCE = 1 / 10;
const SCALE = 3;
const ART = sprite(
	[
		'......kkkk......',
		'....kkggggkk....',
		'...kgghhggggk...',
		'..kgghhgggggdk..',
		'..kghhggggggdk..',
		'.kgggggggggggdk.',
		'.kgggggggggggdk.',
		'.kdggggggggggdk.',
		'..kkddddddddkk..',
		'....kklllskk....',
		'.....kllsk......',
		'.....kllsk......',
		'....kllllsk.....',
		'....kllllsk.....',
		'.....kkkkk......',
	],
	{ k: '#06240c', g: '#22b33a', h: '#6fe07a', d: '#157a28', l: '#f1ead2', s: '#c9bd98' },
);

function roll() {
	const w = ART.width * SCALE;
	const h = ART.height * SCALE;
	const b = document.createElement('button');
	b.type = 'button';
	b.dataset.reveal = 'hint';
	b.dataset.revealLabel = 'a green mushroom';
	b.setAttribute('aria-label', 'A green mushroom rolls by. Eat it?');
	b.style.cssText =
		`all:initial;position:fixed;left:0;bottom:calc(8px + env(safe-area-inset-bottom, 0px));z-index:2147483310;` +
		`box-sizing:content-box;width:${w}px;height:${h}px;padding:6px;cursor:pointer;touch-action:manipulation;` +
		'-webkit-tap-highlight-color:transparent;will-change:transform;';
	ART.setAttribute('aria-hidden', 'true');
	ART.style.cssText = `display:block;width:${w}px;height:${h}px;image-rendering:pixelated;filter:drop-shadow(0 0 1px #d8ffd8);`;
	b.append(ART);
	const ring = () => (b.style.outline = b.matches(':focus-visible') ? '2px solid #f5d300' : 'none');
	b.addEventListener('focus', ring);
	b.addEventListener('blur', ring);
	document.body.append(b);
	const wide = w + 12;
	let x = -wide;
	let stop = () => {};
	let eaten = false;
	b.addEventListener('click', () => {
		if (eaten) return;
		eaten = true;
		stop();
		gainLife();
		// Bling.
		tone({ freq: 988, type: 'square', dur: 0.08, vol: 0.1 });
		tone({ freq: 1319, type: 'square', at: 0.08, dur: 0.45, vol: 0.1 });
		toast('Yummy!', 2600, '#39ff14');
		if (motionOff()) return b.remove();
		const turn = ART.style.transform;
		loop((dt, t) => {
			b.style.transform = `translate(${Math.round(x)}px, ${Math.round(-190 * t + 230 * t * t)}px)`;
			ART.style.transform = turn;
			b.style.opacity = String(Math.min(1, (0.8 - t) * 4));
			if (t < 0.8) return;
			b.remove();
			return false;
		});
	});
	if (motionOff()) {
		x = innerWidth * 0.5;
		b.style.transform = `translateX(${Math.round(x)}px)`;
		setTimeout(() => b.remove(), 8000);
		return;
	}
	stop = loop((dt) => {
		// The black cat does max(90, a screen in 8 s).
		x += Math.max(90, innerWidth / 8) * 1.25 * dt;
		b.style.transform = `translateX(${Math.round(x)}px)`;
		ART.style.transform = `rotate(${Math.round((x / (w / 2)) * 6) / 6}rad)`;
		if (x < innerWidth) return;
		b.remove();
		return false;
	});
}

const force = testing('oneup') !== null || testing('mushroom') !== null;

function soon(ms) {
	setTimeout(() => {
		if (hasExtraLife() && !force) return;
		if (document.hidden || screenBusy() || effects.running) soon(4000);
		else roll();
	}, ms);
}

if (force || Math.random() < CHANCE) soon(force ? 500 : 4000 + Math.random() * 16000);
