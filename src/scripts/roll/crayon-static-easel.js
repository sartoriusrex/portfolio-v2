// Pixel Smudge: a small retro paint program on a 480 × 320 canvas.
//
// Everything is drawn by hand into one ImageData buffer, pixel by pixel and
// without antialiasing, so the paint bucket always fills clean edges. Undo
// keeps whole snapshots (40 of them, ~600 KB each). The drawing is saved to
// localStorage as a PNG data URL a moment after each change.

import { summonGoat } from './goat.js';
import { holdQuiet, releaseQuiet } from '../secrets/fx.js';
import { noteSecret } from '../../lib/achievements.js';
import { copyText } from './share.js';

const SLUG = 'crayon-static-easel';
const NAME = 'Pixel Smudge';
const STORE = `${SLUG}.drawing`;
const W = 480;
const H = 320;
const HISTORY = 40;

const $ = (id) => document.getElementById(id);
const canvas = /** @type {HTMLCanvasElement} */ ($('ps-canvas'));
const ctx = canvas.getContext('2d', { willReadFrequently: true });
const stageWrap = $('ps-stagewrap');
const textInput = /** @type {HTMLInputElement} */ ($('ps-textinput'));
const optionsBox = $('ps-options');
const hintEl = $('ps-hint');
const xyEl = $('ps-xy');
const live = $('ps-live');
const shareBtn = /** @type {HTMLButtonElement} */ ($('ps-share'));

const img = ctx.createImageData(W, H);
const px = new Uint32Array(img.data.buffer);

// ------------------------------------------------------------------ colors

