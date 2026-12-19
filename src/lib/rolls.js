// The 20 sides of the die. "Roll" (in the nav, and the hidden links on each page)
// sends the visitor to one of these at random.
export const rolls = [
	{ n: 1, slug: 'outraged-velvet-pasha', title: 'This is an outrage' },
	{ n: 2, slug: 'cave-aged-moon-wheel', title: 'Gruyère' },
	{ n: 3, slug: 'thunder-staff-wyrm-duel', title: 'The duel' },
	{ n: 4, slug: 'stoic-morning-pebble', title: 'Meditations' },
	{ n: 5, slug: 'banana-raptor-sprint', title: 'Banana Raptor Sprint' },
	{ n: 6, slug: 'bouncing-whisker-saver', title: 'Cat saver' },
	{ n: 7, slug: 'green-glass-terminal', title: 'C:\\>' },
	{ n: 8, slug: 'strider-pixel-ranger', title: 'Strider' },
	{ n: 9, slug: 'alpine-cheese-cross', title: 'Switzerland' },
	{ n: 10, slug: 'star-spangled-pickle-jar', title: 'The 50 states' },
	{ n: 11, slug: 'velvet-thunder-trumpet', title: 'Exclusive footage' },
	{ n: 12, slug: 'dial-up-time-capsule', title: 'The web, circa 2003' },
	{ n: 13, slug: 'alphabet-kazoo-orchestra', title: 'Alphabet orchestra' },
	{ n: 14, slug: 'liquid-neon-lava', title: 'Liquid neon' },
	{ n: 15, slug: 'emerald-cliff-whisper', title: 'Nāpali Coast' },
	{ n: 16, slug: 'lagoon-drum-island', title: 'Raiatea' },
	{ n: 17, slug: 'split-ortho-clackers', title: 'Nyquist' },
	{ n: 18, slug: 'armbar-coffee-portal', title: 'r/bjj' },
	{ n: 19, slug: 'rocky-mountain-blister', title: 'Philmont' },
	{ n: 20, slug: 'enormous-butter-seal', title: 'System alert' },
];

export const bySlug = Object.fromEntries(rolls.map((r) => [r.slug, r]));
