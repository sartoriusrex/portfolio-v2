// The prize for playing on hard: after more than 5 minutes of play in one game,
// the end of the run reveals one cheat code or page secret the player hasn't
// found yet. This is the one place that prints them, on purpose.
// The minutes add up over runs of the same game on hard while the page is open
// (a run down the slalom never takes 5 minutes); pauses don't count. At most one
// prize per run, then none for 30 minutes: localStorage "secrets.prize" =
// { at: <ms>, given: [ids] }.
import { now as clock } from '../../lib/clock.js';
import { vault } from '../../lib/vault.js';
import { ALL_CHEATS, usedCheats } from '../../lib/cheat-log.js';
import { CHEAT_INFO } from '../../lib/cheat-info.js';
import { SECRETS, foundSecrets } from '../../lib/achievements.js';
import { SECRET_INFO } from '../../lib/secret-info.js';
import { longGame } from './goat-time.js';
import { codeButton } from '../secrets/copy-code.js';
import { toast } from '../secrets/fx.js';
import { hasTasted } from '../../lib/soda.js';
import { told } from '../../lib/shop.js';
import { earn, pay, storeOpen } from '../../lib/purse.js';

const KEY = 'secrets.prize';
export const PRIZE_COOLDOWN_MS = 30 * 60 * 1000;

function read() {
	try {
		const v = JSON.parse(vault.getItem(KEY) || 'null');
		return { at: typeof v?.at === 'number' && v.at <= clock() ? v.at : 0, given: Array.isArray(v?.given) ? v.given : [] };
	} catch {
		return { at: 0, given: [] };
	}
}

/** Every cheat code and secret not found yet. @returns {{ kind: 'cheat' | 'secret', id: string }[]} */
function hidden() {
	const used = usedCheats();
	const found = foundSecrets();
	return [
		...ALL_CHEATS.filter((c) => !used.includes(c) && CHEAT_INFO[c]).map((id) => ({ kind: /** @type {const} */ ('cheat'), id })),
		...SECRETS.filter((x) => !found.includes(x) && SECRET_INFO[x]).map((id) => ({ kind: /** @type {const} */ ('secret'), id })),
	];
}
/** Everything not found yet; what a prize or the bear already gave away only when nothing else is left. */
export function unfound() {
	const all = hidden();
	const { given } = read();
	const sold = told();
	const fresh = all.filter((x) => !given.includes(x.id) && !sold.includes(x.id));
	return fresh.length ? fresh : all;
}

/** For the store: one of a kind that nobody has given away yet, or null. @param {'cheat' | 'secret'} kind @param {string[]} told */
export function newOne(kind, told) {
	const { given } = read();
	const pool = hidden().filter((x) => x.kind === kind && !given.includes(x.id) && !told.includes(x.id));
	return pool.length ? pool[Math.floor(Math.random() * pool.length)].id : null;
}

function show(...parts) {
	const box = document.getElementById('roll-prize');
	if (!box) return;
	const p = document.createElement('p');
	p.append(...parts);
	box.hidden = false;
	box.replaceChildren(p);
	// On phones the page is scrolled down to the game: bring the box into view.
	const still = document.documentElement.classList.contains('motion-off');
	requestAnimationFrame(() => box.scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' }));
}

const el = (tag, text) => Object.assign(document.createElement(tag), { textContent: text });
const wrap = (button) => {
	const code = el('code', '');
	code.append(button);
	return code;
};

let ms = 0;

/** A new run: the last prize can go. */
export function hidePrize() {
	const box = document.getElementById('roll-prize');
	if (box) box.hidden = true;
}

/** A run was dropped for a new one: its minutes count, the prize waits for the next end. */
export function runDropped(level, playedMs) {
	if (level === 'hard') ms += playedMs;
}

/**
 * A run just ended: it pays gold, and on hard maybe a prize.
 * @param {string} level @param {number} playedMs time played in it, pauses left out
 * @param {boolean} won a game without an end counts as won after a minute
 */
export function runEnded(level, playedMs, won) {
	const coins = Math.round(pay(level, playedMs, won) * (hasTasted('Sweet Tooth') ? 1.25 : 1));
	if (coins) {
		const first = !storeOpen();
		earn(coins);
		toast(first ? `+${coins} gold, your first! There’s supposed to be an olde shoppe around here that takes it.` : `+${coins} gold`, first ? 6000 : 2400, '#ffc928');
	}
	if (level !== 'hard') return;
	ms += playedMs;
	if (!longGame(ms)) return;
	ms = 0;
	const { at, given } = read();
	const wait = at + PRIZE_COOLDOWN_MS - clock();
	if (wait > 0) {
		show(el('b', 'No prize this time. '), `More than 5 minutes on hard earns one, but only every 30 minutes. The next can come in ${Math.ceil(wait / 60000)} min.`);
		return;
	}
	const pool = unfound();
	if (!pool.length) {
		show(el('b', 'Prize! '), 'More than 5 minutes on hard earns you a secret, but you have found every one of them. There is nothing left to tell you. Well played.');
		return;
	}
	const x = pool[Math.floor(Math.random() * pool.length)];
	try {
		vault.setItem(KEY, JSON.stringify({ at: clock(), given: [...new Set([...given, x.id])] }));
	} catch {}
	const why = 'For more than 5 minutes on hard, ';
	if (x.kind === 'cheat') {
		const [code, what] = CHEAT_INFO[x.id];
		show(el('b', 'Prize! '), why, 'a cheat code you haven\'t used: type ', wrap(codeButton(code)), ` on any page (${what}).`);
	} else show(el('b', 'Prize! '), why, 'a secret you haven\'t found. ', SECRET_INFO[x.id]);
}
