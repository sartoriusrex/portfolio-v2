// What the two screens of the adventure share: the terminal page (screen.js)
// and terminal mode (text.js).
import { choose, front, names, note, party, several, view } from '../../lib/adventure/game.js';
import { CLASSES, GEAR, ITEMS, SODA_FIGHT } from '../../lib/adventure/rules.js';
import { aSoda, figures } from '../../lib/adventure/combat.js';
import { placeById } from '../../lib/adventure/world.js';
import { allStones, epitaph } from '../../lib/adventure/graves.js';
import { hearing, hello, play } from './sounds.js';
import { hearThisPage, siteSoundOff } from '../site-sound.js';
import { writeSaves } from '../../lib/adventure/saves.js';
import { noteRocket } from '../../lib/adventure/wins.js';
import { remember } from '../../lib/adventure/story/echoes.js';
import { foundSecrets } from '../../lib/achievements.js';
import { usedCheats } from '../../lib/cheat-log.js';
import { rolls } from '../../lib/rolls.js';
import { hasPaddle, takeRiches } from '../../lib/balls.js';
import { carries } from '../../lib/inventory.js';
import { goatFriend } from '../../lib/goat-pal.js';
import { cans, claim, hasZurich, policies, sodaById, takeCan, useZurich } from '../../lib/shop.js';
import { before, claims, letter } from '../../lib/insurance.js';
import { dayShield } from '../../lib/shield.js';
import { pauseBulletTime, resumeBulletTime } from '../../lib/bullet-time.js';
import { pauseDeus, resumeDeus, startDeusForever } from '../../lib/deus.js';

/**
 * Deus Mode and Bullet Time do nothing in the adventure, so their clocks stop
 * while it is open. @returns {() => void} call it when the adventure closes
 */
export function holdTimers() {
	const hold = () => (pauseDeus(), pauseBulletTime());
	const release = () => (resumeDeus(), resumeBulletTime());
	hold();
	addEventListener('pagehide', release);
	addEventListener('pageshow', hold);
	return () => {
		removeEventListener('pagehide', release);
		removeEventListener('pageshow', hold);
		release();
	};
}

/** The game hears which cheat codes and secrets this visitor knows. */
export function tellGame(g, saves) {
	remember(g, [...usedCheats(), ...foundSecrets()]);
	// Where the heroes of the other games have died: they can be met on the road.
	g.id ??= Math.random().toString(36).slice(2, 10);
	g.stones = allStones(g.stones ?? [], saves.graves).filter((s) => !s.id.startsWith(`${g.id}.`)).slice(-40);
	// What the dragon granted: the paddle waits in the next inn, the gold is here already.
	if (hasPaddle()) g.flags.paddle ??= 'waiting';
	else if (g.flags.paddle) {
		// "Reset my progress" takes it back.
		for (const h of party(g)) delete h.paddle, delete h.items.paddle;
		delete g.flags.paddle;
		delete g.flags.paddleMate;
	}
	// Ye Olde Shoppe: the brick phone, the rocks, and the Goat, once he is a friend.
	for (const [k, v] of Object.entries({ phone: carries('brick'), rocks: carries('rocks'), lamp: carries('lamp') })) v ? (g[k] = true) : delete g[k];
	insure(g);
	if (!goatFriend()) delete g.pal;
	else if (!g.pal) {
		g.pal = true;
		note(g, 'Something behind you is chewing. It’s the Goat. YOUR Goat. He nods, spits out a button, and starts walking next to you, as if this had been the plan all along.', 'big');
	}
	const riches = takeRiches();
	if (riches) {
		g.hero.gold += riches;
		note(g, `${several(g) ? `${g.hero.name}’s` : 'Your'} purse is suddenly so heavy that it falls through the floor. +99,999 gold.`, 'big');
		// A new game isn't in its slot yet: that one is saved right after this.
		const slot = saves.slots.indexOf(g);
		if (slot >= 0) writeSaves(saves, slot);
	}
}
/** Every grave for the map, this hero's own included. */
export const graves = (g, saves) => allStones(g.stones ?? [], saves.graves, g.falls ?? []);
export const graveLine = (s) => `${s.name}, day ${s.day}, ${s.where}. ${epitaph(s.by)}`;

