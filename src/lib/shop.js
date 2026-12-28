// What Ye Olde Shoppe sells (issue #95), and what the visitor has bought there.
// Gold is in purse.js; things to carry are in inventory.js; golden tokens in knot/token.js.
//
// localStorage "secrets.shop" = { cans: { [soda id]: n }, day, tokens, told: [ids], walkOff? }
//   day, tokens: how many golden tokens were bought on that day
//   told: the cheat codes and secrets the bear gave away
//   walkOff: the Walk-person is switched off

import { now as clock } from './clock.js';
import { testing } from './testing.js';
import { vault } from './vault.js';
import { holiday } from './holidays.js';
import { carries, pickUp } from './inventory.js';
import { addToken } from './knot/token.js';
import { spend } from './purse.js';

/** What a can does to whoever drinks it. */
export const BUFFS = {
	Reflexes: 'everything around you a little slower',
	Toughness: 'the first hit doesn’t count',
	Pep: 'you move a little faster',
	'Big Gulp': 'a bigger paddle, or something bigger to hit',
	Refresh: 'your score counts 10% more',
	'Good Health': 'one mistake is forgiven',
	Luck: 'more of the good stuff shows up',
	'Sweet Tooth': '25% more gold',
	'Big Burp': 'one burp, and everything near you is gone',
	'Second Wind': 'nothing hurts for a while after a hit',
	'Sharp Eyes': 'you see things coming a moment earlier',
	'Sour Face': 'everybody else makes more mistakes',
};

