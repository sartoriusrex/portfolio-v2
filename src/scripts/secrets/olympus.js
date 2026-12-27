// Brings Zeus when Deus Mode was just earned (see src/lib/achievements.js).
// He waits for a calm screen: no Goat, no running game or cheat effect, no
// other Zeus, tab visible, and (on the page where it was earned) a few
// seconds for a Goat that is about to appear. If the visitor leaves first,
// the pending flag stays in localStorage and he comes on the next page.
// Deus Mode's 15 minutes start when he actually appears.

import { UNLOCK_EVENT, takeZeus, zeusAfter, zeusPending } from '../../lib/achievements.js';
import { deusActive, startDeus } from '../../lib/deus.js';
import { effects, screenBusy, toast } from './fx.js';

const POLL_MS = 400;
const AFTER_GOAT_MS = 900; // a breath after the Goat (or another Zeus) leaves
const AFTER_GAME_MS = 5000; // after a game or effect ends: its Goat may still be coming (up to 4.5 s)
const UNLOCK_MS = 3500; // on the page where it was earned: room for a just-scheduled Goat
const ON_LOAD_MS = 1200; // on a new page: let it draw first

let timer = 0;
let readyAt = 0;

/** How long to wait once the screen is calm again, or 0 if it is calm now. */
function busyFor() {
	if (document.hidden) return AFTER_GOAT_MS;
	if (document.querySelector('.goat-layer, .zeus-layer')) return AFTER_GOAT_MS;
	if (screenBusy() || effects.running) return AFTER_GAME_MS;
	return 0;
}

function tick() {
	timer = 0;
	if (!zeusPending()) return;
	const now = Date.now();
	const wait = busyFor();
	if (wait) readyAt = Math.max(readyAt, now + wait);
	if (wait || now < readyAt) {
		timer = window.setTimeout(tick, POLL_MS);
		return;
	}
	if (!takeZeus()) return; // another tab got him first
	startDeus();
	if (!deusActive()) {
		toast('Olympus cannot write to this browser. No godhood today.', 3600, '#ff9500');
		return;
	}
	import('./zeus.js').then(({ summonZeus }) => summonZeus(), console.error);
}

function watch(wait) {
	readyAt = Math.max(readyAt, Date.now() + wait);
	if (!timer) timer = window.setTimeout(tick, POLL_MS);
}

// Earned on this page: give a just-scheduled Goat time to show up first.
addEventListener(UNLOCK_EVENT, () => watch(Math.max(UNLOCK_MS, zeusAfter())));

// Earned on an earlier page (or the tab was closed before he came).
if (zeusPending()) watch(ON_LOAD_MS);
