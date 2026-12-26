// Proves that The Digital Knot can be solved: `npm run check:knot`.
import { SCENES, START, FRONT, OUT, EXIT, KINDS } from '../src/lib/knot/scenes.js';
import { ALL_CHEATS } from '../src/lib/cheat-log.js';
import { SECRETS } from '../src/lib/achievements.js';
import { everyScene, fastest } from '../src/lib/knot/paths.js';

const problems = [];
const ids = Object.keys(SCENES);
const ends = [FRONT, OUT, EXIT];
const next = (id) => SCENES[id].things.map((t) => t[1]).filter((to) => !ends.includes(to));
const reach = (from, step) => {
	const seen = new Map([[from, 0]]);
	for (const id of seen.keys()) for (const to of step(id)) if (!seen.has(to)) seen.set(to, seen.get(id) + 1);
	return seen;
};

const known = new Set([...ALL_CHEATS, ...SECRETS]);
const used = [];
for (const [id, s] of Object.entries(SCENES)) {
	if (s.things.length !== 4) problems.push(`${id}: ${s.things.length} objects, not 4`);
	if (new Set(s.things.map((t) => t[0])).size !== s.things.length) problems.push(`${id}: two objects with the same name`);
	for (const [name, to] of s.things) if (!ends.includes(to) && !SCENES[to]) problems.push(`${id}: ${name} leads to ${to}, which does not exist`);
	// "Alien, Aliens and Alien 3" is one entry with three films, so it needs three quotes.
	const parts = s.films.map((f) => (/original 3|episodes 4|Aliens and/.test(f) ? 3 : / 1 and 2$/.test(f) ? 2 : 1));
	const want = parts.reduce((a, b) => a + b, 0);
	const have = new Set(s.quotes.map((q) => q[0])).size;
	if (have !== want) problems.push(`${id}: ${want} films, but quotes from ${have}`);
	const hidden = [s, s.also].filter((h) => h?.secret);
	for (const h of hidden) {
		used.push(h.secret);
		if (!known.has(h.secret)) problems.push(`${id}: unknown secret ${h.secret}`);
		if (h.how !== 'text' && !KINDS.includes(h.how)) problems.push(`${id}: how is "${h.how}"`);
	}
	if (hidden.length === 2 && hidden[0].how === hidden[1].how) problems.push(`${id}: both secrets show up the same way`);
}
if (new Set(used).size !== used.length) problems.push('a secret is used twice');

const fromStart = reach(START, next);
const back = {};
for (const id of ids) for (const to of next(id)) (back[to] ??= []).push(id);
const last = ids.filter((id) => SCENES[id].things.some((t) => t[1] === EXIT));
const toExit = new Set(last.flatMap((id) => [...reach(id, (x) => back[x] ?? []).keys()]));
for (const id of ids) {
	if (!fromStart.has(id)) problems.push(`${id} can't be reached`);
	if (!toExit.has(id)) problems.push(`no way out from ${id}`);
}

// The two ways the exit page gives away: click through them.
const tour = everyScene();
for (const [name, way] of [['fastest way', fastest()], ['way past every scene', tour]]) {
	if (!way.length) problems.push(`no ${name}`);
	if (way.length && way[0][0] !== START) problems.push(`the ${name} does not begin at ${START}`);
	way.forEach(([id, k], i) => {
		if (SCENES[id].things[k][1] !== (way[i + 1]?.[0] ?? EXIT)) problems.push(`the ${name} breaks at ${id}`);
	});
}
if (new Set(tour.map(([id]) => id)).size !== ids.length) problems.push('the way past every scene misses some');

if (problems.length) {
	console.error(problems.join('\n'));
	process.exit(1);
}
console.log(`The knot holds: ${ids.length} scenes, ${used.length} secrets, ${fastest().length} clicks on the shortest way out, ${tour.length} past every scene.`);
console.log('Only at the exit:', [...known].filter((k) => !used.includes(k)).join(', '));
