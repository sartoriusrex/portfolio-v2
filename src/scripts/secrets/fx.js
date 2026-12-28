// Shared bits for the site-wide secrets (cheat codes, ambient easter eggs,
// Clipford): one audio context, a toast, a full-screen pixel canvas, sprites.

export const Z = {
	effect: 2147483500, // under the Goat (2147483600) and the hadouken
	clip: 2147483400,
	scare: 2147483645,
};

export function motionOff() {
	return document.documentElement.classList.contains('motion-off');
}

/** True while something else owns the screen: a running game or the Goat. */
export function screenBusy() {
	return 'quiet' in document.documentElement.dataset || !!document.querySelector('.goat-layer');
}

// <html data-quiet> is shared: games set it while running, effects and Zeus
// while on screen. Each holder names itself; the attribute stays while anyone
// holds it, so one ending never clears another's. (Read it as before:
// 'quiet' in document.documentElement.dataset.)
const quietOwners = new Set();

/** Sets <html data-quiet> on behalf of owner (any string or object). */
export function holdQuiet(owner) {
	quietOwners.add(owner);
	document.documentElement.dataset.quiet = '';
}

/** Drops owner's hold; the attribute goes once nobody holds it. */
export function releaseQuiet(owner) {
	quietOwners.delete(owner);
	if (!quietOwners.size) delete document.documentElement.dataset.quiet;
}

/** holdQuiet(owner) when on, releaseQuiet(owner) when off. */
export function setQuiet(owner, on) {
	if (on) holdQuiet(owner);
	else releaseQuiet(owner);
}

// One cheat effect at a time, across cheats.js, classics.js and kombat.js.
let cheatHeld = false;

/**
 * Claims the screen for one cheat effect (it also counts in `effects`, so
 * ambient events hold off). Returns the release function, or null when
 * another cheat effect, the Goat or Zeus is on screen.
 * @param {{ quiet?: boolean }} [opts] quiet: also hold <html data-quiet>
 */
export function claimCheat(opts = {}) {
	if (cheatHeld || document.querySelector('.goat-layer, .zeus-layer')) return null;
	cheatHeld = true;
	const end = effects.start();
	const owner = {};
	if (opts.quiet) holdQuiet(owner);
	let done = false;
	return () => {
		if (done) return;
		done = true;
		cheatHeld = false;
		end();
		releaseQuiet(owner);
	};
}

// One effect at a time (cheats and ambient events share this).
let current = 0;
export const effects = {
	get running() {
		return current > 0;
	},
	start() {
		current += 1;
		let done = false;
		return () => {
			if (done) return;
			done = true;
			current -= 1;
		};
	},
};

// ---------------------------------------------------------------- audio

let ctx = null;
export function audio() {
	try {
		if (!ctx) {
			const Ctx = window.AudioContext || window.webkitAudioContext;
			ctx = new Ctx();
			const comp = ctx.createDynamicsCompressor();
			comp.connect(ctx.destination);
			ctx.out = comp;
		}
		if (ctx.state === 'suspended') ctx.resume().catch(() => {});
		return ctx;
	} catch {
		return null;
	}
}

/** A short beep. */
export function tone({ freq = 440, to, type = 'square', at = 0, dur = 0.12, vol = 0.15 } = {}) {
	const a = audio();
	if (!a) return;
	const t = a.currentTime + 0.02 + at;
	const o = a.createOscillator();
	const g = a.createGain();
	o.type = type;
	o.frequency.setValueAtTime(freq, t);
	if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
	g.gain.setValueAtTime(0.0001, t);
	g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
	g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
	o.connect(g).connect(a.out);
	o.start(t);
	o.stop(t + dur + 0.05);
}

/** Filtered noise: whooshes, rumbles, crackles. */
export function noise({ at = 0, dur = 1, vol = 0.3, type = 'lowpass', freq = 400, to, q = 1 } = {}) {
	const a = audio();
	if (!a) return;
	const t = a.currentTime + 0.02 + at;
	const buf = a.createBuffer(1, Math.ceil(a.sampleRate * dur), a.sampleRate);
	const d = buf.getChannelData(0);
	for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
	const src = a.createBufferSource();
	src.buffer = buf;
	const f = a.createBiquadFilter();
	f.type = type;
	f.Q.value = q;
	f.frequency.setValueAtTime(freq, t);
	if (to) f.frequency.exponentialRampToValueAtTime(to, t + dur);
	const g = a.createGain();
	g.gain.setValueAtTime(0.0001, t);
	g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.08, dur / 4));
	g.gain.setValueAtTime(vol, t + dur * 0.7);
	g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
	src.connect(f).connect(g).connect(a.out);
	src.start(t);
}