/** '#RRGGBB' → 0xAABBGGRR, the byte order of ImageData on every real device. */
function toU32(hex) {
	const n = parseInt(hex.slice(1), 16);
	return ((255 << 24) | ((n & 0xff) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
}

function toHex(u) {
	const r = u & 0xff;
	const g = (u >> 8) & 0xff;
	const b = (u >> 16) & 0xff;
	return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0').toUpperCase()}`;
}

const swatches = /** @type {HTMLButtonElement[]} */ ([...document.querySelectorAll('.ps-swatch')]);
const colorName = (hex) => swatches.find((s) => s.dataset.color === hex)?.dataset.name ?? hex;

const colors = { primary: '#000000', secondary: '#FFFFFF' };

function renderColors() {
	$('ps-well-primary').style.background = colors.primary;
	$('ps-well-secondary').style.background = colors.secondary;
	$('ps-current').setAttribute(
		'aria-label',
		`Primary color: ${colorName(colors.primary)}. Secondary color: ${colorName(colors.secondary)}.`,
	);
	for (const s of swatches) s.setAttribute('aria-pressed', String(s.dataset.color === colors.primary));
}

function setColor(which, hex) {
	colors[which] = hex;
	renderColors();
}

// ------------------------------------------------------------------ status

function say(msg) {
	live.textContent = '';
	// A fresh node each time, so repeating the same words is announced again.
	requestAnimationFrame(() => (live.textContent = msg));
}

// ------------------------------------------------------------------ pixels

let dirty = false;
function flush() {
	if (dirty) return;
	dirty = true;
	requestAnimationFrame(() => {
		dirty = false;
		ctx.putImageData(img, 0, 0);
	});
}

function plot(x, y, c) {
	if (x >= 0 && y >= 0 && x < W && y < H) px[y * W + x] = c;
}

function hspan(x0, x1, y, c) {
	if (y < 0 || y >= H) return;
	const a = Math.max(0, x0);
	const b = Math.min(W - 1, x1);
	if (a <= b) px.fill(c, y * W + a, y * W + b + 1);
}

function disc(cx, cy, r, c) {
	if (r <= 0) return plot(cx, cy, c);
	for (let dy = -r; dy <= r; dy++) {
		const hw = Math.floor(Math.sqrt(r * r + r - dy * dy));
		hspan(cx - hw, cx + hw, cy + dy, c);
	}
}

function square(cx, cy, size, c) {
	const h = Math.floor(size / 2);
	for (let y = cy - h; y < cy - h + size; y++) hspan(cx - h, cx - h + size - 1, y, c);
}

/** Bresenham: calls stamp(x, y) for every pixel from (x0, y0) to (x1, y1). */
function walk(x0, y0, x1, y1, stamp) {
	const dx = Math.abs(x1 - x0);
	const dy = -Math.abs(y1 - y0);
	const sx = x0 < x1 ? 1 : -1;
	const sy = y0 < y1 ? 1 : -1;
	let err = dx + dy;
	for (;;) {
		stamp(x0, y0);
		if (x0 === x1 && y0 === y1) return;
		const e2 = 2 * err;
		if (e2 >= dy) {
			err += dy;
			x0 += sx;
		}
		if (e2 <= dx) {
			err += dx;
			y0 += sy;
		}
	}
}

function rect(x0, y0, x1, y1, c, filled) {
	const [l, r] = x0 < x1 ? [x0, x1] : [x1, x0];
	const [t, b] = y0 < y1 ? [y0, y1] : [y1, y0];
	if (filled) {
		for (let y = t; y <= b; y++) hspan(l, r, y, c);
		return;
	}
	hspan(l, r, t, c);
	hspan(l, r, b, c);
	for (let y = t + 1; y < b; y++) {
		plot(l, y, c);
		plot(r, y, c);
	}
}

/** Ellipse inside the box: filled, or its one-pixel outline. */
function ellipse(x0, y0, x1, y1, c, filled) {
	const l = Math.min(x0, x1);
	const t = Math.min(y0, y1);
	const w = Math.abs(x1 - x0) + 1;
	const h = Math.abs(y1 - y0) + 1;
	const cx = w / 2;
	const cy = h / 2;
	// Which pixels of the box are inside, row by row.
	const inside = new Uint8Array(w * h);
	for (let y = 0; y < h; y++) {
		const t2 = (y + 0.5 - cy) / cy;
		const hw = cx * Math.sqrt(Math.max(0, 1 - t2 * t2));
		let a = Math.round(cx - hw);
		let b = Math.round(cx + hw) - 1;
		if (b < a) a = b = Math.floor(cx);
		for (let x = a; x <= b; x++) inside[y * w + x] = 1;
	}
	const at = (x, y) => x >= 0 && y >= 0 && x < w && y < h && inside[y * w + x] === 1;
	for (let y = 0; y < h; y++) {
		for (let x = 0; x < w; x++) {
			if (!at(x, y)) continue;
			if (filled || !at(x - 1, y) || !at(x + 1, y) || !at(x, y - 1) || !at(x, y + 1)) plot(l + x, t + y, c);
		}
	}
}

/**
 * Scanline flood fill. Pixels within a small distance of the clicked color
 * count as the same color, so slightly-off pixels (from an old PNG, say) don't
 * leave speckles behind.
 */
function floodFill(sx, sy, c) {
	const target = px[sy * W + sx];
	if (target === c) return false;
	const tr = target & 0xff;
	const tg = (target >> 8) & 0xff;
	const tb = (target >> 16) & 0xff;
	const TOL = 24;
	const seen = new Uint8Array(W * H);
	const match = (i) => {
		if (seen[i]) return false;
		const p = px[i];
		return (
			Math.abs((p & 0xff) - tr) <= TOL &&
			Math.abs(((p >> 8) & 0xff) - tg) <= TOL &&
			Math.abs(((p >> 16) & 0xff) - tb) <= TOL
		);
	};
	const stack = [sx, sy];
	while (stack.length) {
		const y = stack.pop();
		let x = stack.pop();
		let i = y * W + x;
		if (!match(i)) continue;
		while (x > 0 && match(i - 1)) {
			x--;
			i--;
		}
		let up = false;
		let down = false;
		for (; x < W && match(i); x++, i++) {
			px[i] = c;
			seen[i] = 1;
			if (y > 0) {
				const m = match(i - W);
				if (m && !up) stack.push(x, y - 1);
				up = m;
			}
			if (y < H - 1) {
				const m = match(i + W);
				if (m && !down) stack.push(x, y + 1);
				down = m;
			}
		}
	}
	return true;
}

function spray(cx, cy, radius, c, dots) {
	for (let n = 0; n < dots; n++) {
		const a = Math.random() * Math.PI * 2;
		const r = Math.sqrt(Math.random()) * radius;
		plot(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), c);
	}
}

// ------------------------------------------------------------------ history

const undoStack = [];
const redoStack = [];

function remember() {
	touched = true;
	undoStack.push(px.slice());
	if (undoStack.length > HISTORY) undoStack.shift();
	redoStack.length = 0;
	renderHistory();
}

function step(from, to, word) {
	if (!from.length) return;
	to.push(px.slice());
	px.set(from.pop());
	flush();
	save();
	renderHistory();
	say(word);
}

const undo = () => step(undoStack, redoStack, 'Undone.');
const redo = () => step(redoStack, undoStack, 'Redone.');

function renderHistory() {
	$('ps-undo').setAttribute('aria-disabled', String(!undoStack.length));
	$('ps-redo').setAttribute('aria-disabled', String(!redoStack.length));
}

// ------------------------------------------------------------------ saving

let saveTimer = 0;
function save() {
	clearTimeout(saveTimer);
	saveTimer = setTimeout(() => {
		saveTimer = 0;
		try {
			ctx.putImageData(img, 0, 0);
			localStorage.setItem(STORE, canvas.toDataURL('image/png'));
		} catch {
			// Storage full or blocked: the drawing just won't survive a reload.
		}
	}, 600);
}
// Leaving within those 600 ms: save right now instead.
function saveNow() {
	if (!saveTimer) return;
	clearTimeout(saveTimer);
	saveTimer = 0;
	try {
		ctx.putImageData(img, 0, 0);
		localStorage.setItem(STORE, canvas.toDataURL('image/png'));
	} catch {}
}
addEventListener('pagehide', saveNow);
document.addEventListener('visibilitychange', () => {
	if (document.hidden) saveNow();
});

function blank() {
	px.fill(toU32('#FFFFFF'));
	flush();
}

// Set by any edit and by New, so a late-loading saved picture never wins.
let touched = false;

function load() {
	blank();
	let saved = null;
	try {
		saved = localStorage.getItem(STORE);
	} catch {}
	if (!saved || !saved.startsWith('data:image/png')) return;
	const pic = new Image();
	pic.onload = () => {
		// Someone was quicker than the image (drew, or pressed New): keep theirs.
		if (touched) return;
		ctx.drawImage(pic, 0, 0);
		img.data.set(ctx.getImageData(0, 0, W, H).data);
		// Fully opaque, always (an old save could have had transparent bits).
		for (let i = 0; i < px.length; i++) px[i] |= 0xff000000;
		flush();
	};
	pic.src = saved;
}

// ------------------------------------------------------------------ tools

const OPTIONS = {
	brush: { key: 'brushSize', items: [['1', 'Small'], ['2', 'Medium'], ['4', 'Large']] },
	eraser: { key: 'eraserSize', items: [['4', 'Small'], ['8', 'Medium'], ['16', 'Large']] },
	spray: { key: 'spraySize', items: [['6', 'Small'], ['10', 'Medium'], ['16', 'Large']] },
	rect: { key: 'shapeFill', items: [['outline', 'Outline'], ['filled', 'Filled']] },
	ellipse: { key: 'shapeFill', items: [['outline', 'Outline'], ['filled', 'Filled']] },
	text: { key: 'textSize', items: [['16', 'Small'], ['24', 'Medium'], ['40', 'Large']] },
};
const settings = { brushSize: '2', eraserSize: '8', spraySize: '10', shapeFill: 'outline', textSize: '24' };

const toolButtons = /** @type {HTMLButtonElement[]} */ ([...document.querySelectorAll('.ps-tool')]);
let tool = 'pencil';
let lastTool = 'pencil';

function selectTool(id) {
	commitText();
	if (id !== 'picker') lastTool = id;
	tool = id;
	for (const b of toolButtons) b.setAttribute('aria-pressed', String(b.dataset.tool === id));
	const btn = toolButtons.find((b) => b.dataset.tool === id);
	hintEl.textContent = btn?.dataset.hint ?? '';
	renderOptions();
}

function renderOptions() {
	optionsBox.replaceChildren();
	const opt = OPTIONS[tool];
	if (!opt) return;
	for (const [value, label] of opt.items) {
		const b = document.createElement('button');
		b.type = 'button';
		b.dataset.value = value;
		b.setAttribute('aria-pressed', String(settings[opt.key] === value));
		b.setAttribute('aria-label', `${label} ${tool === 'rect' || tool === 'ellipse' ? 'shape' : 'size'}`);
		b.title = b.getAttribute('aria-label');
		b.append(optionIcon(opt.key, value));
		b.addEventListener('click', () => {
			settings[opt.key] = value;
			for (const o of optionsBox.children) o.setAttribute('aria-pressed', String(o === b));
		});
		optionsBox.append(b);
	}
}

function optionIcon(key, value) {
	const s = document.createElement('span');
	s.setAttribute('aria-hidden', 'true');
	s.className = 'ps-dot';
	if (key === 'shapeFill') {
		s.classList.add('ps-dot--square');
		s.style.cssText =
			value === 'filled' ? 'width:22px;height:12px' : 'width:22px;height:12px;background:none;border:2px solid #120c18';
		return s;
	}
	if (key === 'textSize') {
		s.className = '';
		s.textContent = 'A';
		s.style.cssText = `font:${Math.round(Number(value) / 2)}px/1 VT323, monospace`;
		return s;
	}
	const size = key === 'brushSize' ? Number(value) * 2 + 1 : key === 'eraserSize' ? Number(value) / 1.5 + 2 : Number(value);
	s.style.width = s.style.height = `${Math.round(size)}px`;
	if (key === 'eraserSize') s.classList.add('ps-dot--square');
	return s;
}

// ------------------------------------------------------------------ drawing

/** Canvas pixel under a pointer event, clamped to the canvas. */
function where(e) {
	const r = canvas.getBoundingClientRect();
	return [
		Math.min(W - 1, Math.max(0, Math.floor(((e.clientX - r.left) * W) / r.width))),
		Math.min(H - 1, Math.max(0, Math.floor(((e.clientY - r.top) * H) / r.height))),
	];
}

/** Shift: lines snap to 45°, boxes become squares. */
function constrain(x0, y0, x1, y1, kind) {
	const dx = x1 - x0;
	const dy = y1 - y0;
	if (kind === 'line') {
		const ang = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * (Math.PI / 4);
		const len = Math.hypot(dx, dy);
		return [Math.round(x0 + Math.cos(ang) * len), Math.round(y0 + Math.sin(ang) * len)];
	}
	const m = Math.max(Math.abs(dx), Math.abs(dy));
	return [x0 + Math.sign(dx || 1) * m, y0 + Math.sign(dy || 1) * m];
}

let stroke = null;
let quietTimer = 0;

function quiet(on) {
	clearTimeout(quietTimer);
	if (on) holdQuiet('crayon-static-easel');
	// Wait past the click that follows pointerup, so that click can't start a
	// random surprise either.
	else quietTimer = setTimeout(() => releaseQuiet('crayon-static-easel'), 500);
}

function paint(x0, y0, x1, y1, c) {
	if (tool === 'pencil') walk(x0, y0, x1, y1, (x, y) => plot(x, y, c));
	else if (tool === 'brush') {
		const r = Number(settings.brushSize);
		walk(x0, y0, x1, y1, (x, y) => disc(x, y, r, c));
	} else if (tool === 'eraser') {
		const size = Number(settings.eraserSize);
		walk(x0, y0, x1, y1, (x, y) => square(x, y, size, c));
	}
}

canvas.addEventListener('contextmenu', (e) => e.preventDefault());

canvas.addEventListener('pointerdown', (e) => {
	if (stroke || (e.button !== 0 && e.button !== 2)) return;
	e.preventDefault();
	// Every press on the canvas holds off the random surprises (strokes until
	// they end, the text box while it is open, clicks for a moment).
	quiet(true);
	if (tool === 'text') return startText(e);
	commitText();
	const alt = e.button === 2;
	const [x, y] = where(e);
	const color = tool === 'eraser' ? (alt ? colors.primary : colors.secondary) : alt ? colors.secondary : colors.primary;
	const c = toU32(color);

	if (tool === 'picker') {
		setColor(alt ? 'secondary' : 'primary', toHex(px[y * W + x]));
		say(`Picked ${colorName(colors[alt ? 'secondary' : 'primary'])}.`);
		selectTool(lastTool);
		quiet(false);
		return;
	}
	if (tool === 'fill') {
		const before = px.slice();
		if (floodFill(x, y, c)) {
			touched = true;
			undoStack.push(before);
			if (undoStack.length > HISTORY) undoStack.shift();
			redoStack.length = 0;
			renderHistory();
			flush();
			save();
		}
		quiet(false);
		return;
	}

	remember();
	try {
		canvas.setPointerCapture(e.pointerId);
	} catch {}
	stroke = { id: e.pointerId, c, x0: x, y0: y, x, y, base: null, timer: 0 };
	if (tool === 'line' || tool === 'rect' || tool === 'ellipse') {
		stroke.base = px.slice();
		drawShape(e);
	} else if (tool === 'spray') {
		const r = Number(settings.spraySize);
		spray(x, y, r, c, r * 2);
		stroke.timer = setInterval(() => {
			spray(stroke.x, stroke.y, r, c, Math.ceil(r / 1.5));
			flush();
		}, 30);
	} else paint(x, y, x, y, c);
	flush();
});

function drawShape(e) {
	const s = stroke;
	px.set(s.base);
	let [x1, y1] = [s.x, s.y];
	if (e.shiftKey) [x1, y1] = constrain(s.x0, s.y0, x1, y1, tool);
	const filled = settings.shapeFill === 'filled';
	if (tool === 'line') walk(s.x0, s.y0, x1, y1, (x, y) => plot(x, y, s.c));
	else if (tool === 'rect') rect(s.x0, s.y0, x1, y1, s.c, filled);
	else ellipse(s.x0, s.y0, x1, y1, s.c, filled);
}

canvas.addEventListener('pointermove', (e) => {
	const [x, y] = where(e);
	xyEl.textContent = `${x}, ${y}`;
	if (!stroke || e.pointerId !== stroke.id) return;
	const points = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : [];
	for (const p of points.length ? points : [e]) {
		const [nx, ny] = where(p);
		if (stroke.base) {
			stroke.x = nx;
			stroke.y = ny;
		} else if (tool !== 'spray') {
			paint(stroke.x, stroke.y, nx, ny, stroke.c);
			stroke.x = nx;
			stroke.y = ny;
		} else {
			stroke.x = nx;
			stroke.y = ny;
		}
	}
	if (stroke.base) drawShape(e);
	flush();
});

canvas.addEventListener('pointerleave', () => (xyEl.textContent = '—'));

function endStroke(e) {
	if (!stroke || e.pointerId !== stroke.id) return;
	clearInterval(stroke.timer);
	if (stroke.base && e.type === 'pointercancel') px.set(stroke.base);
	stroke = null;
	quiet(false);
	flush();
	save();
}
canvas.addEventListener('pointerup', endStroke);
canvas.addEventListener('pointercancel', endStroke);
canvas.addEventListener('lostpointercapture', endStroke);
// If capture failed, the release can happen off the canvas: end it anyway.
addEventListener('pointerup', endStroke);
addEventListener('pointercancel', endStroke);

// ------------------------------------------------------------------ text

let textAt = null;

function startText(e) {
	commitText();
	const [x, y] = where(e);
	const color = colors.primary;
	const size = Number(settings.textSize);
	const open = () => {
		// commitText() of the previous box released it: hold it again.
		quiet(true);
		const scale = canvas.getBoundingClientRect().width / W;
		textAt = { x, y, size, color };
		textInput.value = '';
		textInput.hidden = false;
		textInput.style.left = `${x * scale}px`;
		textInput.style.top = `${y * scale}px`;
		// iPhones zoom the whole page into a text box under 16 px. So a small
		// box is laid out at 16 px and shrunk back down with a transform: it
		// looks the same, and the page stays put.
		const fs = size * scale;
		const k = fs < 16 ? fs / 16 : 1;
		textInput.style.fontSize = `${fs / k}px`;
		textInput.style.height = `${(Math.ceil(fs) + 4) / k}px`;
		textInput.style.transform = k < 1 ? `scale(${k})` : '';
		textInput.style.transformOrigin = '0 0';
		textInput.style.color = color;
		textInput.style.maxWidth = `${((W - x) * scale) / k}px`;
		textInput.focus();
	};
	// Phones only raise the keyboard for focus() inside the tap itself.
	// Elsewhere, open the box after this press has finished moving focus
	// around, or a blur from the previous box would close the new one.
	if (e.pointerType === 'touch') open();
	else setTimeout(open, 0);
}

function commitText() {
	if (!textAt) return;
	const t = textAt;
	textAt = null;
	quiet(false);
	const words = textInput.value;
	textInput.hidden = true;
	textInput.value = '';
	if (!words.trim()) return;
	// Draw the words off screen, then copy only the solid pixels: no
	// antialiased edges, so the bucket still fills cleanly around them.
	const off = document.createElement('canvas');
	off.width = W;
	off.height = H;
	const o = off.getContext('2d', { willReadFrequently: true });
	o.font = `${t.size}px VT323, monospace`;
	o.textBaseline = 'top';
	o.fillStyle = '#000';
	o.fillText(words, t.x + 2, t.y + 1);
	const a = o.getImageData(0, 0, W, H).data;
	const c = toU32(t.color);
	remember();
	for (let i = 0; i < px.length; i++) if (a[i * 4 + 3] >= 128) px[i] = c;
	flush();
	save();
	say('Text placed.');
}

textInput.addEventListener('keydown', (e) => {
	if (e.key === 'Enter') {
		e.preventDefault();
		commitText();
		toolButtons.find((b) => b.dataset.tool === 'text')?.focus();
	} else if (e.key === 'Escape') {
		e.preventDefault();
		textAt = null;
		quiet(false);
		textInput.hidden = true;
		toolButtons.find((b) => b.dataset.tool === 'text')?.focus();
	}
});
textInput.addEventListener('blur', () => commitText());

// ------------------------------------------------------------------ fit

/**
 * As big as fits (up to 3×). A whole-number zoom when that loses little,
 * so the pixels stay perfectly even.
 */
function fit() {
	const availW = stageWrap.clientWidth - 12;
	const top = stageWrap.getBoundingClientRect().top + window.scrollY;
	let availH = Math.max(200, window.innerHeight - top - 190);
	// A phone held sideways: as tall as the tool column beside it (it scrolls
	// into view whole), instead of a postage stamp in a big gray box.
	if (matchMedia('(pointer: coarse) and (orientation: landscape)').matches) {
		const side = document.querySelector('.ps-side');
		if (side) availH = Math.max(availH, Math.min(window.innerHeight - 40, side.getBoundingClientRect().height));
	}
	let scale = Math.min(availW / W, availH / H, 3);
	if (scale >= 1 && Math.floor(scale) / scale > 0.85) scale = Math.floor(scale);
	canvas.style.width = `${Math.floor(W * scale)}px`;
}
new ResizeObserver(fit).observe(stageWrap);
addEventListener('resize', fit);

// ------------------------------------------------------------------ toolbars

/** Arrow keys move along a toolbar; only one of its buttons is a Tab stop. */
function roving(container, items) {
	container.addEventListener('keydown', (e) => {
		const i = items.indexOf(/** @type {any} */ (document.activeElement));
		if (i < 0) return;
		const keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1, Home: -Infinity, End: Infinity };
		if (!(e.key in keys)) return;
		e.preventDefault();
		const d = keys[e.key];
		const j = d === -Infinity ? 0 : d === Infinity ? items.length - 1 : (i + d + items.length) % items.length;
		items[i].tabIndex = -1;
		items[j].tabIndex = 0;
		items[j].focus();
	});
	container.addEventListener('focusin', (e) => {
		for (const b of items) b.tabIndex = b === e.target ? 0 : -1;
	});
}

