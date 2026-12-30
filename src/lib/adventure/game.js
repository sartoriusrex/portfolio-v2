// Runs the adventure (issue #48): where you are, what time it is, what you have,
// and which scene is on the screen. No DOM in here: the terminal page and the
// terminal mode both draw what view() returns and call choose(). A game is plain
// data, so saving it is JSON.stringify.
//
//   const g = newGame({ name, cls, rolls, seed });
//   view(g)              { title, place, text, options, battle }
//   choose(g, number)    picks an option (its number in view().options)
//
// Several heroes (issue #78): g.hero is whoever is in front, the rest are in
// g.others (missing with one hero). Everybody has their own gold and their own bag.
// An option of view() with who: true is something one of them says or does: ask the
// players who (volunteers() has the list) and call choose(g, n, { who: seat }).
// That hero steps to the front, so what comes of it is theirs, too.
//
// The story is in story/*.js. A scene:
//   scene('miri.door', {
//     text: 'words' | (g) => 'words',
//     enter: (g) => {},                      once, when you get there
//     options: [ ... ] | (g) => [ ... ],
//   });
// An option: { t: 'label', to: 'scene' | (g) => 'scene' } and, if wanted,
//   when: (g) => bool    only then on the list      cost: gold it costs
//   do: (g) => {}        what it changes            roll: ['charm', 14], no: 'scene if you fail'
//   fight: 'bandits', edge: {} | (g) => {}, ran: 'scene if you run'   (to: the scene if you win)

import { LOCAL } from './local-maps.js';
import { act, actions, die, figures, matesOf, newHero, now, random, startBattle, ODD } from './combat.js';
import { AMBUSHES, ARMOR, bonus, CLASSES, FIGHTS, FOES, GEAR, ITEMS, WEAPONS } from './rules.js';
import { CLOCKS, late, share, start, tick, verdict } from './clocks.js';
import { bury, stoneNear, whereabouts } from './graves.js';
import { placeById, PLACES, ROADS } from './world.js';

/** @typedef {any} Game */
export const VERSION = 1;
/** @type {Record<string, any>} */
export const SCENES = {};
export const scene = (id, def) => {
	if (SCENES[id]) throw new Error(`Two scenes called ${id}`);
	SCENES[id] = def;
};
/** What happens on the way: { scene, where?: regions, rides?, when?, first: before the others, again: more than once }. @type {any[]} */
export const ENCOUNTERS = [];
/** Extra options in a town: { at: place, spot: number, t, to, when }. @type {any[]} */
export const VISITS = [];
/** What MacGiver does when a boss turns up (story/macgiver.js). @type {{ flees?: (g: any, fight: string) => void }} */
export const HIRED = {};

export const QUESTS = {
	fire: 'The fire in Port Nakatomi', donut: 'Find Donut', miri: 'The vampire of Stars Hollow', wedding: 'Sing for Prince Mastro',
	gang: 'Mikey’s missing friends', willy: 'Two-Eyed Willy’s treasure', mango: 'The island', boys: 'The boys of Santa Casper',
	shark: 'The captain’s shark', trees: 'The Tallest Stump', road: 'The five who walked out',
};
export const BOSSES = { xenomorph: 'The Mines of the Black Dwarves', karen: 'Bayside harbor', terminator: 'The large man', trump: 'The Wall', predator: 'Three red dots', mosk: 'The man in the bunker' };
/** So many side quests, and both keys, before the way up to the dragon opens. */
export const NEEDED = 3;
export const MOTIVES = ['egg', 'hoard', 'tunnel'];

// ---------------------------------------------------------------- a new game

/** others: [{ name, cls, rolls }], the heroes of the other players. */
export function newGame({ name, cls, rolls, seed, others = [] }) {
	/** @type {Game} */
	const g = { v: VERSION, seed: seed | 0, hero: newHero(name, cls, rolls), day: 1, hour: 8, at: '', scene: '', quests: {}, bosses: {}, clues: [], flags: {}, seen: {}, news: [], battle: null, after: null, back: '', inn: '', deaths: 0, burned: [], steps: 0, won: 0 };
	if (others.length) {
		g.hero.seat = 0;
		g.others = others.map((o, i) => Object.assign(newHero(o.name, o.cls, o.rolls), { seat: i + 1 }));
	}
	g.start = pick(g, ['hemingway', 'santa-casper', 'kapa']);
	g.motive = pick(g, MOTIVES);
	g.at = g.inn = g.start;
	g.roadLuck = 0;
	go(g, `start.${g.start}`);
	return g;
}
export const pick = (g, list) => list[Math.floor(random(g) * list.length)];

// ---------------------------------------------------------------- helpers the story uses