/** "Marla the Thief", or everybody's names. */
export const title = (g) => (several(g) ? names(g) : `${g.hero.name} the ${CLASSES[g.hero.cls].name}`);
/** The next hero steps to the front. */
export function nextFront(g) {
	const list = party(g);
	front(g, list[(list.indexOf(g.hero) + 1) % list.length].seat);
}
/** What the hero in front can give away: gold, items, gear. @returns {{ id: string, t: string, n: number, note?: string }[]} */
export function gifts(g) {
	const h = g.hero;
	return [
		...[...new Set([10, 50, 200, h.gold])].filter((n) => n > 0 && n <= h.gold).sort((a, b) => a - b).map((n) => ({ id: 'gold', t: n === h.gold ? `All of the gold (${n})` : `${n} gold`, n })),
		...Object.entries(h.items).filter(([i, n]) => n > 0 && ITEMS[i]).map(([i, n]) => ({ id: i, t: ITEMS[i].name, note: n > 1 ? `one of ${n}` : ITEMS[i].note, n: 1 })),
		...h.gear.map((x) => ({ id: x, t: GEAR[x].name, note: GEAR[x].note, n: 1 })),
	];
}
/** Nobody in a party has the same name: the second Marla is Marla II. */
export function freeName(name, taken) {
	const has = (n) => taken.some((t) => t.toLowerCase() === n.toLowerCase());
	return has(name) ? [' II', ' III', ' IV'].map((x) => name.slice(0, 16) + x).find((n) => !has(n)) ?? name : name;
}

/** The switch for the sounds. slot: the open game, or -1. */
export const soundSwitch = (saves, slot, then = () => {}) => ({
	t: `Sound: ${saves.sound && !siteSoundOff() ? 'on' : 'off'}`,
	go: () => {
		saves.sound = !saves.sound || siteSoundOff();
		writeSaves(saves, slot);
		if (saves.sound) (hearThisPage(), hello());
		then();
	},
});

/** The DeLorean has started: the game is saved, and this is where the visitor lands. @returns {string} a path, or '' */
export function flewAway(saves, slot) {
	const g = saves.slots[slot];
	if (!g?.leave) return '';
	delete g.leave;
	writeSaves(saves, slot);
	const list = rolls.filter((r) => r.slug !== 'green-glass-terminal');
	return `/${list[Math.floor(Math.random() * list.length)].slug}.html`;
}

/** The Zurich Insurance Policy: a red helicopter gets everybody out of a lost boss fight (flownOut() in game.js). */
const insure = (g) => void (hasZurich() ? (g.heli = true) : delete g.heli);
/** Insurance from Ye Olde Shoppe: it pays into the purse for the store, after some paperwork. */
function insured(g, old) {
	for (const id of claims(g, old).filter((x) => policies()[x])) {
		const c = claim(id);
		if (c) note(g, letter(id, c, g.steps), 'good');
	}
}

/** Picks a choice and saves. A win unlocks things. @returns {boolean} saved? */
export function pickAndSave(saves, slot, i, more) {
	const g = saves.slots[slot];
	const was = hearing(g);
	// The dragon's other wish: a day in which nothing can finish you.
	if (dayShield()) g.safe = true;
	else delete g.safe;
	insure(g);
	const old = before(g);
	choose(g, i, more);
	// The helicopter came: that was the policy.
	if (g.scene === 'flown' && old.scene !== 'flown') useZurich();
	insured(g, old);
	if (g.flags.rocket === 'flown') noteRocket();
	insure(g);
	if (saves.sound) play(g, was);
	saves.graves = allStones(saves.graves, g.falls ?? []);
	if (view(g).ending && !g.counted) {
		g.counted = true;
		// Every class in the party has won.
		const classes = [...new Set(party(g).map((h) => h.cls))];
		for (const c of classes) saves.wins[c] = (saves.wins[c] ?? 0) + 1;
		// The last prize. It has no effect in the adventure itself.
		if (classes.includes('ventriloquist')) {
			resumeDeus();
			startDeusForever();
		}
	}
	return writeSaves(saves, slot);
}

/** Can this be used outside a fight now? */
export function usable(g, item) {
	const f = figures(g.hero);
	if (ITEMS[item].wield) return !g.battle;
	return !g.battle && Boolean((ITEMS[item].heal && g.hero.hp < f.maxHp) || (ITEMS[item].mana && g.hero.mp < f.maxMp));
}
export function useNow(g, item) {
	if (ITEMS[item].wield) return void (g.hero.paddle = !g.hero.paddle);
	const f = figures(g.hero);
	g.hero.items[item] -= 1;
	g.hero.hp = Math.min(f.maxHp, g.hero.hp + (ITEMS[item].heal ?? 0));
	g.hero.mp = Math.min(f.maxMp, g.hero.mp + (ITEMS[item].mana ?? 0));
}

