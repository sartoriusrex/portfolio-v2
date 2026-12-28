// The Goat. Summon him from anywhere: the screen dims, an ASCII goat head (two
// thick ridged horns rising side by side from the crown and curling down into
// spirals beside his head, a glowing inverted pentagram on his forehead,
// flaming eyes, a goat's Y-shaped muzzle and a curled beard) descends to the
// middle, SCREAMS,
// and spits out a d20. Clicking
// the d20 rolls to another random page. Esc (or the small "stay" button)
// sends him away.
//
//   import { summonGoat } from '../scripts/roll/goat.js';
//   summonGoat({ from: 'my-slug', onClose: () => {} });
//
// He comes seldom: after a game only if it was won on hard (goat-time.js), after a page
// secret one time in three (maybeGoat).
//
// The entrance is always the same: the backdrop fades to almost-black first,
// then he descends from above the screen into place. With animations paused
// he doesn't move or shake: he fades in, in place, with the backdrop. The
// scream plays either way (it's a goat).
//
// He remembers: every appearance is counted in this browser
// (localStorage "secrets.goat"), and each sighting makes him angrier, up to
// rage 6: bigger flames, a longer scream, more shaking.

// Soda from Ye Olde Shoppe calms him down (goat-cans.js, lib/goat-pal.js). Once he's a friend he
// doesn't scream anymore: he nods, and hands over the die.

import { vault } from '../../lib/vault.js';
import dice from '../../images/dice.svg?raw';
import { goatAppears, MAX_RAGE } from '../../lib/goat-pal.js';
import { goatCans } from './goat-cans.js';
import { playFile } from '../secrets/fx.js';

// Markers, swapped for colored spans by goatHtml() (the pentagram is an SVG
// laid over the forehead, see PENTAGRAM):
//   E  burning eye          1 2 3  flames rising from the eyes (three heights)
//   V  upper teeth          A  lower teeth          M  the dark of the open mouth
const GOAT = String.raw`
         _..-----.._                        _..-----.._
      .-' |    /    '-.                  .-'    \    | '-.
    .'    |   /      / '.              .' \      \   |    '.
   /\     |   |    /     \            /     \    |   |     /\
  /  \    |  /    /       \          /       \    \  |    /  \
 /\   \   |  |  /          \        /          \  |  |   /   /\
|  \   .---.   /       _.-' |      | '-._       \   .---.   /  |
|   \.'  |  '.     _.-'      \    /      '-._     .'  |  './   |
|'-./  .--. / \_.-'          |    |          '-._/ \ .--.  \.-'|
|   | /    \   \       __..--'\  /'--..__       /   /    \ |   |
|---| |     |-- \__..--'      |  |      '--..__/ --|     | |---|
|   | \     |    \             \/             /    |     / |   |
 \   '.'    |\    \                          /    /|    '.'   /
  \  / '-.__. \    '.~~~~~~~~~~~~~~~~~~~~~~.'    / .__.-' \  /
   '.   |  \  .-.'.  3 3                3 3  .'.-.  /  |   .'
     '-.____.( ~ \ |2 3 2              2 3 2| / ~ ).____.-'
              \ ~ \|12 21              12 21|/ ~ /
               \ ~|(EEEEE)            (EEEEE)|~ /
               '.'|'-----'            '-----'|'.'
                  |                          |
                    \       |      |       /
                     |      |      |      |
                     |    .-'      '-.    |
                     |   (\\.      .//)   |
                     |    '.\\    //.'    |
                     |        \\//        |
                      \        ||        /
                       \.-'VVVV/\VVVV'-./
                       ( MMMMMMMMMMMMMM )
                        ( MMMMMMMMMMMM )
                         '-AAAAAAAAAA-'
                          \ '''''''' /
                           |\\\)(///|
                           | \\)(// |
                            \ \)(/ /
                             \ )( /
                              |  /
                             /  /
                            (  (  .
                             \  '' )
                              '-..'
`;

