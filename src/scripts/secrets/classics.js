// More classic cheat codes, with our own effects (every picture and sound here
// is original and synthesized):
//
//   blacksheepwall      → revealSecrets(): lifts the fog on this page (StarCraft):
//                         outlines everything hidden here
//   iddt                → rollMap(): where to go (Doom's automap): a dungeon map
//                         of the 20 Roll pages; typed again, each room's secrets
//   howdoyouturnthison  → pixelCar(): a little hot-rod hatchback drives by
//   whosyourdaddy /
//   poweroverwhelming   → deusCheat(): 1 minute of Deus Mode, then a 15-minute break
//
// What blacksheepwall outlines (any element: a button, a canvas, a line...):
//   data-secret="short label"      a page secret (green, "secret · label")
//   data-cheat-hint="…"            a cheat-code hint button (cyan, "hint")
//   data-reveal="hint"             a hint spot with its own script (the
//                                  four-star ball, the Contact tape and player)
//   data-reveal="hidden-text"      a line that hints at a code but is hidden
//                                  (pink, "hidden text"; shown while revealed)
//   data-reveal-label="…"          the tag's label (else data-secret's)
// and <html data-console-hint> (set by the page's script) adds "Also in the
// console". Each export claims fx's one cheat lock itself (and returns false
// when it can't), so call it directly.

import { bySlug, rolls } from '../../lib/rolls.js';
import { readProgress } from '../../lib/roll-progress.js';
import { SECRETS, SECRET_PAGES, UPSTAIRS, foundSecrets } from '../../lib/achievements.js';
import {
	DEUS_CHEAT_MS,
	deusActive,
	deusCheatCooldownMs,
	deusForever,
	deusRemainingMs,
	noteDeusCheat,
	startDeus,
} from '../../lib/deus.js';
import { summonZeus } from './zeus.js';
import { Z, audio, claimCheat, dismissOn, hideToast, loop, motionOff, noise, pixelLayer, rand, sprite, toast, tone } from './fx.js';

/**
 * Claims the screen for one effect (fx's one cheat lock, plus a hold on <html
 * data-quiet>). Returns the release function, or null if the screen is taken.
 */
const claim = () => claimCheat({ quiet: true });

// Esc or a click ends these effects (fx.js dismissOn). The Esc is used up, but
// the click is not: both effects are see-through and don't block the page, so
// a click on a secret that blacksheepwall reveals still sets it off, and a
// click while the car drives by still lands where it was aimed.

