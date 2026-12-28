// Every game on the site that keeps scores, with or without a side of the die. A game can have
// its own Roll page (src/lib/rolls.js), be reached from another page, or both. The slug is
// the address and the storage key, so it never changes.
export const games = [
	{ slug: 'queen-spade-heartbreak', title: 'Hearts' },
	{ slug: 'banana-raptor-sprint', title: 'Banana Raptor Sprint' },
	{ slug: 'paddle-fury-twentyone', title: 'Paddle Fury' },
	{ slug: 'nebula-swarm-gauntlet', title: 'Nebula Swarm' },
	{ slug: 'goat-chased-slalom', title: 'Goat Slalom' },
	{ slug: 'velvet-deck-patience', title: 'Solitaire' },
	{ slug: 'labyrinth-noodle-crawl', title: 'Noodle Maze' },
];

export const gameBySlug = Object.fromEntries(games.map((g) => [g.slug, g]));