/**
 * The cans from Ye Olde Shoppe, for the bag: one of them for the next fight.
 * @param {any} g @param {() => void} then @returns {{ t: string, note: string, off: string, go: () => void }[]}
 */
export const sodas = (g, then) =>
	Object.entries(cans()).map(([id, n]) => {
		const { name, buff, verb = 'Drink', meal = 0 } = id === 'olde-cola' ? { name: sodaById[id].name, buff: 'Olde Cola' } : sodaById[id];
		const full = () => Boolean(meal) && g.hero.hp >= figures(g.hero).maxHp;
		return {
			t: `${verb}: ${name} (${n})`,
			note: meal ? `${meal === 1 ? 'all' : 'half'} of your health back` : `${buff === name ? '' : `${buff}. `}Next fight: ${SODA_FIGHT[buff]}`,
			off: g.battle ? 'not in the middle of a fight' : full() ? 'you’re not hungry: your health is full' : '',
			go: () => {
				if (!g.battle && !full() && takeCan(id)) {
					const { maxHp } = figures(g.hero);
					if (meal) g.hero.hp = Math.min(maxHp, g.hero.hp + Math.ceil(maxHp * meal));
					else g.hero.soda = { name, buff };
				}
				then();
			},
		};
	});
/** What the hero in front drank, or ''. */
export const sodaLine = (g) => (g.hero.soda ? `${several(g) ? `${g.hero.name} has` : 'You’ve'} had ${aSoda(g.hero.soda.name)}. Next fight: ${SODA_FIGHT[g.hero.soda.buff]}. Anything else from the store would replace it.` : '');

/** MacGiver, for the journal and the hero's page, or ''. */
export const giverLine = (g) => (g.giver === 'hired' ? `MacGiver is with you${g.flags.giverSaves ? `, and he has gotten you out ${g.flags.giverSaves === 1 ? 'once' : `${g.flags.giverSaves} times`} so far` : ''}. He gets everybody out right before somebody dies, and he’s lucky: +1 on every roll outside of a fight. He doesn’t like bosses.` : '');

/** An item in the bag of hero h, for the list. */
export const bagLabel = (h, i, n) => (ITEMS[i].wield ? `${ITEMS[i].name}: ${h.paddle ? 'put it away' : 'wield it'}` : `${ITEMS[i].name} (${n})`);

/** The kinds of a spell or item that need no enemy picked. */
export const NO_AIM = ['drink', 'wall', 'snow', 'freeze'];

/** How long a choice lights up when its number was pressed, before it happens. */
export const LIT_MS = 180;

export const ARROWS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
/** The nearest place in the direction of an arrow key. @param {string[]} ids */
export function toward(ids, from, [dx, dy]) {
	const a = placeById[from];
	return ids
		.filter((id) => id !== from)
		.map((id) => {
			const [x, y] = [placeById[id].x - a.x, placeById[id].y - a.y];
			return { id, ahead: x * dx + y * dy, side: Math.abs(x * dy - y * dx) };
		})
		.filter((q) => q.ahead > 2)
		.sort((p, q) => p.ahead + p.side * 2 - q.ahead - q.side * 2)[0]?.id;
}

export const PARTY_HELP = [
	'With several heroes, you pick who does something each time it matters. The dice, the prizes and the bruises are theirs.',
	'The one with the arrow did something last, and is the one whose bag you open. W or a tap on a name changes that.',
	'Everybody has their own gold and their own bag. In the bag you can give things and gold to each other.',
	'Gold you earn is shared out evenly, and so is the price of beds and tickets. In shops, everybody pays for themselves.',
	'In a fight everybody has a turn. Whoever falls is out until the fight is over. It is only lost when all of you are down.',
];
export const HELP = [
	'Pick a choice with its number, with the arrow keys and Enter, or with a tap.',
	'On the map, the arrow keys jump from place to place. Enter goes there.',
	'M map, I bag, C character, J journal, S save, Esc back.',
	'Rolls use a twenty-sided die: d20 plus your bonus has to reach the number. A 20 always works, a 1 never does.',
	'Sleeping in an inn fills health and magic. If you die, you wake up in the last place you slept, a little poorer.',
	'Every finished quest and every beaten boss makes you stronger. Bosses also pay well.',
	'Time counts. The faster you finish a quest, the more gold you get for it. If somebody is in danger and you take too long, you get nothing. The journal shows how much time is left.',
	'Notice boards in taverns have work, when you’re out of gold.',
];
