// Checks the adventure's fights: every action of every class, saving in the
// middle, and the special rules. Run: node scripts/adventure-test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { act, actions, die, ESCAPES, figures, friends, matesOf, newHero, now, sensible, startBattle, yardstick, ODD } from '../src/lib/adventure/combat.js';
import '../src/lib/adventure/story/index.js';
import { choose, destinations, fare, newGame, onward, travel, view } from '../src/lib/adventure/game.js';
import * as G from '../src/lib/adventure/game.js';
import { cleanStones as stonesOnly } from '../src/lib/adventure/graves.js';
import { route } from '../src/lib/adventure/story/dark.js';
import { SPOTS } from '../src/lib/adventure/story/towns.js';
import { placeById } from '../src/lib/adventure/world.js';
import { works } from '../src/lib/adventure/saves.js';
import { ECHOES } from '../src/lib/adventure/story/echoes.js';
import { ARMOR, CLASSES, FIGHTS, FOES, AMBUSHES, GEAR, ITEMS, SODA_FIGHT, SPELLS, STATS, WEAPONS } from '../src/lib/adventure/rules.js';

// Fairness of the classes: the four normal ones have equally many points.
for (const c of ['thief', 'cleric', 'wizard', 'paladin']) assert.equal(STATS.reduce((n, s) => n + CLASSES[c].stats[s], 0), 54, c);
for (const f of [...Object.values(FIGHTS), ...AMBUSHES]) for (const x of f.foes) assert.ok(FOES[x], x);
for (const c of Object.values(CLASSES)) assert.ok(WEAPONS[c.weapon] && ARMOR[c.armor] && SPELLS[c.skill]);
const s = { seed: 3 };
const seen = new Set(Array.from({ length: 2000 }, () => die(s, 20)));
assert.equal(seen.size, 20);
assert.equal(Math.max(...seen), 20);