/** Every hero that people play, in the order they were made. */
export const party = (g) => (g.others?.length ? [g.hero, ...g.others].sort((a, b) => a.seat - b.seat) : [g.hero]);
export const size = (g) => 1 + (g.others?.length ?? 0);
export const several = (g) => size(g) > 1;
/** "Marla, Bob and Zed" */
export const names = (g) => {
	const list = party(g).map((h) => h.name);
	return list.length > 1 ? `${list.slice(0, -1).join(', ')} and ${list.at(-1)}` : list[0];
};
/** Puts somebody else in front. Not in a fight. */
export function front(g, seat) {
	const i = g.battle ? -1 : (g.others ?? []).findIndex((h) => h.seat === seat);
	if (i < 0) return;
	[g.hero, g.others[i]] = [g.others[i], g.hero];
}
/** The hero in front gives another one a piece of gear, an item (n of them), or n gold: hand(g, 'gold', seat, 50). */
export function hand(g, thing, seat, n = 1) {
	const to = g.others?.find((h) => h.seat === seat);
	if (g.battle || !to || !(n > 0)) return;
	if (thing === 'gold') {
		const sum = Math.min(n, g.hero.gold);
		g.hero.gold -= sum;
		to.gold += sum;
		return;
	}
	if (ITEMS[thing]) {
		const some = Math.min(n, g.hero.items[thing] ?? 0);
		g.hero.items[thing] = (g.hero.items[thing] ?? 0) - some;
		to.items[thing] = (to.items[thing] ?? 0) + some;
		if (thing === 'paddle') delete g.hero.paddle;
		return;
	}
	if (!g.hero.gear.includes(thing)) return;
	g.hero.gear = g.hero.gear.filter((x) => x !== thing);
	if (!to.gear.includes(thing)) to.gear.push(thing);
}
export const has = (g, thing) => party(g).some((h) => (h.items[thing] ?? 0) > 0 || h.gear.includes(thing) || h.weapon.id === thing || h.armor.id === thing);
export const is = (g, ...cls) => party(g).some((h) => cls.includes(h.cls));
export const bard = (g) => is(g, 'bard');
/** Who the hero in front talks to: the companion, or the next hero in line. */
export const mate = (g) => (several(g) ? party(g)[(g.hero.seat + 1) % size(g)] : matesOf(g.hero.cls, 0)[0]);
/** More than one friend is there: the Bard's three and a half, or two other heroes. */
export const crowd = (g) => (several(g) ? size(g) > 2 : g.hero.cls === 'bard');
/** With several heroes, whatever happens to one ability says whose it is. */
export const note = (g, t, c) => void g.news.push({ t: several(g) && /^(Strength|Intelligence|Constitution|Charm|Dexterity|Speed) [+-]\d/.test(t) ? `${g.hero.name}: ${t}` : t, c });
export const done = (g) => Object.values(g.quests).filter((q) => q === 'done').length;
export const deeds = (g) => done(g) + ['terminator', 'trump', 'predator', 'mosk'].filter((b) => g.bosses[b]).length;
export const keys = (g) => ['xenomorph', 'karen'].filter((b) => g.bosses[b]).length;

