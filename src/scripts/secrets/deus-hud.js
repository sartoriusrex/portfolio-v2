// Deus Mode timer: while Deus Mode is on (see src/lib/deus.js), every page
// shows a small gold badge counting down the minutes of godhood. Clicking it
// lists the powers for a few seconds. It vanishes when time runs out.

import { deusActive, deusPowers, deusRemainingMs, hiddenDeusPowers, onDeusChange } from '../../lib/deus.js';


let styled = false;
function injectStyles() {
	if (styled) return;
	styled = true;
	const css = document.createElement('style');
	css.textContent = `
.deus-hud { position: fixed; z-index: 2147483450; font: 15px/1.2 'Fira Mono', 'Courier New', monospace; }
.deus-hud[data-spot^='t'] { top: 8px; }
.deus-hud[data-spot='bc'] { bottom: 8px; }
.deus-hud[data-spot='bl'] { bottom: 56px; }
.deus-hud[data-spot='br'] { bottom: 28px; }
.deus-hud[data-spot$='c'] { left: 50%; translate: -50% 0; }
.deus-hud[data-spot$='l'] { left: 8px; }
.deus-hud[data-spot$='r'] { right: 8px; }
.deus-hud__btn { display: flex; align-items: center; gap: 6px; margin: 0; padding: 3px 9px; cursor: pointer;
	font: inherit; font-weight: 700; letter-spacing: 0.04em; color: #fff700; background: rgba(5, 5, 12, 0.88);
	border: 1px solid #f5d300; border-radius: 999px; box-shadow: 0 0 8px rgba(245, 211, 0, 0.55), inset 0 0 6px rgba(245, 211, 0, 0.25);
	text-shadow: 0 0 6px rgba(255, 149, 0, 0.8); white-space: nowrap; }
html:not(.motion-off) .deus-hud__btn { animation: deus-hud-glow 2.4s ease-in-out infinite alternate; }
@keyframes deus-hud-glow { to { box-shadow: 0 0 16px rgba(255, 247, 0, 0.85), inset 0 0 8px rgba(245, 211, 0, 0.4); } }
.deus-hud__btn:focus-visible { outline: 2px solid #08f7fe; outline-offset: 2px; }
.deus-hud__bolt { color: #fefefe; text-shadow: 0 0 6px #08f7fe; }
.deus-hud__time { font-variant-numeric: tabular-nums; }
.deus-hud__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.deus-hud__pop { position: absolute; width: max-content; max-width: calc(100vw - 32px);
	margin: 0; padding: 8px 12px; list-style: none; color: #fefefe; background: #05050c; border: 1px solid #f5d300;
	border-radius: 6px; box-shadow: 0 0 14px rgba(245, 211, 0, 0.45); font-size: 13px; text-align: left; }
.deus-hud__pop[hidden] { display: none; }
.deus-hud[data-spot^='t'] .deus-hud__pop { top: calc(100% + 8px); }
.deus-hud[data-spot^='b'] .deus-hud__pop { bottom: calc(100% + 8px); }
.deus-hud[data-spot$='c'] .deus-hud__pop { left: 50%; translate: -50% 0; }
.deus-hud[data-spot$='l'] .deus-hud__pop { left: 0; }
.deus-hud[data-spot$='r'] .deus-hud__pop { right: 0; }
.deus-hud__pop li + li { margin-top: 2px; }
.deus-hud__pop b { color: #fe53bb; font-weight: 700; }
.deus-hud__pop .head { color: #fff700; font-weight: 700; margin-bottom: 4px; }
@media print { .deus-hud { display: none; } }
`;
	document.head.append(css);
}

let el = null;
let tick = 0;
let hidePop = 0;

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

// Only games the visitor has found; a teaser line for the rest.
function powerItems() {
	const found = deusPowers();
	const hidden = hiddenDeusPowers();
	const items = found.map(({ game, power }) => `<li><b>${game}</b>: ${power}</li>`);
	if (!found.length) items.push('<li>Find the games, then come back.</li>');
	else if (hidden) items.push(`<li>…and ${hidden} more game${hidden === 1 ? '' : 's'} to find.</li>`);
	return items.join('');
}

function fmt(ms) {
	if (!Number.isFinite(ms)) return '∞';
	const s = Math.ceil(ms / 1000);
	return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function update() {
	if (!el) return;
	const left = deusRemainingMs();
	if (left <= 0) return remove();
	el.querySelector('.deus-hud__time').textContent = fmt(left);
}

function setPop(open) {
	if (!el) return;
	clearTimeout(hidePop);
	const pop = el.querySelector('.deus-hud__pop');
	// Games found since the badge appeared show up too.
	if (open) pop.innerHTML = `<li class="head">Deus Mode powers</li>${powerItems()}`;
	pop.hidden = !open;
	el.querySelector('.deus-hud__btn').setAttribute('aria-expanded', String(open));
	if (open) hidePop = setTimeout(() => setPop(false), 6000);
}

function onDocKey(e) {
	if (e.key === 'Escape' && el && !el.querySelector('.deus-hud__pop').hidden) setPop(false);
}
function onDocDown(e) {
	if (el && !el.contains(e.target)) setPop(false);
}

function show() {
	if (el) return update();
	injectStyles();
	el = document.createElement('div');
	el.className = 'deus-hud';
	// A timer, but not a chatty one: screen readers hear it on focus only.
	el.setAttribute('role', 'timer');
	el.setAttribute('aria-live', 'off');
	el.setAttribute('aria-label', 'Deus Mode time left');
	el.innerHTML = `
		<ul class="deus-hud__pop" id="deus-hud-pop" hidden>
			<li class="head">Deus Mode powers</li>
			${powerItems()}
		</ul>
		<button type="button" class="deus-hud__btn" aria-expanded="false" aria-controls="deus-hud-pop">
			<span class="deus-hud__bolt" aria-hidden="true">⚡</span><span>DEUS<span class="deus-hud__sr"> Mode, time left:</span></span>
			<span class="deus-hud__time"></span>
		</button>`;
	el.querySelector('.deus-hud__btn').addEventListener('click', () => setPop(el.querySelector('.deus-hud__pop').hidden));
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
	clearTimeout(hidePop);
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
	if (deusActive()) show();
	else remove();
}

onDeusChange(sync);
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sync, { once: true });
else sync();
// Pages settle after load (fonts, games): look again then.
addEventListener('load', () => [0, 1500].forEach((ms) => setTimeout(placeSoon, ms)), { once: true });
