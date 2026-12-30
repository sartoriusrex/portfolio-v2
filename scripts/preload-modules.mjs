// An Astro integration: tells every built page about all the scripts it is going to need.
//
// A page only names its first script. That one imports others, which import others, and on a
// slow phone each step costs more than half a second before a click does anything. With a
// <link rel="modulepreload"> for each, they all come at once. The links are added right after the
// first paint: in the page itself, the scripts would compete with it for the connection.
// Only what is imported right away: what is fetched later, with import(), stays out.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

/** The files a built script imports right away. @param {string} code @returns {string[]} */
function imports(code) {
	return [...code.matchAll(/(?:^|[;}\s])(?:import|export)\s*(?:[\w$*{][^'"`;()]*?from\s*)?["'](?:\.\/|\/_astro\/)([\w.@$-]+\.js)["']/g)].map((m) => m[1]);
}

/** @returns {import('astro').AstroIntegration} */
export function preloadModules() {
	return {
		name: 'preload-modules',
		hooks: {
			'astro:build:done': async ({ dir, logger }) => {
				const root = fileURLToPath(dir);
				/** @type {Map<string, Promise<string[]>>} */
				const known = new Map();
				const of = (/** @type {string} */ file) => {
					if (!known.has(file)) known.set(file, readFile(`${root}_astro/${file}`, 'utf8').then(imports));
					return /** @type {Promise<string[]>} */ (known.get(file));
				};
				const pages = (await readdir(root)).filter((f) => f.endsWith('.html'));
				let links = 0;
				for (const page of pages) {
					const html = await readFile(root + page, 'utf8');
					const first = [];
					for (const [, tag, code] of html.matchAll(/<script\b([^>]*\btype="module"[^>]*)>([\s\S]*?)<\/script>/g)) {
						const src = tag.match(/\bsrc="\/_astro\/([^"]+)"/)?.[1];
						first.push(...(src ? [src] : imports(code)));
					}
					const all = new Set(first);
					for (const file of all) for (const next of await of(file)) all.add(next);
					if (!all.size) continue;
					links += all.size;
					const later = `<script>requestAnimationFrame(()=>setTimeout(()=>{for(const f of ${JSON.stringify([...all])})document.head.append(Object.assign(document.createElement('link'),{rel:'modulepreload',href:'/_astro/'+f}))}))</script>`;
					await writeFile(root + page, html.replace(/<\/body>(?![\s\S]*<\/body>)/, () => `${later}</body>`));
				}
				logger.info(`${links} scripts named on ${pages.length} pages`);
			},
		},
	};
}
