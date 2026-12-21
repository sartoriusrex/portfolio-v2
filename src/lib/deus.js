// Deus Mode: the reward for finishing everything on the terminal page.
// For 15 minutes every game is easier (infinite lives and a per-game power;
// see each game). State lives only in this browser (localStorage
// "secrets.deus" = { until: <ms timestamp> }, or { forever: true } when switched
// on from the admin page with no time limit); every access is wrapped.
//
//   import { deusActive, deusRemainingMs, startDeus, onDeusChange } from '../../lib/deus.js';
//   if (deusActive()) lives = Infinity;
//   onDeusChange((on) => { ... });   // fires on start, on expiry, and when another tab changes it
//
// Games should check deusActive() when they need it (it is cheap) rather than
// caching it, so expiry mid-game takes effect right away.

const KEY = 'secrets.deus';
export const DEUS_MS = 15 * 60 * 1000;
const EVENT = 'deuschange';

function until() {
	try {
		const v = JSON.parse(localStorage.getItem(KEY) || 'null');
		if (v && v.forever === true) return Infinity;
		return v && typeof v.until === 'number' ? v.until : 0;
	} catch {
		return 0;
	}
}

/** Milliseconds left; Infinity when switched on with no time limit. */
export function deusRemainingMs() {
	return Math.max(0, until() - Date.now());
}

/** True when switched on from the admin page with no time limit. */
export function deusForever() {
	return deusRemainingMs() === Infinity;
}

// Games ask this several times per frame, so the answer is cached and
// refreshed on every change (start, end, expiry, other tabs), plus a cheap
// clock check so expiry is exact even before the timer fires.
let cachedUntil = null;
export function deusActive() {
	if (cachedUntil === null) cachedUntil = until();
	return cachedUntil > Date.now();
}

let expiryTimer = 0;
function scheduleExpiry() {
	clearTimeout(expiryTimer);
	const left = deusRemainingMs();
	// No timer to run out (and setTimeout(Infinity) would fire at once).
	if (left > 0 && Number.isFinite(left)) expiryTimer = setTimeout(() => notify(), left + 50);
}

function notify() {
	cachedUntil = null;
	scheduleExpiry();
	dispatchEvent(new CustomEvent(EVENT, { detail: { on: deusActive() } }));
}

/** Start (or restart) the 15 minutes. Never shortens a no-limit Deus Mode. */
export function startDeus() {
	if (deusForever()) return notify();
	try {
		localStorage.setItem(KEY, JSON.stringify({ until: Date.now() + DEUS_MS }));
	} catch {}
	notify();
}

/** Admin: Deus Mode with no time limit, until endDeus(). */
export function startDeusForever() {
	try {
		localStorage.setItem(KEY, JSON.stringify({ forever: true }));
	} catch {}
	notify();
}

export function endDeus() {
	try {
		localStorage.removeItem(KEY);
	} catch {}
	notify();
}

/** @param {(on: boolean) => void} cb @returns {() => void} unsubscribe */
export function onDeusChange(cb) {
	const h = (e) => cb(Boolean(e.detail?.on));
	addEventListener(EVENT, h);
	return () => removeEventListener(EVENT, h);
}

// Another tab started or ended it.
addEventListener('storage', (e) => {
	if (e.key === KEY || e.key === null) notify();
});
scheduleExpiry();
