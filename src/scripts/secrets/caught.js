// Somebody changed their saved progress by hand (src/lib/vault.js, issue #98). The value is already
// gone; here come the Goat and the lost life. Like Zeus (olympus.js) he waits for a calm screen (also until the
// adventure is closed: it lies over him), and
// if the visitor leaves first, he comes on the next page.
import { CAUGHT_EVENT, cheaterWaits, takeCheater } from '../../lib/vault.js';
import { loseLife } from '../../lib/lives.js';
import { goatStaysAway, summonGoat } from '../roll/goat.js';
import { boxOpen, effects, screenBusy, screenTaken } from './fx.js';

const POLL_MS = 400;
let timer = 0;

function tick() {
	timer = 0;
	if (!cheaterWaits()) return;
	if (document.hidden || screenBusy() || screenTaken() || boxOpen() || effects.running || document.querySelector('.zeus-layer')) return watch();
	const caught = takeCheater();
	if (!caught) return;
	const spare = !loseLife(caught.hours * 60 * 60 * 1000);
	summonGoat({ caught: { ...caught, spare } });
}
function watch() {
	// He never comes to the poop page: then on the next one.
	if (!timer && !goatStaysAway()) timer = window.setTimeout(tick, POLL_MS);
}

addEventListener(CAUGHT_EVENT, watch);
// Another tab noticed, but this is the one they're looking at.
addEventListener('storage', (e) => e.key === 'secrets.caught' && cheaterWaits() && watch());
if (cheaterWaits()) watch();