let styled = false;
function injectStyles() {
	if (styled) return;
	styled = true;
	const css = document.createElement('style');
	css.textContent = `
.bsw-layer { position: fixed; inset: 0; z-index: ${Z.effect}; pointer-events: none; overflow: hidden; }
.bsw-box { position: absolute; box-sizing: border-box; color: #39ff14; border: 2px dashed currentColor; border-radius: 4px;
	box-shadow: 0 0 10px currentColor, inset 0 0 6px currentColor; }
.bsw-box.k-hint { color: #00ffff; border-style: dotted; border-width: 3px; }
.bsw-box.k-hidden-text { color: #ff3cf0; border-style: solid; }
.bsw-box.k-way { color: #fff700; }
html:not(.motion-off) .bsw-box { animation: bsw-pulse 1.2s ease-in-out infinite alternate; }
@keyframes bsw-pulse { from { box-shadow: 0 0 3px currentColor; } to { box-shadow: 0 0 16px currentColor, inset 0 0 10px currentColor; } }
.bsw-tag { position: absolute; margin: 0; padding: 0 6px; white-space: nowrap; color: #05050c; background: #39ff14;
	font: 16px/1.15 'VT323', 'Fira Mono', monospace; letter-spacing: 0.04em; box-shadow: 2px 2px 0 #33135c; }
.bsw-tag.k-hint { background: #00ffff; }
.bsw-tag.k-hidden-text { background: #ff3cf0; }
.bsw-tag.k-way { background: #fff700; }
.bsw-tag b { font-weight: normal; color: #33135c; }
/* Hidden lines show while the fog is lifted (only ones that are rendered:
   a line inside a closed screen stays closed). */
html.bsw-on [data-reveal~='hidden-text'] { color: #ff3cf0 !important; text-shadow: none !important; }
.bsw-legend { position: fixed; top: 60px; right: 8px; z-index: ${Z.effect}; box-sizing: border-box;
	max-width: min(300px, calc(100vw - 16px)); margin: 0; padding: 6px 10px; pointer-events: none; list-style: none;
	color: #fefefe; background: rgba(5, 5, 12, 0.9); border: 2px solid #7a8cff; box-shadow: 3px 3px 0 #33135c;
	font: 16px/1.2 'VT323', 'Fira Mono', monospace; letter-spacing: 0.03em; }
.bsw-legend li { margin: 0; padding: 0; overflow-wrap: anywhere; }
.bsw-legend .sw { display: inline-block; width: 14px; height: 10px; margin-right: 6px; vertical-align: -1px;
	border: 2px dashed #39ff14; }
.bsw-legend .sw.k-hint { border: 3px dotted #00ffff; }
.bsw-legend .sw.k-hidden-text { border: 2px solid #ff3cf0; }
.bsw-legend .note { color: #fff700; }
.bsw-legend .off { color: #acacac; }

.ddt-back { position: fixed; inset: 0; z-index: ${Z.effect}; display: grid; place-items: center; padding: 16px;
	box-sizing: border-box; background: rgba(5, 5, 12, 0.86); overflow-y: auto; }
html:not(.motion-off) .ddt-back { animation: ddt-in 220ms ease-out; }
@keyframes ddt-in { from { opacity: 0; } }
.ddt { position: relative; box-sizing: border-box; width: min(720px, 100%); margin: auto; padding: 18px 16px 16px;
	color: #fefefe; background: #0b0b18; border: 4px solid #7a8cff; box-shadow: 6px 6px 0 #33135c;
	font: 18px/1.15 'VT323', 'Fira Mono', monospace; letter-spacing: 0.03em; }
.ddt h2 { margin: 0 40px 2px 0; font: inherit; font-size: 30px; color: #fff700; text-shadow: 2px 2px 0 #de38c8; }
.ddt-count { margin: 0 0 12px; color: #09fbd3; }
.ddt-grid { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 10px; margin: 0; padding: 0; list-style: none; }
.ddt-grid li { position: relative; min-width: 0; }
/* Corridors between neighbouring rooms. */
.ddt-grid li:not(:nth-child(5n))::after { content: ''; position: absolute; top: 50%; right: -10px; width: 10px; height: 4px;
	margin-top: -2px; background: #33135c; }
.ddt-grid li:nth-child(-n + 15)::before { content: ''; position: absolute; left: 50%; bottom: -10px; width: 4px; height: 10px;
	margin-left: -2px; background: #33135c; }
.ddt-room { display: flex; flex-direction: column; justify-content: center; box-sizing: border-box; height: 100%; min-height: 66px;
	padding: 4px 3px; text-align: center; overflow-wrap: anywhere; border: 3px solid #222; background:
	repeating-linear-gradient(0deg, #141420 0 6px, #10101a 6px 12px); color: #444; }
.ddt-room .n { font-size: 15px; color: #555; }
a.ddt-room { color: #fefefe; text-decoration: none; border-color: #ffaa01; background:
	radial-gradient(circle at 50% 30%, rgba(255, 170, 1, 0.35), transparent 70%),
	repeating-linear-gradient(0deg, #2a1d10 0 6px, #24180d 6px 12px); box-shadow: 0 0 10px rgba(255, 149, 0, 0.45); }
a.ddt-room .n { color: #ffaa01; }
a.ddt-room:hover, a.ddt-room:focus-visible { border-color: #fff700; color: #fff700; outline: none;
	box-shadow: 0 0 0 3px #08f7fe, 0 0 16px rgba(255, 247, 0, 0.7); }
.ddt-room.here { border-color: #39ff14; }
.ddt-room .you { color: #39ff14; font-size: 14px; }
.ddt-close { position: absolute; top: 8px; right: 8px; width: 36px; height: 36px; padding: 0; cursor: pointer;
	font: 26px/1 'VT323', 'Fira Mono', monospace; color: #fefefe; background: #33135c; border: 2px solid #7a8cff; }
.ddt-close:hover, .ddt-close:focus-visible { color: #05050c; background: #fff700; outline: 2px solid #08f7fe; outline-offset: 2px; }
.ddt-foot { margin: 12px 0 0; color: #acacac; font-size: 16px; }
/* Second iddt: each room's secrets. */
.ddt:not(.ddt-on) .ddt-things { display: none; }
.ddt-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.ddt-marks { display: block; margin-top: 2px; font-family: 'Fira Mono', monospace; font-size: 15px; line-height: 1;
	letter-spacing: 0.1em; white-space: normal; }
.ddt-marks .f { color: #fff700; text-shadow: 0 0 4px #ff9500; }
.ddt-marks .u { color: #7a8cff; }
.ddt-marks .q { color: #8a6cff; }
.ddt-secrets { margin: -8px 0 12px; color: #fff700; }
.ddt-up { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin: 0 0 12px; padding: 0; list-style: none; }
.ddt-up .lbl { color: #acacac; }
.ddt-up a { display: inline-block; padding: 2px 8px; color: #fefefe; text-decoration: none; border: 2px solid #7a8cff;
	background: #141428; }
.ddt-up a.here { border-color: #39ff14; }
.ddt-up a:hover, .ddt-up a:focus-visible { color: #fff700; border-color: #fff700; outline: none; box-shadow: 0 0 0 3px #08f7fe; }
.ddt-up .ddt-marks { display: inline; margin-left: 6px; }
.ddt-legend { margin: 10px 0 0; color: #acacac; font-size: 16px; }
.ddt-legend .ddt-marks { display: inline; }
@media (max-width: 520px) {
	.ddt { font-size: 15px; padding: 14px 10px 12px; }
	.ddt h2 { font-size: 24px; }
	.ddt-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
	.ddt-grid li:not(:nth-child(5n))::after { display: none; }
	.ddt-grid li::before { display: none; }
	.ddt-room { min-height: 58px; }
	.ddt-room .n { font-size: 13px; }
}
`;
	document.head.append(css);
}

