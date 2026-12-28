// The golden token: a few seconds after the visitor first does something on the home,
// about or contact page, it falls near the left or right edge, spins at the bottom for a
// few seconds and rolls away on its edge. Clicking it picks it up. At most once each time a
// page is opened. Whoever has tokens waits longer, see waitMs(). Clicking "Insert coin" calls it off (cancelToken).
// With ?token it falls right after that first click, key or scroll.
import { testing } from '../../lib/testing.js';
import { addToken, tokens } from '../../lib/knot/token.js';
import { effects, motionOff, screenBusy, toast, tone } from '../secrets/fx.js';

const WAIT_MS = 8000;
/** Twice as long for every token after the first: 8 s with none or one, 16 s with two, 32 s with three. */
const waitMs = () => (testing('token') !== null ? 150 : WAIT_MS * 2 ** Math.min(Math.max(tokens() - 1, 0), 16)); // a timer can't wait longer than 24 days
const STAY_MS = 7000;
const STAY_KEYS_MS = 20000; // somebody who uses the keyboard needs time to get there
const SPIN = 7; // radians per second
const ROLL_PX = 190; // pixels per second

// ---------------------------------------------------------------- the coin

export const N = 22; // canvas pixels
const PX = 2; // screen pixels per canvas pixel
const R = 9; // radius
const THICK = 6;
const TILT = 0.55; // how far it is turned while it rolls: the face and the edge both show

/** On the face: a rim, and a knot of two loops. x and y from -1 to 1. */
function engraved(x, y) {
	const d = Math.hypot(x, y);
	if (d > 0.7 && d < 0.84) return true;
	return [-0.24, 0.24].some((c) => Math.abs(Math.hypot(x - c, y * 0.85) - 0.27) < 0.09);
}

/**
 * Draws the coin.
 * @param {number} turn around its upright axis (spinning in place)
 * @param {number} roll like a wheel
 */
export function drawCoin(g, turn, roll) {
	const c = Math.cos(turn);
	const wide = Math.max(Math.abs(c), 0.02) * R;
	const near = Math.sign(c || 1) * Math.sin(turn) * (THICK / 2); // the middle of the face we see
	const [sin, cos] = [Math.sin(roll), Math.cos(roll)];
	g.clearRect(0, 0, N, N);
	for (let j = 0; j < N; j++) {
		for (let i = 0; i < N; i++) {
			const x = i + 0.5 - N / 2, y = j + 0.5 - N / 2;
			const half = Math.sqrt(Math.max(0, 1 - (y / R) ** 2)) * wide;
			if (Math.abs(y) > R) continue;
			let color = '';
			if (Math.abs(x - near) <= half) {
				const u = (x - near) / wide, v = y / R;
				const lit = u * 0.6 + v; // the light comes from the top left
				if (engraved(u * cos + v * sin, v * cos - u * sin)) color = lit < 0 ? '#a8640f' : '#8a4f0c';
				else color = Math.hypot(u, v) > 0.84 ? (lit < -0.2 ? '#fff6b0' : '#e8a51e') : lit < -0.55 ? '#ffe67a' : lit < 0.45 ? '#ffc928' : '#f0b020';
			} else if (x >= Math.min(near, -near) - half && x <= Math.max(near, -near) + half) {
				// The edge, with its ridges.
				const ridge = Math.floor((Math.asin(y / R) * Math.sign(near || 1) + roll) * 5) & 1;
				color = y < -R * 0.55 ? (ridge ? '#f0b83a' : '#c98a1c') : ridge ? '#c07a16' : '#8a4f0c';
			}
			if (!color) continue;
			g.fillStyle = color;
			g.fillRect(i, j, 1, 1);
		}
	}
}

// ---------------------------------------------------------------- falling

let keys = false;
let off = false;
let started = false;
let timer = 0;
/** @type {HTMLButtonElement | null} */
let coin = null;

function injectStyles() {
	const css = document.createElement('style');
	css.textContent = `
.knot-token.knot-token {
	position: fixed; left: var(--x); bottom: max(10px, env(safe-area-inset-bottom)); z-index: 2147483100;
	width: 48px; height: 48px; margin: 0; padding: 0; display: grid; place-items: center;
	background: none; border: 0; cursor: pointer; touch-action: manipulation;
	filter: drop-shadow(0 0 7px #ffc928);
}
.knot-token canvas { width: ${N * PX}px; height: ${N * PX}px; image-rendering: pixelated; }
.knot-token.knot-token:focus-visible { outline: 3px solid #00ffff; outline-offset: 2px; border-radius: 50%; }
`;
	document.head.append(css);
}

