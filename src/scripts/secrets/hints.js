// Hidden hints to the cheat codes: any element with data-cheat-hint="…" (a real
// button) shows its riddle in the hint card at the bottom of the screen. On
// touch screens the card ends with a pointer to the T box (type-box.js), since
// there is no keyboard to just type the code on. The full list of hints is on
// the admin page.

import { showRollHint } from '../roll-hint.js';

const touchOnly = () => matchMedia('(hover: none) and (pointer: coarse)').matches;

document.addEventListener('click', (e) => {
	const target = e.target instanceof Element ? e.target.closest('[data-cheat-hint]') : null;
	if (!(target instanceof HTMLElement)) return;
	showRollHint({
		text: target.dataset.cheatHint ?? '',
		link: '',
		// Keyboard users reach the card's controls with the next Tab.
		after: target.closest('[data-cheat-hint-after]') ?? target,
		returnFocus: target,
		tail: touchOnly() ? 'Tap T to type it.' : '',
	});
});
