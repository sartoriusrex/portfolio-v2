// Contact page: a hint to the iwanttoplayagame cheat code. A cassette tape sits
// at the end of "…answer a quick question." and a cassette player waits under
// the arrow. Drag the tape onto the player (mouse or touch), or press the tape
// (it's picked up) and then press the player. The player grows, and asks:
// “Wanna play a game?” A plain click or tap on the tape only says "Play me".
// After 5 s everything resets: the tape goes back and the player shrinks.
// On touch screens a "Say it:" field then appears under the player, since
// there's no keyboard to type the code on (sayCheat, see secrets/cheats.js).

import { sayCheat } from './secrets/cheats.js';

const QUOTE = '“Wanna play a game?”';
const DRAG_START = 6; // px of movement before a press becomes a drag
const DROP_SLOP = 24; // px around the player that still counts as a hit
const EDGE = 48; // px from the viewport edge where a drag scrolls the page
const RESET_MS = 5000; // how long the loaded player stays up

const tape = /** @type {HTMLButtonElement | null} */ (document.getElementById('deck-tape'));
const spot = tape?.closest('.tape-spot');
const bubble = spot?.querySelector('.tape-bubble');
const deck = document.getElementById('deck');
const player = /** @type {HTMLButtonElement | null} */ (document.getElementById('deck-player'));
const quote = document.getElementById('deck-quote');
const status = document.getElementById('deck-status');
const say = document.getElementById('deck-say');
const sayInput = /** @type {HTMLInputElement | null} */ (document.getElementById('deck-say-input'));
const sayGo = document.getElementById('deck-say-go');
const sayNote = document.getElementById('deck-say-note');

