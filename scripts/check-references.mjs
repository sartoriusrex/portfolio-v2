// The list of references fits the site: `npm run check:references`.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { labyrinth, PLACES, REFERENCE_KINDS, REFERENCES } from '../src/lib/references.js';

const root = new URL('../', import.meta.url).pathname;
const problems = [];
const seen = new Set();
for (const r of [...REFERENCES, ...labyrinth()]) {
	const at = `${r.title || '(no title)'} on ${r.page}`;
	for (const key of ['title', 'where', 'how']) if (!r[key]?.trim()) problems.push(`${at}: no ${key}`);
	if (!REFERENCE_KINDS[r.kind]) problems.push(`${at}: there is no kind "${r.kind}"`);
	if (!PLACES[r.page] && !existsSync(`${root}src/pages/${r.page}.astro`)) problems.push(`${at}: there is no such page`);
	const row = JSON.stringify(r);
	if (seen.has(row)) problems.push(`${at}: twice the same row`);
	seen.add(row);
}
// It is big, and it gives everything away: only its own admin page may load it.
const HOME = 'pages/admin-chicken-9-references.astro';
for (const file of readdirSync(`${root}src`, { recursive: true }))
	if (/\.(js|ts|astro)$/.test(file) && file !== HOME && /from ['"][^'"]*\/references\.js['"]/.test(readFileSync(`${root}src/${file}`, 'utf8'))) problems.push(`${file} loads the list of references`);

if (problems.length) {
	console.error(problems.join('\n'));
	process.exit(1);
}
const unsure = REFERENCES.filter((r) => r.ask).length;
console.log(`ok: ${REFERENCES.length} references and ${labyrinth().length} in the labyrinth, ${unsure} to confirm`);