/** What all of them have together. */
export const purse = (g) => party(g).reduce((n, h) => n + h.gold, 0);
/** What comes in is shared out evenly. What is lost or paid: first the hero in front, then the others help. */
export function gold(g, n) {
	if (several(g)) {
		if (n >= 0) {
			const each = Math.floor(n / size(g));
			party(g).forEach((h) => (h.gold += each));
			g.hero.gold += n - each * size(g);
			return note(g, each ? `+${n} gold, shared out: ${each} each.` : `${g.hero.name}: +${n} gold.`, 'good');
		}
		const all = [g.hero, ...party(g).filter((h) => h !== g.hero)];
		let left = -n;
		const paid = all.map((h) => {
			const part = Math.min(h.gold, left);
			h.gold -= part;
			left -= part;
			return part && `${h.name}: -${part} gold.`;
		});
		return note(g, paid.filter(Boolean).join(' ') || 'There’s no gold left to lose.', 'bad');
	}
	g.hero.gold = Math.max(0, g.hero.gold + n);
	note(g, n >= 0 ? `+${n} gold.` : `${n} gold.`, n >= 0 ? 'good' : 'bad');
}
/** Beds and tickets are for everybody, so everybody pays the same. Whoever can't is helped out. */
function split(g, n) {
	const paid = new Map(party(g).map((h) => [h, 0]));
	for (let left = n; left > 0; ) {
		const can = party(g).filter((h) => h.gold > 0);
		if (!can.length) break;
		const each = Math.max(1, Math.floor(left / can.length));
		for (const h of can) {
			const part = Math.min(h.gold, each, left);
			h.gold -= part;
			left -= part;
			paid.set(h, paid.get(h) + part);
		}
	}
	note(g, [...paid].filter(([, x]) => x).map(([h, x]) => `${h.name}: -${x} gold.`).join(' '), 'bad');
}
/** Gives a thing: item, gear, weapon, armor or spell. The old weapon or armor is sold. */
export function give(g, id, n = 1) {
	const h = g.hero;
	const who = several(g) ? `${h.name} has` : 'You have';
	if (ITEMS[id]?.pack) return give(g, ITEMS[id].pack[0], ITEMS[id].pack[1] * n);
	if (ITEMS[id]) h.items[id] = (h.items[id] ?? 0) + n;
	else if (GEAR[id]) h.gear.includes(id) || h.gear.push(id);
	else if (WEAPONS[id]) h.weapon = { id, up: h.weapon.up };
	else if (ARMOR[id]) h.armor = { id, up: h.armor.up };
	else h.spells.includes(id) || h.spells.push(id);
	const thing = ITEMS[id] ?? GEAR[id] ?? WEAPONS[id] ?? ARMOR[id];
	if (thing) note(g, `${who}: ${thing.name}${n > 1 ? ` (${n})` : ''}.${thing.note ? ` ${thing.note}` : ''}`, 'good');
}
/** Takes things away: from the hero in front, or from whoever has them. */
export function take(g, id, n = 1) {
	const h = [g.hero, ...party(g)].find((x) => (x.items[id] ?? 0) >= n) ?? g.hero;
	h.items[id] = Math.max(0, (h.items[id] ?? 0) - n);
}
/** What helps, helps everybody. What hurts, hurts the one in front. */
export function health(g, n) {
	if (several(g)) {
		for (const h of n > 0 ? party(g) : [g.hero]) {
			const was = h.hp;
			h.hp = Math.max(1, Math.min(figures(h).maxHp, h.hp + n));
			if (n < 0 && h.hp !== was) note(g, `${h.name}: ${h.hp - was} health.`, 'bad');
			else if (h.hp !== was) note(g, `${h.name}: +${h.hp - was} health.`, 'good');
		}
		return;
	}
	const f = figures(g.hero);
	const was = g.hero.hp;
	g.hero.hp = Math.max(1, Math.min(f.maxHp, g.hero.hp + n));
	if (g.hero.hp !== was) note(g, `${g.hero.hp > was ? '+' : ''}${g.hero.hp - was} health.`, n > 0 ? 'good' : 'bad');
}
/** Something went wrong: the hero in front loses this many percent of full health, so it still hurts later in the game. */
export const hurt = (g, percent) => health(g, -Math.round((figures(g.hero).maxHp * percent) / 100));
/** Health and magic for everybody: a share of all there is, or full. */
export function rest(g, share = 1) {
	for (const h of party(g)) {
		const f = figures(h);
		h.hp = Math.min(f.maxHp, h.hp + Math.round(f.maxHp * share));
		h.mp = Math.min(f.maxMp, h.mp + Math.round(f.maxMp * share));
	}
}
/** A side quest is done, or a boss is beaten: you grow. */
export function finish(g, quest) {
	if (g.quests[quest] === 'done') return;
	g.quests[quest] = 'done';
	grow(g, `Quest done: ${QUESTS[quest]}.`);
}
function grow(g, t) {
	for (const h of party(g)) {
		const was = figures(h).maxHp;
		h.level += 1;
		h.hp += figures(h).maxHp - was;
	}
	note(g, `${t} You ${several(g) ? 'all ' : ''}feel stronger (level ${g.hero.level}).`, 'big');
}
/** Starts a quest, and its clock (clocks.js). */
export function begin(g, quest) {
	if (g.quests[quest]) return;
	g.quests[quest] = 'open';
	if (CLOCKS[quest]) start(g, quest);
}
/** The gold for a quest: more for whoever was fast, less for whoever was slow, nothing if it is too late. @returns {number} how much it was */
export function reward(g, quest, base) {
	const part = share(g, quest);
	const n = Math.round((base * part) / 5) * 5;
	note(g, [part && CLOCKS[quest].from, verdict(part)].filter(Boolean).join(' '), part >= 1 ? 'good' : 'bad');
	if (n) gold(g, n);
	return n;
}
/** It is too late for this quest: no gold, no level. Three others are always left, so nobody gets stuck. */
export function lose(g, quest) {
	g.quests[quest] = 'lost';
	note(g, `Too late: ${QUESTS[quest]}. No reward.`, 'bad');
}
export const over = (g, quest) => ['done', 'lost'].includes(g.quests[quest]);
/** Lost, or it will be as soon as somebody looks. */
export const missed = (g, quest) => g.quests[quest] === 'lost' || (g.quests[quest] === 'open' && late(g, quest));
export function clue(g, id, text) {
	if (g.clues.some((c) => c.id === id)) return;
	g.clues.push({ id, text });
	note(g, 'A clue for your journal.', 'good');
}

// ---------------------------------------------------------------- time