// ---------------------------------------------------------------- blacksheepwall

const REVEAL_MS = 8000;

function visible(el) {
	if (typeof el.checkVisibility === 'function' && !el.checkVisibility({ visibilityProperty: true })) return false;
	const r = el.getBoundingClientRect();
	return r.width > 0 && r.height > 0;
}

// What each kind is called: on its tag, and counted in the summary.
const KINDS = {
	secret: { tag: 'secret', one: 'secret', many: 'secrets' },
	hint: { tag: 'hint', one: 'hint', many: 'hints' },
	'hidden-text': { tag: 'hidden text', one: 'hidden line', many: 'hidden lines' },
	way: { tag: 'way out' },
};

/** @param {HTMLElement} el */
function kindOf(el) {
	const r = el.dataset.reveal;
	if (r && r in KINDS && r !== 'way') return r;
	if (el.hasAttribute('data-cheat-hint')) return 'hint';
	return 'secret';
}

/** "3 secrets, 1 hint and 1 hidden line" (only the kinds that are there). */
function countText(counts) {
	const parts = ['secret', 'hint', 'hidden-text']
		.filter((k) => counts[k])
		.map((k) => `${counts[k]} ${counts[k] === 1 ? KINDS[k].one : KINDS[k].many}`);
	return parts.length > 1 ? parts.slice(0, -1).join(', ') + ' and ' + parts.at(-1) : parts[0] || '';
}

/**
 * Lifts the fog on this page for 8 s (StarCraft's blacksheepwall, one map):
 * outlines every secret, cheat-code hint and hidden line, shows the hidden
 * lines, lights the hidden Home link, and says what else there is (a hint in
 * the console, things not on screen right now). Only outlines and labels:
 * nothing on the page is opened or changed.
 */
