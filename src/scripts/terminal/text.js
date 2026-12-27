// Terminal text, and turning the site's real pages into it.
//
// A line is a list of segments: { t: text, c?: color, b?: bold, i?: italic,
// s?: struck through, bg?: background, href?: outside link, cmd?: command to run
// when clicked, key?: key to press when clicked (full-screen programs) }.
// Pages are fetched from the site itself, so the terminal always says what the
// pages say.

/** @typedef {{ t: string, c?: string, b?: boolean, i?: boolean, s?: boolean, bg?: string, href?: string, cmd?: string, key?: string }} Seg */
/** @typedef {Seg[]} Line */
/** @typedef {{ lines: Line[], art?: boolean, scale?: number }} Doc  art: keep columns, shrink to fit */

export const C = {
	dim: '#7f9a88',
	head: '#f5d300',
	link: '#08f7fe',
	dir: '#7a9cff',
	exec: '#39ff14',
	err: '#ff6b6b',
	pink: '#fe53bb',
	orange: '#ff9500',
	white: '#fefefe',
};

/** @returns {Seg} */
export const seg = (t, c, more = {}) => ({ t, ...(c ? { c } : {}), ...more });
/** One plain line. @returns {Line} */
export const line = (t = '', c, more) => [seg(t, c, more)];
/** Plain text (may hold line breaks) → lines. @returns {Line[]} */
export const lines = (text, c) => String(text).split('\n').map((l) => line(l, c));
/** @param {Line} l */
export const plain = (l) => l.map((s) => s.t).join('');
export const plainAll = (ls) => ls.map(plain).join('\n');

// ---------------------------------------------------------------- pages

const cache = new Map();

/** A page of this site, parsed. @param {string} path @returns {Promise<Document>} */
export function page(path) {
	if (!cache.has(path)) {
		cache.set(
			path,
			fetch(path)
				.then((r) => {
					// The 404 page itself may be served with status 404.
					if (!r.ok && !path.startsWith('/404')) throw new Error(String(r.status));
					return r.text();
				})
				.then((html) => new DOMParser().parseFromString(html, 'text/html'))
				.catch((e) => {
					cache.delete(path);
					throw e;
				}),
		);
	}
	return cache.get(path);
}

export const description = async (path) => (await page(path)).querySelector('meta[name="description"]')?.getAttribute('content') ?? '';

// Where the site's own links lead in here.
const PLACES = {
	'/': '~',
	'/about.html': '~/about-me',
	'/contact.html': '~/contact',
	'/changelog.html': '~/changelog',
	'/faq.html': '~/faq',
	'/404.html': '~/404',
	'/roll.html': '~/roll',
};
const BLOCKS = /^(ADDRESS|ARTICLE|BLOCKQUOTE|DIV|DL|FIGCAPTION|FIGURE|FOOTER|H[1-6]|HEADER|LI|MAIN|OL|P|SECTION|TABLE|TR|UL|VIDEO)$/;
const SKIP = 'script, style, svg, template, form, input, button:not(.in-text), noscript, [hidden], [aria-hidden="true"]';

/**
 * An element's text as terminal lines: headings, paragraphs, lists, links.
 * @param {Element | null} root
 * @param {string} [skip] extra selector to leave out
 * @returns {Line[]}
 */
export function toLines(root, skip = '') {
	/** @type {Line[]} */
	const out = [];
	/** @type {Line} */
	let cur = [];
	let depth = 0;
	let lead = '';

	const flush = () => {
		while (cur.length && !cur[cur.length - 1].t.trim()) cur.pop();
		if (cur.length) {
			cur[cur.length - 1].t = cur[cur.length - 1].t.trimEnd();
			out.push(lead ? [seg(lead, C.dim), ...cur] : cur);
			lead = lead.replace(/\S/g, ' ');
		}
		cur = [];
	};
	const gap = () => {
		flush();
		if (out.length && plain(out[out.length - 1])) out.push(line());
	};
	const add = (text, style) => {
		let t = text.replace(/\s+/g, ' ');
		const last = cur[cur.length - 1];
		if (!last || /\s$/.test(last.t)) t = t.trimStart();
		if (t) cur.push({ t, ...style });
	};

	const walk = (node, style) => {
		if (node.nodeType === Node.TEXT_NODE) return add(node.textContent ?? '', style);
		if (!(node instanceof Element) || node.matches(SKIP) || (skip && node.matches(skip))) return;
		const tag = node.tagName;
		if (tag === 'BR') return flush();
		if (tag === 'VIDEO') {
			gap();
			add(`[video: ${node.getAttribute('aria-label') ?? '?'}]`, { c: C.dim });
			return gap();
		}
		if (/^H[1-6]$/.test(tag)) {
			gap();
			for (const n of node.childNodes) walk(n, { ...style, c: C.head, b: true });
			const width = Math.min(60, plain(cur).trim().length);
			flush();
			out.push(line((tag === 'H1' ? '=' : '-').repeat(width), C.dim));
			return;
		}
		if (tag === 'LI') {
			flush();
			lead = '  '.repeat(depth) + '* ';
			for (const n of node.childNodes) walk(n, style);
			flush();
			lead = '';
			return;
		}
		if (tag === 'UL' || tag === 'OL') {
			const mine = lead;
			if (depth) flush();
			else gap();
			depth += 1;
			for (const n of node.childNodes) walk(n, style);
			depth -= 1;
			lead = mine;
			if (!depth) gap();
			return;
		}
		if (tag === 'A') {
			const href = node.getAttribute('href') ?? '';
			const label = node.getAttribute('aria-label');
			const own = { ...style, c: C.link };
			if (href in PLACES) own.cmd = `cd ${PLACES[href]}`;
			else if (/^(https?:|mailto:)/.test(href) || /\.pdf$/.test(href)) own.href = href;
			const before = cur.length;
			for (const n of node.childNodes) walk(n, own);
			if (cur.length === before && label) add(label, own);
			if (own.cmd) add(` (${own.cmd})`, { c: C.dim });
			return;
		}
		if (tag === 'EM' || tag === 'I') style = { ...style, i: true };
		if (tag === 'STRONG' || tag === 'B') style = { ...style, b: true, c: style.c ?? C.white };
		if (tag === 'S' || tag === 'DEL') style = { ...style, s: true };
		const block = BLOCKS.test(tag);
		// Inside a list item, blocks only start a new line.
		if (block) (tag === 'P' && !depth ? gap : flush)();
		for (const n of node.childNodes) walk(n, style);
		if (block) (tag === 'P' && !depth ? gap : flush)();
	};
	if (root) walk(root, {});
	flush();
	while (out.length && !plain(out[out.length - 1])) out.pop();
	return out;
}

