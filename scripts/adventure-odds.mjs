// Plays thousands of the adventure's fights and prints how risky they really are.
//   node scripts/adventure-odds.mjs [fights per number, default 600] [level0|level5|bosses|dragon|rounds|loot]
import { act, risk, sensible, startBattle, tune, yardstick } from '../src/lib/adventure/combat.js';
import { AMBUSHES, bossRisk, CLASSES, dragonRisk, FIGHTS, WEAPONS } from '../src/lib/adventure/rules.js';

const n = Number(process.argv[2] ?? 600);
const classes = Object.keys(CLASSES);
const pc = (v) => `${Math.round(v * 100)}%`.padStart(6);
const line = (name, goal, f) => console.log(name.padEnd(26), pc(goal), '|', classes.map((c) => f(c)).join(' '));
console.log(''.padEnd(26), '  goal |', classes.map((c) => c.slice(0, 6).padStart(6)).join(' '));
const at = (cls, fight, level, quests = 0) => risk({ hero: yardstick(cls, level, fight === 'dragon' ? 2 : 0), fight, quests, n, seed: 90001 });
const t0 = performance.now();
const part = process.argv[3] ?? 'all';
const on = (p) => part === 'all' || part === p;
for (const level of [0, 5]) {
	if (!on(`level${level}`)) continue;
	console.log(`--- level ${level}`);
	for (const a of AMBUSHES) line(a.id, a.risk, (c) => pc(at(c, a.id, level)));
	for (const [id, f] of Object.entries(FIGHTS)) if (!f.boss && id !== 'dragon') line(id, f.risk, (c) => pc(at(c, id, level)));
}
if (on('bosses')) {
	console.log('--- required bosses, by side quests done');
	for (const id of ['xenomorph', 'karen']) for (const q of [0, 1, 2, 3, 4]) line(`${id}, ${q} quests`, bossRisk(q), (c) => pc(at(c, id, q + 1, q)));
}
if (on('dragon')) {
	console.log('--- prizes: the dragon (goal by deeds), a required boss after 2 quests (goal 40%), bandits (goal 20%)');
	const steps = [
		['nothing', 2, {}],
		['Mastro’s weapon', 2, { over: true }],
		['cloak, lipstick, vial', 3, { gear: ['cloak', 'lipstick'], items: { vial: 1 } }],
		['Mango', 3, { gear: ['mango'] }],
		['Donut', 3, { edge: { donut: true } }],
		['Golden Paddle', 3, { paddle: true }], // 10% less
		['Goat', 3, { edge: { goat: true } }], // 10% less, too
		['Goat and Paddle', 3, { paddle: true, edge: { goat: true } }], // 15% less
		['all of it', 10, { over: true, gear: ['cloak', 'mango', 'laser'], items: { vial: 1, delta: 1, elixir: 1 }, edge: { donut: true } }],
		...[['egg back (gentler fire)', { gentle: 9 }], ['hoard back (she lands)', { grounded: true }], ['tunnel closed (tired)', { tired: true }], ['surprise', { first: true }]].flatMap(([t, plus]) => [
			[`2 quests, ${t}`, 2, { plus }],
			[`all, ${t}`, 10, { over: true, gear: ['cloak', 'mango', 'laser'], items: { vial: 1, delta: 1, elixir: 1 }, edge: { donut: true, held: true }, plus }],
		]),
	];
	for (const [name, deeds, more] of steps) {
		for (const [fight, goal] of [['dragon', dragonRisk(deeds) - (more.edge?.goat && more.paddle ? 0.15 : more.edge?.goat || more.paddle ? 0.1 : 0)], ['xenomorph', more.edge?.goat ? 0.3 : 0.4], ['bandits', 0.2]].slice(0, more.plus ? 1 : 3)) {
			line(`${name}: ${fight}`, goal, (c) => {
				const last = fight === 'dragon';
				const hero = yardstick(c, 5, last ? 2 : 0);
				hero.items = { ...hero.items, ...(more.items ?? {}) };
				hero.gear = more.gear ?? [];
				if (more.paddle) hero.paddle = true;
				if (more.over) hero.weapon = { id: Object.keys(WEAPONS).find((w) => WEAPONS[w].over && WEAPONS[w].for.includes(c)) ?? 'buster', up: 2 };
				const edge = last ? more.edge ?? {} : more.edge?.goat ? { goat: true } : {};
				const k = tune(hero, fight, 2, { edge, deeds });
				return pc(risk({ hero, fight, k, n, seed: 5, spend: last, edge: { ...edge, ...(last ? more.plus : {}) } }));
			});
		}
	}
}
if (on('rounds')) {
	const rounds = (cls, fight, level) => {
		let sum = 0;
		for (let i = 0; i < 150; i++) {
			const b = startBattle({ hero: yardstick(cls, level, fight === 'dragon' ? 2 : 0), fight, seed: i * 31 });
			while (!b.over && b.round < 80) act(b, sensible(b, fight === 'dragon'));
			sum += b.round;
		}
		return (sum / 150).toFixed(1).padStart(6);
	};
	console.log('--- rounds a fight takes, and enemy strength');
	for (const [f, l] of [['bandits', 0], ['bandits', 5], ['rabbit', 3], ['xenomorph', 3], ['dragon', 4]]) {
		line(`${f}, level ${l}`, 0, (c) => rounds(c, f, l));
		line('   strength', 0, (c) => tune(yardstick(c, l, f === 'dragon' ? 2 : 0), f, 2).toFixed(2).padStart(6));
	}
}
// Boomstick, shoulder laser and Mango, alone and together (issue #118): the odds of losing, and how many rounds a fight takes.
if (on('loot')) {
	const four = ['thief', 'cleric', 'wizard', 'paladin'];
	const level = Number(process.env.LEVEL ?? 8);
	const kits = [['none', '', []], ['Boomstick', 'shotgun', []], ['laser', '', ['laser']], ['Mango', '', ['mango']], ['all three', 'shotgun', ['laser', 'mango']]];
	const fights = [['bandits'], ['gremlins'], ['camper'], ['warboys'], ['terminator'], ['predator'], ['karen', 3]];
	const count = Math.min(n, 200);
	console.log(`--- lost fights and rounds at level ${level}, average of the four classes`);
	console.log(''.padEnd(14), kits.map(([k]) => k.padStart(13)).join(' '));
	for (const [fight, quests = 4] of fights) {
		const cells = kits.map(([, weapon, gear]) => {
			let lost = 0, rounds = 0;
			for (const cls of four) {
				const hero = yardstick(cls, level);
				if (weapon) hero.weapon = { ...hero.weapon, id: weapon };
				hero.gear = [...gear];
				const k = tune(hero, fight, quests);
				for (let i = 0; i < count; i++) {
					const b = startBattle({ hero, fight, k, seed: 700 + i * 31 });
					while (!b.over && b.round < 80) act(b, sensible(b));
					lost += b.over === 'lost' ? 1 : 0;
					rounds += b.round;
				}
			}
			return `${pc(lost / count / 4).trim()} ${(rounds / count / 4).toFixed(1)}r`.padStart(13);
		});
		console.log(fight.padEnd(14), cells.join(' '));
	}
}
console.log(Math.round((performance.now() - t0) / 1000), 's');
