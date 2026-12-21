// Zeus announces Deus Mode. Summon him when Deus Mode starts:
//
//   import { summonZeus } from '../scripts/secrets/zeus.js';
//   summonZeus({ onClose: () => input.focus() });
//
// The sky turns to storm, clouds roll in, lightning cracks across the screen
// (three flashes, never more than one per 800 ms), thunder roars (synthesized),
// and a pixel-art Zeus with a laurel crown and a thunderbolt descends on a
// cloud. "Behold!" or Esc closes it. With animations paused he simply stands
// there: no flashes, no movement, just a low rumble and the text.

import { audio, noise, tone, motionOff } from './fx.js';
import { deusPowers, deusRemainingMs, hiddenDeusPowers } from '../../lib/deus.js';

const Z_LAYER = 2147483600; // same layer as the Goat

// ---------------------------------------------------------------- pixel art

// Zeus is drawn with plain shapes on a tiny canvas, then every pixel is
// snapped to this palette and outlined, which turns it into pixel art.
const W = 70;
const H = 92;
const C = {
	white: '#fefefe',
	hair: '#dfe4f0',
	gray: '#a7aec6',
	shadow: '#6c7391',
	skin: '#f0b98d',
	skinDark: '#c7845d',
	eye: '#08f7fe',
	leaf: '#39c95a',
	leafDark: '#1d7a35',
	bolt: '#fff700',
	boltEdge: '#ff9500',
	gold: '#f5d300',
	goldDark: '#a77f00',
	mouth: '#4a1f2a',
	cloud: '#cfd4ee',
	cloudDark: '#7f86b8',
	ink: '#120a24',
};
const PALETTE = Object.values(C).map((hex) => [
	parseInt(hex.slice(1, 3), 16),
	parseInt(hex.slice(3, 5), 16),
	parseInt(hex.slice(5, 7), 16),
]);

