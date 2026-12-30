// Bullet Time: the `bullettime` cheat code (src/scripts/secrets/bullet.js).
// For 15 minutes the games run their enemies, obstacles and enemy bullets in
// slow motion, while the player moves at full speed (see each game). Then it
// needs a 30-minute break, counted from when it ends (or is ended).
//
// State lives only in this browser, in localStorage "secrets.bulletTime":
//   { until: <ms timestamp> }   running (after `until` it has ended, at `until`)
//   { paused: <ms left> }       on hold (see pauseBulletTime), the clock frozen
//   { ended: <ms timestamp> }   ended early; the cooldown counts from `ended`
// Every access is wrapped (private mode, blocked storage).
//
//   import { bulletTimeActive, onBulletTimeChange } from '../../lib/bullet-time.js';
//   const k = bulletTimeActive() ? 0.45 : 1;   // ask live, it is cheap
//   onBulletTimeChange((on) => { ... });      // start, expiry, pause, other tabs
//
// Games should call bulletTimeActive() when they need it rather than caching
// it, so a start or an expiry mid-game takes effect right away.

import { now as clock } from './clock.js';
import { vault } from './vault.js';
import { found } from './roll-progress.js';

const KEY = 'secrets.bulletTime';
export const BULLET_MS = 15 * 60 * 1000;
export const BULLET_COOLDOWN_MS = 30 * 60 * 1000;
const EVENT = 'bullettimechange';
const SLACK_MS = 5000;
// setTimeout's longest delay (about 24.8 days); longer ones fire at once.
const MAX_DELAY = 2 ** 31 - 1;

function read() {
	try {
		const v = JSON.parse(vault.getItem(KEY) || 'null');
		if (!v || typeof v !== 'object') return {};
		const out = {};
		for (const k of ['until', 'paused', 'ended']) if (typeof v[k] === 'number' && Number.isFinite(v[k])) out[k] = v[k];
		// Nothing runs longer than BULLET_MS: a value edited by hand (or a
		// clock set back) is cut down to a full run from now, and saved like
		// that so it counts down from here.
		const now = clock();
		let cut = false;
		if (out.until > now + BULLET_MS + SLACK_MS) {
			out.until = now + BULLET_MS;
			cut = true;
		}
		if (out.paused > BULLET_MS) {
			out.paused = BULLET_MS;
			cut = true;
		}
		if (cut) write(out);
		return out;
	} catch {
		return {};
	}
}

function write(v) {
	try {
		if (v) vault.setItem(KEY, JSON.stringify(v));
		else vault.removeItem(KEY);
	} catch {}
}

/** End time of a running Bullet Time (0 when off or paused). */
function until() {
	return read().until ?? 0;
}

// Games ask this several times per frame, so the end time is cached and
// refreshed on every change (start, end, pause, expiry, other tabs), plus a
// cheap clock check so expiry is exact even before the timer fires.
let cachedUntil = null;

/** True while Bullet Time is running (false while paused). */
export function bulletTimeActive() {
	if (cachedUntil === null) cachedUntil = until();
	return cachedUntil > clock();
}

/** True while it is on hold (pauseBulletTime). */
export function bulletTimePaused() {
	return read().paused > 0;
}

/** Milliseconds left: counting down while running, frozen while paused, else 0. */
export function bulletTimeRemainingMs() {
	const v = read();
	if (v.paused > 0) return v.paused;
	return Math.max(0, (v.until ?? 0) - clock());
}

/** Milliseconds until the cheat works again (0 = ready, or still running). */
export function bulletTimeCooldownMs() {
	const v = read();
	const now = clock();
	if (v.paused > 0) return 0;
	const ended = v.until ? v.until : v.ended;
	if (!ended || ended > now) return 0; // running (or a clock set back: don't lock it for hours)
	return Math.max(0, ended + BULLET_COOLDOWN_MS - now);
}

let expiryTimer = 0;
function scheduleExpiry() {
	clearTimeout(expiryTimer);
	const left = Math.max(0, until() - clock());
	// Capped anyway (read() keeps it short): a delay past MAX_DELAY would fire at once, over and over.
	if (left > 0) expiryTimer = setTimeout(() => (left + 50 > MAX_DELAY ? scheduleExpiry() : notify()), Math.min(left + 50, MAX_DELAY));
}

