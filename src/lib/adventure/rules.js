// The adventure's rules (issue #48): classes, weapons, armor, items, spells and
// monsters. Only facts in here; combat.js plays them out. The admin rules page
// prints these tables, so it always shows what the game really does.
//
// Dice are written [how many, sides]. A stat's bonus works as in D&D 5e:
// 10 gives 0, every 2 points more give +1 (bonus()).

export const STATS = ['strength', 'intelligence', 'constitution', 'charm', 'dexterity', 'speed'];
export const bonus = (stat) => Math.floor((stat - 10) / 2);
const stats = (...v) => Object.fromEntries(STATS.map((s, i) => [s, v[i]]));

/**
 * The four normal classes have 54 points each; the player adds a d6 to every stat.
 * mate: who comes along. skill: what the class can do from the start.
 */
export const CLASSES = {
	thief: { name: 'Thief', stats: stats(7, 8, 8, 9, 11, 11), uses: 'dexterity', health: 58, mana: 24, weapon: 'dagger', armor: 'leather', skill: 'backstab', mate: 'cleric', blurb: 'Quick, quiet, and never paid for anything.', weak: 'Hits hard, breaks easily.' },
	cleric: { name: 'Cleric', stats: stats(8, 11, 10, 11, 7, 7), uses: 'intelligence', health: 64, mana: 40, weapon: 'mace', armor: 'chain', skill: 'prayer', mate: 'thief', blurb: 'Heals the wounded, judges the rest.', weak: 'Slow, and too polite to duck.' },
	wizard: { name: 'Wizard', stats: stats(5, 14, 7, 10, 9, 9), uses: 'intelligence', health: 50, mana: 52, weapon: 'staff', armor: 'robe', skill: 'fireball', mate: 'paladin', blurb: 'Knows everything. Has never lifted anything.', weak: 'Can be defeated by stairs.' },
	paladin: { name: 'Paladin', stats: stats(12, 7, 12, 10, 6, 7), uses: 'strength', health: 74, mana: 24, weapon: 'sword', armor: 'plate', skill: 'smite', mate: 'wizard', blurb: 'Good, strong, and will tell you about both.', weak: 'Not a planner. Not fast either.' },
	bard: { name: 'Beefy Bard', stats: stats(20, 20, 20, 20, 20, 20), uses: 'charm', health: 80, mana: 60, weapon: 'lute', armor: 'silk', skill: 'ballad', mate: 'all', noDice: true, needs: 'one win', blurb: 'Incredibly beautiful. Everybody agrees, nobody knows why.', weak: 'Mirrors.' },
	ventriloquist: { name: 'Ventriloquist', stats: stats(0, 0, 0, 0, 0, 0), uses: 'charm', health: 50, mana: 44, weapon: 'puppet', armor: 'tuxedo', skill: 'voice', mate: 'paladin', any: true, needs: 'a win as the Bard', blurb: 'The puppet does the talking. You do the dying.', weak: 'Everything.' },
};

/** Who the companions are. Played by the computer. */
export const MATES = {
	thief: { name: 'Ferris', full: 'Ferris the Thief', about: 'skipped guild school today' },
	cleric: { name: 'Carlton', full: 'Brother Carlton the Cleric', about: 'blesses by dancing' },
	wizard: { name: 'Willow', full: 'Willow the Wizard', about: 'bored now' },
	paladin: { name: 'Sarah', full: 'Dame Sarah the Paladin', about: 'sleeps with one eye open and distrusts machines' },
};

