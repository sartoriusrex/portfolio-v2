// Deus Mode: the reward for everything Olympus asks (src/lib/achievements.js:
// the terminal, wins, every game, most of the secrets), and, for 1 minute with a
// 15-minute cooldown, the whosyourdaddy / poweroverwhelming cheats.
// For 15 minutes every game is easier (infinite lives and a per-game power;
// see each game). State lives only in this browser (localStorage
// "secrets.deus" = { until: <ms timestamp> }, or { forever: true } when switched
// on from the admin page with no time limit), or { paused: <ms left> } while the
// adventure is open; every access is wrapped.
//
//   import { deusActive, deusRemainingMs, startDeus, onDeusChange } from '../../lib/deus.js';
//   if (deusActive()) lives = Infinity;
//   onDeusChange((on) => { ... });   // fires on start, on expiry, and when another tab changes it
//
// Games should check deusActive() when they need it (it is cheap) rather than
// caching it, so expiry mid-game takes effect right away.

import { now as clock } from './clock.js';
import { vault } from './vault.js';
import { found } from './roll-progress.js';

const KEY = 'secrets.deus';
export const DEUS_MS = 15 * 60 * 1000;
const EVENT = 'deuschange';

/** Time left of a Deus Mode on hold (pauseDeus), else 0. */
function onHold() {
	try {
		const left = JSON.parse(vault.getItem(KEY) || 'null')?.paused;
		return typeof left === 'number' && left > 0 ? left : 0;
	} catch {
		return 0;
	}
}

function until() {
	try {
		const v = JSON.parse(vault.getItem(KEY) || 'null');
		if (v && v.forever === true) return Infinity;
		return v && typeof v.until === 'number' ? v.until : 0;
	} catch {
		return 0;
	}
}

/** Milliseconds left; Infinity when switched on with no time limit. */
export function deusRemainingMs() {
	return Math.max(0, until() - clock());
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
	return cachedUntil > clock();
}

let expiryTimer = 0;
// setTimeout's longest delay (about 24.8 days); longer ones fire at once.
const MAX_DELAY = 2 ** 31 - 1;
function scheduleExpiry() {
	clearTimeout(expiryTimer);
	const left = deusRemainingMs();
	// No timer to run out (and setTimeout(Infinity) would fire at once).
	if (!(left > 0 && Number.isFinite(left))) return;
	// An end time edited by hand can be years away: wait the longest
	// setTimeout can, then look again (instead of firing at once, over and over).
	if (left + 50 > MAX_DELAY) expiryTimer = setTimeout(scheduleExpiry, MAX_DELAY);
	else expiryTimer = setTimeout(() => notify(), left + 50);
}

function notify() {
	cachedUntil = null;
	scheduleExpiry();
	dispatchEvent(new CustomEvent(EVENT, { detail: { on: deusActive() } }));
}

/**
 * Start (or restart) Deus Mode for `ms` (15 minutes by default). Never
 * shortens what is already running: a no-limit Deus Mode stays on, and a
 * longer one keeps its end time.
 */
export function startDeus(ms = DEUS_MS) {
	if (deusForever()) return notify();
	const end = clock() + ms;
	if (until() < end) {
		try {
			vault.setItem(KEY, JSON.stringify({ until: end }));
		} catch {}
	}
	notify();
}

/**
 * Puts a running Deus Mode on hold: the time left is frozen as { paused: <ms> }
 * and deusActive() is false until resumeDeus(). For the adventure (issue #48),
 * where it does nothing. One with no time limit just stays on.
 */
export function pauseDeus() {
	const left = deusRemainingMs();
	if (!left || left === Infinity) return;
	try {
		vault.setItem(KEY, JSON.stringify({ paused: left }));
	} catch {}
	notify();
}

/** Restarts the clock of a Deus Mode on hold. */
export function resumeDeus() {
	const left = onHold();
	if (left) startDeus(left);
}

/**
 * Deus Mode with no time limit, until endDeus(): from the admin page, or for
 * winning the adventure as the Ventriloquist.
 */
