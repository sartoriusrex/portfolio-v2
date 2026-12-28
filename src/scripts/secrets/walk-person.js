// The Walk-person (Ye Olde Shoppe, issue #95): while somebody carries it, it plays one of its
// ten tapes for 5 seconds now and then, on every page and in the middle of games, too. It waits
// for whatever is going on: cheat effects, the Goat, Zeus, the dragon, and announcements. When
// one of them starts while it plays, it stops.
// Off: the button in the inventory, or the site's sound switch. ?walk in the address: after 2 s.
import { testing } from '../../lib/testing.js';
import { carries } from '../../lib/inventory.js';
import { walkOff } from '../../lib/shop.js';
import { siteSoundOff } from '../site-sound.js';
import { audio, effects, screenBusy, screenTaken, toast } from './fx.js';
import { lengthOf, playTape, TAPES } from './walk-person-tunes.js';

const MIN = 60000;
let last = -1;

/** Somebody else's big moment, or the visitor doesn't want it. A running game is fine. */
const taken = () => document.hidden || siteSoundOff() || walkOff() || !carries('walk') || effects.running || screenTaken() || Boolean(document.querySelector('.goat-layer, .zeus-layer, .dark-layer, dialog[open], .donut.furious'));
/** An announcement is up, other than our own. @param {string} [own] */
const talking = (own) => {
	const t = document.querySelector('.secret-toast.on');
	return Boolean(t) && t?.textContent !== own;
};

async function play() {
	if (taken() || talking()) return false;
	const a = audio();
	// It takes a moment to wake up. And when nobody has clicked on this page yet, browsers keep it quiet: next time.
	if (a?.state === 'suspended') await new Promise((ok) => setTimeout(ok, 300));
	if (!a || a.state !== 'running' || taken() || talking()) return false;
	let i = Math.floor(Math.random() * TAPES.length);
	if (i === last) i = (i + 1) % TAPES.length;
	last = i;
	const tape = TAPES[i];
	const stop = playTape(a, a.out, tape, a.currentTime + 0.05, 0.16);
	// The title would be in the way of a game.
	const title = `♫ ${tape.by}: ${tape.title}`;
	if (!screenBusy()) toast(title, 3000, '#fe53bb');
	const watch = setInterval(() => {
		if (!taken() && !talking(title)) return;
		clearInterval(watch);
		stop();
	}, 100);
	setTimeout(() => clearInterval(watch), lengthOf(tape) * 1000 + 200);
	return true;
}

/** Every 2 to 6 minutes; when it can't play, it tries again in 5 seconds. */
export function walkPerson() {
	const next = (ms) => setTimeout(async () => next((await play()) ? (2 + Math.random() * 4) * MIN : 5000), ms);
	next(testing('walk') !== null ? 2000 : (0.5 + Math.random() * 3) * MIN);
}
