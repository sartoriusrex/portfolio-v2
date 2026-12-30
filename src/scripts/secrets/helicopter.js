// The Zurich Insurance Policy (Ye Olde Shoppe, issue #123): right before the last life of a game is
// gone, a red helicopter comes and gets you, once. The game goes on underneath it.
// Animations paused: the helicopter just stands there for a moment.
import { hasZurich, useZurich } from '../../lib/shop.js';
import { goodSvg } from '../shop/goods-art.js';
import { siteSoundOff } from '../site-sound.js';
import { motionOff, noise, toast, Z } from './fx.js';

/** Uses the policy, if there is one. @returns {boolean} true if it saved you */
export function bailOut() {
	if (!hasZurich() || !useZurich()) return false;
	toast('A red helicopter pulls you out! Your Zurich Insurance Policy is used up.', 4500, '#ff8a8a');
	const wide = Math.min(240, innerWidth * 0.5);
	const el = document.createElement('div');
	el.setAttribute('aria-hidden', 'true');
	el.style.cssText = `position:fixed;left:0;top:12vh;width:${wide}px;z-index:${Z.effect};pointer-events:none`;
	el.innerHTML = goodSvg('zurich');
	/** @type {SVGElement} */ (el.firstElementChild).style.cssText = 'display:block;width:100%;height:auto;filter:drop-shadow(2px 0 #141018) drop-shadow(-2px 0 #141018) drop-shadow(0 2px #141018) drop-shadow(0 -2px #141018)';
	document.body.append(el);
	const middle = innerWidth / 2 - wide / 2;
	const at = (/** @type {number} */ x, /** @type {number} */ y) => `translate(${x}px, ${y}px)`;
	if (motionOff()) el.style.transform = at(middle, 0);
	else {
		// Its nose points to the left, so that's where it goes.
		el.animate({ transform: [at(innerWidth, -30), at(middle, 0), at(middle, 14), at(middle, 0), at(-wide, -60)], offset: [0, 0.35, 0.5, 0.62, 1] }, { duration: 3200, fill: 'both' });
		if (!siteSoundOff()) for (let i = 0; i < 28; i++) noise({ at: i * 0.11, dur: 0.07, vol: 0.12 * Math.sin((Math.PI * (i + 1)) / 29), type: 'lowpass', freq: 260 });
	}
	setTimeout(() => el.remove(), 3200);
	return true;
}
