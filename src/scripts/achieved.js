// Fills components/Achieved.astro: the certificate, the cheat codes used, and the secrets found.
import { SECRETS, SECRET_PAGES, UPSTAIRS, foundSecrets } from '../lib/achievements.js';
import { BADGES } from '../lib/badges.js';
import { CHEATS, CHEAT_INFO } from '../lib/cheat-info.js';
import { ALL_CHEATS, usedCheats } from '../lib/cheat-log.js';
import { FOUND_WORDS } from '../lib/found-words.js';
import { readProgress } from '../lib/roll-progress.js';
import { bySlug, rolls } from '../lib/rolls.js';
import { SECRET_INFO } from '../lib/secret-info.js';
import { told } from '../lib/shop.js';
import { codeButtons } from './secrets/copy-code.js';

const $ = (/** @type {string} */ id) => /** @type {HTMLElement} */ (document.getElementById(id));
const el = (/** @type {string} */ tag, /** @type {(Node | string)[]} */ ...inside) => {
	const e = document.createElement(tag);
	e.append(...inside);
	return e;
};
const row = (/** @type {(Node | string)[]} */ head, /** @type {string} */ text, heard = false) => {
	const mark = Object.assign(el('span', 'heard about'), { className: 'got__heard', title: 'The bear in Ye Olde Shoppe told you' });
	return el('li', ...(heard ? [mark] : []), ...head, el('p', text));
};

/** The rows, the count, and how many are missing. */
function fill(/** @type {string} */ id, /** @type {HTMLElement[]} */ rows, /** @type {number} */ got, /** @type {number} */ all) {
	$(`got-${id}`).replaceChildren(...rows);
	$(`got-${id}-n`).textContent = `${got} of ${all}`;
	const left = all - got;
	$(`got-${id}-rest`).textContent = left ? `${left} ${got ? 'more ' : ''}to find.` : 'That’s all of them. Well played.';
}

const heard = told();

const used = usedCheats();
fill(
	'cheats',
	[
		...used.map((id) => row([el('code', ...codeButtons(CHEATS[id][0]))], CHEATS[id][1])),
		// Only the code he gave away, not the other one that does the same.
		...ALL_CHEATS.filter((id) => heard.includes(id) && !used.includes(id)).map((id) => row([el('code', ...codeButtons(CHEAT_INFO[id][0]))], `The bear says: ${CHEAT_INFO[id][1]}.`, true)),
	],
	used.length,
	ALL_CHEATS.length,
);

/** Where a secret is: a link, or words for the one that is on many pages. */
function where(/** @type {string} */ id) {
	const page = SECRET_PAGES[id];
	const up = UPSTAIRS.find((u) => u.page === page);
	return page ? { title: up?.title ?? bySlug[page].title, href: up?.href ?? `/${page}.html` } : { title: 'all over the site', href: '' };
}
const found = foundSecrets();
fill(
	'secrets',
	[
		...SECRETS.filter((id) => found.includes(id)).map((id) => {
			const [name, what] = FOUND_WORDS[id];
			const { title, href } = where(id);
			const link = href ? Object.assign(document.createElement('a'), { href, textContent: name }) : el('b', name);
			return row([link, Object.assign(el('span', ` · ${title}`), { className: 'got__where' })], what);
		}),
		...SECRETS.filter((id) => heard.includes(id) && !found.includes(id)).map((id) => row([], `The bear says: ${SECRET_INFO[id]}`, true)),
	],
	found.length,
	SECRETS.length,
);

// The certificate: only for those who have it, and only where it isn't on the page already.
const p = readProgress();
if (document.getElementById('mini') && (p.nat20 || p.seen.length === rolls.length)) {
	$('mini').hidden = false;
	$('mini-date').textContent = p.nat20 ? `Awarded on ${new Date(p.nat20).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}` : 'It’s waiting for you.';
	$('mini-badges').append(...BADGES.filter((b) => b.earned()).map((b) => el('li', Object.assign(el('span', `${b.icon} `), { ariaHidden: 'true' }), b.name)));
}
