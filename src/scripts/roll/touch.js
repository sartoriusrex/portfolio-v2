// Small helpers for playing the Roll games on a phone.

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
