// Hidden hints to the cheat codes: any element with data-cheat-hint="…" (a real
// button) shows its riddle in the hint card at the bottom of the screen. The
// card never says where or how to type a code: finding the T box (type-box.js)
// is part of the game. The full list of hints is on the admin page.

import { showRollHint } from '../roll-hint.js';

document.addEventListener('click', (e) => {
	const target = e.target instanceof Element ? e.target.closest('[data-cheat-hint]') : null;
	if (!(target instanceof HTMLElement)) return;
	showRollHint({
		text: target.dataset.cheatHint ?? '',
		link: '',
		// Keyboard users reach the card's controls with the next Tab.
		after: target.closest('[data-cheat-hint-after]') ?? target,
		returnFocus: target,
	});
});