export function startDeusForever() {
	try {
		vault.setItem(KEY, JSON.stringify({ forever: true }));
	} catch {}
	notify();
}

export function endDeus() {
	try {
		vault.removeItem(KEY);
	} catch {}
	notify();
}

// The Deus cheat codes (whosyourdaddy, poweroverwhelming): a short Deus Mode,
// then the gods need a break. localStorage "secrets.deusCheat" = { at: <ms> },
// when the cheat last granted it.
const CHEAT_KEY = 'secrets.deusCheat';
export const DEUS_CHEAT_MS = 60 * 1000;
export const DEUS_CHEAT_COOLDOWN_MS = 15 * 60 * 1000;

/** Milliseconds until the Deus cheat works again (0 = ready). */
export function deusCheatCooldownMs() {
	try {
		const v = JSON.parse(vault.getItem(CHEAT_KEY) || 'null');
		const at = v && typeof v.at === 'number' ? v.at : 0;
		// A clock set back past "at" shouldn't lock the cheat for hours.
		if (at > clock()) return 0;
		return Math.max(0, at + DEUS_CHEAT_COOLDOWN_MS - clock());
	} catch {
		return 0;
	}
}

/** Remembers that the Deus cheat was used just now (starts the cooldown). */
export function noteDeusCheat() {
	try {
		vault.setItem(CHEAT_KEY, JSON.stringify({ at: clock() }));
	} catch {}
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

// What Deus Mode does in each game (and Liquid Neon), for Zeus and the timer badge.
const POWERS = [
	['nebula-swarm-gauntlet', 'Nebula Swarm', 'rapid fire, no lost ships'],
	['banana-raptor-sprint', 'Raptor', 'triple jump, no damage'],
	['paddle-fury-twentyone', 'Paddle Fury', 'god paddle, no lost points'],
	['goat-chased-slalom', 'Slalom', 'fly over trees, no crashes'],
	['labyrinth-noodle-crawl', 'Noodle Maze', 'pass through walls'],
	['moonlit-larder-scamper', 'Midnight Crumbs', 'always huge, no lost lives'],
	['cosmic-dustbunny-roundup', 'Dust Bunnies', 'faster shots that go through, no lost lives'],
	['itchy-sweater-vigil', 'Moth Season', 'endless slippers that hit everything nearby, no holes'],
	['grudge-gouda-rooftops', 'Cheese Feud', 'you see where your cheese will land, bigger explosions, nothing hurts you'],
	['drowsy-cushion-parade', 'Sleeping Cats', 'cats have ears that stick out, and never wake up'],
	['grumpy-henhouse-fizz', 'Rotten Eggs', '9 eggs at a time that stink across the whole yard, you see the hatch, nothing hurts you'],
	['soggy-parcel-boulevard', 'Hop to It', 'you hop on water, traffic can’t stop you, no clock'],
	['bargain-burrow-bubbles', 'Dirt Cheap', 'one puff is enough, nothing hurts, you see who is about to come through the earth'],
	['prickly-pillow-uprising', 'Pillow Fort', 'the floor is soft, no pillow stops the hedgehog, you see what is in them'],
	['impatient-walrus-plumbing', 'Hot Water', 'the water waits until the next pipe is there, nothing costs a life'],
	['hasty-crumpet-barrage', 'You’re Toast', 'toast flies through everything, a full side goes home, walnuts bounce off'],
	['queen-spade-heartbreak', 'Hearts', 'Q♠ costs you 0'],
	['velvet-deck-patience', 'Solitaire', 'divine hints'],
	['liquid-neon-lava', 'Liquid Neon', 'extra knobs and your own colors'],
];

/**
 * The powers for the games this visitor has found (no spoilers for the rest).
 * @returns {{ game: string, power: string }[]}
 */
export function deusPowers() {
	const seen = new Set(found());
	return POWERS.filter(([slug]) => seen.has(slug)).map(([, game, power]) => ({ game, power }));
}

/** How many games have powers that this visitor hasn't found yet. */
export function hiddenDeusPowers() {
	const seen = new Set(found());
	return POWERS.filter(([slug]) => !seen.has(slug)).length;
}