function drawZeus(canvas) {
	canvas.width = W;
	canvas.height = H;
	const g = canvas.getContext('2d');
	if (!g) return;
	g.translate(3, 3);
	const fill = (color, fn) => {
		g.fillStyle = color;
		g.beginPath();
		fn();
		g.fill();
	};
	const ellipse = (x, y, rx, ry, rot = 0) => g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
	const poly = (pts) => {
		g.moveTo(pts[0][0], pts[0][1]);
		for (const [x, y] of pts.slice(1)) g.lineTo(x, y);
		g.closePath();
	};
	const line = (color, width, pts, cap = 'round') => {
		g.strokeStyle = color;
		g.lineWidth = width;
		g.lineCap = cap;
		g.lineJoin = 'round';
		g.beginPath();
		g.moveTo(pts[0][0], pts[0][1]);
		for (const [x, y] of pts.slice(1)) g.lineTo(x, y);
		g.stroke();
	};

	// Flowing hair behind everything.
	fill(C.hair, () => ellipse(29, 25, 14, 15));
	fill(C.hair, () => ellipse(17, 38, 6, 11, 0.2));
	fill(C.hair, () => ellipse(41, 38, 6, 11, -0.2));

	// Bare chest and shoulders.
	fill(C.skin, () => poly([[9, 52], [15, 45], [44, 45], [50, 52], [53, 86], [6, 86]]));
	line(C.skinDark, 1, [[33, 54], [38, 57], [44, 56]]);
	line(C.skinDark, 1, [[38, 62], [41, 66]]);

	// Toga over the left shoulder, gold trim along the edge, folds.
	fill(C.white, () => poly([[8, 50], [14, 45], [24, 45], [54, 78], [55, 86], [5, 86]]));
	fill(C.gray, () => poly([[6, 62], [10, 60], [16, 86], [8, 86]]));
	line(C.gray, 1, [[18, 56], [30, 86]]);
	line(C.gray, 1, [[26, 60], [38, 86]]);
	line(C.gold, 2, [[24, 45], [54, 79]], 'butt');

	// Left arm down, fist at the hip, gold bracelet.
	line(C.skin, 7, [[11, 52], [7, 66], [13, 75]]);
	line(C.gold, 2, [[9, 71], [14, 69]], 'butt');
	fill(C.skin, () => ellipse(14, 76, 4, 3.5));

	// The thunderbolt, held high.
	fill(C.boltEdge, () =>
		poly([[58, 0], [66, 0], [61, 10], [66, 10], [56, 24], [60, 24], [48, 42], [52, 27], [48, 27], [53, 13], [49, 13]]),
	);
	fill(C.bolt, () =>
		poly([[59, 1], [64, 1], [59, 11], [64, 11], [56, 22], [58, 23], [50, 38], [53, 26], [50, 26], [54, 12], [51, 12]]),
	);

	// Right arm raised, gold armband, fist around the bolt.
	line(C.skin, 7, [[46, 50], [53, 37]]);
	line(C.skin, 6, [[53, 37], [56, 24]]);
	line(C.gold, 2, [[47, 42], [53, 45]], 'butt');
	line(C.skinDark, 1, [[49, 46], [52, 39]]);
	fill(C.skin, () => ellipse(56, 21, 4.5, 4));
	line(C.skinDark, 1, [[53, 20], [59, 20]]);

	// Face.
	fill(C.skin, () => ellipse(29, 29, 8, 10));
	// Laurel crown: leaves along an arc over the head.
	for (let i = 0; i <= 10; i++) {
		const a = Math.PI * (1.08 + (0.84 * i) / 10);
		const x = 29 + Math.cos(a) * 12;
		const y = 27 + Math.sin(a) * 12;
		fill(i % 2 ? C.leafDark : C.leaf, () => ellipse(x, y, 3, 1.5, a + Math.PI / 2 + (i % 2 ? 0.5 : -0.5)));
	}
	fill(C.gold, () => ellipse(29, 15, 1.6, 1.6));

	// Stern brows, glowing eyes, nose.
	line(C.white, 2, [[22, 23], [27, 26]], 'butt');
	line(C.white, 2, [[31, 26], [36, 23]], 'butt');
	g.fillStyle = C.eye;
	g.fillRect(24, 27, 3, 1);
	g.fillRect(32, 27, 3, 1);
	line(C.skinDark, 1, [[29, 27], [29, 32], [27, 33]]);

	// The beard: big, white, curly.
	fill(C.white, () =>
		poly([[21, 30], [23, 34], [27, 36], [31, 36], [35, 34], [37, 30], [39, 34], [39, 44], [36, 53], [32, 60], [29, 62], [26, 60], [22, 53], [19, 44], [19, 34]]),
	);
	for (const [x, y] of [[21, 50], [25, 56], [29, 60], [33, 56], [37, 50]]) fill(C.white, () => ellipse(x, y, 3, 3));
	// A gray edge so the beard reads against the toga.
	line(C.gray, 1, [[20, 44], [20, 50], [23, 56], [27, 61], [29, 63], [31, 61], [35, 56], [38, 50], [38, 44]]);
	for (const [x, y] of [[23, 42], [29, 46], [35, 42], [26, 52], [32, 52], [29, 57]])
		line(C.gray, 1, [[x - 1, y], [x, y + 1], [x + 1, y]]);
	// Mustache and a stern mouth.
	fill(C.hair, () => ellipse(26, 35, 3.5, 1.5, 0.3));
	fill(C.hair, () => ellipse(32, 35, 3.5, 1.5, -0.3));
	g.fillStyle = C.mouth;
	g.fillRect(28, 37, 3, 1);

	// The cloud he rides.
	for (const [x, y, r] of [[4, 81, 8], [16, 79, 9], [30, 80, 10], [44, 78, 9], [57, 81, 8]])
		fill(C.cloudDark, () => ellipse(x, y + 3, r, r * 0.5));
	for (const x of [3, 15, 27, 39, 51, 61]) fill(C.cloudDark, () => ellipse(x, 85, 4, 2.5));
	for (const [x, y, r] of [[5, 80, 7], [17, 77, 8], [31, 79, 9], [44, 76, 8], [57, 80, 7]])
		fill(C.cloud, () => ellipse(x, y, r, r * 0.65));

	// Snap to the palette, then outline.
	const img = g.getImageData(0, 0, W, H);
	const d = img.data;
	const solid = new Uint8Array(W * H);
	for (let i = 0; i < W * H; i++) {
		const p = i * 4;
		if (d[p + 3] < 110) {
			d[p + 3] = 0;
			continue;
		}
		// Un-premultiply edge pixels before matching.
		const a = d[p + 3] / 255;
		const r = d[p] / a;
		const gg = d[p + 1] / a;
		const b = d[p + 2] / a;
		let best = 0;
		let bestD = Infinity;
		PALETTE.forEach(([pr, pg, pb], k) => {
			const dist = (pr - r) ** 2 + (pg - gg) ** 2 + (pb - b) ** 2;
			if (dist < bestD) {
				bestD = dist;
				best = k;
			}
		});
		[d[p], d[p + 1], d[p + 2]] = PALETTE[best];
		d[p + 3] = 255;
		solid[i] = 1;
	}
	const [ir, ig, ib] = PALETTE[PALETTE.length - 1];
	for (let y = 0; y < H; y++)
		for (let x = 0; x < W; x++) {
			const i = y * W + x;
			if (solid[i]) continue;
			const near =
				(x > 0 && solid[i - 1]) || (x < W - 1 && solid[i + 1]) || (y > 0 && solid[i - W]) || (y < H - 1 && solid[i + W]);
			if (near) {
				const p = i * 4;
				[d[p], d[p + 1], d[p + 2], d[p + 3]] = [ir, ig, ib, 255];
			}
		}
	g.putImageData(img, 0, 0);
}

