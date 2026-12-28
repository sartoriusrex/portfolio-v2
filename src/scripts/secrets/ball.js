// A dragon ball (src/lib/balls.js): a tiny orange pixel ball with one to seven red stars.
// Click it and it's engulfed in blue flames (the hint to the kaioken code), and then
// it's in the inventory. The first one anybody finds says so in its own way, the
// seventh brings the dragon (scenes/dragon.js).
//
//   const b = ballButton(3);   a <button>, or null when that ball has been taken
//
// A page places it and may set --ball (its size on screen, 12px).

import { ballThere, NAMES, takeBall } from '../../lib/balls.js';
import { noteSecret } from '../../lib/achievements.js';
import { gotLost, motionOff, toast, tone } from './fx.js';

const BIG = '<path fill="#d4001a" d="M5 2h2v2h3v2h-2v1h1v2h-2v-1h-2v1h-2v-2h1v-1h-2v-2h3z" />';
const plus = ([x, y]) => `M${x} ${y - 1}h1v1h1v1h-1v1h-1v-1h-1v-1h1z`;
const dot = ([x, y]) => `M${x} ${y}h2v2h-2z`;
/** Where the stars are, on 12 x 12 pixels. */
const STARS = [
	null,
	[[3, 4], [7, 7]].map(plus),
	[[5, 3], [3, 7], [8, 7]].map(plus),
	[[4, 4], [8, 4], [4, 8], [8, 8]].map(plus),
	[[5, 2], [2, 5], [8, 5], [3, 8], [7, 8]].map(dot),
	[[3, 2], [7, 2], [1, 5], [9, 5], [3, 8], [7, 8]].map(dot),
	[[3, 2], [7, 2], [1, 5], [5, 5], [9, 5], [3, 8], [7, 8]].map(dot),
];
/** Only the picture. */
export const ballSvg = (n) => `<svg class="d-ball__ball" viewBox="0 0 12 12" aria-hidden="true" focusable="false" shape-rendering="crispEdges">
	<path fill="#ff9500" d="M4 0h4v1h2v1h1v2h1v4h-1v2h-1v1h-2v1h-4v-1h-2v-1h-1v-2h-1v-4h1v-2h1v-1h2z" />
	${n > 4 ? '<path fill="#ffd27a" d="M2 3h1v1h-1z" />' : '<path fill="#ffd27a" d="M3 2h2v1h-1v1h-1z" />'}
	${n === 1 ? BIG : `<path fill="#d4001a" d="${STARS[n - 1].join('')}" />`}
</svg>`;

// Blue flames (a hint to the kaioken cheat code).
// Pixel rows, 20x28: b = deep blue, c = cyan, w = pale core. The ball sits in
// the middle of rows 14-25.
const COLORS = { b: '#1f4fff', c: '#00b7ff', w: '#8ae6ff' };
const BACK = [
	'..........b.........',
	'.....b....b.........',
	'.....b...bb.....b...',
	'....bb...bcb....b...',
	'....bc..bccb...bb...',
	'...bcb..bccb..bcb...',
	'...bccb.bcccbbccb...',
	'..bbccbbccccbbccb...',
	'..bcccbbccccccccbb..',
	'.bbccccccccccccccb..',
	'.bcccccccccccccccbb.',
	'.bccccccccccccccccb.',
	'bbccccccccccccccccbb',
	'bccccccccccccccccccb',
	...Array(12).fill('bccccccccccccccccccb'),
	'.bccccccccccccccccb.',
	'..bbccccccccccccbb..',
];
const FRONT = [
	'....................',
	'....................',
	'....................',
	'.......w............',
	'.......w.....w......',
	'......ww.....w......',
	'......ww....ww......',
	'.....www....www.....',
	'.....wwww..wwww.....',
	'....wwwwwwwwwwww....',
	'....wwwwwwwwwwww....',
	'...wwwwwwwwwwwwww...',
	'...wwwwwwwwwwwwww...',
	'..wwwwwwwwwwwwwwww..',
	...Array(11).fill('..wwwwwwwwwwwwwwww..'),
	'...wwwwwwwwwwwwww...',
	'....................',
	'....................',
];
// One <path> per color, one run per row.
function pixels(rows) {
	/** @type {Record<string, string>} */
	const d = {};
	rows.forEach((row, y) => {
		for (let x = 0; x < row.length; ) {
			const ch = row[x];
			let n = 1;
			while (row[x + n] === ch) n++;
			if (COLORS[ch]) d[ch] = (d[ch] ?? '') + `M${x} ${y}h${n}v1h-${n}z`;
			x += n;
		}
	});
	return Object.entries(d)
		.map(([ch, path]) => `<path fill="${COLORS[ch]}" d="${path}"/>`)
		.join('');
}
const FLAME_BACK = pixels(BACK);
const FLAME_FRONT = pixels(FRONT);

