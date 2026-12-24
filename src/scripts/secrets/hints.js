// Hidden hints to the cheat codes: any element with data-cheat-hint="…" (a real
// button) shows its riddle in the hint card at the bottom of the screen. The
// card never says where or how to type a code: finding the T box (type-box.js)
// is part of the game. The full list of hints is on the admin page.

import { showRollHint } from '../roll-hint.js';
import { motionOff, toast } from './fx.js';

// data-hint-top: the text shows at the top of the page instead of in the card.
// data-hint-wobble: the T box shakes too, for those who look down.
function wobbleT() {
	const t = document.querySelector('.type-box__t');
	if (!t || motionOff()) return;
	t.animate(
		[0, -14, 12, -10, 8, -4, 0].map((deg) => ({ transform: `rotate(${deg}deg) translateX(${deg / 5}px)` })),
		{ duration: 700, iterations: 2 },
	);
}

document.addEventListener('click', (e) => {
	const target = e.target instanceof Element ? e.target.closest('[data-cheat-hint]') : null;
	if (!(target instanceof HTMLElement)) return;
	if ('hintWobble' in target.dataset) wobbleT();
	if ('hintTop' in target.dataset) return toast(target.dataset.cheatHint ?? '', 3600);
	showRollHint({
		text: target.dataset.cheatHint ?? '',
		link: '',
		// Keyboard users reach the card's controls with the next Tab.
		after: target.closest('[data-cheat-hint-after]') ?? target,
		returnFocus: target,
	});
});