/** for: which classes can use it (none: everybody). over: from Prince Mastro's vault. price 0: not for sale. spread: an attack hits so many enemies (blast() in combat.js). */
export const WEAPONS = {
	dagger: { name: 'Bent dagger', dice: [2, 6], for: ['thief'], price: 0 },
	mace: { name: 'Church mace', dice: [2, 6], for: ['cleric'], price: 0 },
	staff: { name: 'Oak staff', dice: [2, 6], for: ['wizard'], price: 0 },
	sword: { name: 'Family sword', dice: [2, 6], for: ['paladin'], price: 0 },
	lute: { name: 'Lute with one string', dice: [2, 6], for: ['bard'], price: 0 },
	puppet: { name: 'Mister Winky (a puppet)', dice: [2, 6], for: ['ventriloquist'], price: 0 },
	sai: { name: 'Raphael’s sai', dice: [2, 8], for: ['thief', 'bard'], price: 260 },
	flail: { name: 'Hammer time', dice: [2, 8], for: ['cleric', 'bard'], price: 260 },
	wand: { name: 'Eleven-inch wand', dice: [2, 8], for: ['wizard', 'bard'], price: 260 },
	katana: { name: 'Hanzo steel', dice: [2, 8], for: ['paladin', 'bard'], price: 260 },
	stiletto: { name: 'Stiletto heel of the Citadel', dice: [2, 12], for: ['thief', 'bard'], price: 900 },
	censer: { name: 'Steam censer', dice: [2, 12], for: ['cleric', 'bard'], price: 900 },
	orb: { name: 'Orb of dial-up lightning', dice: [2, 12], for: ['wizard', 'bard'], price: 900 },
	highlander: { name: 'There Can Be Only One', dice: [2, 12], for: ['paladin', 'bard'], price: 900 },
	musket: { name: 'Citadel musket', dice: [2, 20], price: 1100, bursts: 4, note: 'Explodes in your hand on a roll of 1 to 4.' },
	scissorhands: { name: 'Scissorhands', dice: [4, 10], for: ['thief'], over: true, price: 0 },
	windu: { name: 'Mace of Windu', dice: [4, 10], for: ['cleric'], over: true, price: 0 },
	powerglove: { name: 'The Power Glove', dice: [4, 10], for: ['wizard'], over: true, price: 0, note: 'It’s so bad.' },
	buster: { name: 'The Buster Sword', dice: [4, 10], for: ['paladin'], over: true, price: 0 },
	kazoo: { name: 'The Kazoo', dice: [4, 12], for: ['bard'], over: true, price: 0 },
	shotgun: { name: 'Boomstick', dice: [4, 10], price: 0, spread: 3, note: 'Hits up to 3 enemies at once and splits the damage between them. No roll to hit: each enemy rolls to duck, and takes half if it does. Never runs out of bullets.' },
};

/** takes: share of the damage that gets through. burn: the same for fire. */
export const ARMOR = {
	leather: { name: 'Leather jacket', ac: 12, takes: 1, price: 0 },
	robe: { name: 'Bathrobe', ac: 11, takes: 1, price: 0 },
	chain: { name: 'Choir chain mail', ac: 13, takes: 1, price: 0 },
	plate: { name: 'Dented plate', ac: 14, takes: 1, price: 0 },
	silk: { name: 'Open silk shirt', ac: 12, takes: 1, price: 0 },
	tuxedo: { name: 'Rented tuxedo', ac: 12, takes: 1, price: 0 },
	brigandine: { name: 'Members Only jacket', ac: 14, takes: 0.9, price: 280 },
	fireproof: { name: 'Fireproof overalls', ac: 14, takes: 0.9, burn: 0.5, price: 0, note: 'Halves burn damage. From the general store.' },
	mithril: { name: 'Mithril & Lace', ac: 16, takes: 0.8, price: 950 },
	nightshift: { name: 'The Night Shift', ac: 16, takes: 0.6, price: 0, note: 'Black dwarf armor. 40% of all damage stays outside.' },
	xeno: { name: 'Xenomorph armor', ac: 16, takes: 0.25, speed: 2, price: 0, note: 'Only a quarter of all damage gets through. Speed +2.' },
};

/** Things that are worn or owned and always work. */
export const GEAR = {
	cloak: { name: 'Cloak of No Peeking', note: 'Invisible: enemies miss more in the first two rounds, and your first hit is easier.' },
	lipstick: { name: 'The girlfriend’s lipstick', note: 'Charm goes to 100%.' },
	laser: { name: 'Shoulder laser', note: 'Fires by itself every round, as strong as the Boomstick.' },
	mango: { name: 'Mango the velociraptor', note: 'An extra attack every time you attack. Speed +4.' },
	rocketkey: { name: 'Keys to a broken rocket', note: 'It was Nazi Elon Mosk’s. The engineers in the Citadel could repair it.' },
	coin: { name: 'Lucky d20', note: 'Reroll one die, once.' },
};