// Inverted pentagram (one point down) in a circle, drawn over the blank
// forehead between the eye flames. Sized and placed in em/ch so it scales with
// the ASCII: centered on column 32, rows 14 to 17 of the art.
const PENTAGRAM = `<svg class="goat-mark" viewBox="-50 -50 100 100" aria-hidden="true" focusable="false">
<circle r="45"/><path d="M0 45L-26.45 -36.41L42.8 13.91L-42.8 13.91L26.45 -36.41Z"/></svg>`;

let active = null;

const SIGHTINGS_KEY = 'secrets.goat';
const TALLY = [
	'',
	'Second sighting. He remembers you.',
	'Third sighting. He is not amused.',
	'Fourth sighting. The flames are growing.',
	'Fifth sighting. Why do you keep doing this?',
	'Sixth sighting. The Goat is furious.',
	'The Goat has reached maximum rage. Sighting #{n}.',
];

/** Count one more sighting; returns { count, rage, given, friend }. */
function sighting() {
	let count = 1;
	try {
		count = (Number(vault.getItem(SIGHTINGS_KEY)) || 0) + 1;
		vault.setItem(SIGHTINGS_KEY, String(count));
	} catch {}
	const { rage, given, friend } = goatAppears(count);
	return { count, rage, given, friend };
}

/** How often the Goat has appeared in this browser. */
export function goatSightings() {
	try {
		return Number(vault.getItem(SIGHTINGS_KEY)) || 0;
	} catch {
		return 0;
	}
}
// onClose callbacks from summons that arrived while the Goat was already out:
// they still run when he leaves, so no page is left waiting forever.
let laterOnClose = [];

function motionOff() {
	return document.documentElement.classList.contains('motion-off');
}

// Entrance timing (ms). The descent waits for the backdrop to be nearly dark.
const FADE_MS = 500;
const DESCENT_DELAY_MS = 450;
const DESCENT_MS = 2200;
const ARRIVE_MS = DESCENT_DELAY_MS + DESCENT_MS - 100; // scream as he lands

