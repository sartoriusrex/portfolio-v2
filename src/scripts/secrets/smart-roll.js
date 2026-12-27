// The golden d20 in the bottom-right corner of every page, for whoever has won it
// (lib/d20.js). Clicking it lists the Roll pages the visitor has been to, as links, and
// repeats the free cheat code that came with it.
//
// Same style as the blue d20 of the Roll pages (layouts/Roll.astro), but golden. In light
// mode it is printed on a dark keycap: styles/_keycaps.scss.
//
// Any other button with data-smart-roll opens the list too (smart_roll.exe on the System
// alert desktop, which hides the one in the corner).

import dice from '../../images/dice.svg?raw';
import { freeCode, hasD20 } from '../../lib/d20.js';
import { readProgress } from '../../lib/roll-progress.js';
import { bySlug } from '../../lib/rolls.js';

/** The blue die's drawing. number: with the 20 on it. */
export const d20Svg = (number = false) =>
	(number ? dice : dice.replace(/<text[\s\S]*?<\/text>/, '')).replace('<svg ', '<svg aria-hidden="true" focusable="false" ');

// The doubled class names outweigh the main site's rules, which color every element.
const CSS = `
.smart-roll.smart-roll {
	--sr-corner: 12px;
	--sr-x: calc(var(--roll-corner, var(--sr-corner)) + env(safe-area-inset-right, 0px));
	--sr-y: var(--roll-escape-y, calc(var(--sr-corner) + env(safe-area-inset-bottom, 0px)));
	position: fixed; right: var(--sr-x); bottom: var(--sr-y); z-index: 2147483646;
	margin: 0; padding: 0; font: 16px/1.3 'Fira Mono', 'Courier New', monospace; color: #ffc928;
}
@media (pointer: coarse), (max-width: 600px) { .smart-roll.smart-roll { --sr-corner: 16px; } }
.smart-roll.smart-roll * { box-sizing: border-box; margin: 0; font: inherit; letter-spacing: normal; text-shadow: none; }
.smart-roll.smart-roll .smart-roll__btn {
	display: grid; place-items: center; width: 40px; height: 40px; padding: 0; background: none; border: 0;
	color: #ffc928; cursor: pointer;
}
.smart-roll.smart-roll .smart-roll__die {
	position: relative; overflow: hidden; display: grid; place-items: center; width: 40px; height: 40px; padding: 3px;
	color: inherit; background: rgba(5, 5, 12, 0.75); border-radius: 50%; box-shadow: 0 0 10px rgba(255, 201, 40, 0.55);
}
.smart-roll.smart-roll :is(svg, svg *) { color: inherit; }
.smart-roll.smart-roll svg { display: block; width: 100%; height: 100%; stroke: currentColor; filter: drop-shadow(0 0 4px #ffb300); transition: transform 300ms; }
.smart-roll.smart-roll .smart-roll__btn:hover, .smart-roll.smart-roll .smart-roll__btn:focus-visible { color: #fff3a8; }
html:not(.motion-off) .smart-roll.smart-roll .smart-roll__btn:hover svg { transform: rotate(72deg); }
.smart-roll.smart-roll .smart-roll__btn:focus-visible { outline: 2px solid #08f7fe !important; outline-offset: 2px; border-radius: 6px; }
/* Fresh from the arcade: it spins, and a shine runs over it. */
.smart-roll.smart-roll .is-new svg { animation: smart-roll-spin 1.8s cubic-bezier(0.2, 0.7, 0.2, 1); }
.smart-roll.smart-roll .is-new .smart-roll__die { animation: smart-roll-glow 2.6s ease-in-out; }
.smart-roll.smart-roll .smart-roll__die::after {
	content: ''; position: absolute; inset: 0; transform: translateX(-120%);
	background: linear-gradient(110deg, transparent 30%, rgba(255, 255, 255, 0.85) 50%, transparent 70%);
}
.smart-roll.smart-roll .is-new .smart-roll__die::after { animation: smart-roll-shine 1.1s ease-in-out 0.5s 2; }
@keyframes smart-roll-spin { from { transform: rotate(-1080deg) scale(1.15); } }
@keyframes smart-roll-shine { to { transform: translateX(120%); } }
@keyframes smart-roll-glow { 40% { box-shadow: 0 0 26px 8px rgba(255, 201, 40, 0.95); } }
.smart-roll.smart-roll .smart-roll__pop {
	position: fixed; right: var(--sr-x); bottom: calc(var(--sr-y) + 50px);
	width: min(18rem, calc(100vw - 2 * var(--sr-x))); max-height: min(30rem, calc(100vh - var(--sr-y) - 66px));
	overflow: auto; overscroll-behavior: contain; padding: 10px 12px; text-align: left; color: #fefefe;
	background: #05050c; border: 2px solid #ffc928; border-radius: 4px; box-shadow: 0 0 12px rgba(255, 201, 40, 0.45);
}
.smart-roll.smart-roll .smart-roll__pop[hidden] { display: none; }
.smart-roll.smart-roll .smart-roll__pop > * { width: auto; max-width: none; padding: 0; color: inherit; }
.smart-roll.smart-roll .smart-roll__title { color: #ffc928; font-weight: 700; }
.smart-roll.smart-roll ul { margin: 6px 0; list-style: none; }
.smart-roll.smart-roll li { margin: 0; padding: 0; color: inherit; }
.smart-roll.smart-roll a { display: block; width: auto; padding: 5px 0; color: #08f7fe; text-decoration: underline; text-underline-offset: 0.2em; }
.smart-roll.smart-roll a:hover { color: #fff3a8; }
.smart-roll.smart-roll a[aria-current] { color: #fefefe; text-decoration: none; }
.smart-roll.smart-roll a:focus-visible { outline: 2px solid #fff3a8 !important; outline-offset: 1px; }
.smart-roll.smart-roll .smart-roll__code { margin-top: 8px; padding-top: 8px; border-top: 1px solid #6b5410; font-size: 14px; }
.smart-roll.smart-roll code { color: #ffc928; overflow-wrap: anywhere; }
html.motion-off .smart-roll.smart-roll svg { transition: none; }
@media print { .smart-roll.smart-roll { display: none; } }
`;

