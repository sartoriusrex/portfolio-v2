// The Goat. Summon him from anywhere: the screen dims, an ASCII goat head with
// flaming eyes descends to the middle, SCREAMS, and spits out a d20. Clicking
// the d20 rolls to another random page. Esc (or the small "stay" button)
// sends him away.
//
//   import { summonGoat } from '../scripts/roll/goat.js';
//   summonGoat({ from: 'my-slug', onClose: () => {} });
//
// With animations paused he simply appears, already in place, and doesn't
// shake the screen. The scream plays either way (it's a goat).

import dice from '../../images/dice.svg?raw';

// Markers, swapped for colored spans by goatHtml():
//   E  burning eye          1 2 3  flames rising from the eyes (three heights)
//   V  upper teeth          A  lower teeth          M  the dark of the open mouth
const GOAT = String.raw`
 __                                                          __
(  '.                                                      .'  )
 \   '.                                                  .'   /
  '.\  '-.                                            .-'  /.'
    '-.\  '-._                                    _.-'  /.-'
       '-.\.  '-.                              .-'  ./.-'
           '-.\. '.                          .' ./.-'
              '.\ \                          / /.'
                \  '.~~~~~~~~~~~~~~~~~~~~~~.'  /
 .~~~~~~~-.      '.    3  3          3  3    .'      .-~~~~~~~.
(  ~~~~~~~ '-.     |   2 3 2        2 3 2   |     .-' ~~~~~~~  )
 '-.~~~~~~~~~ '-._ |  12 1 1        1 1 21  | _.-' ~~~~~~~~~.-'
    '~~~~~~~~~~~--'| .(EEEE)        (EEEE). |'--~~~~~~~~~~~'
                   |  '----'        '----'  |
                   |                        |
                   |                        |
                    \        |    |        /
                     |       |    |       |
                     |       |    |       |
                     |   .--'      '--.   |
                     |  (  ()      ()  )  |
                      \  '-.        .-'  /
                       \.-'VVVVVVVVVV'-./
                       ( MMMMMMMMMMMMMM )
                        ( MMMMMMMMMMMM )
                         '-AAAAAAAAAA-'
                          \ '''''''' /
                           |\\\\////|
                           | \\\/// |
                            \ \\// /
                             \ \/ /
                              \  /
                               \/
`;

let active = null;
// onClose callbacks from summons that arrived while the Goat was already out:
// they still run when he leaves, so no page is left waiting forever.
let laterOnClose = [];

function motionOff() {
	return document.documentElement.classList.contains('motion-off');
}

