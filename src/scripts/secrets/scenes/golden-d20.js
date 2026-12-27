// Winning the golden d20: somebody beat the high score on the home page's arcade. The
// screen goes dark, a faint golden light grows in the middle, and the d20 fades in with it.
// Then it introduces itself and hands over a cheat code, and flies to its corner
// (../smart-roll.js). Fetched when it is needed.
//
// Esc skips to the introduction, and closes that. Animations paused: all of it at once, still.

import { noteSecret } from '../../../lib/achievements.js';
import { freeCode } from '../../../lib/d20.js';
import { pickUp } from '../../../lib/inventory.js';
import { codeButton } from '../copy-code.js';
import { claimCheat, motionOff, screenBusy, screenTaken, tone } from '../fx.js';
import { d20Svg, placeD20 } from '../smart-roll.js';

const GROW_MS = 4600;

const CSS = `
.d20-scene.d20-scene {
	position: fixed; inset: 0; width: 100vw; height: 100vh; height: 100dvh; max-width: none; max-height: none; margin: 0; padding: 0;
	overflow: hidden auto; border: 0; outline: 0; background: none; color: #fff3a8; font: 20px/1.4 'Fira Mono', 'Courier New', monospace; text-align: center;
}
.d20-scene.d20-scene::backdrop { background: none; }
.d20-scene.d20-scene * { box-sizing: border-box; letter-spacing: normal; text-shadow: none; }
.d20-scene.d20-scene .d20-scene__dark { position: fixed; inset: 0; background: rgba(3, 2, 6, 0.94); }
.d20-scene.d20-scene .d20-scene__middle { position: relative; min-height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 28px; padding: 24px 16px; }
.d20-scene.d20-scene .d20-scene__die { position: relative; width: min(220px, 34vh); aspect-ratio: 1; color: #ffc928; }
.d20-scene.d20-scene .d20-scene__light {
	position: absolute; inset: -110%; border-radius: 50%; pointer-events: none;
	background: radial-gradient(circle, rgba(255, 226, 130, 0.6), rgba(255, 190, 40, 0.28) 28%, rgba(255, 170, 0, 0.09) 50%, transparent 68%);
}
.d20-scene.d20-scene :is(svg, svg *, p span) { color: inherit; }
.d20-scene.d20-scene svg { position: relative; display: block; width: 100%; height: 100%; stroke: currentColor; fill: currentColor; filter: drop-shadow(0 0 6px #ffb300) drop-shadow(0 0 22px rgba(255, 179, 0, 0.7)); }
.d20-scene.d20-scene .d20-scene__say { position: relative; width: min(34rem, 100%); }
.d20-scene.d20-scene .d20-scene__say[hidden] { display: none; }
.d20-scene.d20-scene h2 { width: auto; margin: 0 0 10px; padding: 0; color: #ffc928; font: 700 28px/1.2 'Fira Mono', 'Courier New', monospace; }
/* Focused only so that it is read out. */
.d20-scene.d20-scene h2:focus { outline: 0 !important; }
.d20-scene.d20-scene p { width: auto; max-width: none; margin: 0 0 12px; padding: 0; color: #fefefe; font: inherit; text-align: center; }
.d20-scene.d20-scene code { display: inline-block; padding: 2px 10px; color: #05050c; background: #ffc928; border-radius: 4px; font: 700 20px/1.4 'Fira Mono', monospace; overflow-wrap: anywhere; }
.d20-scene.d20-scene .d20-scene__take { margin-top: 6px; padding: 8px 20px; color: #ffc928; background: #05050c; border: 2px solid #ffc928; border-radius: 4px; font: inherit; cursor: pointer; }
.d20-scene.d20-scene .d20-scene__take:hover { color: #05050c; background: #ffc928; }
.d20-scene.d20-scene .d20-scene__take:focus-visible { outline: 2px solid #08f7fe !important; outline-offset: 3px; }
`;

/** Something else is going on: a game, an effect, an open box, terminal mode, another tab. */
const busy = () =>
	document.hidden || screenBusy() || screenTaken() || Boolean(document.querySelector('dialog[open], .container--interactive-cat:not([inert]), .type-box__pop:not([hidden])'));

/** @param {HTMLElement} [returnFocus] */
export async function goldenD20(returnFocus) {
	// It is theirs right away, also if they leave before the show.
	pickUp('d20');
	noteSecret('home-d20');
	/** @type {(() => void) | null} */
	let release = null;
	while (busy() || !(release = claimCheat({ quiet: true }))) await new Promise((ok) => setTimeout(ok, 400));
	show(release, returnFocus);
}

