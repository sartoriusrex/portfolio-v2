// The seven dragon balls (issue #91). Each lies on another page (BALLS); the button
// is scripts/secrets/ball.js. A ball that was picked up is in the inventory ("ball1" to
// "ball7"). With all seven the dragon comes (scripts/secrets/scenes/dragon.js) and
// grants one wish; then the balls are gone for good, until "Reset my progress".
//
// localStorage "secrets.wish" = { kind: 'safe' | 'paddle' | 'riches', paid?: true }
//   paid: the gold has gone to a hero in the adventure (scripts/adventure/shared.js).

import { vault } from './vault.js';
import { carries, inventory, pickUp, useUp } from './inventory.js';

const KEY = 'secrets.wish';
export const NAMES = ['one', 'two', 'three', 'four', 'five', 'six', 'seven'];
/** Where each one is, for the admin page. */
export const BALLS = [
	{ n: 1, page: 'changelog', title: 'Change Log', where: 'The "o" in the heading "The Change Log".' },
	{ n: 2, page: 'liquid-neon-lava', title: 'Liquid neon', where: 'Under the liquid, in the top-left corner. Dragging over it shows it for a moment, a click or tap there for a second longer; then it can be clicked.' },
	{ n: 3, page: '404', title: '404', where: 'Inside the zero.' },
	{ n: 4, page: 'index', title: 'Home', where: 'The bottom-right corner of the arcade.' },
	{ n: 5, page: 'crayon-static-easel', title: 'Pixel Smudge', where: 'Among the colors in the palette, on a swatch in almost the same orange.' },
	{ n: 6, page: 'enormous-butter-seal', title: 'System alert', where: 'In the Recycle Bin on the desktop, as the thumbnail of "bulma-vegeta-fan-art.gif".' },
	{ n: 7, page: 'contact', title: 'Contact', where: 'Rolls away from the egg, once the question is answered and the egg has hatched.' },
];

function read() {
	try {
		const v = JSON.parse(vault.getItem(KEY) || 'null');
		return ['safe', 'paddle', 'riches'].includes(v?.kind) ? v : null;
	} catch {
		return null;
	}
}
// With storage blocked, a wish lasts until the page is left.
let here = null;
function write(v) {
	here = v;
	try {
		vault.setItem(KEY, JSON.stringify(v));
	} catch {}
}

/** The wish that was granted, or ''. @returns {'' | 'safe' | 'paddle' | 'riches'} */
export const wish = () => (read() ?? here)?.kind ?? '';
export const hasPaddle = () => wish() === 'paddle';

export const ballsCarried = () => inventory().filter((id) => /^ball\d$/.test(id)).length;
/** Is this ball still lying on its page? */
export const ballThere = (n) => !wish() && !carries(`ball${n}`);
/** @returns {number} how many there are now */
export function takeBall(n) {
	pickUp(`ball${n}`);
	return ballsCarried();
}
/** All seven, and nothing wished for yet: the dragon is waiting. */
export const dragonWaits = () => !wish() && ballsCarried() === BALLS.length;

/** @param {'safe' | 'paddle' | 'riches'} kind */
export function grant(kind) {
	write({ kind });
	for (const { n } of BALLS) useUp(`ball${n}`);
	if (kind !== 'safe') pickUp(kind);
}

/** Forgets the balls, the wish and its prize. */
export function forgetBalls() {
	for (const id of [...BALLS.map(({ n }) => `ball${n}`), 'paddle', 'riches']) useUp(id);
	here = null;
	try {
		vault.removeItem(KEY);
	} catch {}
}
/** For testing (?dragon in the address, and the admin page): all seven, whatever was wished for before. */
export function allBalls() {
	forgetBalls();
	for (const { n } of BALLS) takeBall(n);
}

/** The gold for the adventure, once. @returns {number} */
export function takeRiches() {
	const w = read();
	if (w?.kind !== 'riches' || w.paid) return 0;
	write({ ...w, paid: true });
	return 99999;
}
