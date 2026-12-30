// @ts-check
import { defineConfig } from 'astro/config';
import { preloadModules } from './scripts/preload-modules.mjs';

export default defineConfig({
	site: 'https://www.dennismai.dev',
	// Keep the old /about.html style URLs so existing links keep working.
	// The styles are part of each page: a file of their own would cost a slow phone more than
	// half a second before anything shows.
	build: { format: 'file', inlineStylesheets: 'always' },
	integrations: [preloadModules()],
	// Compression drops the space in text broken across lines before a tag,
	// e.g. "in my <span>cyber cranny</span>" rendered as "mycyber".
	compressHTML: false,
	// Agent worktrees live under .claude/; don't let the dev server watch them.
	vite: { server: { watch: { ignored: ['**/.claude/**'] } } },
});
