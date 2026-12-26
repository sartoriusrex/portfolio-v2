// The pretend disk. "/" holds one directory, home (and a hidden file). Home is the website: the
// home page's text in files, every other page as a directory, the 20 Roll pages
// under roll/. Nothing here can be written to.
//
// Node: { dir: true, kids } or { read?: () => Promise<Doc>, run?: program }.
// (There is a page that is deliberately not in here. Leave it out.)

import { rolls } from '../../lib/rolls.js';
import { noteSecret } from '../../lib/achievements.js';
import * as P from './programs.js';
import { PERFECT_WEBSITE } from './perfect-website.js';
import { artOf, C, description, line, page, seg, toLines } from './text.js';

/** @typedef {import('./text.js').Doc} Doc */
/** @typedef {{ dir?: boolean, kids?: Record<string, Node>, read?: () => Promise<Doc>, run?: (ctx: any) => Promise<any> }} Node */

const url = (slug) => `/${slug}.html`;

/** @returns {Node} */
const dir = (kids) => ({ dir: true, kids });
/** @returns {Node} */
const exe = (run) => ({ run });
/** Fixed words (strings or Lines). @returns {Node} */
const text = (...ls) => ({ read: async () => ({ lines: ls.map((l) => (typeof l === 'string' ? line(l) : l)) }) });
/** A picture, made when somebody looks at it. @returns {Node} */
const picture = (make) => ({ read: async () => make() });
/** Part of a real page. @returns {Node} */
const from = (path, selector, skip) => ({
	read: async () => {
		const doc = await page(path);
		const parts = [...doc.querySelectorAll(selector)].flatMap((el) => [...toLines(el, skip), line()]);
		parts.pop();
		return { lines: parts };
	},
});

const SCENE = {
	s1: '#fefefe', s2: '#9fffff', s3: '#ffb3f7', mo: '#fff3b0', mc: '#d9b84a', mf: '#7a8cff', sn: '#fefefe', mn: '#8752e0', mt: '#5a44a0', fo: '#0e7f6c', gr: '#0f8a74', tr: '#12b296',
	tk: '#b07a1c', bk: '#4f5fd6', w1: '#08f7fe', w2: '#7a8cff', w3: '#fff3b0', wz: '#09fbd3', 'wz-st': '#f5d300', orb: '#fff700', rb: '#fefefe',
};
const PILE = { 'p-dk': '#a8683a', 'p-md': '#b0702f', 'p-lt': '#e0a560', 'p-wh': '#fefefe', 'p-ey': '#7a8cff', 'p-mo': '#fe53bb' };

const GAMES = new Set([
	'queen-spade-heartbreak',
	'banana-raptor-sprint',
	'paddle-fury-twentyone',
	'nebula-swarm-gauntlet',
	'goat-chased-slalom',
	'velvet-deck-patience',
	'labyrinth-noodle-crawl',
]);

/** What is in each room besides its readme.txt. @type {Record<string, Record<string, Node>>} */
const ROOMS = {
	'steaming-brown-almanac': {
		'pile.txt': picture(async () => artOf((await page(url('steaming-brown-almanac'))).querySelector('.pile'), PILE)),
		calendar: exe(P.calendar),
		'swat-fly': exe(P.swat),
	},
	'crayon-static-easel': { paint: exe(P.paint), 'masterpiece.txt': picture(P.masterpiece) },
	'thunder-staff-wyrm-duel': { 'duel.txt': picture(P.duelArt), 'touch-flag': exe(P.flag) },
	'bouncing-whisker-saver': { 'cats.txt': picture(P.cats), poke: exe(P.pokeCats) },
	'green-glass-terminal': { 'dos.com': exe(P.dos), adventure: exe(P.quest) },
	'strider-pixel-ranger': { 'strider.txt': picture(P.striderArt), 'touch-moon': exe(P.moon) },
	'outraged-velvet-pasha': { 'donut.txt': picture(P.donutArt), 'tv.txt': picture(P.tvArt), 'poke-donut': exe(P.pokeDonut) },
	'velvet-thunder-trumpet': { 'leaked-footage': exe(P.footage), rec: exe(P.rec) },
	'dial-up-time-capsule': { 'links.txt': { read: P.links }, counter: exe(P.counter), bomb: exe(P.bomb) },
	'alphabet-kazoo-orchestra': { piano: exe(P.piano) },
	'liquid-neon-lava': { lava: exe(P.lava) },
	'split-ortho-clackers': { 'nyquist.txt': picture(() => P.nyquistArt()), type: exe(P.clack) },
	'enormous-butter-seal': { 'DO-NOT-RUN': exe(P.alert) },
};