// ---------------------------------------------------------------- sound

function thunder(at = 0, big = false) {
	if (!audio()) return;
	noise({ at, dur: 0.3, vol: big ? 0.9 : 0.6, type: 'highpass', freq: 2200, to: 400 });
	noise({ at: at + 0.04, dur: big ? 3.4 : 2.2, vol: big ? 1.2 : 0.8, type: 'lowpass', freq: 520, to: 50 });
	tone({ freq: 58, to: 28, type: 'sine', at, dur: big ? 3 : 2, vol: big ? 0.7 : 0.45 });
}

function fanfare(at = 0) {
	// A low brass-ish stab: D minor, then up to the major.
	for (const f of [73.4, 146.8, 220, 293.7]) tone({ freq: f, type: f < 100 ? 'sawtooth' : 'triangle', at, dur: 2.6, vol: 0.12 });
	for (const f of [185, 370]) tone({ freq: f, type: 'triangle', at: at + 0.45, dur: 2.2, vol: 0.09 });
}

// ---------------------------------------------------------------- styles

let styled = false;
function injectStyles() {
	if (styled) return;
	styled = true;
	const css = document.createElement('style');
	css.textContent = `
.zeus-layer { position: fixed; inset: 0; z-index: ${Z_LAYER}; overflow: hidden auto; overscroll-behavior: contain;
	font-family: 'VT323', 'Fira Mono', 'Courier New', monospace; color: #fefefe;
	background: radial-gradient(ellipse at 50% 30%, #2a1f5e 0%, #120a2e 55%, #05050c 100%);
	opacity: 0; transition: opacity 700ms ease-out; }
.zeus-layer.on { opacity: 1; }
.zeus-sky { position: fixed; inset: 0; overflow: hidden; pointer-events: none; }
.zeus-cloud { position: absolute; width: 70vmax; height: 30vmax; border-radius: 50%;
	background: radial-gradient(closest-side, rgba(70, 62, 110, 0.95), rgba(40, 34, 72, 0.75) 55%, rgba(20, 16, 40, 0) 100%);
	transition: transform 1600ms cubic-bezier(0.2, 0.8, 0.3, 1); }
.zeus-cloud.c1 { top: -14vmax; left: -22vmax; transform: translateX(-60vmax); }
.zeus-cloud.c2 { top: -16vmax; right: -24vmax; transform: translateX(60vmax); }
.zeus-cloud.c3 { top: -6vmax; left: 18vw; width: 60vmax; height: 18vmax; transform: translateY(-40vmax); transition-delay: 200ms; }
.zeus-cloud.c4 { bottom: -18vmax; left: -10vmax; width: 120vmax; opacity: 0.7; transform: translateY(30vmax); }
.zeus-layer.on .zeus-cloud { transform: none; }
.zeus-rain { position: absolute; inset: -20% 0 0; opacity: 0; transition: opacity 1200ms 400ms;
	background: repeating-linear-gradient(104deg, transparent 0 22px, rgba(170, 190, 255, 0.16) 22px 23px, transparent 23px 47px);
	animation: zeus-rain 420ms linear infinite; }
.zeus-layer.on .zeus-rain { opacity: 1; }
@keyframes zeus-rain { to { transform: translate(-6px, 47px); } }
.zeus-bolts { position: absolute; inset: 0; width: 100%; height: 100%; }
.zeus-bolts path { fill: none; stroke-linecap: round; stroke-linejoin: round; animation: zeus-bolt 520ms ease-out forwards; }
.zeus-bolts .glow { stroke: #b9a6ff; stroke-width: 10; opacity: 0.5; filter: blur(4px); }
.zeus-bolts .core { stroke: #ffffff; stroke-width: 3; }
.zeus-bolts .branch { stroke: #e9e2ff; stroke-width: 1.5; }
@keyframes zeus-bolt { 0%, 30% { opacity: 1; } 100% { opacity: 0; } }
.zeus-flash { position: absolute; inset: 0; background: #f4f1ff; opacity: 0; }
.zeus-flash.go { animation: zeus-flash 260ms ease-out; }
@keyframes zeus-flash { 0% { opacity: 0.85; } 100% { opacity: 0; } }
.zeus-stage { position: relative; min-height: 100%; box-sizing: border-box; display: flex; flex-direction: column;
	align-items: center; justify-content: center; padding: 16px 16px 24px; text-align: center; overflow-x: clip; }
.zeus-stage.shake { animation: zeus-shake 90ms linear 5; }
@keyframes zeus-shake { 0%, 100% { translate: 0 0; } 25% { translate: -7px 4px; } 50% { translate: 6px -5px; } 75% { translate: -4px -3px; } }
.zeus-figure { position: relative; transform: translateY(-120vh); transition: transform 1900ms cubic-bezier(0.22, 0.9, 0.3, 1); }
.zeus-figure.down { transform: none; }
.zeus-figure::before { content: ''; position: absolute; inset: -12% -30% 0; border-radius: 50%;
	background: radial-gradient(closest-side, rgba(255, 247, 0, 0.35), rgba(245, 211, 0, 0.12) 60%, transparent); }
.zeus-art { position: relative; display: block; height: clamp(150px, 42vh, 400px); width: auto; aspect-ratio: ${W} / ${H};
	image-rendering: pixelated; filter: drop-shadow(0 0 10px rgba(255, 247, 0, 0.45)); }
.zeus-title { margin: 0.1em 0 0; font-size: clamp(40px, 12.5vw, 128px); white-space: nowrap; line-height: 0.9; font-weight: 400; letter-spacing: 0.06em;
	color: #fff700; text-shadow: 0 0 6px #ff9500, 0 0 24px #f5d300, 0 0 60px rgba(255, 247, 0, 0.6), 4px 4px 0 #652ec7;
	opacity: 0; transform: scale(2.4); transition: opacity 300ms, transform 500ms cubic-bezier(0.2, 1.4, 0.4, 1); }
.zeus-title .bolt { color: #fefefe; text-shadow: 0 0 12px #08f7fe, 0 0 30px #08f7fe; }
.zeus-copy { opacity: 0; transform: translateY(10px); transition: opacity 500ms 250ms, transform 500ms 250ms; max-width: 40em; }
.zeus-layer.titled .zeus-title { opacity: 1; transform: none; }
.zeus-layer.titled .zeus-copy { opacity: 1; transform: none; }
.zeus-caption { margin: 0.3em 0 0; font-size: clamp(20px, 3.4vw, 30px); line-height: 1.1; color: #fefefe; }
.zeus-powers { display: flex; flex-wrap: wrap; justify-content: center; gap: 4px 14px; margin: 0.6em 0 0; padding: 0;
	list-style: none; font-size: clamp(17px, 2.4vw, 22px); color: #08f7fe; }
.zeus-powers li::before { content: '\\26A1 '; color: #fff700; }
.zeus-powers b { font-weight: 400; color: #fe53bb; }
.zeus-ok { margin-top: 0.8em; padding: 0.15em 1.1em; font: inherit; font-size: clamp(24px, 4vw, 34px); color: #05050c; cursor: pointer;
	background: linear-gradient(#fff700, #f5d300 60%, #ff9500); border: 2px solid #fefefe; border-radius: 4px;
	box-shadow: 0 0 18px rgba(255, 247, 0, 0.6), 4px 4px 0 #652ec7; }
.zeus-ok:hover { filter: brightness(1.1); }
.zeus-ok:focus-visible { outline: 3px solid #08f7fe; outline-offset: 3px; }
.zeus-layer.still, .zeus-layer.still * { transition: none !important; animation: none !important; }
.zeus-layer.still .zeus-rain, .zeus-layer.still .zeus-bolts, .zeus-layer.still .zeus-flash { display: none; }
`;
	document.head.append(css);
}

