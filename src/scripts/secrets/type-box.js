// The T box: one place on every page to type a cheat code. Phones only open
// their keyboard for a text field, so a small "T" button sits in the
// bottom-left corner (on the Roll pages right next to the d20). It opens a
// little field; Enter or Go hands the phrase to sayCheat (cheats.js).
// Keyboard users can still just type a code anywhere: the global key buffer
// ignores keys typed into this field, so nothing fires twice.
//
// Any other button with data-type-box opens it too (the desktop icon on the
// System alert page, which hides the T).

import { sayCheat } from './cheats.js';

const MSG = {
	busy: 'Not now. Something else has the screen.',
	unknown: 'Nothing happens.',
};

const CSS = `
.type-box.type-box {
	--tb-corner: 12px;
	--tb-x: calc(var(--tb-corner) + env(safe-area-inset-left, 0px));
	--tb-y: calc(var(--tb-corner) + env(safe-area-inset-bottom, 0px));
	position: fixed; left: var(--tb-x); bottom: var(--tb-y); z-index: 2147483647;
	margin: 0; padding: 0; font: 18px/1.2 'Fira Mono', 'Courier New', monospace; color: #08f7fe;
}
@media (pointer: coarse), (max-width: 600px) { .type-box.type-box { --tb-corner: 16px; } }
/* Roll pages: beside the d20 (40px wide, same bottom line, see layouts/Roll.astro). */
.type-box.type-box--roll {
	--tb-x: calc(var(--roll-corner, 4px) + env(safe-area-inset-left, 0px) + 46px);
	--tb-y: var(--roll-escape-y, 4px);
	--tb-corner: var(--roll-corner, 4px);
}
.type-box.type-box * { box-sizing: border-box; margin: 0; padding: 0; font: inherit; letter-spacing: normal; text-shadow: none; }
.type-box.type-box .type-box__btn {
	display: grid; place-items: center; width: 40px; height: 40px;
	background: none; border: 0; border-radius: 6px; color: #08f7fe; opacity: 0.8; cursor: pointer;
	transition: opacity 150ms;
}
.type-box.type-box .type-box__t {
	display: grid; place-items: center; width: 30px; height: 30px;
	background: rgba(5, 5, 12, 0.75); border: 2px solid currentColor; border-radius: 4px;
	color: inherit; font-weight: 700; font-size: 19px; line-height: 1;
	box-shadow: 0 0 4px #08f7fe, inset 0 0 3px rgba(8, 247, 254, 0.5); text-shadow: 0 0 4px #08f7fe;
}
.type-box.type-box .type-box__btn:hover,
.type-box.type-box .type-box__btn:focus-visible,
.type-box.type-box .type-box__btn[aria-expanded='true'] { opacity: 1; color: #f5d300; }
.type-box.type-box .type-box__btn:hover .type-box__t,
.type-box.type-box .type-box__btn:focus-visible .type-box__t,
.type-box.type-box .type-box__btn[aria-expanded='true'] .type-box__t {
	box-shadow: 0 0 6px #f5d300, inset 0 0 3px rgba(245, 211, 0, 0.5); text-shadow: 0 0 4px #f5d300;
}
.type-box.type-box .type-box__btn:focus-visible { outline: 2px solid #f5d300 !important; outline-offset: 2px; }
.type-box.type-box .type-box__pop {
	position: fixed; left: calc(var(--tb-corner) + env(safe-area-inset-left, 0px)); bottom: calc(var(--tb-y) + 48px);
	display: flex; flex-wrap: wrap; align-items: center; gap: 6px;
	width: min(20rem, calc(100vw - 2 * var(--tb-corner) - env(safe-area-inset-left, 0px) - env(safe-area-inset-right, 0px)));
	padding: 8px 10px; background: #05050c; border: 2px solid #08f7fe; border-radius: 4px;
	box-shadow: 0 0 10px rgba(8, 247, 254, 0.45);
}
.type-box.type-box .type-box__pop[hidden] { display: none; }
.type-box.type-box label { flex: 1 0 100%; color: #08f7fe; font-size: 15px; }
.type-box.type-box input {
	flex: 1 1 6em; min-width: 0; height: 38px; padding: 0 8px;
	background: #05050c; border: 2px solid #08f7fe; border-radius: 0; color: #fefefe;
	/* 16px or more, or iOS zooms the page in on focus. */
	font-size: 18px;
}
.type-box.type-box .type-box__go {
	flex: none; height: 38px; padding: 0 12px; background: none; border: 2px solid #fe53bb; border-radius: 0;
	color: #fe53bb; font-size: 17px; cursor: pointer;
}
.type-box.type-box .type-box__go:hover { color: #f5d300; border-color: #f5d300; }
.type-box.type-box input:focus-visible,
.type-box.type-box .type-box__go:focus-visible { outline: 2px solid #f5d300 !important; outline-offset: 1px; }
.type-box.type-box output { flex: 1 0 100%; color: #fe53bb; font-size: 15px; }
.type-box.type-box output:empty { display: none; }
.type-box.type-box .type-box__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
html.motion-off .type-box.type-box .type-box__btn { transition: none; }
@media print { .type-box.type-box { display: none; } }
`;

