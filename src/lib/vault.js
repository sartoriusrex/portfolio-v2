// Saved progress that can't be changed by hand (issue #98). vault and tabVault work like
// localStorage and sessionStorage (they throw, too, when storage is blocked), but every value
// is stored with a signature: "<value>~<browser id>.<signature>". A value whose signature is
// wrong or missing is thrown away, and the visitor is caught (catchCheater, scripts/secrets/caught.js).
//
// The site has no server, so whoever reads this file can make a signature, too. It only has to
// stop people from typing themselves a better score. Not caught on purpose: putting back an older
// value with its own signature.
//
// Never punished: deleted values, and progress from before the signatures. The first time this runs
// in a browser there is no "site.id" yet: everything without a signature is signed once.
//
// localStorage "site.id" = "<id>.<when, base 36>[.old]", old: there was progress to sign
// sessionStorage "site.tab" = '1' once this tab has been looked at
// localStorage "secrets.caught" = { times, at, pending }

/** When the signatures went live. Progress and adventure files without one are only accepted for a while after it. */
const RELEASED = Date.UTC(2026, 11, 29);
const DAY = 864e5;
const PROGRESS_UNTIL = RELEASED + 30 * DAY; // the site forgets everything after 30 days anyway (Keep.astro)
export const ADVENTURE_UNTIL = RELEASED + 90 * DAY;

const ID = 'site.id';
const TAB = 'site.tab';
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
	return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}
/** @param {string} what @param {string} value */
export const signature = (what, value) => {
	const text = `the goat sees everything|${what}|${value}`;
	return hash(text, 20) + hash(text, 98);
};
const seal = (key, id, value) => `${value}~${id}.${signature(`${key}|${id}`, value)}`;
/** @returns {{ value: string, id: string } | 'unsigned' | 'wrong'} */
function open(key, raw) {
	const m = /^([^]*)~([a-z0-9]{8})\.([a-z0-9]+)$/.exec(raw);
	if (!m) return 'unsigned';
	return signature(`${key}|${m[2]}`, m[1]) === m[3] ? { value: m[1], id: m[2] } : 'wrong';
}

// ---------------------------------------------------------------- the browser's id

const GRACE_MS = 10 * 60 * 1000;
let full = false;

/** This browser's id; '' when there is no room to store one (then nothing is signed, and nobody is caught). */
function browser() {
	const m = /^([a-z0-9]{8})\.([a-z0-9]+)(\.old)?$/.exec(localStorage.getItem(ID) ?? '');
	// Another tab may still run the page from before the signatures, or have been first by a hair: for ten minutes it's forgiven.
	if (m) return { id: m[1], grace: Boolean(m[3]) && Math.abs(Date.now() - parseInt(m[2], 36)) < GRACE_MS };
	if (full) return { id: '', grace: true };
	return welcome();
}

/** The first visit since the signatures (or everything was deleted): sign what's there. */
function welcome() {
	const id = Array.from({ length: 8 }, () => Math.floor(Math.random() * 36).toString(36)).join('');
	/** @type {[string, string][]} */
	const found = KEYS.flatMap((k) => {
		const raw = localStorage.getItem(k);
		return raw === null ? [] : [/** @type {[string, string]} */ ([k, raw])];
	});
	const old = found.some(([k, raw]) => open(k, raw) === 'unsigned');
	try {
		localStorage.setItem(ID, `${id}.${Date.now().toString(36)}${old ? '.old' : ''}`);
		for (const [k, raw] of found) {
			// Signed by an id that is gone: it can't be checked anymore.
			if (open(k, raw) !== 'unsigned' || Date.now() > (k.startsWith('adventure.') ? ADVENTURE_UNTIL : PROGRESS_UNTIL)) localStorage.removeItem(k);
			else localStorage.setItem(k, seal(k, id, raw));
		}
	} catch {
		// No room: leave everything as it was.
		full = true;
		try {
			localStorage.removeItem(ID);
			for (const [k, raw] of found) localStorage.setItem(k, raw);
		} catch {}
		return { id: '', grace: true };
	}
	return { id, grace: old };
}

// ---------------------------------------------------------------- the stores

/**
 * @param {() => Storage} box
 * @param {() => boolean} [firstLook] true: this store has never been looked at, so nobody is caught yet
 */
function store(box, firstLook = () => false) {
	/** What was checked before: the games ask several times per frame. @type {Map<string, { raw: string, id: string, value: string }>} */
	const checked = new Map();
	const self = {
		/** @param {string} key @returns {string | null} */
		getItem(key) {
			const { id, grace } = browser();
			const raw = box().getItem(key);
			if (raw === null) return null;
			const before = checked.get(key);
			if (before?.raw === raw && before.id === id) return before.value;
			const is = open(key, raw);
			if (!id) return typeof is === 'object' ? is.value : raw;
			let value = typeof is === 'object' && is.id === id ? is.value : null;
			if (value === null && grace && is !== 'wrong') {
				value = typeof is === 'object' ? is.value : raw;
				self.setItem(key, value);
				return value;
			}
			if (value === null) {
				box().removeItem(key);
				if (!firstLook()) catchCheater(key);
				return null;
			}
			checked.set(key, { raw, id, value });
			return value;
		},
		/** @param {string} key @param {string} value */
		setItem(key, value) {
			const { id } = browser();
			box().setItem(key, id ? seal(key, id, String(value)) : String(value));
		},
		/** @param {string} key */
		removeItem: (key) => box().removeItem(key),
	};
	return self;
}

/** Instead of localStorage, for everything in KEYS. */
export const vault = store(() => localStorage);
let newTab = false;
/** Instead of sessionStorage, for everything in TAB_KEYS. */
export const tabVault = store(() => sessionStorage, () => newTab);

/** Looks at everything, so that a change is noticed even if nothing on this page uses it. */
function inspect() {
	try {
		KEYS.forEach(vault.getItem);
		newTab = !sessionStorage.getItem(TAB);
		TAB_KEYS.forEach(tabVault.getItem);
		sessionStorage.setItem(TAB, '1');
		newTab = false;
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
	document.addEventListener('visibilitychange', () => document.hidden || inspect());
	addEventListener('storage', (e) => {
		if (e.key && KEYS.includes(e.key)) inspect();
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