/** @param {() => void} release @param {HTMLElement} [returnFocus] */
function show(release, returnFocus) {
	const still = motionOff();
	const [code, what] = freeCode();
	const css = Object.assign(document.createElement('style'), { textContent: CSS });
	document.head.append(css);
	const scene = document.createElement('dialog');
	scene.className = 'd20-scene';
	scene.setAttribute('aria-labelledby', 'd20-scene-title');
	scene.innerHTML = `
		<div class="d20-scene__dark"></div>
		<div class="d20-scene__middle">
			<div class="d20-scene__die"><div class="d20-scene__light"></div>${d20Svg(true)}</div>
			<div class="d20-scene__say" hidden>
				<h2 id="d20-scene-title" tabindex="-1">You found the golden d20!</h2>
				<p>It remembers every Roll page you’ve been to. Click it, and it’ll take you back there.</p>
				<p>It also knows a cheat code, and this one’s on the house:</p>
				<p class="d20-scene__code"><code></code><br><span></span></p>
				<button type="button" class="d20-scene__take">Take the d20</button>
			</div>
		</div>`;
	const $ = (/** @type {string} */ s) => /** @type {HTMLElement} */ (scene.querySelector(s));
	const [dark, die, light, say] = ['.d20-scene__dark', '.d20-scene__die', '.d20-scene__light', '.d20-scene__say'].map($);
	const svg = /** @type {SVGElement} */ (scene.querySelector('svg'));
	$('code').append(codeButton(code));
	$('.d20-scene__code span').textContent = `(${what})`;
	document.body.append(scene);
	scene.showModal();

	let told = false;
	let leaving = false;
	/** @type {Animation[]} */
	let growing = [];
	let timer = 0;

	const tell = () => {
		if (told) return;
		told = true;
		clearTimeout(timer);
		for (const a of growing) a.finish();
		// The die moves up to make room for the words: smoothly.
		const before = die.getBoundingClientRect().top;
		say.hidden = false;
		const by = before - die.getBoundingClientRect().top;
		if (!still) {
			die.animate([{ transform: `translateY(${by}px)` }, { transform: 'none' }], { duration: 600, easing: 'ease-out' });
			say.animate([{ opacity: 0 }, { opacity: 0, offset: 0.4 }, { opacity: 1 }], { duration: 1100 });
			svg.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], { duration: 24000, iterations: Infinity });
			light.animate([{ opacity: 1 }, { opacity: 0.75 }], { duration: 2200, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' });
		}
		[523, 659, 784, 1047].forEach((freq, i) => tone({ freq, at: i * 0.12, dur: 0.5, type: 'triangle', vol: 0.1 }));
		// The heading, not the button: whoever is still hammering Enter would close it unread.
		$('h2').focus({ preventScroll: true });
	};

	let gone = false;
	const end = () => {
		if (gone) return;
		gone = true;
		clearTimeout(timer);
		if (scene.open) scene.close();
		scene.remove();
		css.remove();
		const btn = placeD20();
		btn.style.visibility = '';
		if (!still) {
			btn.classList.add('is-new');
			setTimeout(() => btn.classList.remove('is-new'), 3200);
		}
		returnFocus?.focus({ preventScroll: true });
		release();
	};

	const leave = () => {
		if (leaving) return;
		leaving = true;
		if (still) return end();
		const btn = placeD20();
		btn.style.visibility = 'hidden';
		const [from, to] = [die, btn].map((el) => el.getBoundingClientRect());
		const move = `translate(${to.left + to.width / 2 - from.left - from.width / 2}px, ${to.top + to.height / 2 - from.top - from.height / 2}px)`;
		const ms = 900;
		/** @type {KeyframeAnimationOptions} */
		const opts = { duration: ms, easing: 'ease-in-out', fill: 'forwards' };
		scene.style.overflow = 'hidden';
		say.animate([{ opacity: 1 }, { opacity: 0 }], { ...opts, duration: 250 });
		dark.animate([{ opacity: 1 }, { opacity: 0 }], opts);
		light.animate([{ opacity: 1 }, { opacity: 0 }], opts);
		die.animate([{ transform: 'none' }, { transform: `${move} scale(${34 / from.width})` }], opts);
		setTimeout(end, ms);
	};

	$('.d20-scene__take').addEventListener('click', leave);
	scene.addEventListener('cancel', (e) => {
		e.preventDefault();
		if (told) leave();
		else tell();
	});
	// Some browsers close it on a second Esc whatever the page says.
	scene.addEventListener('close', end);

	if (still) return tell();
	growing = [
		dark.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1400, fill: 'backwards' }),
		light.animate([{ opacity: 0, transform: 'scale(0.25)' }, { opacity: 0.35, transform: 'scale(0.5)', offset: 0.45 }, { opacity: 1, transform: 'none' }], { duration: GROW_MS - 700, delay: 700, fill: 'backwards', easing: 'ease-in' }),
		svg.animate([{ opacity: 0, transform: 'rotate(-150deg) scale(0.8)' }, { opacity: 1, transform: 'none' }], { duration: GROW_MS - 1500, delay: 1500, fill: 'backwards', easing: 'ease-out' }),
	];
	[131, 196, 262, 392].forEach((freq, i) => tone({ freq, at: 0.8 + i * 0.85, dur: 1.8, type: 'sine', vol: 0.09 }));
	timer = window.setTimeout(tell, GROW_MS);
}