roving($('ps-tools'), toolButtons);
roving($('ps-palette'), swatches);

for (const b of toolButtons) b.addEventListener('click', () => selectTool(b.dataset.tool));

let goatOpen = false;
function pickSwatch(s, which) {
	setColor(which, s.dataset.color);
	say(`${which === 'primary' ? 'Primary' : 'Secondary'} color: ${s.dataset.name}.`);
	if ('goat' in s.dataset && !goatOpen) {
		goatOpen = true;
		noteSecret('paint-goat-gray');
		summonGoat({
			from: SLUG,
			caption: 'Somebody picked Goat gray. The Goat approves.',
			onClose: () => {
				goatOpen = false;
				s.focus();
			},
		});
	}
}

for (const s of swatches) {
	s.addEventListener('click', (e) => pickSwatch(s, e.shiftKey ? 'secondary' : 'primary'));
	s.addEventListener('contextmenu', (e) => {
		e.preventDefault();
		pickSwatch(s, 'secondary');
	});
}

$('ps-swap').addEventListener('click', swapColors);
function swapColors() {
	[colors.primary, colors.secondary] = [colors.secondary, colors.primary];
	renderColors();
	say(`Swapped. Primary: ${colorName(colors.primary)}. Secondary: ${colorName(colors.secondary)}.`);
}

