// Saved progress that can't be changed by hand (issue #98). vault and tabVault work like
// localStorage and sessionStorage (they throw, too, when storage is blocked), but every value
// is stored with a signature. A value whose signature is wrong or missing is thrown away, and the
// visitor is caught (catchCheater, scripts/secrets/caught.js).
//
// The signature is written in spaces, tabs and line breaks behind the value: JSON.parse and Number
// skip those. So a tab that still runs the site from before the signatures, or an older version of
// the site put back online, can read everything, and value and signature are always saved together.
//
// The site has no server, so whoever reads this file can make a signature, too. It only has to
// stop people from typing themselves a better score. Not caught on purpose: putting back an older
// value with its own signature.
//
// Never punished: deleted values, values signed for another id, and progress from before the
// signatures. Which of those are still used depends only on the date (RELEASED), so that nobody can
// start the time over.
//
// localStorage "site.id" = this browser's id, 8 characters
// localStorage "secrets.caught" = { times, at, pending }

/**
 * When the signatures went live: has to be the real day. (After putting an older version of the site
 * online for a while, move it, or what was saved in the meantime counts as cheating.)
 */
const RELEASED = Date.UTC(2026, 11, 29);
const DAY = 864e5;
/** Until then a tab may still run the site from before: nothing without a signature is punished. Not in development, so that it can be tried. */
const OLD_TABS_UNTIL = import.meta.env?.DEV ? 0 : RELEASED + 7 * DAY;
/** Adventure files saved after this have to be signed. */
export const FILES_BEFORE = RELEASED + 7 * DAY;
/** A browser can bring a whole tab back weeks later: its values from before are dropped, but not punished. */
const OLD_SESSIONS_UNTIL = import.meta.env?.DEV ? 0 : RELEASED + 30 * DAY;
const PROGRESS_UNTIL = RELEASED + 30 * DAY; // the site forgets everything after 30 days anyway (Keep.astro)
export const ADVENTURE_UNTIL = RELEASED + 90 * DAY;
/** Until when progress from before is taken over. @param {string} key */
const acceptUntil = (key) => (key.startsWith('adventure.') ? ADVENTURE_UNTIL : PROGRESS_UNTIL);

const ID = 'site.id';
const CAUGHT = 'secrets.caught';
export const CAUGHT_EVENT = 'cheatercaught';

const GAMES = ['banana-raptor-sprint', 'paddle-fury-twentyone', 'labyrinth-noodle-crawl', 'nebula-swarm-gauntlet', 'goat-chased-slalom', 'velvet-deck-patience', 'queen-spade-heartbreak'];
/** Everything that is signed. The real settings (motion, sound, theme, colors, drawings) are not in here: changing them is fine. */
const KEYS = [
	...GAMES.map((g) => `${g}.scores`),
	'roll.progress',
	'green-glass-terminal.progress',
	...['olympus', 'cheats', 'goat', 'deus', 'deusCheat', 'bulletTime', 'lives', 'prize', 'shield', 'inventory', 'wish', 'creatures', 'purse', 'shop', 'soda', 'goatPal', 'caught'].map((k) => `secrets.${k}`),
	'knot.tokens',
	'knot.out',
	'adventure.saves',
	'adventure.at',
	'site.clock',
];
const TAB_KEYS = ['knot.at', 'knot.coins', 'site.peek'];

// ---------------------------------------------------------------- signatures

/** cyrb53: small, quick, and not a secret keeper. */
function hash(text, seed) {
	let a = 0xdeadbeef ^ seed;
	let b = 0x41c6ce57 ^ seed;
	for (let i = 0; i < text.length; i++) {
		const c = text.charCodeAt(i);
		a = Math.imul(a ^ c, 2654435761);
		b = Math.imul(b ^ c, 1597334677);
	}
	a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
	b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
	return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36).padStart(11, '0');
}
/** @param {string} what @param {string} value */
export const signature = (what, value) => {
	const text = `the goat sees everything|${what}|${value}`;
	return hash(text, 20) + hash(text, 98);
};

// Three blanks for each letter of the id (8) and the signature (22).
const BLANKS = ' \t\n\r';
const TAIL = /[ \t\n\r]{90}$/;
const hide = (text) => text.replace(/./g, (c) => { const n = parseInt(c, 36); return BLANKS[n >> 4] + BLANKS[(n >> 2) & 3] + BLANKS[n & 3]; });
const find = (tail) => tail.replace(/[^]{3}/g, (c) => (BLANKS.indexOf(c[0]) * 16 + BLANKS.indexOf(c[1]) * 4 + BLANKS.indexOf(c[2])).toString(36));

const seal = (key, id, value) => value + hide(id + signature(`${key}|${id}`, value));
/** @returns {{ value: string, id: string } | 'unsigned' | 'wrong'} */
function open(key, raw) {
	// The site never writes a blank at the end by itself: then somebody left a piece of a signature.
	if (!TAIL.test(raw)) return /\s$/.test(raw) ? 'wrong' : 'unsigned';
	const value = raw.slice(0, -90);
	const mark = find(raw.slice(-90));
	const id = mark.slice(0, 8);
	return signature(`${key}|${id}`, value) === mark.slice(8) ? { value, id } : 'wrong';
}

// ---------------------------------------------------------------- the browser's id

let full = false;

/** This browser's id; '' when there is no room to store one (then nothing is signed, and nobody is caught for a missing signature). */
function browser() {
	const id = localStorage.getItem(ID);
	if (id && /^[a-z0-9]{8}$/.test(id)) return id;
	return full ? '' : welcome();
}

