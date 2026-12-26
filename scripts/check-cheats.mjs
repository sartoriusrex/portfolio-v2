// The names in cheats.js have to match the effects in cheat-effects.js.
import { readFileSync } from 'node:fs';

const read = (file) => readFileSync(new URL(`../src/scripts/secrets/${file}`, import.meta.url), 'utf8');
const between = (text, from, to) => text.slice(text.indexOf(from) + from.length, text.indexOf(to, text.indexOf(from)));
const names = [...between(read('cheats.js'), 'const NAMES = [', '];').matchAll(/'([a-z]+)'/g)].map((m) => m[1]);
const effects = [...between(read('cheat-effects.js'), 'const EFFECTS = {', '\n};').matchAll(/^\t([a-z]+)[:,]/gm)].map((m) => m[1]);
const wrong = [...names.filter((n) => !effects.includes(n)), ...effects.filter((n) => !names.includes(n))];
if (!names.length || wrong.length) {
	console.error(`Only in one of the two lists: ${wrong.join(', ') || 'nothing found at all'}`);
	process.exit(1);
}
console.log(`The cheat codes match: ${names.length} effects.`);