export function revealSecrets() {
	const release = claim();
	if (!release) return false;
	injectStyles();
	const targets = [...document.querySelectorAll('[data-secret], [data-cheat-hint], [data-reveal]')]
		.filter((el) => el instanceof HTMLElement)
		.map((el) => ({ el, kind: kindOf(el), label: el.dataset.revealLabel ?? el.dataset.secret ?? '' }));
	const home = document.querySelector('.roll-home');
	const escape = document.querySelector('.roll-escape');
	if (home instanceof HTMLElement) {
		// Its own class: the layout's 30 s idle hint uses roll-hint.
		escape?.classList.add('roll-reveal');
		targets.push({ el: home, kind: 'way', label: 'the way home' });
	}
	document.documentElement.classList.add('bsw-on');

	// Things, not elements: six cats are one secret, and so are two flies.
	const counts = {};
	for (const k of ['secret', 'hint', 'hidden-text'])
		counts[k] = new Set(targets.filter((t) => t.kind === k).map((t, i) => t.label || i)).size;
	const total = counts.secret + counts.hint + counts['hidden-text'];
	const inConsole = 'consoleHint' in document.documentElement.dataset;
	// On the page but not shown right now (a closed pause screen, a message
	// that comes later): listed instead of outlined.
	const offNow = [
		...new Set(targets.filter((t) => t.kind !== 'way' && !visible(t.el)).map((t) => `${KINDS[t.kind].tag}${t.label ? ' · ' + t.label : ''}`)),
	];

	// Shimmer: a rising arpeggio, like a fog lifting.
	[392, 523, 659, 784, 1047].forEach((f, i) => tone({ freq: f, type: 'triangle', at: i * 0.06, dur: 0.35, vol: 0.07 }));
	const consoleLine = inConsole ? ' Also one in the console.' : '';
	if (total) toast(`The fog lifts: ${countText(counts)} on this page.${consoleLine}`, 3600, '#39ff14');
	else if (inConsole) toast('The fog lifts: nothing on this page, but look in the console.', 3600, '#39ff14');
	else toast('No secrets here. Or are there?', 3200);

	const layer = document.createElement('div');
	layer.className = 'bsw-layer';
	layer.setAttribute('aria-hidden', 'true');
	const boxes = targets.map(({ kind, label }) => {
		const box = document.createElement('div');
		box.className = `bsw-box k-${kind}`;
		const tag = document.createElement('p');
		tag.className = `bsw-tag k-${kind}`;
		tag.textContent = KINDS[kind].tag;
		if (label) tag.append(Object.assign(document.createElement('b'), { textContent: ' · ' + label }));
		layer.append(box, tag);
		return { box, tag };
	});
	document.body.append(layer);

	// The key, and what isn't outlined (the toast already reads the summary
	// out; this stays for the 8 s).
	let legend = null;
	if (total || inConsole) {
		legend = document.createElement('ul');
		legend.className = 'bsw-legend';
		legend.setAttribute('aria-label', 'What the fog hid');
		const li = (html) => legend.append(Object.assign(document.createElement('li'), { innerHTML: html }));
		for (const k of ['secret', 'hint', 'hidden-text'])
			if (counts[k]) li(`<span class="sw k-${k}" aria-hidden="true"></span>${counts[k]} ${counts[k] === 1 ? KINDS[k].one : KINDS[k].many}`);
		if (inConsole) li('<span class="note">Also in the console (F12).</span>');
		for (const t of offNow) {
			const item = document.createElement('li');
			item.className = 'off';
			item.textContent = 'Not on screen now: ' + t;
			legend.append(item);
		}
		document.body.append(legend);
		// Under the toast (it wraps to several lines on phones), not behind it.
		const t = document.querySelector('.secret-toast');
		if (t instanceof HTMLElement) legend.style.top = Math.max(60, 16 + t.offsetHeight + 10) + 'px';
	}

	// Follow the targets (cats bounce, pages scroll); this is tracking, not
	// animation, so it runs with animations paused too.
	const place = () => {
		const vw = document.documentElement.clientWidth;
		targets.forEach(({ el }, i) => {
			const { box, tag } = boxes[i];
			if (!el.isConnected || !visible(el)) {
				box.hidden = tag.hidden = true;
				return;
			}
			box.hidden = tag.hidden = false;
			const r = el.getBoundingClientRect();
			box.style.left = r.left - 4 + 'px';
			box.style.top = r.top - 4 + 'px';
			box.style.width = r.width + 8 + 'px';
			box.style.height = r.height + 8 + 'px';
			const tw = tag.offsetWidth;
			const th = tag.offsetHeight;
			tag.style.left = Math.max(4, Math.min(r.left - 4, vw - tw - 4)) + 'px';
			// Above the box, or below it when there is no room (the toast
			// lives in the top 56 px).
			tag.style.top = (r.top - th - 6 >= 56 ? r.top - th - 6 : Math.min(r.bottom + 6, innerHeight - th - 2)) + 'px';
		});
	};
	let raf = 0;
	const frame = () => {
		place();
		raf = requestAnimationFrame(frame);
	};
	frame();

	let ended = false;
	const timer = setTimeout(() => finish(), REVEAL_MS);
	const undoDismiss = dismissOn(() => finish());
	function finish() {
		if (ended) return;
		ended = true;
		clearTimeout(timer);
		cancelAnimationFrame(raf);
		undoDismiss();
		layer.remove();
		legend?.remove();
		document.documentElement.classList.remove('bsw-on');
		escape?.classList.remove('roll-reveal');
		release();
	}
	return true;
}

// ---------------------------------------------------------------- iddt

