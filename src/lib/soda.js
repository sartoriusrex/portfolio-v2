// The can somebody is drinking (Ye Olde Shoppe, issue #95), and what it does in the games.
// One can at a time, for 3 minutes of play (fun-size candy: one): the time only runs while a game runs. None of it
// works on impossible (helpFor() in scripts/roll/levels.js).
//
// localStorage "secrets.soda" = { name, buff, left: <ms> }
//   buff: one of BUFFS in shop.js, "Olde Cola", or "Fun Size"

import { vault } from './vault.js';

const KEY = 'secrets.soda';
export const SODA_MS = 3 * 60 * 1000;
const EVENT = 'sodachange';
export const COLA_BUFF = 'Olde Cola';
/** A third of Pep, for a third of the time (Halloween, issue #123). */
export const CANDY_BUFF = 'Fun Size';

const NEBULA = 'nebula-swarm-gauntlet';
const RAPTOR = 'banana-raptor-sprint';
const PADDLE = 'paddle-fury-twentyone';
const SLALOM = 'goat-chased-slalom';
const NOODLE = 'labyrinth-noodle-crawl';
const CRUMBS = 'moonlit-larder-scamper';
const BUNNIES = 'cosmic-dustbunny-roundup';
const MOTHS = 'itchy-sweater-vigil';
const FEUD = 'grudge-gouda-rooftops';
const CATS = 'drowsy-cushion-parade';
const EGGS = 'grumpy-henhouse-fizz';
const HOP = 'soggy-parcel-boulevard';
const MOLE = 'bargain-burrow-bubbles';
const FORT = 'prickly-pillow-uprising';
const PIPES = 'impatient-walrus-plumbing';
const TOAST = 'hasty-crumpet-barrage';
const HEARTS = 'queen-spade-heartbreak';
const SOLITAIRE = 'velvet-deck-patience';