if (tape && spot && bubble && deck && player && quote && status && say && sayInput && sayGo && sayNote) {
	const touchOnly = () => matchMedia('(hover: none) and (pointer: coarse)').matches;
	let loaded = false;
	let bubbleTimer = 0;
	let resetTimer = 0;

	const announce = (/** @type {string} */ text) => {
		status.textContent = '';
		requestAnimationFrame(() => (status.textContent = text));
	};

	const playMe = () => {
		clearTimeout(bubbleTimer);
		bubble.classList.add('on');
		bubbleTimer = window.setTimeout(() => bubble.classList.remove('on'), 2200);
	};

	const hideBubble = () => {
		clearTimeout(bubbleTimer);
		bubble.classList.remove('on');
	};

	const setHeld = (/** @type {boolean} */ on) => {
		tape.setAttribute('aria-pressed', String(on));
		deck.classList.toggle('is-armed', on);
	};

	// `ring`: show the focus ring on the player (keyboard), or not (a drag).
	const insert = (/** @type {boolean} */ ring) => {
		if (loaded) return;
		loaded = true;
		const hadFocus = document.activeElement === tape;
		setHeld(false);
		hideBubble();
		/** @type {HTMLElement} */ (spot).hidden = true;
		deck.classList.remove('is-target');
		deck.classList.add('is-loaded');
		player.setAttribute('aria-label', 'A cassette player with the tape in it');
		quote.textContent = QUOTE;
		announce(`The tape clicks into the player. A voice: ${QUOTE}`);
		if (touchOnly()) say.hidden = false;
		// The tape is gone: don't strand keyboard focus on the page body.
		// (focusVisible is a hint; browsers without it just show the ring.)
		if (hadFocus) player.focus(/** @type {FocusOptions} */ ({ focusVisible: ring }));
		clearTimeout(resetTimer);
		resetTimer = window.setTimeout(reset, RESET_MS);
	};

	// Back to the start: tape in its spot, empty small player, no quote. Waits
	// while someone is typing in the "Say it" field.
	const reset = () => {
		if (!loaded) return;
		if (document.activeElement === sayInput || sayInput.value.trim()) {
			resetTimer = window.setTimeout(reset, RESET_MS);
			return;
		}
		loaded = false;
		deck.classList.remove('is-loaded');
		player.setAttribute('aria-label', 'A cassette player, empty');
		quote.textContent = '';
		say.hidden = true;
		sayNote.textContent = '';
		/** @type {HTMLElement} */ (spot).hidden = false;
		tape.style.transform = '';
	};

	// ---------------------------------------------------------------- click / keyboard

	// A click right after a drag isn't a click.
	let swallowClick = false;

	tape.addEventListener('click', () => {
		if (swallowClick) {
			swallowClick = false;
			return;
		}
		playMe();
		const held = tape.getAttribute('aria-pressed') !== 'true';
		setHeld(held);
		announce(held ? 'Play me. (You pick up the tape. Now press the cassette player.)' : 'You put the tape down.');
	});

	player.addEventListener('click', () => {
		if (loaded) {
			announce(`A voice: ${QUOTE}`);
			return;
		}
		if (tape.getAttribute('aria-pressed') === 'true') insert(true);
		else announce('The cassette player is empty.');
	});

	document.addEventListener('keydown', (e) => {
		if (e.key === 'Escape' && tape.getAttribute('aria-pressed') === 'true') {
			setHeld(false);
			hideBubble();
			announce('You put the tape down.');
		}
	});

	// Picked up with a tap, then a tap anywhere but the player: put it down.
	document.addEventListener('pointerdown', (e) => {
		if (tape.getAttribute('aria-pressed') !== 'true') return;
		const t = e.target instanceof Node ? e.target : null;
		if (t && (tape.contains(t) || player.contains(t))) return;
		setHeld(false);
	});

	// ---------------------------------------------------------------- dragging

	/** @type {{ id: number, x: number, y: number, pageX: number, pageY: number, moved: boolean, cx: number, cy: number } | null} */
	let drag = null;
	let edgeRaf = 0;

	const overPlayer = (/** @type {number} */ x, /** @type {number} */ y) => {
		const r = player.getBoundingClientRect();
		return x > r.left - DROP_SLOP && x < r.right + DROP_SLOP && y > r.top - DROP_SLOP && y < r.bottom + DROP_SLOP;
	};

	const place = () => {
		if (!drag) return;
		const dx = drag.cx + scrollX - drag.pageX;
		const dy = drag.cy + scrollY - drag.pageY;
		tape.style.transform = `translate(${dx}px, ${dy}px)`;
		deck.classList.toggle('is-target', overPlayer(drag.cx, drag.cy));
	};

	// Near the top or bottom edge, scroll the page so the player can be reached.
	const edgeScroll = () => {
		edgeRaf = 0;
		if (!drag?.moved) return;
		const dy = drag.cy < EDGE ? -8 : drag.cy > innerHeight - EDGE ? 8 : 0;
		if (!dy) return;
		scrollBy(0, dy);
		place();
		edgeRaf = requestAnimationFrame(edgeScroll);
	};

	const goHome = () => {
		tape.classList.remove('is-dragging');
		tape.classList.add('is-returning');
		tape.style.transform = '';
		setTimeout(() => tape.classList.remove('is-returning'), 300);
	};

	const end = (/** @type {PointerEvent} */ e, /** @type {boolean} */ cancelled) => {
		if (!drag || e.pointerId !== drag.id) return;
		const { moved } = drag;
		drag = null;
		cancelAnimationFrame(edgeRaf);
		edgeRaf = 0;
		deck.classList.remove('is-target');
		if (!moved) return; // a plain click: the click handler takes it
		swallowClick = true;
		setTimeout(() => (swallowClick = false), 0);
		if (!cancelled && overPlayer(e.clientX, e.clientY)) {
			tape.classList.remove('is-dragging');
			tape.style.transform = '';
			insert(false);
		} else goHome();
	};

	tape.addEventListener('pointerdown', (e) => {
		if (loaded || drag || (e.pointerType === 'mouse' && e.button !== 0)) return;
		drag = { id: e.pointerId, x: e.clientX, y: e.clientY, pageX: e.clientX + scrollX, pageY: e.clientY + scrollY, moved: false, cx: e.clientX, cy: e.clientY };
		tape.setPointerCapture(e.pointerId);
	});

	tape.addEventListener('pointermove', (e) => {
		if (!drag || e.pointerId !== drag.id) return;
		drag.cx = e.clientX;
		drag.cy = e.clientY;
		if (!drag.moved) {
			if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < DRAG_START) return;
			drag.moved = true;
			setHeld(false);
			hideBubble();
			tape.classList.remove('is-returning');
			tape.classList.add('is-dragging');
		}
		e.preventDefault();
		place();
		if (!edgeRaf) edgeRaf = requestAnimationFrame(edgeScroll);
	});

	tape.addEventListener('pointerup', (e) => end(e, false));
	tape.addEventListener('pointercancel', (e) => end(e, true));
	// No native image/text drag ghost.
	tape.addEventListener('dragstart', (e) => e.preventDefault());

	// ---------------------------------------------------------------- "Say it" (touch screens)

	const submit = () => {
		const phrase = sayInput.value.trim();
		if (!phrase) return;
		const result = sayCheat(phrase);
		if (result === 'ran') {
			sayInput.value = '';
			sayInput.blur();
			sayNote.textContent = '';
			return;
		}
		sayNote.textContent = result === 'busy' ? 'Not now. Something else has the screen.' : 'Nothing happens.';
	};
	sayGo.addEventListener('click', submit);
	sayInput.addEventListener('keydown', (e) => {
		if (e.key === 'Enter') {
			e.preventDefault();
			submit();
		}
	});
}
