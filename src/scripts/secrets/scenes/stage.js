// What the pixel-art scenes in this folder share: one runner (claims the
// screen, fits the canvas, Esc or a click ends it, one still frame when
// animations are paused) and a few drawing tools without anti-aliasing.

import { invulnerable } from '../../../lib/shield.js';
import { loseLife } from '../../../lib/lives.js';
import { claimCheat, dismissOn, hideToast, loop, motionOff, pixelLayer, toast } from '../fx.js';

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, k) => a + (b - a) * k;
/** 0..1: how far t is between a and b. */
export const span = (t, a, b) => clamp((t - a) / (b - a));
export const ease = (k) => k * k * (3 - 2 * k);

/**
 * Plays a scene. draw(g, t, api) paints the frame at t seconds, with (0, 0) in
 * the middle of the screen; api = { W, H, at, dt }. at(when, fn) runs fn once,
 * at that time (sounds, toasts); it does nothing in the still version.
 * @param {{ w: number, h: number, dur: number, still: number, stillMs?: number, say: string,
 *   credit?: string, draw: Function, onStill?: () => void, onEnd?: () => void }} o
 *   w, h: the part (in canvas pixels) that must fit the screen.
 *   still: the moment shown when animations are paused. say: for screen readers.
 *   credit: whose art this is; announced at the top when the scene ends.
 * @returns {boolean} false if something else has the screen
 */
export function play({ w, h, dur, still, stillMs = 4000, say, credit, draw, onStill, onEnd }) {
	const release = claimCheat({ quiet: true });
	if (!release) return false;
	// Half steps, so small screens don't lose too much.
	const { g, W, H, remove } = pixelLayer(clamp(Math.floor(Math.min(innerWidth / w, innerHeight / h) * 2) / 2, 1, 9));
	const cx = Math.round(W / 2);
	const cy = Math.round(H / 2);
	const voice = speakUp(say);
	const done = new Set();
	let now = 0;
	let ended = false;
	let stop = () => {};
	let timer = 0;
	const finish = () => {
		if (ended) return;
		ended = true;
		stop();
		clearTimeout(timer);
		undo();
		remove();
		voice.remove();
		hush();
		hideToast();
		if (credit) toast(credit, 4500, '#cfe4ff');
		release();
		onEnd?.();
	};
	const undo = dismissOn(finish, { swallowClicks: true });
	const frame = (t, api) => {
		g.setTransform(1, 0, 0, 1, 0, 0);
		g.globalAlpha = 1;
		g.clearRect(0, 0, W, H);
		g.setTransform(1, 0, 0, 1, cx, cy);
		draw(g, t, { W, H, ...api });
	};
	if (motionOff()) {
		frame(still, { dt: 0, at: () => {} });
		onStill?.();
		timer = window.setTimeout(finish, stillMs);
		return true;
	}
	const at = (when, fn) => {
		if (now < when || done.has(when)) return;
		done.add(when);
		fn();
	};
	stop = loop((dt, t) => {
		if (ended) return false;
		now = t;
		if (t > dur) {
			finish();
			return false;
		}
		frame(t, { dt, at });
	});
	return true;
}

/** A line only screen readers get. */
export function speakUp(text) {
	const p = document.createElement('p');
	p.setAttribute('role', 'status');
	p.style.cssText = 'position:fixed;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);margin:0;white-space:nowrap';
	document.body.append(p);
	requestAnimationFrame(() => (p.textContent = text));
	return p;
}

/** Covers the screen: a = 0..1. */
export function cover(g, { W, H }, a, color = '0,0,0') {
	g.fillStyle = `rgba(${color},${clamp(a)})`;
	g.fillRect(-W, -H, W * 2, H * 2);
}

/** A monster got you: says what happened to your lives. */
export function bite() {
	if (invulnerable()) return toast('What do we say to death? Not today. (No life lost.)', 3000, '#ff9be8');
	const hurt = loseLife();
	toast(hurt ? 'You lost a life.' : 'Your spare life took the hit.', 3000, '#ff8a8a');
}

// ---------------------------------------------------------------- a voice

