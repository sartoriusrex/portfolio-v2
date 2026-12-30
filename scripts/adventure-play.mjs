// Plays whole games of the adventure (issue #48) like a first-time player, and
// says how long they take and how often they are won.
//   node scripts/adventure-play.mjs [games] [class]
//   HEROES=3 node scripts/adventure-play.mjs     three heroes on one device
//   GIVER=1 node scripts/adventure-play.mjs      with MacGiver from the first day
// Every processor core plays its share. Time: 230 words a minute for new text
// (half of that for the lines of a fight, which people skim), 3 seconds for a
// choice, 2 for a screen you have seen before.
import { fork } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { actions, die, figures, sensible } from '../src/lib/adventure/combat.js';
import { pressure } from '../src/lib/adventure/clocks.js';
import * as G from '../src/lib/adventure/game.js';
import '../src/lib/adventure/story/index.js';
import { ECHOES, remember } from '../src/lib/adventure/story/echoes.js';
import { LOCAL } from '../src/lib/adventure/local-maps.js';
import { ITEMS } from '../src/lib/adventure/rules.js';
import { SPOTS } from '../src/lib/adventure/story/towns.js';

const LIMIT = 4000;
const ITEMS_ODD = ['bigpotion', 'feather', 'antidote', 'eyedrops', 'flask', 'sand', 'glue', 'smoke', 'torch'].map((id) => [ITEMS[id].name, id]);
const CLS = ['thief', 'cleric', 'wizard', 'paladin'];
const WHERE = { fire: 'nakatomi', boys: 'santa-casper', trees: 'endor', road: 'bartertown' };
const pressing = (g) => [...Object.keys(WHERE).filter((q) => pressure(g, q).urgent).map((q) => WHERE[q]), ...(pressure(g, 'bill').urgent ? ['double-deuce', 'hemingway'] : [])];
const words = (t) => (t.match(/[\w’'-]+/g) ?? []).length;

function play(seed, cls) {
	const r = { seed: seed * 7919 + 13 };
	const any = (list) => list[die(r, list.length) - 1];
	const g = G.newGame({ name: 'Robin', cls, rolls: [1, 2, 3, 4, 5, 6].map(() => die(r, 6)), seed: seed * 31 + 5, others: Array.from({ length: Number(process.env.HEROES ?? 1) - 1 }, (_, i) => ({ name: `Hero ${i + 2}`, cls: any(CLS), rolls: [1, 2, 3, 4, 5, 6].map(() => die(r, 6)) })) });
	// With MacGiver from the first day, until the first boss: as easy as he can make it.
	if (process.env.GIVER) g.giver = 'hired';
	if (process.env.ECHOES) remember(g, Object.keys(ECHOES));
	let want = 2 + die(r, 5); // side quests this player does before the dragon: 3 to 7. More after losing to her
	const seen = new Set();
	const picked = {};
	const last = [];
	const out = { seed, cls, want, secs: 0, words: 0, choices: 0, fights: 0, turns: 0, tries: 0, first: null, won: false, stuck: '', scenes: 0, atDragon: 0 };
	const read = (v) => {
		const key = `${v.title}|${v.text}`;
		const fresh = !seen.has(key);
		seen.add(key);
		const news = v.news.reduce((n, x) => n + words(x.t), 0);
		const w = (fresh ? words(v.text) + v.options.reduce((n, o) => n + words(o.t), 0) : 0) + (g.battle ? news / 2 : news);
		out.words += w;
		out.secs += (w / 230) * 60 + (fresh ? 0 : 2) + 3;
	};
	const ready = () => G.keys(g) === 2 && G.done(g) >= Math.min(want, 11 - Object.values(g.quests).filter((q) => q === 'lost').length);
	const goals = () => {
		// A lost quest is over, too.
		const q = Object.fromEntries(Object.entries(g.quests).map(([k, v]) => [k, v === 'lost' ? 'done' : v]));
		const list = [];
		const open = G.done(g) < want;
		if (open) {
			if (q.fire !== 'done' || (!q.donut || q.donut === 'open')) list.push('nakatomi');
			if (q.boys !== 'done') list.push('santa-casper');
			if (q.shark !== 'done') list.push('zissou');
			if (q.trees !== 'done') list.push('endor');
			if (q.road !== 'done') list.push('bartertown');
			if (q.wedding !== 'done') list.push('bodhi');
			if (q.miri !== 'done') list.push(q.miri && g.flags.miriPromise && !g.flags.mushrooms ? 'swamp' : 'stars-hollow');
			if (q.gang !== 'done') list.push(!q.gang ? 'shermer' : !g.flags.dusty ? 'shermer' : !g.flags.luke ? 'bayside' : !g.flags.bill ? 'double-deuce' : 'shermer');
			if (q.willy !== 'done') list.push('goondock');
			if (!q.mango || q.mango === 'open') list.push('kapa');
		}
		// The bosses are deadly without side quests; gossip says so.
		if (G.done(g) >= Math.min(3, want)) {
			if (!g.bosses.xenomorph) list.push('black-mines');
			if (!g.bosses.karen) list.push('bayside');
		}
		if (ready()) return ['crom'];
		// Most players go where it says "urgent".
		const hot = pressing(g).filter((id) => list.includes(id));
		return hot.length ? hot : list;
	};
	let stay = 0;
	const worked = {};
	const week = () => `w${Math.floor(g.day / 7)}`;
	for (let step = 0; step < LIMIT && !g.won; step++) {
		const v = G.view(g);
		read(v);
		out.choices += 1;
		if (g.battle) {
			const b = g.battle;
			if (b.over) { G.choose(g, 0); continue; }
			out.turns += 1;
			const boss = b.them[0].kind === 'dragon' || g.after.fight === 'xenomorph' || g.after.fight === 'karen';
			const list = actions(b);
			// One turn in eight goes to whatever looks fun.
			const fun = die(r, 8) === 1 ? any(list.map((a, i) => [a, i]).filter(([a]) => !a.off && a.id !== 'run')) : null;
			const a = fun ? { id: fun[0].id, kind: fun[0].kinds ? any(Object.keys(fun[0].kinds)) : undefined } : sensible(b, boss);
			G.choose(g, list.findIndex((x) => x.id === a.id), a);
			continue;
		}
		const on = v.options.map((o, i) => ({ ...o, i })).filter((o) => !o.off);
		if (!on.length) { out.stuck = `${g.scene} @${g.at}`; break; }
		const tap = (o) => {
			if (step > LIMIT - 26) last.push(`${g.at}:${g.scene}${g.scene === 'spot' ? g.spot : ''}>${o.t.slice(0, 24)}`);
			picked[`${g.scene}${g.spot ?? ''}|${o.t}`] = (picked[`${g.scene}${g.spot ?? ''}|${o.t}`] ?? 0) + 1;
			const was = g.battle;
			// Whoever loses to her does more side quests before the next try.
			if (g.scene === 'peak') { if (out.tries) want = Math.min(11, want + 2); out.tries += 1; if (!out.atDragon) out.atDragon = out.secs; }
			G.choose(g, o.i);
			if (g.battle && !was) out.fights += 1;
		};
		// Players take turns in front; at the smith, whoever needs it most.
		if (G.several(g) && (g.scene === 'town' || g.scene === 'smith')) G.front(g, g.scene === 'smith' ? [...G.party(g)].sort((a, b) => a.weapon.up + a.armor.up - b.weapon.up - b.armor.up)[0].seat : die(r, G.size(g)) - 1);
		const f = figures(g.hero);
		const by = (re) => on.find((o) => re.test(o.t));
		if (g.scene === 'town') {
			stay += 1;
			const spots = LOCAL[g.at].spots.map((s, i) => i + 1).filter((n) => on.some((o) => o.t === LOCAL[g.at].spots[n - 1][5]));
			const to = (n) => on.find((o) => o.t === LOCAL[g.at].spots[n - 1][5]);
			const hurt = g.hero.hp < f.maxHp * 0.7 || g.hero.mp < f.maxMp * 0.4;
			const inn = spots.find((n) => SPOTS[g.at]?.[n]?.inn !== undefined);
			// Look at most of the places once.
			const fresh = spots.filter((n) => !g.seen[`${g.at}.${n}`] && !picked[`skip${g.at}${n}`]);
			const busy = spots.filter((n) => G.VISITS.some((x) => x.at === g.at && x.spot === n && x.t && (!x.when || x.when(g)) && (picked[`${week()}v${g.at}${n}${typeof x.t === 'string' ? x.t : ''}`] ?? 0) < 3) && g.at !== 'crom' && !(g.at === 'citadel' && n === 7) && !(g.at === 'nakatomi' && n === 5 && g.flags.citadel));
			if (hurt && inn && stay < 40) { g.botWants = 'sleep'; tap(to(inn)); continue; }
			if (g.at === 'crom') {
				if (!g.flags.gateOpen) { tap(to(1)); continue; }
				if (ready()) { tap(to(5)); continue; }
			}
			if (busy.length && stay < 40) { g.botWants = 'quest'; tap(to(any(busy))); continue; }
			if (fresh.length && stay < 40) {
				const n = any(fresh);
				if (die(r, 4) === 1) { picked[`skip${g.at}${n}`] = 1; continue; }
				g.botWants = 'look'; tap(to(n)); continue;
			}
			const smith = spots.find((n) => SPOTS[g.at]?.[n]?.smith);
			const shop = spots.find((n) => SPOTS[g.at]?.[n]?.shop?.includes('potion'));
			if (smith && g.hero.gold > 260 && (g.hero.weapon.up < 3 || g.hero.armor.up < 3) && stay < 30) { g.botWants = 'smith'; tap(to(smith)); continue; }
			if (shop && g.hero.gold > 60 && (g.hero.items.potion ?? 0) < 4 && stay < 40) { g.botWants = 'shop'; tap(to(shop)); continue; }
			// Jobs, while there is something to save up for. Most players do some, few do all.
			const goss = spots.find((n) => SPOTS[g.at]?.[n]?.gossip);
			const saving = g.hero.weapon.up < 3 || g.hero.armor.up < 3 || g.hero.gold < 200;
			if (by(/^Deliver /)) { tap(by(/^Deliver /)); continue; }
			if (goss && saving && stay < 30 && (worked[g.at] ?? -9) < g.day - 3 && g.hero.hp > f.maxHp * 0.6) { g.botWants = 'board'; tap(to(goss)); continue; }
			stay = 0;
			if (g.at === 'citadel') { g.botWants = 'leave'; tap(to(7)); continue; }
			const leave = on.find((o) => ['Travel', 'Go back up'].includes(o.t)) ?? to(7) ?? to(1);
			tap(leave);
			continue;
		}
		if (g.scene === 'spot') {
			const w = g.botWants;
			const visits = G.VISITS.filter((x) => x.at === g.at && x.spot === g.spot && x.t && (!x.when || x.when(g)));
			const quest = on.find((o) => visits.some((x) => x.t === o.t || typeof x.t !== 'string') && (picked[`${week()}v${g.at}${g.spot}${o.t}`] ?? 0) < 3);
			const leave = by(/^Leave$/);
			if (w === 'leave') { g.botWants = ''; tap(by(/^Fly back/)); continue; }
			if (quest && (w === 'quest' || g.at === 'citadel' || g.at === 'crom')) { picked[`${week()}v${g.at}${g.spot}${quest.t}`] = (picked[`${week()}v${g.at}${g.spot}${quest.t}`] ?? 0) + 1; tap(quest); continue; }
			if (w === 'quest') visits.forEach((x) => (picked[`${week()}v${g.at}${g.spot}${typeof x.t === 'string' ? x.t : ''}`] = 9)); // cannot do it now
			const go = w === 'sleep' ? by(/^Sleep here/) : w === 'smith' ? by(/improved/) : w === 'shop' ? by(/for sale/) : w === 'board' ? by(/notice board/) : w === 'look' && die(r, 2) === 1 ? by(/Ask around/) ?? on.find((o) => !/^(Leave|Sleep|Look at what|Have your)/.test(o.t)) : null;
			g.botWants = '';
			tap(go ?? leave);
			continue;
		}
		if (g.scene === 'board') {
			const jobs = on.filter((o) => o.t !== 'Done');
			if (!jobs.length || die(r, 5) === 1 || g.hero.hp < f.maxHp * 0.5) { worked[g.at] = g.day; tap(by(/^Done$/)); } else tap(any(jobs));
			continue;
		}
		if (g.scene === 'shop') {
			const p = by(/^Healing potion/);
			if (p && (g.hero.items.potion ?? 0) < 4) { tap(p); continue; }
			// Whoever has gold left takes one of the other things along, now and then.
			const more = on.filter((o) => ITEMS_ODD.some(([name, id]) => o.t === name && !g.hero.items[id]));
			tap(more.length && g.hero.gold > 250 && die(r, 3) > 1 ? any(more) : by(/^Done/));
			continue;
		}
		if (g.scene === 'smith') { tap(on.find((o) => /\+\d/.test(o.t)) ?? by(/^Done/)); continue; }
		if (g.scene === 'gossip') { tap(die(r, 3) === 1 ? on[0] : on[1]); continue; }
		if (g.scene === 'travel') {
			const list = goals().filter((x) => x !== g.at);
			const d = G.destinations(g);
			const near = d.filter((x) => list.includes(x.id)).sort((a, b) => a.km - b.km);
			const goal = near[0] ?? d.find((x) => ['nakatomi', 'bartertown', 'hemingway'].includes(x.id)) ?? d[0];
			tap(on.find((o) => o.t === G_name(goal.id)) ?? on[0]);
			continue;
		}
		if (g.scene === 'ride') { const rides = on.filter((o) => !/^(Somewhere|On foot)/.test(o.t)); tap(rides.length && die(r, 4) > 1 ? any(rides) : by(/^On foot/) ?? on[0]); continue; }
		if (g.scene === 'gate') { tap(by(/Stay at the last camp/) ?? on[0]); continue; }
		// Anything else: what this player has not tried yet.
		const least = Math.min(...on.map((o) => picked[`${g.scene}${g.spot ?? ''}|${o.t}`] ?? 0));
		tap(any(on.filter((o) => (picked[`${g.scene}${g.spot ?? ''}|${o.t}`] ?? 0) === least)));
		if (out.tries === 1 && out.first === null && (g.scene === 'won' || g.scene === 'died.dragon')) out.first = g.scene === 'won';
		if (out.tries >= 12) break;
	}
	if (!g.won && !out.tries) out.last = `quests ${JSON.stringify(g.quests)} lost to ${g.lostTo} | ${last.join(' | ')}`;
	out.won = Boolean(g.won);
	Object.assign(out, { day: g.day, deaths: g.deaths, level: g.hero.level, done: G.done(g), keys: G.keys(g), at: g.at, scene: g.scene, lost: Object.values(g.quests).filter((q) => q === 'lost').length + (g.flags.billLate ? 1 : 0), scenes: Object.keys(g.seen).length, gold: g.hero.gold });
	return out;
}
import { placeById } from '../src/lib/adventure/world.js';
const G_name = (id) => placeById[id].name;

const self = fileURLToPath(import.meta.url);
if (process.send) {
	process.on('message', ({ from, to, cls }) => {
		for (let i = from; i < to; i++) process.send(play(i, cls || CLS[i % 4]));
		process.exit(0);
	});
} else {
	const games = Number(process.argv[2] ?? 24);
	const cores = Math.max(1, Math.min(12, availableParallelism() - 4));
	const all = [];
	await Promise.all(Array.from({ length: cores }, (_, c) => new Promise((done) => {
		const p = fork(self);
		p.on('message', (m) => all.push(m));
		p.on('exit', done);
		p.send({ from: Math.floor((games * c) / cores) + 1, to: Math.floor((games * (c + 1)) / cores) + 1, cls: process.argv[3] });
	})));
	const mid = (key, list = all) => { const s = list.map((x) => x[key]).sort((a, b) => a - b); return s.length ? [0.1, 0.5, 0.9].map((q) => s[Math.min(s.length - 1, Math.floor(q * s.length))]) : [0, 0, 0]; };
	const show = (label, key, f = Math.round) => console.log(label.padEnd(34), mid(key).map(f).join(' / '));
	console.log(`${all.length} games. Short / typical / long:`);
	show('hours in all', 'secs', (s) => (s / 3600).toFixed(1));
	show('hours until the dragon', 'atDragon', (s) => (s / 3600).toFixed(1));
	for (const k of ['words', 'choices', 'fights', 'turns', 'deaths', 'day', 'level', 'done', 'lost', 'scenes', 'tries', 'gold']) show(k, k);
	const met = all.filter((x) => x.tries);
	const pc = (n, of) => `${Math.round((n / Math.max(1, of)) * 100)}% (${n} of ${of})`;
	console.log('gold in the end, on average:', Math.round(all.reduce((n, x) => n + x.gold, 0) / Math.max(1, all.length)));
	console.log('reach the dragon:', pc(met.length, all.length));
	console.log('win the first try against her:', pc(all.filter((x) => x.tries === 1 && x.won).length, met.length));
	console.log('win in the end (up to 12 tries):', pc(all.filter((x) => x.won).length, all.length));
	for (const c of CLS) { const l = all.filter((x) => x.cls === c); if (l.length) console.log(' ', c, 'first try', pc(l.filter((x) => x.tries === 1 && x.won).length, l.length), 'deaths', mid('deaths', l).join('/')); }
	const bad = all.filter((x) => x.stuck || !x.tries);
	bad.slice(0, 8).forEach((x) => console.log('  did not get there:', x.stuck || `${x.scene} at ${x.at}, ${x.done}/${x.want} quests, ${x.keys} keys, day ${x.day}, ${x.deaths} deaths, ${x.choices} choices. Seed ${x.seed} ${process.argv.includes('trace') ? x.last : ''}`));
}
