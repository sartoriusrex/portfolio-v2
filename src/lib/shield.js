// Invulnerability: the prize for finding all the pocket creatures (the
// ichooseyou cheat, src/scripts/secrets/creatures.js). For 15 minutes no game
// takes a life from you or scores a point against you. Unlike Deus Mode it gives
// no extra powers. localStorage "secrets.shield" = { until: <ms> }.
//
// Games ask invulnerable() (this or Deus Mode) at the moment something would
// hurt, so a start or an expiry mid-game takes effect right away.

import { deusActive } from './deus.js';

const KEY = 'secrets.shield';
export const SHIELD_MS = 15 * 60 * 1000;
const EVENT = 'shieldchange';

function until() {
	try {
		const v = JSON.parse(localStorage.getItem(KEY) || 'null');
		return typeof v?.until === 'number' ? Math.min(v.until, Date.now() + SHIELD_MS) : 0;
	} catch {
		return 0;
	}
}

// Asked several times per frame, so the end time is cached.
let cached = null;
export function shieldActive() {
	cached ??= until();
	return cached > Date.now();
}

export const shieldRemainingMs = () => Math.max(0, until() - Date.now());

/** Nothing can hurt the player: the shield, or Deus Mode. */
export const invulnerable = () => shieldActive() || deusActive();

let timer = 0;
function notify() {
	cached = null;
	clearTimeout(timer);
	const left = shieldRemainingMs();
	if (left > 0) timer = setTimeout(notify, left + 50);
	dispatchEvent(new CustomEvent(EVENT, { detail: { on: shieldActive() } }));
}

export function startShield() {
	try {
		localStorage.setItem(KEY, JSON.stringify({ until: Date.now() + SHIELD_MS }));
	} catch {}
	notify();
}

/** @param {(on: boolean) => void} cb @returns {() => void} unsubscribe */
export function onShieldChange(cb) {
	const h = (e) => cb(Boolean(e.detail?.on));
	addEventListener(EVENT, h);
	return () => removeEventListener(EVENT, h);
}

addEventListener('storage', (e) => {
	if (e.key === KEY || e.key === null) notify();
});
if (shieldRemainingMs()) timer = setTimeout(notify, shieldRemainingMs() + 50);