/** No token on this page anymore: takes it away, or stops it from coming. */
export function cancelToken() {
	off = true;
	clearTimeout(timer);
	coin?.remove();
	coin = null;
}

function drop() {
	if (off) return;
	// Not on top of a cheat, a game or the terminal: try again a little later.
	const root = document.documentElement;
	if (document.hidden || screenBusy() || effects.running || root.classList.contains('term-on') || document.querySelector('dialog[open], .container--interactive-cat:not([inert])')) {
		timer = window.setTimeout(drop, 3000);
		return;
	}
	injectStyles();
	const btn = (coin = document.createElement('button'));
	btn.type = 'button';
	btn.className = 'knot-token';
	btn.setAttribute('aria-label', 'A golden game token. Pick it up');
	const room = root.clientWidth;
	const dir = Math.random() < 0.5 ? -1 : 1;
	// Near an edge, but clear of the T box in the bottom left corner.
	const edge = Math.round(room * (0.05 + Math.random() * 0.06));
	btn.style.setProperty('--x', `${dir < 0 ? Math.max(76, edge) : room - 48 - Math.max(document.querySelector('.smart-roll') ? 68 : 16, edge)}px`);
	const canvas = document.createElement('canvas');
	canvas.width = canvas.height = N;
	const g = canvas.getContext('2d');
	btn.append(canvas);
	// Right after the focused element, so the next Tab gets there; a transformed
	// parent would trap position: fixed, and then it goes to the top of the page instead.
	const at = document.activeElement;
	if (keys && at instanceof HTMLElement && at !== document.body) at.after(btn);
	const box = btn.getBoundingClientRect();
	if (!box.width || Math.abs(box.bottom - innerHeight) > 80) document.body.prepend(btn);
	if (keys) toast('Something golden just fell down.', 3000);

	if (!motionOff()) {
		btn.animate(
			[
				{ transform: `translateY(-${innerHeight + 80}px)`, easing: 'cubic-bezier(0.5, 0, 0.9, 0.6)' },
				{ transform: 'none', offset: 0.6, easing: 'ease-out' },
				{ transform: 'translateY(-70px)', offset: 0.76, easing: 'ease-in' },
				{ transform: 'none', offset: 0.9, easing: 'ease-out' },
				{ transform: 'translateY(-16px)', offset: 0.95, easing: 'ease-in' },
				{ transform: 'none' },
			],
			{ duration: 1500 },
		);
	}

	// Spin in place, then stop at the tilt and roll off the nearest edge like a wheel.
	const leaveAt = performance.now() + (keys ? STAY_KEYS_MS : STAY_MS);
	const rest = dir * TILT;
	let turn = rest, gone = 0, rolling = false, last = performance.now();
	drawCoin(g, turn, 0);
	const step = (now) => {
		if (!btn.isConnected) return;
		const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
		last = now;
		const time = now > leaveAt && !btn.matches(':focus');
		if (motionOff()) {
			if (time) return btn.remove();
			drawCoin(g, rest, 0);
		} else if (rolling) {
			gone += ROLL_PX * dt;
			btn.style.transform = `translateX(${dir * gone}px)`;
			// Without slipping: one turn is one circumference.
			drawCoin(g, rest, (dir * gone) / (R * PX));
			if (gone > room) return btn.remove();
			const b = btn.getBoundingClientRect();
			if (b.right < 0 || b.left > room) return btn.remove();
		} else {
			const before = turn;
			turn += SPIN * dt;
			const full = Math.PI * 2;
			// Time to go: wait until it faces the right way, so nothing jumps.
			if (time && Math.floor((turn - rest) / full) > Math.floor((before - rest) / full)) [rolling, turn] = [true, rest];
			drawCoin(g, turn, 0);
		}
		requestAnimationFrame(step);
	};
	requestAnimationFrame(step);

	btn.addEventListener('click', () => {
		if (btn.dataset.taken) return;
		btn.dataset.taken = '1';
		addToken();
		tone({ freq: 988, dur: 0.09, vol: 0.12 });
		tone({ freq: 1319, at: 0.09, dur: 0.35, vol: 0.12 });
		const n = tokens();
		toast(n > 1 ? `You have ${n} golden tokens.` : 'You found a golden token. It must fit somewhere.', 4200);
		btn.remove();
	});
}

function start(e) {
	if (e.type === 'keydown') keys = true;
	else if (e.type === 'pointerdown') keys = false;
	if (started || off) return;
	started = true;
	timer = window.setTimeout(drop, waitMs());
}
/** Home, About and Contact call this. (The Critical Hit page only borrows the coin's picture.) */
export function dropToken() {
	for (const type of ['pointerdown', 'keydown', 'wheel', 'touchmove']) addEventListener(type, start, { passive: true, capture: true });
}