// ---------------------------------------------------------------- lightning

function boltPath(w, h) {
	let x = w * (0.1 + Math.random() * 0.8);
	let y = -10;
	const end = h * (0.55 + Math.random() * 0.4);
	const main = [[x, y]];
	const branches = [];
	while (y < end) {
		y += 18 + Math.random() * 34;
		x += (Math.random() - 0.5) * 80;
		main.push([x, y]);
		if (Math.random() < 0.28) {
			let bx = x;
			let by = y;
			const dir = Math.random() < 0.5 ? -1 : 1;
			const b = [[bx, by]];
			for (let k = 0; k < 3 + Math.random() * 3; k++) {
				by += 14 + Math.random() * 22;
				bx += dir * (8 + Math.random() * 26);
				b.push([bx, by]);
			}
			branches.push(b);
		}
	}
	const d = (pts) => 'M' + pts.map(([px, py]) => `${px.toFixed(1)} ${py.toFixed(1)}`).join('L');
	return { main: d(main), branches: branches.map(d) };
}

// ---------------------------------------------------------------- summon

let active = null;
let laterOnClose = [];

// Powers only for the games this visitor has found (no spoilers).
function zeusPowers() {
	const found = deusPowers();
	const hidden = hiddenDeusPowers();
	const items = found.map(({ game, power }) => `<li><b>${game}</b> ${power}</li>`);
	if (!found.length) items.push('<li>Roll the die to find the games.</li>');
	else if (hidden) items.push(`<li>${hidden} more game${hidden === 1 ? '' : 's'} to find</li>`);
	return items.join('');
}

