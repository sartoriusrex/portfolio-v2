// The badges on the Critical Hit certificate, for the page itself (natural-20.astro) and the
// small certificate in the inventory.
import { ALL_CHEATS, usedCheats } from './cheat-log.js';
import { finished } from './knot/token.js';
import { readWins, rocketFlown } from './adventure/wins.js';

export const BADGES = [
	{ id: 'combo', icon: '✪', name: 'Master of Cheats', earned: () => usedCheats().length === ALL_CHEATS.length },
	{ id: 'dragon', icon: '🐉', name: 'Hero of the Horns', earned: () => Object.keys(readWins()).length > 0 },
	{ id: 'rocket', icon: '🚀', name: 'Rocket Scientist', earned: rocketFlown },
	{ id: 'knot', icon: '🪢', name: 'Untier of the Knot', earned: finished },
];
