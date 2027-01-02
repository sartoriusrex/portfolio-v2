// Fights in the adventure (issue #48), after D&D 5e: initiative, a d20 to hit,
// dice for damage. No screen in here. A battle is plain data (it can be saved in
// the middle), and every die comes from its own seed.
//
//   const b = startBattle({ hero, mates, fight, quests, seed });
//   actions(b)            what the player can do now
//   act(b, { id, ... })   does it, plays everybody else's turn, returns the news
//   b.over                '' | 'won' | 'lost' | 'ran'
//
// With several players (issue #78), others are their heroes: act() then stops at
// each of them, and now(b) says whose turn it is. Nobody has a companion then.

import { AMBUSHES, ARMOR, bonus, bossRisk, CLASSES, dragonRisk, FIGHTS, FOES, ICE, ITEMS, MATES, PHONE, SPELLS, STATS, WEAPONS } from './rules.js';

// ---------------------------------------------------------------- dice

/** A random number from an object with a seed (which moves on). @param {{ seed: number }} s */
export function random(s) {
	s.seed = (s.seed + 0x6d2b79f5) | 0;
	let t = Math.imul(s.seed ^ (s.seed >>> 15), 1 | s.seed);
	t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
	return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const die = (s, sides) => 1 + Math.floor(random(s) * sides);
export const roll = (s, [n, sides]) => {
	let sum = 0;
	for (let i = 0; i < n; i++) sum += die(s, sides);
	return sum;
};
export const dice = ([n, sides], plus = 0) => `${n}d${sides}${plus ? (plus > 0 ? `+${plus}` : plus) : ''}`;

// ---------------------------------------------------------------- people

/**
 * @typedef {object} Hero
 * @property {string} name
 * @property {string} cls
 * @property {Record<string, number>} stats
 * @property {number} level grows with every quest and boss
 * @property {number} hp
 * @property {number} mp
 * @property {{ id: string, up: number }} weapon
 * @property {{ id: string, up: number }} armor
 * @property {string[]} gear
 * @property {string[]} spells
 * @property {Record<string, number>} items
 * @property {number} gold
 * @property {boolean} [paddle] wields the Golden Paddle of Shenron
 * @property {{ name: string, buff: string }} [soda] drunk for the next fight (SODA_FIGHT)
 */

/** A new character. rolls: six d6 (not for the Bard). @returns {Hero} */
export function newHero(name, cls, rolls = [0, 0, 0, 0, 0, 0]) {
	const c = CLASSES[cls];
	const stats = Object.fromEntries(STATS.map((s, i) => [s, c.stats[s] + (c.noDice ? 0 : rolls[i])]));
	/** @type {Hero} */
	const h = { name, cls, stats, level: 0, hp: 0, mp: 0, weapon: { id: c.weapon, up: 0 }, armor: { id: c.armor, up: 0 }, gear: [], spells: [c.skill], items: { potion: 2 }, gold: 60 };
	const f = figures(h);
	return Object.assign(h, { hp: f.maxHp, mp: f.maxMp });
}

/** Everything that follows from the character: health, armor class, chances. @param {Hero} h */
export function figures(h) {
	const c = CLASSES[h.cls];
	const armor = ARMOR[h.armor.id];
	const weapon = WEAPONS[h.weapon.id];
	const stats = { ...h.stats };
	if (h.gear.includes('lipstick')) stats.charm = 20;
	stats.speed += (armor.speed ?? 0) + (h.gear.includes('mango') ? 4 : 0);
	const main = bonus(stats[c.uses]);
	return {
		stats,
		maxHp: Math.round(c.health + bonus(stats.constitution) * 4 + h.level * 9),
		maxMp: Math.round(c.mana + bonus(stats.intelligence) * 2 + h.level * 3),
		ac: armor.ac + h.armor.up + Math.max(-1, Math.min(3, bonus(stats.dexterity))),
		hit: 4 + main + h.weapon.up + Math.floor(h.level / 3),
		plus: main + h.weapon.up * 2 + Math.floor(h.level / 2),
		dice: weapon.dice,
		main,
		takes: armor.takes * (1 - h.armor.up * 0.05),
		burn: armor.burn ?? 1,
		speed: stats.speed,
	};
}

/** The companion: same level as the hero, plainer gear. low: the Bard's three friends. */
export function mateFor(cls, level, low = false) {
	const rolls = low ? [0, 0, 0, 0, 0, 0] : [3, 3, 3, 3, 3, 3];
	const h = newHero(MATES[cls].name, cls, rolls);
	h.level = low ? Math.floor(level / 2) : level;
	h.weapon.up = low ? 0 : Math.min(3, Math.floor(level / 3));
	const f = figures(h);
	return Object.assign(h, { hp: f.maxHp, mp: f.maxMp, low });
}
export const matesOf = (cls, level) => (CLASSES[cls].mate === 'all' ? Object.keys(MATES).map((m) => mateFor(m, level, true)) : [mateFor(CLASSES[cls].mate, level)]);

function fighter(h, id, player) {
	const f = figures(h);
	const soda = h.soda?.buff ?? '';
	const cola = soda === 'Olde Cola';
	return {
		id, name: h.name, side: 'us', player, cls: h.cls, hp: Math.min(h.hp, f.maxHp), maxHp: f.maxHp, mp: Math.min(h.mp, f.maxMp), maxMp: f.maxMp, ac: f.ac, hit: f.hit + (soda === 'Pep' ? 2 : soda === 'Fun Size' ? 1 : cola ? -2 : 0), plus: f.plus, dice: f.dice,
		main: f.main, dex: bonus(f.stats.dexterity), takes: f.takes * (soda === 'Toughness' ? 0.85 : 1), burn: f.burn, speed: f.speed, spells: [...h.spells], gear: [...h.gear], bursts: h.paddle ? 0 : (WEAPONS[h.weapon.id].bursts ?? 0), spread: h.paddle ? 0 : (WEAPONS[h.weapon.id].spread ?? 0), weapon: h.paddle ? ITEMS.paddle.name : WEAPONS[h.weapon.id].name, paddle: Boolean(h.paddle), weak: h.low ? 0.6 : 1, used: [], state: {}, ...(soda && { soda, boost: soda === 'Big Gulp' ? 1.15 : cola ? 0.85 : 1 }),
	};
}
/** k: how strong. More of it goes into the punches than into the health, so fights stay short. size: how many players. From three on there is more to hit, and one or two enemies hit more often instead of only harder. */
function monster(kind, n, k, many, size = 1, all = 1) {
	const m = FOES[kind];
	const health = Math.max(4, Math.round(m.health * (m.dragon ? 0.5 : m.boss ? 0.65 : 0.5) * k ** (m.dragon ? 0.8 : 0.45) * Math.max(1, size / 2)));
	return {
		id: `foe${n}`, kind, name: many ? `${m.name} ${many}` : m.name, side: 'them', hp: health, maxHp: health, ac: m.ac, hit: m.hit, dice: m.dice, power: k ** 1.1, speed: m.speed, hits: (m.hits ?? 1) + (all < 3 ? Math.max(0, size - 2) : 0), turns: 0, state: {},
	};
}

/** They have been through a few floors since you saw them. Together about as strong as you: the fight lasts long enough for Karl's plan about half of the time. */
function karlAndDonut(level) {
	const base = { ...fighter(mateFor('paladin', level), 'karl', false), spells: [], gear: [], weak: 1 };
	return [
		{ ...base, name: 'Karl', hp: 190, maxHp: 190, ac: 17, hit: 9, dice: [2, 6], plus: 3, weapon: 'bare feet', speed: 14 },
		{ ...base, id: 'donut', name: 'Donut', hp: 90, maxHp: 90, ac: 19, hit: 9, dice: [3, 6], plus: 0, weapon: 'two lasers', speed: 18, state: {} },
	];
}

/** The visitor's own Goat, once they are friends (src/lib/goat-pal.js). He does no damage himself: see goatTurn(). */
function goatPal(level) {
	const base = fighter(mateFor('paladin', level), 'goat', false);
	const hp = 40 + level * 8;
	return { ...base, name: 'The Goat', cls: 'goat', hp, maxHp: hp, mp: 0, maxMp: 0, ac: 14, takes: 1, speed: 15, spells: [], gear: [], weapon: 'horns', weak: 1, venom: 6 + level * 2 };
}

/** MacGiver, for hire in the Citadel (story/macgiver.js). The enemies are not tuned for him. */
function giver(level) {
	const base = fighter(mateFor('thief', level), 'giver', false);
	const hp = 55 + level * 8;
	return { ...base, name: 'MacGiver', cls: 'giver', hp, maxHp: hp, mp: 0, maxMp: 0, ac: 14, takes: 1, speed: 16, spells: [], gear: [], dice: [2, 8], weapon: 'a paper clip', weak: 1 };
}
const TOOLS = ['a soup ladle', 'half a chair', 'a wet towel', 'a jar of marbles', 'a door hinge on a string', 'a very hard cheese'];
/** How he gets everybody out, right before somebody dies. Another one each time. */
export const ESCAPES = [
	'“Nobody move,” says MacGiver. He bends a paper clip, and the ground opens. It was a trapdoor. It’s been a trapdoor the whole time, he says, you just have to know where to look.',
	'“Give me your gum,” says MacGiver. He sticks it to a stone, and the stone to a string, and swings it around his head, and it makes a sound like a much bigger monster. Everybody runs, and you run the other way.',
	'MacGiver wraps all of you in silver tape, with the shiny side out. “They can only see us from the front,” he says, and you walk off sideways. It works, and nobody ever finds out why.',
	'“Belts,” says MacGiver, and holds out his hand. Four seconds later you’re hanging from a tree, going up, and holding on to your pants.',
	'MacGiver takes the two batteries that he calls “the twins”, a fork and a wet sock, and says “don’t look”. You look. For the next hour everything is green, but you’re very far away.',
	'“This is going to smell,” says MacGiver, and lights half a candle under a piece of cheese. The enemies back off. You’d like to back off, too, and that’s the plan.',
	'MacGiver takes the wheel off a cart that nobody else had noticed, puts everybody on the rest of it, and kicks away a stone. The hill does the rest.',
	'“Hold this,” says MacGiver, and gives one of the enemies the end of a rope. Out of politeness, it holds it. By the time it asks what for, you’re gone.',
	'MacGiver takes off his jacket, and a coat hanger, and suddenly it’s a kite. “I’ve never tried it with this many people,” he says from up there.',
	'“I need ten seconds and an onion,” says MacGiver. You don’t have an onion. “Then I’ll need eleven seconds,” he says, and it takes him nine.',
];
/** Somebody is about to die, and he’s there: the blow never lands. Counts as running away. */
function escape(b, x) {
	b.over = 'ran';
	b.saved = true;
	x.hp = Math.max(1, x.hp);
	say(b, `That would have been the end of ${x.cls === 'giver' ? 'MacGiver' : players(b).length > 1 ? x.name : 'you'}.`, 'bad');
	say(b, ESCAPES[(b.edge.giver - 1) % ESCAPES.length], 'big');
	return 0;
}

// ---------------------------------------------------------------- echoes

/** Takes a share of the health of these, but never the last bit. */
const knock = (list, share) => list.forEach((x) => (x.hp = Math.max(1, Math.round(x.hp - x.maxHp * share))));
/** One of several goes down; a single one is only hurt. */
const drop = (b) => (b.them.length > 1 ? (b.them[b.them.length - 1].hp = 0) : knock(b.them, 0.3));
/**
 * Who joins an ambush because of a cheat code used on the site: once per game
 * each (story/echoes.js). The fight is not tuned for them, they are a present.
 */
export const ODD = {
	konami: { what: 'A fighter in white throws a fireball through the enemies, and bows.', t: 'Up, up, down, down... and a man in white pajamas steps out of thin air and yells “HADOUKEN!”, and a ball of blue fire goes straight through everybody who isn’t on your side. He bows and walks right out of the picture.', do: (b) => knock(b.them, 0.2) },
	iddqd: { what: 'It rains fire, mostly on the others.', t: 'The sky turns dark red, and then it’s raining fire. It’s raining on everybody, to be fair, but it’s raining a little more on them.', do: (b) => (knock(b.them, 0.2), knock(b.us, 0.05)) },
	iddt: { what: 'You saw the ambush on your map, and strike first.', first: true, t: 'You’d already seen them on your map: little red arrows, walking up and down behind a wall, very pleased with themselves. So you just come in from the other side.', do: () => {} },
	howdoyouturnthison: { what: 'A car drives over the enemies.', t: '“How do you turn this on?” somebody asks, and then a red car comes flying over the hill on two wheels, honks, drives straight through your enemies, and is never seen again.', do: (b) => knock(b.them, 0.25) },
	abacabb: { what: 'A finishing move, with a voice from above.', t: 'The sky goes dark. “ROUND ONE,” says a deep voice from nowhere in particular, and everybody stops and looks up. “FIGHT.”', do: (b) => (b.finisher = true) },
	kaioken: { what: 'Your power level is over 9000. You hit harder, and it hurts.', t: 'You crouch down and scream, and you keep screaming for way longer than anybody’s comfortable with, until your hair stands up, little stones are floating around you, and you’re basically one big blue flame. “It’s over nine thousand,” whispers one of the enemies, and crushes his glasses.', do: (b) => ((b.us[0].plus += 3), knock([b.us[0]], 0.08)) },
	bullettime: { what: 'The first round in slow motion: they miss more.', t: 'Everything gets slow and a little bit green. You bend over backwards, for no reason whatsoever, and it looks fantastic.', do: (b) => b.them.forEach((x) => (x.state.blind = 1)) },
	glurpglurp: { what: 'A giant foot comes down on one of them.', t: 'An orange hamster scurries across the road, stops, and looks up. A gigantic bare foot with a ring on one toe comes down out of the sky, and it misses the hamster.', do: drop },
	heyzoos: { what: 'He is the way. He has brought two Uzis.', t: 'Golden light pours down from above, and a man with a halo and sandals comes floating down in it with an Uzi in each hand. “I am the way,” he says, and then he shows them the way.', do: (b) => knock(b.them, 0.25) },
	ichooseyou: { what: 'You throw a small ball. What comes out of it is asleep.', t: 'There’s a little ball in your pocket, so you throw it, and in a flash of light out comes a very fat koala, fast asleep and snoring. It’s not very effective. But it’s so cute that nobody wants to be the one to start.', do: (b) => (b.them[0].state.stun = 1) },
	youshallnotpass: { what: 'A wizard on a bridge that is not there.', t: 'A wizard with stars all over his hat steps in front of you and slams his staff into the ground. “YOU CANNOT PASS!” he thunders. “We weren’t trying to,” says one of them, and they all have to stop and think about that for a second.', do: (b) => b.them.forEach((x, i) => i % 2 === 0 && (x.state.stun = 1)) },
	oss: { what: 'An armbar. One of them taps, and goes home.', t: 'Somebody in a white gi comes rolling out of the bushes, grabs one of them by the arm, and lies down with it. Tap, tap, tap. “Oss,” says the person in the gi, and then they shake hands, because manners matter.', do: drop },
};

// ---------------------------------------------------------------- a battle

/**
 * @param {{ hero: Hero, others?: Hero[], mates?: Hero[], fight: string, quests?: number, deeds?: number, seed: number, k?: number, edge?: Record<string, any>, extras?: Record<string, any> }} o
 *   fight: an id from FIGHTS or AMBUSHES. edge: what earlier choices bring
 *   (first, surprised, dark: your side can't see for the first rounds, health: 0.75, noSpecial, less: [kinds not there], donut, held, charge: your friends
 *   hit better; goat: the visitor's Goat comes along; giver: MacGiver does, too, and how often he has saved you, plus one; phone: there is a brick phone to throw; immortal: no blow can finish a player, 'once': the first deadly one doesn't; for the dragon: karl: he and Donut fall in, grudge: she goes for you, gentle: turns with weaker fire, grounded, tired).
 */
export function startBattle({ hero, others = [], mates = others.length ? [] : matesOf(hero.cls, hero.level), fight, quests = 0, deeds = quests, seed, k, edge = {} }) {
	const f = FIGHTS[fight] ?? AMBUSHES.find((a) => a.id === fight);
	const kinds = f.foes.filter((x, i) => !(edge.less ?? []).includes(x) || f.foes.indexOf(x) !== i);
	const more = f.alone ? [] : others;
	const scale = k ?? tune(hero, fight, quests, { edge, deeds, others: more, mates });
	// Fists only means no paddle either.
	const hands = (h) => (f.brawl && h.paddle ? { ...h, paddle: false } : h);
	const size = 1 + more.length;
	const b = {
		fight, seed, round: 1, over: '', turn: 0, order: /** @type {string[]} */ ([]), edge,
		us: [fighter(hands(hero), 'you', true), ...more.map((h) => ({ ...fighter(hands(h), `you${h.seat}`, true), items: { ...h.items } })), ...(f.alone ? [] : mates).map((m, i) => fighter(hands(m), `mate${i}`, false))],
		them: kinds.map((x, i) => monster(x, i, scale, kinds.filter((y) => y === x).length > 1 ? kinds.slice(0, i + 1).filter((y) => y === x).length : 0, size, kinds.length)),
		items: { ...hero.items }, brawl: Boolean(f.brawl), phoned: false, news: /** @type {News[]} */ ([]), start: '', tamed: false, finisher: false, broke: false,
	};
	// Several players: everybody has a bag. One: it is b.items, as in older saved games.
	if (others.length) Object.assign(b.us[0], { items: b.items });
	if (edge.health) b.them[0].hp = Math.round(b.them[0].hp * edge.health);
	if (edge.donut) {
		b.them[0].hp = Math.round(b.them[0].hp / 2);
		say(b, 'Donut steps forward, and two lasers come out of her eyes, and half of the dragon’s health goes wherever health goes. Then she’s back behind you, washing a paw, as if nothing had happened.', 'good');
	}
	if (edge.karl) {
		b.us.push(...karlAndDonut(hero.level));
		say(b, 'A door opens in the empty air, and behind it is a flight of stairs, and down the stairs, on his back, comes a large man with long brown hair, a sleeveless black jacket and still no shoes. On his chest, riding him like a sled, sits a fluffy light brown and black cat wearing a tiara and black sunglasses. “I TOLD you they were glowing,” says Karl. Donut looks at you over the top of the sunglasses. “Still adequate, I see,” she says. “Is that a DRAGON?”', 'big');
	}
	if (edge.goat && !f.alone) b.us.push(goatPal(hero.level));
	// Nobody on your side sees anything until their eyes get used to it.
	if (edge.dark) b.us.forEach((x) => (x.state.blind = 5));
	if (edge.giver && !f.alone) b.us.push(giver(hero.level));
	if (edge.held) b.them[0].state.stun = 1;
	if (edge.grounded) b.them[0].ac -= 2;
	if (edge.tired) b.them[0].power *= 0.93;
	if (edge.charge) b.us.forEach((x) => x.id !== 'you' && (x.hit += 2));
	if (FOES[b.them[0].kind].dragon && !edge.grounded) b.them[0].state.air = true;
	if (edge.odd) {
		say(b, ODD[edge.odd].t, 'big');
		ODD[edge.odd].do(b);
	}
	b.us.filter((x) => x.soda).forEach((x) => fizz(b, x, x.id === 'you' ? hero : more.find((h) => `you${h.seat}` === x.id)));
	const soda = (s) => b.us.some((x) => x.soda === s);
	const surprised = edge.surprised && !soda('Sharp Eyes');
	if (edge.surprised && !surprised) say(b, 'They were going to surprise you. You saw them coming from a mile away.', 'good');
	// Initiative: d20 plus the speed bonus.
	const count = (x) => (edge.first && x.side === 'us' ? 50 : 0) + (surprised && x.side === 'them' ? 50 : 0) + (FOES[x.kind]?.fumbles ? 100 : 0) + (x.soda === 'Reflexes' ? 200 : x.soda === 'Olde Cola' ? -200 : 0);
	const starts = [...b.us, ...b.them].map((x) => {
		const d = die(b, 20) + bonus(x.speed);
		return /** @type {const} */ ([d + count(x), x.id, x.name, d]);
	}).sort((x, y) => y[0] - x[0]);
	b.order = starts.map((s) => s[1]);
	say(b, `Initiative: ${starts.map((s) => `${s[2]} ${s[3]}`).join(', ')}.`, 'dim');
	b.start = JSON.stringify({ us: b.us, them: b.them, items: b.items });
	play(b);
	return b;
}
/** @typedef {{ t: string, c?: 'good'|'bad'|'dim'|'big' }} News */
/** @typedef {ReturnType<typeof startBattle>} Battle */

const say = (b, t, c) => void b.news.push({ t, c });
const alive = (list) => list.filter((x) => x.hp > 0);
const bag = (b, x) => x.items ?? b.items;
const players = (b) => b.us.filter((x) => x.player);
/** The player whose turn it is. */
export const now = (b) => b.us.find((x) => x.player && x.id === b.order[b.turn]) ?? b.us[0];
/** "You", or the name when several people are playing. */
const you_ = (b, x) => (players(b).length > 1 ? x.name : 'You');
const who = (b, id) => [...b.us, ...b.them].find((x) => x.id === id);
const pick = (b, list) => list[Math.floor(random(b) * list.length)];

/** "a Moxie", "an Olde Cola", "peanuts and tangerines". */
export const aSoda = (/** @type {string} */ name) => (/^(Peanuts|Fun-size)/.test(name) ? name[0].toLowerCase() + name.slice(1) : `${/^[AEIOU]/.test(name) ? 'an' : 'a'} ${name}`);
/** What a soda does as the fight starts. The rest is in fighter(), hurt() and foeTurn(). */
function fizz(b, x, h) {
	say(b, `${you_(b, x)} had ${aSoda(h.soda.name)} before this. ${x.soda === 'Olde Cola' ? 'Why?' : `${x.soda}!`}`, x.soda === 'Olde Cola' ? 'bad' : 'good');
	if (x.soda === 'Refresh') x.mp = Math.min(x.maxMp, x.mp + Math.round(x.maxMp * 0.3));
	else if (x.soda === 'Good Health') heal(x, Math.round(x.maxHp * 0.3));
	else if (x.soda === 'Sharp Eyes') x.state.inspired = 1;
	else if (x.soda === 'Olde Cola') x.state.stomach = 3;
	else if (x.soda === 'Big Burp') {
		const small = alive(b.them).sort((p, q) => p.hp - q.hp)[0];
		small.state.stun = (small.state.stun ?? 0) + 1;
		say(b, `BUUUUURP. ${small.name} needs a moment.`, 'big');
	}
}

/** Damage that arrives. */
function hurt(b, x, amount, { fire = false, from = '' } = {}) {
	// Everybody has just left (escape()).
	if (b.over === 'ran') return 0;
	if (x.state.safe && x.side === 'us') return say(b, `It goes right through ${x.name}, and hurts nothing.`, 'good'), 0;
	let n = amount;
	if (x.side === 'us') {
		n *= x.takes * (fire ? x.burn : 1) * (x.state.aura ? 0.5 : 1) * (x.state.guard ? 0.5 : 1);
		n = Math.max(1, Math.round(n));
	} else n = Math.max(1, Math.round(n));
	// Somebody who always gets away cannot be killed: finish() sends him off.
	// The dragon's first wish: nothing can finish you. The last dragon breaks it.
	const spared = Boolean(x.player && b.edge.immortal && x.hp > 0 && x.hp - n < 1 && !b.broke);
	if (x.side === 'us' && !spared && x.hp > 0 && x.hp - n < 1 && (x.player || x.cls === 'giver') && alive(b.us).some((y) => y.cls === 'giver')) return escape(b, x);
	x.hp = Math.max(spared || (x.side === 'them' && FOES[x.kind].leaves) ? 1 : 0, x.hp - n);
	if (from) say(b, `${from} ${n} damage${x.side === 'them' ? '' : ` (${x.name}: ${x.hp} left)`}.`, x.side === 'us' ? 'bad' : undefined);
	if (spared && b.edge.immortal === 'once') {
		b.broke = true;
		say(b, `That was the end of ${x.name}. Then something green flickers, and it wasn’t. The wish takes the blow, and breaks like a plate. It won’t work twice.`, 'big');
	} else if (spared) say(b, `${x.name} should be dead. A wish is a wish.`, 'good');
	if (!x.hp) fall(b, x);
	else if (x.soda === 'Second Wind' && x.hp < x.maxHp / 4 && !x.used.includes('wind')) {
		x.used.push('wind');
		say(b, `The soda kicks in: a second wind. ${x.name}: +${heal(x, Math.round(x.maxHp / 4))} health.`, 'good');
	}
	return n;
}
function fall(b, x) {
	if (x.side === 'them') say(b, `${x.name} goes down.`, 'good');
	else if (!x.player || players(b).length > 1) say(b, `${x.name} is out cold.`, 'bad');
}
const heal = (x, n) => {
	const was = x.hp;
	x.hp = Math.min(x.maxHp, x.hp + n);
	return x.hp - was;
};

/** A d20 to hit. better, worse: two dice, take the higher or the lower one. */
function toHit(b, plus, ac, better, worse) {
	const one = die(b, 20);
	const two = better !== worse ? die(b, 20) : one;
	const d = better && !worse ? Math.max(one, two) : worse && !better ? Math.min(one, two) : one;
	return { d, hit: d === 20 || (d !== 1 && d + plus >= ac), crit: d === 20 };
}

function strike(b, x, target, { extra = null, label = '', undead = false } = {}) {
	if (!target || target.hp <= 0) return;
	const r = toHit(b, x.hit, target.ac, Boolean(x.state.inspired || (x.gear.includes('cloak') && !x.state.struck)), Boolean(x.state.blind));
	x.state.struck = true;
	const doing = `${x.name}${label ? ` (${label})` : ''} rolls ${r.d}+${x.hit} against ${target.ac}`;
	if (x.bursts && r.d <= x.bursts) {
		say(b, `${doing}: the ${x.weapon} explodes.`, 'bad');
		hurt(b, x, roll(b, [2, 10]), { fire: true, from: 'It costs' });
		return;
	}
	if (!r.hit) return say(b, `${doing}: a miss.`, 'dim');
	const twice = r.crit ? 2 : 1;
	let n = roll(b, [x.dice[0] * twice, x.dice[1]]) + x.plus;
	if (extra) n += roll(b, [extra[0] * twice, extra[1]]) * (undead && FOES[target.kind]?.undead ? 1.5 : 1);
	if (x.paddle) n *= 2;
	n *= x.boost ?? 1;
	hurt(b, target, Math.max(1, n * x.weak), { from: `${doing}: ${r.crit ? 'CRITICAL HIT, ' : 'a hit,'}` });
}

/** The number an enemy has to roll to duck: harder for them, the better you hit. */
const duck = (x) => 5 + x.hit;
/** The Boomstick: no roll to hit. It hits the target and whoever stands next to it, up to x.spread, and the damage is divided evenly. Each of them rolls d20 + speed, and takes half of its part if it ducks. */
function blast(b, x, target) {
	const foes = alive(b.them);
	const hit = [target, ...foes.filter((t) => t !== target)].slice(0, x.spread);
	// What makes a hit easier for others makes ducking harder here: two dice, and the lower one counts.
	const caught = Boolean(x.state.inspired || (x.gear.includes('cloak') && !x.state.struck)) && !x.state.blind;
	// Somebody who can’t see shoots next to it: they duck more easily.
	const lucky = Boolean(x.state.blind) && !x.state.inspired;
	x.state.struck = true;
	const all = Math.max(hit.length, Math.round((roll(b, x.dice) + x.plus) * (x.boost ?? 1) * x.weak));
	const part = all / hit.length;
	say(b, `The ${x.weapon} goes off: ${all} damage${hit.length > 1 ? `, divided between ${hit.length} enemies` : ''}. ${hit.length > 1 ? 'Each of them has' : `${target.name} has`} to roll ${duck(x)} to duck.`);
	for (const t of hit) {
		const d = caught ? Math.min(die(b, 20), die(b, 20)) : lucky ? Math.max(die(b, 20), die(b, 20)) : die(b, 20);
		const plus = bonus(FOES[t.kind].speed);
		const ducks = d + plus >= duck(x);
		hurt(b, t, ducks ? part / 2 : part, { from: `${t.name} rolls ${d}${plus < 0 ? '' : '+'}${plus} and ${ducks ? 'ducks: half,' : 'gets hit:'}` });
	}
}

/** The dragon has to fight on the ground: easier to hit. */
function land(b, x) {
	if (!x.state.air) return;
	x.state.air = false;
	x.ac -= 2;
}

/** What comes along with every attack: Mango, the shoulder laser. */
function sidekicks(b, x) {
	const next = () => alive(b.them)[0];
	if (x.gear.includes('mango') && next()) hurt(b, next(), roll(b, [3, 12]) + 4, { from: 'Mango jumps in:' });
}
function laser(b, x) {
	const t = alive(b.them)[0];
	if (x.gear.includes('laser') && t) hurt(b, t, roll(b, WEAPONS.shotgun.dice), { from: 'The shoulder laser fires:' });
}

// ---------------------------------------------------------------- the player

/** Who can get this item now: everybody on your side who is standing, and for the phoenix feather everybody who is not. The one whose turn it is comes first. */
export const friends = (b, item) => {
	const list = b.us.filter((x) => !x.id.startsWith('delta') && (ITEMS[item]?.back ? x.hp <= 0 && !x.used.includes('back') : x.hp > 0));
	return list.sort((x, y) => Number(y === now(b)) - Number(x === now(b)));
};
/** How somebody is doing, for that choice. @param {any} x */
export const condition = (x) => [`${x.hp}/${x.maxHp} health`, x.maxMp && `${x.mp}/${x.maxMp} magic`, x.state.poison && 'poisoned', x.state.blind && 'can’t see', x.state.stomach && 'stomach ache'].filter(Boolean).join(', ');

/**
 * What the player can do now. off: why not.
 * @param {Battle} b @returns {{ id: string, label: string, note?: string, off?: string, aim?: boolean, kinds?: Record<string, string>, friend?: boolean }[]}
 *   friend: pick one of your own (friends() says who).
 */
export function actions(b) {
	const you = now(b);
	const stuck = b.them.some((x) => FOES[x.kind].boss) ? 'not from this one' : undefined;
	/** @type {ReturnType<typeof actions>} */
	const list = [{ id: 'attack', label: `Attack with ${you.weapon}`, note: `${dice(you.dice, you.plus)}${you.paddle ? ', twice as hard' : ''}${you.spread ? `, divided between up to ${you.spread} enemies. Each one rolls ${duck(you)} to duck` : ''}`, aim: true }];
	for (const s of you.spells) {
		const q = SPELLS[s];
		const off = b.brawl && s !== 'voice' ? 'fists only' : you.mp < q.mana ? 'not enough magic' : q.once && you.used.includes(s) ? 'used' : undefined;
		list.push({ id: `spell:${s}`, label: q.name, note: `${q.mana} magic. ${q.note}`, off, aim: ['backstab', 'smite', 'ice'].includes(s), kinds: s === 'ice' ? ICE : undefined });
	}
	for (const [i, n] of Object.entries(bag(b, you))) {
		const q = ITEMS[i];
		if (!n || !q || q.wield || q.pack || q.carry || b.brawl) continue;
		if (q.aid) {
			list.push({ id: `item:${i}`, label: `${q.name} (${n})`, note: q.note, off: q.back && !friends(b, i).length ? 'nobody to bring back' : undefined, friend: true });
			continue;
		}
		if (i === 'smoke') {
			list.push({ id: 'item:smoke', label: `${q.name} (${n})`, note: q.note, off: stuck });
			continue;
		}
		list.push({ id: `item:${i}`, label: `${ITEMS[i].name} (${n})`, note: ITEMS[i].note, aim: i === 'vial' || Boolean(q.foe), kinds: i === 'vial' ? { drink: 'Drink it', throw: 'Throw it at an enemy' } : undefined });
	}
	if (b.edge.phone && !b.brawl) list.push({ id: 'phone', label: 'Throw the brick phone', note: `${dice(PHONE.dice)}, never misses, and whoever it hits loses a turn. Once a fight.`, off: b.phoned ? 'you’re still looking for it' : undefined, aim: true });
	if (b.them[0].state.air && b.them[0].hp > 0) list.push({ id: 'jump', label: 'Wait for her to dive, and jump on', note: `dexterity: d20${you.dex < 0 ? '' : '+'}${you.dex} against 17. Forces her down: easier to hit, and she loses a turn.` });
	list.push({ id: 'defend', label: 'Defend', note: 'Half damage until your next turn, and a little magic back.' });
	list.push({ id: 'run', label: 'Run', note: `d20 + speed against theirs${stuck ? '' : '.'}`, off: stuck });
	return list;
}

/**
 * The player's turn, then everybody else's until it is the player's turn again.
 * @param {Battle} b @param {{ id: string, target?: string, kind?: string }} a @returns {News[]}
 */
export function act(b, a) {
	b.news = [];
	if (b.over) return b.news;
	const you = now(b);
	const You = you_(b, you);
	const s = You === 'You' ? '' : 's';
	const target = alive(b.them).find((x) => x.id === a.target) ?? alive(b.them)[0];
	you.state.guard = false;
	const [what, id] = a.id.split(':');
	if (what === 'attack') {
		if (you.spread) blast(b, you, target);
		else strike(b, you, target);
		sidekicks(b, you);
	} else if (what === 'spell') cast(b, you, id, target, a.kind);
	else if (what === 'item') {
		use(b, you, id, target, a.kind, a.target);
		if (b.over) return b.news;
	}
	else if (what === 'defend') {
		you.state.guard = true;
		you.mp = Math.min(you.maxMp, you.mp + 4);
		say(b, s ? `${You} ducks, and takes a breath.` : 'You raise your guard and catch your breath.');
	} else if (what === 'phone' && b.edge.phone && !b.phoned) {
		b.phoned = true;
		hurt(b, target, roll(b, PHONE.dice), { from: `${You} throw${s} the brick phone. It hits ${target.name} right between the eyes:` });
		if (target.hp > 0) {
			const big = FOES[target.kind].dragon;
			if (!big) target.state.stun = (target.state.stun ?? 0) + 1;
			say(b, big ? '“Ow,” says the dragon. She’s more offended than anything else.' : `${target.name} sees little birds, and loses a turn. The phone doesn’t have a scratch.`, big ? undefined : 'good');
		}
	} else if (what === 'jump' && b.them[0].state.air) {
		const d = die(b, 20);
		if (d === 20 || d + you.dex >= 17) {
			land(b, b.them[0]);
			b.them[0].state.stun = 1;
			say(b, s ? `${You} rolls ${d}+${you.dex}. She dives, ${You} jumps, and suddenly ${You} is riding a dragon. She doesn’t like it. They both come down.` : `You roll ${d}+${you.dex}. She dives, you jump, and suddenly you’re riding a dragon. She doesn’t like it. You both come down.`, 'big');
		} else hurt(b, you, roll(b, [2, 8]), { from: s ? `${You} rolls ${d}+${you.dex}. She dives, ${You} jumps, and there is no dragon there. The mountain costs` : `You roll ${d}+${you.dex}. She dives, you jump, and there is no dragon there. The mountain costs` });
	} else if (what === 'run') {
		const fast = Math.max(...alive(b.them).map((x) => bonus(x.speed)));
		const d = die(b, 20);
		if (d + bonus(you.speed) >= 9 + fast) {
			say(b, s ? `${You} rolls ${d}+${bonus(you.speed)}, and yells “RUN!” It isn’t brave. It works.` : `You roll ${d}+${bonus(you.speed)}, and run. It isn’t brave. It works.`);
			b.over = 'ran';
			return b.news;
		}
		say(b, `${You} roll${s} ${d}+${bonus(you.speed)}, and run${s} into a tree.`, 'bad');
	}
	laser(b, you);
	finish(b);
	if (!b.over) {
		b.turn += 1;
		play(b);
	}
	return b.news;
}

function cast(b, x, id, target, kind) {
	const q = SPELLS[id];
	if (!q || x.mp < q.mana) return say(b, 'Nothing happens.', 'dim');
	x.mp -= q.mana;
	if (q.once) x.used.push(id);
	const foes = alive(b.them);
	// Dragons shrug off most magic.
	const magic = (t, n) => hurt(b, t, n * x.weak * (x.paddle ? 2 : 1) * (x.boost ?? 1) * (FOES[t.kind].dragon ? 0.7 : 1), { from: `${t.name}:` });
	if (id === 'backstab') strike(b, x, target, { extra: [3, 8], label: q.name });
	else if (id === 'smite') strike(b, x, target, { extra: [2, 10], label: q.name, undead: true });
	else if (id === 'prayer' || id === 'greatheal') {
		const low = alive(b.us).sort((p, r) => p.hp / p.maxHp - r.hp / r.maxHp)[0];
		const n = heal(low, id === 'prayer' ? Math.round((roll(b, [3, 8]) + x.main) * x.weak) : Math.round(low.maxHp / 2));
		say(b, `${x.name} casts ${q.name}: ${low.name} gets ${n} health back.`, 'good');
	} else if (id === 'fireball') {
		say(b, `${x.name} casts Fireball.`);
		foes.forEach((t) => magic(t, roll(b, [3, 8]) + x.main));
	} else if (id === 'ballad') {
		say(b, `${x.name} hits the high note. Somewhere, a fan starts to blow.`);
		foes.forEach((t) => magic(t, roll(b, [2, 10]) + x.main));
		b.us.forEach((m) => (m.state.inspired = 2));
	} else if (id === 'voice') {
		say(b, '“Your mother was a hamster,” says a voice that isn’t yours. The enemies look at each other.');
		for (const t of foes) {
			// Bosses have heard better puppets.
			if (random(b) < (FOES[t.kind].boss ? 0.5 : 0.75)) (t.state.confused = 1), (t.state.loud = x.paddle ? 2 : 1); // the paddle makes the voice louder
			else say(b, `${t.name} saw your lips move.`, 'dim');
		}
	} else if (id === 'ice') {
		if (kind === 'wall') foes.forEach((t, i) => i % 2 === 0 && (t.state.stun = 2)), say(b, 'A wall of ice grows out of the ground.');
		else if (kind === 'snow') foes.forEach((t) => (t.state.blind = 3)), say(b, 'Snow falls, thick and sideways.');
		else if (kind === 'freeze' && foes.some((t) => FOES[t.kind].water)) foes.forEach((t) => FOES[t.kind].water && (t.state.stun = 2)), say(b, 'The water freezes. So does whatever was in it.', 'good');
		else {
			say(b, 'Spikes of ice fly.');
			magic(target, roll(b, [4, 8]) + x.main);
		}
	} else if (id === 'aura') {
		b.us.forEach((m) => (m.state.aura = true));
		say(b, 'A yellow glow surrounds you. It isn’t flattering, but it halves all damage.', 'good');
	} else if (id === 'rewind') {
		const was = JSON.parse(b.start);
		const used = [...x.used];
		const mp = x.mp;
		Object.assign(b, { us: was.us, them: was.them, items: was.us[0].items ?? was.items });
		Object.assign(b.us.find((y) => y.id === x.id), { used, mp });
		// Whoever came in later is gone again (they stand at the end of the order).
		b.order = b.order.filter((id) => [...b.us, ...b.them].some((y) => y.id === id));
		say(b, 'Everything runs backwards for a minute. The fight has just begun. Only ' + (players(b).length > 1 ? `${x.name} remembers.` : 'you remember.'), 'good');
	}
}

/** One of yours gets it: health, magic, a cure, or a second chance. */
function aid(b, x, y, id) {
	const item = ITEMS[id];
	const own = x === y;
	const Y = own ? you_(b, x) : y.name;
	if (item.back) return raise(b, y, own ? '' : `${you_(b, x)} hold${players(b).length > 1 ? 's' : ''} the feather under ${y.name}’s nose.`);
	const was = (item.cures ?? []).filter((c) => y.state[c]);
	for (const c of item.cures ?? []) (y.state[c] = 0), (y.state[`no${c}`] = true);
	const h = heal(y, item.heal ?? 0);
	const m = Math.min(y.maxMp - y.mp, item.mana ?? 0);
	y.mp += m;
	if (y.cls === 'goat' && item.mana) {
		y.state.wired = true;
		return say(b, `The Goat drinks the ${item.name} in one go, and then he eats the ${id === 'soda' ? 'can' : 'rest of it'}. He looks at you as if this was the first sensible thing you’ve ever done. Next time it’s his turn, he does two things at once.`, 'good');
	}
	const back = [h && `${h} health`, m && `${m} magic`].filter(Boolean).join(' and ');
	const cured = { poison: 'the poison is gone', stomach: 'the stomach ache is gone', blind: own && Y === 'You' ? 'you can see again' : `${y.name} can see again` };
	const better = was.map((c) => cured[c]).join(', and ');
	say(b, `${item.name}${own && Y === 'You' ? '' : ` for ${y.name}`}: ${[better, back && `${back} back`].filter(Boolean).join(', ') || (item.cures ? 'just in case' : 'nothing back')}.`, 'good');
	if (y.cls === 'goat' && item.heal) say(b, 'He keeps the bottle. It’s his now, and it’s delicious.', 'dim');
}
/** The phoenix feather: 1 health, and that’s all. Once per person and fight. */
function raise(b, y, how) {
	y.hp = 1;
	y.used.push('back');
	y.state = { ...(y.state.leaves && { leaves: y.state.leaves }) };
	say(b, `${how ? `${how} ` : ''}It goes up in a little flame, somebody sneezes, and ${y.player && players(b).length === 1 ? 'you’re' : `${y.name} is`} back from the dead. With 1 health.`, 'big');
}

/** Something thrown at one enemy. Whoever already had a turn this round has it for one more, or it would be over before it did anything. */
function throwAt(b, id, target) {
	const item = ITEMS[id];
	const m = FOES[target.kind];
	if (m.unbeatable) return say(b, `“Shh,” says ${target.name}, and catches it.`, 'dim');
	const late = b.order.indexOf(target.id) < b.turn ? 1 : 0;
	target.state[item.foe] = Math.max(target.state[item.foe] ?? 0, (m.dragon ? item.dragon : m.boss ? item.bosses : item.turns) + (item.foe === 'sick' ? 0 : late));
	if (id === 'flask') {
		target.state.venom = Math.max(target.state.venom ?? 0, 6, Math.round(target.maxHp * 0.06));
		target.state.flask = true;
	}
	if (id === 'glue') target.state.glue = true;
	say(b, { flask: `The flask breaks on ${target.name}. It smells of almonds and regret.`, sand: `“Pocket sand!” ${target.name} gets it right in the eyes.`, glue: `The glue goes all over the floor, and ${target.name} walks right into it.` }[id], 'good');
}

function use(b, x, id, target, kind, friend) {
	const item = ITEMS[id];
	const mine = bag(b, x);
	if (!mine[id]) return say(b, 'You look for it in your bag. It isn’t there.', 'dim');
	if (item.aid) {
		const all = friends(b, id);
		const y = all.find((f) => f.id === friend) ?? all[0];
		if (!y) return say(b, 'Everybody is still alive. You put the feather away again.', 'dim');
		mine[id] -= 1;
		return aid(b, x, y, id);
	}
	if (id === 'smoke' && b.them.some((t) => FOES[t.kind].boss)) return say(b, 'Not from this one.', 'dim');
	mine[id] -= 1;
	if (item.foe) throwAt(b, id, target);
	else if (id === 'smoke') {
		say(b, 'You throw the smoke bomb on the floor. POOF. When the smoke is gone, so are you. You can still hear them coughing from the next valley.', 'big');
		b.over = 'ran';
	} else if (id === 'growler') {
		say(b, 'You throw the boom growler and walk away, and you don’t look back, because cool people don’t look at explosions.', 'big');
		alive(b.them).forEach((t) => hurt(b, t, roll(b, item.blast), { from: `${t.name}:` }));
	} else if (id === 'vial') {
		if (kind === 'drink') {
			x.state.safe = b.them.some((t) => FOES[t.kind].dragon) ? 3 : 50;
			say(b, x.state.safe === 3 ? 'It tastes like batteries. Nothing can hurt you, though her breath is already eating the magic away.' : 'It tastes like batteries. Nothing can hurt you for five minutes.', 'good');
		} else {
			hurt(b, target, target.maxHp * 0.3, { from: `The vial breaks on ${target.name}:` });
			target.state.acid = true;
		}
	} else if (id === 'delta') {
		b.us.push(...[1, 2, 3, 4].map((n) => ({ ...fighter(mateFor('thief', 0), `delta${n}`, false), name: `Operator ${n}`, hp: 14, maxHp: 14, hit: 9, dice: [3, 8], plus: 4, spells: [], gear: [], state: { leaves: 3 } })));
		b.order.push('delta1', 'delta2', 'delta3', 'delta4');
		say(b, 'You blow the whistle. Four people who were never here arrive. One of them has a red beard, and his roundhouse kick gets there before he does.', 'big');
	} else if (id === 'grenade') {
		const rabbit = b.them.find((t) => t.kind === 'rabbit');
		say(b, '“One... two... five!” “Three, sir.” “Three!”', 'big');
		if (rabbit) (rabbit.hp = 0), fall(b, rabbit);
		else alive(b.them).forEach((t) => hurt(b, t, roll(b, [6, 12]), { from: `${t.name}:` }));
	} else say(b, `${item.name}. Nothing happens.`, 'dim');
}

// ---------------------------------------------------------------- the others

/** Plays turns until the player's, or the end. @param {Battle} b */
function play(b) {
	for (let safety = 0; safety < 400 && !b.over; safety++) {
		if (b.turn >= b.order.length) {
			b.turn = 0;
			b.round += 1;
			endRound(b);
			if (b.over) return;
		}
		const x = who(b, b.order[b.turn]);
		if (x && x.hp > 0) {
			if (x.player) return;
			if (x.side === 'us') helper(b, x);
			else foeTurn(b, x);
			finish(b);
			if (b.over) return;
		}
		b.turn += 1;
	}
}

function endRound(b) {
	for (const t of alive(b.them)) if (t.state.acid) hurt(b, t, 50, { from: `The blood eats into ${t.name}:` });
	for (const t of alive(b.them)) {
		if (!t.state.sick) continue;
		t.state.sick -= 1;
		hurt(b, t, t.state.venom, { from: t.state.flask ? `The poison works on ${t.name}:` : `${t.name} is still green from that burp:` });
	}
	for (const x of [...b.us, ...b.them]) for (const s of ['inspired', 'blind', 'safe', 'slow']) if (x.state[s] > 0) x.state[s] -= 1;
	for (const x of alive(b.us)) {
		if (x.state.poison) {
			x.state.poison -= 1;
			hurt(b, x, Math.max(4, Math.round(x.maxHp * 0.05)), { from: `Poison: ${x.name} takes` });
		}
		if (x.state.stomach) {
			x.state.stomach -= 1;
			hurt(b, x, 4, { from: `The Olde Cola isn’t done with ${x.name}:` });
		}
		if (x.state.leaves && --x.state.leaves === 0) x.hp = 0;
	}
	b.us = b.us.filter((x) => !x.id.startsWith('delta') || x.hp > 0);
	finish(b);
}

/** Karl's plan: when the hero is nearly dead, or would be. It always works. */
function karlsPlan(b) {
	const she = b.them[0];
	players(b).forEach((x) => (x.hp = Math.max(1, x.hp)));
	land(b, she);
	b.over = 'won';
	b.tamed = true;
	say(b, '“I HAVE A PLAN!” screams Karl. He thinks. “A FEW, ACTUALLY!”', 'big');
	say(b, 'He straps a long curved basket to his arm. It’s a xistera. Nobody asks. Out of his bag he takes a jug with a label on it: KRA(CKED-OUT) KAREN’S METH JUICE. MAY CONTAIN KAREN. He takes three steps, and turns, and throws.');
	say(b, 'The jug goes into the dragon’s mouth at two hundred kilometers an hour. She swallows. Every one of her pupils changes size, and there are only two. She comes down on the ice like a dropped piano, and lies there, high as a kite, and looks at her own foot. “I have so many TOES,” says the dragon.', 'good');
	say(b, '“NOW, Donut!” The cat runs up the long black nose with something pink in her teeth. “I found this one under the counter,” she says, “and I was SAVING it.” And she shoves the biscuit in, all the way up to her shoulder.');
	say(b, 'The dragon chews. It gets very quiet. Then, slowly, the end of her tail begins to wag, and takes a piece of the mountain with it.', 'big');
}

/** The last player is down, but a friend is still standing, and there is a phoenix feather in the bag. */
function lastFeather(b) {
	const helper = alive(b.us).find((x) => !x.id.startsWith('delta'));
	const x = players(b).find((y) => !y.used.includes('back') && players(b).some((z) => bag(b, z).feather > 0));
	if (!helper || !x || b.brawl) return;
	bag(b, players(b).find((z) => bag(b, z).feather > 0)).feather -= 1;
	raise(b, x, helper.cls === 'goat' ? 'You’re gone. The Goat goes through your bag, and finds the phoenix feather, and tries to eat it, and drops it on your nose.' : `That was it. Then ${helper.name} goes through your bag, finds the phoenix feather, and holds it under your nose.`);
}

const sum = (list, k) => list.reduce((n, x) => n + x[k], 0);
function finish(b) {
	if (b.over) return;
	const boss = b.them[0];
	if (b.edge.karl && boss.hp > 0 && sum(players(b), 'hp') <= sum(players(b), 'maxHp') * 0.25) return karlsPlan(b);
	if (FOES[boss.kind].leaves && boss.hp > 0 && boss.hp <= boss.maxHp * FOES[boss.kind].leaves) {
		say(b, '“We won. Everybody is saying it. Big win.” He gets into a golf cart and leaves. His people run after it.', 'big');
		b.them.forEach((t) => (t.hp = 0));
	}
	if (!alive(players(b)).length) lastFeather(b);
	if (!alive(players(b)).length) b.over = 'lost';
	else if (!alive(b.them).length) b.over = 'won';
	if (b.over === 'won' && b.finisher) say(b, '“FINISH THEM!” says the voice. You have no idea how, so you bend down and give one of them a little teddy bear. “That’s not what I meant,” says the voice, a little disappointed.', 'big');
}

/** What the Goat does to them. turns: for how long, bosses: them, too (they shake it off sooner). */
const PRANKS = {
	confused: { turns: 2, bosses: 1, t: (n) => `The Goat stares at ${n}. He doesn’t blink. ${n} isn’t sure about anything anymore.` },
	blind: { turns: 3, bosses: 2, t: (n) => `The Goat spits soda, and hits ${n} in both eyes.` },
	slow: { turns: 3, bosses: 2, t: (n) => `The Goat chews on one of ${n}’s boots, and he isn’t giving it back.` },
	sick: { turns: 3, bosses: 2, t: (n) => `The Goat burps at ${n}. You can see it travel. ${n} turns green.` },
};
/** The Goat hurts nobody. He just makes everything harder for them. */
function goatTurn(b, x) {
	const foes = alive(b.them);
	if (!foes.length) return;
	const target = [...foes].sort((p, q) => q.hp - p.hp)[0];
	const m = FOES[target.kind];
	if (m.unbeatable) return say(b, `“Shh,” says ${target.name}. The Goat goes very quiet, and looks at the floor.`, 'dim');
	if (b.round > 1 && !x.used.includes('scream') && (foes.length > 1 || m.boss)) {
		x.used.push('scream');
		say(b, 'The Goat takes a deep breath, and SCREAMS.', 'big');
		for (const t of foes) {
			if (FOES[t.kind].boss && random(b) < 0.5) say(b, `${t.name} has heard worse.`, 'dim');
			else t.state.stun = Math.max(t.state.stun ?? 0, 1);
		}
		return;
	}
	const id = pick(b, Object.keys(PRANKS).filter((p) => !target.state[p]));
	if (!id || random(b) < 0.2) return say(b, 'The Goat has found something to eat. He does nothing this turn.', 'dim');
	const p = PRANKS[id];
	target.state[id] = m.boss ? p.bosses : p.turns;
	if (id === 'sick') target.state.venom = x.venom;
	say(b, p.t(target.name), 'good');
}

/** MacGiver fights with whatever is lying around. Now and then somebody ends up in a net. */
function improvise(b, x, foes) {
	const free = foes.filter((t) => !t.state.stun);
	if (free.length && random(b) < 0.25) {
		const t = pick(b, free);
		t.state.stun = 1;
		return say(b, `MacGiver builds a net out of ${pick(b, ['two shoelaces and a hat', 'somebody’s beard', 'spaghetti'])}. ${t.name} is in it before it’s finished, and loses a turn.`, 'good');
	}
	strike(b, x, [...foes].sort((p, q) => p.hp - q.hp)[0], { label: pick(b, TOOLS) });
}

/** The companions: heal when somebody needs it, else their best attack. */
function helper(b, x) {
	if (x.cls === 'goat') {
		// Full of Jolt: two things at once.
		if (x.state.wired) (x.state.wired = false), goatTurn(b, x);
		return goatTurn(b, x);
	}
	const foes = alive(b.them);
	if (!foes.length) return;
	if (x.cls === 'giver') return improvise(b, x, foes);
	const weakest = [...foes].sort((p, q) => p.hp - q.hp)[0];
	const you = b.us[0];
	if (x.spells.includes('prayer') && x.mp >= SPELLS.prayer.mana && alive(b.us).some((m) => m.hp < m.maxHp * (m === you ? 0.55 : 0.35))) return cast(b, x, 'prayer', weakest);
	if (x.spells.includes('fireball') && x.mp >= SPELLS.fireball.mana && (foes.length > 1 || FOES[foes[0].kind].boss)) return cast(b, x, 'fireball', weakest);
	for (const s of ['smite', 'backstab']) if (x.spells.includes(s) && x.mp >= SPELLS[s].mana && weakest.hp > 15) return cast(b, x, s, weakest);
	strike(b, x, weakest);
}

function foeTurn(b, x) {
	const m = FOES[x.kind];
	x.turns += 1;
	if (x.state.stun) {
		x.state.stun -= 1;
		return say(b, `${x.name} can’t move.`, 'dim');
	}
	if (x.state.confused) {
		x.state.confused -= 1;
		const other = pick(b, alive(b.them));
		return void hurt(b, other, roll(b, x.dice) * Math.min(x.power, 1.5) * (x.state.loud ?? 1), { from: other === x ? `${x.name} hits itself:` : `${x.name} hits ${other.name}:` });
	}
	if (x.state.slow && random(b) < 0.4) return say(b, x.state.glue ? `${x.name} pulls and pulls at one foot. The glue wins.` : `${x.name} hops around on one foot, looking for a boot.`, 'dim');
	if (m.fumbles) return say(b, `${x.name} ${pick(b, ['begins with “Well, actually”, and forgets how it goes on. He’s confused.', 'does his own research. He’s now confused.', 'attacks himself in the comments. No damage.', 'tips his hat, and can’t find his head again. He’s confused.', 'yells that he’s an alpha, and then has to look up what comes after it.'])}`, 'dim');
	const half = m.dragon && x.hp <= x.maxHp / 2 ? 1 : 0;
	if (half && !x.state.angry) {
		x.state.angry = true;
		const flying = x.state.air;
		x.state.air = false;
		say(b, (flying ? 'She comes down on the ice, and the mountain moves.' : 'The mountain moves.') + ' She’s bleeding. She’s faster now.', 'bad');
	}
	const s = m.special;
	if (s && !b.edge.noSpecial && x.turns % s.every === 0) {
		const gentle = s.fire && x.turns <= (b.edge.gentle ?? 0) ? 0.7 : 1;
		if (gentle < 1) say(b, 'She looks at you, thinks of the egg, and holds some of it back.', 'good');
		say(b, `${x.name}: ${s.name}!`, 'big');
		const targets = s.all ? alive(b.us) : [aim(b)];
		for (const t of targets) {
			const d = die(b, 20);
			const saved = d + bonus(t.speed) >= 14;
			hurt(b, t, roll(b, s.dice) * x.power * gentle * (saved ? 0.5 : 1), { fire: s.fire, from: saved ? `${t.name} ducks (${d}):` : `${t.name}:` });
		}
		return;
	}
	for (let i = 0; i < x.hits + half; i++) {
		const t = aim(b);
		if (!t || b.over || !alive(players(b)).length) return;
		const hidden = t.gear.includes('cloak') && b.round <= 2 && x.kind !== 'predator';
		const r = toHit(b, x.hit, t.ac, false, Boolean(x.state.blind || hidden));
		// Sour Face: one hit in ten goes wrong.
		if (r.hit && b.us.some((y) => y.soda === 'Sour Face') && random(b) < 0.1) {
			say(b, `${x.name} sees the face you’re making, and misses ${t.name}.`, 'dim');
			continue;
		}
		if (!r.hit) {
			say(b, `${x.name} rolls ${r.d}+${x.hit} against ${t.ac}: misses ${t.name}.`, 'dim');
			continue;
		}
		hurt(b, t, roll(b, [x.dice[0] * (r.crit ? 2 : 1), x.dice[1]]) * x.power, { fire: m.fire && !m.dragon, from: `${x.name} ${r.crit ? 'CRITICALLY hits' : 'hits'} ${t.name}:` });
		if (m.poison && t.hp > 0 && !t.state.poison && !t.state.nopoison && random(b) < 0.3) t.state.poison = 3;
		if (m.blinds && t.hp > 0 && !t.state.blind && !t.state.noblind && random(b) < 0.25) {
			t.state.blind = 3;
			say(b, `${x.name} ${m.blinds} ${t.player && players(b).length === 1 ? 'your' : `${t.name}’s`} eyes. ${t.player && players(b).length === 1 ? 'You' : t.name} can’t see much, and will miss more.`, 'bad');
		}
	}
}
/** Who an enemy goes for: soldiers first, then you a bit more often than your friends. */
function aim(b) {
	const list = alive(b.us);
	const shield = list.filter((x) => x.id.startsWith('delta'));
	if (shield.length) return pick(b, shield);
	return random(b) < (b.edge.grudge || b.edge.karl ? 0.8 : 0.25) ? (players(b).length > 1 ? pick(b, list.filter((x) => x.player)) : list[0]) : pick(b, list);
}

// ---------------------------------------------------------------- a sensible player, for the tuning

/** What a sensible player would do. Saves the one-use things unless told to. @param {Battle} b */
export function sensible(b, spend = false) {
	const you = now(b);
	const foes = alive(b.them);
	const can = (id) => actions(b).some((a) => a.id === id && !a.off);
	const low = you.hp / you.maxHp;
	const target = [...foes].sort((p, q) => p.hp - q.hp)[0]?.id;
	const go = (id, more = {}) => ({ id, target, ...more });
	const boss = foes.some((x) => FOES[x.kind].boss);
	if (spend && boss) {
		if (can('item:vial')) return go('item:vial', { kind: 'throw' });
		if (can('item:growler')) return go('item:growler');
		if (can('item:delta')) return go('item:delta');
	}
	// Somebody is down, and a feather is in the bag.
	if (low > 0.4 && can('item:feather')) return go('item:feather', { target: friends(b, 'feather')[0].id });
	if (you.state.blind > 1 && low > 0.35 && can('item:eyedrops')) return go('item:eyedrops', { target: you.id });
	if (you.state.poison > 1 && low < 0.6 && can('item:antidote')) return go('item:antidote', { target: you.id });
	if (low < 0.45) {
		if (can('spell:greatheal')) return go('spell:greatheal');
		if (can('spell:prayer')) return go('spell:prayer');
		if (can('spell:rewind') && low < 0.25) return go('spell:rewind');
		// The bottle that fits.
		const gone = you.maxHp - you.hp;
		if (low < 0.4) for (const i of gone > 60 ? ['bigpotion', 'potion', 'smallpotion'] : ['potion', 'smallpotion', 'bigpotion']) if (can(`item:${i}`)) return go(`item:${i}`, { target: you.id });
		if (spend && low < 0.3 && can('item:elixir')) return go('item:elixir');
	}
	if (boss && can('spell:aura')) return go('spell:aura');
	// Whoever came prepared for a boss uses it, one thing at a time.
	const big = [...foes].sort((p, q) => q.hp - p.hp)[0];
	if (boss || spend) for (const i of ['flask', 'sand', 'glue']) if (can(`item:${i}`) && !big.state[ITEMS[i].foe] && !FOES[big.kind].unbeatable) return go(`item:${i}`, { target: big.id });
	if (can('spell:voice')) return go('spell:voice');
	if (can('spell:ballad') && (foes.length > 1 || b.round % 3 === 1)) return go('spell:ballad');
	if (can('spell:fireball') && (foes.length > 1 || you.dice[0] * you.dice[1] < 24)) return go('spell:fireball');
	for (const s of ['smite', 'backstab']) if (can(`spell:${s}`)) return go(`spell:${s}`);
	return go('attack');
}

/** The chance of dying, from n played fights. */
export function risk({ n = 400, seed = 1, spend = false, ...o }) {
	let lost = 0;
	for (let i = 0; i < n; i++) {
		const b = startBattle({ ...o, seed: seed + i * 7919 });
		for (let t = 0; t < 80 * (1 + (o.others?.length ?? 0)) && !b.over; t++) act(b, sensible(b, spend));
		if (b.over !== 'won') lost += 1;
	}
	return lost / n;
}

/**
 * The yardstick: an average character of this class and level with the gear
 * most people have by then. Fights are tuned against it, so lucky rolls, prizes
 * and good shopping make the real thing easier, and bad ones harder.
 */
export function yardstick(cls, level, keys = 0) {
	const h = newHero('You', cls, [3, 4, 3, 4, 3, 4]);
	h.level = level;
	h.weapon.up = Math.min(3, Math.floor(level / 2));
	h.armor.up = Math.min(3, Math.floor((level + 1) / 3));
	if (level >= 2) {
		const better = Object.keys(WEAPONS).find((w) => WEAPONS[w].price === 260 && WEAPONS[w].for?.includes(cls === 'ventriloquist' ? 'paladin' : cls));
		h.weapon.id = better ?? h.weapon.id;
	}
	// Whoever stands before the dragon has beaten both required bosses.
	if (keys > 1) (h.armor = { id: 'xeno', up: 0 }), (h.items.growler = 2);
	const f = figures(h);
	return Object.assign(h, { hp: f.maxHp, mp: f.maxMp });
}

/** The yardstick with this character's own prizes (not their upgrades, potions or luck). */
function decorated(hero, keys, prizes) {
	const h = yardstick(hero.cls, hero.level, keys);
	const w = WEAPONS[hero.weapon.id];
	if (w.over || hero.weapon.id === 'shotgun') h.weapon.id = hero.weapon.id;
	if (['xeno', 'nightshift'].includes(hero.armor.id)) h.armor = { id: hero.armor.id, up: 0 };
	h.gear = [...hero.gear];
	h.spells = [...hero.spells];
	if (prizes) for (const i of ['vial', 'growler', 'delta', 'elixir']) h.items[i] = hero.items[i] ?? 0;
	const f = figures(h);
	return Object.assign(h, { hp: f.maxHp, mp: f.maxMp });
}

const tuned = new Map();
/**
 * How strong the enemies must be for the fight to be as risky as planned.
 * Required bosses and the dragon measure themselves against the character's
 * prizes too (the dragon has read about you). Other fights meet them halfway,
 * so a great prize does make the road easier. Whoever has several of the big three (Boomstick,
 * shoulder laser, Mango) is met more than halfway: together they ended every fight in two rounds.
 * The Golden Paddle of Shenron counts for the dragon only, and makes her 10% less deadly all the same.
 * So does the visitor's Goat (both: 15%). He counts for the required bosses, too (10% less), and like a
 * prize on the road. Sodas and the brick phone are never counted: a present.
 * quests: side quests done. deeds: those plus optional bosses (for the dragon).
 */
export function tune(hero, fight, quests = 0, { edge = {}, deeds = quests, others = [], mates = undefined } = {}) {
	const f = FIGHTS[fight] ?? AMBUSHES.find((a) => a.id === fight);
	if (FOES[f.foes[0]].unbeatable) return 1;
	const last = fight === 'dragon';
	const all = [hero, ...others];
	// A companion with the paddle, for the dragon to know about.
	const friends = last && mates?.some((m) => m.paddle) ? mates : undefined;
	const paddled = friends || all.some((h) => h.paddle);
	const mercy = paddled && edge.goat ? 0.15 : paddled || edge.goat ? 0.1 : 0;
	const goal = last ? -mercy + dragonRisk(deeds, all.reduce((n, h) => n + h.weapon.up + h.armor.up, 0) / all.length, all.reduce((n, h) => n + (h.items.potion ?? 0), 0) / all.length) : f.boss ? Math.max(0.05, bossRisk(quests) - (edge.goat ? 0.1 : 0)) : f.risk;
	const search = (me, extra, them) => {
		const key = JSON.stringify([me.cls, me.level, me.weapon, me.armor, me.gear, me.spells, me.items, me.paddle, friends?.map((m) => [m.cls, m.paddle]), extra, fight, goal, ...(them.length ? [them.map((h) => [h.cls, h.level, h.stats, h.weapon, h.armor, h.gear, h.spells, h.items, h.paddle])] : [])]);
		const known = tuned.get(key);
		if (known) return known;
		let [low, high] = [0.05, 60];
		for (let i = 0; i < 10; i++) {
			const mid = Math.sqrt(low * high);
			if (risk({ hero: me, others: them, ...(friends && { mates: friends }), fight, k: mid, n: Math.round((last ? 400 : 160) / (them.length ? 2 : 1)), seed: 11, spend: last, edge: extra }) > goal) high = mid;
			else low = mid;
		}
		const k = Math.sqrt(low * high);
		tuned.set(key, k);
		return k;
	};
	// Donut and Miri are counted in. What you did about her reasons is not: that is a real advantage.
	// She has read about you: measured against the hero as they stand there, only rested.
	const rested = (h) => Object.assign({ ...h, soda: undefined }, { hp: figures(h).maxHp, mp: figures(h).maxMp });
	if (last) return search(rested(hero), { ...(edge.donut && { donut: true }), ...(edge.held && { held: true }), ...(edge.goat && { goat: true }) }, others.map(rested));
	const as = (make, extra = {}) => {
		const [me, ...them] = all.map((h) => Object.assign(make(h), { seat: h.seat, name: h.name }));
		return [me, extra, them];
	};
	const own = search(...as((h) => decorated(h, 0, false), edge.goat && !f.alone ? { goat: true } : {}));
	if (f.boss) return own;
	const plain = search(...as((h) => yardstick(h.cls, h.level)));
	// Halfway with one of the three big ones, two thirds of the way with two, three quarters with all of them (issue #118).
	const big = Math.max(1, ...all.map((h) => (h.weapon.id === 'shotgun' ? 1 : 0) + (h.gear.includes('laser') ? 1 : 0) + (h.gear.includes('mango') ? 1 : 0)));
	return plain * (own / plain) ** (big / (big + 1));
}