let styled = false;
function injectStyles() {
	if (styled) return;
	styled = true;
	const css = document.createElement('style');
	css.textContent = `
.goat-layer { position: fixed; inset: 0; z-index: 2147483600; display: grid; place-items: center;
  background: rgba(0, 0, 0, 0); transition: background 600ms ease-out; overflow: hidden;
  font-family: 'Fira Mono', 'Courier New', monospace; }
.goat-layer.on { background: rgba(0, 0, 0, 0.9); }
.goat-stage { position: relative; display: flex; flex-direction: column; align-items: center; }
.goat-head { margin: 0; font-size: clamp(6px, min(2.2vw, 2.1vh), 17px); line-height: 1.05; color: #d9d2c5;
  text-shadow: 0 0 6px rgba(255, 149, 0, 0.45); white-space: pre;
  transform: translateY(-120vh); transition: transform 2200ms cubic-bezier(0.25, 0.9, 0.3, 1); }
.goat-layer.on .goat-head { transform: translateY(0); }
.goat-head .eye { color: #ff3b00; text-shadow: 0 0 6px #ff9500, 0 0 14px #ff3b00, 0 -6px 18px #fff700;
  animation: goat-flame 140ms steps(2) infinite; }
.goat-head .mouth { color: #fefefe; text-shadow: 0 0 4px #ff3cf0; }
.goat-head .throat { color: #3a0008; text-shadow: 0 0 10px #ff0030; }
.goat-head .flame { display: inline-block; font-weight: bold; animation: goat-lick 380ms ease-in-out infinite alternate; }
.goat-head .f1 { color: #ff3b00; text-shadow: 0 0 8px #ff3b00; }
.goat-head .f2 { color: #ff9500; text-shadow: 0 0 8px #ff9500; animation-delay: -120ms; }
.goat-head .f3 { color: #fff700; text-shadow: 0 0 10px #fff700; animation-delay: -250ms; animation-duration: 300ms; }
@keyframes goat-flame { 0% { color: #ff3b00; } 50% { color: #fff700; } }
@keyframes goat-lick { 0% { transform: translate(0, 0) scaleY(1); opacity: 1; } 100% { transform: translate(2px, -5px) scaleY(1.5); opacity: 0.55; } }
.goat-layer.scream .goat-head { animation: goat-shake 90ms linear 10; }
@keyframes goat-shake { 0%, 100% { translate: 0 0; } 25% { translate: -6px 3px; } 50% { translate: 5px -4px; } 75% { translate: -3px -2px; } }
.goat-die { display: block; width: 7rem; height: 7rem; margin-top: -1.5rem; color: #00ffff;
  opacity: 0; transform: translateY(-4rem) scale(0.1) rotate(0deg); pointer-events: none;
  transition: opacity 120ms, transform 700ms cubic-bezier(0.2, 1.5, 0.4, 1); }
.goat-layer.spit .goat-die { opacity: 1; pointer-events: auto; transform: translateY(0) scale(1) rotate(720deg); }
.goat-die svg { width: 100%; height: 100%; stroke: currentColor; filter: drop-shadow(0 0 10px #00ffff); }
.goat-die:hover, .goat-die:focus-visible { color: #fff700; outline: none; }
.goat-die:focus-visible svg { filter: drop-shadow(0 0 14px #fff700); }
.goat-caption { margin: 0.5rem 0 0; color: #ff9500; font-size: 1rem; opacity: 0; transition: opacity 400ms 300ms; text-align: center; }
.goat-layer.spit .goat-caption { opacity: 1; }
.goat-stay { margin-top: 0.75rem; padding: 0.2rem 0.7rem; border: 1px solid #555; border-radius: 4px; background: transparent;
  color: #888; font: inherit; font-size: 0.8rem; cursor: pointer; opacity: 0; transition: opacity 400ms 600ms; }
.goat-layer.spit .goat-stay { opacity: 1; }
.goat-stay:focus-visible { outline: 2px solid #fff700; outline-offset: 2px; }
.goat-layer.still .goat-head, .goat-layer.still .goat-die { transition: none; }
.goat-layer.still .goat-head .eye, .goat-layer.still .goat-head .flame { animation: none; }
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

async function scream() {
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
		for (const [rate, delay, gain] of [
			[0.82, 0, 0.9],
			[1.15, 0.05, 0.5],
		]) {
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
		o.frequency.linearRampToValueAtTime(380, now + 1.3);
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
		og.gain.setValueAtTime(0.5, now + 1);
		og.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);
		o.connect(band).connect(og).connect(shaper);
		o.start(now);
		vib.start(now);
		o.stop(now + 1.5);
		vib.stop(now + 1.5);
	} catch {}
}

// ---------------------------------------------------------------- summon

/**
 * @param {{ from?: string, caption?: string, onClose?: () => void }} [opts]
 * @returns {() => void} a function that sends the goat away
 */
export function summonGoat(opts = {}) {
	if (active) {
		if (opts.onClose) laterOnClose.push(opts.onClose);
		return active;
	}
	injectStyles();
	const from = opts.from ?? location.pathname.replace(/^\/|\.html$/g, '');
	const still = motionOff();
	const previousFocus = document.activeElement;

	const layer = document.createElement('div');
	layer.className = `goat-layer${still ? ' still' : ''}`;
	layer.setAttribute('role', 'dialog');
	layer.setAttribute('aria-modal', 'true');
	layer.setAttribute('aria-label', 'A screaming goat with flaming eyes spits out a twenty-sided die');
	const d20 = dice.replace(/<text[\s\S]*?<\/text>/, '').replace('<svg ', '<svg aria-hidden="true" focusable="false" ');
	layer.innerHTML = `
		<div class="goat-stage">
			<pre class="goat-head" aria-hidden="true">${goatHtml()}</pre>
			<a class="goat-die" href="/roll.html?from=${encodeURIComponent(from)}" aria-label="Roll the die: go to another random page">${d20}</a>
			<p class="goat-caption">${opts.caption ?? 'The Goat has spoken. Roll the die.'}</p>
			<button type="button" class="goat-stay">no thanks, I'll stay</button>
		</div>`;
	document.body.append(layer);

	const die = layer.querySelector('.goat-die');
	const stay = layer.querySelector('.goat-stay');
	const timers = [];

	const close = () => {
		timers.forEach(clearTimeout);
		document.removeEventListener('keydown', onKey, true);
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
			// Keep focus inside: die ↔ stay (only once they're visible).
			e.preventDefault();
			if (layer.classList.contains('spit')) (document.activeElement === die ? stay : die).focus();
		}
	};
	document.addEventListener('keydown', onKey, true);
	stay.addEventListener('click', close);

	const arrive = () => {
		layer.classList.add('scream');
		scream();
		timers.push(
			setTimeout(() => {
				layer.classList.add('spit');
				die.focus({ preventScroll: true });
			}, still ? 0 : 900),
		);
	};

	requestAnimationFrame(() => {
		layer.classList.add('on');
		if (still) arrive();
		else timers.push(setTimeout(arrive, 2100));
	});

	active = close;
	return close;
}