// How long the godhood lasts, read from the running Deus Mode.
function grant() {
	const left = deusRemainingMs();
	if (!Number.isFinite(left)) return 'Zeus grants you godhood, with no end in sight.';
	const min = Math.max(1, Math.round(left / 60000));
	return `Zeus grants you ${min} minute${min === 1 ? '' : 's'} of godhood.`;
}

/**
 * @param {{ onClose?: () => void }} [opts]
 * @returns {() => void} closes the announcement
 */
export function summonZeus(opts = {}) {
	if (active) {
		// Already on screen: this caller's onClose runs when he leaves.
		if (opts.onClose) laterOnClose.push(opts.onClose);
		return active;
	}
	injectStyles();
	const still = motionOff();
	const previousFocus = document.activeElement;
	const root = document.documentElement;
	const wasQuiet = 'quiet' in root.dataset;
	root.dataset.quiet = '';

	const layer = document.createElement('div');
	layer.className = `zeus-layer${still ? ' still' : ''}`;
	layer.setAttribute('role', 'dialog');
	layer.setAttribute('aria-modal', 'true');
	layer.setAttribute('aria-labelledby', 'zeus-title');
	layer.setAttribute('aria-describedby', 'zeus-caption');
	layer.innerHTML = `
		<div class="zeus-sky" aria-hidden="true">
			<div class="zeus-cloud c1"></div><div class="zeus-cloud c2"></div><div class="zeus-cloud c3"></div><div class="zeus-cloud c4"></div>
			<div class="zeus-rain"></div>
			<svg class="zeus-bolts"></svg>
			<div class="zeus-flash"></div>
		</div>
		<div class="zeus-stage">
			<div class="zeus-figure">
				<canvas class="zeus-art" role="img" aria-label="Zeus: a bearded god with a laurel crown and glowing eyes, holding a thunderbolt high, riding a cloud"></canvas>
			</div>
			<h2 class="zeus-title" id="zeus-title"><span class="bolt" aria-hidden="true">⚡</span>DEUS MODE<span class="bolt" aria-hidden="true">⚡</span></h2>
			<div class="zeus-copy">
				<p class="zeus-caption" id="zeus-caption">${grant()} Infinite lives in every arcade game you find.</p>
				<ul class="zeus-powers" aria-label="Your powers">${zeusPowers()}</ul>
				<button type="button" class="zeus-ok">Behold!</button>
			</div>
		</div>`;
	document.body.append(layer);
	drawZeus(layer.querySelector('.zeus-art'));

	const stage = layer.querySelector('.zeus-stage');
	const figure = layer.querySelector('.zeus-figure');
	const svg = layer.querySelector('.zeus-bolts');
	const flash = layer.querySelector('.zeus-flash');
	const ok = layer.querySelector('.zeus-ok');
	const timers = [];
	const at = (ms, fn) => timers.push(setTimeout(fn, ms));

	const strike = (big) => {
		const w = innerWidth;
		const h = innerHeight;
		svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
		let html = '';
		for (let n = 0; n < (big ? 2 : 1); n++) {
			const { main, branches } = boltPath(w, h);
			html += `<path class="glow" d="${main}"/><path class="core" d="${main}"/>`;
			html += branches.map((b) => `<path class="branch" d="${b}"/>`).join('');
		}
		svg.innerHTML = html;
		// One flash per strike, strikes at least 800 ms apart (under 3 per second).
		flash.classList.remove('go');
		void flash.offsetWidth;
		flash.classList.add('go');
		thunder(0, big);
	};

	const reveal = () => {
		layer.classList.add('titled');
		ok.focus({ preventScroll: true });
	};

	const close = () => {
		timers.forEach(clearTimeout);
		document.removeEventListener('keydown', onKey, true);
		layer.remove();
		active = null;
		if (!wasQuiet) delete root.dataset.quiet;
		if (previousFocus instanceof HTMLElement) previousFocus.focus({ preventScroll: true });
		const queued = laterOnClose;
		laterOnClose = [];
		opts.onClose?.();
		queued.forEach((f) => f());
	};
	const onKey = (e) => {
		if (e.key === 'Escape') {
			e.preventDefault();
			e.stopPropagation();
			close();
		} else if (e.key === 'Tab') {
			// The button is the only stop.
			e.preventDefault();
			ok.focus();
		}
	};
	document.addEventListener('keydown', onKey, true);
	ok.addEventListener('click', close);

	if (still) {
		layer.classList.add('on');
		figure.classList.add('down');
		thunder(0, false);
		fanfare(0.2);
		reveal();
	} else {
		requestAnimationFrame(() => layer.classList.add('on'));
		at(700, () => strike(false));
		at(1000, () => figure.classList.add('down'));
		at(1700, () => strike(false));
		at(2850, () => {
			strike(true);
			fanfare(0.05);
			stage.classList.add('shake');
			layer.classList.add('titled');
		});
		at(3400, reveal);
	}
	// Focus lands inside right away, so keys don't leak to the page.
	ok.focus({ preventScroll: true });

	active = close;
	return close;
}
