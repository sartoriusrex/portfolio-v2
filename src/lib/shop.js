// What Ye Olde Shoppe sells (issue #95), and what the visitor has bought there.
// Gold is in purse.js; things to carry are in inventory.js; golden tokens in knot/token.js.
//
// localStorage "secrets.shop" = { cans: { [soda or snack id]: n }, day, tokens, told: [ids], walkOff?,
//                                fresh?, glasses?, lit?, policies? }
//   day, tokens: how many golden tokens were bought on that day
//   told: the cheat codes and secrets the bear gave away
//   walkOff: the Walk-person is switched off
//   fresh: the last day on which the leftovers can be eaten
//   glasses: the year they are in the shape of
//   lit: until when the sparkler burns (ms)
//   policies: { [id]: what was paid for it } insurance for the adventure (insurance.js)

import { now as clock } from './clock.js';
import { testing } from './testing.js';
import { vault } from './vault.js';
import { holiday, holidaysAt } from './holidays.js';
import { POLICIES, ZURICH } from './insurance.js';
import { carries, pickUp, useUp } from './inventory.js';
import { addToken } from './knot/token.js';
import { earn, spend } from './purse.js';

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
/**
 * What there is to eat (and one red drink), sold only around a holiday (SPECIALS). It lives in the bag with the
 * cans and is used up in the same places. meal: how much health it gives back in the adventure (1: all of it).
 * @type {(Soda & { snack: true, art: string, verb: string, meal?: number, days?: number })[]}
 */
export const SNACKS = [
	{ id: 'cervelat', name: 'Cervelat', from: 'Switzerland', flavor: 'sausage, cut open at both ends so that it curls over the fire', buff: 'Toughness', art: 'cervelat', verb: 'Eat' },
	{ id: 'peanuts', name: 'Peanuts and tangerines', from: 'St. Nicholas’s own sack', flavor: 'one bag, mostly shells', buff: 'Good Health', art: 'peanuts', verb: 'Eat' },
	{ id: 'bunny', name: 'Chocolate bunny', from: 'Switzerland', flavor: 'milk chocolate. Somebody has bitten off the ears. The bear says that it wasn’t him', buff: '', art: 'bunny', verb: 'Eat', meal: 1 },
	{ id: 'candy', name: 'Fun-size candy', from: 'a plastic pumpkin', flavor: 'a third of a candy bar. Nobody knows what’s fun about that', buff: 'Fun Size', art: 'candy', verb: 'Eat' },
	{ id: 'leftovers', name: 'Thanksgiving leftovers', from: 'the bear’s fridge', flavor: 'turkey, stuffing, and something orange with marshmallows on top', buff: '', art: 'leftovers', verb: 'Eat', meal: 0.5, days: 4 },
	{ id: 'red-drink', name: 'Strawberry soda', from: 'USA (Texas)', flavor: 'red, because on Juneteenth the drinks are red', buff: 'Refresh', art: 'reddrink', verb: 'Drink' },
].map((s) => ({ ...s, colors: [], price: 0, snack: true }));
export const sodaById = Object.fromEntries([...SODAS, COLA, ...SNACKS].map((s) => [s.id, s]));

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

/**
 * Around the holidays (two days before until the end, holidays.js), priced in dollars or francs. A snack goes into
 * the bag n at a time; everything else is one per visitor.
 * @type {{ id: string, name: string, on: string[], cost: number, money: '$' | 'CHF', text: string, n?: number }[]}
 */