export const night = (g) => g.hour >= 21 || g.hour < 6;
/** How dark it is outside, from 0 to 1: softly from 6 pm to 9 pm, and light again from 4 am to 7 am. */
export const darkness = (g) => (g.hour >= 21 || g.hour < 4 ? 1 : g.hour >= 18 ? (g.hour - 17) / 4 : g.hour < 7 ? (7 - g.hour) / 4 : 0);
/** The spots on a place's map that nobody has seen with light yet (story/dark.js). @returns {number[]} */
export const unlit = (g, id) => Object.entries(LOCAL[id]?.dark ?? {}).filter(([, flag]) => !g.flags[flag]).map(([n]) => Number(n));
/** Would this ride be on the road at night? Trains and boats are safe. */
export function byNight(g, km, ride) {
	if (['train', 'boat'].includes(ride)) return false;
	const hours = roadHours(g, km, ride);
	const all = Math.max(1, Math.round(hours + 9 * Math.floor(hours / 10)));
	for (let h = 1; h <= all; h++) if (night({ hour: (g.hour + h) % 24 })) return true;
	return false;
}
export function pass(g, hours) {
	for (const t of tick(g, () => move(g, hours))) note(g, t, 'bad');
}
function move(g, hours) {
	g.hour += hours;
	while (g.hour >= 24) {
		g.hour -= 24;
		g.day += 1;
		// Every ten days the dragon burns something in the west.
		if (g.day % 10 === 0) burn(g);
		if (g.day % 10 === 5 && g.quests.miri === 'open') {
			g.flags.empty = (g.flags.empty ?? 0) + 1;
			note(g, `News from Stars Hollow: ${g.flags.empty === 1 ? 'one more house is' : `${g.flags.empty} more houses are`} empty.`, 'bad');
		}
	}
}
const WEST = ['the granary at Bartertown', 'a lumber camp near Endor Hollow', 'the bridge west of Bartertown', 'half of the Tallest Stump', 'the goblin market', 'a dwarf caravan', 'the toll house', 'an entire field of prize pumpkins', 'the statue of the man who said she would never come'];
export function burn(g) {
	const what = WEST[g.burned.length % WEST.length];
	g.burned.push(what);
	note(g, `News from the west: the dragon has burned ${what}.`, 'bad');
}
/** Prices rise while she burns things. Charm helps. */
export const price = (g, n) => Math.max(1, Math.round((n * (1 + Math.min(8, g.burned.length) * 0.04) * (1 - Math.max(0, bonus(figures(g.hero).stats.charm)) * 0.03)) / 5) * 5);
/** Every store has its own prices: up to a quarter more or less, the same for the whole game. */
export function tag(g, id, base, at = g.at, spot = g.spot) {
	g.market ??= g.seed;
	let n = g.market;
	for (const c of `${at}.${spot}.${id}`) n = Math.imul(n ^ c.charCodeAt(0), 16777619);
	n ^= n >>> 15;
	return price(g, base * (0.75 + ((n >>> 0) % 101) / 200));
}

// ---------------------------------------------------------------- travel

const near = ([x, y], p) => Math.hypot(x - p.x, y - p.y);
/** Roads as a net of points: which places are how far apart. */
const NET = (() => {
	/** @type {Record<string, Record<string, number>>} */
	const net = {};
	const link = (a, b, d) => ((net[a] ??= {})[b] = Math.min(net[a][b] ?? 1e9, d), ((net[b] ??= {})[a] = Math.min(net[b][a] ?? 1e9, d)));
	const points = ROADS.flat();
	const id = (p) => `${p[0]},${p[1]}`;
	for (const r of ROADS) for (let i = 1; i < r.length; i++) link(id(r[i - 1]), id(r[i]), Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1]) * 1.15);
	for (const p of PLACES) {
		if (p.inside || ['citadel', 'nublada'].includes(p.id)) continue;
		// The two nearest road points; off the road is slower going.
		for (const q of [...points].sort((a, b) => near(a, p) - near(b, p)).slice(0, 2)) link(p.id, id(q), near(q, p) * (near(q, p) > 8 ? 2 : 1.2));
	}
	return net;
})();
/** Kilometers by road from a place to every other one. @returns {Record<string, number>} */
export function distances(from) {
	const d = { [from]: 0 };
	const open = new Set([from]);
	while (open.size) {
		const a = [...open].reduce((x, y) => (d[x] <= d[y] ? x : y));
		open.delete(a);
		for (const [b, w] of Object.entries(NET[a] ?? {})) if (d[a] + w < (d[b] ?? 1e9)) (d[b] = d[a] + w), open.add(b);
	}
	return Object.fromEntries(PLACES.filter((p) => p.id in d && p.id !== from).map((p) => [p.id, Math.round(d[p.id])]));
}
const PORTS = ['zissou', 'goondock', 'bayside', 'nakatomi', 'kapa'];
const STATIONS = ['bartertown', 'bayside'];
export const RIDES = {
	walk: { t: 'On foot', speed: 4.5, risk: 1, about: 'Free. Slow. You see everything, and everything sees you.' },
	horse: { t: 'By horse', speed: 9, risk: 0.7, per: 0.35, about: 'Rented, unless you own one.' },
	carriage: { t: 'By carriage', speed: 11, risk: 0.35, per: 0.9, about: 'Guarded, cramped, full of gossip.' },
	train: { t: 'By steam engine', speed: 45, risk: 0.1, per: 0.6, about: 'The fastest way there is. When it works.' },
	boat: { t: 'By boat', speed: 14, risk: 0.5, per: 0.5, about: 'North and east coasts only.' },
};
/** Where you can go from here. @returns {{ id: string, km: number, rides: string[] }[]} */
export function destinations(g) {
	if (placeById[g.at]?.inside) return [];
	if (g.at === 'citadel') return [];
	const d = distances(g.at);
	const open = (id) => !(id === 'boathouse' && !g.flags.duck) && !(id === 'crom' && !g.flags.gate && keys(g) < 1) && !(id === 'labyrinth' && !g.flags.labyrinth) && !(id === 'crescent' && !g.flags.crescent);
	return Object.entries(d)
		.filter(([id]) => open(id))
		.map(([id, km]) => ({ id, km, rides: ['walk', 'horse', ...(['swamp', 'crom', 'labyrinth'].includes(id) ? [] : ['carriage']), ...(STATIONS.includes(id) && STATIONS.includes(g.at) && g.flags.tunnel !== 'closed' ? ['train'] : []), ...(PORTS.includes(id) && PORTS.includes(g.at) ? ['boat'] : [])] }))
		.sort((a, b) => a.km - b.km);
}
export const fare = (g, km, ride) => (ride === 'walk' || (ride === 'horse' && g.flags.horse) ? 0 : price(g, Math.max(5, km * RIDES[ride].per)));

