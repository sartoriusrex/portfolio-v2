// Typed cheat codes, on every page. Classic codes from famous games, used here
// only as typed easter eggs; every effect, picture and sound is our own.
// Letters typed in form fields or with Ctrl/Alt/Cmd held don't count. Only
// letters go into the buffer: spaces, digits and punctuation are skipped and
// case is ignored, so "I want to play a game!" types iwanttoplayagame.
// (The codes with arrows live in pad-codes.js.)
//
// This file only listens. The effects are in cheat-effects.js, which is big, and
// is fetched when the first few letters of a code have been typed. So is the
// terminal, for the codes that open it.

import { noteCheat } from '../../lib/cheat-log.js';
import { enterTerminal, expectTerminal, resumeTerminal } from './terminal-mode.js';
import { loading } from '../loading.js';
import { screenTaken, toast } from './fx.js';

// The effects in cheat-effects.js (scripts/check-cheats.mjs compares the two).
const NAMES = [
	'iddqd',
	'idclip',
	'thereisnocowlevel',
	'motherlode',
	'showmethemoney',
	'xyzzy',
	'goat',
	'boo',
	'hesoyam',
	'blacksheepwall',
	'iddt',
	'howdoyouturnthison',
	'whosyourdaddy',
	'poweroverwhelming',
	'abacabb',
	'kaioken',
	'iwanttoplayagame',
	'bullettime',
	'glurpglurp',
	'heyzoos',
	'iwkym',
	'iwillkillyourmother',
	'ichooseyou',
	'wedontneedroads',
	'youshallnotpass',
	'youcannotpass',
	'epsteindidntkillhimself',
	'oss',
	'maga',
	'myprecious',
];
// These open the terminal, which has its own door.
const DOORS = { whiterabbit: terminal, dejavu: terminal };
const CODES = [...NAMES, ...Object.keys(DOORS)];

// Codes that share one badge slot.
const BADGE_NAME = { motherlode: 'money', showmethemoney: 'money', whosyourdaddy: 'deus', poweroverwhelming: 'deus', whiterabbit: 'terminal', dejavu: 'terminal', iwillkillyourmother: 'iwkym', youcannotpass: 'youshallnotpass' };

/** Fetches the effects; if that fails, the next code tries again. */
let effects = null;
const load = () =>
	(effects ??= import('./cheat-effects.js').catch((error) => {
		effects = null;
		throw error;
	}));
const SOON = 3; // letters of a code, and its files are on their way

const LONGEST = Math.max(...CODES.map((c) => c.length));
let typed = '';

addEventListener(
	'keydown',
	(e) => {
		if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
		if (screenTaken()) return;
		const t = e.target;
		// (The games' level buttons are radio inputs: nothing to type in there.)
		if (t instanceof HTMLElement && !t.matches('input[type="radio"]') && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
		// Skip (without resetting the buffer) anything that isn't a letter.
		if (!/^[a-z]$/i.test(e.key)) return;
		typed = (typed + e.key.toLowerCase()).slice(-LONGEST);
		for (const code of CODES) {
			if (typed.endsWith(code)) {
				run(code);
				return;
			}
		}
		const begun = (code) => typed.endsWith(code.slice(0, SOON));
		if (NAMES.some(begun)) load().catch(() => {});
		if (Object.keys(DOORS).some(begun)) expectTerminal();
	},
	true,
);

/** @param {string} word */
const isCode = (word) => CODES.includes(word.toLowerCase().replace(/[^a-z]/g, ''));
function terminal() {
	return enterTerminal({ isCode });
}
// Still open from before a reload (or from another page in this tab).
resumeTerminal({ isCode });

let starting = false;
/** @returns {Promise<boolean>} false if something else has the screen */
async function run(code) {
	typed = '';
	if (starting) return false;
	starting = true;
	try {
		const ran = (DOORS[code] ?? (await loading(load())).EFFECTS[code])() === true;
		if (ran) {
			noteCheat(BADGE_NAME[code] ?? code);
			// Some codes also do something in a game (retro-game.js, codes).
			dispatchEvent(new CustomEvent('cheatran', { detail: code }));
		}
		return ran;
	} catch (error) {
		console.error(error);
		toast('That one got lost on the way here. Try again.');
		return false;
	} finally {
		starting = false;
	}
}

/**
 * A code entered as a whole phrase instead of typed key by key (the T box,
 * type-box.js, which phones need to open a keyboard). Case, spaces and
 * punctuation don't matter.
 * @param {string} phrase
 * @returns {Promise<'ran' | 'busy' | 'unknown'>}
 */
export async function sayCheat(phrase) {
	const code = String(phrase).toLowerCase().replace(/[^a-z]/g, '');
	if (!CODES.includes(code)) return 'unknown';
	return (await run(code)) ? 'ran' : 'busy';
}