export const SPECIALS = [
	{ id: 'cervelat', name: 'Cervelat', on: ['national'], cost: 6, money: 'CHF', n: 1, text: 'The Swiss national sausage. It grills over the fire on the first of August.' },
	{ id: 'flag', name: 'Swiss flag', on: ['national'], cost: 20, money: 'CHF', text: 'Does nothing. It’s square. That’s not a mistake, that’s Switzerland.' },
	{ id: 'policy', name: 'Insurance', on: ['berchtold', 'easter', 'ascension', 'whit', 'national', 'nicholas', 'stephen'], cost: 90, money: 'CHF', text: '' },
	{ id: 'zurich', name: ZURICH.name, on: ['berchtold', 'easter', 'ascension', 'whit', 'national', 'nicholas', 'stephen'], cost: 9999, money: 'CHF', text: 'Covers catastrophes. Right before the certain end, on your last life in any game or in a boss fight in the adventure, a red helicopter comes and gets you and everybody with you. Once. Not on impossible: they read the small print, too.' },
	{ id: 'bunny', name: 'Chocolate bunny', on: ['easter'], cost: 14, money: 'CHF', n: 1, text: 'The ears are gone. It was like that when I got it.' },
	{ id: 'peanuts', name: 'Peanuts and tangerines', on: ['nicholas'], cost: 9, money: 'CHF', n: 1, text: 'What Swiss kids get from St. Nicholas if they were good. I hear that goats like it, too.' },
	{ id: 'lamp', name: 'Leg lamp', on: ['christmas', 'stephen'], cost: 120, money: '$', text: 'A lamp in the shape of a leg. It’s the ugliest thing I sell, and it’s really bright.' },
	{ id: 'glasses', name: 'Glasses in the shape of the year', on: ['newyear', 'berchtold'], cost: 15, money: '$', text: 'They do nothing. Next year they’ll do even less.' },
	{ id: 'broom', name: 'Broom', on: ['mlk'], cost: 12, money: '$', text: 'Today is a day for helping out in the neighborhood. The broom does nothing unless you do.' },
	{ id: 'coupon', name: 'Mattress coupon', on: ['presidents'], cost: 1, money: '$', text: '70% off a mattress, because that’s how America honors its presidents. The mattress store closed in 1997.' },
	{ id: 'poppy', name: 'Paper poppy', on: ['memorial'], cost: 3, money: '$', text: 'You wear it for the ones who didn’t come home. That’s all it does, and it’s enough.' },
	{ id: 'red-drink', name: 'Strawberry soda', on: ['juneteenth'], cost: 6, money: '$', n: 1, text: 'Red drinks are the tradition on Juneteenth, the day the last enslaved people in Texas heard that they were free.' },
	{ id: 'sparkler', name: 'Sparkler', on: ['july4'], cost: 5, money: '$', text: 'Light it in your inventory. It makes little fireworks for a minute, on whatever page you’re on.' },
	{ id: 'dayoff', name: 'Day off', on: ['labor'], cost: 40, money: '$', text: 'One day off, on paper, with a stamp. You’d still have to ask your boss.' },
	{ id: 'candy', name: 'Fun-size candy', on: ['halloween'], cost: 4, money: '$', n: 3, text: 'Three of them. Each one does a third of what a soda does, for a third of the time.' },
	{ id: 'card', name: 'Thank-you card', on: ['veterans'], cost: 4, money: '$', text: 'It’s empty inside. You probably know somebody who served. Write it to them.' },
	{ id: 'leftovers', name: 'Thanksgiving leftovers', on: ['thanksgiving'], cost: 30, money: '$', n: 4, text: 'Four portions. They keep for four days, and after that I don’t want to know.' },
	{ id: 'box', name: 'Box marked “90% OFF”', on: ['blackfriday'], cost: 50, money: '$', text: 'Was $500, now only $50! I won’t tell you what’s in it. I will tell you that it was never $500.' },
];

const KEY = 'secrets.shop';
/** @type {{ cans: Record<string, number>, day: number, tokens: number, told: string[], walkOff?: boolean, fresh?: number, glasses?: number, lit?: number, policies?: Record<string, number> }} */
let here = { cans: {}, day: 0, tokens: 0, told: [] };
export const today = () => Math.floor(Date.now() / 864e5);
/** The day for "5 tokens a day": setting the clock back doesn't bring new ones. */
const tokenDay = () => Math.floor(clock() / 864e5);