/** The first visit since the signatures (or everything was deleted): sign what's there, if it isn't too late for that. */
function welcome() {
	const id = Array.from({ length: 8 }, () => Math.floor(Math.random() * 36).toString(36)).join('');
	try {
		localStorage.setItem(ID, id);
		for (const [box, keys] of /** @type {[Storage, string[]][]} */ ([[localStorage, KEYS], [sessionStorage, TAB_KEYS]]))
			for (const k of keys) {
				const raw = box.getItem(k);
				if (raw === null || open(k, raw) !== 'unsigned') continue;
				if (Date.now() < acceptUntil(k)) box.setItem(k, seal(k, id, raw));
				else box.removeItem(k);
			}
	} catch {
		// No room. What did get signed can still be read.
		full = true;
		localStorage.removeItem(ID);
		return '';
	}
	return id;
}

// ---------------------------------------------------------------- the stores

/** @param {() => Storage} box @param {number} [quietUntil] until then a value without a signature is dropped without a word */
function store(box, quietUntil = 0) {
	/** What was checked before. @type {Map<string, { raw: string, id: string, value: string }>} */
	const checked = new Map();
	const self = {
		/** @param {string} key @returns {string | null} */
		getItem(key) {
			const id = browser();
			const raw = box().getItem(key);
			if (raw === null) return null;
			const before = checked.get(key);
			if (before?.raw === raw && before.id === id) return before.value;
			const is = open(key, raw);
			if (typeof is === 'object' && (is.id === id || !id)) {
				checked.set(key, { raw, id, value: is.value });
				return is.value;
			}
			if (is === 'unsigned' && !id) return raw;
			// Signed for another id (two tabs were first at the same time, or the id was deleted), or by an old tab.
			const value = typeof is === 'object' ? is.value : raw;
			if (is !== 'wrong' && Date.now() < (is === 'unsigned' ? OLD_TABS_UNTIL : acceptUntil(key))) {
				try {
					self.setItem(key, value);
				} catch {}
				return value;
			}
			box().removeItem(key);
			if (is === 'wrong' || (is === 'unsigned' && Date.now() >= quietUntil)) catchCheater(key);
			return null;
		},
		/** @param {string} key @param {string} value */
		setItem(key, value) {
			const id = browser();
			box().setItem(key, id ? seal(key, id, String(value)) : String(value));
		},
		/** @param {string} key */
		removeItem: (key) => box().removeItem(key),
	};
	return self;
}

/** Instead of localStorage, for everything in KEYS. */
export const vault = store(() => localStorage);
/** Instead of sessionStorage, for everything in TAB_KEYS. */
export const tabVault = store(() => sessionStorage, OLD_SESSIONS_UNTIL);

/** Looks at everything, so that a change is noticed even if nothing on this page uses it. */
function inspect() {
	try {
		KEYS.forEach(vault.getItem);
		TAB_KEYS.forEach(tabVault.getItem);
	} catch {}
}

// ---------------------------------------------------------------- caught

const HOURS = [1, 3, 24];
const TITLES = ['Cheater', 'Repeat cheater', 'Professional cheater'];
const SAME_MS = 10000;

/** @returns {{ times: number, at: number, pending: boolean } | null} */
function record() {
	try {
		return JSON.parse(vault.getItem(CAUGHT) ?? 'null');
	} catch {
		return null;
	}
}
/** @param {{ times: number, at: number, pending: boolean }} r */
function write(r) {
	try {
		vault.setItem(CAUGHT, JSON.stringify(r));
	} catch {}
}

/** Somebody changed something. Several changes at once count as one. @param {string} [key] what */
export function catchCheater(key) {
	// Looking may itself catch somebody who changed the record, so look twice.
	const r = record() ?? record();
	const at = Date.now();
	if (key === CAUGHT) write({ times: 3, at, pending: true });
	else if (r && Math.abs(at - r.at) < SAME_MS) write({ ...r, pending: true });
	else write({ times: (r?.times ?? 0) + 1, at, pending: true });
	globalThis.dispatchEvent?.(new CustomEvent(CAUGHT_EVENT));
}
const level = (times) => Math.min(times, HOURS.length) - 1;
/** Still to be punished. */
export const cheaterWaits = () => Boolean(record()?.pending);
/** The punishment, once. @returns {{ times: number, hours: number } | null} null: another tab was first */
export function takeCheater() {
	const r = record();
	if (!r?.pending) return null;
	write({ ...r, pending: false });
	return { times: r.times, hours: HOURS[level(r.times)] };
}
/** The badge for the Critical Hit page, or ''. */
export const cheaterTitle = () => {
	const r = record();
	return r ? TITLES[level(r.times)] : '';
};

// ---------------------------------------------------------------- on every page

if (typeof document !== 'undefined') {
	inspect();
	// Back from the developer tools, or from another tab.
	addEventListener('focus', inspect);
	addEventListener('storage', (e) => {
		if (!e.key || !KEYS.includes(e.key)) return;
		try {
			vault.getItem(e.key);
		} catch {}
	});
	// For testing: sets protected values with a good signature. vaultDebug.set('knot.tokens', 5)
	if (import.meta.env?.DEV) {
		const text = (v) => (typeof v === 'string' ? v : JSON.stringify(v));
		Object.assign(window, {
			vaultDebug: {
				keys: [...KEYS, ...TAB_KEYS],
				get: (key) => (TAB_KEYS.includes(key) ? tabVault : vault).getItem(key),
				set: (key, value) => (TAB_KEYS.includes(key) ? tabVault : vault).setItem(key, text(value)),
			},
		});
	}
}
