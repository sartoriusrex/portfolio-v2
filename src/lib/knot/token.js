// The golden tokens and where a visitor stands in The Digital Knot.
// localStorage "knot.tokens" = how many tokens; sessionStorage "knot.at" = the scene
// they are in (only in this tab, gone when it closes: nothing in the knot is saved);
// localStorage "knot.out" = when they first got out, for the badge and the exit page.
import { SCENES, START, NO_COIN } from './scenes.js';

const TOKENS = 'knot.tokens';
const AT = 'knot.at';
const COINS = 'knot.coins'; // sessionStorage: the scenes where a token lies in this try
const DONE = 'knot.out';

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
	if (!whereAmI()) scatter();
	try {
		sessionStorage.setItem(AT, id);
	} catch {}
}

/** A new try: one golden token on each level, each time in another scene. */
function scatter() {
	const levels = {};
	for (const id of Object.keys(SCENES)) if (!NO_COIN.includes(id)) (levels[parseInt(id, 10)] ??= []).push(id);
	setCoins(Object.values(levels).map((ids) => ids[Math.floor(Math.random() * ids.length)]));
}

function setCoins(ids) {
	try {
		sessionStorage.setItem(COINS, JSON.stringify(ids));
	} catch {}
}

function coins() {
	try {
		const ids = JSON.parse(sessionStorage.getItem(COINS) ?? '[]');
		return Array.isArray(ids) ? ids : [];
	} catch {
		return [];
	}
}

/** Does a token lie in this scene? */
export const coinIn = (id) => coins().includes(id);

/** Picks it up. It stays theirs, also when they are kicked out. */
export function takeCoin(id) {
	if (!coinIn(id)) return;
	setCoins(coins().filter((c) => c !== id));
	addToken();
}

/** Kicked out, or finished. */
export function leave() {
	try {
		sessionStorage.removeItem(AT);
		sessionStorage.removeItem(COINS);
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

/** Has this visitor ever found the way out? */
export function finished() {
	try {
		return Boolean(localStorage.getItem(DONE));
	} catch {
		return false;
	}
}

/** Remembers the first time they got out. */
export function finish() {
	if (finished()) return;
	try {
		localStorage.setItem(DONE, new Date().toISOString());
	} catch {}
}

/** For the admin page. */
export function unfinish() {
	try {
		localStorage.removeItem(DONE);
	} catch {}
}