// aid: helps one of you, whoever you pick (in a fight). turns, bosses, dragon: for how many rounds an enemy has it.
// pack: what is really in it. carry: works by itself, or not in a fight.
export const ITEMS = {
	smallpotion: { name: 'Small healing potion', price: 20, heal: 15, aid: true, note: 'Restores 15 health.' },
	potion: { name: 'Healing potion', price: 40, heal: 40, aid: true, note: 'Restores 40 health.' },
	bigpotion: { name: 'Large healing potion', price: 90, heal: 100, aid: true, note: 'Restores 100 health.' },
	feather: { name: 'Phoenix feather', price: 150, aid: true, back: true, note: 'Brings somebody back from the dead, with 1 health. Works once per person and fight. If you’re the one who falls and a friend is still standing, they use it on you.' },
	soda: { name: 'Jolt', price: 35, mana: 20, aid: true, note: 'Restores 20 magic. All the sugar.' },
	sixpack: { name: 'Six-pack of Jolt', price: 180, pack: ['soda', 6], note: 'Six cans for a little more than the price of five.' },
	antidote: { name: 'Antidote', price: 30, aid: true, cures: ['poison', 'stomach'], heal: 10, note: 'Ends poison and stomach aches, and keeps poison away for the rest of the fight. Restores 10 health.' },
	eyedrops: { name: 'Eye drops', price: 30, aid: true, cures: ['blind'], note: 'Whoever can’t see can see again, and nobody blinds them for the rest of the fight.' },
	flask: { name: 'Flask of poison', price: 60, foe: 'sick', turns: 3, bosses: 2, dragon: 1, note: 'Throw it at an enemy: it’s poisoned for three rounds. Bosses get over it sooner.' },
	sand: { name: 'Pocket sand', price: 45, foe: 'blind', turns: 3, bosses: 2, dragon: 1, note: 'Throw it in somebody’s eyes: they miss more for three rounds. Bosses blink it away sooner.' },
	glue: { name: 'Pot of glue', price: 50, foe: 'slow', turns: 3, bosses: 2, dragon: 1, note: 'Pour it on the floor: an enemy gets stuck, and loses some of its turns for three rounds. Bosses pull free sooner.' },
	smoke: { name: 'Smoke bomb', price: 70, note: 'You get away from a fight, and it always works. Bosses just wave the smoke away.' },
	torch: { name: 'Torch', price: 15, carry: true, note: 'Light, for places that don’t have any.' },
	elixir: { name: 'Elixir of the Cockroach', price: 0, heal: 9999, mana: 9999, aid: true, note: 'Restores all health and magic.' },
	icecream: { name: 'Magic chocolate ice cream', price: 0, mana: 9999, aid: true, note: 'Restores all magic, and your good spirits.' },
	vial: { name: 'Vial of alien blood', price: 0, note: 'One use. Drink it: nothing hurts you for 5 minutes. Throw it: 30% of an enemy’s health, then 50 a round.' },
	growler: { name: 'Boom growler', price: 0, blast: [8, 20], note: 'A huge explosion. Hits every enemy.' },
	delta: { name: 'Delta Force whistle', price: 0, note: 'Four soldiers fight for you for three rounds, and take the hits. Works once.' },
	corn: { name: 'Bag of caramel corn', price: 0, note: 'Does nothing.' },
	grenade: { name: 'Holy Hand Grenade of Palestine', price: 0, note: 'Three shall be the number of the counting. Best against rabbits.' },
	// The dragon's second wish (src/lib/balls.js). Not used up: hero.paddle says who has it in their hands.
	paddle: { name: 'Golden Paddle of Shenron', price: 0, wield: true, note: 'Blows and spells twice as strong, for whoever wields it.' },
};