const files = {};
/** Plays a file from /public (e.g. '/sounds/goat.mp3'). */
export async function playFile(url, { rate = 1, vol = 1 } = {}) {
	const a = audio();
	if (!a) return;
	try {
		if (!files[url]) files[url] = fetch(url).then((r) => r.arrayBuffer()).then((b) => a.decodeAudioData(b));
		const buf = await files[url];
		const src = a.createBufferSource();
		src.buffer = buf;
		src.playbackRate.value = rate;
		const g = a.createGain();
		g.gain.value = vol;
		src.connect(g).connect(a.out);
		src.start();
	} catch {
		delete files[url];
	}
}

// ---------------------------------------------------------------- toast

let toastEl = null;
let toastTimer = 0;
let styled = false;

function injectStyles() {
	if (styled) return;
	styled = true;
	const css = document.createElement('style');
	css.textContent = `
.secret-toast {
	position: fixed; left: 50%; top: 16px; z-index: ${Z.effect + 1};
	box-sizing: border-box; width: max-content; max-width: min(calc(100vw - 32px), 640px); margin: 0; padding: 6px 14px;
	transform: translate(-50%, -150%); opacity: 0;
	background: #05050c; color: #fff700; border: 3px solid #ff3cf0;
	box-shadow: 4px 4px 0 #00ffff; font: 22px/1.1 'VT323', 'Fira Mono', monospace;
	letter-spacing: 0.04em; text-align: center; white-space: pre-line; pointer-events: none;
	transition: transform 200ms cubic-bezier(0.2, 1.5, 0.4, 1), opacity 150ms;
}
.secret-toast.on { transform: translate(-50%, 0); opacity: 1; }
html.motion-off .secret-toast { transition: none; }
.secret-layer { position: fixed; inset: 0; z-index: ${Z.effect}; pointer-events: none; overflow: hidden; }
.secret-layer canvas { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; }
`;
	document.head.append(css);
}

/**
 * Shows (or updates) the one toast. text: a string, or a node with markup. ms = 0 keeps it until the next call.
 * above: show it over the Goat and Zeus too (normally it sits under them).
 */
export function toast(text, ms = 2600, color, above = false) {
	injectStyles();
	if (!toastEl) {
		toastEl = document.createElement('p');
		toastEl.className = 'secret-toast';
		toastEl.setAttribute('role', 'status');
		toastEl.setAttribute('aria-live', 'polite');
		document.body.append(toastEl);
	}
	toastEl.replaceChildren(text);
	toastEl.style.color = color || '';
	toastEl.style.zIndex = above ? String(Z.scare + 1) : '';
	clearTimeout(toastTimer);
	requestAnimationFrame(() => toastEl?.classList.add('on'));
	if (ms) toastTimer = window.setTimeout(hideToast, ms);
}

/** For effects that are fetched when they are needed: that can fail. @param {unknown} error */
export function gotLost(error) {
	console.error(error);
	toast('That one got lost on the way here. Try again.');
}

/**
 * Points at the T box (type-box.js): it wiggles and glows. Animations paused: it only glows.
 * On the System alert desktop that is the icon, because the T itself is hidden there.
 */
export function nudgeT() {
	const t = [...document.querySelectorAll('.type-box__t, [data-type-box]')].find((el) => el instanceof HTMLElement && el.offsetWidth);
	if (!t) return;
	const glow = ['none', 'drop-shadow(0 0 5px #fff700) drop-shadow(0 0 16px #ff9500)'];
	if (motionOff()) return void t.animate({ filter: [glow[1], glow[1]] }, 3000);
	t.animate({ filter: [glow[0], glow[1], glow[1], glow[0]] }, 3000);
	t.animate({ transform: [0, -16, 14, -12, 10, -5, 0].map((deg) => `rotate(${deg}deg) scale(${deg ? 1.25 : 1})`) }, { duration: 750, iterations: 3 });
}

export function hideToast() {
	toastEl?.classList.remove('on');
}

// ---------------------------------------------------------------- canvas layer

/**
 * A full-screen, click-through canvas drawn at 1/scale resolution (so every
 * canvas pixel is a chunky screen pixel). Returns { layer, canvas, g, W, H, remove }.
 */