/** @typedef {{ id: string, name: string, from: string, flavor: string, buff: string, colors: string[], price: number }} Soda */
/** @type {Soda[]} */
export const SODAS = [
	// id, name, from, flavor, buff, can and band
	['moxie', 'Moxie', 'USA (Massachusetts)', 'bitter gentian root, once sold as “Nerve Food”', 'Toughness', 'e8751a 1d2b6b'],
	['cheerwine', 'Cheerwine', 'USA (North Carolina)', 'cherry', 'Sweet Tooth', 'b3122b ffffff'],
	['ale-8-one', 'Ale-8-One', 'USA (Kentucky)', 'ginger and citrus', 'Pep', '1f7a3a f2e2b0'],
	['big-red', 'Big Red', 'USA (Texas)', 'red cream soda', 'Big Gulp', 'd81e2c ffffff'],
	['vernors', 'Vernors', 'USA (Detroit)', 'vanilla ginger ale', 'Big Burp', '2f7d3b f2c230'],
	['cel-ray', 'Cel-Ray', 'USA (New York)', 'celery', 'Good Health', '5fae3f f4e9b8'],
	['green-river', 'Green River', 'USA (Iowa and Chicago)', 'bright green lime', 'Luck', '39c934 ffffff'],
	['squirt', 'Squirt', 'USA (Arizona)', 'grapefruit', 'Reflexes', 'f2d21f d8262c'],
	['sun-drop', 'Sun Drop', 'USA', 'citrus, lots of caffeine', 'Sharp Eyes', 'f5c518 1f8a3a'],
	['jolt-cola', 'Jolt Cola', 'USA', 'cola, even more caffeine', 'Reflexes', 'c8102e f7d417'],
	['jarritos-tamarindo', 'Jarritos Tamarindo', 'Mexico', 'tamarind', 'Pep', 'a35a2a f3a83b'],
	['sidral-mundet', 'Sidral Mundet', 'Mexico', 'apple', 'Good Health', 'c9861f b3122b'],
	['materva', 'Materva', 'Cuba, now Miami', 'yerba mate', 'Reflexes', 'e3b22a 1f6b3a'],
	['jupina', 'Jupiña', 'Cuba, now Miami', 'pineapple', 'Sweet Tooth', 'f7c325 2f8a3f'],
	['ironbeer', 'Ironbeer', 'Cuba, now Miami', 'like a fruitier Dr Pepper', 'Toughness', 'a3121f 1c2f6b'],
	['kola-champagne', 'Kola Champagne', 'Puerto Rico', 'sweet, bright orange cream soda', 'Sweet Tooth', 'f08a1f ffffff'],
	['ting', 'Ting', 'Jamaica', 'grapefruit, tart and sweet', 'Refresh', '2f8f3f f5d83b'],
	['postobon-manzana', 'Postobón Manzana', 'Colombia', 'apple', 'Big Gulp', 'f06a9a ffffff'],
	['inca-kola', 'Inca Kola', 'Peru', 'lemon verbena, people say bubble gum', 'Luck', 'f7d51d 1c4fa0'],
	['guarana-antarctica', 'Guaraná Antarctica', 'Brazil', 'guaraná', 'Pep', '1f8a3f d8262c'],
	['guarana-jesus', 'Guaraná Jesus', 'Brazil (Maranhão)', 'pink guaraná with cinnamon', 'Luck', 'f45fa5 ffffff'],
	['irn-bru', 'Irn-Bru', 'Scotland', 'hard to describe, very orange', 'Toughness', 'f47a1f 1c4fa0'],
	['vimto', 'Vimto', 'England', 'grape, raspberry, blackcurrant and spices', 'Refresh', '5a1f6b d8264c'],
	['dandelion-and-burdock', 'Dandelion & Burdock', 'England', 'roots and herbs', 'Sharp Eyes', '4a2a1a c9a15a'],
	['tizer', 'Tizer', 'England', 'orange-colored citrus', 'Pep', 'e8421f ffffff'],
	['orangina', 'Orangina', 'France', 'orange, with pulp', 'Refresh', 'f58a1f 1c4fa0'],
	['rivella', 'Rivella', 'Switzerland', 'milk whey', 'Good Health', 'c8102e 1c4fa0'],
	['almdudler', 'Almdudler', 'Austria', 'alpine herbs', 'Good Health', 'c8202e 2f7d3b'],
	['spezi', 'Spezi', 'Germany', 'cola and orange', 'Big Gulp', 'e87a1f 5a2a7a'],
	['club-mate', 'Club-Mate', 'Germany', 'mate tea, the hackers’ drink', 'Reflexes', '1c4fa0 f2c230'],
	['chinotto', 'Chinotto', 'Italy', 'bitter myrtle-leaved orange', 'Sour Face', '3a1a12 d8262c'],
	['kinnie', 'Kinnie', 'Malta', 'bitter orange and wormwood', 'Sour Face', 'c8501a f2e2b0'],
	['cockta', 'Cockta', 'Slovenia', 'rose hip and 11 herbs', 'Sharp Eyes', 'a3121f f2e2b0'],
	['kofola', 'Kofola', 'Czechia and Slovakia', 'herbal cola', 'Big Gulp', '5a2a1a f2c230'],
	['solo', 'Solo', 'Norway', 'orange', 'Second Wind', 'f58a1f ffffff'],
	['trocadero', 'Trocadero', 'Sweden', 'apple and orange, with caffeine', 'Reflexes', 'd88a2a 1f6b3a'],
	['appelsin', 'Appelsín', 'Iceland', 'orange', 'Refresh', 'f57a1f ffffff'],
	['tarkhuna', 'Tarkhuna', 'Georgia', 'bright green tarragon', 'Luck', '19b356 ffffff'],
	['baikal', 'Baikal', 'Russia', 'cola with herbs', 'Second Wind', '14463a d9b84a'],
	['uludag-gazoz', 'Uludağ Gazoz', 'Turkey', 'sweet lemonade', 'Sweet Tooth', 'e9f2f5 1f8a3f'],
	['hamoud', 'Hamoud', 'Algeria', 'lemon-lime', 'Second Wind', 'f4f4f4 2f7d3b'],
	['stoney-tangawizi', 'Stoney Tangawizi', 'South and East Africa', 'fierce ginger beer', 'Toughness', '8a5a2a f2e2b0'],
	['thums-up', 'Thums Up', 'India', 'strong, spicy cola', 'Big Burp', '1c3f8a d8262c'],
	['bovonto', 'Bovonto', 'India (Tamil Nadu)', 'grape', 'Sweet Tooth', '4a1530 e8c23b'],
	['ramune', 'Ramune', 'Japan', 'lemon-lime, with a marble in the bottle', 'Luck', '7fd3ee ffffff'],
	['milkis', 'Milkis', 'South Korea', 'milk and fizz', 'Good Health', 'cfe9f7 2a6fc0'],
	['landp', 'L&P', 'New Zealand', 'lemon and mineral water', 'Sour Face', 'e8c23b 5a2a1a'],
	['bundaberg-ginger-beer', 'Bundaberg Ginger Beer', 'Australia', 'brewed ginger beer', 'Big Burp', 'b8752a f2e2b0'],
].map(([id, name, from, flavor, buff, colors], i) => ({ id, name, from, flavor, buff, colors: colors.split(' ').map((c) => `#${c}`), price: 40 + ((i * 7) % 17) * 5 }));
/** The store's own brand. */
export const COLA = { id: 'olde-cola', name: 'Olde Cola', from: 'the back room', flavor: 'brown', buff: 'It’s very cheap', colors: ['#6b5a4a', '#8f8272'], price: 5 };
export const sodaById = Object.fromEntries([...SODAS, COLA].map((s) => [s.id, s]));