/** Hours on the road, without the nights. */
export const roadHours = (g, km, ride) => km / (RIDES[ride].speed * (g.flags.wallDown ? 1.2 : 1));
/** Sets off. The fare is paid by the choice that calls this (its cost). The way is cut into stretches of about 45 km; things happen on them. */
export function travel(g, to, ride) {
	const km = distances(g.at)[to];
	g.trip = { from: g.at, to, ride, km, left: km, awake: 0 };
	stretch(g);
}
function stretch(g) {
	const t = g.trip;
	const r = RIDES[t.ride];
	while (t.left > 0) {
		const step = Math.min(t.left, 45);
		t.left -= step;
		// Nobody walks through the night: camp, and get some health and magic back.
		let hours = roadHours(g, step, t.ride);
		t.awake = (t.awake ?? 0) + hours;
		if (step / r.speed > 4 && t.ride !== 'train') {
			rest(g, 0.3);
		}
		// A night's sleep after every ten hours on the road.
		while (t.awake >= 9.99) (hours += 9), (t.awake -= 10);
		pass(g, Math.max(1, Math.round(hours)));
		if (t.ride === 'train') {
			const d = die(g, 20);
			if (d <= 5) {
				note(g, `The engine rolls a ${d}. It doesn’t stop at the station. It stops in a field, sideways.`, 'bad');
				health(g, -Math.round(figures(g.hero).maxHp * 0.2));
			} else if (d <= 10) note(g, `The engine rolls a ${d} and stops in the middle of nowhere. Everybody gets out and pushes.`, 'bad'), pass(g, 6);
			else note(g, `The engine rolls a ${d}. It simply works. The passengers applaud.`, 'good');
		}
		const meet = random(g) < (t.ride === 'train' ? 0.15 : 0.62) ? encounter(g) : null;
		if (meet) return go(g, meet);
	}
	const to = t.to;
	g.trip = null;
	arrive(g, to);
}
/** Goes on after something happened on the way. */
export const onward = (g) => (g.trip ? (stretch(g), g.scene) : 'town');
/** What happens on this stretch: a fight, or somebody to meet. */
function encounter(g) {
	const t = g.trip;
	const [x, y] = whereabouts(t);
	const region = [...PLACES].sort((p, q) => near([x, y], p) - near([x, y], q))[0].region;
	g.region = region;
	// The stone of a hero from another game.
	const stone = ['train', 'boat'].includes(t.ride) ? null : stoneNear(g, [x, y]);
	if (stone && random(g) < 0.6) {
		g.grave = stone;
		return 'grave';
	}
	// What the visitor did elsewhere on the site (story/echoes.js).
	const odd = g.site?.length && !['train', 'boat'].includes(t.ride) ? ENCOUNTERS.filter((e) => e.odd && g.site.includes(e.odd) && !g.seen[e.scene]) : [];
	if (odd.length && random(g) < 0.25) return pick(g, odd).scene;
	// At night there are a third more ambushes, and mostly they're bandits. Not on trains and boats.
	const late = night(g) && !['train', 'boat'].includes(t.ride);
	if (random(g) < 0.5 * RIDES[t.ride].risk * (late ? 4 / 3 : 1)) {
		const list = AMBUSHES.filter((m) => m.where.includes(region) && (m.id !== 'rabbit' || !g.flags.rabbit) && m.id !== g.lastFight);
		if (list.length) {
			g.lastFight = g.ambush = pick(g, late ? [...list, ...list.filter((m) => m.id === 'bandits').flatMap((m) => [m, m])] : list).id;
			return 'road.ambush';
		}
	}
	const list = ENCOUNTERS.filter((e) => !e.odd && (e.again || !g.seen[e.scene]) && (!e.where || e.where.includes(region)) && (!e.rides || e.rides.includes(t.ride)) && (!e.when || e.when(g)));
	if (!list.length) return null;
	const first = list.filter((e) => e.first);
	return pick(g, first.length ? first : list).scene;
}
export function arrive(g, id) {
	g.at = id;
	// Other towns seen with Donut in the bag: Karl turns up in the second (story/karl.js).
	if (g.flags.donut && id !== 'nakatomi' && ['town', 'city', 'village', 'inn'].includes(placeById[id].kind)) g.flags.catTowns = [...new Set([...(g.flags.catTowns ?? []), id])];
	go(g, SCENES[`arrive.${id}`] && !g.seen[`arrive.${id}`] ? `arrive.${id}` : 'town');
}

// ---------------------------------------------------------------- scenes

export function go(g, id) {
	if (!SCENES[id]) throw new Error(`No scene called ${id}`);
	g.scene = id;
	const s = SCENES[id];
	const first = !g.seen[id];
	g.seen[id] = (g.seen[id] ?? 0) + 1;
	s.enter?.(g, first);
}
const value = (v, g) => (typeof v === 'function' ? v(g) : v);
/** With several heroes, one of them is the companion of whoever is in front. */
function told(g, t) {
	if (!several(g)) return t;
	const all = t.replace(/[Yy]our companion/g, mate(g).name);
	return size(g) > 2 ? all.replace(/\b(takes|so) the two of you/gi, '$1 all of you').replace(/\bboth of you\b/g, 'all of you') : all;
}