/** Says a word out loud with the device's own voice, if it has one. */
export function shout(text, { pitch = 1, rate = 1 } = {}) {
	try {
		const u = new SpeechSynthesisUtterance(text);
		u.lang = 'en-US';
		u.pitch = pitch;
		u.rate = rate;
		speechSynthesis.speak(u);
	} catch {}
}
function hush() {
	try {
		speechSynthesis.cancel();
	} catch {}
}

// ---------------------------------------------------------------- drawing

export function rect(g, color, x, y, w = 1, h = 1) {
	g.fillStyle = color;
	g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
}

export function oval(g, color, cx, cy, rx, ry = rx) {
	g.fillStyle = color;
	for (let dy = -Math.floor(ry); dy <= ry; dy++) {
		const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (dy / (ry + 0.5)) ** 2)));
		g.fillRect(Math.round(cx) - w, Math.round(cy) + dy, w * 2 + 1, 1);
	}
}

/** A filled polygon: poly(g, color, [x, y, x, y, …]). */
export function poly(g, color, p) {
	g.fillStyle = color;
	const n = p.length / 2;
	let lo = Infinity;
	let hi = -Infinity;
	for (let i = 0; i < n; i++) {
		lo = Math.min(lo, p[i * 2 + 1]);
		hi = Math.max(hi, p[i * 2 + 1]);
	}
	for (let y = Math.floor(lo); y <= hi; y++) {
		const xs = [];
		for (let i = 0; i < n; i++) {
			const [x0, y0] = [p[i * 2], p[i * 2 + 1]];
			const j = (i + 1) % n;
			const [x1, y1] = [p[j * 2], p[j * 2 + 1]];
			const c = y + 0.5;
			if (y0 <= c !== y1 <= c) xs.push(x0 + ((c - y0) / (y1 - y0)) * (x1 - x0));
		}
		xs.sort((a, b) => a - b);
		for (let i = 0; i + 1 < xs.length; i += 2) {
			const a = Math.round(xs[i]);
			g.fillRect(a, y, Math.max(1, Math.round(xs[i + 1]) - a), 1);
		}
	}
}

/** A thick line through points: line(g, color, width, [x, y, x, y, …]). */
export function line(g, color, w, p) {
	for (let i = 0; i + 3 < p.length; i += 2) {
		const [x0, y0, x1, y1] = p.slice(i, i + 4);
		const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
		for (let k = 0; k <= n; k++) {
			const x = lerp(x0, x1, k / n);
			const y = lerp(y0, y1, k / n);
			if (w > 3) oval(g, color, x, y, (w - 1) / 2);
			else rect(g, color, x - (w - 1) / 2, y - (w - 1) / 2, w, w);
		}
	}
}

// Only the letters the scenes need, 5 x 7.
const FONT = {
	C: '01110100011000010000100001000101110',
	E: '11111100001000011110100001000011111',
	H: '10001100011000111111100011000110001',
	M: '10001110111010110101100011000110001',
	O: '01110100011000110001100011000101110',
	P: '11110100011000111110100001000010000',
	R: '11110100011000111110101001001010001',
	S: '01111100001000001110000010000111110',
	T: '11111001000010000100001000010000100',
	U: '10001100011000110001100011000101110',
	0: '01110100011001110101110011000101110',
	1: '00100011000010000100001000010001110',
	2: '01110100010000100110010001000011111',
	3: '11110000010000101110000010000111110',
	4: '00010001100101010010111110001000010',
	5: '11111100001111000001000011000101110',
	6: '01110100001000011110100011000101110',
	7: '11111000010001000100010000100001000',
	8: '01110100011000101110100011000101110',
	9: '01110100011000101111000010000101110',
};
export function letters(g, color, text, x, y, size = 1) {
	g.fillStyle = color;
	[...text].forEach((ch, i) =>
		[...(FONT[ch] ?? '')].forEach((bit, k) => {
			if (bit === '1') g.fillRect(Math.round(x + (i * 6 + (k % 5)) * size), Math.round(y + Math.floor(k / 5) * size), size, size);
		}),
	);
}

/** Draws once into its own small canvas, with (0, 0) at its middle. */
export function picture(w, h, draw) {
	const c = document.createElement('canvas');
	c.width = w;
	c.height = h;
	const g = c.getContext('2d');
	g.translate(w / 2, h / 2);
	draw(g);
	return c;
}
