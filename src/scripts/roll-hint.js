// A small, dismissable hint card that points visitors to the Roll page
// (used by the About page's red eyes and the home page's d20). It slides up at
// the bottom of the screen, never blocks anything, and is announced politely.
//
//   import { showRollHint } from './roll-hint';
//   showRollHint({ text: '…', link: 'Go roll it', after: someElement });
//
// `link: ''` leaves the link out (cheat-code hints, src/scripts/secrets/hints.js).
// `say`: on touch screens (no keyboard to type a cheat code on), the card gets
// a small "Say it" field whose text goes to this callback.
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
let sayForm = null;
let sayInput = null;
let sayNote = null;
let onSay = null;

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
.roll-hint.roll-hint.on {
	transform: translate(-50%, 0); opacity: 1; visibility: visible;
	transition: transform 220ms cubic-bezier(0.2, 1.4, 0.4, 1), opacity 150ms, visibility 0s;
}
.roll-hint.roll-hint, .roll-hint.roll-hint * {
	font-family: 'VT323', 'Fira Mono', monospace; letter-spacing: 0.03em; text-shadow: none;
}
.roll-hint.roll-hint .roll-hint-msg {
	width: auto; max-width: none; margin: 0; flex: 1 1 auto;
	color: #fff700; font-size: 22px; line-height: 1.15; text-align: left;
}
.roll-hint.roll-hint .roll-hint-msg span { width: auto; color: #fff700; }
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
.roll-hint.roll-hint .roll-hint-say {
	display: flex; flex-direction: row; flex-wrap: wrap; align-items: center; gap: 6px;
	width: auto; max-width: none; height: auto; margin: 6px 0 2px; padding: 0; border: 0; transform: none; transition: none;
}
.roll-hint.roll-hint .roll-hint-say[hidden] { display: none; }
.roll-hint.roll-hint .roll-hint-say label { flex: none; width: auto; margin: 0; padding: 0; color: #00ffff; font-size: 20px; }
.roll-hint.roll-hint .roll-hint-say input {
	flex: 1 1 4em; box-sizing: border-box; min-width: 0; width: auto; max-width: none; height: 36px; margin: 0; padding: 0 8px; position: static; opacity: 1; visibility: visible;
	background: #05050c; border: 2px solid #00ffff; border-radius: 0; color: #fefefe; font-size: 20px;
}
.roll-hint.roll-hint .roll-hint-say input:focus-visible { outline: 2px solid #fff700; outline-offset: 1px; }
.roll-hint.roll-hint .roll-hint-say button { width: auto; height: 36px; padding: 0 10px; border: 2px solid #ff3cf0; font-size: 20px; }
.roll-hint.roll-hint .roll-hint-say output { flex: 1 0 100%; width: auto; color: #ff3cf0; font-size: 18px; }
.roll-hint.roll-hint .roll-hint-say output:empty { display: none; }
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
	body.append(p, buildSay());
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

// Phones have no keyboard to type a cheat code on: the card can take it instead.
function buildSay() {
	sayForm = document.createElement('form');
	sayForm.className = 'roll-hint-say';
	sayForm.hidden = true;
	const id = 'roll-hint-say-input';
	const label = document.createElement('label');
	label.htmlFor = id;
	label.textContent = 'Say it:';
	sayInput = document.createElement('input');
	sayInput.id = id;
	sayInput.type = 'text';
	sayInput.autocomplete = 'off';
	sayInput.spellcheck = false;
	sayInput.setAttribute('autocapitalize', 'none');
	sayInput.setAttribute('autocorrect', 'off');
	sayInput.setAttribute('enterkeyhint', 'go');
	sayInput.maxLength = 40;
	const go = document.createElement('button');
	go.type = 'submit';
	go.textContent = 'Go';
	sayNote = document.createElement('output');
	sayNote.setAttribute('aria-live', 'polite');
	sayForm.append(label, sayInput, go, sayNote);
	sayForm.addEventListener('submit', (e) => {
		e.preventDefault();
		const input = /** @type {HTMLInputElement} */ (sayInput);
		const note = /** @type {HTMLOutputElement} */ (sayNote);
		if (!input.value.trim() || !onSay) return;
		const result = onSay(input.value);
		if (result === 'ran') {
			input.value = '';
			input.blur();
			hideRollHint();
			return;
		}
		note.textContent = result === 'busy' ? 'Not now. Something else has the screen.' : 'Nothing happens.';
	});
	return sayForm;
}

const touchOnly = () => window.matchMedia('(hover: none) and (pointer: coarse)').matches;

function arm() {
	clearTimeout(hideTimer);
	hideTimer = window.setTimeout(() => hideRollHint(), HIDE_MS);
}

/**
 * Shows the hint (or swaps its text if it is already up).
 * @param {{ text: string, link?: string, href?: string, after?: Element | null, returnFocus?: HTMLElement | null, say?: ((phrase: string) => string) | null }} opts
 */
export function showRollHint({ text, link = 'Roll the die →', href = '/roll.html', after = null, returnFocus = null, say = null }) {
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
	onSay = say;
	const form = /** @type {HTMLFormElement} */ (sayForm);
	form.hidden = !say || !touchOnly();
	/** @type {HTMLOutputElement} */ (sayNote).textContent = '';
	hint.classList.add('on');
	requestAnimationFrame(() => {
		/** @type {HTMLElement} */ (msgEl).textContent = text;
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