/** What a soda from Ye Olde Shoppe does here, in the next fight (Luck: until that one is over). It belongs to whoever drank it. */
export const SODA_FIGHT = {
	Reflexes: 'you go first',
	Toughness: '15% less damage for you',
	Pep: '+2 to hit',
	'Big Gulp': 'your blows and spells do 15% more damage',
	Refresh: '30% of your magic comes back when it starts',
	'Good Health': '30% of your health comes back when it starts',
	Luck: '+1 on every roll outside of a fight, until the next one is over',
	'Sweet Tooth': '25% more gold from it',
	'Big Burp': 'the weakest enemy loses its first turn',
	'Second Wind': 'the first time you drop below a quarter of your health, you get a quarter back',
	'Sharp Eyes': 'nobody can surprise you, and your blows in the first round land more easily',
	'Sour Face': 'enemies hit 10% less often',
	'Fun Size': '+1 to hit',
	'Olde Cola': '-2 to hit, you go last, 15% less damage from you, and your stomach hurts for three rounds',
};
/** The brick phone from Ye Olde Shoppe: thrown once a fight, and it always comes back. */
export const PHONE = { name: 'Brick phone', dice: [4, 8] };

/** Skills and spells. mana, and once: only once a fight. */
export const SPELLS = {
	backstab: { name: 'Backstab', mana: 6, note: 'A hit with 3d8 extra.' },
	prayer: { name: 'Prayer', mana: 7, note: 'Heals 3d8 plus intelligence.' },
	fireball: { name: 'Fireball', mana: 9, note: '3d8 to every enemy.' },
	smite: { name: 'Smite', mana: 6, note: 'A hit with 2d10 extra. The undead hate it.' },
	ballad: { name: 'Power ballad', mana: 8, note: '2d10 to every enemy, and your friends hit better.' },
	voice: { name: 'Project Voice', mana: 6, note: 'Enemies argue, and hit each other or themselves. Some notice your lips.' },
	greatheal: { name: 'Tome of healing', mana: 4, once: true, note: 'Half of all health, for the one who needs it most.' },
	ice: { name: 'Tome of ice', mana: 10, note: 'A wall, spikes, snowfall, or freeze the water.' },
	aura: { name: 'Tome of protection', mana: 8, once: true, note: 'Half damage for the rest of the fight. Once a fight.' },
	rewind: { name: 'Tome of time', mana: 8, once: true, note: 'Back to the start of the fight. Once a fight.' },
};
export const TOME = { cleric: 'greatheal', wizard: 'ice', paladin: 'aura', thief: 'rewind' };
export const ICE = { wall: 'A wall: half of the enemies cannot reach you this round and the next', spikes: 'Spikes: 4d8 to one enemy', snow: 'Snowfall: every enemy misses more for three rounds', freeze: 'Freeze the water: anything that lives in it loses two turns' };

/**
 * Monsters. health and dice are where the tuning starts (tune() in combat.js
 * scales them until the risk is right). risk: the chance of dying the fight aims
 * for. hits: attacks a round. fire, poison: kinds of damage. blinds: how it gets
 * something into your eyes, now and then. where: regions.
 */