/** "07-green-glass-terminal" */
export const roomName = (r) => `${String(r.n).padStart(2, '0')}-${r.slug}`;

function room(r) {
	const game = GAMES.has(r.slug);
	return dir({
		'readme.txt': {
			read: async () => ({
				lines: [
					line(`${r.n}. ${r.title}`, C.head, { b: true }),
					line(await description(url(r.slug))),
					line(),
					game ? line('This one is a real game. It only runs on the normal website: ./play', C.dim) : line('ls shows what is in this room. Names ending in * are programs: ./name', C.dim),
				],
			}),
		},
		...(game ? { play: exe(P.gameNote(r)) } : ROOMS[r.slug]),
	});
}

export const root = dir({
	'.perfect-website.txt': text(...PERFECT_WEBSITE),
	home: dir({
		'welcome.txt': from('/', '#main > h1, #main > .container--byline'),
		'about-this-place.txt': from('/', '.container--about-text'),
		'what-youll-find-here.txt': from('/', '.container--what-text'),
		'footer.txt': from('/', '#the-footer'),
		'd20.txt': picture(() => P.D20),
		'cat-fact': exe(P.catFact),
		'.bashrc': text("alias ll='ls -l'", 'export EDITOR=notepad', '# If you can read this, you are the kind of visitor I like.'),
		'.plan': text('1. Make the web weirder.', '2. Eat Halloumi.', '3. Hide something underneath it all. (cd / and look closely.)', '4. See 1.'),
		'about-me': dir({
			'about-me.txt': from('/about.html', '.about-me', '.container--wizard'),
			'wizard.txt': picture(async () => artOf((await page('/about.html')).querySelector('.ascii-scene'), SCENE)),
			'cv.pdf': text([seg('My CV: '), seg('open cv.pdf', C.link, { href: '/imgs/cv.pdf' })]),
			'red-eyes': exe(async (ctx) => {
				noteSecret('about-eyes');
				ctx.out({ art: true, lines: [line('      o o', '#ff1a1a')] }, [seg('The eyes blink. Something out there wants you to '), seg('roll', C.link, { cmd: 'roll' }), seg(' the die.')]);
			}),
		}),
		contact: dir({
			'contact.txt': from('/contact.html', '.section--contact', 'form, .deck, .tape-spot, .container--contact-animation'),
			email: exe(P.email),
			question: exe(P.question),
		}),
		changelog: dir({ 'changelog.txt': from('/changelog.html', '.container--change-log') }),
		faq: dir({ 'faq.txt': from('/faq.html', '.container--faq') }),
		404: dir({
			'404.txt': {
				read: async () => ({
					lines: [
						...['#   #  ###  #   #', '#   # #   # #   #', '##### #   # #####', '    # #   #     #', '    #  ###      #'].map((l) => line(l, C.pink)),
						line(),
						...toLines((await page('/404.html')).querySelector('.container--404'), 'h1, [role="img"]'),
					],
				}),
			},
			'click-digits': exe(async (ctx) => {
				noteSecret('404-digits');
				ctx.out('The 4 wobbles. The 0 rolls away. The other 4 pretends not to know them.');
			}),
		}),
		roll: dir(Object.fromEntries(rolls.map((r) => [roomName(r), room(r)]))),
	}),
});

export const HOME = '/home';

/** An absolute, tidy path. */
export function resolve(cwd, path) {
	const p = path === '~' || path.startsWith('~/') ? HOME + path.slice(1) : path.startsWith('/') ? path : `${cwd}/${path}`;
	const out = [];
	for (const part of p.split('/')) {
		if (part === '..') out.pop();
		else if (part && part !== '.') out.push(part);
	}
	return `/${out.join('/')}`;
}

/** @param {string} abs @returns {Node | null} */
export function find(abs) {
	/** @type {Node | null} */
	let n = root;
	for (const part of abs.split('/').filter(Boolean)) {
		n = n?.kids && Object.hasOwn(n.kids, part) ? n.kids[part] : null;
		if (!n) return null;
	}
	return n;
}

/** /home/roll → ~/roll */
export const tilde = (abs) => (abs === HOME || abs.startsWith(`${HOME}/`) ? `~${abs.slice(HOME.length)}` : abs);
/** Names in a directory, dotfiles only when asked. */
export const names = (node, all = false) =>
	Object.keys(node.kids ?? {})
		.filter((n) => all || !n.startsWith('.'))
		.sort((a, b) => a.localeCompare(b));
export const base = (abs) => abs.split('/').pop() || '/';