/**
 * A page's colored ASCII picture (a <pre> full of <span>s) as lines. Colors come
 * from inline styles, or from the class → color table.
 * @param {Element | null} pre
 * @param {Record<string, string>} [colors]
 * @returns {Doc}
 */
export function artOf(pre, colors = {}) {
	/** @type {Line[]} */
	const out = [[]];
	const put = (text, c) =>
		text.split('\n').forEach((part, i) => {
			if (i) out.push([]);
			if (part) out[out.length - 1].push(seg(part, c));
		});
	const walk = (node, c) => {
		if (node.nodeType === Node.TEXT_NODE) return put(node.textContent ?? '', c);
		if (!(node instanceof HTMLElement)) return;
		const own = node.style.color || [...node.classList].map((k) => colors[k]).find(Boolean) || c;
		// The About river is a strip that is wider than its window: cut it.
		if (node.classList.contains('flow')) {
			let room = parseInt(node.style.width, 10) || 0;
			const cut = (n, cc) => {
				if (n.nodeType === Node.TEXT_NODE) {
					const t = (n.textContent ?? '').slice(0, room);
					room -= t.length;
					put(t, cc);
				} else for (const k of n.childNodes) cut(k, [...n.classList].map((x) => colors[x]).find(Boolean) || cc);
			};
			return cut(node, own);
		}
		for (const n of node.childNodes) walk(n, own);
	};
	if (pre) walk(pre, undefined);
	while (out.length && !plain(out[out.length - 1]).trim()) out.pop();
	while (out.length && !plain(out[0]).trim()) out.shift();
	return { lines: out, art: true };
}

const RAMP = '.:-=+*#%@';

/** Pixel art drawn as an SVG full of <rect>s → ASCII, two characters a pixel. @param {Element | null} svg @returns {Doc} */
export function pixelsOf(svg, recolor = (/** @type {string} */ c, /** @type {string} */ _cls) => c) {
	const [, , w, h] = (svg?.getAttribute('viewBox') ?? '0 0 0 0').split(/\s+/).map(Number);
	const grid = Array.from({ length: h }, () => new Array(w).fill(''));
	svg?.querySelectorAll('rect').forEach((r) => {
		const n = (k) => Number(r.getAttribute(k));
		for (let x = n('x'); x < n('x') + n('width'); x++) if (grid[n('y')]) grid[n('y')][x] = recolor(r.getAttribute('fill') ?? '', r.getAttribute('class') ?? '');
	});
	return { art: true, scale: 0.5, lines: grid.map((row) => runs(row.map((c) => (c ? pixel(c) : seg('  '))))) };
}

/** A hex color as two characters: denser when brighter, never too dark to see. */
function pixel(hex) {
	const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
	const light = (rgb[0] * 0.3 + rgb[1] * 0.59 + rgb[2] * 0.11) / 255;
	const ch = RAMP[Math.min(RAMP.length - 1, Math.floor(Math.sqrt(light) * RAMP.length))];
	const lift = Math.max(1, 0.45 / Math.max(0.02, light));
	return seg(ch + ch, `rgb(${rgb.map((v) => Math.min(255, Math.round(v * lift + 12))).join(' ')})`);
}

/** Joins neighbors of the same color. @param {Line} row @returns {Line} */
export function runs(row) {
	/** @type {Line} */
	const out = [];
	for (const s of row) {
		const last = out[out.length - 1];
		if (last && last.c === s.c && last.bg === s.bg && !s.key && !last.key) last.t += s.t;
		else out.push({ ...s });
	}
	return out;
}
