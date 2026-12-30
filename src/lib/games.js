// Every game on the site that keeps scores, with or without a side of the die. A game can have
// its own Roll page (src/lib/rolls.js), be reached from another page, or both. The slug is
// the address and the storage key, so it never changes.
// on: the machine it is also on (a Roll page), file and size: what it is called there (in the
// arcade and on the consoles only terminal mode shows the file).
// goal: what counts as playing it well, for Deus Mode (achievements.js): a score, or 'win'. Every
// game but Hearts and Solitaire (which have to be won) needs one. Roughly what a so-so player
// reaches on medium: the bots in scripts/ (check:games) show what that is.
export const games = [
	{ slug: 'queen-spade-heartbreak', title: 'Hearts', on: 'enormous-butter-seal', file: 'HEARTS.EXE', size: '105 KB' },
	{ slug: 'banana-raptor-sprint', title: 'Banana Raptor Sprint', goal: 90 },
	{ slug: 'paddle-fury-twentyone', title: 'Paddle Fury', on: 'woodgrain-channel-three', file: 'PADDLE.EXE', size: '', goal: 'win' },
	{ slug: 'nebula-swarm-gauntlet', title: 'Nebula Swarm', on: 'sticky-carpet-tokens', file: 'NEBULA.EXE', size: '', goal: 10000 },
	{ slug: 'goat-chased-slalom', title: 'Goat Slalom', on: 'enormous-butter-seal', file: 'GOATSKI.EXE', size: '91 KB', goal: 1500 },
	{ slug: 'velvet-deck-patience', title: 'Solitaire', on: 'enormous-butter-seal', file: 'SOL.EXE', size: '52 KB' },
	{ slug: 'labyrinth-noodle-crawl', title: 'Noodle Maze', on: 'green-glass-terminal', file: 'NOODLE.EXE', size: '24,576', goal: 40 },
	{ slug: 'moonlit-larder-scamper', title: 'Midnight Crumbs', on: 'sticky-carpet-tokens', file: 'CRUMBS.EXE', size: '', goal: 3000 },
	{ slug: 'soggy-parcel-boulevard', title: 'Hop to It', on: 'sticky-carpet-tokens', file: 'HOP.EXE', size: '', goal: 2500 },
	{ slug: 'bargain-burrow-bubbles', title: 'Dirt Cheap', on: 'sticky-carpet-tokens', file: 'MOLE.EXE', size: '', goal: 3000 },
	{ slug: 'cosmic-dustbunny-roundup', title: 'Dust Bunnies', on: 'woodgrain-channel-three', file: 'BUNNIES.EXE', size: '', goal: 10000 },
	{ slug: 'prickly-pillow-uprising', title: 'Pillow Fort', on: 'woodgrain-channel-three', file: 'FORT.EXE', size: '', goal: 2500 },
	{ slug: 'itchy-sweater-vigil', title: 'Moth Season', on: 'dusty-cartridge-breath', file: 'MOTHS.EXE', size: '', goal: 6000 },
	{ slug: 'grudge-gouda-rooftops', title: 'Cheese Feud', on: 'green-glass-terminal', file: 'FEUD.BAS', size: '29,434', goal: 3000 },
	{ slug: 'impatient-walrus-plumbing', title: 'Hot Water', on: 'green-glass-terminal', file: 'HOTWATER.EXE', size: '31,744', goal: 8000 },
	{ slug: 'hasty-crumpet-barrage', title: 'You’re Toast', on: 'green-glass-terminal', file: 'TOAST.EXE', size: '26,112', goal: 8000 },
	{ slug: 'drowsy-cushion-parade', title: 'Sleeping Cats', on: 'enormous-butter-seal', file: 'CATS.EXE', size: '9 KB', goal: 6000 },
	{ slug: 'grumpy-henhouse-fizz', title: 'Rotten Eggs', on: 'dusty-cartridge-breath', file: 'EGGS.EXE', size: '', goal: 3000 },
];

const UNITS = { 'banana-raptor-sprint': 'seconds', 'labyrinth-noodle-crawl': 'snacks' };
/** "3,000 points", "a win": the goal in words. */
export const goalText = (g) => (g.goal === 'win' ? 'a win' : `${g.goal.toLocaleString('en-US')} ${UNITS[g.slug] ?? 'points'}`);

export const gameBySlug = Object.fromEntries(games.map((g) => [g.slug, g]));

/**
 * The games on one computer.
 * @param {string} slug the computer's page
 * @returns {{ slug: string, title: string, file: string, size: string }[]}
 */
export const gamesOn = (slug) => games.flatMap((g) => (g.on === slug ? [{ slug: g.slug, title: g.title, file: g.file, size: g.size }] : []));