function read() {
	try {
		const v = JSON.parse(vault.getItem(KEY) || 'null') ?? {};
		const cans = Object.fromEntries(Object.entries(v.cans ?? {}).filter(([id, n]) => sodaById[id] && Number.isInteger(n) && n > 0 && !(id === 'leftovers' && !(v.fresh >= today()))));
		const policies = Object.fromEntries(Object.entries(v.policies ?? {}).filter(([id, n]) => [ZURICH, ...POLICIES].some((p) => p.id === id) && n > 0));
		const numbers = Object.fromEntries(['fresh', 'glasses', 'lit'].filter((k) => v[k] > 0).map((k) => [k, Number(v[k])]));
		return { cans, day: Number(v.day) || 0, tokens: Number(v.tokens) || 0, told: Array.isArray(v.told) ? v.told : [], ...(v.walkOff === true && { walkOff: true }), ...numbers, ...(Object.keys(policies).length && { policies }) };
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

/** Today, or for testing ?holiday=2027-07-04 in the address. */
function date() {
	const [y, m, d] = (testing('holiday') ?? '').split('-').map(Number);
	return y && m && d ? new Date(y, m - 1, d) : new Date();
}
/** 15% off everything on the big US holidays (not the holiday things: those have the exchange rate). @returns {string} which one, or '' */
export const sale = () => holiday(date());
/** The holidays that have something on the shelf now, those of the next two days included. */
export const feasts = () => holidaysAt(date(), 2);
/** What they have on the shelf. */
export const specials = () => SPECIALS.filter((x) => feasts().some((h) => x.on.includes(h.id)));

/** What a dollar and a franc cost today, in gold: made up, and the same for everybody. */
export function rates(day = today()) {
	const roll = (n) => ((Math.imul(day * 2 + n, 2654435761) >>> 0) % 1000) / 1000;
	return { $: Math.round(100 + roll(0) * 60) / 100, CHF: Math.round(115 + roll(1) * 65) / 100 };
}
/** The price in gold: changed at today's rate and rounded up, and a handling fee on top. The bear never loses. */
export function changed(/** @type {{ cost: number, money: '$' | 'CHF' }} */ x) {
	const gold = Math.ceil(x.cost * rates()[x.money]);
	const fee = 2 + Math.ceil(gold * 0.05);
	return { gold, fee, all: gold + fee };
}
/** The year of the glasses on the shelf: from New Year's Eve on, the new one. */
const glassesNow = () => feasts().find((h) => h.id === 'newyear' || h.id === 'berchtold')?.year ?? 0;
export const glassesYear = () => read().glasses ?? 0;
/** One policy a day, and never one that somebody has already. */
export function policyToday() {
	const mine = read().policies ?? {};
	return POLICIES.map((_, i) => POLICIES[(today() + i) % POLICIES.length]).find((p) => !mine[p.id]) ?? null;
}
export const policies = () => read().policies ?? {};
/** It has happened: the policy is used up, and pays much less than it cost. @returns {{ covered: number, deductible: number, paid: number } | null} */
export function claim(/** @type {string} */ id) {
	const v = read();
	const price = v.policies?.[id];
	if (!price) return null;
	const { [id]: _, ...left } = v.policies ?? {};
	write({ ...v, policies: left });
	const paid = Math.floor(price * 0.3);
	earn(paid);
	return { covered: price, deductible: price - paid, paid };
}

export const hasZurich = () => Boolean(policies()[ZURICH.id]);
/** The helicopter takes off: the policy is used up. @returns {boolean} false: there was none */
export function useZurich() {
	const v = read();
	if (!v.policies?.[ZURICH.id]) return false;
	const { [ZURICH.id]: _, ...left } = v.policies;
	write({ ...v, policies: left });
	return true;
}

export const SPARK_MS = 60000;
/** Lights the sparkler: it is gone after this. */
export function lightSparkler() {
	if (!useUp('sparkler')) return false;
	write({ ...read(), lit: Date.now() + SPARK_MS });
	return true;
}
/** How long it still burns (ms). */
export const sparkLeft = () => Math.max(0, Math.min(SPARK_MS, (read().lit ?? 0) - Date.now()));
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
/** n more cans of each. @param {string[]} ids */
export function addCans(ids, n = 1) {
	const v = read();
	write({ ...v, ...(ids.includes('leftovers') && { fresh: today() + 3 }), cans: { ...v.cans, ...Object.fromEntries(ids.map((id) => [id, (v.cans[id] ?? 0) + n])) } });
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

const pick = (list) => list[Math.floor(Math.random() * list.length)];
/** Is one enough, and is it there already? @param {{ id: string, n?: number }} x */
export function hasSpecial(x) {
	if (x.id === 'policy') return !policyToday();
	if (x.id === ZURICH.id) return hasZurich();
	if (x.id === 'glasses') return carries(x.id) && glassesYear() === glassesNow();
	return !x.n && x.id !== 'box' && carries(x.id);
}
/**
 * Something from the holiday shelf.
 * @param {string} id @returns {{ wrong?: 'poor' | 'out', got?: string }} got: what was in the box, or what the policy is for
 */
export function buySpecial(id) {
	const x = specials().find((s) => s.id === id);
	if (!x || hasSpecial(x)) return { wrong: 'out' };
	const policy = policyToday();
	const price = changed(x).all;
	if (!spend(price)) return { wrong: 'poor' };
	if (x.n) addCans([id], x.n);
	else if (id === ZURICH.id) write({ ...read(), policies: { ...policies(), [id]: price } });
	else if (id === 'policy' && policy) {
		write({ ...read(), policies: { ...policies(), [policy.id]: price } });
		return { got: policy.name };
	} else if (id === 'box') {
		// Something cheap, at its normal price or a little more.
		const what = pick([COLA.id, 'candy', 'red-drink', pick(SODAS).id, ...(carries('foot') ? [] : ['foot'])]);
		if (what === 'foot') pickUp(what);
		else addCans([what], what === COLA.id ? 4 : 1);
		return { got: what === COLA.id ? 'four cans of Olde Cola' : what === 'foot' ? 'a rabbit’s foot' : what === 'candy' ? 'one fun-size candy' : `one can of ${sodaById[what].name}` };
	} else {
		pickUp(id);
		if (id === 'glasses') write({ ...read(), glasses: glassesNow() });
	}
	return {};
}
