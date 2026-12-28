// Timer badges: while Deus Mode is on (src/lib/deus.js), every page shows a
// small gold "⚡ DEUS m:ss" badge counting down the minutes of godhood; while
// Bullet Time is on (src/lib/bullet-time.js), a green "⏱ BULLET m:ss" one.
// The prize for all the pocket creatures (src/lib/shield.js) shows a pink "SAFE m:ss".
// When several are on they stack in one corner. Clicking a badge lists what it
// does for a few seconds. Each vanishes when its time runs out.

import { deusActive, deusPowers, deusRemainingMs, hiddenDeusPowers, onDeusChange } from '../../lib/deus.js';
import {
	bulletTimeActive,
	bulletTimeEffects,
	bulletTimePaused,
	bulletTimeRemainingMs,
	hiddenBulletTimeEffects,
	onBulletTimeChange,
} from '../../lib/bullet-time.js';
import { onShieldChange, shieldActive, shieldRemainingMs } from '../../lib/shield.js';
import { effectIn, onSodaChange, sodaLeft, sodaNow } from '../../lib/soda.js';

let styled = false;
function injectStyles() {
	if (styled) return;
	styled = true;
	const css = document.createElement('style');
	css.textContent = `
.deus-hud { position: fixed; z-index: 2147483450; display: flex; flex-direction: column; align-items: center; gap: 4px;
	font: 15px/1.2 'Fira Mono', 'Courier New', monospace; }
.deus-hud[data-spot$='l'] { align-items: flex-start; }
.deus-hud[data-spot$='r'] { align-items: flex-end; }
/* Clear of phone notches, rounded corners and the home bar (safe-area insets),
   and on the Roll pages clear of the die (--roll-escape-y); bottom right also of the golden d20. */
.deus-hud[data-spot^='t'] { top: calc(8px + env(safe-area-inset-top, 0px)); }
.deus-hud[data-spot='bc'] { bottom: calc(8px + env(safe-area-inset-bottom, 0px)); }
.deus-hud[data-spot='bl'] { bottom: calc(var(--roll-escape-y, 4px + env(safe-area-inset-bottom, 0px)) + 52px); }
.deus-hud[data-spot='br'] { bottom: calc(var(--roll-escape-y, 4px + env(safe-area-inset-bottom, 0px)) + 52px); }
.deus-hud[data-spot$='c'] { left: 50%; translate: -50% 0; }
.deus-hud[data-spot$='l'] { left: calc(8px + env(safe-area-inset-left, 0px)); }
.deus-hud[data-spot$='r'] { right: calc(8px + env(safe-area-inset-right, 0px)); }
/* Each list opens beside its own badge. */
.deus-hud__item { position: relative; }
.deus-hud__item[hidden] { display: none; }
.deus-hud__btn { display: flex; align-items: center; gap: 6px; margin: 0; padding: 3px 9px; cursor: pointer;
	font: inherit; font-weight: 700; letter-spacing: 0.04em; color: #fff700; background: rgba(5, 5, 12, 0.88);
	border: 1px solid #f5d300; border-radius: 999px; box-shadow: 0 0 8px rgba(245, 211, 0, 0.55), inset 0 0 6px rgba(245, 211, 0, 0.25);
	text-shadow: 0 0 6px rgba(255, 149, 0, 0.8); white-space: nowrap; }
html:not(.motion-off) .deus-hud__btn { animation: deus-hud-glow 2.4s ease-in-out infinite alternate; }
@keyframes deus-hud-glow { to { box-shadow: 0 0 16px rgba(255, 247, 0, 0.85), inset 0 0 8px rgba(245, 211, 0, 0.4); } }
/* The main site colors every span cyan: keep the badge's own color. */
.deus-hud__btn span:not(.deus-hud__bolt) { color: inherit; }
.deus-hud__btn:focus-visible { outline: 2px solid #08f7fe; outline-offset: 2px; }
.deus-hud__bolt { color: #fefefe; text-shadow: 0 0 6px #08f7fe; }
.deus-hud__time { font-variant-numeric: tabular-nums; }
.deus-hud__item--bullet .deus-hud__btn { color: #39ff14; border-color: #39ff14;
	box-shadow: 0 0 8px rgba(57, 255, 20, 0.5), inset 0 0 6px rgba(57, 255, 20, 0.2); text-shadow: 0 0 6px rgba(18, 178, 150, 0.9); }
html:not(.motion-off) .deus-hud__item--bullet .deus-hud__btn { animation-name: bullet-hud-glow; animation-duration: 4s; }
@keyframes bullet-hud-glow { to { box-shadow: 0 0 14px rgba(57, 255, 20, 0.8), inset 0 0 8px rgba(57, 255, 20, 0.35); } }
.deus-hud__item--bullet .deus-hud__bolt { text-shadow: 0 0 6px #39ff14; }
.deus-hud__item--shield .deus-hud__btn { color: #ff9be8; border-color: #ff3cf0;
	box-shadow: 0 0 8px rgba(255, 60, 240, 0.5), inset 0 0 6px rgba(255, 60, 240, 0.2); text-shadow: none; }
html:not(.motion-off) .deus-hud__item--shield .deus-hud__btn { animation: none; }
.deus-hud__item--soda .deus-hud__btn { color: #8fe3c0; border-color: #8fe3c0; box-shadow: none; text-shadow: none; }
html:not(.motion-off) .deus-hud__item--soda .deus-hud__btn { animation: none; }
.deus-hud__pop--soda { border-color: #8fe3c0; box-shadow: none; }
.deus-hud__pop--soda .head { color: #8fe3c0; }
.deus-hud__pop--shield { border-color: #ff3cf0; box-shadow: 0 0 14px rgba(255, 60, 240, 0.4); }
.deus-hud__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.deus-hud__pop { position: absolute; z-index: 1; width: max-content; max-width: calc(100vw - 32px);
	margin: 0; padding: 8px 12px; list-style: none; color: #fefefe; background: #05050c; border: 1px solid #f5d300;
	border-radius: 6px; box-shadow: 0 0 14px rgba(245, 211, 0, 0.45); font-size: 13px; text-align: left; }
.deus-hud__pop--bullet { border-color: #39ff14; box-shadow: 0 0 14px rgba(57, 255, 20, 0.4); }
.deus-hud__pop[hidden] { display: none; }
.deus-hud[data-spot^='t'] .deus-hud__pop { top: calc(100% + 8px); }
.deus-hud[data-spot^='b'] .deus-hud__pop { bottom: calc(100% + 8px); }
.deus-hud[data-spot$='c'] .deus-hud__pop { left: 50%; translate: -50% 0; }
.deus-hud[data-spot$='l'] .deus-hud__pop { left: 0; }
.deus-hud[data-spot$='r'] .deus-hud__pop { right: 0; }
.deus-hud__pop li + li { margin-top: 2px; }
.deus-hud__pop b { color: #fe53bb; font-weight: 700; }
.deus-hud__pop .head { color: #fff700; font-weight: 700; margin-bottom: 4px; }
.deus-hud__pop--bullet .head { color: #39ff14; }
@media print { .deus-hud { display: none; } }
`;
	document.head.append(css);
}

