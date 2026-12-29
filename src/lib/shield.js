// Invulnerability: the prize for finding all the pocket creatures (the
// ichooseyou cheat, src/scripts/secrets/creatures.js). For 15 minutes no game
// takes a life from you or scores a point against you. (In Banana Raptor Sprint hits still cost
// health, but never the last point of it; the same in Cheese Feud.) Unlike Deus Mode it gives
// no extra powers. The dragon's wish (balls.js) is the same for a whole day.
// localStorage "secrets.shield" = { until: <ms>, day?: true }.
//
// Games ask invulnerable() (this or Deus Mode) at the moment something would
// hurt, so a start or an expiry mid-game takes effect right away.

import { now as clock } from './clock.js';
import { vault } from './vault.js';
import { deusActive } from './deus.js';

const KEY = 'secrets.shield';
export const SHIELD_MS = 15 * 60 * 1000;
export const DAY_MS = 24 * 60 * 60 * 1000;
const EVENT = 'shieldchange';

function until() {
	try {
		const v = JSON.parse(vault.getItem(KEY) || 'null');
		return typeof v?.until === 'number' ? Math.min(v.until, clock() + (v.day === true ? DAY_MS : SHIELD_MS)) : 0;
	} catch {
		return 0;
	}
}

// Asked several times per frame, so the end time is cached.
let cached = null;
export function shieldActive() {
	cached ??= until();
	return cached > clock();
}

export const shieldRemainingMs = () => Math.max(0, until() - clock());

/** The dragon's wish: a whole day, and the only shield that works in the adventure, too. */
export function dayShield() {
	try {
		return shieldActive() && JSON.parse(vault.getItem(KEY) || 'null')?.day === true;
	} catch {
		return false;
	}
}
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

/** @param {number} [ms] A shorter one never replaces a longer one. */
export function startShield(ms = SHIELD_MS) {
	if (shieldRemainingMs() >= ms) return;
	try {
		vault.setItem(KEY, JSON.stringify({ until: clock() + ms, ...(ms > SHIELD_MS && { day: true }) }));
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
