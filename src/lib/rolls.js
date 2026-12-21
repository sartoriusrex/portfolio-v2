// The 20 sides of the die. "Roll" (in the nav, and the hidden links on each page)
// sends the visitor to one of these at random.
export const rolls = [
	{ n: 1, slug: 'steaming-brown-almanac', title: 'Oh sh*t!' },
	{ n: 2, slug: 'crayon-static-easel', title: 'Pixel Smudge' },
	{ n: 3, slug: 'thunder-staff-wyrm-duel', title: 'The duel' },
	{ n: 4, slug: 'queen-spade-heartbreak', title: 'Hearts' },
	{ n: 5, slug: 'banana-raptor-sprint', title: 'Banana Raptor Sprint' },
	{ n: 6, slug: 'bouncing-whisker-saver', title: 'Cat saver' },
	{ n: 7, slug: 'green-glass-terminal', title: 'C:\\>' },
	{ n: 8, slug: 'strider-pixel-ranger', title: 'Strider' },
	{ n: 9, slug: 'outraged-velvet-pasha', title: 'This is an outrage' },
	{ n: 10, slug: 'paddle-fury-twentyone', title: 'Paddle Fury' },
	{ n: 11, slug: 'velvet-thunder-trumpet', title: 'Exclusive footage' },
	{ n: 12, slug: 'dial-up-time-capsule', title: 'The web, circa 2003' },
	{ n: 13, slug: 'alphabet-kazoo-orchestra', title: 'Alphabet orchestra' },
	{ n: 14, slug: 'liquid-neon-lava', title: 'Liquid neon' },
	{ n: 15, slug: 'nebula-swarm-gauntlet', title: 'Nebula Swarm' },
	{ n: 16, slug: 'goat-chased-slalom', title: 'Goat Slalom' },
	{ n: 17, slug: 'split-ortho-clackers', title: 'Nyquist' },
	{ n: 18, slug: 'velvet-deck-patience', title: 'Solitaire' },
	{ n: 19, slug: 'labyrinth-noodle-crawl', title: 'Noodle Maze' },
	{ n: 20, slug: 'enormous-butter-seal', title: 'System alert' },
];

export const bySlug = Object.fromEntries(rolls.map((r) => [r.slug, r]));
