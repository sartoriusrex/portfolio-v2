// Clipford, the paperclip assistant nobody asked for. Once summoned he lives
// in the top-right corner of every page (localStorage 'secrets.paperclip' =
// 'on') until dismissed with his little × (or summoned again, which toggles
// him off). Click him for a tip. He blinks and wiggles his eyebrows.

import { Z, tone } from './fx.js';

const KEY = 'secrets.paperclip';

const TIPS = [
	"It looks like you're trying to leave. Would you like help staying?",
	'Tip: Ctrl+Z undoes your life choices (beta).',
	"It looks like you're writing a letter. Have you considered not?",
	'Did you know? Clicking things makes them clicked.',
	'Tip: to save time, stop reading tips.',
	"It looks like you're reading a website. I can make that harder.",
	'Tip: the cloud is just somebody else’s computer. Wave hi!',
	'Remember to save early, save often, and never trust a goat.',
	'Tip: you can turn it off and on again. This works on most things, except me.',
	"It looks like you're bored. Have you tried rolling a d20?",
	'Did you know? Paperclips can hold up to 20 sheets of regret.',
	"Tip: press F1 for help. I'll be here either way.",
	"It looks like you're trying to close me. That feature ships next year.",
	'Tip: Comic Sans is always appropriate. (Citation needed.)',
	'Would you like me to turn this page into a numbered list?',
	"It looks like you're scrolling. Need a hand? I don't have hands.",
	'Tip: bold text is just regular text that works out.',
	"Did you know? This site's data is lovingly hand-stored in your own browser. Nowhere else.",
	'Tip: if you hear a goat, do not make eye contact.',
	'I sense a disturbance in your spreadsheet.',
	"It looks like you're trying to find a cheat code. Have you tried guessing?",
	'Tip: you can drag me nowhere. I live here now.',
];

const SVG = `<svg viewBox="0 0 56 84" aria-hidden="true" focusable="false">
	<path class="cf-wire" d="M24 26 V62 a5 5 0 0 0 10 0 V14 a9 9 0 0 0 -18 0 V70 a13 13 0 0 0 26 0 V30" fill="none" stroke-width="4" stroke-linecap="round"/>
	<g class="cf-face">
		<g class="cf-brows">
			<path d="M12 22 l9 -3" stroke-width="3" stroke-linecap="round"/>
			<path d="M35 19 l9 3" stroke-width="3" stroke-linecap="round"/>
		</g>
		<g class="cf-eyes">
			<ellipse cx="17" cy="32" rx="7" ry="8" fill="#fefefe" stroke="#05050c" stroke-width="2"/>
			<ellipse cx="39" cy="32" rx="7" ry="8" fill="#fefefe" stroke="#05050c" stroke-width="2"/>
			<circle class="cf-pupil" cx="19" cy="34" r="3" fill="#05050c"/>
			<circle class="cf-pupil" cx="41" cy="34" r="3" fill="#05050c"/>
			<rect class="cf-lid" x="9" y="23" width="16" height="18" rx="7" />
			<rect class="cf-lid" x="31" y="23" width="16" height="18" rx="7" />
		</g>
	</g>
</svg>`;

let el = null;
let styled = false;

function injectStyles() {
	if (styled) return;
	styled = true;
	const css = document.createElement('style');
	css.textContent = `
/* Safe-area insets: clear of phone notches and rounded corners. */
.clipford { position: fixed; right: calc(10px + env(safe-area-inset-right, 0px)); top: calc(var(--clipford-top, 10px) + env(safe-area-inset-top, 0px)); z-index: ${Z.clip};
	display: flex; flex-direction: column; align-items: flex-end; gap: 6px; pointer-events: none;
	font: 15px/1.3 'Fira Mono', 'Courier New', monospace; }
.clipford > * { pointer-events: auto; }
.clipford__row { display: flex; align-items: flex-start; gap: 2px; }
.clipford__me { width: 56px; height: 84px; padding: 0; border: 0; background: none; cursor: pointer;
	filter: drop-shadow(2px 3px 0 rgba(0,0,0,0.45)); transform-origin: 50% 100%; animation: cf-sway 7s ease-in-out infinite; }
.clipford__me svg { display: block; width: 100%; height: 100%; overflow: visible; }
.clipford__me:hover { animation-duration: 1.4s; }
.clipford__me:focus-visible, .clipford__x:focus-visible { outline: 2px solid #fff700; outline-offset: 2px; }
.clipford .cf-wire { stroke: #c9ced6; }
.clipford .cf-brows path { stroke: #33135c; }
.clipford .cf-brows { animation: cf-brows 5s ease-in-out infinite; }
.clipford .cf-lid { fill: #c9ced6; transform-box: fill-box; transform-origin: 50% 0; transform: scaleY(0); animation: cf-blink 4.3s infinite; }
.clipford .cf-pupil { animation: cf-look 9s ease-in-out infinite; }
.clipford__x { width: 22px; height: 22px; padding: 0; border: 1px solid #555; border-radius: 50%;
	background: #05050c; color: #fefefe; font: 14px/1 monospace; cursor: pointer; opacity: 0.75; }
.clipford__x:hover { opacity: 1; }
.clipford__tip { position: relative; max-width: min(260px, calc(100vw - 30px)); margin: 0; padding: 10px 12px;
	background: #ffffe1; color: #222; border: 2px solid #222; border-radius: 10px; box-shadow: 3px 3px 0 #fe53bb; }
.clipford__tip::before { content: ''; position: absolute; top: -10px; right: 34px; border: 8px solid transparent;
	border-top: 0; border-bottom: 10px solid #222; }
/* The site colors every element (style.scss): not in here. */
.clipford__text { color: inherit; }
.clipford__tip[hidden] { display: none; }
.clipford--up { flex-direction: column-reverse; top: auto; bottom: calc(var(--clipford-bottom, 10px) + env(safe-area-inset-bottom, 0px)); }
.clipford--up .clipford__tip::before { top: auto; bottom: -10px; border-bottom: 0; border-top: 10px solid #222; }
.clipford__tip { max-height: calc(100vh - 120px); overflow: auto; }
.clipford__name { display: block; font-weight: bold; color: #652ec7; margin-bottom: 2px; }
@keyframes cf-blink { 0%, 92%, 100% { transform: scaleY(0); } 95% { transform: scaleY(1); } }
@keyframes cf-brows { 0%, 70%, 100% { transform: translateY(0); } 74%, 82% { transform: translateY(-3px); } 78% { transform: translateY(0); } }
@keyframes cf-look { 0%, 40%, 100% { transform: translateX(0); } 45%, 60% { transform: translateX(-4px); } 65%, 80% { transform: translateX(1px) translateY(-2px); } }
@keyframes cf-sway { 0%, 80%, 100% { transform: rotate(0); } 84% { transform: rotate(-6deg); } 88% { transform: rotate(5deg); } 92% { transform: rotate(-2deg); } }
@keyframes cf-boing { 0% { transform: scale(1, 1); } 30% { transform: scale(1.15, 0.85); } 60% { transform: scale(0.9, 1.1); } 100% { transform: scale(1, 1); } }
.clipford__me.boing { animation: cf-boing 350ms ease-out; }
html.motion-off .clipford *, html.motion-off .clipford__me { animation: none !important; }
`;
	document.head.append(css);
}

