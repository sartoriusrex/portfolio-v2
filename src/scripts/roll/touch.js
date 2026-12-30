// Small helpers for playing the Roll games on a phone.

import { screenTaken } from '../secrets/fx.js';

/** True when the main pointer is a finger (phones, tablets). */
export function isTouch() {
	return matchMedia('(pointer: coarse)').matches;
}

/**
 * When a run starts on a phone, scroll the game fully on screen (a phone held
 * sideways shows only part of the page): its top near the top of the screen,
 * so the controls below it (`last`, e.g. the touch pad) fit too and the corner
 * die stays clear. Does nothing with a mouse, or when it all fits already.
 */
export function bringIntoView(el, last = el) {
	if (!isTouch()) return;
	const top = el.getBoundingClientRect().top;
	const bottom = last.getBoundingClientRect().bottom;
	// Clear of the corner die (bottom left, about 72 px tall with its margin).
	if (top >= 0 && bottom <= innerHeight - 72) return;
	scrollBy(0, top - 8);
}

/**
 * Phones have no Esc key: wires a Pause button (shown only on touch screens,
 * see each page's CSS) to the game's own pause.
 */
export function wireTouchPause(button, isRunning, pause) {
	button?.addEventListener('click', () => {
		if (isRunning()) pause();
	});
}

const MOVED = 10; // px: less is a tap, or a finger that isn't quite still
const REACH = 18; // px: the middle of the pad follows a finger that goes farther
const AGAIN = 20; // px: farther the same way says it again
const TAP = 260; // ms
const SLOW_TAP = 700; // ms, where a finger that rests can't mean anything else
const EDGE = 12; // px: swipes from there belong to the phone (back)
const OWN = ':is(.rg-pads, .nm-pad) button, input, select, textarea, dialog, [role="dialog"], .type-box';
const PRESS = 'a, button, label, summary';

/**
 * Slide something sideways with a finger anywhere on the screen, so that nobody has to cover it.
 * A tap on a button still presses it, but a drag from there slides, too. During a run the page doesn't scroll (as in steerAnywhere).
 * @param {{ running: () => boolean, slide: (dx: number) => void, tap?: () => void }} o
 *   dx: how far the finger went since the last time, in CSS pixels. tap: a short tap, or a second finger.
 */
export function slideAnywhere({ running, slide, tap }) {
	document.documentElement.dataset.finger = '';
	/** @type {{ id: number, x: number, fromX: number, fromY: number, at: number, moved: boolean, button: boolean } | null} */
	let finger = null;
	const find = (/** @type {TouchEvent} */ e) => [...e.changedTouches].find((t) => t.identifier === finger?.id);
	document.addEventListener(
		'touchstart',
		(e) => {
			if (finger && ![...e.touches].some((t) => t.identifier === finger.id)) finger = null;
			const on = /** @type {Element} */ (e.target);
			if (!running() || screenTaken() || on.closest(OWN)) return;
			const t = e.changedTouches[0];
			if (t.clientX < EDGE || t.clientX > innerWidth - EDGE) return;
			const button = Boolean(on.closest(PRESS));
			if (e.cancelable && !button) e.preventDefault(); // no zooming, no click
			if (finger) return button || tap?.();
			finger = { id: t.identifier, x: t.clientX, fromX: t.clientX, fromY: t.clientY, at: e.timeStamp, moved: false, button };
		},
		{ passive: false },
	);
	document.addEventListener(
		'touchmove',
		(e) => {
			const t = find(e);
			if (!t) return;
			if (Math.hypot(t.clientX - finger.fromX, t.clientY - finger.fromY) >= MOVED) finger.moved = true;
			// On a button, a finger that isn't quite still is a tap: that stays a click.
			if (finger.button && !finger.moved) return;
			if (e.cancelable) e.preventDefault();
			if (running()) slide(t.clientX - finger.x);
			finger.x = t.clientX;
		},
		{ passive: false },
	);
	document.addEventListener('touchend', (e) => {
		if (!find(e)) return;
		const tapped = !finger.moved && !finger.button && e.timeStamp - finger.at < SLOW_TAP;
		finger = null;
		if (tapped && running()) tap?.();
	});
	document.addEventListener('touchcancel', (e) => {
		if (find(e)) finger = null;
	});
}