/** Where everybody buys with their own gold. Everywhere else the others help out. */
const OWN = ['shop', 'smith'];
/** The options on the screen now, with why some are off. */
function options(g) {
	const s = SCENES[g.scene];
	return (value(s.options, g) ?? [])
		.filter((o) => o && (!o.when || o.when(g)))
		.map((o) => {
			const cost = value(o.cost, g);
			return { ...o, t: value(o.t, g), cost, off: value(o.off, g) || (cost > (OWN.includes(g.scene) ? g.hero.gold : purse(g)) ? 'not enough gold' : '') };
		});
}
/** The chance to make a roll, for the label. */
export function check(g, [stat, dc]) {
	const plus = bonus(figures(g.hero).stats[stat]) + (g.flags.spirits ? 1 : 0) + (g.flags.luck ?? 0) + (g.hero.soda?.buff === 'Luck' ? 1 : 0) + (g.giver === 'hired' ? 1 : 0);
	if (stat === 'charm' && g.hero.gear.includes('lipstick')) return { plus, dc, sure: true };
	return { plus, dc, sure: false };
}
const signed = (n) => (n < 0 ? `${n}` : `+${n}`);

/** Menus, and the ways out of a scene: nobody has to be picked for those. */
const MENUS = ['town', 'spot', 'travel', 'ride', 'shop', 'smith', 'board', 'gossip', 'won', 'cards'];
const AWAY = ['town', 'spot', 'road.on', 'travel'];
/** Is this something that one of several heroes does? */
function personal(g, o, all) {
	if (!several(g)) return false;
	if (o.roll || o.to === 'shop' || o.to === 'smith') return !(g.scene === 'shop' || g.scene === 'smith');
	if (o.fight) return Boolean(FIGHTS[value(o.fight, g)]?.alone);
	return !MENUS.includes(g.scene) && all.length > 1 && !AWAY.includes(o.to);
}
/** Who could take option n, and with what chance. @returns {{ seat: number, name: string, note: string, off?: string }[]} */
export function volunteers(g, n) {
	const list = options(g);
	const t = told(g, list[n]?.t ?? '');
	return party(g).map((h) => {
		// Tried out on a copy: some things are easier for somebody with the right gear.
		const c = JSON.parse(JSON.stringify(g));
		front(c, h.seat);
		const o = same(c, n, t, list.length);
		const r = o?.roll && check(c, o.roll);
		return { seat: h.seat, name: h.name, note: [CLASSES[h.cls].name, r && (r.sure ? `${o.roll[0]}: cannot fail` : `${o.roll[0]}: d20${signed(r.plus)} against ${o.roll[1]}`), `${h.hp} health`, o?.cost && `${h.gold} gold`].filter(Boolean).join(', '), off: o ? o.off || undefined : 'not this one' };
	});
}
/** Option n, or wherever it is on the list of the hero who is in front now. */
function same(g, n, t, many) {
	const list = options(g);
	// The words can change with the hero (a name in them), the place on the list hardly ever does.
	return list.find((o) => told(g, o.t) === t) ?? (list.length === many ? list[n] : undefined);
}

/** Everything a screen needs. */
export function view(g) {
	const s = SCENES[g.scene];
	const f = figures(g.hero);
	const status = { name: g.hero.name, cls: CLASSES[g.hero.cls].name, hp: g.hero.hp, maxHp: f.maxHp, mp: g.hero.mp, maxMp: f.maxMp, gold: g.hero.gold, day: g.day, hour: g.hour, level: g.hero.level, party: /** @type {any[]} */ ([]) };
	const turn = g.battle && now(g.battle).id;
	if (several(g)) status.party = party(g).map((h) => {
		const id = h === g.hero ? 'you' : `you${h.seat}`;
		const x = g.battle?.us.find((y) => y.id === id) ?? h;
		return { seat: h.seat, name: h.name, cls: CLASSES[h.cls].name, hp: x.hp, maxHp: figures(h).maxHp, mp: x.mp, maxMp: figures(h).maxMp, gold: h.gold, on: g.battle ? id === turn : h === g.hero };
	});
	if (g.battle) {
		const b = g.battle;
		const you = now(b);
		return {
			title: 'A fight', turn: several(g) && !b.over ? you.name : '', place: g.at, news: g.news, text: '', status: { ...status, name: you.name, cls: CLASSES[you.cls].name, hp: you.hp, maxHp: you.maxHp, mp: you.mp, maxMp: you.maxMp }, fighters: { us: b.us, them: b.them }, round: b.round,
			options: b.over ? [{ t: b.over !== 'lost' ? 'Go on' : g.heli && isBoss(g.after.fight) ? 'Everything goes dark. Wait, is that a helicopter?' : 'Everything goes dark' }] : actions(b).map((a) => ({ t: a.label, note: a.note, off: a.off, id: a.id, aim: a.aim && b.them.filter((x) => x.hp > 0).length > 1, kinds: a.kinds, friend: a.friend })),
		};
	}
	return {
		title: value(s.title, g) ?? placeById[g.at]?.name ?? '', place: g.at, news: g.news, text: told(g, value(s.text, g) ?? ''), status, ending: s.ending, map: s.map, art: s.art,
		options: options(g).map((o, _, all) => ({ t: told(g, o.t), who: personal(g, o, all) || undefined, note: [o.roll && (several(g) ? `${o.roll[0]} against ${o.roll[1]}` : check(g, o.roll).sure ? `${o.roll[0]}: you cannot fail` : `${o.roll[0]}: d20${signed(check(g, o.roll).plus)} against ${o.roll[1]}`), o.cost && `${o.cost} gold`, value(o.note, g)].filter(Boolean).join(', '), off: o.off || undefined, place: o.place, spot: o.spot })),
	};
}