let styled = false;
function styles() {
	if (styled) return;
	styled = true;
	document.head.append(Object.assign(document.createElement('style'), {
		// Tripled: the pages color and size their own buttons and drawings.
		textContent: `
.d-ball.d-ball.d-ball { position: relative; display: inline-grid; place-items: center; width: 44px; height: 44px; min-width: 0; min-height: 0; margin: 0; padding: 0; background: none; border: 0; border-radius: 0; box-shadow: none; cursor: pointer; opacity: 0.9; touch-action: manipulation; -webkit-tap-highlight-color: transparent; }
.d-ball.d-ball.d-ball:focus:not(:focus-visible) { outline: none; }
.d-ball.d-ball.d-ball:focus-visible { outline: 2px solid var(--ball-focus, #fff700); outline-offset: -4px; }
.d-ball.d-ball.d-ball .d-ball__ball { position: relative; display: block; width: var(--ball, 12px) !important; height: var(--ball, 12px) !important; max-width: none; padding: 0; margin: 0; fill: none; stroke: none; transition: transform 0.2s; }
.d-ball.d-ball.d-ball:is(:hover, :focus-visible) .d-ball__ball { transform: scale(var(--ball-hover, 1.6)); }
.d-ball__fire { position: absolute; left: 50%; top: 50%; width: 40px; height: 56px; margin: -39px 0 0 -20px; pointer-events: none; visibility: hidden; opacity: 0; filter: drop-shadow(0 0 3px #00b7ff) drop-shadow(0 0 8px #1f4fff); scale: var(--ball-fire, 1); }
.d-ball.d-ball.d-ball .d-ball__fire svg { position: absolute; inset: 0; width: 40px !important; height: 56px !important; max-width: none; padding: 0; margin: 0; transform-origin: 50% 90%; }
.d-ball.d-ball.d-ball.is-lit { opacity: 1; z-index: 3; pointer-events: none; }
.d-ball.d-ball.d-ball.is-lit .d-ball__ball { transform: scale(var(--ball-hover, 2)); }
.is-lit .d-ball__fire { visibility: visible; opacity: 1; }
html:not(.motion-off) .is-lit .d-ball__fire { animation: d-ball-life 1.8s ease-out forwards; }
html:not(.motion-off) .is-lit .d-ball__fire svg:first-child { animation: d-ball-lick 0.42s ease-in-out infinite alternate; }
html:not(.motion-off) .is-lit .d-ball__fire svg:last-child { animation: d-ball-lick 0.3s ease-in-out -0.15s infinite alternate-reverse; }
html.motion-off .d-ball .d-ball__ball { transition: none; }
@keyframes d-ball-life { 0% { opacity: 0; transform: scale(0.4); } 12% { opacity: 1; transform: scale(1.1); } 20%, 70% { opacity: 1; transform: none; } 100% { opacity: 0; transform: scale(0.85); } }
@keyframes d-ball-lick { from { transform: scale(1, 0.92) skewX(-4deg); } to { transform: scale(1.04, 1.12) skewX(4deg); } }
`,
	}));
}

const BURN_MS = 1800;

/** @param {number} n 1 to 7 @param {{ onGone?: () => void }} [o] onGone: it has left the page. @returns {HTMLButtonElement | null} */
export function ballButton(n, { onGone } = {}) {
	if (!ballThere(n)) return null;
	styles();
	const b = document.createElement('button');
	b.type = 'button';
	b.className = 'd-ball';
	b.setAttribute('aria-label', `A ${NAMES[n - 1]}-star ball`);
	Object.assign(b.dataset, { reveal: 'hint', revealLabel: `${NAMES[n - 1]} star${n > 1 ? 's' : ''}` });
	b.innerHTML = `<span class="d-ball__fire" aria-hidden="true"><svg viewBox="0 0 20 28" shape-rendering="crispEdges">${FLAME_BACK}</svg><svg viewBox="0 0 20 28" shape-rendering="crispEdges">${FLAME_FRONT}</svg></span>${ballSvg(n)}`;
	b.addEventListener('click', (e) => {
		e.stopPropagation();
		if (b.classList.contains('is-lit')) return;
		b.classList.add('is-lit');
		// Another tab may have been faster.
		const isNew = ballThere(n);
		const count = isNew ? takeBall(n) : 0;
		tone({ freq: 130, to: 520, type: 'sawtooth', dur: 0.7, vol: 0.05 });
		tone({ freq: 880, to: 1320, type: 'sine', at: 0.25, dur: 0.6, vol: 0.06 });
		if (count === 1) toast('His power level...!', 3400, '#ffb03a', true);
		else if (count) toast(`The ${NAMES[n - 1]}-star ball! ${count === 7 ? 'That’s all seven.' : `${count}\u00a0of\u00a07.`}`, 3000, '#ffb03a', true);
		if (count === 7) {
			noteSecret('dragon-balls', { zeusAfter: 60000 });
			import('./scenes/dragon.js').then(({ dragon }) => dragon(BURN_MS + 600), gotLost);
		}
		setTimeout(() => {
			const had = document.activeElement === b;
			b.remove();
			onGone?.();
			// Don't lose the keyboard's place on the page.
			if (had && document.activeElement === document.body && !document.querySelector('dialog[open]')) {
				const main = /** @type {HTMLElement | null} */ (document.querySelector('main, section'));
				if (main) {
					if (!main.hasAttribute('tabindex')) main.tabIndex = -1;
					main.style.outline = 'none';
					main.focus({ preventScroll: true });
				}
			}
		}, motionOff() ? 900 : BURN_MS);
	});
	return b;
}

/** Puts ball n into every element with data-ball="n" on the page. */
export function placeBalls() {
	for (const spot of document.querySelectorAll('[data-ball]')) {
		const b = ballButton(Number(/** @type {HTMLElement} */ (spot).dataset.ball), { onGone: () => spot.classList.remove('has-ball') });
		if (!b) continue;
		spot.append(b);
		spot.classList.add('has-ball');
	}
}