function notify() {
	cachedUntil = null;
	scheduleExpiry();
	dispatchEvent(new CustomEvent(EVENT, { detail: { on: bulletTimeActive() } }));
}

/**
 * Starts Bullet Time for `ms` (15 minutes, also the most). Returns true if it is
 * running afterwards (false when storage is blocked). Doesn't check the
 * cooldown: the cheat does that (bulletTimeCooldownMs) so it can say why.
 */
export function startBulletTime(ms = BULLET_MS) {
	write({ until: clock() + ms });
	notify();
	return bulletTimeActive();
}

/** Ends it now (running or paused); the 30-minute cooldown starts now. */
export function endBulletTime() {
	const v = read();
	if (v.paused > 0 || (v.until ?? 0) > clock()) write({ ended: clock() });
	notify();
}

/**
 * Puts a running Bullet Time on hold: the time left is frozen (stored as
 * { paused: <ms left> }) and bulletTimeActive() is false until resumed.
 * For the D&D adventure (issue #48), where Bullet Time has no effect and
 * shouldn't tick away: call it on entering, resumeBulletTime() on leaving.
 * (src/scripts/adventure/shared.js does.) Returns true if it paused something.
 */
export function pauseBulletTime() {
	const left = Math.max(0, until() - clock());
	if (!left) return false;
	write({ paused: left });
	notify();
	return true;
}

/** Restarts the clock of a paused Bullet Time. Returns true if it resumed. */
export function resumeBulletTime() {
	const v = read();
	if (!(v.paused > 0)) return false;
	write({ until: clock() + v.paused });
	notify();
	return true;
}

/** @param {(on: boolean) => void} cb @returns {() => void} unsubscribe */
export function onBulletTimeChange(cb) {
	const h = (e) => cb(Boolean(e.detail?.on));
	addEventListener(EVENT, h);
	return () => removeEventListener(EVENT, h);
}

// Another tab started, ended or paused it.
addEventListener('storage', (e) => {
	if (e.key === KEY || e.key === null) notify();
});
scheduleExpiry();

// What Bullet Time does in each game, for the timer badge.
const EFFECTS = [
	['nebula-swarm-gauntlet', 'Nebula Swarm', 'aliens and their bullets at 45%'],
	['banana-raptor-sprint', 'Raptor', 'obstacles come at 55% speed'],
	['paddle-fury-twentyone', 'Paddle Fury', 'ball and computer at 45%'],
	['goat-chased-slalom', 'Slalom', 'the Goat at half speed, skiers weave slower'],
	['moonlit-larder-scamper', 'Midnight Crumbs', 'cats at 45%'],
	['cosmic-dustbunny-roundup', 'Dust Bunnies', 'bunnies, sock and buttons at 45%'],
	['itchy-sweater-vigil', 'Moth Season', 'moths and the firefly at 45%'],
	['grudge-gouda-rooftops', 'Cheese Feud', 'cheese at 45%, you can steer yours with left and right, and your rival learns more slowly'],
	['drowsy-cushion-parade', 'Sleeping Cats', 'the clock at 45%'],
	['grumpy-henhouse-fizz', 'Rotten Eggs', 'weasels, foxes, badgers and the clock at 45%'],
	['soggy-parcel-boulevard', 'Hop to It', 'traffic, the river and the clock at 45%'],
	['bargain-burrow-bubbles', 'Dirt Cheap', 'slugs, beetles and their fire at 45%'],
	['prickly-pillow-uprising', 'Pillow Fort', 'the hedgehog, the cat and everything that falls at 45%'],
	['impatient-walrus-plumbing', 'Hot Water', 'the water at 45%'],
	['hasty-crumpet-barrage', 'You’re Toast', 'the gulls, the squirrels and the walnuts at 45%'],
];

/**
 * The effects in the games this visitor has found (no spoilers for the rest).
 * @returns {{ game: string, effect: string }[]}
 */
export function bulletTimeEffects() {
	const seen = new Set(found());
	return EFFECTS.filter(([slug]) => seen.has(slug)).map(([, game, effect]) => ({ game, effect }));
}

/** How many games with an effect this visitor hasn't found yet. */
export function hiddenBulletTimeEffects() {
	const seen = new Set(found());
	return EFFECTS.filter(([slug]) => !seen.has(slug)).length;
}