/**
 * Picks option n (from 0). In a fight: more = { target, kind }. With several heroes: { who: seat }.
 * @param {Game} g @param {number} n @param {{ target?: string, kind?: string, who?: number }} [more]
 */
export function choose(g, n, more = {}) {
	g.steps += 1;
	g.rolled = 0;
	if (g.battle) return fightOn(g, n, more);
	const list = options(g);
	let o = list[n];
	if (o && more.who !== undefined && more.who !== g.hero.seat) {
		const [t, was] = [told(g, o.t), g.hero.seat];
		front(g, more.who);
		o = same(g, n, t, list.length);
		if (!o || o.off) front(g, was);
	}
	if (!o || o.off) return;
	g.news = [];
	if (o.cost) several(g) && ['spot', 'ride'].includes(g.scene) && !o.roll ? split(g, o.cost) : gold(g, -o.cost);
	let to = o.to;
	if (o.roll) {
		const c = check(g, o.roll);
		const d = die(g, 20);
		if (!c.sure) g.rolled = d;
		let ok = c.sure ? true : d === 20 || (d !== 1 && d + c.plus >= c.dc);
		if (!ok && g.hero.gear.includes('coin') && d <= 10) {
			const again = die(g, 20);
			g.hero.gear = g.hero.gear.filter((x) => x !== 'coin');
			note(g, `You roll a ${d}. The lucky d20 rolls over by itself: ${again}. Then it’s just a die.`);
			ok = again + c.plus >= c.dc;
		} else note(g, c.sure ? 'You smile. It’s over before it began.' : several(g) ? `${g.hero.name} rolls ${d}${signed(c.plus)} against ${c.dc}: ${ok ? (d === 20 ? 'a natural 20!' : 'made it.') : d === 1 ? 'a natural 1. Oh no.' : 'it’s not enough.'}` : `You roll ${d}${signed(c.plus)} against ${c.dc}: ${ok ? (d === 20 ? 'a natural 20!' : 'you make it.') : d === 1 ? 'a natural 1. Oh no.' : 'you fail.'}`, ok ? 'good' : 'bad');
		if (!ok) {
			o.fail?.(g);
			return void go(g, value(o.no, g) ?? g.scene);
		}
	}
	o.do?.(g);
	if (o.fight) return begun(g, value(o.fight, g), value(o.edge, g) ?? {}, value(to, g), value(o.ran, g));
	to = value(to, g);
	if (to) go(g, to);
}

// ---------------------------------------------------------------- fights

