// A small, dismissable hint card that points visitors to the Roll page
// (used by the About page's red eyes and the home page's d20). It slides up at
// the bottom of the screen, never blocks anything, and is announced politely.
//
//   import { showRollHint } from './roll-hint';
//   showRollHint({ text: '…', link: 'Go roll it', after: someElement });
//
// `link: ''` leaves the link out (cheat-code hints, src/scripts/secrets/hints.js).
// `tail`: a short extra line under the text (hints.js: "Tap T to type it." on
// touch screens, pointing at the T box, src/scripts/secrets/type-box.js).
//
// `text`: a title in *asterisks* is shown in italics.
//
// `after`: the hint is inserted right after this element, so keyboard users
// reach its link with the next Tab from whatever they just activated.

const HIDE_MS = 15000;

let el = null;
let msgEl = null;
let linkEl = null;
let hideTimer = 0;
let returnTo = null;
let styled = false;
let tailEl = null;

function injectStyles() {
	if (styled) return;
	styled = true;
	const css = document.createElement('style');
	// Doubled class names outweigh page-wide rules like `.about-me *`.
	css.textContent = `
.roll-hint.roll-hint {
	position: fixed; left: 50%; bottom: max(16px, env(safe-area-inset-bottom)); z-index: 2147483000;
	display: flex; align-items: center; gap: 4px;
	width: max-content; max-width: min(30rem, calc(100vw - 32px)); margin: 0; padding: 6px 4px 6px 14px;
	background: #05050c; border: 3px solid #ff3cf0; box-shadow: 4px 4px 0 #00ffff;
	transform: translate(-50%, calc(100% + 40px)); opacity: 0; visibility: hidden;
	transition: transform 220ms cubic-bezier(0.2, 1.4, 0.4, 1), opacity 150ms, visibility 0s linear 220ms;
}
/* Narrow screens: above the corner buttons (the d20 and the T box), not over them. */
@media (max-width: 760px) {
	.roll-hint.roll-hint { bottom: calc(max(16px, env(safe-area-inset-bottom)) + 52px); }
}
.roll-hint.roll-hint.on {
	transform: translate(-50%, 0); opacity: 1; visibility: visible;
	transition: transform 220ms cubic-bezier(0.2, 1.4, 0.4, 1), opacity 150ms, visibility 0s;
}
.roll-hint.roll-hint, .roll-hint.roll-hint * {
	font-family: 'VT323', 'Fira Mono', monospace; letter-spacing: 0.03em; text-shadow: none; font-weight: 400;
}
.roll-hint.roll-hint .roll-hint-msg {
	width: auto; max-width: none; margin: 0; flex: 1 1 auto;
	color: #fff700; font-size: 22px; line-height: 1.15; text-align: left;
}
.roll-hint.roll-hint .roll-hint-msg span { width: auto; color: #fff700; }
.roll-hint.roll-hint .roll-hint-msg em { width: auto; color: inherit; font-style: italic; }
.roll-hint.roll-hint a {
	width: auto; padding: 0; color: #00ffff; white-space: nowrap;
	text-decoration: underline; text-underline-offset: 0.15em;
}
.roll-hint.roll-hint a:hover { color: #39ff14; }
.roll-hint.roll-hint a:focus-visible, .roll-hint.roll-hint button:focus-visible {
	outline: 2px solid #fff700; outline-offset: 2px;
}
.roll-hint.roll-hint button {
	flex: none; width: 40px; height: 40px; margin: 0; padding: 0;
	background: none; border: 0; color: #ff3cf0; font-size: 28px; line-height: 1; cursor: pointer;
}
.roll-hint.roll-hint button:hover { color: #fff700; }
.roll-hint.roll-hint .roll-hint-body { flex: 1 1 auto; width: auto; min-width: 0; }
.roll-hint.roll-hint .roll-hint-tail {
	width: auto; max-width: none; margin: 4px 0 0; color: #00ffff; font-size: 18px; line-height: 1.15; text-align: left;
}
.roll-hint.roll-hint .roll-hint-tail:empty { display: none; }
html.motion-off .roll-hint.roll-hint { transition: none; }
@media (prefers-reduced-motion: reduce) { .roll-hint.roll-hint { transition: none; } }
`;
	document.head.append(css);
}