// Every action, everywhere, without anything odd in the numbers or the words.
let fights = 0;
for (const cls of Object.keys(CLASSES)) {
	for (const fight of [...Object.keys(FIGHTS), ...AMBUSHES.map((a) => a.id)]) {
		const hero = yardstick(cls, 4);
		hero.spells = Object.keys(SPELLS);
		hero.gear = Object.keys(GEAR);
		hero.mp = 999;
		for (const i of Object.keys(ITEMS)) hero.items[i] = 2;
		// With a soda, the Goat and the phone, too.
		hero.soda = { name: 'Moxie', buff: Object.keys(SODA_FIGHT)[fights % 14] };
		const b = startBattle({ hero, fight, k: 1, seed: fights, edge: { goat: true, phone: true } });
		const pick = { seed: fights };
		for (let t = 0; t < 60 && !b.over; t++) {
			const list = actions(b).filter((a) => !a.off && a.id !== 'run');
			const a = list[die(pick, list.length) - 1];
			const kinds = Object.keys(a.kinds ?? { x: 1 });
			const news = act(b, { id: a.id, target: b.them[die(pick, b.them.length) - 1].id, kind: kinds[die(pick, kinds.length) - 1] });
			assert.ok(news.length, `${cls} ${fight} ${a.id}: no news`);
			for (const n of news) assert.ok(!/undefined|NaN|null|\[object/.test(n.t), n.t);
			for (const x of [...b.us, ...b.them]) assert.ok(Number.isInteger(x.hp) && x.hp >= 0 && x.hp <= x.maxHp && x.mp !== NaN && !(x.mp < 0), `${x.name} ${x.hp}/${x.maxHp} ${x.mp}`);
		}
		fights += 1;
	}
}

// A battle saved in the middle goes on exactly the same.
const one = startBattle({ hero: yardstick('wizard', 2), fight: 'bandits', seed: 5 });
act(one, { id: 'attack' });
const two = JSON.parse(JSON.stringify(one));
assert.deepEqual(act(one, { id: 'spell:fireball' }), act(two, { id: 'spell:fireball' }));

const start = (more, o = {}) => {
	const hero = Object.assign(yardstick('paladin', 3), more);
	return startBattle({ hero, k: 1, seed: 9, edge: { first: true }, ...o });
};
// The dragon's wishes: a day in which nothing finishes you (the last dragon breaks it, once), and the paddle.
for (const cls of Object.keys(CLASSES)) {
	const safe = startBattle({ hero: { ...yardstick(cls, 3), hp: 1 }, fight: 'bandits', k: 4, seed: 7, edge: { immortal: true } });
	for (let t = 0; t < 3000 && !safe.over; t++) act(safe, { id: 'attack' });
	assert.equal(safe.over, 'won', `${cls}: invincible`);
}
{
	const last = startBattle({ hero: yardstick('thief', 5, 2), fight: 'dragon', k: 9, seed: 1, edge: { immortal: 'once' } });
	const told = [];
	for (let t = 0; t < 400 && !last.over; t++) told.push(...act(last, { id: 'attack' }));
	assert.equal(last.over, 'lost');
	assert.equal(told.filter((n) => /breaks like a plate/.test(n.t)).length, 1);
	const blow = (paddle) => /(\d+) damage/.exec(act(startBattle({ hero: { ...yardstick('paladin', 3), paddle }, fight: 'rabbit', k: 40, seed: 12, edge: { first: true } }), { id: 'attack' }).find((n) => /hit,|HIT,/i.test(n.t))?.t ?? '')?.[1];
	assert.ok(blow(false) > 0 && Number(blow(true)) === 2 * Number(blow(false)), 'the paddle doubles a blow');
}
// Ye Olde Shoppe: the sodas, the phone, and the Goat.
{
	const drunk = (buff, o = {}, more = {}) => start({ soda: { name: 'Moxie', buff }, ...more }, { fight: 'bandits', ...o });
	const plain = start({}, { fight: 'bandits' }).us[0];
	assert.equal(Object.keys(SODA_FIGHT).length, 14);
	assert.equal(drunk('Fun Size').us[0].hit, plain.hit + 1);
	assert.equal(drunk('Pep').us[0].hit, plain.hit + 2);
	assert.equal(drunk('Olde Cola').us[0].hit, plain.hit - 2);
	assert.equal(drunk('Toughness').us[0].takes, plain.takes * 0.85);
	assert.equal(drunk('Good Health', {}, { hp: 1 }).us[0].hp, 1 + Math.round(plain.maxHp * 0.3));
	assert.equal(drunk('Refresh', {}, { mp: 0 }).us[0].mp, Math.round(plain.maxMp * 0.3));
	for (let seed = 0; seed < 40; seed++) {
		assert.equal(drunk('Reflexes', { seed, edge: { surprised: true } }).order[0], 'you');
		assert.equal(drunk('Olde Cola', { seed, k: 0.01, edge: {} }).order.at(-1), 'you');
		const eyes = startBattle({ hero: { ...yardstick('paladin', 3), soda: { name: 'Moxie', buff: 'Sharp Eyes' } }, fight: 'bandits', k: 1, seed, edge: { surprised: true } });
		assert.match(eyes.news.map((n) => n.t).join(), /a mile away/);
	}
	const dmg = (soda) => Number(/(\d+) damage/.exec(act(start({ ...(soda && { soda: { name: 'Moxie', buff: soda } }) }, { fight: 'rabbit', k: 40, seed: 12 }), { id: 'attack' }).find((n) => /hit,|HIT,/i.test(n.t))?.t ?? '')?.[1]);
	assert.ok(Math.abs(dmg('Big Gulp') - dmg('') * 1.15) <= 0.51, 'Big Gulp');
	assert.ok(drunk('Big Burp').news.some((n) => /BUUUU/.test(n.t)));
	const wind = drunk('Second Wind', { fight: 'camper', k: 3, seed: 4 }, { hp: 12 });
	let gusts = 0;
	for (let i = 0; i < 30 && !wind.over; i++) gusts += act(wind, { id: 'defend' }).filter((n) => /second wind/.test(n.t)).length;
	assert.ok(gusts <= 1);
	// The phone: once a fight, stuns everybody but the last dragon.
	for (const [fight, stunned] of [['camper', true], ['dragon', false]]) {
		const p = start({}, { fight, k: 5, edge: { first: true, phone: true } });
		const t = act(p, { id: 'phone' }).map((n) => n.t).join(' ');
		assert.equal(/camper can’t move|dragon can’t move/i.test(t), stunned, fight);
		assert.ok(actions(p).find((a) => a.id === 'phone').off);
	}
	assert.ok(!actions(start({}, { fight: 'brawl', edge: { phone: true, goat: true } })).some((a) => a.id === 'phone'));
	assert.ok(!start({}, { fight: 'brawl', edge: { goat: true } }).us.some((x) => x.id === 'goat'));
	// The Goat does all of his tricks, screams once a fight, never hurts anybody himself, and leaves the librarian alone.
	const tricks = new Set();
	for (let seed = 0; seed < 60; seed++) {
		const f = start({}, { fight: seed % 2 ? 'camper' : 'xenomorph', k: 8, seed, edge: { goat: true } });
		let t = '';
		for (let i = 0; i < 12 && !f.over; i++) t += act(f, { id: 'defend' }).map((n) => n.t).join('\n');
		assert.ok((t.match(/SCREAMS/g) ?? []).length <= 1);
		for (const w of ['stares', 'spits', 'chews', 'burps', 'SCREAMS', 'looking for a boot', 'still green']) if (t.includes(w)) tricks.add(w);
	}
	assert.equal(tricks.size, 7, [...tricks].join());
	const shh = start({}, { fight: 'librarian0', edge: { goat: true } });
	assert.ok([...shh.news, ...act(shh, { id: 'defend' })].some((n) => /Shh/.test(n.t)) || shh.over);
	// A burp hits somebody who is still standing, and nobody rolls a 49 for initiative.
	for (let seed = 0; seed < 60; seed++) {
		const f = drunk('Big Burp', { seed, edge: { odd: seed % 2 ? 'oss' : 'glurpglurp' } });
		const hit = /([^.]+) needs a moment/.exec(f.news.map((n) => n.t).join(' ').replace(/.*BU+RP\. /, ''))?.[1];
		assert.ok(JSON.parse(f.start).them.find((x) => x.name === hit)?.hp > 0, `the burp hit ${hit}`);
		const camp = startBattle({ hero: yardstick('thief', 1), fight: 'camper', k: 1, seed });
		for (const [, n] of camp.news[0].t.matchAll(/ (-?\d+)[,.]/g)) assert.ok(Number(n) >= -5 && Number(n) <= 30, camp.news[0].t);
	}
	// Whoever sits a fight out keeps their soda.
	{
		const p = newGame({ name: 'A', cls: 'paladin', rolls: [6, 6, 6, 6, 6, 6], seed: 4, others: [{ name: 'B', cls: 'cleric', rolls: [3, 3, 3, 3, 3, 3] }] });
		for (const x of G.party(p)) x.soda = { name: 'Ting', buff: 'Pep' };
		p.battle = startBattle({ hero: p.hero, others: p.others, fight: 'brawl', k: 0.01, seed: 3 });
		p.after = { won: 'town', ran: 'town', fight: 'brawl' };
		for (let i = 0; i < 200 && p.battle; i++) choose(p, 0);
		assert.ok(!p.battle && !p.hero.soda && p.others[0].soda);
	}
	// In the game: he is there, the buff is gone after one fight, and the red Goat makes peace.
	const g = newGame({ name: 'A', cls: 'thief', rolls: [6, 6, 6, 6, 6, 6], seed: 4 });
	Object.assign(g, { pal: true, phone: true });
	g.hero.soda = { name: 'Ting', buff: 'Luck' };
	const luck = G.check(g, ['charm', 10]).plus;
	delete g.hero.soda;
	assert.equal(luck, G.check(g, ['charm', 10]).plus + 1);
	g.hero.soda = { name: 'Ting', buff: 'Sweet Tooth' };
	g.ambush = 'bandits';
	G.go(g, 'road.ambush');
	choose(g, view(g).options.findIndex((o) => /fight/i.test(o.t)));
	assert.ok(g.battle?.us.some((x) => x.id === 'goat') && g.battle.edge.phone);
	for (let i = 0; i < 200 && g.battle; i++) choose(g, 0);
	assert.ok(!g.battle && !g.hero.soda);
	for (const miri of ['saved', 'killed']) {
		Object.assign(g.flags, { goat: 2, miri });
		G.go(g, 'goat.back');
		assert.equal(view(g).options.length, 1);
		choose(g, 0);
		assert.equal(g.flags.goat, 0);
		assert.ok(g.scene === 'goat.pal' && view(g).text.length > 200);
	}
}
// The Holy Hand Grenade ends the rabbit at once.
let b = start({ items: { grenade: 1 } }, { fight: 'rabbit' });
act(b, { id: 'item:grenade' });
assert.equal(b.over, 'won');
// Donut halves the dragon.
b = start({}, { fight: 'dragon', edge: { donut: true, first: true } });
assert.ok(b.them[0].hp <= Math.round(b.them[0].maxHp / 2)); // less, if your companion was quicker than you
// Thrown blood: 30% now, 50 after the round. Drunk: nothing hurts.
b = start({ items: { vial: 1 } }, { fight: 'terminator' });
const was = b.them[0].maxHp;
act(b, { id: 'item:vial', kind: 'throw' });
assert.ok(b.them[0].hp <= was - Math.round(was * 0.3) && b.them[0].state.acid);
b = start({ items: { vial: 1 } }, { fight: 'terminator' });
act(b, { id: 'item:vial', kind: 'drink' });
for (let i = 0; i < 5 && !b.over; i++) act(b, { id: 'defend' });
assert.equal(b.us[0].hp, b.us[0].maxHp);
// Xenomorph armor lets a quarter through; lipstick is all the charm there is; Mango is fast.
const h = Object.assign(newHero('A', 'thief', [1, 1, 1, 1, 1, 1]), { armor: { id: 'xeno', up: 0 }, gear: ['lipstick', 'mango'] });
assert.equal(figures(h).takes, 0.25);
assert.equal(figures(h).stats.charm, 20);
assert.equal(figures(h).stats.speed, 12 + 2 + 4);
// The Bard brings everybody, others bring one. No running from bosses. Trump leaves alive.
assert.equal(matesOf('bard', 1).length, 4);
assert.equal(matesOf('thief', 1).length, 1);
assert.ok(actions(start({}, { fight: 'karen' })).find((a) => a.id === 'run')?.off);
b = start({ items: { growler: 9 } }, { fight: 'trump', k: 0.4 });
let words = '';
for (let i = 0; i < 9 && !b.over; i++) words += act(b, { id: 'item:growler' }).map((n) => n.t).join(' ');
assert.equal(b.over, 'won');
assert.match(words, /golf cart/);
// Trump brings eight people; with the maga echo only one, who hurts nobody but himself.
b = start({}, { fight: 'trump' });
assert.equal(b.them.length, 8);
b = start({}, { fight: 'trumpmaga' });
assert.equal(b.them.length, 3);
assert.equal(b.order[0], b.them[1].id); // always first, or nobody would see what he does
// Every echo in a fight leaves somebody to fight, and every cheat code and secret of the site has an echo.
for (const odd of Object.keys(ODD)) for (const fight of ['bandits', 'camper']) assert.ok(start({}, { fight, edge: { odd } }).them.length);
const known = ['cheat-log.js', 'achievements.js'].flatMap((f) => [.../(?:ALL_CHEATS|SECRETS) = \[([^\]]*)\]/.exec(readFileSync(new URL(`../src/lib/${f}`, import.meta.url), 'utf8'))[1].matchAll(/^\s*'([^']+)'/gm)].map((m) => m[1]));
assert.deepEqual([...known].sort(), Object.keys(ECHOES).sort());
// The fare is paid once, a walk has nights, and there is a second try against the bosses of the road.
{
	const g = newGame({ name: 'A', cls: 'thief', rolls: [3, 3, 3, 3, 3, 3], seed: 5 });
	g.hero.gold = 500;
	g.at = 'bayside';
	g.scene = 'travel';
	const to = destinations(g).find((d) => d.rides.includes('carriage') && d.km > 90 && fare(g, d.km, 'carriage') < 500);
	Object.assign(g, { going: to, scene: 'ride' });
	const i = view(g).options.findIndex((o) => o.t === 'By carriage');
	const price = fare(g, to.km, 'carriage');
	choose(g, i);
	assert.ok(g.hero.gold >= 500 - price && g.trip !== undefined, 'paid once');
	const w = newGame({ name: 'A', cls: 'thief', rolls: [3, 3, 3, 3, 3, 3], seed: 5 });
	w.at = 'bayside';
	const far = destinations(w).filter((d) => d.km >= 135)[0];
	const from = w.day * 24 + w.hour;
	travel(w, far.id, 'walk');
	while (w.trip) onward(w);
	assert.ok(w.day * 24 + w.hour - from >= far.km / 4.5 + 9 * Math.floor(far.km / 45) - 2, 'nights');
}
// Several heroes (issue #78).
{
	const six = [3, 3, 3, 3, 3, 3];
	const g = G.newGame({ name: 'Ann', cls: 'thief', rolls: six, seed: 5, others: [{ name: 'Bob', cls: 'wizard', rolls: six }, { name: 'Cy', cls: 'wizard', rolls: six }] });
	assert.equal(G.names(g), 'Ann, Bob and Cy');
	assert.deepEqual(G.party(g).map((h) => [h.gold, h.items.potion]), [[60, 2], [60, 2], [60, 2]], 'everybody has their own');
	G.give(g, 'cloak');
	G.front(g, 2);
	assert.deepEqual([g.hero.name, G.mate(g).name], ['Cy', 'Ann']);
	assert.ok(G.has(g, 'cloak') && !g.hero.gear.includes('cloak'), 'the party has it, but Cy does not wear it');
	G.front(g, 0);
	const golds = () => G.party(g).map((h) => h.gold);
	G.hand(g, 'gold', 1, 50);
	G.hand(g, 'gold', 2, 999);
	G.hand(g, 'potion', 1);
	G.hand(g, 'vial', 1);
	assert.deepEqual(golds(), [0, 110, 70], 'nobody gives more than they have');
	assert.deepEqual(G.party(g).map((h) => h.items.potion), [1, 3, 2]);
	assert.ok(!g.others.some((h) => h.items.vial));
	G.gold(g, 31);
	assert.deepEqual(golds(), [11, 120, 80], 'shared out, the rest goes to the front');
	G.gold(g, -21);
	assert.deepEqual(golds(), [0, 110, 80], 'the others help out');
	G.take(g, 'potion', 3);
	assert.equal(g.others.find((h) => h.name === 'Bob').items.potion, 0, 'taken from whoever has it');
	G.party(g).forEach((h) => ((h.gold = 60), (h.items.potion = 2)));
	G.hand(g, 'cloak', 1);
	assert.deepEqual(G.party(g).map((h) => h.gear.length), [0, 1, 0]);
	G.health(g, -10);
	assert.deepEqual(G.party(g).map((h) => h.hp < figures(h).maxHp), [true, false, false], 'only the one in front is hurt');
	assert.deepEqual(G.view(g).status.party.map((x) => x.on), [true, false, false]);

	// Who does it? Asked for rolls and decisions, not for going on.
	{
		const q = JSON.parse(JSON.stringify(g));
		q.ambush = 'bandits';
		G.go(q, 'road.ambush');
		const list = view(q).options;
		const n = list.findIndex((o) => /^Sneak/.test(o.t));
		assert.ok(list[n].who);
		const who = G.volunteers(q, n);
		assert.deepEqual(who.map((h) => h.name), ['Ann', 'Bob', 'Cy']);
		assert.match(who[1].note, /against 10/, 'Bob wears the cloak');
		assert.match(who[2].note, /against 15/);
		choose(q, n, { who: 1 });
		assert.equal(q.hero.name, 'Bob');
		assert.match(q.news[0].t, /^Bob rolls .* against 10/);
		G.go(q, 'town');
		assert.ok(view(q).options.every((o) => !o.who));
	}

	// A fight: everybody gets a turn, somebody who falls is skipped, and it is only lost when all are down.
	const b = startBattle({ hero: g.hero, others: g.others, fight: 'bandits', k: 0.05, seed: 3 });
	b.them.forEach((x) => (x.hp = x.maxHp = 9999));
	const first = now(b);
	act(b, { id: 'item:potion' });
	assert.deepEqual(b.us.map((x) => x.items.potion).sort(), [1, 2, 2]);
	assert.equal(b.us.find((x) => x.id === first.id).items.potion, 1, 'a potion comes out of the own bag');
	act(b, { id: 'defend' });
	act(b, { id: 'defend' });
	const turns = [];
	for (let i = 0; i < 6; i++) turns.push(now(b).name), act(b, { id: 'defend' });
	assert.deepEqual([...new Set(turns.slice(0, 3))].sort(), ['Ann', 'Bob', 'Cy']);
	assert.deepEqual(turns.slice(0, 3), turns.slice(3));
	b.us.find((x) => x.name !== now(b).name).hp = 0;
	const left = new Set();
	for (let i = 0; i < 4; i++) left.add(now(b).name), act(b, { id: 'defend' });
	assert.equal(left.size, 2);
	assert.equal(b.over, '');
	b.us.forEach((x) => (x.hp = Math.min(x.hp, 1)));
	b.them.forEach((x) => Object.assign(x, { hit: 99, power: 99 }));
	for (let i = 0; i < 9 && !b.over; i++) act(b, { id: 'attack' });
	assert.equal(b.over, 'lost');
	assert.equal(startBattle({ hero: g.hero, others: g.others, fight: 'brawl', k: 1, seed: 1 }).us.length, 1, 'a duel is a duel');

	// All of them wake up again, all of them grow, one stone for all.
	g.battle = b;
	g.after = { won: 'town', ran: 'town', fight: 'rabbit' };
	G.choose(g, 0);
	assert.ok(G.party(g).every((h) => h.hp === figures(h).maxHp));
	assert.equal(g.falls[0].name, 'Ann & Bob & Cy');
	assert.equal(stonesOnly(g.falls).length, 1);
	G.finish(g, 'fire');
	assert.deepEqual(G.party(g).map((h) => h.level), [1, 1, 1]);
	const file = JSON.parse(JSON.stringify(g));
	assert.ok(works(file));
	file.others[0].cls = 'dentist';
	assert.ok(!works(file));
}

// Graves: every fight has its words, a death leaves a stone, another hero can find it.
{
	const { allStones, cleanStones, dumbest, EPITAPHS, stoneHere, stoneNear } = await import('../src/lib/adventure/graves.js');
	const all = [...Object.keys(FIGHTS), ...AMBUSHES.map((a) => a.id)];
	assert.deepEqual(all.filter((f) => !EPITAPHS[f]), [], 'fights without words for the stone');
	assert.deepEqual(Object.keys(EPITAPHS).filter((f) => !all.includes(f)), []);
	const g = newGame({ name: 'Marla', cls: 'thief', rolls: [1, 1, 1, 1, 1, 1], seed: 9 });
	g.id = 'marla';
	const fall = (by) => {
		g.battle = Object.assign(startBattle({ hero: g.hero, fight: by, seed: 1 }), { over: 'lost' });
		g.after = { won: 'town', ran: 'town', fight: by };
		choose(g, 0);
	};
	g.at = 'bayside';
	fall('dragon');
	g.trip = { from: 'bayside', to: 'shermer', ride: 'walk', km: 40, left: 20 };
	fall('rabbit');
	assert.deepEqual(g.falls.map((s) => s.at), ['bayside', null]);
	assert.equal(dumbest(g).by, 'rabbit');
	const h = newGame({ name: 'Bob', cls: 'cleric', rolls: [1, 1, 1, 1, 1, 1], seed: 3 });
	h.stones = JSON.parse(JSON.stringify(g.falls));
	h.at = 'bayside';
	h.scene = 'town';
	const n = view(h).options.findIndex((o) => o.t === 'Stop at the grave of Marla');
	assert.ok(n >= 0);
	choose(h, n);
	assert.match(view(h).text, /MARLA THE THIEF/);
	assert.equal(stoneHere(h), undefined, 'only once');
	assert.ok(stoneNear(h, [g.falls[1].x, g.falls[1].y]));
	assert.equal(cleanStones([{ id: 'x' }, null, 3, { ...g.falls[0], at: 'nowhere' }]).length, 0);
	assert.equal(allStones(g.falls, g.falls).length, 2);
}
// The journal: every open quest says what to do next, the parcel comes first, finished ones are not in it.
{
	const { errands, NEXT } = await import('../src/lib/adventure/story/journal.js');
	assert.deepEqual(Object.keys(NEXT).sort(), Object.keys(G.QUESTS).sort());
	const g = newGame({ name: 'A', cls: 'thief', rolls: [3, 3, 3, 3, 3, 3], seed: 5 });
	assert.deepEqual(errands(g), []);
	for (const q of Object.keys(G.QUESTS)) G.begin(g, q);
	const flags = ['donutbag', 'metMiri', 'miriPromise', 'mushrooms', 'dusty', 'luke', 'bill', 'willyIn', 'boysHunt', 'boysArmed', 'treesUp'];
	for (const f of ['', ...flags]) {
		if (f) g.flags[f] = true;
		assert.equal(errands(g).length, 11);
		for (const e of errands(g)) assert.ok(e.name && e.next.length > 20 && !/undefined|null/.test(e.next), e.next);
	}
	const next = (at, f) => errands({ ...g, at, flags: f, quests: { miri: 'open', mango: 'open' } }).map((e) => e.next).join(' ');
	assert.doesNotMatch(next('kapa', { mushrooms: true }), /Miri/, 'no name before you have met her');
	assert.match(next('kapa', { mushrooms: true, metMiri: true }), /mushrooms.*boats leave from Kapa/);
	assert.doesNotMatch(next('nublada', {}), /Kapa/, 'already on the island');
	g.parcel = { to: 'zissou', what: 0, pay: 95 };
	assert.equal(errands(g)[0].next, 'You’re carrying a box that ticks. Somebody in Port Zissou is waiting, and pays 95 gold.');
	G.finish(g, 'fire');
	g.quests.mango = 'lost';
	assert.equal(errands(g).length, 10);
	// A failed job costs a share of full health, at every level, and never the last point.
	for (const level of [0, 9]) {
		g.hero.level = level;
		const f = figures(g.hero);
		for (const [job, share] of [['bus', 0.5], ['ghosts', 0.3], ['pig', 0.15]]) {
			Object.assign(g, { job, how: 0 });
			g.hero.hp = f.maxHp;
			G.go(g, 'job.lost');
			assert.equal(g.hero.hp, f.maxHp - Math.round(f.maxHp * share), job);
		}
	}
	g.hero.hp = 3;
	G.go(g, 'job.lost');
	assert.equal(g.hero.hp, 1);
}
// Two tabs: saving one game leaves the one from the other tab alone, and no win gets lost.
{
	const box = new Map();
	globalThis.localStorage = /** @type {any} */ ({ getItem: (k) => box.get(k) ?? null, setItem: (k, v) => box.set(k, v) });
	const { readSaves, refresh, writeSaves } = await import('../src/lib/adventure/saves.js');
	const game = (name, seed) => newGame({ name, cls: 'thief', rolls: [3, 3, 3, 3, 3, 3], seed });
	const [one, two] = [readSaves(), readSaves()];
	one.slots[0] = game('One', 1);
	writeSaves(one, 0);
	two.slots[1] = game('Two', 2);
	two.wins.thief = 1;
	writeSaves(two, 1);
	one.slots[0].day = 9;
	writeSaves(one, 0);
	const now = readSaves();
	assert.deepEqual(now.slots.map((g) => g?.hero.name ?? null), ['One', 'Two', null]);
	assert.equal(now.slots[0].day, 9);
	assert.equal(now.wins.thief, 1);
	refresh(two);
	assert.equal(two.slots[0].day, 9);
}
// Time (clocks.js): fast pays more, slow pays less, too late pays nothing, and nobody can get stuck.
{
	const C = await import('../src/lib/adventure/clocks.js');
	const { errands, LATE } = await import('../src/lib/adventure/story/journal.js');
	const fresh = () => Object.assign(newGame({ name: 'A', cls: 'thief', rolls: [3, 3, 3, 3, 3, 3], seed: 5 }), { at: 'shermer', news: [] });
	const urgent = Object.keys(C.CLOCKS).filter((q) => C.CLOCKS[q].late && !C.CLOCKS[q].with);
	assert.deepEqual(Object.keys(LATE).sort(), [...urgent].sort());
	for (const [q, c] of Object.entries(C.CLOCKS)) {
		assert.ok(G.QUESTS[c.with ?? q], q);
		assert.ok(!c.late || c.danger, q);
		const g = fresh();
		G.begin(g, c.with ?? q);
		let was = 9;
		for (let h = 0; h <= (c.late ?? c.slow) + 24; h += 4) {
			const n = C.share(g, q);
			assert.ok(n <= was && n >= 0 && n <= 1.25, q);
			assert.equal(n === 0, C.late(g, q), q);
			was = n;
			for (const e of errands(g)) assert.ok(e.next.length > 20 && !/undefined|NaN/.test(e.next + e.time), e.time);
			G.pass(g, 4);
		}
		assert.equal(was, c.late ? 0 : 0.4, q);
		for (const [, t] of c.news) assert.equal(g.news.filter((n) => n.t === t).length, 1, `heard once: ${t}`);
	}
	assert.ok(Object.keys(G.QUESTS).length - urgent.length >= G.NEEDED + 2, 'enough quests that cannot be lost');
	// The first and the last hour of the same quest.
	const paid = (hours) => {
		const g = fresh();
		G.begin(g, 'miri');
		G.pass(g, hours);
		const had = g.hero.gold;
		G.go(g, 'miri.save');
		return g.hero.gold - had;
	};
	assert.ok(paid(1) > paid(200) && paid(200) > paid(900) && paid(900) > 0);
	// Too late: no gold, no level, and the scene is there. The quest is over, but others open up as usual.
	for (const q of urgent) {
		const g = fresh();
		G.begin(g, q);
		G.pass(g, C.CLOCKS[q].late);
		const [gold, level] = [g.hero.gold, g.hero.level];
		const v = G.VISITS.find((x) => x.t && x.when?.(g) && /\.late$/.test(x.to));
		assert.ok(v, q);
		G.go(g, v.to);
		assert.deepEqual([g.quests[q], g.hero.gold, g.hero.level], ['lost', gold, level], q);
		assert.ok(!G.VISITS.some((x) => x.t && x.when?.(g) && x.to === v.to), 'only once');
		assert.ok(view(g).options.length);
	}
	// Bill: urgent, then too late, and Mikey's quest can still be finished, without gold.
	{
		const g = fresh();
		G.begin(g, 'gang');
		Object.assign(g.flags, { dusty: true, luke: true });
		assert.match(errands(g)[0].time, /^Urgent: 7 days left to save Bill/);
		const ask = () => G.VISITS.filter((x) => x.at === 'hemingway' && x.when?.(g) && /^gang/.test(x.to)).map((x) => x.to);
		assert.deepEqual(ask(), ['gang.short']);
		G.pass(g, 168);
		assert.deepEqual(ask(), ['gang.toolate']);
		G.go(g, 'gang.toolate');
		assert.ok(!g.hero.items.vial);
		const had = g.hero.gold;
		G.go(g, 'gang.home');
		assert.deepEqual([g.hero.gold, g.quests.gang], [had, 'done']);
		assert.equal(view(g).options.length, 1, 'no game tonight');
	}
	// Once you are there, the clock stands still.
	{
		const g = fresh();
		G.begin(g, 'fire');
		G.go(g, 'fire');
		G.pass(g, 500);
		assert.equal(C.share(g, 'fire'), 1.25);
	}
	// A game from before the clocks starts them now.
	{
		const g = fresh();
		Object.assign(g, { day: 60, quests: { fire: 'open', gang: 'open' } });
		assert.equal(C.share(g, 'fire'), 1.25);
		G.pass(g, 1);
		assert.equal(C.elapsed(g, 'bill'), 1);
	}
	// Parcels.
	for (const [hour, pays] of [[5, 125], [30, 100], [60, 50], [200, 0]]) {
		const g = fresh();
		g.parcel = { to: 'shermer', what: 0, pay: 100, quick: 34 + 8, due: 34 + 30, late: 34 + 100 };
		Object.assign(g, { day: 1, hour: 10 });
		G.pass(g, hour);
		const had = g.hero.gold;
		assert.ok(errands(g)[0].time.length > 10);
		G.go(g, 'parcel');
		assert.equal(g.hero.gold - had, pays, `${hour} hours`);
	}
}
// Every boss pays, and more than an ordinary fight.
{
	const win = (fight, level) => {
		const g = newGame({ name: 'A', cls: 'thief', rolls: [3, 3, 3, 3, 3, 3], seed: 5 });
		g.hero.level = level;
		const had = g.hero.gold;
		g.battle = Object.assign(startBattle({ hero: g.hero, fight, seed: 1, k: 1 }), { over: 'won' });
		g.after = { fight, won: 'town' };
		choose(g, 0);
		return g.hero.gold - had;
	};
	for (const boss of ['xenomorph', 'karen', 'terminator', 'trump', 'trumpalone', 'trumpmaga', 'predator'])
		for (const level of [1, 10]) assert.ok(win(boss, level) > 1.5 * win('bandits', level), `${boss}: ${win(boss, level)}, bandits: ${win('bandits', level)}`);
}
// "Raise your fist" is there once.
{
	const g = newGame({ name: 'A', cls: 'thief', rolls: [3, 3, 3, 3, 3, 3], seed: 5 });
	for (const [at, spot, re] of [['shermer', 3, /^Raise your fist/], ['bartertown', 6, /^Say no/]]) {
		Object.assign(g, { at, spot });
		G.go(g, 'spot');
		const n = view(g).options.findIndex((o) => re.test(o.t));
		assert.ok(n >= 0, at);
		choose(g, n);
		assert.ok(!view(g).options.some((o) => re.test(o.t)), at);
	}
}
// The Boomstick: up to three enemies, the damage divided evenly, and each of them rolls.
{
	const hero = yardstick('thief', 5);
	hero.weapon = { id: 'shotgun', up: 0 };
	for (const [fight, n] of [['goblins', 3], ['mummies', 2], ['camper', 1]]) {
		let ducked = 0;
		let hit = 0;
		for (let seed = 1; seed <= 40; seed++) {
			const b = startBattle({ hero, fight, seed, k: 50, mates: [], edge: { first: true } });
			const before = b.them.map((x) => x.hp);
			const news = act(b, { id: 'attack', target: b.them.at(-1).id }).map((x) => x.t);
			const all = Number(news.find((t) => /goes off/.test(t)).match(/: (\d+) damage/)[1]);
			const lost = b.them.map((x, i) => before[i] - x.hp).filter(Boolean);
			assert.equal(lost.length, n, fight);
			assert.ok(b.them.at(-1).hp < before.at(-1), 'whoever was aimed at');
			for (const d of lost) assert.ok(Math.abs(d - all / n) <= 1.5 || Math.abs(d - all / n / 2) <= 1.5, `${d} of ${all} for ${n}`);
			ducked += news.filter((t) => /ducks/.test(t)).length;
			hit += news.filter((t) => /gets hit/.test(t)).length;
		}
		assert.equal(ducked + hit, 40 * n);
		assert.ok(ducked > 5 && hit > 5, `${fight}: ${ducked} ducked, ${hit} hit`);
	}
	// A fight saved before this has no spread, and goes on as it was.
	const b = startBattle({ hero, fight: 'goblins', seed: 3, edge: { first: true } });
	delete b.us[0].spread;
	assert.ok(act(b, { id: 'attack', target: b.them[0].id }).some((x) => / against /.test(x.t)));
}
// The Zurich Insurance Policy (issue #123): out of a lost boss fight, with everybody's gold; not out of an ordinary one.
{
	const { before, claims, letter, POLICIES } = await import('../src/lib/insurance.js');
	const lose = (fight, heli) => {
		const g = newGame({ name: 'A', cls: 'thief', rolls: [3, 3, 3, 3, 3, 3], seed: 5 });
		Object.assign(g, { ...(heli && { heli: true }), at: 'crom', trip: null });
		g.hero.gold = 1000;
		g.battle = Object.assign(startBattle({ hero: g.hero, fight, seed: 1, k: 1 }), { over: 'lost' });
		g.after = { fight, won: 'town' };
		assert.equal(/helicopter/.test(view(g).options[0].t), heli && G.isBoss(fight), fight);
		const was = before(g);
		choose(g, 0);
		return { g, claimed: claims(g, was) };
	};
	for (const fight of ['xenomorph', 'karen', 'terminator', 'trump', 'predator', 'dragon']) {
		const { g } = lose(fight, true);
		assert.deepEqual([g.scene, g.hero.gold, g.deaths, g.falls?.length ?? 0, g.heli], ['flown', 1000, 0, 0, undefined], fight);
		assert.ok(g.hero.hp >= figures(g.hero).maxHp / 2 && !/undefined/.test(view(g).text));
		choose(g, 0);
		assert.equal(g.scene, 'town');
	}
	assert.equal(lose('bandits', true).g.deaths, 1);
	assert.equal(lose('dragon', false).g.deaths, 1);
	assert.deepEqual(lose('worm', false).claimed, ['worm']);
	for (const p of POLICIES) assert.doesNotMatch(letter(p.id, { covered: 9, deductible: 6, paid: 3 }, 1), /undefined/);
	const g = newGame({ name: 'A', cls: 'thief', rolls: [3, 3, 3, 3, 3, 3], seed: 5 });
	g.falls = [{ by: 'dragon' }];
	const was = before(g);
	g.falls.push({ by: 'dragon' });
	assert.deepEqual(claims(g, was), ['dragon']);
}
// The things from the stores (issue #125).
{
	const fresh = (items, o = {}) => {
		const b = start({ items, spells: [], gear: [] }, { fight: 'bandits', ...o });
		b.them.forEach((x) => Object.assign(x, { hp: 9000, maxHp: 9000, hit: -90, kind: x.kind }));
		return b;
	};
	const item = (b, id) => actions(b).find((a) => a.id === `item:${id}`);
	// Who gets it: yourself, or your friend. An ordinary potion wakes nobody.
	let b = fresh({ potion: 2, soda: 1, bigpotion: 1 });
	const [me, pal] = b.us;
	assert.ok(item(b, 'potion').friend);
	(me.hp = 10), (pal.hp = 10);
	act(b, { id: 'item:potion', target: pal.id });
	assert.deepEqual([me.hp, pal.hp, b.items.potion], [10, 50, 1]);
	act(b, { id: 'item:potion' });
	assert.equal(me.hp, 50);
	pal.hp = 0;
	assert.deepEqual(friends(b, 'bigpotion').map((x) => x.id), ['you']);
	// The phoenix feather: a friend, once; and you, if somebody is there to hold it.
	b = fresh({ feather: 3 });
	assert.ok(item(b, 'feather').off, 'nobody is dead');
	b.us[1].hp = 0;
	assert.ok(!item(b, 'feather').off);
	assert.equal(sensible(b).id, 'item:feather');
	b.them.forEach((x) => (x.state.stun = 9));
	act(b, { id: 'item:feather' });
	assert.equal(b.us[1].hp, 1);
	b.us[1].hp = 0;
	assert.ok(item(b, 'feather').off, 'once per person and fight');
	const fall = (items, alone) => {
		const x = fresh(items);
		if (alone) x.us[1].hp = 0;
		else x.us[1].ac = 99;
		x.us[0].hp = 1;
		x.us[0].state.poison = 1;
		x.them.forEach((y) => (y.state.stun = 9));
		act(x, { id: 'defend' });
		return x;
	};
	b = fall({ feather: 1 });
	assert.deepEqual([b.over, b.us[0].hp, b.items.feather], ['', 1, 0]);
	assert.equal(fall({ feather: 1 }, true).over, 'lost', 'nobody is there to hold it');
	assert.equal(fall({}).over, 'lost');
	// Cures, and they last for the fight.
	b = fresh({ antidote: 1, eyedrops: 1 });
	Object.assign(b.us[0].state, { poison: 3, blind: 3 });
	assert.equal(sensible(b).id, 'item:eyedrops');
	act(b, { id: 'item:eyedrops' });
	act(b, { id: 'item:antidote' });
	assert.ok(!b.us[0].state.poison && !b.us[0].state.blind && b.us[0].state.nopoison && b.us[0].state.noblind);
	// Bosses shake things off sooner, the dragon soonest.
	const lasts = (fight, id) => {
		const x = fresh({ [id]: 1 }, { fight });
		x.them[0].hp = x.them[0].maxHp = 9000;
		x.order = ['you', ...x.order.filter((i) => i !== 'you')];
		x.turn = 0;
		x.them.forEach((y) => (y.state.stun = 9));
		act(x, { id: `item:${id}`, target: x.them[0].id });
		let n = 0;
		while (x.them[0].state[ITEMS[id].foe] && n < 9) act(x, { id: 'defend' }), (n += 1);
		return n + 1;
	};
	for (const id of ['flask', 'sand', 'glue']) assert.deepEqual([lasts('bandits', id), lasts('karen', id), lasts('dragon', id)], [3, 2, 1], id);
	// Smoke: always, but not from a boss.
	b = fresh({ smoke: 1 });
	act(b, { id: 'item:smoke' });
	assert.equal(b.over, 'ran');
	assert.ok(item(fresh({ smoke: 1 }, { fight: 'karen' }), 'smoke').off);
	// The Goat likes Jolt.
	b = start({ items: { soda: 1 } }, { fight: 'karen', edge: { first: true, goat: true } });
	assert.match(act(b, { id: 'item:soda', target: 'goat' }).map((n) => n.t).join(' '), /The Goat drinks the Jolt/);
	assert.ok(!actions(fresh({ torch: 1, sixpack: 1 })).some((a) => /torch|sixpack/.test(a.id)));

	// Every store has its own shelf, nothing can be sold for more than it costs anywhere, and a healing potion is never far.
	const g = newGame({ name: 'Ann', cls: 'bard', rolls: [1, 1, 1, 1, 1, 1], seed: 77 });
	g.hero.gear.push('lipstick');
	const regions = new Set();
	const sold = new Set();
	for (const [at, spots] of Object.entries(SPOTS)) {
		const shelves = Object.entries(spots).filter(([, s]) => s.shop);
		assert.equal(new Set(shelves.map(([, s]) => [...s.shop].sort().join())).size, shelves.length, `two stores in ${at} sell the same`);
		for (const [n, s] of shelves) {
			assert.equal(new Set(s.shop).size, s.shop.length);
			for (const id of s.shop) {
				const base = (ITEMS[id] ?? WEAPONS[id] ?? ARMOR[id]).price;
				sold.add(id);
				assert.ok(base > 0, id);
				if (id === 'potion') regions.add(placeById[at].region);
				for (const seed of [1, 2, 3, 77]) {
					const p = G.tag({ ...g, seed }, id, base, at, n);
					assert.equal(p, G.tag({ ...g, seed }, id, base, at, n));
					if (id === 'potion') assert.ok(p >= 20, `${at}: ${p}`);
				}
			}
		}
	}
	for (const id of Object.keys(ITEMS)) assert.ok(!ITEMS[id].price || sold.has(id), `${id} is nowhere for sale`);
	for (const r of ['hills', 'north', 'forest', 'east', 'surf', 'plains', 'desert', 'range', 'sky', 'horns']) assert.ok(regions.has(r), `no healing potion in ${r}`);
	assert.ok(new Set(Object.keys(SPOTS).flatMap((at) => Object.entries(SPOTS[at]).filter(([, s]) => s.shop?.includes('potion')).map(([n]) => G.tag(g, 'potion', 40, at, n)))).size > 2, 'prices differ');
	G.give(g, 'sixpack');
	assert.deepEqual([g.hero.items.soda, g.hero.items.sixpack], [6, undefined]);
}

// The dark places in the mines, and the night (issue #124).
{
	const fresh = (seed = 5, others = []) => {
		const g = newGame({ name: 'Ann', cls: 'thief', rolls: [3, 3, 3, 3, 3, 3], seed, others });
		g.at = 'golden-mines';
		g.hero.items.torch = 3;
		G.go(g, 'town');
		return g;
	};
	const tap = (g, re, more) => {
		const n = view(g).options.findIndex((o) => re.test(o.t) && !o.off);
		assert.ok(n >= 0, `${g.scene}: no ${re} in ${view(g).options.map((o) => o.t).join(' / ')}`);
		choose(g, n, more);
	};
	const ways = { left: /^Go left/, middle: /^Straight/, right: /^Go right/ };
	// The clues lead to the last fork, where every light goes out. Without light there are no clues.
	for (let seed = 1; seed < 30; seed++) {
		const g = fresh(seed);
		tap(g, /^A hole with a sign/);
		tap(g, /^Light a torch/);
		assert.equal(g.hero.items.torch, 2);
		for (const [n, scene] of [[0, 'deep.1'], [1, 'deep.2']]) {
			assert.equal(g.scene, scene);
			assert.match(view(g).text, new RegExp(route(g)[n] === 'middle' ? 'middle' : route(g)[n]));
			tap(g, ways[route(g)[n]]);
		}
		assert.equal(g.scene, 'deep.3');
		assert.match(g.news.map((x) => x.t).join(' '), /torch goes out/);
		assert.doesNotMatch(view(g).text, /left|right|middle/);
		tap(g, ways[['left', 'middle', 'right'].find((w) => w !== route(g)[2])]);
		assert.equal(g.scene, 'deep.lost');
		assert.ok(!g.flags.bunker && G.unlit(g, 'golden-mines').includes(7), 'still black on the map');
	}
	assert.ok(new Set(Array.from({ length: 60 }, (_, i) => route(fresh(i)).join())).size > 12, 'another way in every game');
	for (const others of [[], [{ name: 'Bob', cls: 'cleric', rolls: [2, 2, 2, 2, 2, 2] }]]) {
		const g = fresh(3, others);
		delete g.hero.items.torch;
		tap(g, /^A hole with a sign/);
		assert.ok(!view(g).options.some((o) => /torch|lamp/.test(o.t)));
		g.lamp = true;
		assert.ok(view(g).options.some((o) => /leg lamp/.test(o.t)));
		delete g.lamp;
		tap(g, /^Go in without/);
		assert.match(view(g).text, /You can’t see anything/);
		G.go(g, 'mosk.door');
		assert.deepEqual(G.unlit(g, 'golden-mines'), []);
		tap(g, /^Climb down/);
		tap(g, /^Fight/);
		assert.equal(g.after.fight, 'mosk');
		const was = [G.deeds(g), G.purse(g)];
		g.battle.them.forEach((x) => (x.hp = 0));
		g.battle.over = 'won';
		choose(g, 0);
		assert.equal(g.scene, 'mosk.won');
		assert.ok(G.purse(g) >= was[1] + 100000 && G.deeds(g) === was[0] + 1 && G.has(g, 'rocketkey'));
		// The rocket: 3,300,000 gold, or a lot of luck with Moskcoin.
		Object.assign(g, { at: 'citadel', spot: 1 });
		G.go(g, 'spot');
		assert.ok(view(g).options.find((o) => /rocket repaired/.test(o.t)).off);
		g.spot = 2;
		let days = 0;
		while (!view(g).options.find((o) => /Moskcoin/.test(o.t)).off && days < 3000) tap(g, /Moskcoin/), G.go(g, 'spot'), (days += 1);
		G.party(g).forEach((h) => (h.gold = 3300000));
		g.spot = 1;
		G.go(g, 'spot');
		tap(g, /rocket repaired/);
		tap(g, /./);
		tap(g, /big button/);
		assert.deepEqual([g.scene, g.flags.rocket], ['rocket.fly', 'flown']);
	}
	// The night shift: with light you find it, and without light you can't see in the fight.
	const g = fresh(4);
	g.at = 'black-mines';
	G.go(g, 'town');
	assert.deepEqual(G.unlit(g, 'black-mines'), [8]);
	tap(g, /^The tunnel without/);
	tap(g, /^Go in without/);
	tap(g, /^Fight/);
	assert.ok(g.battle.us.every((x) => x.state.blind > 0));
	g.battle = null;
	G.go(g, 'town');
	tap(g, /^The tunnel without/);
	tap(g, /^Light a torch/);
	assert.deepEqual(G.unlit(g, 'black-mines'), []);
	G.go(g, 'gloom.found');
	tap(g, /^Put it on/);
	assert.equal(figures(g.hero).takes, 0.6);
	// Softly dark and light again, and more bandits in between.
	const at = (hour) => G.darkness({ hour });
	assert.deepEqual([at(12), at(17), at(21), at(3), at(7)], [0, 0, 1, 1, 0]);
	for (let h = 0; h < 24; h++) assert.ok(Math.abs(at(h) - at((h + 1) % 24)) <= 0.5, `too sudden at ${h}`);
	assert.ok(!G.byNight({ hour: 8, flags: {} }, 20, 'walk') && G.byNight({ hour: 15, flags: {} }, 45, 'walk') && !G.byNight({ hour: 22, flags: {} }, 45, 'boat'));
}

// MacGiver (issue #117): hired once, saves everybody every time, and runs from every boss.
for (const others of [[], [{ name: 'Bob', cls: 'cleric', rolls: [2, 2, 2, 2, 2, 2] }]]) {
	const g = newGame({ name: 'Ann', cls: 'thief', rolls: [3, 3, 3, 3, 3, 3], seed: 8, others });
	const tap = (re) => {
		const n = view(g).options.findIndex((o) => re.test(o.t));
		assert.ok(n >= 0 && !view(g).options[n].off, `${g.scene}: ${re}`);
		choose(g, n);
	};
	Object.assign(g, { at: 'citadel', spot: 6 });
	g.hero.gold = 1100;
	G.party(g).slice(1).forEach((h) => (h.gold = 0));
	G.go(g, 'giver.talk');
	assert.ok(view(g).options[0].off, 'he is expensive');
	g.hero.gold = 5000;
	const plus = G.check(g, ['charm', 10]).plus;
	tap(/^Hire him/);
	assert.ok(g.hero.gold < 4200 && g.giver === 'hired');
	assert.equal(G.check(g, ['charm', 10]).plus, plus + 1);
	G.go(g, 'spot');
	assert.ok(!view(g).options.some((o) => /mullet/.test(o.t)), 'only once');
	// Every fight that would be lost, isn't. Another trick each time.
	const tricks = new Set();
	for (let i = 0; i < ESCAPES.length; i++) {
		g.ambush = 'bandits';
		G.go(g, 'road.ambush');
		const gold = G.purse(g);
		G.party(g).forEach((h) => (h.hp = 5));
		choose(g, view(g).options.findIndex((o) => /^Fight/.test(o.t)));
		assert.ok(g.battle?.us.some((x) => x.cls === 'giver'), 'he fights along');
		g.battle.them.forEach((x) => Object.assign(x, { hit: 99, power: 99, hp: 9999, maxHp: 9999 }));
		for (let k = 0; k < 40 && !g.battle.over; k++) choose(g, actions(g.battle).findIndex((a) => a.id === 'defend'));
		assert.equal(g.battle.over, 'ran');
		assert.ok(g.battle.us.filter((x) => x.player || x.cls === 'giver').every((x) => x.hp > 0));
		tricks.add(ESCAPES.find((t) => g.news.some((n) => n.t === t)));
		choose(g, 0);
		assert.equal(G.purse(g), gold, 'no gold for running away');
		assert.equal(g.flags.giverSaves, i + 1);
	}
	assert.equal(tricks.size, ESCAPES.length);
	assert.equal(g.deaths, 0);
	// A duel is a duel.
	assert.equal(startBattle({ hero: g.hero, fight: 'brawl', k: 1, seed: 1, edge: { giver: 1 } }).us.length, 1);
	// He isn't counted when the enemies are made, and he's gone before a boss is.
	for (const boss of ['xenomorph', 'karen', 'terminator', 'trump', 'trumpalone', 'trumpmaga', 'predator', 'mosk', 'dragon']) {
		const h = JSON.parse(JSON.stringify(g));
		if (!G.SCENES[`test.${boss}`]) G.scene(`test.${boss}`, { text: '', options: [{ t: 'Fight', fight: boss, to: 'town' }] });
		G.go(h, `test.${boss}`);
		h.news = [];
		choose(h, 0);
		assert.equal(h.giver, 'gone', boss);
		assert.ok(!h.battle.us.some((x) => x.cls === 'giver') && /isn’t coming back/.test(h.news[0].t), boss);
		h.battle = null;
		Object.assign(h, { at: 'citadel', spot: 6 });
		G.go(h, 'spot');
		assert.ok(!view(h).options.some((o) => /mullet/.test(o.t)), 'never again');
		Object.assign(h, { at: 'nakatomi', spot: 5 });
		G.go(h, 'spot');
		choose(h, view(h).options.findIndex((o) => /MacGiver/.test(o.t)));
		assert.equal(h.scene, 'giver.brood');
		assert.equal(view(h).art, 'giver');
	}
}

// The story remembers what has happened (text review).
{
	const g = newGame({ name: 'Ann', cls: 'thief', rolls: [3, 3, 3, 3, 3, 3], seed: 4 });
	const text = (id) => (G.go(g, id), view(g).text);
	const look = (at, spot) => (Object.assign(g, { at, spot }), text('spot'));
	g.quests.willy = 'done';
	assert.match(look('goondock', 4), /Ninth hole/);
	g.flags.goondock = true;
	assert.match(look('goondock', 4), /is gone/);
	g.quests.gang = 'done';
	assert.match(look('shermer', 1), /All four chairs/);
	g.flags.billLate = true;
	assert.match(look('shermer', 1), /red jacket/);
	assert.match(text('trees.council'), /black worm/);
	g.flags.boar = 'lost';
	assert.match(text('trees.council'), /still going on[^]*smaller boars/);
	g.at = 'bartertown';
	const train = () => G.destinations(g).find((d) => d.id === 'bayside').rides.includes('train');
	assert.ok(train());
	g.flags.tunnel = 'closed';
	assert.ok(!train(), 'the last train has gone');
	// Soup at night: they wait for the sun, on the clock, too.
	Object.assign(g, { at: 'stars-hollow', hour: 22 });
	assert.match(text('miri.save'), /until the sun finally comes/);
	assert.equal(g.hour, 7);
	// He only sinks into the gold if he was beaten there.
	g.flags.thumb = true;
	G.go(g, 'term.again');
	choose(g, 0);
	assert.equal(g.flags.thumb, false);
	// The armor of the night shift isn't swapped for overalls.
	g.battle = null;
	G.give(g, 'nightshift');
	G.go(g, 'fire.store');
	assert.equal(g.hero.armor.id, 'nightshift');
}

console.log(`ok: ${fights} fights with every action, and the special rules`);