/**
 * Steer with a finger anywhere on the screen: where it goes down is the middle of an arrow pad
 * nobody sees. Another direction works without lifting it. A tap on a button or a link still
 * presses it, but a drag from there steers, too. While nothing runs, a touch is an ordinary touch. During a run the page doesn't scroll at all
 * (html[data-finger] in Roll.astro): one that still glides from a swipe would keep the finger.
 * @param {{
 *   running: () => boolean,
 *   steer: (dir: 'up' | 'down' | 'left' | 'right') => void,
 *   letGo?: (dir: string) => void,
 *   tap?: () => void,
 * }} o tap: a short tap (not between the buttons of a pad: that was a miss), or a second finger
 *   while the first one steers.
 */
export function steerAnywhere({ running, steer, letGo = () => {}, tap }) {
	document.documentElement.dataset.finger = '';
	/** @type {{ id: number, x: number, y: number, dir: string, fromX: number, fromY: number, at: number, tap: boolean, button: boolean } | null} */
	let finger = null;
	const find = (/** @type {TouchEvent} */ e) => [...e.changedTouches].find((t) => t.identifier === finger?.id);

	document.addEventListener(
		'touchstart',
		(e) => {
			// A finger that is gone without a word (its element was removed).
			if (finger && ![...e.touches].some((t) => t.identifier === finger.id)) end();
			const on = /** @type {Element} */ (e.target);
			if (!running() || screenTaken() || on.closest(OWN)) return;
			const t = e.changedTouches[0];
			if (t.clientX < EDGE || t.clientX > innerWidth - EDGE) return;
			const button = Boolean(on.closest(PRESS));
			if (e.cancelable && !button) e.preventDefault(); // no zooming, no click
			if (finger) return button || tap?.();
			finger = { id: t.identifier, x: t.clientX, y: t.clientY, dir: '', fromX: t.clientX, fromY: t.clientY, at: e.timeStamp, tap: !button && !on.closest('.rg-pads'), button };
		},
		{ passive: false },
	);
	document.addEventListener(
		'touchmove',
		(e) => {
			const t = find(e);
			if (!t) return;
			const dx = t.clientX - finger.x;
			const dy = t.clientY - finger.y;
			const far = Math.hypot(dx, dy);
			// On a button, a finger that isn't quite still is a tap: that stays a click.
			if (e.cancelable && (!finger.button || finger.dir || far >= MOVED)) e.preventDefault();
			if (!running()) return;
			if (far < MOVED) return;
			// Between two directions, the old one stays.
			const flat = finger.dir === 'left' || finger.dir === 'right';
			const across = Math.abs(dx) * (finger.dir ? (flat ? 1.15 : 0.87) : 1) > Math.abs(dy);
			const dir = across ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
			if (dir !== finger.dir || Math.hypot(t.clientX - finger.fromX, t.clientY - finger.fromY) > AGAIN) {
				if (finger.dir && dir !== finger.dir) letGo(finger.dir);
				finger.dir = dir;
				finger.fromX = t.clientX;
				finger.fromY = t.clientY;
				steer(dir);
			}
			if (far <= REACH) return;
			finger.x = t.clientX - (dx / far) * REACH;
			finger.y = t.clientY - (dy / far) * REACH;
		},
		{ passive: false },
	);
	function end() {
		if (finger?.dir) letGo(finger.dir);
		finger = null;
	}
	document.addEventListener('touchend', (e) => {
		if (!find(e)) return;
		const tapped = !finger.dir && finger.tap && e.timeStamp - finger.at < TAP;
		end();
		if (tapped && running()) tap?.();
	});
	document.addEventListener('touchcancel', (e) => find(e) && end());
}