let styled = false;
function injectStyles() {
	if (styled) return;
	styled = true;
	const css = document.createElement('style');
	css.textContent = `
.goat-layer { position: fixed; inset: 0; z-index: 2147483600; display: grid; place-items: center;
  background: rgba(0, 0, 0, 0); transition: background ${FADE_MS}ms ease-out; overflow: hidden;
  font-family: 'Fira Mono', 'Courier New', monospace; }
.goat-layer.on { background: rgba(calc(var(--rage, 0) * 9), 0, 0, 0.9); }
.goat-stage { position: relative; display: flex; flex-direction: column; align-items: center; }
.goat-head { position: relative; margin: 0; font-size: clamp(6px, min(2.2vw, 1.62vh), 17px); line-height: 1.05; color: #d9d2c5;
  text-shadow: 0 0 6px rgba(255, 149, 0, 0.45); white-space: pre;
  transform: translateY(-120vh); transition: transform ${DESCENT_MS}ms cubic-bezier(0.25, 0.9, 0.3, 1) ${DESCENT_DELAY_MS}ms; }
.goat-layer.on .goat-head { transform: translateY(0); }
.goat-head .eye { color: #ff3b00; text-shadow: 0 0 calc(6px + var(--rage, 0) * 3px) #ff9500, 0 0 calc(14px + var(--rage, 0) * 5px) #ff3b00, 0 -6px calc(18px + var(--rage, 0) * 6px) #fff700;
  animation: goat-flame 140ms steps(2) infinite; }
.goat-mark { position: absolute; left: calc(32ch - 1.85em); top: 14.85em; width: 3.7em; height: 3.7em; overflow: visible;
  fill: none; stroke: #ff3b00; stroke-width: 5; stroke-linejoin: miter;
  filter: drop-shadow(0 0 calc(1px + var(--rage, 0) * 1px) #ff3b00) drop-shadow(0 0 calc(5px + var(--rage, 0) * 2px) rgba(255, 149, 0, 0.55));
  animation: goat-mark 2400ms ease-in-out infinite alternate; }
@keyframes goat-mark { 0% { opacity: 0.7; } 100% { opacity: 1; } }
.goat-head .mouth { color: #fefefe; text-shadow: 0 0 4px #ff3cf0; }
.goat-head .throat { color: #3a0008; text-shadow: 0 0 10px #ff0030; }
.goat-head .flame { display: inline-block; font-weight: bold; animation: goat-lick 380ms ease-in-out infinite alternate;
  scale: calc(1 + var(--rage, 0) * 0.22); transform-origin: 50% 100%; }
.goat-tally { margin: 0.25rem 0 0; color: #ff3b00; font-size: 0.8rem; opacity: 0; transition: opacity 400ms 500ms; text-align: center; }
.goat-layer.spit .goat-tally { opacity: 1; }
.goat-head .f1 { color: #ff3b00; text-shadow: 0 0 8px #ff3b00; }
.goat-head .f2 { color: #ff9500; text-shadow: 0 0 8px #ff9500; animation-delay: -120ms; }
.goat-head .f3 { color: #fff700; text-shadow: 0 0 10px #fff700; animation-delay: -250ms; animation-duration: 300ms; }
@keyframes goat-flame { 0% { color: #ff3b00; } 50% { color: #fff700; } }
@keyframes goat-lick { 0% { transform: translate(0, 0) scaleY(1); opacity: 1; } 100% { transform: translate(2px, -5px) scaleY(1.5); opacity: 0.55; } }
.goat-layer.scream .goat-head { animation: goat-shake 90ms linear calc(10 + var(--rage, 0) * 4); }
@keyframes goat-shake { 0%, 100% { translate: 0 0; } 25% { translate: -6px 3px; } 50% { translate: 5px -4px; } 75% { translate: -3px -2px; } }
.goat-die { display: block; width: 7rem; height: 7rem; margin-top: -0.25rem; color: #00ffff;
  opacity: 0; transform: translateY(-4rem) scale(0.1) rotate(0deg); pointer-events: none;
  transition: opacity 120ms, transform 700ms cubic-bezier(0.2, 1.5, 0.4, 1); }
.goat-layer.spit .goat-die { opacity: 1; pointer-events: auto; transform: translateY(0) scale(1) rotate(720deg); }
.goat-die svg { width: 100%; height: 100%; stroke: currentColor; filter: drop-shadow(0 0 10px #00ffff); }
.goat-die:hover, .goat-die:focus-visible { color: #fff700; outline: none; }
.goat-die:focus-visible svg { filter: drop-shadow(0 0 14px #fff700); }
.goat-caption { margin: 0.5rem 0 0; padding: 0 0.75rem; color: #ff9500; font-size: 1rem; opacity: 0; transition: opacity 400ms 300ms; text-align: center; }
.goat-layer.spit .goat-caption { opacity: 1; }
.goat-stay { margin-top: 0.75rem; padding: 0.2rem 0.7rem; border: 1px solid #555; border-radius: 4px; background: transparent;
  color: #888; font: inherit; font-size: 0.8rem; cursor: pointer; opacity: 0; transition: opacity 400ms 600ms; }
.goat-layer.spit .goat-stay { opacity: 1; }
.goat-stay:focus-visible { outline: 2px solid #fff700; outline-offset: 2px; }
.goat-cans { width: min(34rem, calc(100vw - 24px)); margin-top: 0.5rem; color: #8fe3c0; font-size: 0.9rem; text-align: center;
  opacity: 0; transition: opacity 400ms 500ms; pointer-events: none; }
.goat-layer.spit .goat-cans { opacity: 1; pointer-events: auto; }
.goat-layer.has-cans { place-items: safe center; overflow-y: auto; }
/* Smaller, so that he, the die, the cans and "stay" all fit. */
.has-cans .goat-head { font-size: clamp(5px, min(2.2vw, 1.12vh), 14px); }
.has-cans .goat-die { width: 5rem; height: 5rem; }
.has-cans .goat-stay { margin-top: 0.4rem; }
/* The T box sits where the first can is on phones. */
body:has(> .has-cans) .type-box { visibility: hidden; }
.goat-cans p { min-height: 2.6em; margin: 0 0 0.3rem; line-height: 1.3; }
.goat-cans__row { display: flex; gap: 6px; overflow-x: auto; padding: 3px; }
.goat-cans__row::before, .goat-cans__row::after { content: ''; margin: auto; }
.goat-cans__row[aria-busy] { opacity: 0.4; }
.goat-cans button { display: flex; flex: none; align-items: center; gap: 6px; min-height: 44px; padding: 2px 10px 2px 6px; border: 1px solid #8fe3c0;
  border-radius: 4px; background: #05050c; color: #fefefe; font: inherit; font-size: 0.8rem; cursor: pointer; }
.goat-cans button:hover { background: #12302a; }
.goat-cans button:focus-visible { outline: 2px solid #fff700; }
.goat-cans svg { width: 24px; height: 32px; }
.goat-sip { position: absolute; left: 32ch; top: 24.5em; width: 5.4em; height: 7.2em; transform: translate(-50%, -0.6em) rotate(160deg); }
.goat-sip svg { width: 100%; height: 100%; }
.goat-calm .goat-head .flame { visibility: hidden; }
.goat-friend .goat-head .flame { visibility: hidden; }
.goat-friend .goat-head .eye { color: #8fe3c0; text-shadow: 0 0 8px #2fa03c; animation: none; }
.goat-friend .goat-mark { stroke: #8fe3c0; filter: drop-shadow(0 0 4px #2fa03c); }
.goat-friend.scream .goat-head { animation: goat-nod 700ms ease-in-out 2; }
.goat-sad.scream .goat-head { animation: goat-no 1400ms ease-in-out 2; }
@keyframes goat-no { 25% { translate: -18px 0; } 75% { translate: 18px 0; } }
@keyframes goat-nod { 50% { translate: 0 22px; } }
.goat-layer.still.goat-friend .goat-head { animation: none; }
.goat-layer.still .goat-head { transform: none; opacity: 0; transition: opacity ${FADE_MS}ms ease-out; }
.goat-layer.still.on .goat-head { opacity: 1; }
.goat-layer.still .goat-die { transition: opacity 300ms; }
.goat-layer.reset, .goat-layer.reset * { transition: none !important; }
.goat-layer.still .goat-head .eye, .goat-layer.still .goat-head .flame, .goat-layer.still .goat-mark { animation: none; }
`;
	document.head.append(css);
}