$('ps-undo').addEventListener('click', undo);
$('ps-redo').addEventListener('click', redo);

$('ps-clear').addEventListener('click', () => {
	commitText();
	remember();
	px.fill(toU32(colors.secondary));
	flush();
	save();
	say('Canvas cleared. Undo brings it back.');
});

$('ps-new').addEventListener('click', () => {
	commitText();
	if (!confirm('Start a new picture? The current one will be gone for good.')) return;
	touched = true;
	undoStack.length = 0;
	redoStack.length = 0;
	renderHistory();
	blank();
	clearTimeout(saveTimer);
	saveTimer = 0;
	try {
		localStorage.removeItem(STORE);
	} catch {}
	say('New blank canvas.');
});

document.addEventListener('keydown', (e) => {
	const t = e.target;
	if (t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
	if (document.querySelector('.goat-layer') || stroke) return;
	const mod = e.ctrlKey || e.metaKey;
	const k = e.key.toLowerCase();
	if (mod && k === 'z' && !e.shiftKey) {
		e.preventDefault();
		undo();
	} else if (mod && (k === 'y' || (k === 'z' && e.shiftKey))) {
		e.preventDefault();
		redo();
	}
});

// ------------------------------------------------------------------ share

function exportBlob() {
	// Twice the size, still crisp, with a tiny signature in the corner.
	const out = document.createElement('canvas');
	out.width = W * 2;
	out.height = H * 2;
	const o = out.getContext('2d');
	ctx.putImageData(img, 0, 0);
	o.imageSmoothingEnabled = false;
	o.drawImage(canvas, 0, 0, W * 2, H * 2);
	o.font = '20px VT323, monospace';
	const sig = 'dennismai.dev';
	const tw = Math.ceil(o.measureText(sig).width);
	o.fillStyle = 'rgb(5 5 12 / 0.55)';
	o.fillRect(W * 2 - tw - 14, H * 2 - 24, tw + 14, 24);
	o.fillStyle = '#FE53BB';
	o.textBaseline = 'middle';
	o.fillText(sig, W * 2 - tw - 7, H * 2 - 11);
	// Synchronous, so the share sheet still counts as a reaction to the tap.
	const url = out.toDataURL('image/png');
	const bin = atob(url.slice(url.indexOf(',') + 1));
	const bytes = new Uint8Array(bin.length);
	for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
	return new Blob([bytes], { type: 'image/png' });
}

const FILE = `${NAME.toLowerCase().replace(/\s+/g, '-')}-masterpiece.png`;
const BRAG = `I painted a masterpiece in ${NAME}. Behold:`;

shareBtn.addEventListener('click', async () => {
	commitText();
	const blob = exportBlob();
	const file = new File([blob], FILE, { type: 'image/png' });
	const phone = matchMedia('(pointer: coarse)').matches;
	if (phone && navigator.canShare?.({ files: [file] })) {
		try {
			await navigator.share({ files: [file], text: BRAG, url: location.origin + location.pathname });
			say('Shared. The art world trembles.');
			return;
		} catch (err) {
			if (err && err.name === 'AbortError') return;
		}
	}
	const a = document.createElement('a');
	a.href = URL.createObjectURL(blob);
	a.download = FILE;
	document.body.append(a);
	a.click();
	a.remove();
	setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
	let copied = false;
	try {
		await copyText(`${BRAG} ${location.origin + location.pathname}`);
		copied = true;
	} catch {}
	say(copied ? `Saved ${FILE} to your downloads, and copied a brag line with the link.` : `Saved ${FILE} to your downloads.`);
});

// ------------------------------------------------------------------ start

renderColors();
renderHistory();
selectTool('pencil');
load();
fit();
document.fonts?.load('24px VT323').catch(() => {});