/** What each buff does in each game. No entry: nothing. @type {Record<string, Record<string, string>>} */
export const SODA_EFFECTS = {
	Reflexes: {
		[FEUD]: 'your rival learns more slowly',
		[CATS]: 'the clock runs more slowly',
		[EGGS]: 'weasels, foxes and badgers are slower',
		[HOP]: 'traffic, the river and the clock are 12% slower',
		[MOLE]: 'slugs, beetles and potatoes are 12% slower',
		[FORT]: 'the hedgehog and everything that falls are 12% slower',
		[PIPES]: 'the water is 12% slower',
		[TOAST]: 'everything in the sky is 12% slower',
		[MOTHS]: 'the moths are 12% slower',
		[BUNNIES]: 'the bunnies and the sock are 12% slower',
		[CRUMBS]: 'the cats are 12% slower',
		[NEBULA]: 'aliens and their bullets 12% slower',
		[RAPTOR]: 'everything comes at you 12% slower',
		[PADDLE]: 'the ball and the computer 12% slower',
		[SLALOM]: 'the Goat and the other skiers 12% slower',
		[NOODLE]: 'the noodle crawls 12% slower',
		[SOLITAIRE]: 'the clock runs 12% slower',
	},
	Toughness: {
		[FEUD]: 'the first cheese that hits you doesn’t hurt',
		[CATS]: 'the first cat you wake goes back to sleep',
		[EGGS]: 'the first one to catch you only gets a few feathers',
		[HOP]: 'the first thing that gets you is only a bump',
		[MOLE]: 'the first thing that gets you is only a bump',
		[FORT]: 'the first time the hedgehog falls down, the floor is soft',
		[PIPES]: 'tape holds the first leak for 8 seconds',
		[TOAST]: 'the first walnut bounces off',
		[MOTHS]: 'the first moth can’t bite through',
		[BUNNIES]: 'the first hit doesn’t hurt',
		[CRUMBS]: 'the first cat that gets you doesn’t hurt',
		[NEBULA]: 'the first hit bounces off your ship',
		[RAPTOR]: 'the first hit doesn’t hurt',
		[PADDLE]: 'your first miss doesn’t count',
		[SLALOM]: 'you ski right through the first thing you hit',
		[NOODLE]: 'the first bonk only stops you for a second',
		[HEARTS]: 'up to 5 points off every hand you sip through',
	},
	Pep: {
		[FEUD]: 'you aim 10% faster',
		[CATS]: 'the clock runs 10% slower',
		[EGGS]: 'the hen walks 10% faster',
		[HOP]: 'you hop 10% faster',
		[MOLE]: 'you walk and dig 10% faster',
		[FORT]: 'the trampoline is 10% faster',
		[PIPES]: 'the water is 10% slower, and you swap pipes faster',
		[TOAST]: 'the toaster turns and loads 10% faster',
		[MOTHS]: 'you throw and aim 10% faster',
		[BUNNIES]: 'you turn and fly 10% faster',
		[CRUMBS]: 'the mouse is 10% faster',
		[NEBULA]: 'your ship is 10% faster',
		[RAPTOR]: 'you jump a little higher',
		[PADDLE]: 'your paddle is 10% faster',
		[SLALOM]: 'you ski 10% faster',
		[NOODLE]: 'the noodle is 10% faster. Good luck',
	},
	'Big Gulp': {
		[FEUD]: 'your cheese makes bigger holes',
		[CATS]: 'your first cushion opens a bigger patch',
		[EGGS]: 'your eggs stink one tile further',
		[HOP]: 'you land on logs and hippos from further away',
		[MOLE]: 'your bubbles fly one tile further',
		[FORT]: 'a wider trampoline',
		[PIPES]: 'the first two pipes are already there',
		[TOAST]: 'bigger slices of toast',
		[MOTHS]: 'your slippers are bigger',
		[BUNNIES]: 'your shots are bigger',
		[CRUMBS]: 'you eat crumbs from one step away',
		[NEBULA]: 'the aliens are easier to hit',
		[RAPTOR]: 'you grab fruit from further away',
		[PADDLE]: 'your paddle is 15% taller',
		[SLALOM]: 'gates count from further away',
		[NOODLE]: 'you eat snacks from one step away',
	},
	Refresh: {
		[FEUD]: '10% more points',
		[CATS]: '10% more points',
		[EGGS]: '10% more points',
		[HOP]: '10% more points',
		[MOLE]: '10% more points',
		[FORT]: '10% more points',
		[PIPES]: '10% more points',
		[TOAST]: '10% more points',
		[MOTHS]: '10% more points',
		[BUNNIES]: '10% more points',
		[CRUMBS]: '10% more points',
		[NEBULA]: '10% more points',
		[RAPTOR]: 'every second counts 10% more',
		[PADDLE]: 'your points count 10% more',
		[SLALOM]: '10% more points',
		[NOODLE]: 'snacks count 10% more',
		[HEARTS]: '10% fewer points for you',
		[SOLITAIRE]: 'your time counts 10% less',
	},
	'Good Health': {
		[FEUD]: 'one more try when your HP is gone',
		[CATS]: 'one more try when your lives are gone',
		[EGGS]: 'one more try when your lives are gone',
		[HOP]: 'one more try when your lives are gone',
		[MOLE]: 'one more try when your lives are gone',
		[FORT]: 'one more try when your lives are gone',
		[PIPES]: 'one more try when your lives are gone',
		[TOAST]: 'one more try when your lives are gone',
		[MOTHS]: 'one more try when the sweater is gone',
		[BUNNIES]: 'one more try when your lives are gone',
		[CRUMBS]: 'one more try when your lives are gone',
		[NEBULA]: 'one lost ship is free',
		[RAPTOR]: 'the hit that would end your run doesn’t',
		[PADDLE]: 'the miss that would lose you a game doesn’t count',
		[SLALOM]: 'your last crash is forgiven',
		[NOODLE]: 'one bonk is forgiven',
		[SOLITAIRE]: 'on hard: one more time through the stock',
	},
	Luck: {
		[FEUD]: 'some rivals are golden and count double',
		[CATS]: 'one cushion in every room is golden: 500 points',
		[EGGS]: 'two more gifts under the hay',
		[HOP]: 'cookies and parcels count double',
		[MOLE]: 'the golden carrot comes after one potato and counts double',
		[FORT]: 'more pillows hide something, and biscuits count double',
		[PIPES]: 'some pipes are golden and count double',
		[TOAST]: 'some gulls and squirrels are golden and count double',
		[MOTHS]: 'some moths are golden and count double',
		[BUNNIES]: 'some bunnies are golden and count double',
		[CRUMBS]: 'some crumbs count double',
		[NEBULA]: 'some aliens are worth double',
		[RAPTOR]: 'more fruit trees',
		[SLALOM]: 'more gates and ramps',
		[NOODLE]: 'some snacks count double',
		[HEARTS]: 'you’re never dealt the Queen of spades',
		[SOLITAIRE]: 'your next deal is a kind one',
	},
	'Big Burp': {
		[FEUD]: 'you burp the first cheese that hits you back at your rival',
		[CATS]: 'you burp the first cat you wake out of the room',
		[EGGS]: 'when somebody catches you, you burp everybody nearby out of the yard, once',
		[HOP]: 'the first thing that gets you is burped away, with everybody on the road',
		[MOLE]: 'the first one to catch you is burped into a bubble, with everybody nearby',
		[FORT]: 'the first time the hedgehog falls down, it is burped back up, and the lowest row pops',
		[PIPES]: 'the first leak is burped four pipes back',
		[TOAST]: 'the first full side is burped off the table',
		[MOTHS]: 'the first moth that gets through is burped away, with all the others',
		[BUNNIES]: 'the first hit gets burped away, with everything near you',
		[CRUMBS]: 'the first cat that gets you is burped home, with the others around you',
		[NEBULA]: 'the first hit gets burped away, with everything near you',
		[RAPTOR]: 'the first hit gets burped away, with everything near you',
		[PADDLE]: 'you burp the first ball you miss back over the net',
		[SLALOM]: 'you burp the first thing you hit off the slope, or the Goat',
		[NOODLE]: 'you burp a hole into the first wall you hit, or your tail off',
		[HEARTS]: 'when you take the Queen of spades, you burp her at somebody else',
		[SOLITAIRE]: 'one burp turns a card over in every pile',
	},
	'Second Wind': {
		[FEUD]: 'after a direct hit on you, your rival is further off the mark',
		[CATS]: '30 more seconds for every cat you wake',
		[EGGS]: '5 safe seconds after a lost life, not 2.5',
		[HOP]: '10 more seconds on the clock after a lost life',
		[MOLE]: '5 safe seconds after a lost life, not 1',
		[FORT]: '8 slower seconds after a lost life',
		[PIPES]: 'the water waits 10 seconds longer after a lost life',
		[TOAST]: '10 slower seconds after a lost life',
		[MOTHS]: 'after a hole, the other moths wait 2 seconds longer',
		[BUNNIES]: 'you’re safe for 2 seconds longer after a lost life',
		[CRUMBS]: 'you’re safe for 2 seconds after a lost life',
		[NEBULA]: 'a new ship is safe for 2 seconds longer',
		[RAPTOR]: 'nothing hurts for 2 seconds after a hit',
		[PADDLE]: 'after a lost point, the ball starts slowly',
		[SLALOM]: 'you’re safe for 2 seconds longer after a crash',
	},
	'Sharp Eyes': {
		[FEUD]: 'you see the first half of your throw',
		[CATS]: 'three cats are marked for you in every room',
		[EGGS]: 'you see which bale the hatch is under',
		[HOP]: 'you see which hippos dive, and the dog before it comes out',
		[MOLE]: 'you see who is about to come through the earth',
		[FORT]: 'you see where the hedgehog comes down, and which pillows hide something',
		[PIPES]: 'you see two more of the next pipes',
		[TOAST]: 'dots show where the toast will fly',
		[MOTHS]: 'you see where the moths are headed',
		[BUNNIES]: 'you see where your shots will go',
		[CRUMBS]: 'you see where every cat wants to go',
		[NEBULA]: 'you see where the bullets will come down',
		[RAPTOR]: 'you run further back and see more',
		[PADDLE]: 'you see where the ball will reach you',
		[SLALOM]: 'you see what’s below the edge',
		[NOODLE]: 'you see where the noodle is headed',
		[HEARTS]: 'you see who has the Queen of spades',
		[SOLITAIRE]: 'you see the next card in the stock',
	},
	'Sour Face': {
		[FEUD]: 'your rival aims worse',
		[CATS]: 'two cats fewer in every room',
		[EGGS]: 'nobody follows you',
		[HOP]: 'no dog waits behind a door',
		[MOLE]: 'they come through the earth half as often',
		[FORT]: 'no cat, and no hot irons',
		[PIPES]: 'no crates of ducks in the way',
		[TOAST]: 'no crows',
		[MOTHS]: 'the moths need a second longer to find the wool',
		[BUNNIES]: 'the sock shoots further off the mark',
		[CRUMBS]: 'the cats take a wrong turn now and then',
		[NEBULA]: 'every third alien forgets to shoot',
		[RAPTOR]: 'whatever flies misses you more often',
		[PADDLE]: 'the computer misreads the ball more',
		[SLALOM]: 'the Goat is bad at steering',
		[HEARTS]: 'the others play a random card now and then',
	},
	[CANDY_BUFF]: {
		[FEUD]: 'you aim 3% faster',
		[CATS]: 'the clock runs 3% slower',
		[EGGS]: 'the hen walks 3% faster',
		[HOP]: 'you hop 3% faster',
		[MOLE]: 'you walk and dig 3% faster',
		[MOTHS]: 'you throw and aim 3% faster',
		[BUNNIES]: 'you turn and fly 3% faster',
		[CRUMBS]: 'the mouse is 3% faster',
		[NEBULA]: 'your ship is 3% faster',
		[RAPTOR]: 'you jump a tiny bit higher',
		[PADDLE]: 'your paddle is 3% faster',
		[FORT]: 'the trampoline is 3% faster',
		[PIPES]: 'the water is 3% slower',
		[TOAST]: 'the toaster turns and loads 3% faster',
		[SLALOM]: 'you ski 3% faster',
	},
	[COLA_BUFF]: {
		[FEUD]: 'you aim more slowly, 10% fewer points, and hiccups',
		[CATS]: 'the clock runs faster, 10% fewer points, and hiccups',
		[EGGS]: 'the hen walks more slowly, 10% fewer points, and hiccups',
		[HOP]: 'slower hops, 10% fewer points, and hiccups',
		[MOLE]: 'you dig more slowly, 10% fewer points, and hiccups',
		[FORT]: 'a slower trampoline, 10% fewer points, and hiccups',
		[PIPES]: 'the water is faster, 10% fewer points, and hiccups',
		[TOAST]: 'the toaster is slower, 10% fewer points, and hiccups',
		[MOTHS]: 'slower throws, 10% fewer points, and hiccups',
		[BUNNIES]: 'a slower vacuum cleaner, 10% fewer points, and hiccups',
		[CRUMBS]: 'a slower mouse, 10% fewer points, and hiccups',
		[NEBULA]: 'a slower ship that’s easier to hit, 10% fewer points, and hiccups',
		[RAPTOR]: 'lower jumps, easier to hit, 10% less for every second, and hiccups',
		[PADDLE]: 'a slower, smaller paddle, 10% less for your points, and hiccups',
		[SLALOM]: 'slower, easier to hit, 10% fewer points, and hiccups',
		[NOODLE]: 'a jittery noodle, 10% less for every snack, and hiccups',
		[HEARTS]: '10% more points for you, and hiccups',
		[SOLITAIRE]: 'your time counts 10% more, and hiccups',
	},
};
/** What a buff does in one game, or '' for nothing. */
export const effectIn = (slug, buff) => (buff === 'Sweet Tooth' ? '25% more gold at the end' : (SODA_EFFECTS[buff]?.[slug] ?? ''));