export const TOKENS_A_DAY = 5;
/** Everything else. once: one is enough. @type {{ id: string, name: string, price: number, text: string, once?: boolean }[]} */
export const GOODS = [
	{ id: 'token', name: 'Golden token', price: 100, text: 'One more try in the labyrinth.' },
	{ id: 'hint', name: 'Hint to a secret', price: 250, text: 'One you haven’t found. No refunds.' },
	{ id: 'code', name: 'Cheat code', price: 500, text: 'One you haven’t used. You didn’t get it from me.' },
	{ id: 'foot', name: 'Lucky Rabbit’s foot', price: 77, text: 'Does nothing.', once: true },
	{ id: 'rocks', name: 'Rock Collection', price: 150, text: 'Ooo, shiny.', once: true },
	{ id: 'brick', name: 'Brick phone', price: 300, text: 'Indestructible. The snake game isn’t included.', once: true },
	{ id: 'razor', name: 'Razor phone', price: 400, text: 'Flips open. Flips shut. That’s the whole thing.', once: true },
	{ id: 'walk', name: 'Walk-person', price: 600, text: 'Plays music whenever it feels like it, wherever you are.', once: true },
	{ id: 'gem', name: 'Gem', price: 99999, text: 'Does nothing, but expensively.', once: true },
];

const KEY = 'secrets.shop';
/** @type {{ cans: Record<string, number>, day: number, tokens: number, told: string[], walkOff?: boolean }} */
let here = { cans: {}, day: 0, tokens: 0, told: [] };
export const today = () => Math.floor(Date.now() / 864e5);
/** The day for "5 tokens a day": setting the clock back doesn't bring new ones. */
const tokenDay = () => Math.floor(clock() / 864e5);

function read() {
	try {
		const v = JSON.parse(vault.getItem(KEY) || 'null') ?? {};
		const cans = Object.fromEntries(Object.entries(v.cans ?? {}).filter(([id, n]) => sodaById[id] && Number.isInteger(n) && n > 0));
		return { cans, day: Number(v.day) || 0, tokens: Number(v.tokens) || 0, told: Array.isArray(v.told) ? v.told : [], ...(v.walkOff === true && { walkOff: true }) };
	} catch {
		return here;
	}
}
function write(v) {
	here = v;
	try {
		vault.setItem(KEY, JSON.stringify(v));
	} catch {}
}

/** The cans in the bag. @returns {Record<string, number>} */
export const cans = () => read().cans;
export const tokensLeft = () => {
	const v = read();
	return TOKENS_A_DAY - (v.day === tokenDay() ? v.tokens : 0);
};
export const told = () => read().told;
export const tell = (id) => {
	const v = read();
	write({ ...v, told: [...new Set([...v.told, id])] });
};
export const walkOff = () => Boolean(read().walkOff);
export const setWalkOff = (/** @type {boolean} */ off) => write({ ...read(), walkOff: off });

/** 15% off everything on the big US holidays. For testing: ?holiday=2027-07-04 in the address. @returns {string} which one, or '' */
export function sale() {
	const [y, m, d] = (testing('holiday') ?? '').split('-').map(Number);
	return holiday(y && m && d ? new Date(y, m - 1, d) : new Date());
}
/** What something costs today. @param {{ price: number }} x */
export const priceOf = (x) => (sale() ? Math.round(x.price * 0.85) : x.price);

/** Six sodas a day, the same for everybody. In 8 days all 48 have been on the shelf. */
export function shelf(day = today()) {
	let seed = Math.floor(day / 8) * 7919 + 13;
	const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
	const all = [...SODAS];
	for (let i = all.length - 1; i > 0; i--) {
		const j = Math.floor(next() * (i + 1));
		[all[i], all[j]] = [all[j], all[i]];
	}
	return all.slice((day % 8) * 6, (day % 8) * 6 + 6);
}

/** A four-pack. @param {string} id @returns {boolean} false: not enough gold */
export function buySoda(id) {
	if (!spend(priceOf(sodaById[id]))) return false;
	const v = read();
	write({ ...v, cans: { ...v.cans, [id]: (v.cans[id] ?? 0) + 4 } });
	return true;
}
/** One more can of each. @param {string[]} ids */
export function addCans(ids) {
	const v = read();
	write({ ...v, cans: { ...v.cans, ...Object.fromEntries(ids.map((id) => [id, (v.cans[id] ?? 0) + 1])) } });
}
/** One can out of the bag. @param {string} id @returns {boolean} false: there was none */
export function takeCan(id) {
	const v = read();
	if (!v.cans[id]) return false;
	write({ ...v, cans: { ...v.cans, [id]: v.cans[id] - 1 } });
	return true;
}
/** A golden token or a thing (the hint and the code are up to the page). @returns {'' | 'poor' | 'out'} what went wrong */
export function buyGood(id) {
	const good = GOODS.find((x) => x.id === id);
	if (id === 'token' ? tokensLeft() <= 0 : good.once && carries(id)) return 'out';
	if (!spend(priceOf(good))) return 'poor';
	if (id === 'token') {
		const v = read();
		write({ ...v, day: tokenDay(), tokens: TOKENS_A_DAY - tokensLeft() + 1 });
		addToken();
	} else if (good.once) pickUp(id);
	return '';
}
