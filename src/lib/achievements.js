// What Olympus wants before it grants Deus Mode, kept only in this browser
// (localStorage "secrets.olympus"; every access is wrapped):
//
//   - everything on the terminal page (5 riddles, 10 questions, 10 jokes),
//   - a win at Hearts and a win at Solitaire,
//   - at least one run of each of the other five games (pressing Start counts),
//   - at least SECRETS_NEEDED of the SECRET_COUNT page secrets.
//
//   import { noteSecret, noteGamePlayed, noteGameWon } from '../../lib/achievements.js';
//   noteSecret('strider-moon');            // the moment a page secret fires
//   noteGamePlayed('banana-raptor-sprint'); // when a run starts
//   noteGameWon('queen-spade-heartbreak', { zeusAfter: 5000 });
//
// The moment the last requirement is met, on whatever page, Deus Mode is
// unlocked: "unlocked" is stored, and "zeusPending" asks src/scripts/secrets/
// olympus.js (on every page) to bring Zeus once the screen is calm (no Goat,
// no game running). If the visitor leaves first, Zeus comes on the next page.
// Cheat codes don't count as secrets.

import { vault } from './vault.js';

const KEY = 'secrets.olympus';
const TERMINAL_KEY = 'green-glass-terminal.progress';
export const UNLOCK_EVENT = 'olympusunlock';

/** Every page secret, by stable id. */
export const SECRETS = [
	'home-arcade', // home: click the arcade
	'404-digits', // 404: click a digit
	'almanac-fly', // poop page: swat a fly
	'paint-goat-gray', // paint: pick "Goat gray"
	'wizard-flag', // wizard vs dragon: the castle flag
	'strider-moon', // ranger: the moon
	'cat-face', // outraged cat: poke the cat (the third poke brings Mongo)
	'cat-saver-kaboom', // cat saver: poke all six cats
	'terminal-rtfm', // terminal: RTFM / MAN
	'terminal-door', // terminal: through the green glass door
	'trumpet-rec', // rickroll: the REC light
	'dialup-counter', // dial-up: spin the hit counter
	'dialup-666', // dial-up: the counter lands on 666666
	'clackers-name', // keyboard: type the name
	'about-eyes', // about: click the red eyes in the wizard's night scene
	'almanac-egg', // poop page: the egg that shows after swatting flies 4 times
	'clackers-flag', // keyboard: click the flag that an I or a P brings
	'404-noose', // 404: click the noose under the last 4
	'alert-ring', // system alert: open ring.exe
	'dialup-bomb', // dial-up: click the ticking bomb
	'clackers-vx', // keyboard: type V and X
	'home-d20', // home: beat the arcade's high score, which brings the golden d20
	'dragon-balls', // all over the site: find all seven (balls.js), which brings the dragon
	'arcade-carpet', // arcade: lift the loose corner of the carpet
	'channel-13', // Channel 3: turn the TV's dial to 13
	'box-dust', // gray box: blow on the cartridge far too often
];
export const SECRET_COUNT = SECRETS.length;

/**
 * Where each secret lives: a Roll page slug (src/lib/rolls.js) or one of the
 * UPSTAIRS pages. The iddt map (second typing) and the admin page read it, so
 * a new secret needs a line here as well as in SECRETS. (Not the dragon balls:
 * they are on seven pages, and the map doesn't give that away.)
 * @type {Record<string, string>}
 */
export const SECRET_PAGES = {
	'home-arcade': 'index',
	'404-digits': '404',
	'almanac-fly': 'steaming-brown-almanac',
	'paint-goat-gray': 'crayon-static-easel',
	'wizard-flag': 'thunder-staff-wyrm-duel',
	'strider-moon': 'strider-pixel-ranger',
	'cat-face': 'outraged-velvet-pasha',
	'cat-saver-kaboom': 'bouncing-whisker-saver',
	'terminal-rtfm': 'green-glass-terminal',
	'terminal-door': 'green-glass-terminal',
	'trumpet-rec': 'velvet-thunder-trumpet',
	'dialup-counter': 'dial-up-time-capsule',
	'dialup-666': 'dial-up-time-capsule',
	'clackers-name': 'split-ortho-clackers',
	'about-eyes': 'about',
	'almanac-egg': 'steaming-brown-almanac',
	'clackers-flag': 'split-ortho-clackers',
	'404-noose': '404',
	'alert-ring': 'enormous-butter-seal',
	'dialup-bomb': 'dial-up-time-capsule',
	'clackers-vx': 'split-ortho-clackers',
	'home-d20': 'index',
	'arcade-carpet': 'sticky-carpet-tokens',
	'channel-13': 'woodgrain-channel-three',
	'box-dust': 'dusty-cartridge-breath',
};

/** The main-site pages a secret can be on ("upstairs" on the iddt map), in map order. */
export const UPSTAIRS = [
	{ page: 'index', title: 'Home', href: '/' },
	{ page: 'about', title: 'About', href: '/about.html' },
	{ page: 'contact', title: 'Contact', href: '/contact.html' },
	{ page: '404', title: '404', href: '/404.html' },
];

/** The ids of the page secrets this visitor has found. */
export function foundSecrets() {
	return load().secrets;
}
export const SECRETS_NEEDED = 10;

/** The games that only need to be played once. */
export const PLAY_GAMES = [
	['banana-raptor-sprint', 'Raptor'],
	['paddle-fury-twentyone', 'Paddle Fury'],
	['nebula-swarm-gauntlet', 'Nebula Swarm'],
	['goat-chased-slalom', 'Slalom'],
	['labyrinth-noodle-crawl', 'Noodle Maze'],
];
const HEARTS = 'queen-spade-heartbreak';
const SOLITAIRE = 'velvet-deck-patience';