/** @typedef {{ name: string, buff: string, left: number }} Drink */
/** @returns {Drink | null} */
function read() {
	try {
		const v = JSON.parse(vault.getItem(KEY) || 'null');
		if (typeof v?.name !== 'string' || typeof v.buff !== 'string' || !(v.left > 0)) return null;
		return { name: v.name, buff: v.buff, left: Math.min(v.left, SODA_MS) };
	} catch {
		return now;
	}
}
/** @type {Drink | null} */
let now = null;
now = read();
function save() {
	try {
		if (now) vault.setItem(KEY, JSON.stringify(now));
		else vault.removeItem(KEY);
	} catch {}
}
const notify = () => dispatchEvent(new CustomEvent(EVENT));
/** @param {() => void} cb */
export const onSodaChange = (cb) => addEventListener(EVENT, cb);
// (The admin page reads the list above while the site is built: no browser there.)
globalThis.addEventListener?.('storage', (e) => {
	if (e.key !== KEY && e.key !== null) return;
	now = read();
	notify();
});

export const sodaNow = () => now;
export const sodaLeft = () => now?.left ?? 0;
/** Opens a can; it replaces the one before. @param {{ name: string, buff: string }} soda */
export function drink({ name, buff }) {
	now = { name, buff, left: buff === CANDY_BUFF ? SODA_MS / 3 : SODA_MS };
	save();
	notify();
}
export function finishSoda() {
	now = null;
	save();
	notify();
}