export function pixelLayer(scale = 4, z = Z.effect) {
	injectStyles();
	const layer = document.createElement('div');
	layer.className = 'secret-layer';
	layer.style.zIndex = String(z);
	layer.setAttribute('aria-hidden', 'true');
	const canvas = document.createElement('canvas');
	const W = (canvas.width = Math.ceil(innerWidth / scale));
	const H = (canvas.height = Math.ceil(innerHeight / scale));
	layer.append(canvas);
	document.body.append(layer);
	const g = canvas.getContext('2d');
	g.imageSmoothingEnabled = false;
	return { layer, canvas, g, W, H, remove: () => layer.remove() };
}

/**
 * rAF loop with a capped dt, so a hidden tab (rAF stops) resumes smoothly.
 * step(dt seconds, elapsed seconds) returns false to stop.
 */
export function loop(step) {
	let last = performance.now();
	let elapsed = 0;
	let stopped = false;
	const tick = (now) => {
		if (stopped) return;
		// rAF's timestamp can be slightly older than performance.now(): clamp at 0.
		const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
		last = now;
		elapsed += dt;
		if (step(dt, elapsed) === false) return;
		requestAnimationFrame(tick);
	};
	requestAnimationFrame(tick);
	return () => (stopped = true);
}

/** Stops an event cold: no default action, no other listeners. */
function swallow(e) {
	e.preventDefault();
	e.stopImmediatePropagation();
}

/**
 * Esc or a click (anywhere) ends an effect: calls finish(). Returns the undo
 * function (call it from finish).
 *
 * The Esc that ends the effect is used up (capture phase on window, before any
 * page or game listener), so it doesn't also pause a game or close something
 * else. The click is listened for from the next tick, so the keystroke or
 * click that started things doesn't count.
 *
 * swallowClicks: the effect covers the page (click-to-dismiss overlay), so the
 * dismissing click is used up too, including the click event that follows
 * the pointerdown. Leave it off for see-through effects where a click is
 * meant to reach the page as well (blacksheepwall: a click on a revealed
 * secret still sets it off).
 * @param {() => void} finish
 * @param {{ swallowClicks?: boolean }} [opts]
 */
export function dismissOn(finish, { swallowClicks = false } = {}) {
	const onKey = (e) => {
		if (e.key !== 'Escape') return;
		swallow(e);
		finish();
	};
	const onDown = (e) => {
		if (swallowClicks) {
			swallow(e);
			// preventDefault on pointerdown doesn't cancel the click that follows
			// (and a touch still makes one): eat that click too. On its own
			// clock, since finish() removes the listeners below right away.
			const stopEating = () => {
				clearTimeout(fallback);
				removeEventListener('click', swallow, true);
				removeEventListener('pointerup', onUp, true);
				removeEventListener('pointercancel', stopEating, true);
			};
			// The click comes right after pointerup: stop eating soon after.
			const onUp = () => setTimeout(stopEating, 50);
			const fallback = setTimeout(stopEating, 5000);
			addEventListener('click', swallow, { capture: true, once: true });
			addEventListener('pointerup', onUp, { capture: true, once: true });
			addEventListener('pointercancel', stopEating, { capture: true, once: true });
		}
		finish();
	};
	addEventListener('keydown', onKey, true);
	const t = setTimeout(() => addEventListener('pointerdown', onDown, true), 0);
	return () => {
		clearTimeout(t);
		removeEventListener('keydown', onKey, true);
		removeEventListener('pointerdown', onDown, true);
	};
}

/** Renders a pixel sprite (rows of chars, '.' = empty) to a small canvas. */
export function sprite(rows, colors) {
	const w = Math.max(...rows.map((r) => r.length));
	const c = document.createElement('canvas');
	c.width = w;
	c.height = rows.length;
	const g = c.getContext('2d');
	rows.forEach((row, y) =>
		[...row].forEach((ch, x) => {
			if (ch === '.' || ch === ' ' || !colors[ch]) return;
			g.fillStyle = colors[ch];
			g.fillRect(x, y, 1, 1);
		}),
	);
	return c;
}

/** The same sprite, mirrored left-right. */
export function flipped(src) {
	const c = document.createElement('canvas');
	c.width = src.width;
	c.height = src.height;
	const g = c.getContext('2d');
	g.translate(src.width, 0);
	g.scale(-1, 1);
	g.drawImage(src, 0, 0);
	return c;
}

export const rand = (a, b) => a + Math.random() * (b - a);

/** Terminal mode (terminal/) and the adventure (adventure/screen.js) have the keyboard and the touches to themselves: no codes. */
/** A box that has to be answered or closed first. */
export const boxOpen = () => Boolean(document.querySelector('dialog[open], .container--interactive-cat:not([inert]), .type-box__pop:not([hidden])'));

export const screenTaken = () => ['term-on', 'tale-on'].some((c) => document.documentElement.classList.contains(c));
