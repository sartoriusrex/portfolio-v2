// The Walk-person (Ye Olde Shoppe, issue #95): while somebody carries it, it plays one of its
// five tapes for 5 seconds now and then, on every page and in the middle of games, too.
// Off: the button in the inventory, or the site's sound switch. ?walk in the address: after 2 s.
import { carries } from '../../lib/inventory.js';
import { walkOff } from '../../lib/shop.js';
import { siteSoundOff } from '../site-sound.js';
import { audio, screenBusy, screenTaken, toast } from './fx.js';
import { lengthOf, playTape, TAPES } from './walk-person-tunes.js';

const MIN = 60000;
let last = -1;

/** Not over somebody else's big moment: the Goat, Zeus, the dragon. A running game is fine. */
const taken = () => document.hidden || siteSoundOff() || walkOff() || !carries('walk') || screenTaken() || Boolean(document.querySelector('.goat-layer, .zeus-layer, dialog.wish'));

async function play() {
	if (taken()) return false;
	const a = audio();
	// It takes a moment to wake up. And when nobody has clicked on this page yet, browsers keep it quiet: next time.
	if (a?.state === 'suspended') await new Promise((ok) => setTimeout(ok, 300));
	if (!a || a.state !== 'running' || taken()) return false;
	let i = Math.floor(Math.random() * TAPES.length);
	if (i === last) i = (i + 1) % TAPES.length;
	last = i;
	const tape = TAPES[i];
	const stop = playTape(a, a.out, tape, a.currentTime + 0.05, 0.16);
	// The title would be in the way of a game.
	if (!screenBusy()) toast(`♫ ${tape.by}: ${tape.title}`, 3000, '#fe53bb');
	const quiet = () => document.hidden && stop();
	document.addEventListener('visibilitychange', quiet);
	setTimeout(() => document.removeEventListener('visibilitychange', quiet), lengthOf(tape) * 1000 + 200);
	return true;
}

/** Every 2 to 6 minutes; when it can't play, it tries again in 20 seconds. */
export function walkPerson() {
	const next = (ms) => setTimeout(async () => next((await play()) ? (2 + Math.random() * 4) * MIN : 20000), ms);
	next(new URLSearchParams(location.search).has('walk') ? 2000 : (0.5 + Math.random() * 3) * MIN);
}