// ---------- one game ----------

/** The buffs that worked at some point in this run. */
const tasted = new Set();
export const hasTasted = (/** @type {string} */ buff) => tasted.has(buff);

/**
 * What a game asks. Everything is live, so a can that runs out halfway stops working at once.
 * @param {() => boolean} ok false on impossible
 * @param {(buff: string, text: string) => void} usedUp tells the player
 * @param {string} slug the game: a can that does nothing in it keeps its time
 */
export function sodaHelp(ok, usedUp, slug) {
	let last = 0;
	let timer = 0;
	let saved = 0;
	const is = (/** @type {string} */ buff) => now !== null && now.buff === buff && ok();
	const tick = () => {
		const t = performance.now();
		const dt = Math.min(1000, t - last);
		last = t;
		if (!now || !ok() || !effectIn(slug, now.buff)) return;
		tasted.add(now.buff);
		now.left -= dt;
		if (now.left <= 0) return finishSoda();
		if (t - saved > 1000) {
			saved = t;
			save();
		}
	};
	return {
		is,
		/** The buff that works right now, or ''. */
		buff: () => (now && ok() ? now.buff : ''),
		/** For what works a single time: true once, and the can is empty. */
		once(/** @type {string} */ buff, /** @type {string} */ text) {
			if (!is(buff)) return false;
			tasted.add(buff);
			finishSoda();
			usedUp(buff, text);
			return true;
		},
		/** How fast the world runs, how fast you are, what a point is worth. */
		world: () => (is('Reflexes') ? 0.88 : 1),
		speed: () => (is('Pep') ? 1.1 : is(CANDY_BUFF) ? 1.03 : is(COLA_BUFF) ? 0.9 : 1),
		score: () => (is('Refresh') ? 1.1 : is(COLA_BUFF) ? 0.9 : 1),
		/** A new run; then run(true / false) as play goes on or stops. */
		newRun: () => tasted.clear(),
		run(/** @type {boolean} */ on) {
			clearInterval(timer);
			if (timer) tick();
			timer = 0;
			save();
			if (!on) return;
			last = performance.now();
			tick();
			timer = window.setInterval(tick, 250);
		},
		playing: () => timer !== 0,
		/** For a score: { can: true } if a can had a hand in it. */
		mark: () => (tasted.size ? { can: true } : {}),
	};
}