/** @type {HTMLElement | null} */
let box = null;

const make = (/** @type {string} */ tag, /** @type {string} */ text, className = '') => Object.assign(document.createElement(tag), { textContent: text, className });

/** What the list shows, made anew each time it opens. */
function contents() {
	const here = location.pathname.replace(/^\/|\.html$/g, '');
	const seen = readProgress().seen;
	const list = document.createElement('ul');
	for (const slug of seen) {
		const a = Object.assign(make('a', bySlug[slug].title), { href: `/${slug}.html` });
		if (slug === here) a.setAttribute('aria-current', 'page');
		const li = document.createElement('li');
		li.append(a);
		list.append(li);
	}
	if (!seen.length) {
		const li = document.createElement('li');
		li.append('Nowhere yet! ', Object.assign(make('a', 'Roll the die'), { href: '/roll.html' }));
		list.append(li);
	}
	const parts = [make('p', 'You’ve been to:', 'smart-roll__title'), list];
	const free = freeCode();
	if (free) {
		const p = make('p', 'Your free cheat code: ', 'smart-roll__code');
		p.append(make('code', free[0]), ` (${free[1]})`);
		parts.push(p);
	}
	return parts;
}

/** Puts the d20 in the corner. @returns {HTMLElement} its button */
export function placeD20() {
	if (box?.isConnected) return /** @type {HTMLElement} */ (box.querySelector('.smart-roll__btn'));
	if (!document.getElementById('smart-roll-css')) document.head.append(Object.assign(document.createElement('style'), { id: 'smart-roll-css', textContent: CSS }));
	const el = (box = document.createElement('div'));
	el.className = 'smart-roll';
	el.innerHTML = `
		<button type="button" class="smart-roll__btn" aria-label="The golden d20: every Roll page you’ve been to" title="Where you’ve been" aria-expanded="false" aria-controls="smart-roll-pop">
			<span class="smart-roll__die">${d20Svg()}</span>
		</button>
		<div class="smart-roll__pop" id="smart-roll-pop" role="group" aria-label="Roll pages you’ve been to" hidden></div>`;
	document.body.append(el);
	const btn = /** @type {HTMLButtonElement} */ (el.querySelector('.smart-roll__btn'));
	const pop = /** @type {HTMLElement} */ (el.querySelector('.smart-roll__pop'));

	/** What opened it: gets the focus back. @type {HTMLElement} */
	let opener = btn;
	const open = (/** @type {HTMLElement} */ by) => {
		opener = by;
		pop.replaceChildren(...contents());
		pop.hidden = false;
		pop.scrollTop = 0;
		btn.setAttribute('aria-expanded', 'true');
		// The desktop icon is far away from the list: go there.
		if (by !== btn) pop.querySelector('a')?.focus();
		addEventListener('pointerdown', onOutside, true);
	};
	const close = (/** @type {boolean} */ refocus) => {
		if (pop.hidden) return;
		const hadFocus = el.contains(document.activeElement);
		pop.hidden = true;
		btn.setAttribute('aria-expanded', 'false');
		removeEventListener('pointerdown', onOutside, true);
		if (refocus && hadFocus) opener.focus({ preventScroll: true });
	};
	function onOutside(/** @type {PointerEvent} */ e) {
		if (e.target instanceof Node && el.contains(e.target)) return;
		if (e.target instanceof Element && e.target.closest('[data-smart-roll]')) return;
		close(false);
	}
	const toggle = (/** @type {HTMLElement} */ by) => (pop.hidden ? open(by) : close(true));
	btn.addEventListener('click', () => toggle(btn));
	document.addEventListener('click', (e) => {
		const other = e.target instanceof Element ? e.target.closest('[data-smart-roll]') : null;
		if (other instanceof HTMLElement && el.isConnected) toggle(other);
	});
	// Keys pressed here are not for the games and pages that listen on the document.
	el.addEventListener('keydown', (e) => {
		if (e.key === 'Escape') close(true);
		if (e.key !== 'Tab') e.stopPropagation();
	});
	return btn;
}

if (hasD20()) placeD20();