export const FOES = {
	bandit: { name: 'Bandit', ac: 12, hit: 4, health: 34, dice: [2, 6], speed: 11 },
	chief: { name: 'Bandit chief', ac: 14, hit: 5, health: 60, dice: [2, 8], speed: 12, blinds: 'kicks dirt into' },
	goblin: { name: 'Goblin', ac: 12, hit: 4, health: 22, dice: [2, 4], speed: 14, blinds: 'throws a handful of sand into' },
	gremlin: { name: 'Gremlin', ac: 13, hit: 4, health: 18, dice: [2, 4], speed: 15 },
	wolf: { name: 'Wolf in letterman jacket', ac: 13, hit: 5, health: 36, dice: [2, 6], speed: 15 },
	spider: { name: 'Spider the size of a van', ac: 13, hit: 5, health: 70, dice: [2, 8], speed: 13, poison: true },
	camper: { name: 'Masked camper', ac: 13, hit: 6, health: 95, dice: [2, 12], speed: 6 },
	worm: { name: 'Graboid', ac: 14, hit: 6, health: 110, dice: [3, 8], speed: 12 },
	mummy: { name: 'Mummy', ac: 12, hit: 5, health: 60, dice: [2, 8], speed: 6, undead: true, blinds: 'coughs four thousand years of dust into' },
	surfer: { name: 'Bank robber in a president mask', ac: 13, hit: 5, health: 38, dice: [2, 6], speed: 14 },
	crab: { name: 'Crab people', ac: 15, hit: 4, health: 30, dice: [2, 6], speed: 9, water: true },
	thing: { name: 'Dog that is not a dog', ac: 13, hit: 6, health: 100, dice: [3, 6], speed: 13 },
	bat: { name: 'Bat', ac: 14, hit: 4, health: 12, dice: [1, 6], speed: 17 },
	rat: { name: 'Plague rat', ac: 12, hit: 4, health: 14, dice: [1, 6], speed: 14, poison: true },
	ratking: { name: 'The Rat King', ac: 14, hit: 6, health: 110, dice: [3, 6], speed: 12, poison: true },
	compy: { name: 'Compy', ac: 14, hit: 4, health: 12, dice: [1, 6], speed: 16 },
	raptor: { name: 'Velociraptor', ac: 14, hit: 6, health: 60, dice: [2, 10], speed: 18 },
	miri: { name: 'Miri', ac: 15, hit: 7, health: 120, dice: [2, 10], speed: 17, undead: true },
	goat: { name: 'The Goat, completely red', ac: 14, hit: 7, health: 130, dice: [3, 8], speed: 15, fire: true },
	guard: { name: 'Mastro’s guard', ac: 14, hit: 5, health: 40, dice: [2, 6], speed: 9 },
	guest: { name: 'Wedding guest', ac: 10, hit: 3, health: 20, dice: [1, 8], speed: 9 },
	fettuccini: { name: 'Fettuccini brother', ac: 12, hit: 5, health: 48, dice: [2, 8], speed: 10 },
	mama: { name: 'Mama Fettuccini', ac: 13, hit: 6, health: 60, dice: [2, 10], speed: 9 },
	duck: { name: 'River Squad member', ac: 13, hit: 5, health: 80, dice: [2, 8], speed: 13 },
	quiet: { name: 'The quiet one', ac: 16, hit: 8, health: 130, dice: [3, 8], speed: 17 },
	librarian: { name: 'The librarian', ac: 25, hit: 15, health: 999, dice: [4, 12], speed: 20, unbeatable: true },
	dwarf: { name: 'Golden Dwarf with knitting needles', ac: 15, hit: 5, health: 46, dice: [2, 6], speed: 7 },
	bounty: { name: 'Bounty hunter', ac: 15, hit: 6, health: 90, dice: [2, 10], speed: 13 },
	rabbit: { name: 'The rabbit', ac: 17, hit: 8, health: 90, dice: [3, 10], speed: 20 },
	vampire: { name: 'Boy with a lot of hair', ac: 13, hit: 5, health: 44, dice: [2, 6], speed: 16, undead: true },
	hotelier: { name: 'Max, the head vampire', ac: 15, hit: 7, health: 130, dice: [2, 10], speed: 15, undead: true },
	pirate: { name: 'Pirate with good boots', ac: 12, hit: 5, health: 34, dice: [2, 6], speed: 11 },
	shark: { name: 'The jaguar shark', ac: 14, hit: 7, health: 170, dice: [3, 10], speed: 16, water: true },
	leveler: { name: 'The Leveler', ac: 15, hit: 6, health: 170, dice: [3, 8], speed: 6, machine: true },
	warboy: { name: 'Pale boy with silver teeth', ac: 12, hit: 5, health: 30, dice: [2, 6], speed: 14 },
	oldjoe: { name: 'The old man with the mask', ac: 15, hit: 6, health: 110, dice: [2, 10], speed: 7 },
	grue: { name: 'Grue', ac: 13, hit: 6, health: 70, dice: [2, 8], speed: 13 },
	// Bosses
	mosk: { name: 'Nazi Elon Mosk', ac: 13, hit: 6, health: 250, dice: [2, 10], speed: 5, hits: 2, boss: true, special: { name: 'Rocket science', every: 3, dice: [3, 12], all: true, fire: true } },
	xenomorph: { name: 'Xenomorph', ac: 15, hit: 7, health: 230, dice: [2, 10], speed: 17, hits: 2, boss: true, special: { name: 'The second mouth', every: 3, dice: [5, 10] }, acid: true },
	karen: { name: 'Kra(cked-out) Karen', ac: 14, hit: 7, health: 280, dice: [2, 8], speed: 12, hits: 3, boss: true, water: true, special: { name: 'I want to speak to your god', every: 3, dice: [2, 12], all: true } },
	terminator: { name: 'The Terminator', ac: 16, hit: 7, health: 260, dice: [3, 10], speed: 9, hits: 1, boss: true, machine: true, special: { name: 'Shotgun', every: 2, dice: [4, 10] } },
	trump: { name: 'Donald Trump', ac: 11, hit: 5, health: 150, dice: [2, 8], speed: 5, boss: true, leaves: 0.1, special: { name: 'A very long speech', every: 3, dice: [1, 12], all: true, stun: true } },
	incel: { name: 'V-Incel', ac: 12, hit: 5, health: 40, dice: [2, 6], speed: 9 },
	redhat: { name: 'Stupid Red Hat', ac: 11, hit: 4, health: 50, dice: [2, 6], speed: 7 },
	neckbeard: { name: 'Neckbeard', ac: 13, hit: 4, health: 45, dice: [2, 6], speed: 6 },
	maximus: { name: 'Maximus Idiotus', ac: 13, hit: 5, health: 55, dice: [2, 8], speed: 8 },
	ice: { name: 'ICE Agent', ac: 14, hit: 6, health: 50, dice: [2, 6], speed: 10, special: { name: 'Boomstick', every: 2, dice: [4, 12] } },
	noname: { name: 'No-name MAGA Neckbeard Incel', ac: 8, hit: 0, health: 4, dice: [1, 1], speed: 30, fumbles: true },
	kar: { name: 'Karen (no relation)', ac: 12, hit: 6, health: 45, dice: [2, 8], speed: 12 },
	predator: { name: 'Predator', ac: 16, hit: 8, health: 230, dice: [2, 10], speed: 15, hits: 2, boss: true, special: { name: 'Shoulder cannon', every: 3, dice: [5, 10] } },
	dragon: { name: 'The Black Dragon', ac: 17, hit: 9, health: 620, dice: [3, 12], speed: 14, hits: 2, boss: true, dragon: true, fire: true, special: { name: 'Fire', every: 3, dice: [6, 10], all: true, fire: true } },
};