function load() {
	const s = { secrets: [], played: [], won: [], terminal: false, unlocked: 0, zeusPending: false };
	try {
		const v = JSON.parse(vault.getItem(KEY) || 'null');
		if (v && typeof v === 'object') {
			const strings = (a) => (Array.isArray(a) ? [...new Set(a.filter((x) => typeof x === 'string'))] : []);
			s.secrets = strings(v.secrets).filter((id) => SECRETS.includes(id));
			s.played = strings(v.played);
			s.won = strings(v.won);
			s.terminal = v.terminal === true;
			s.unlocked = typeof v.unlocked === 'number' ? v.unlocked : 0;
			s.zeusPending = v.zeusPending === true;
		}
	} catch {}
	return s;
}

function save(s) {
	try {
		vault.setItem(KEY, JSON.stringify(s));
	} catch {}
}

/** When the terminal page recorded Deus Mode as earned (the old rule, or a new unlock), if it did. */
function terminalDeus() {
	try {
		const v = JSON.parse(vault.getItem(TERMINAL_KEY) || 'null');
		return v && typeof v.deus === 'number' ? v.deus : 0;
	} catch {
		return 0;
	}
}

/** True once Deus Mode has been earned in this browser (either way). */
export function olympusUnlocked() {
	return Boolean(load().unlocked || terminalDeus());
}

/** When it was earned (ms), or 0. */
export function olympusUnlockedAt() {
	return load().unlocked || terminalDeus();
}

/**
 * Which requirements are met.
 * @returns {{ terminal: boolean, hearts: boolean, solitaire: boolean, played: number, playTotal: number,
 *   missingGames: string[], secrets: number, secretsNeeded: number, secretTotal: number, all: boolean, unlocked: boolean }}
 */
export function olympusStatus() {
	const s = load();
	const missing = PLAY_GAMES.filter(([slug]) => !s.played.includes(slug)).map(([, name]) => name);
	const st = {
		terminal: s.terminal,
		hearts: s.won.includes(HEARTS),
		solitaire: s.won.includes(SOLITAIRE),
		played: PLAY_GAMES.length - missing.length,
		playTotal: PLAY_GAMES.length,
		missingGames: missing,
		secrets: s.secrets.length,
		secretsNeeded: SECRETS_NEEDED,
		secretTotal: SECRET_COUNT,
		all: false,
		unlocked: Boolean(s.unlocked || terminalDeus()),
	};
	st.all = st.terminal && st.hearts && st.solitaire && !missing.length && st.secrets >= SECRETS_NEEDED;
	return st;
}

/** "win at Hearts · play every game (3/5) · find secrets (4/10)": what is still missing. */
export function olympusTodo() {
	const st = olympusStatus();
	const out = [];
	if (!st.terminal) out.push('finish everything on the terminal');
	if (!st.hearts) out.push('win at Hearts');
	if (!st.solitaire) out.push('win at Solitaire');
	if (st.played < st.playTotal) out.push(`play every game (${st.played}/${st.playTotal})`);
	if (st.secrets < st.secretsNeeded) out.push(`find secrets (${st.secrets}/${st.secretsNeeded})`);
	return out;
}

// The minimum calm before Zeus may appear, asked for by whatever completed
// the list (e.g. a win that brings the Goat 4.5 s later). Same page only.
let zeusAfterMs = 0;
/** How long the caller that unlocked asked Zeus to wait (ms). */
export function zeusAfter() {
	return zeusAfterMs;
}

/**
 * Unlocks Deus Mode if everything is met and it isn't unlocked yet.
 * @param {{ zeusAfter?: number }} [opts]
 * @returns {boolean} true if it unlocked just now
 */
export function checkOlympus(opts = {}) {
	const st = olympusStatus();
	if (!st.all || st.unlocked) return false;
	const s = load();
	s.unlocked = Date.now();
	s.zeusPending = true;
	save(s);
	// Storage blocked: nothing can be remembered, so nothing unlocks.
	if (!load().unlocked) return false;
	zeusAfterMs = Math.max(0, opts.zeusAfter ?? 0);
	dispatchEvent(new CustomEvent(UNLOCK_EVENT));
	return true;
}

function update(fn, opts) {
	const s = load();
	if (fn(s) === false) return false;
	save(s);
	return checkOlympus(opts);
}

/** A page secret just fired. @param {string} id @param {{ zeusAfter?: number }} [opts] */
export function noteSecret(id, opts) {
	if (!SECRETS.includes(id)) return false;
	return update((s) => (s.secrets.includes(id) ? false : void s.secrets.push(id)), opts);
}

/** A run of a game just started. @param {string} slug */
export function noteGamePlayed(slug, opts) {
	return update((s) => (s.played.includes(slug) ? false : void s.played.push(slug)), opts);
}

/** The visitor won a game. @param {string} slug @param {{ zeusAfter?: number }} [opts] */
export function noteGameWon(slug, opts) {
	return update((s) => {
		let changed = false;
		if (!s.played.includes(slug)) changed = Boolean(s.played.push(slug));
		if (!s.won.includes(slug)) changed = Boolean(s.won.push(slug));
		return changed ? undefined : false;
	}, opts);
}

/** Everything on the terminal is done. @param {{ zeusAfter?: number }} [opts] */
export function noteTerminalDone(opts) {
	return update((s) => (s.terminal ? false : void (s.terminal = true)), opts);
}

/** Is Zeus still owed an appearance? */
export function zeusPending() {
	return load().zeusPending;
}

/** Claims the pending Zeus (so only one page or tab shows him). @returns {boolean} true if it was pending */
export function takeZeus() {
	const s = load();
	if (!s.zeusPending) return false;
	s.zeusPending = false;
	save(s);
	return true;
}