function goatHtml() {
	const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
	const flame = { 1: ['(', 'f1'], 2: [')', 'f2'], 3: ["'", 'f3'] };
	return esc(GOAT.replace(/^\n/, ''))
		.replace(/E+/g, (m) => `<span class="eye">${'@'.repeat(m.length)}</span>`)
		.replace(/[123]/g, (d) => `<span class="flame ${flame[d][1]}">${flame[d][0]}</span>`)
		.replace(/V+/g, (m) => `<span class="mouth">${'V'.repeat(m.length)}</span>`)
		.replace(/A+/g, (m) => `<span class="mouth">${'^'.repeat(m.length)}</span>`)
		.replace(/M+/g, (m) => `<span class="throat">${'#'.repeat(m.length)}</span>`);
}

// ---------------------------------------------------------------- sound

let audioCtx = null;
let goatBuffer = null;

async function scream(rage = 0) {
	try {
		audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
		if (audioCtx.state === 'suspended') await audioCtx.resume();
		const ctx = audioCtx;
		const now = ctx.currentTime + 0.02;
		const out = ctx.createGain();
		out.gain.value = 1.4;
		const comp = ctx.createDynamicsCompressor();
		out.connect(comp).connect(ctx.destination);

		// Distortion makes a bleat into a scream.
		const shaper = ctx.createWaveShaper();
		const curve = new Float32Array(1024);
		for (let i = 0; i < curve.length; i++) {
			const x = (i / curve.length) * 2 - 1;
			curve[i] = Math.tanh(x * 6);
		}
		shaper.curve = curve;
		shaper.connect(out);

		if (!goatBuffer) {
			const res = await fetch('/sounds/goat.mp3');
			goatBuffer = await ctx.decodeAudioData(await res.arrayBuffer());
		}
		const extra = rage * 0.35; // seconds of extra scream per level of rage
		const bleats = [
			[0.82, 0, 0.9],
			[1.15, 0.05, 0.5],
		];
		for (let i = 1; i <= Math.ceil(rage / 2); i++) bleats.push([0.7 + 0.08 * i, i * 0.55, 0.7]);
		for (const [rate, delay, gain] of bleats) {
			const src = ctx.createBufferSource();
			src.buffer = goatBuffer;
			src.playbackRate.value = rate;
			const g = ctx.createGain();
			g.gain.value = gain;
			src.connect(g).connect(shaper);
			src.start(now + delay);
		}

		// A raw throat under it: a sawtooth "AAAAH" with a wobble.
		const o = ctx.createOscillator();
		o.type = 'sawtooth';
		o.frequency.setValueAtTime(420, now);
		o.frequency.linearRampToValueAtTime(560, now + 0.25);
		o.frequency.linearRampToValueAtTime(380, now + 1.3 + extra);
		const vib = ctx.createOscillator();
		vib.frequency.value = 9;
		const vibGain = ctx.createGain();
		vibGain.gain.value = 30;
		vib.connect(vibGain).connect(o.frequency);
		const band = ctx.createBiquadFilter();
		band.type = 'bandpass';
		band.frequency.value = 1100;
		band.Q.value = 1.5;
		const og = ctx.createGain();
		og.gain.setValueAtTime(0.0001, now);
		og.gain.exponentialRampToValueAtTime(0.5, now + 0.05);
		og.gain.setValueAtTime(0.5, now + 1 + extra);
		og.gain.exponentialRampToValueAtTime(0.0001, now + 1.4 + extra);
		o.connect(band).connect(og).connect(shaper);
		o.start(now);
		vib.start(now);
		o.stop(now + 1.5 + extra);
		vib.stop(now + 1.5 + extra);
	} catch {}
}