/** Fights on the road. where: region ids. risk: chance of dying with ordinary gear. */
export const AMBUSHES = [
	{ id: 'bandits', foes: ['bandit', 'bandit', 'chief'], risk: 0.2, where: ['hills', 'horns', 'plains', 'east', 'desert'] },
	{ id: 'goblins', foes: ['goblin', 'goblin', 'goblin', 'goblin'], risk: 0.2, where: ['hills', 'north', 'horns'] },
	{ id: 'gremlins', foes: ['gremlin', 'gremlin', 'gremlin', 'gremlin', 'gremlin'], risk: 0.2, where: ['hills', 'horns', 'range'] },
	{ id: 'wolves', foes: ['wolf', 'wolf', 'wolf'], risk: 0.2, where: ['north', 'forest', 'horns', 'range'] },
	{ id: 'spider', foes: ['spider'], risk: 0.2, where: ['forest', 'surf'] },
	{ id: 'camper', foes: ['camper'], risk: 0.3, where: ['forest'] },
	{ id: 'worm', foes: ['worm'], risk: 0.3, where: ['desert'] },
	{ id: 'mummies', foes: ['mummy', 'mummy'], risk: 0.2, where: ['desert'] },
	{ id: 'robbers', foes: ['surfer', 'surfer', 'surfer', 'surfer'], risk: 0.2, where: ['surf', 'east'] },
	{ id: 'crabs', foes: ['crab', 'crab', 'crab'], risk: 0.2, where: ['north', 'surf', 'east'] },
	{ id: 'thing', foes: ['thing'], risk: 0.4, where: ['north', 'range'] },
	{ id: 'rabbit', foes: ['rabbit'], risk: 0.4, where: ['plains'] },
];

