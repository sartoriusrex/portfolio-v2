// The golden tokens and where a visitor stands in The Digital Knot.
// localStorage "knot.tokens" = how many tokens; sessionStorage "knot.at" = the scene
// they are in (only in this tab, gone when it closes: nothing in the knot is saved).
import { SCENES, START } from './scenes.js';

const TOKENS = 'knot.tokens';
const AT = 'knot.at';

export function tokens() {
	try {
		const n = Number(localStorage.getItem(TOKENS));
		return Number.isInteger(n) && n > 0 ? n : 0;
	} catch {
		return 0;
	}
}

function setTokens(n) {
	try {
		if (n > 0) localStorage.setItem(TOKENS, String(n));
		else localStorage.removeItem(TOKENS);
	} catch {}
}

export const addToken = () => setTokens(tokens() + 1);

/** The scene this visitor is in, or '' if they are not in the knot. */
export function whereAmI() {
	try {
		const id = sessionStorage.getItem(AT) ?? '';
		return Object.hasOwn(SCENES, id) ? id : '';
	} catch {
		return '';
	}
}

export function moveTo(id) {
	try {
		sessionStorage.setItem(AT, id);
	} catch {}
}

/** Kicked out, or finished. */
export function leave() {
	try {
		sessionStorage.removeItem(AT);
	} catch {}
}

/** Uses up one token and stands in the first scene. @returns {boolean} false without a token */
export function enter() {
	if (!tokens()) return false;
	moveTo(START);
	if (!whereAmI()) return false; // storage is blocked: keep the token
	setTokens(tokens() - 1);
	return true;
}
