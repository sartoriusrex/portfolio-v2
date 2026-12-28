import { gameBySlug, games } from './games.js';

// The 20 sides of the die. "Roll" (in the nav, and the hidden links on each page)
// sends the visitor to one of these at random.
export const rolls = [
	{ n: 1, slug: 'steaming-brown-almanac', title: 'Oh sh*t!' },
	{ n: 2, slug: 'crayon-static-easel', title: 'Pixel Smudge' },
	{ n: 3, slug: 'thunder-staff-wyrm-duel', title: 'The duel' },
	{ n: 4, ...gameBySlug['queen-spade-heartbreak'] },
	{ n: 5, ...gameBySlug['banana-raptor-sprint'] },
	{ n: 6, slug: 'bouncing-whisker-saver', title: 'Cat saver' },
	{ n: 7, slug: 'green-glass-terminal', title: 'C:\\>' },
	{ n: 8, slug: 'strider-pixel-ranger', title: 'Strider' },
	{ n: 9, slug: 'outraged-velvet-pasha', title: 'This is an outrage' },
	{ n: 10, slug: 'woodgrain-channel-three', title: 'Channel 3' },
	{ n: 11, slug: 'velvet-thunder-trumpet', title: 'Exclusive footage' },
	{ n: 12, slug: 'dial-up-time-capsule', title: 'The web, circa 2003' },
	{ n: 13, slug: 'alphabet-kazoo-orchestra', title: 'Alphabet orchestra' },
	{ n: 14, slug: 'liquid-neon-lava', title: 'Liquid neon' },
	{ n: 15, slug: 'sticky-carpet-tokens', title: 'The arcade' },
	{ n: 16, ...gameBySlug['goat-chased-slalom'] },
	{ n: 17, slug: 'split-ortho-clackers', title: 'Nyquist' },
	{ n: 18, ...gameBySlug['velvet-deck-patience'] },
	{ n: 19, slug: 'dusty-cartridge-breath', title: 'Blow on it' },
	{ n: 20, slug: 'enormous-butter-seal', title: 'System alert' },
];

export const bySlug = Object.fromEntries(rolls.map((r) => [r.slug, r]));

/** The games without a side of the die: only reached from other pages. */
export const offDie = games.filter((g) => !(g.slug in bySlug));
