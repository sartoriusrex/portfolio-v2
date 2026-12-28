// The random surprises' trigger. Imported by the Roll layout only, so they
// never happen on the main site. Cheat codes (e.g. "boo") may still call the
// events in ambient.js directly.

import { testing } from '../../lib/testing.js';
import { goatStaysAway } from '../roll/goat.js';
import { EVENTS, pick } from './ambient.js';
import { effects, screenBusy } from './fx.js';

// Surprises only happen as a reaction to the visitor doing something: each
// click or tap (not one that follows a link away) has a 1 in 25 chance, with
// at least 30 s between surprises. Nothing ever fires on its own.
const CHANCE = 1 / 25;
const COOLDOWN = 30_000;
let last = -Infinity;
// ?ambient=starship|chomper|scare: that one fires on the next click (testing).
const forced = testing('ambient');
let pending = forced && EVENTS[forced] ? forced : null;

document.addEventListener('click', (e) => {
	const link = e.target instanceof Element && e.target.closest('a[href]');
	if (link && !link.getAttribute('href').startsWith('#')) return;
	if (screenBusy() || effects.running) return;
	const now = performance.now();
	if (!pending && (now - last < COOLDOWN || Math.random() >= CHANCE)) return;
	let name = pending ?? pick();
	// The jump scare is a goat skull, and the Goat stays away from the poop page.
	if (name === 'scare' && goatStaysAway()) name = 'chomper';
	// Let the click's own effect land first, then look again: that click may
	// have just started a game (Play / Play again) or summoned the Goat.
	setTimeout(() => {
		if (screenBusy() || effects.running) return;
		if (EVENTS[name]()) {
			last = performance.now();
			pending = null;
		}
	}, 250);
});
