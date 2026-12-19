// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
	site: 'https://www.dennismai.dev',
	// Keep the old /about.html style URLs so existing links keep working.
	build: { format: 'file' },
	// Compression drops the space in text broken across lines before a tag,
	// e.g. "in my <span>cyber cranny</span>" rendered as "mycyber".
	compressHTML: false,
	// Agent worktrees live under .claude/; don't let the dev server watch them.
	vite: { server: { watch: { ignored: ['**/.claude/**'] } } },
});