const WALL = 'He’s left the box with all of the tolls behind.';
/** Fights that belong to a quest. bounty: gold for a boss (more with every level), from: who pays it. */
export const FIGHTS = {
	rats: { foes: ['rat', 'rat', 'rat', 'rat', 'rat'], risk: 0.2 },
	ratking: { foes: ['ratking', 'rat', 'rat'], risk: 0.3 },
	miri: { foes: ['miri'], risk: 0.3 },
	goat: { foes: ['goat'], risk: 0.4 },
	guards: { foes: ['guard', 'guard', 'guard'], risk: 0.2 },
	guests: { foes: ['guest', 'guest', 'guest', 'guest', 'guest'], risk: 0.2 },
	fettuccini: { foes: ['fettuccini', 'mama'], risk: 0.2 },
	fettuccini3: { foes: ['fettuccini', 'fettuccini', 'mama'], risk: 0.3 },
	bats: { foes: ['bat', 'bat', 'bat', 'bat'], risk: 0.1 },
	brawl: { foes: ['duck'], risk: 0.2, alone: true, brawl: true },
	quiet: { foes: ['quiet'], risk: 0.4, alone: true, brawl: true },
	compies: { foes: ['compy', 'compy', 'compy', 'compy', 'compy', 'compy'], risk: 0.2 },
	raptors: { foes: ['raptor', 'raptor'], risk: 0.4 },
	bounty: { foes: ['bounty'], risk: 0.2 },
	librarian0: { foes: ['librarian'], risk: 1 },
	xenomorph: { foes: ['xenomorph'], boss: true, bounty: 140, from: 'The Black Dwarves pay you for getting their mine back.' },
	karen: { foes: ['karen'], boss: true, bounty: 160, from: 'The city of Bayside pays you for getting its harbor back.' },
	terminator: { foes: ['terminator'], risk: 0.4, bounty: 100, from: 'In his jacket you find the purses of everybody he took clothes from.' },
	trump: { foes: ['trump', 'incel', 'redhat', 'neckbeard', 'maximus', 'ice', 'ice', 'kar'], risk: 0.4, bounty: 140, from: WALL },
	trumpmaga: { foes: ['trump', 'noname', 'kar'], risk: 0.25, bounty: 80, from: WALL },
	trumpalone: { foes: ['trump', 'kar'], risk: 0.25, bounty: 100, from: WALL },
	predator: { foes: ['predator'], risk: 0.4, bounty: 140, from: 'The hunters of Hemingway had put a price on its head, and they pay it to you.' },
	mosk: { foes: ['mosk'], risk: 0.45, bounty: 140, from: 'The Golden Dwarves pay you for what was living under their floor.' },
	grues: { foes: ['grue', 'grue'], risk: 0.3 },
	dwarves: { foes: ['dwarf', 'dwarf', 'dwarf'], risk: 0.3 },
	boys: { foes: ['vampire', 'vampire', 'vampire', 'vampire'], risk: 0.3 },
	maxhotel: { foes: ['hotelier'], risk: 0.35 },
	pirates: { foes: ['pirate', 'pirate', 'pirate', 'pirate', 'pirate'], risk: 0.25 },
	jaguar: { foes: ['shark'], risk: 0.4 },
	leveler: { foes: ['leveler'], risk: 0.35 },
	warboys: { foes: ['warboy', 'warboy', 'warboy', 'warboy'], risk: 0.25 },
	oldjoe: { foes: ['oldjoe', 'warboy', 'warboy', 'warboy'], risk: 0.35 },
	dragon: { foes: ['dragon'], risk: 0.7 },
};

/** The two required bosses: 80%, 20 less for every side quest, never under 10. */
export const bossRisk = (quests) => Math.max(0.1, 0.8 - 0.2 * quests);

/**
 * The dragon: 97% after three side quests, 2 less for every further side quest or
 * optional boss, 3 less for every upgrade of weapon and armor, 1 less for every
 * potion (up to 5), never under 50. She is measured against exactly who comes.
 * Most people should lose to her the first time; what they used up is gone.
 */
export const dragonRisk = (deeds, upgrades = 0, potions = 0) => Math.min(0.97, Math.max(0.5, 1.05 - 0.02 * deeds - 0.03 * upgrades - 0.01 * Math.min(5, potions)));