// One badge per timer. Both live in one container, so they stack and move together.
const BADGES = [
	{
		id: 'deus',
		icon: '⚡',
		name: 'DEUS',
		sr: ' Mode, time left:',
		label: 'Deus Mode time left',
		active: deusActive,
		left: deusRemainingMs,
		pop() {
			const found = deusPowers();
			const hidden = hiddenDeusPowers();
			const items = found.map(({ game, power }) => `<li><b>${game}</b>: ${power}</li>`);
			if (!found.length) items.push('<li>Find the games, then come back.</li>');
			else if (hidden) items.push(`<li>…and ${hidden} more game${hidden === 1 ? '' : 's'} to find.</li>`);
			return `<li class="head">Deus Mode powers</li>${items.join('')}`;
		},
	},
	{
		id: 'bullet',
		icon: '⏱',
		name: 'BULLET',
		sr: ' time, time left:',
		label: 'Bullet time left',
		// Shown while paused too (frozen clock, "on hold").
		active: () => bulletTimeActive() || bulletTimePaused(),
		left: bulletTimeRemainingMs,
		pop() {
			const found = bulletTimeEffects();
			const hidden = hiddenBulletTimeEffects();
			const items = ['<li>Enemies, obstacles and their bullets move in slow motion. You don\u2019t.</li>'];
			items.push(...found.map(({ game, effect }) => `<li><b>${game}</b>: ${effect}</li>`));
			if (!found.length) items.push('<li>Find the games, then come back.</li>');
			else if (hidden) items.push(`<li>…and ${hidden} more game${hidden === 1 ? '' : 's'} to find.</li>`);
			if (bulletTimePaused()) items.push('<li>On hold: the clock is stopped for now.</li>');
			return `<li class="head">Bullet time</li>${items.join('')}`;
		},
	},
	{
		id: 'shield',
		icon: '✦',
		name: 'SAFE',
		sr: ' from everything, time left:',
		label: 'Invulnerability time left',
		active: shieldActive,
		left: shieldRemainingMs,
		pop: () => '<li class="head">Nothing can hurt you</li><li>No lives lost and no points against you, in any game.</li>',
	},
	{
		id: 'soda',
		icon: '🥤',
		name: 'SODA',
		sr: ', time left:',
		label: 'Soda time left',
		active: () => sodaNow() !== null,
		left: sodaLeft,
		pop() {
			const { name, buff } = sodaNow();
			const here = effectIn(location.pathname.replace(/^\/|\.html$/g, ''), buff);
			return `<li class="head">${name}${name === buff ? '' : `: ${buff}`}</li><li>${here ? `Here: ${here}.` : 'Does nothing on this page.'}</li><li>The time only runs while you play. Not on impossible.</li>`;
		},
	},
];