// ---------------------------------------------------------------- summon

/**
 * @param {{ from?: string, caption?: string, onClose?: () => void, caught?: { times: number, hours: number, spare: boolean } }} [opts]
 *   caught: somebody changed their saved progress (secrets/caught.js)
 * @returns {() => void} a function that sends the goat away
 */
export function summonGoat(opts = {}) {
	if (goatStaysAway()) {
		opts.onClose?.();
		return () => {};
	}
	if (active) return waitFor(opts.onClose);
	const { count, rage, given, friend } = sighting();
	if (opts.caught) {
		const { times, hours, spare } = opts.caught;
		const again = ['I saw what you did.', 'You did it AGAIN.', 'You just can’t stop, can you?'][Math.min(times, 3) - 1];
		return summonHead({
			...opts,
			// He promised a friend never to lose his temper again.
			caption: friend ? `“${again} I’m not angry. I’m just very disappointed.”` : `“${again} NOBODY TOUCHES THE SAVED PROGRESS.”`,
			label: friend ? 'A horned goat slowly shakes his head at you' : 'A screaming horned goat with flaming eyes has caught you cheating',
			head: goatHtml() + PENTAGRAM,
			sound: () => (friend ? playFile('/sounds/goat.mp3', { rate: 0.6, vol: 0.35 }) : scream(MAX_RAGE)),
			rage: friend ? 0 : MAX_RAGE,
			tally: `What you changed is gone, and ${spare ? 'so is your spare life' : `it costs you a life for ${hours === 1 ? 'an hour' : `${hours} hours`}`}.`,
			className: friend ? 'goat-friend goat-sad' : '',
		});
	}
	if (friend)
		return summonHead({
			...opts,
			caption: 'The Goat nods at you. He has a die for you.',
			label: 'A horned goat with calm eyes nods and hands you a twenty-sided die',
			head: goatHtml() + PENTAGRAM,
			sound: () => playFile('/sounds/goat.mp3', { rate: 0.8, vol: 0.35 }),
			className: 'goat-friend',
		});
	// Whoever has given him soda isn't a stranger: no more counting out loud.
	const angry = given ? 'He’s angry again, but he remembers the soda.' : TALLY[rage].replace('{n}', String(count));
	return summonHead({
		...opts,
		below: (layer) =>
			goatCans(layer, {
				calm(now, isFriend) {
					layer.style.setProperty('--rage', String(now));
					layer.classList.toggle('goat-calm', !now);
					layer.classList.toggle('goat-friend', isFriend);
					const tally = layer.querySelector('.goat-tally');
					if (tally) tally.textContent = now ? `Rage: ${now} of ${MAX_RAGE}` : 'Rage: none';
				},
			}),
		caption: opts.caption ?? 'The Goat has spoken. Roll the die.',
		label: 'A screaming horned goat with a pentagram on its forehead and flaming eyes spits out a twenty-sided die',
		head: goatHtml() + PENTAGRAM,
		sound: () => scream(rage),
		rage,
		tally: rage ? angry : '',
	});
}