function build() {
	injectStyles();
	el = document.createElement('div');
	el.className = 'roll-hint';
	el.setAttribute('role', 'status');
	el.setAttribute('aria-live', 'polite');
	el.setAttribute('aria-atomic', 'true');
	const p = document.createElement('p');
	p.className = 'roll-hint-msg';
	msgEl = document.createElement('span');
	linkEl = document.createElement('a');
	linkEl.href = '/roll.html';
	p.append(msgEl, ' ', linkEl);
	const close = document.createElement('button');
	close.type = 'button';
	close.setAttribute('aria-label', 'Dismiss hint');
	close.textContent = '×';
	close.addEventListener('click', () => hideRollHint());
	const body = document.createElement('div');
	body.className = 'roll-hint-body';
	tailEl = document.createElement('p');
	tailEl.className = 'roll-hint-tail';
	body.append(p, tailEl);
	el.append(body, close);
	// Don't vanish while someone is reading or about to click.
	const hold = () => clearTimeout(hideTimer);
	const resume = () => {
		if (el?.classList.contains('on') && !el.matches(':hover, :focus-within')) arm();
	};
	el.addEventListener('pointerenter', hold);
	el.addEventListener('focusin', hold);
	el.addEventListener('pointerleave', resume);
	el.addEventListener('focusout', () => setTimeout(resume, 0));
	document.addEventListener('keydown', (e) => {
		if (e.key === 'Escape' && el?.classList.contains('on')) hideRollHint();
	});
}

function arm() {
	clearTimeout(hideTimer);
	hideTimer = window.setTimeout(() => hideRollHint(), HIDE_MS);
}

/**
 * Shows the hint (or swaps its text if it is already up).
 * @param {{ text: string, link?: string, href?: string, after?: Element | null, returnFocus?: HTMLElement | null, tail?: string }} opts
 */
export function showRollHint({ text, link = 'Roll the die →', href = '/roll.html', after = null, returnFocus = null, tail = '' }) {
	if (!el) build();
	const hint = /** @type {HTMLElement} */ (el);
	const anchor = after && after.parentNode ? after : null;
	if (anchor) {
		if (anchor.nextSibling !== hint) anchor.after(hint);
	} else if (!hint.isConnected) document.body.append(hint);
	returnTo = returnFocus;
	// Make the region visible first, then change its text, so screen readers
	// notice the change (and announce it) even the first time, or again.
	/** @type {HTMLElement} */ (msgEl).textContent = '';
	/** @type {HTMLAnchorElement} */ (linkEl).textContent = '';
	/** @type {HTMLAnchorElement} */ (linkEl).hidden = !link;
	/** @type {HTMLElement} */ (tailEl).textContent = '';
	hint.classList.add('on');
	requestAnimationFrame(() => {
		// *Titles* in asterisks are italic.
		/** @type {HTMLElement} */ (msgEl).replaceChildren(
			...text.split(/\*([^*]+)\*/).map((part, i) => (i % 2 ? Object.assign(document.createElement('em'), { textContent: part }) : part)),
		);
		/** @type {HTMLElement} */ (tailEl).textContent = tail;
		/** @type {HTMLAnchorElement} */ (linkEl).textContent = link;
		/** @type {HTMLAnchorElement} */ (linkEl).href = href;
	});
	arm();
}

export function hideRollHint() {
	if (!el || !el.classList.contains('on')) return;
	const hadFocus = el.contains(document.activeElement);
	el.classList.remove('on');
	clearTimeout(hideTimer);
	if (hadFocus && returnTo?.isConnected) returnTo.focus();
}