let el = null;
let tick = 0;
// Each list closes itself after a while: one timer per badge, so closing one
// list never cancels the other's.
const hidePop = new Map();

// Where it sits: the first spot that covers nothing important (top center,
// bottom center, then the corners, clear of the die, the hidden Home link and
// Clipford). Checked when it appears, on resize and when a game starts or stops.
const SPOTS = ['tc', 'bc', 'tl', 'tr', 'bl', 'br'];
const CONTROLS = 'a, button, input, select, textarea, summary, canvas, [tabindex]:not([tabindex="-1"]), [role="button"], .clipford';
/** A canvas that fills the screen is a backdrop, not a control. */
function backdrop(node) {
	if (node.tagName !== 'CANVAS') return false;
	const r = node.getBoundingClientRect();
	return r.width >= innerWidth * 0.9 && r.height >= innerHeight * 0.9;
}
function cost(spot) {
	el.dataset.spot = spot;
	const b = el.getBoundingClientRect();
	let n = 0;
	for (let x = b.left - 4; x <= b.right + 4; x += 10)
		for (let y = b.top - 4; y <= b.bottom + 4; y += 8)
			for (const hit of document.elementsFromPoint(x, y)) {
				if (el.contains(hit)) continue;
				const control = hit.closest(CONTROLS);
				if (control && !backdrop(control)) {
					n += 10;
					break;
				}
				if (hit.closest('h1')) {
					n += 2;
					break;
				}
			}
	return n;
}
function place() {
	if (!el) return;
	let best = SPOTS[0];
	let bestCost = Infinity;
	for (const spot of SPOTS) {
		const c = cost(spot);
		if (c < bestCost) [best, bestCost] = [spot, c];
		if (!c) break;
	}
	el.dataset.spot = best;
}
let placeTimer = 0;
const placeSoon = () => {
	clearTimeout(placeTimer);
	placeTimer = setTimeout(place, 200);
};
const quietWatch = new MutationObserver(placeSoon);

function fmt(ms) {
	if (!Number.isFinite(ms)) return '∞';
	const s = Math.ceil(ms / 1000);
	const min = Math.floor(s / 60);
	const sec = String(s % 60).padStart(2, '0');
	return min < 60 ? `${min}:${sec}` : `${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}:${sec}`;
}

const item = (b) => el?.querySelector(`[data-badge='${b.id}']`);

