// The golden token: about 10 seconds after the visitor first does something on the home,
// about or contact page, it falls from the top, spins at the bottom for a few seconds and
// rolls away. Clicking it picks it up. At most once each time a page is opened.
// Test it with ?token (it falls after 1 second).
import { addToken, tokens } from '../../lib/knot/token.js';
import { effects, motionOff, screenBusy, sprite, toast, tone } from '../secrets/fx.js';

const WAIT_MS = new URLSearchParams(location.search).has('token') ? 1000 : 10000;
const STAY_MS = 7000;
const STAY_KEYS_MS = 20000; // somebody who uses the keyboard needs time to get there

const ART = [
	'.....dddddd.....',
	'...ddggggggdd...',
	'..dgglllllgggd..',
	'.dgllggggggggod.',
	'.dglgggkkgggood.',
	'dglggkkggkkggood',
	'dglgkggkkggkgood',
	'dgggkgkggkgkgood',
	'dgggkgkggkgkgood',
	'dgggkggkkggkgood',
	'dggggkkggkkggood',
	'.dgggggkkgggood.',
	'.dgggggggggoood.',
	'..dggggggooood..',
	'...ddoooooodd...',
	'.....dddddd.....',
];
const COLORS = { d: '#6a3d0a', g: '#ffc928', l: '#fff6b0', o: '#d88a18', k: '#8a4f0c' };

let keys = false;

function injectStyles() {
	const css = document.createElement('style');
	css.textContent = `
.knot-token.knot-token {
	position: fixed; left: var(--x); bottom: max(14px, env(safe-area-inset-bottom)); z-index: 2147483100;
	width: 64px; height: 64px; margin: 0; padding: 0; display: grid; place-items: center;
	background: none; border: 0; cursor: pointer; touch-action: manipulation;
	filter: drop-shadow(0 0 10px #ffc928);
}
.knot-token canvas { width: 56px; height: 56px; image-rendering: pixelated; animation: knot-spin 900ms steps(12) infinite; }
.knot-token.knot-token:focus-visible { outline: 3px solid #00ffff; outline-offset: 2px; border-radius: 50%; }
@keyframes knot-spin { 0%, 100% { transform: scaleX(1); } 25% { transform: scaleX(0.1); } 50% { transform: scaleX(-1); } 75% { transform: scaleX(-0.1); } }
html.motion-off .knot-token canvas { animation: none; }
`;
	document.head.append(css);
}

function drop() {
	// Not on top of a cheat, a game or the terminal: try again a little later.
	const root = document.documentElement;
	if (document.hidden || screenBusy() || effects.running || root.classList.contains('term-on') || document.querySelector('dialog[open], .container--interactive-cat:not([inert])')) {
		setTimeout(drop, 3000);
		return;
	}
	injectStyles();
	const still = motionOff();
	const btn = document.createElement('button');
	btn.type = 'button';
	btn.className = 'knot-token';
	btn.setAttribute('aria-label', 'A golden game token. Pick it up');
	btn.style.setProperty('--x', `${Math.round(innerWidth * (0.3 + Math.random() * 0.4)) - 32}px`);
	btn.append(sprite(ART, COLORS));
	// Right after the focused element, so the next Tab gets there; a transformed
	// parent would trap position: fixed, and then it goes to the top of the page instead.
	const at = document.activeElement;
	if (keys && at instanceof HTMLElement && at !== document.body) at.after(btn);
	const box = btn.getBoundingClientRect();
	if (!box.width || Math.abs(box.bottom - innerHeight) > 80) document.body.prepend(btn);
	if (keys) toast('Something golden just fell down.', 3000);

	const fall = innerHeight + 80;
	if (!still) {
		btn.animate(
			[
				{ transform: `translateY(-${fall}px)`, easing: 'cubic-bezier(0.5, 0, 0.9, 0.6)' },
				{ transform: 'none', offset: 0.6, easing: 'ease-out' },
				{ transform: 'translateY(-70px)', offset: 0.76, easing: 'ease-in' },
				{ transform: 'none', offset: 0.9, easing: 'ease-out' },
				{ transform: 'translateY(-16px)', offset: 0.95, easing: 'ease-in' },
				{ transform: 'none' },
			],
			{ duration: 1500 },
		);
	}

	let gone = false;
	const rollAway = () => {
		if (gone) return;
		if (btn.matches(':focus')) return void setTimeout(rollAway, 1500);
		gone = true;
		if (motionOff()) return btn.remove();
		btn.animate([{ transform: 'none' }, { transform: `translateX(${innerWidth}px) rotate(1080deg)` }], { duration: 1400, easing: 'ease-in', fill: 'forwards' }).finished.finally(() => btn.remove());
	};
	setTimeout(rollAway, keys ? STAY_KEYS_MS : STAY_MS);

	btn.addEventListener('click', () => {
		if (btn.dataset.taken) return;
		btn.dataset.taken = '1';
		gone = true;
		addToken();
		tone({ freq: 988, dur: 0.09, vol: 0.12 });
		tone({ freq: 1319, at: 0.09, dur: 0.35, vol: 0.12 });
		const n = tokens();
		toast(n > 1 ? `You have ${n} golden tokens.` : 'You found a golden token. It must fit somewhere.', 4200);
		btn.remove();
	});
}

let started = false;
function start(e) {
	if (e.type === 'keydown') keys = true;
	else if (e.type === 'pointerdown') keys = false;
	if (started) return;
	started = true;
	setTimeout(drop, WAIT_MS);
}
for (const type of ['pointerdown', 'keydown', 'wheel', 'touchmove']) addEventListener(type, start, { passive: true, capture: true });
