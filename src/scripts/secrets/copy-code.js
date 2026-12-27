// Cheat codes that the site gives away can be clicked: that copies the code, says
// "copied!" next to it, and the T box (type-box.js), where it can be pasted, wiggles and
// glows. Used wherever a visitor sees a code: the golden d20, the prize for playing on hard,
// cheats.txt, the labyrinth and its exit, and the user directory.
//
//   el.append(codeButton('iddqd'));       // one code
//   el.append(...codeButtons('a / b'));   // two that do the same: a button each
//   <CheatCode code="a / b" />            // in .astro files (components/CheatCode.astro)
//
// Importing this file is enough for the .astro ones to work.

import { copyText } from '../roll/share.js';
import { nudgeT } from './fx.js';

// Tripled, to outweigh the button styles of the pages it is on.
const CSS = `
.copy-code.copy-code.copy-code {
	display: inline; width: auto; min-width: 0; height: auto; min-height: 0; margin: 0; padding: 0; border: 0; border-radius: 0; box-shadow: none;
	background: none; color: inherit; font: inherit; letter-spacing: inherit; text-transform: none; text-align: inherit; text-shadow: inherit;
	text-decoration: underline dotted; text-underline-offset: 0.2em; white-space: normal; overflow-wrap: anywhere; cursor: copy; user-select: text; -webkit-user-select: text;
}
.copy-code.copy-code.copy-code:hover { text-decoration-style: solid; }
.copy-code.copy-code.copy-code:focus-visible { outline: 2px solid currentColor !important; outline-offset: 3px; }
.copy-said.copy-said {
	position: fixed; z-index: 2147483647; width: max-content; margin: 0; padding: 3px 10px; transform: translateX(-50%); pointer-events: none;
	color: #05050c; background: #39ff14; border-radius: 4px; box-shadow: 0 0 10px rgba(57, 255, 20, 0.6); font: 700 15px/1.3 'Fira Mono', 'Courier New', monospace; text-align: center;
}
.copy-said.copy-said:empty { display: none; }
html:not(.motion-off) .copy-said.copy-said { animation: copy-said 180ms ease-out; }
@keyframes copy-said { from { opacity: 0; translate: 0 6px; } }
`;
document.head.append(Object.assign(document.createElement('style'), { textContent: CSS }));

/** @param {string} code */
export function codeButton(code) {
	const b = Object.assign(document.createElement('button'), { type: 'button', className: 'copy-code', textContent: code, title: 'Click to copy' });
	b.dataset.copyCode = code;
	return b;
}

/** @param {string} codes "a / b" @returns {(Node | string)[]} */
export const codeButtons = (codes) => codes.split(' / ').flatMap((c, i) => (i ? [' / ', codeButton(c)] : [codeButton(c)]));

let timer = 0;
/** @type {HTMLElement | null} */
let bubble = null;

function say(/** @type {string} */ text, /** @type {HTMLElement} */ at) {
	bubble?.remove();
	clearTimeout(timer);
	const el = (bubble = document.createElement('div'));
	el.className = 'copy-said';
	el.setAttribute('role', 'status');
	// An open dialog covers everything outside it.
	(at.closest('dialog') ?? document.body).append(el);
	const box = at.getBoundingClientRect();
	// A frame later, or screen readers miss it.
	requestAnimationFrame(() => {
		el.textContent = text;
		const half = el.offsetWidth / 2 + 6;
		el.style.left = `${Math.min(innerWidth - half, Math.max(half, box.left + box.width / 2))}px`;
		const above = box.top - el.offsetHeight - 6;
		el.style.top = `${above > 4 ? above : box.bottom + 6}px`;
	});
	timer = window.setTimeout(() => el.remove(), 1800);
}

document.addEventListener('click', async (e) => {
	const b = e.target instanceof Element ? e.target.closest('[data-copy-code]') : null;
	if (!(b instanceof HTMLElement)) return;
	try {
		// The fallback in copyText selects a text field, which takes the focus.
		await copyText(b.dataset.copyCode ?? '');
		b.focus({ preventScroll: true });
	} catch {
		return say('Could not copy, sorry.', b);
	}
	say('copied!', b);
	// Under a dialog nobody would see it: then once that is closed.
	const dialog = b.closest('dialog');
	if (!dialog) nudgeT();
	else if (!dialog.dataset.nudge) {
		dialog.dataset.nudge = 'yes';
		dialog.addEventListener('close', () => setTimeout(nudgeT, 600), { once: true });
	}
});

// Enter and Space press the button; the games and pages that listen for them don't hear it.
addEventListener(
	'keydown',
	(e) => {
		if ((e.key === 'Enter' || e.key === ' ') && e.target instanceof Element && e.target.closest('[data-copy-code]')) e.stopPropagation();
	},
	true,
);