function update() {
	if (!el) return;
	let any = false;
	for (const b of BADGES) {
		const node = item(b);
		const on = b.active() && b.left() > 0;
		if (!on && node && !node.hidden) setPop(b, false);
		node.hidden = !on;
		if (on) {
			any = true;
			node.querySelector('.deus-hud__time').textContent = fmt(b.left()) + (b.id === 'bullet' && bulletTimePaused() ? ' ⏸' : '');
		}
	}
	if (!any) remove();
}

function setPop(b, open) {
	const node = item(b);
	if (!node) return;
	clearTimeout(hidePop.get(b.id));
	hidePop.delete(b.id);
	const pop = node.querySelector('.deus-hud__pop');
	// Games found since the badge appeared show up too.
	if (open) {
		pop.innerHTML = b.pop();
		// One list at a time.
		for (const other of BADGES) if (other !== b) setPop(other, false);
		hidePop.set(b.id, setTimeout(() => setPop(b, false), 6000));
	}
	pop.hidden = !open;
	node.querySelector('.deus-hud__btn').setAttribute('aria-expanded', String(open));
}

function onDocKey(e) {
	if (e.key !== 'Escape' || !el) return;
	for (const b of BADGES) if (!item(b).querySelector('.deus-hud__pop').hidden) setPop(b, false);
}
function onDocDown(e) {
	if (el && !el.contains(e.target)) for (const b of BADGES) setPop(b, false);
}

function show() {
	if (el) return update();
	injectStyles();
	el = document.createElement('div');
	el.className = 'deus-hud';
	el.innerHTML = BADGES.map(
		(b) => `
		<div class="deus-hud__item deus-hud__item--${b.id}" data-badge="${b.id}" role="timer" aria-live="off" aria-label="${b.label}" hidden>
			<ul class="deus-hud__pop deus-hud__pop--${b.id}" id="deus-hud-pop-${b.id}" hidden></ul>
			<button type="button" class="deus-hud__btn" aria-expanded="false" aria-controls="deus-hud-pop-${b.id}">
				<span class="deus-hud__bolt" aria-hidden="true">${b.icon}</span><span>${b.name}<span class="deus-hud__sr">${b.sr}</span></span>
				<span class="deus-hud__time"></span>
			</button>
		</div>`,
	).join('');
	// A timer, but not a chatty one: screen readers hear it on focus only.
	for (const b of BADGES) {
		const node = item(b);
		node.querySelector('.deus-hud__btn').addEventListener('click', () => setPop(b, node.querySelector('.deus-hud__pop').hidden));
		// With both badges up, an open list covers the other badge: a click on the list closes it.
		node.querySelector('.deus-hud__pop').addEventListener('click', () => setPop(b, false));
	}
	document.addEventListener('keydown', onDocKey);
	document.addEventListener('pointerdown', onDocDown, true);
	el.dataset.spot = SPOTS[0];
	document.body.append(el);
	update();
	place();
	tick = setInterval(update, 1000);
	addEventListener('resize', placeSoon);
	// Content scrolls under a fixed badge: re-check the spot after scrolling.
	addEventListener('scroll', placeSoon, { passive: true });
	quietWatch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-quiet'] });
}

function remove() {
	clearInterval(tick);
	for (const t of hidePop.values()) clearTimeout(t);
	hidePop.clear();
	clearTimeout(placeTimer);
	removeEventListener('resize', placeSoon);
	removeEventListener('scroll', placeSoon);
	quietWatch.disconnect();
	document.removeEventListener('keydown', onDocKey);
	document.removeEventListener('pointerdown', onDocDown, true);
	el?.remove();
	el = null;
}

function sync() {
	if (BADGES.some((b) => b.active() && b.left() > 0)) {
		const had = el ? BADGES.map((b) => item(b).hidden).join() : '';
		show();
		// A second badge appearing (or one going) changes the size: find a spot again.
		if (had && had !== BADGES.map((b) => item(b).hidden).join()) place();
	} else remove();
}

onDeusChange(sync);
onBulletTimeChange(sync);
onShieldChange(sync);
onSodaChange(sync);
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sync, { once: true });
else sync();
// Pages settle after load (fonts, games): look again then.
addEventListener('load', () => [0, 1500].forEach((ms) => setTimeout(placeSoon, ms)), { once: true });