// Doom's IDDT, on our map: the 1st typing opens the map, the 2nd (while it is
// open, or within THINGS_WINDOW_MS of closing it, e.g. on a phone, where the
// "Say it" field is behind the map) adds each room's secrets, the 3rd takes
// them off again. Same cheat for the badge every time.
const THINGS_WINDOW_MS = 20000;
let mapOpen = null; // { finish, setLevel } while the map is on screen
let mapLevel = 0; // what it showed last: 1 = rooms, 2 = rooms + secrets
let mapClosedAt = 0;

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

/** Which secrets are on which page, and which of them this visitor found. */
function secretsByPage() {
	const found = new Set(foundSecrets());
	/** @type {Record<string, { total: number, found: number }>} */
	const pages = {};
	for (const id of SECRETS) {
		const page = SECRET_PAGES[id];
		if (!page) continue;
		const p = (pages[page] ??= { total: 0, found: 0 });
		p.total += 1;
		if (found.has(id)) p.found += 1;
	}
	return { pages, found: SECRETS.filter((id) => found.has(id)).length };
}

/**
 * The secret markers for one room (shown on the 2nd typing only): ◆ found,
 * ◇ not yet, or a ? each in a room the visitor hasn't found (no spoilers
 * beyond how many). Plus the same in words for screen readers.
 */
function marks(p, known) {
	if (!p?.total) return '';
	if (!known)
		return `<span class="ddt-things ddt-marks" aria-hidden="true"><span class="q">${'?'.repeat(p.total)}</span></span><span class="ddt-things ddt-sr">, ${plural(p.total, 'secret', 'secrets')} inside</span>`;
	return `<span class="ddt-things ddt-marks" aria-hidden="true"><span class="f">${'◆'.repeat(p.found)}</span><span class="u">${'◇'.repeat(p.total - p.found)}</span></span><span class="ddt-things ddt-sr">, secrets: ${p.found} of ${p.total} found</span>`;
}