// Sit below the main site's nav bar, so we don't cover the menu, and slide
// further down past any controls a page keeps in its top-right corner (e.g.
// the lava lamp's knobs).
// (tabindex="-1" is a skip-link target such as <main>, not a control.)
const CONTROLS = 'a, button, input, select, textarea, summary, details, label, [tabindex]:not([tabindex="-1"]), [contenteditable]';
function blocked(top) {
	for (let y = top; y <= top + 90; y += 15)
		for (let x = innerWidth - 100; x <= innerWidth - 8; x += 23)
			for (const hit of document.elementsFromPoint(x, y)) {
				if (el.contains(hit)) continue;
				if (hit.closest(CONTROLS)) return true;
			}
	return false;
}
function place() {
	if (!el) return;
	const header = document.querySelector('body > header');
	const bottom = header ? header.getBoundingClientRect().bottom : 0;
	let top = Math.max(10, Math.round(bottom) + 8);
	const start = top;
	while (blocked(top) && top < innerHeight - 200) top += 20;
	// Nowhere clear: better on top of something than down in a corner.
	if (top >= innerHeight - 200) top = start;
	el.style.setProperty('--clipford-top', `${top}px`);
	// Low on the screen: the tip opens upward so it isn't cut off.
	// Anchored by his feet, so Clipford stays put while the tip grows above him.
	const up = top > innerHeight / 2;
	el.classList.toggle('clipford--up', up);
	el.style.setProperty('--clipford-bottom', `${Math.max(10, innerHeight - top - 84)}px`);
}

let lastTip = -1;
function show() {
	if (el) return;
	injectStyles();
	el = document.createElement('aside');
	el.className = 'clipford';
	el.setAttribute('aria-label', 'Clipford, your paperclip assistant');
	el.innerHTML = `
		<div class="clipford__row">
			<button type="button" class="clipford__me" aria-label="Clipford the paperclip. Click for a tip." aria-expanded="false">${SVG}</button>
			<button type="button" class="clipford__x" aria-label="Dismiss Clipford">×</button>
		</div>
		<p class="clipford__tip" role="status" aria-live="polite" hidden><span class="clipford__name">Clipford says:</span><span class="clipford__text"></span></p>`;
	document.body.append(el);
	place();
	const me = el.querySelector('.clipford__me');
	const tip = el.querySelector('.clipford__tip');
	const text = el.querySelector('.clipford__text');
	me.addEventListener('click', () => {
		let i;
		do i = Math.floor(Math.random() * TIPS.length);
		while (i === lastTip);
		lastTip = i;
		text.textContent = TIPS[i];
		tip.hidden = false;
		me.setAttribute('aria-expanded', 'true');
		me.classList.remove('boing');
		void me.offsetWidth;
		me.classList.add('boing');
		tone({ freq: 880, to: 1320, type: 'triangle', dur: 0.08, vol: 0.08 });
		tone({ freq: 1320, to: 990, type: 'triangle', at: 0.08, dur: 0.1, vol: 0.08 });
	});
	me.addEventListener('animationend', () => me.classList.remove('boing'));
	el.querySelector('.clipford__x').addEventListener('click', () => setPaperclip(false));
	el.addEventListener('keydown', (e) => {
		if (e.key === 'Escape' && !tip.hidden) {
			tip.hidden = true;
			me.setAttribute('aria-expanded', 'false');
			me.focus();
		}
	});
}

function hide() {
	el?.remove();
	el = null;
}

export function paperclipOn() {
	try {
		return localStorage.getItem(KEY) === 'on';
	} catch {
		return !!el;
	}
}

export function setPaperclip(on) {
	try {
		if (on) localStorage.setItem(KEY, 'on');
		else localStorage.removeItem(KEY);
	} catch {}
	if (on) show();
	else hide();
}

export function togglePaperclip() {
	const on = !el;
	setPaperclip(on);
	return on;
}

if (paperclipOn()) {
	if (document.body) show();
	else addEventListener('DOMContentLoaded', show);
}
let t = 0;
addEventListener('resize', () => {
	clearTimeout(t);
	t = window.setTimeout(place, 150);
});
