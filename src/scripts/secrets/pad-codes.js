// The codes made of arrows, A and B, anywhere on the site: on a keyboard, on the
// game pad in the T box (type-box.js, touch screens only), or as text in the T
// box ("up up down down ..."). The first one can also be swiped: up, up, down,
// down, left, right, left, right, then two taps.

import { noteCheat } from '../../lib/cheat-log.js';
import { fire } from '../konami.js';
import { sayCheat } from './cheats.js';
import { screenTaken, toast } from './fx.js';
import { loading } from '../loading.js';

// Roll pages that use the arrow keys themselves (the games, the paint page, the
// keyboard): the short Lost Woods code would go off there by accident, so it is off.
const ARROW_PAGES = new Set([
	'banana-raptor-sprint',
	'cosmic-dustbunny-roundup',
	'itchy-sweater-vigil',
	'grudge-gouda-rooftops',
	'impatient-walrus-plumbing',
	'hasty-crumpet-barrage',
	'drowsy-cushion-parade',
	'grumpy-henhouse-fizz',
	'soggy-parcel-boulevard',
	'bargain-burrow-bubbles',
	'prickly-pillow-uprising',
	'crayon-static-easel',
	'goat-chased-slalom',
	'labyrinth-noodle-crawl',
	'moonlit-larder-scamper',
	'nebula-swarm-gauntlet',
	'paddle-fury-twentyone',
	'queen-spade-heartbreak',
	'split-ortho-clackers',
	'velvet-deck-patience',
]);
const arrowsTaken = () => ARROW_PAGES.has(/** @type {any} */ (window).__ROLL_SLUG__);

/** @type {{ steps: string, run: () => boolean | Promise<boolean>, off?: () => boolean }[]} run: false if something else has the screen; off: not on this page */
const CODES = [
	{ steps: 'up up down down left right left right b a', run: () => fire() },
	{ steps: 'b a b a up down b a left right b a', run: async () => (await loading(import('./scenes/turtles.js'))).turtles() && (noteCheat('turtles'), true) },
	{ steps: 'up left down left', run: async () => (await loading(import('./scenes/woods.js'))).woods() && (noteCheat('lostwoods'), true), off: arrowsTaken },
];
// Letters only, so cheats.js already knows it from the keyboard: just for the pad's C.
const PAD_CODES = [...CODES, { steps: 'a b a c a b b', run: async () => (await sayCheat('abacabb')) === 'ran' }];
const LONGEST = 12;

const KEYS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', b: 'b', B: 'b', a: 'a', A: 'a' };

/** @returns {Promise<'ran' | 'busy'>} */
async function start(code) {
	try {
		return (await code.run()) ? 'ran' : 'busy';
	} catch (error) {
		// The scene is fetched when it's needed, and that can fail.
		console.error(error);
		toast('That one got lost on the way here. Try again.');
		return 'busy';
	}
}

/**
 * Follows one way of entering codes (keyboard, swipes and the pad each have
 * their own, so a tap on the pad isn't also counted as a swipe).
 */
function entry(codes = CODES) {
	let steps = [];
	const endsWith = (/** @type {string} */ s) => ` ${steps.join(' ')}`.endsWith(` ${s}`);
	return {
		endsWith,
		reset() {
			steps = [];
		},
		/** @returns {Promise<'ran' | 'busy'> | null} null: no code yet */
		feed(/** @type {string} */ step) {
			steps = [...steps, step].slice(-LONGEST);
			const code = codes.find((c) => endsWith(c.steps) && !c.off?.());
			if (!code) return null;
			steps = [];
			return start(code);
		},
	};
}

export const padEntry = () => entry(PAD_CODES);

/**
 * Any code, entered as text in the T box; arrow characters work too.
 * @param {string} phrase
 * @returns {Promise<'ran' | 'busy' | 'unknown'>}
 */
export function sayCode(phrase) {
	const said = phrase
		.replace(/[↑⬆]/g, 'up')
		.replace(/[↓⬇]/g, 'down')
		.replace(/[←⬅]/g, 'left')
		.replace(/[→➡]/g, 'right')
		.toLowerCase()
		.replace(/[^a-z]/g, '');
	const code = CODES.find((c) => c.steps.replaceAll(' ', '') === said && !c.off?.());
	if (!code) return sayCheat(phrase);
	return start(code);
}

const keys = entry();
addEventListener(
	'keydown',
	(e) => {
		if (screenTaken()) return;
		const t = e.target;
		if (t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
		const step = KEYS[e.key];
		if (step) keys.feed(step);
		else if (e.key.length === 1) keys.reset();
	},
	true,
);

// Touch: swipes for the arrows, taps for B and A (only once the arrows are in).
const SWIPED = 'up up down down left right left right';
const SWIPE = 30; // px
// When a swipe also scrolls the page, the browser takes it over and cancels the
// touch after a few pixels: that is enough to tell the direction.
const SWIPE_CANCELED = 8;
const TOO_SLOW = 4000; // ms between two swipes: that was just scrolling
const swipes = entry([CODES[0]]); // scrolling around would set off the short one
let touch = null;
let lastSwipe = 0;

addEventListener(
	'touchstart',
	(e) => {
		touch = null;
		if (e.touches.length !== 1 || screenTaken()) return;
		if (e.target instanceof Element && e.target.closest('.type-box')) return;
		const { clientX: x, clientY: y } = e.touches[0];
		touch = { x, y, toX: x, toY: y };
	},
	{ passive: true },
);
addEventListener(
	'touchmove',
	(e) => {
		if (!touch) return;
		touch.toX = e.touches[0].clientX;
		touch.toY = e.touches[0].clientY;
	},
	{ passive: true },
);

function touchDone(e) {
	if (!touch) return;
	const dx = touch.toX - touch.x;
	const dy = touch.toY - touch.y;
	touch = null;
	if (e.timeStamp - lastSwipe > TOO_SLOW) swipes.reset();
	const canceled = e.type === 'touchcancel';
	if (Math.max(Math.abs(dx), Math.abs(dy)) < (canceled ? SWIPE_CANCELED : SWIPE)) {
		const next = canceled ? null : swipes.endsWith(SWIPED) ? 'b' : swipes.endsWith(`${SWIPED} b`) ? 'a' : null;
		if (!next) return;
		// B or A, and not also a tap on the link or button under the finger.
		if (e.cancelable) e.preventDefault();
		lastSwipe = e.timeStamp;
		swipes.feed(next);
		return;
	}
	lastSwipe = e.timeStamp;
	swipes.feed(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up');
}
addEventListener('touchend', touchDone, { passive: false });
addEventListener('touchcancel', touchDone, { passive: true });