/**
 * For the ends of page secrets: he only bothers one time in three. Otherwise the
 * page carries on as if he had come and gone (onClose).
 * @param {{ from?: string, caption?: string, onClose?: () => void }} [opts]
 */
export function maybeGoat(opts = {}) {
	if (goatComes()) summonGoat(opts);
	else opts.onClose?.();
}
/** The poop page is the alien Hunter's. The Goat never shows up there. */
export const goatStaysAway = () => location.pathname.includes('steaming-brown-almanac');
export const goatComes = () => Math.random() < 1 / 3;

/** Someone is already out: run onClose when they leave. */
function waitFor(onClose) {
	if (onClose) laterOnClose.push(onClose);
	return /** @type {() => void} */ (active);
}

/**
 * The entrance itself, shared with Mongo (mongo.js): the screen dims, an ASCII
 * head descends, makes its sound, and a d20 rolls out below it. One at a time.
 * The layer is always a .goat-layer, which is what the rest of the site checks
 * for "someone has the screen".
 * @param {{ head: string, label: string, caption: string, sound: () => void, from?: string,
 *   onClose?: () => void, className?: string, rage?: number, tally?: string,
 *   below?: (layer: HTMLElement) => HTMLElement | null }} opts  below: something between the caption and "stay"
 *   head and caption are HTML
 * @returns {() => void} a function that sends the head away
 */
