// Mongo: a neon blue velociraptor head with pink feathers. He makes the same
// entrance as the Goat (goat.js summonHead: the screen dims, the head
// descends, a d20 rolls out below), but he chirps like a bird, and he doesn't
// count as a Goat sighting.
//
//   import { summonMongo } from '../scripts/roll/mongo.js';
//   summonMongo({ from: 'my-slug', onClose: () => {} });

import { asciiHtml } from '../../lib/ascii-color.js';
import { chirp } from './eggs/sfx.js';
import { summonHead } from './goat.js';
import { MONGO, MONGO_COLORS, MONGO_KEYS } from './mongo-art.js';

let styled = false;
function injectStyles() {
	if (styled) return;
	styled = true;
	const css = document.createElement('style');
	// Doubled class names outweigh the Goat's own rules (injected later).
	css.textContent = `
.goat-layer.mongo-layer .goat-head { font-size: clamp(5px, min(2.1vw, 1.6vh), 17px); line-height: 1.1; font-weight: 700;
  text-shadow: 0 0 6px rgba(34, 164, 255, 0.55); }
.goat-layer.mongo-layer.scream .goat-head { animation: mongo-chirp 260ms ease-in-out 3; }
@keyframes mongo-chirp { 0%, 100% { translate: 0 0; rotate: 0deg; } 40% { translate: -4px -7px; rotate: 2.5deg; } }
.goat-layer.mongo-layer .goat-caption { color: #ff8ad4; }
html.motion-off .goat-layer.mongo-layer .goat-head { animation: none; }
`;
	document.head.append(css);
}

/**
 * @param {{ from?: string, caption?: string, onClose?: () => void }} [opts]
 * @returns {() => void} a function that sends him away
 */
export function summonMongo(opts = {}) {
	injectStyles();
	return summonHead({
		...opts,
		caption: opts.caption ?? 'MONGO IS APPALLED! Roll the die.',
		className: 'mongo-layer',
		label: 'Mongo, a neon blue velociraptor with pink feathers, chirps and drops a twenty-sided die',
		head: asciiHtml(MONGO, MONGO_KEYS, MONGO_COLORS),
		sound: chirp,
	});
}