/** A dungeon map of the 20 Roll pages: found rooms lit (links), the rest dark. */
export function rollMap() {
	if (mapOpen) {
		mapOpen.setLevel(mapLevel === 2 ? 1 : 2, true);
		return true;
	}
	const release = claim();
	if (!release) return false;
	injectStyles();
	const again = Date.now() - mapClosedAt < THINGS_WINDOW_MS;
	const startLevel = again && mapLevel === 1 ? 2 : 1;
	const seen = new Set(readProgress().seen);
	const here = location.pathname.replace(/^\//, '').replace(/\.html$/, '') || 'index';
	const count = rolls.filter((r) => seen.has(r.slug)).length;
	const { pages, found } = secretsByPage();
	const previousFocus = document.activeElement;

	const back = document.createElement('div');
	back.className = 'ddt-back';
	const box = document.createElement('div');
	box.className = 'ddt';
	box.setAttribute('role', 'dialog');
	box.setAttribute('aria-modal', 'true');
	box.setAttribute('aria-labelledby', 'ddt-title');
	const rooms = rolls
		.map((r) => {
			const isHere = r.slug === here && r.slug in bySlug;
			const p = pages[r.slug];
			if (!seen.has(r.slug))
				return `<li><div class="ddt-room"><span class="ddt-sr">Room ${r.n}: not found yet</span><span class="n" aria-hidden="true">${r.n}</span><span aria-hidden="true">???</span>${marks(p, false)}</div></li>`;
			return `<li><a class="ddt-room${isHere ? ' here' : ''}" href="/${r.slug}.html"${isHere ? ' aria-current="page"' : ''}><span class="n">${r.n}</span>${esc(r.title)}${isHere ? '<span class="you">you are here</span>' : ''}${marks(p, true)}</a></li>`;
		})
		.join('');
	// Main-site pages with secrets: always known, so always named.
	const upstairs = UPSTAIRS.filter((u) => pages[u.page]?.total)
		.map((u) => {
			const isHere = u.page === here;
			return `<li><a href="${u.href}"${isHere ? ' class="here" aria-current="page"' : ''}>${esc(u.title)}${marks(pages[u.page], true)}</a></li>`;
		})
		.join('');
	box.innerHTML = `
		<h2 id="ddt-title">Dungeon map</h2>
		<p class="ddt-count" id="ddt-count">${count} of ${rolls.length} found${count === rolls.length ? '. Every room explored!' : '.'}</p>
		<p class="ddt-things ddt-secrets" id="ddt-secrets">Secrets: ${found} of ${SECRETS.length} found.</p>
		${upstairs ? `<ul class="ddt-things ddt-up" aria-label="Upstairs: the main site"><li class="lbl" aria-hidden="true">Upstairs:</li>${upstairs}</ul>` : ''}
		<ul class="ddt-grid" aria-label="The ${rolls.length} rooms">${rooms}</ul>
		<p class="ddt-things ddt-legend" aria-hidden="true"><span class="ddt-marks"><span class="f">◆</span></span> found · <span class="ddt-marks"><span class="u">◇</span></span> still hidden · <span class="ddt-marks"><span class="q">?</span></span> in a room you haven't found</p>
		<p class="ddt-foot">${count === rolls.length ? 'Nothing left in the dark. Roll the die.' : 'The dark rooms are still out there. Roll the die to find them.'}</p>
		<p class="ddt-sr" aria-live="polite" id="ddt-live"></p>
		<button type="button" class="ddt-close" aria-label="Close the map">×</button>`;
	back.append(box);
	document.body.append(back);
	const live = box.querySelector('#ddt-live');

	// Unrolling-parchment sound: a soft noise sweep and two low notes.
	noise({ dur: 0.35, vol: 0.12, type: 'bandpass', freq: 900, to: 2400, q: 0.8 });
	tone({ freq: 196, type: 'triangle', at: 0.15, dur: 0.3, vol: 0.08 });
	tone({ freq: 294, type: 'triangle', at: 0.3, dur: 0.45, vol: 0.08 });

	/** 1: rooms only, 2: rooms and their secrets. */
	function setLevel(level, announce = false) {
		mapLevel = level;
		const on = level === 2;
		box.classList.toggle('ddt-on', on);
		// Only describe what is shown (hidden descriptions are still read).
		box.setAttribute('aria-describedby', on ? 'ddt-count ddt-secrets' : 'ddt-count');
		if (on) {
			// A sparkle: things appearing on the map.
			[1047, 1319, 1568].forEach((f, i) => tone({ freq: f, type: 'square', at: i * 0.07, dur: 0.1, vol: 0.05 }));
		} else if (announce) tone({ freq: 392, to: 262, type: 'triangle', dur: 0.25, vol: 0.06 });
		if (announce && live) live.textContent = on ? `Secrets shown on the map: ${found} of ${SECRETS.length} found.` : 'Secrets hidden again.';
		// Focus can't stay on something that just disappeared.
		if (!on && document.activeElement instanceof HTMLElement && !document.activeElement.getClientRects().length)
			(box.querySelector('a.ddt-room') || close).focus({ preventScroll: true });
	}

	const close = box.querySelector('.ddt-close');
	const focusables = () => [...box.querySelectorAll('a[href], button')].filter((el) => el.getClientRects().length);
	const onKey = (e) => {
		if (e.key === 'Escape') {
			e.preventDefault();
			e.stopPropagation();
			finish();
		} else if (e.key === 'Tab') {
			const list = focusables();
			const i = list.indexOf(document.activeElement);
			e.preventDefault();
			const next = e.shiftKey ? (i <= 0 ? list.length - 1 : i - 1) : i === list.length - 1 ? 0 : i + 1;
			list[next]?.focus();
		}
	};
	const onBack = (e) => {
		if (e.target === back) finish();
	};
	document.addEventListener('keydown', onKey, true);
	back.addEventListener('click', onBack);
	close.addEventListener('click', () => finish());
	setLevel(startLevel);
	// Start on the first lit room (or the close button).
	(box.querySelector('a.ddt-room') || close).focus({ preventScroll: true });

	function finish() {
		if (mapOpen?.finish !== finish) return;
		mapOpen = null;
		mapClosedAt = Date.now();
		document.removeEventListener('keydown', onKey, true);
		back.remove();
		release();
		if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus({ preventScroll: true });
	}
	mapOpen = { finish, setLevel };
	return true;
}

// ---------------------------------------------------------------- howdoyouturnthison

// A tiny hot-rod hatchback, our own design: magenta body, flame decal, cyan
// glass, a spoiler, and fat wheels drawn separately so they can spin.
const CAR = sprite(
	[
		'.........kkkkkkkkkk.........',
		'........kmmmmmmmmmmk........',
		'.......kmccccckcccckk.......',
		'......kmcccccckccccmmk......',
		'kk...kmmccccckccccmmmmkk....',
		'kmkkkmmmmmmmmmmmmmmmmmmmkkk.',
		'kmmmmmmmmmmmmmmmmmmmmmmmmyyk',
		'kmmoyyommmmmmmmmmmmmmmmmmmmk',
		'kmyrooyyommmmmmmmmmmmmmmmmmk',
		'kmmmrroyyyomkmmmmmmkmmmmmmmk',
		'kpppppppppppppppppppppppppprk',
		'.kkkkkkkkkkkkkkkkkkkkkkkkkkk.',
	],
	{ k: '#05050c', m: '#ff3cf0', c: '#00ffff', y: '#fff700', o: '#ff9500', r: '#ff2200', p: '#652ec7' },
);
const WHEELS = [
	['.kkkk.', 'kgkkgk', 'kkwwkk', 'kkwwkk', 'kgkkgk', '.kkkk.'],
	['.kkkk.', 'kkgkkk', 'kgwwgk', 'kgwwgk', 'kkkgkk', '.kkkk.'],
].map((rows) => sprite(rows, { k: '#05050c', g: '#acacac', w: '#fefefe' }));

function honk(at = 0) {
	// Two slightly sour square waves: a cheap little horn.
	for (const f of [415, 523]) {
		tone({ freq: f, type: 'square', at, dur: 0.18, vol: 0.06 });
		tone({ freq: f, type: 'square', at: at + 0.24, dur: 0.32, vol: 0.06 });
	}
}

/** A rumbling engine that follows `rev` (0..1). Returns { set(rev), stop() }. */
function engine() {
	const a = audio();
	if (!a) return { set() {}, stop() {} };
	const t = a.currentTime + 0.02;
	const o = a.createOscillator();
	const sub = a.createOscillator();
	const f = a.createBiquadFilter();
	const g = a.createGain();
	o.type = 'sawtooth';
	sub.type = 'square';
	f.type = 'lowpass';
	f.frequency.value = 500;
	g.gain.setValueAtTime(0.0001, t);
	g.gain.exponentialRampToValueAtTime(0.09, t + 0.15);
	o.frequency.setValueAtTime(55, t);
	sub.frequency.setValueAtTime(27.5, t);
	o.connect(f);
	sub.connect(f);
	f.connect(g).connect(a.out);
	o.start(t);
	sub.start(t);
	let stopped = false;
	return {
		set(rev) {
			if (stopped) return;
			const now = a.currentTime;
			o.frequency.setTargetAtTime(55 + rev * 110, now, 0.08);
			sub.frequency.setTargetAtTime(27.5 + rev * 55, now, 0.08);
			f.frequency.setTargetAtTime(400 + rev * 900, now, 0.08);
		},
		stop() {
			if (stopped) return;
			stopped = true;
			const now = a.currentTime;
			g.gain.cancelScheduledValues(now);
			g.gain.setTargetAtTime(0.0001, now, 0.08);
			o.stop(now + 0.4);
			sub.stop(now + 0.4);
		},
	};
}

function drawCar(g, x, ground, tilt, wheelFrame) {
	// The car pivots around its rear wheel's center (wheelies). In car
	// coordinates the rear wheel sits at (6, 11) and the front one at (21, 11).
	g.save();
	g.translate(x + 6, ground - 3);
	g.rotate(-tilt);
	g.drawImage(CAR, -6, -14);
	g.drawImage(WHEELS[wheelFrame], -3, -3);
	g.drawImage(WHEELS[wheelFrame], 12, -3);
	g.restore();
}

/** A pixel hot rod drives across the screen: engine, honk, exhaust, a wheelie. */
export function pixelCar() {
	const release = claim();
	if (!release) return false;
	// Chunkier pixels on big screens, so the car isn't a speck.
	const { g, W, H, remove } = pixelLayer(innerWidth >= 700 ? 6 : 4);
	const ground = H - 3;

	if (motionOff()) {
		// Parked in the bottom-right corner, engine off.
		drawCar(g, W - 36, ground, 0, 0);
		toast('Vroom.', 3000, '#ff3cf0');
		honk();
		let ended = false;
		const undo = dismissOn(() => finish());
		const t = setTimeout(() => finish(), 3000);
		function finish() {
			if (ended) return;
			ended = true;
			clearTimeout(t);
			undo();
			remove();
			hideToast();
			release();
		}
		return true;
	}

	toast('Vroom vroom!', 3000, '#ff3cf0');
	const eng = engine();
	// Key turn: a starter crank, then the engine catches.
	noise({ dur: 0.4, vol: 0.12, type: 'bandpass', freq: 300, q: 2 });
	const puffs = [];
	const DUR = 5.2;
	const speed = (W + 40) / 3.6;
	let x = -32;
	let honked = false;
	let popped = false;
	let ended = false;
	let puffClock = 0;
	const stopLoop = loop((dt, t) => {
		if (ended) return false;
		g.clearRect(0, 0, W, H);
		// 0-0.6 s idle off screen, then drive; slow down for the wheelie in the middle.
		const mid = W / 2 - 14;
		let tilt = 0;
		let rev = 0.2;
		if (t > 0.6) {
			const near = Math.abs(x - mid) < W * 0.12;
			x += speed * dt * (near ? 0.75 : 1);
			rev = near ? 1 : 0.6;
			if (near) tilt = Math.sin(((x - (mid - W * 0.12)) / (W * 0.24)) * Math.PI) * 0.32;
			if (!honked && x > W * 0.25) {
				honked = true;
				honk();
			}
			if (!popped && x > mid) {
				popped = true;
				// Backfire.
				noise({ dur: 0.18, vol: 0.4, type: 'lowpass', freq: 900 });
				tone({ freq: 90, to: 40, type: 'square', dur: 0.15, vol: 0.12 });
				for (let k = 0; k < 6; k++) puffs.push({ x: x - 2, y: ground - 4, vx: rand(-30, -8), vy: rand(-14, -2), r: rand(2, 4), life: 1.2, fire: true });
			}
		}
		eng.set(rev);
		// Exhaust puffs from the tailpipe (at the car's left end).
		puffClock += dt * (t > 0.6 ? 10 : 4);
		while (puffClock > 1) {
			puffClock -= 1;
			puffs.push({ x: x - 1, y: ground - 4 - tilt * 6, vx: rand(-14, -4), vy: rand(-8, -2), r: rand(1, 2.5), life: rand(0.6, 1.1), fire: false });
		}
		for (let i = puffs.length - 1; i >= 0; i--) {
			const p = puffs[i];
			p.life -= dt;
			if (p.life <= 0) {
				puffs.splice(i, 1);
				continue;
			}
			p.x += p.vx * dt;
			p.y += p.vy * dt;
			p.r += dt * 3;
			g.fillStyle = p.fire && p.life > 0.8 ? '#ff9500' : `rgba(172,172,172,${Math.min(0.8, p.life)})`;
			const s = Math.round(p.r);
			g.fillRect(Math.round(p.x - s), Math.round(p.y - s), s * 2, s * 2);
		}
		drawCar(g, Math.round(x), ground, tilt, Math.floor(t * 12) % 2);
		if (t > DUR || x > W + 40) {
			finish();
			return false;
		}
	});
	const undo = dismissOn(() => finish());
	function finish() {
		if (ended) return;
		ended = true;
		stopLoop();
		eng.stop();
		undo();
		remove();
		hideToast();
		release();
	}
	return true;
}

// ---------------------------------------------------------------- whosyourdaddy / poweroverwhelming

function minutes(ms) {
	return Math.max(1, Math.ceil(ms / 60000));
}

/**
 * Deus Mode for 1 minute, then the cheat rests for 15 minutes (from when it was
 * used). Never cuts short a Deus Mode that is already on.
 */
export function deusCheat() {
	// Not over another cheat effect, the Goat or Zeus. The lock is only held
	// while deciding: once Zeus is on screen, his layer keeps the others out.
	const release = claimCheat();
	if (!release) return false;
	try {
		return deusCheatNow();
	} finally {
		release();
	}
}

function deusCheatNow() {
	if (deusActive()) {
		if (deusForever()) toast('Deus Mode is already on, with no end in sight.', 3200, '#fff700');
		else {
			const m = minutes(deusRemainingMs());
			toast(`Deus Mode is already on: ${m} min left.`, 3200, '#fff700');
		}
		return false;
	}
	const wait = deusCheatCooldownMs();
	if (wait > 0) {
		toast(`The gods need a break. Try again in ${minutes(wait)} min.`, 3600, '#ff9500');
		tone({ freq: 196, to: 98, type: 'square', dur: 0.4, vol: 0.08 });
		return false;
	}
	startDeus(DEUS_CHEAT_MS);
	if (!deusActive()) {
		// Storage blocked (private mode): nothing can remember the godhood.
		toast('Olympus cannot write to this browser. No godhood today.', 3600, '#ff9500');
		return false;
	}
	noteDeusCheat();
	summonZeus();
	return true;
}