const unbeatable = (fight) => Boolean(FOES[(FIGHTS[fight] ?? AMBUSHES.find((a) => a.id === fight)).foes[0]].unbeatable);
function begun(g, fight, edge, won, ran) {
	g.after = { won, ran: ran ?? 'road.on', fight };
	const luck = { ...edge };
	// Now and then somebody from another page of the site joins an ambush.
	const odd = g.site?.length && fight !== 'rabbit' && AMBUSHES.some((a) => a.id === fight) ? Object.keys(ODD).filter((o) => g.site.includes(o) && !g.seen[`odd.${o}`]) : [];
	if (odd.length && random(g) < 0.4) {
		luck.odd = pick(g, odd);
		g.seen[`odd.${luck.odd}`] = 1;
		if (ODD[luck.odd].first) luck.first = true;
	}
	if (g.flags.spirits) delete g.flags.spirits;
	// The dragon's wishes: a day in which nothing can finish you (the last dragon breaks it), and the Golden Paddle in a companion's hands.
	if (g.safe && !unbeatable(fight) && !(fight === 'dragon' && g.flags.wishBroke)) luck.immortal = fight === 'dragon' ? 'once' : true;
	// The Goat and the phone, from the rest of the site (scripts/adventure/shared.js).
	if (g.pal) luck.goat = true;
	// MacGiver (story/macgiver.js) never stays for a boss. Everywhere else he comes along.
	if (g.giver === 'hired') isBoss(fight) ? HIRED.flees?.(g, fight) : (luck.giver = 1 + (g.flags.giverSaves ?? 0));
	if (g.phone) luck.phone = true;
	const mates = !several(g) && g.flags.paddleMate ? matesOf(g.hero.cls, g.hero.level).map((m) => (m.cls === g.flags.paddleMate ? { ...m, paddle: true } : m)) : undefined;
	g.battle = startBattle({ hero: g.hero, others: g.others, mates, fight, quests: done(g), deeds: deeds(g), seed: Math.floor(random(g) * 2 ** 31), edge: luck });
	g.news.push(...g.battle.news);
	g.battle.news = [];
}
function fightOn(g, n, more) {
	const b = g.battle;
	if (!b.over) {
		const a = actions(b)[n];
		if (!a || a.off) return;
		g.news = [...act(b, { id: a.id, ...more })];
		b.news = [];
		return;
	}
	g.news = [];
	for (const h of party(g)) {
		// Somebody who sat this one out is not in there.
		const x = b.us.find((y) => y.id === (h === g.hero ? 'you' : `you${h.seat}`));
		if (x) Object.assign(h, { hp: Math.max(1, x.hp), mp: x.mp }, x.items && { items: x.items });
	}
	if (!several(g)) g.hero.items = b.items;
	if (b.broke) g.flags.wishBroke = true;
	g.battle = null;
	// Whoever sat this one out still has theirs for the next fight.
	const drinkers = party(g).filter((h) => h.soda && b.us.some((x) => x.id === (h === g.hero ? 'you' : `you${h.seat}`)));
	const sweet = drinkers.some((h) => h.soda.buff === 'Sweet Tooth') ? 1.25 : 1;
	for (const h of drinkers) delete h.soda;
	const { won, ran, fight } = g.after;
	g.after = null;
	if (b.over === 'lost') return void (g.heli && isBoss(fight) ? flownOut(g, fight) : died(g, fight));
	pass(g, 1);
	if (b.saved) g.flags.giverSaves = (g.flags.giverSaves ?? 0) + 1;
	if (b.over === 'ran') return void go(g, ran);
	if (b.tamed) g.flags.tamed = true;
	if (['xenomorph', 'karen', 'terminator', 'trump', 'trumpalone', 'trumpmaga', 'predator', 'mosk'].includes(fight)) {
		g.bosses[fight.startsWith('trump') ? 'trump' : fight] = true;
		grow(g, `${b.them[0].name} is beaten.`);
		const { bounty, from } = FIGHTS[fight];
		note(g, from, 'good');
		gold(g, Math.round(((bounty + g.hero.level * 5) * size(g) * sweet) / 5) * 5);
		if (bard(g)) give(g, 'corn');
	} else if (fight !== 'dragon') {
		const f = FIGHTS[fight] ?? AMBUSHES.find((x) => x.id === fight);
		gold(g, Math.round((14 + g.hero.level * 4) * (f.risk ?? 0.2) * 5 * (0.7 + random(g) * 0.6) * size(g) * sweet));
	}
	go(g, won);
}
/** The green mushroom's extra life: back on your feet in the same fight. */
export function revive(g) {
	const b = g.battle;
	if (!b || b.over !== 'lost') return;
	b.over = '';
	b.us.forEach((x) => x.player && (x.hp = Math.round(x.maxHp * 0.6)));
	b.turn = b.order.indexOf('you');
	g.news = [];
	note(g, several(g) ? 'A green mushroom rolls out of somebody’s pocket. 1UP. Everybody takes a bite, and everybody stands up again.' : 'A green mushroom rolls out of your pocket. 1UP. You stand up again.', 'big');
}
/** The bosses: whoever has a bounty, and the dragon. */
export const isBoss = (fight) => fight === 'dragon' || Boolean(FIGHTS[fight]?.bounty);
/** The Zurich Insurance Policy from Ye Olde Shoppe (g.heli, issue #123): nobody dies, and nothing is lost but the fight. */
function flownOut(g, fight) {
	delete g.heli;
	rest(g, 0.5);
	g.trip = null;
	g.flags.rematch = { ...g.flags.rematch, [fight]: g.day + 5 };
	g.flownFrom = fight;
	g.at = g.inn;
	pass(g, 3);
	go(g, 'flown');
}
/** You wake somewhere safe, poorer. The dragon costs more: she burns another place, and what you used is gone. */
function died(g, fight) {
	g.deaths += 1;
	bury(g, fight);
	const share = fight === 'dragon' ? 0.25 : 0.1;
	const loss = Math.round(g.hero.gold * share);
	rest(g);
	g.trip = null;
	// The bosses you meet on the road come back for a second try, but not right away.
	g.flags.rematch = { ...g.flags.rematch, [fight]: g.day + 5 };
	// The sled takes you a long way down.
	if (fight === 'dragon') Object.assign(g, { inn: 'hemingway' }, { flags: { ...g.flags, lostDragon: true, surprise: false } });
	g.at = g.inn;
	pass(g, fight === 'dragon' ? 72 : 24);
	if (several(g)) {
		party(g).forEach((h) => (h.gold -= Math.round(h.gold * share)));
		note(g, `All of you lose ${share === 0.25 ? 'a quarter' : 'a tenth'} of your gold.`, 'bad');
	} else if (loss) gold(g, -loss);
	if (fight === 'dragon') burn(g);
	g.lostTo = fight;
	go(g, fight === 'dragon' ? 'died.dragon' : 'died');
}

/** A night in a bed. */
export function sleep(g) {
	rest(g);
	pass(g, ((8 - g.hour + 24) % 24) || 24);
	g.inn = placeById[g.at]?.inside ?? g.at;
	note(g, 'You sleep. Health and magic are full. If you die, you wake up here.', 'good');
}
