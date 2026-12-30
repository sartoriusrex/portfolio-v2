// Where heroes have died (issue #77): a stone on the map, with the name, the day
// and the reason. A game keeps its own (g.falls) and knows those of this
// browser's other games (g.stones): their heroes can stop there and read.
//
// A stone: { id, name, cls, day, by: fight, x, y, at: place or null, where: words }
import { placeById, PLACES } from './world.js';

/** Fight: [what is on the stone, how dumb a way to go that is (0 to 100)]. The card after a win shows the dumbest. @type {Record<string, [string, number]>} */
export const EPITAPHS = {
	bandits: ['Handed over the purse. It was the wrong purse.', 30],
	goblins: ['Asked what was for dinner.', 62],
	gremlins: ['Fed them. After midnight.', 78],
	wolves: ['The wolves had jackets. It didn’t help to laugh.', 58],
	spider: ['Said “it’s more afraid of me than I am of it.” It wasn’t.', 55],
	camper: ['Said “I’ll be right back.”', 72],
	worm: ['Did not walk softly.', 45],
	mummies: ['Lost a fight against a bandage.', 70],
	robbers: ['Robbed by four presidents.', 60],
	crabs: ['Crabs.', 88],
	thing: ['It was not a dog.', 56],
	rabbit: ['It was just a rabbit.', 95],
	rats: ['Rats. Regular ones.', 82],
	ratking: ['Did not bow to the Rat King.', 50],
	miri: ['She did say she was sorry.', 35],
	goat: ['Was on the list.', 40],
	guards: ['Said “you and what army?” to an army.', 52],
	guests: ['Killed at a wedding, by the guests, between the soup and the cake.', 84],
	fettuccini: ['Did not finish the menu.', 54],
	fettuccini3: ['Said something about Mama.', 64],
	bats: ['Four bats. One would have been enough.', 80],
	brawl: ['Started a bar fight. Did not finish it.', 66],
	quiet: ['Picked the quiet one.', 74],
	compies: ['“Aw, look how small they are.”', 86],
	raptors: ['Clever girl.', 42],
	bounty: ['Was worth more like this.', 38],
	librarian0: ['Was asked to be quiet. Is quiet now.', 83],
	xenomorph: ['In a mine, everybody can hear you scream.', 25],
	karen: ['Spoke to the manager.', 68],
	terminator: ['Never said “I’ll be back.” Should have.', 28],
	trump: ['It was the biggest loss. Everybody says so.', 71],
	trumpmaga: ['Lost to a man who only ever hit himself.', 93],
	trumpalone: ['Beat all of his friends. Then lost to HIM.', 90],
	predator: ['Was not covered in enough mud.', 32],
	mosk: ['Lost to a man whose black belt still had the price tag on it.', 91],
	grues: ['Was told that it was pitch dark in there. Went in to check.', 79],
	dwarves: ['Tried to steal an egg from people with hammers.', 57],
	boys: ['Sleeps all day now. Never grows old.', 30],
	maxhotel: ['One star.', 65],
	pirates: ['Had no insurance for pirates.', 48],
	jaguar: ['Needed a bigger boat.', 44],
	leveler: ['Stood in front of a sawmill, on principle.', 46],
	warboys: ['Was witnessed.', 34],
	oldjoe: ['Took the scenic route.', 36],
	dragon: ['Went up. Came down.', 10],
};
const FALLBACK = ['Nobody is sure what happened. The companion won’t talk about it.', 50];
export const epitaph = (by) => (EPITAPHS[by] ?? FALLBACK)[0];
const dumb = (by) => (EPITAPHS[by] ?? FALLBACK)[1];
/** The dumbest way this hero has died, or null. */
export const dumbest = (g) => [...(g.falls ?? [])].sort((a, b) => dumb(b.by) - dumb(a.by))[0] ?? null;

/** How far along the road a trip is, as the crow flies. @returns {[number, number]} km */
export function whereabouts(trip) {
	const [a, b] = [placeById[trip.from], placeById[trip.to]];
	const f = 1 - trip.left / trip.km;
	return [a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f];
}

/** The hero falls here. Call it before anybody is carried away. */
export function bury(g, by) {
	const n = g.deaths;
	const [x, y] = g.trip ? whereabouts(g.trip) : [placeById[g.at].x, placeById[g.at].y];
	const [from, to] = g.trip ? [placeById[g.trip.from].name, placeById[g.trip.to].name] : [];
	// A step to the side, so that several stones in one place can be told apart.
	const [dx, dy] = [[7, 3], [-7, 3], [9, -3], [-9, -3], [0, 7]][n % 5];
	g.falls = [...(g.falls ?? []), {
		id: `${g.id ?? 'hero'}.${n}`, name: [g.hero, ...(g.others ?? [])].sort((a, b) => a.seat - b.seat).map((h) => h.name).join(' & '), cls: g.others?.length ? 'party' : g.hero.cls, day: g.day, by,
		x: Math.round(x + dx), y: Math.round(y + dy), at: g.trip ? null : g.at,
		where: g.trip ? (from === to ? `near ${from}` : `between ${from} and ${to}`) : placeById[g.at].name,
	}].slice(-60);
}

const text = (s) => typeof s === 'string' && s.length < 120;
/** Only what looks like a stone (it may come from a file). @returns {any[]} */
export const cleanStones = (list) => (Array.isArray(list) ? list.filter((s) => s && [s.id, s.name, s.cls, s.by, s.where].every(text) && [s.x, s.y, s.day].every(Number.isFinite) && (s.at === null || PLACES.some((p) => p.id === s.at))) : []);
/** Several lists as one, every stone once. */
export const allStones = (...lists) => [...new Map(lists.flatMap(cleanStones).map((s) => [s.id, s])).values()].slice(-100);

const read = (g) => g.flags.graves ?? [];
/** A stone of somebody else that this hero has not seen yet, next to the road. */
export const stoneNear = (g, [x, y]) => (g.stones ?? []).find((s) => !s.at && !read(g).includes(s.id) && Math.hypot(s.x - x, s.y - y) < 22);
/** The same, in the place where the hero is now. */
export const stoneHere = (g) => (g.stones ?? []).find((s) => s.at === g.at && !read(g).includes(s.id));