function build() {
	const css = document.createElement('style');
	css.textContent = CSS;
	document.head.append(css);

	const box = document.createElement('div');
	box.className = 'type-box';
	// Beside the die on the Roll pages, in the corner itself everywhere else.
	if (document.querySelector('.roll-die')) box.classList.add('type-box--roll');
	box.innerHTML = `
		<form class="type-box__pop" id="type-box-pop" hidden>
			<label for="type-box-input">Got somethin' to say?</label>
			<input id="type-box-input" type="text" autocomplete="off" spellcheck="false"
				autocapitalize="none" autocorrect="off" enterkeyhint="go" maxlength="40" />
			<button type="submit" class="type-box__go">Go</button>
			<output aria-live="polite"></output>
		</form>
		<button type="button" class="type-box__btn" aria-label="Got somethin' to say?" aria-expanded="false" aria-controls="type-box-pop">
			<span class="type-box__t" aria-hidden="true">T</span>
		</button>`;
	document.body.append(box);

	const btn = /** @type {HTMLButtonElement} */ (box.querySelector('.type-box__btn'));
	const pop = /** @type {HTMLFormElement} */ (box.querySelector('.type-box__pop'));
	const input = /** @type {HTMLInputElement} */ (box.querySelector('input'));
	const note = /** @type {HTMLOutputElement} */ (box.querySelector('output'));

	const isOpen = () => !pop.hidden;
	const OTHERS = '[data-type-box]';
	/** What opened it: gets the focus back. @type {HTMLElement} */
	let opener = btn;

	const open = (/** @type {HTMLElement} */ by) => {
		opener = by;
		pop.hidden = false;
		btn.setAttribute('aria-expanded', 'true');
		note.textContent = '';
		// Right here in the click handler, or iOS won't open the keyboard.
		input.focus();
		addEventListener('pointerdown', onOutside, true);
	};

	/** @param {boolean} refocus put focus back on the T (Esc, the T itself) */
	const close = (refocus) => {
		if (!isOpen()) return;
		const hadFocus = box.contains(document.activeElement);
		pop.hidden = true;
		btn.setAttribute('aria-expanded', 'false');
		note.textContent = '';
		removeEventListener('pointerdown', onOutside, true);
		if (refocus && hadFocus) opener.focus({ preventScroll: true });
	};

	function onOutside(/** @type {PointerEvent} */ e) {
		if (e.target instanceof Node && box.contains(e.target)) return;
		if (e.target instanceof Element && e.target.closest(OTHERS)) return;
		close(false);
	}

	btn.addEventListener('click', () => (isOpen() ? close(true) : open(btn)));
	document.addEventListener('click', (e) => {
		const other = e.target instanceof Element ? e.target.closest(OTHERS) : null;
		if (other instanceof HTMLElement) isOpen() ? close(true) : open(other);
	});

	pop.addEventListener('submit', (e) => {
		e.preventDefault();
		const phrase = input.value.trim();
		if (!phrase) return;
		const result = sayCheat(phrase);
		if (result === 'ran') {
			input.value = '';
			// The effect may have taken focus (the iddt map does): leave it there.
			// Otherwise the T gets it back, which also puts a phone keyboard away.
			const stillHere = box.contains(document.activeElement);
			close(false);
			if (stillHere) opener.focus({ preventScroll: true });
			return;
		}
		note.textContent = '';
		requestAnimationFrame(() => (note.textContent = MSG[result] ?? MSG.unknown));
	});

	input.addEventListener('input', () => (note.textContent = ''));

	// Keys typed here are for this field only: games and pages listening on the
	// document (P to pause, space to jump…) don't see them.
	for (const type of ['keydown', 'keyup', 'keypress'])
		box.addEventListener(type, (e) => {
			const k = /** @type {KeyboardEvent} */ (e);
			if (type === 'keydown' && k.key === 'Escape' && isOpen()) {
				close(true);
				e.stopPropagation();
			} else if (e.target instanceof Node && pop.contains(e.target)) e.stopPropagation();
		});
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build, { once: true });
else build();
