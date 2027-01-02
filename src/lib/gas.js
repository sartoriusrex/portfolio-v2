// The VX gas on the Nyquist page: what breathing it in does. For the scene
// (scripts/secrets/scenes/vx.js) and the text version in terminal mode.
import { useUp } from './inventory.js';
import { loseLife } from './lives.js';
import { invulnerable } from './shield.js';

const AARGH = '“Aagghhuuurrrha!”';

/**
 * Breathes it in: uses up the needle, or takes a life. Deus Mode and the prize
 * for the pocket creatures protect completely, and then the needle is kept.
 * @returns {{ how: 'safe' | 'needle' | 'spare' | 'lost', cry: string, then: string }}
 */
export function breatheIn() {
	if (invulnerable()) return { how: 'safe', cry: AARGH, then: 'What do we say to death? Not today. (No life lost.)' };
	if (useUp('needle')) return { how: 'needle', cry: '“Stab me, damnit!”', then: 'You saved yourself with the hypodermic needle.' };
	if (loseLife()) return { how: 'lost', cry: AARGH, then: 'You lost a life.' };
	return { how: 'spare', cry: AARGH, then: 'Your spare life took the hit.' };
}