export function summonHead(opts) {
	if (active) return waitFor(opts.onClose);
	injectStyles();
	const from = opts.from ?? location.pathname.replace(/^\/|\.html$/g, '');
	const still = motionOff();
	const previousFocus = document.activeElement;

	const layer = document.createElement('div');
	layer.className = `goat-layer${still ? ' still' : ''}${opts.className ? ` ${opts.className}` : ''}`;
	layer.style.setProperty('--rage', String(opts.rage ?? 0));
	layer.setAttribute('role', 'dialog');
	layer.setAttribute('aria-modal', 'true');
	layer.setAttribute('aria-label', opts.label);
	const d20 = dice.replace(/<text[\s\S]*?<\/text>/, '').replace('<svg ', '<svg aria-hidden="true" focusable="false" ');
	layer.innerHTML = `
		<div class="goat-stage">
			<pre class="goat-head" aria-hidden="true">${opts.head}</pre>
			<a class="goat-die" href="/roll.html?from=${encodeURIComponent(from)}" aria-label="Roll the die: go to another random page">${d20}</a>
			<p class="goat-caption">${opts.caption}</p>
			${opts.tally ? `<p class="goat-tally">${opts.tally}</p>` : ''}
			<button type="button" class="goat-stay">no thanks, I'll stay</button>
		</div>`;
	document.body.append(layer);

	const die = layer.querySelector('.goat-die');
	const stay = layer.querySelector('.goat-stay');
	const more = opts.below?.(layer);
	if (more) {
		stay.before(more);
		layer.classList.add('has-cans');
	}
	const timers = [];

	const close = () => {
		timers.forEach(clearTimeout);
		document.removeEventListener('keydown', onKey, true);
		document.removeEventListener('visibilitychange', onVisibility);
		removeEventListener('pagehide', close);
		layer.remove();
		active = null;
		if (previousFocus instanceof HTMLElement) previousFocus.focus({ preventScroll: true });
		opts.onClose?.();
		const later = laterOnClose;
		laterOnClose = [];
		later.forEach((fn) => fn());
	};
	const onKey = (e) => {
		if (e.key === 'Escape') {
			e.preventDefault();
			e.stopPropagation();
			close();
		} else if (e.key === 'Tab') {
			// Keep focus inside: the die, the cans, stay (only once they're visible).
			e.preventDefault();
			if (!layer.classList.contains('spit')) return;
			const all = /** @type {HTMLElement[]} */ ([...layer.querySelectorAll('.goat-stage a, .goat-stage button')]);
			all.at((all.indexOf(document.activeElement) + (e.shiftKey ? -1 : 1)) % all.length).focus();
		}
	};
	document.addEventListener('keydown', onKey, true);
	stay.addEventListener('click', close);

	let entering = false;
	let arrived = false;
	const arrive = () => {
		arrived = true;
		layer.classList.add('scream');
		opts.sound();
		timers.push(
			setTimeout(() => {
				layer.classList.add('spit');
				die.focus({ preventScroll: true });
			}, still ? 0 : 900),
		);
	};

	// The entrance. Two things used to break it:
	//  - The layer was appended and .on added in the next animation frame.
	//    rAF callbacks run BEFORE that frame's style pass, so unless something
	//    else happened to flush styles in between (a game loop, a toast, a
	//    focus change), the browser never saw the starting state (clear
	//    backdrop, head above the screen) and resolved the layer straight into
	//    the .on end state: no fade, no descent, the Goat simply "there".
	//    Fix: force a style/layout flush of the starting state, then add .on.
	//  - Summoned while the tab was hidden (a game-over timer firing after the
	//    visitor switched tabs) or hidden mid-descent, the transitions ran
	//    unseen, so the visitor came back to a Goat already in place. Fix:
	//    only start while visible; if hidden before he lands, snap back to the
	//    start and replay the whole entrance on return.
	const enter = () => {
		if (entering || !layer.isConnected || document.hidden) return;
		entering = true;
		void layer.offsetWidth; // commit the starting state
		layer.classList.add('on');
		timers.push(setTimeout(arrive, still ? FADE_MS : ARRIVE_MS));
	};
	const onVisibility = () => {
		if (!document.hidden) return enter();
		if (!entering || arrived) return;
		timers.forEach(clearTimeout);
		timers.length = 0;
		entering = false;
		layer.classList.add('reset');
		layer.classList.remove('on');
		void layer.offsetWidth;
		layer.classList.remove('reset');
	};
	document.addEventListener('visibilitychange', onVisibility);
	// Leaving the page (the die, a link, Back): take him with you, so a page
	// restored from the back/forward cache doesn't come back with a Goat
	// frozen mid-screen.
	addEventListener('pagehide', close);
	enter();

	active = close;
	return close;
}
