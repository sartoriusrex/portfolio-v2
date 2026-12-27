// The way into terminal mode: the page breaks into blocks, the blocks turn into
// letters (the page's own ones), the letters turn green and fall. What is left
// is black. Our own take on digital rain: it is this page that rains. A modem
// dials in meanwhile.

import { modem } from '../roll/eggs/sfx.js';
import { dismissOn, loop, motionOff, noise, tone } from '../secrets/fx.js';

const GREENS = ['#0b5c1e', '#12a035', '#39ff14', '#d6ffd0'];

/** Calls done() once the screen is empty (at once when animations are paused). */
export function rain(done) {
	if (motionOff()) return done();

	const W = innerWidth;
	const H = innerHeight;
	// About 4000 letters, whatever the screen.
	const ch = Math.max(14, Math.round(Math.sqrt((W * H * 1.5) / 4000)));
	const cw = Math.round(ch / 1.5);
	const cols = Math.ceil(W / cw);
	const rows = Math.ceil(H / ch);
	const cells = readPage(cols, rows, cw, ch);
	const letters = [...new Set((document.body.innerText || '').toUpperCase().replace(/[^A-Z0-9!?*+=<>#$%&]/g, ''))].join('') || 'DENNISMAI01';

	const canvas = document.createElement('canvas');
	canvas.width = W;
	canvas.height = H;
	canvas.setAttribute('aria-hidden', 'true');
	canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:2147483647;';
	document.body.append(canvas);
	const g = /** @type {CanvasRenderingContext2D} */ (canvas.getContext('2d'));
	const ink = atlas(letters, cw, ch);

	// Each column lets go at its own moment, bottom letters first.
	const starts = Array.from({ length: cols }, () => 1.35 + Math.random() * 1.1);
	const speeds = Array.from({ length: cols }, () => H * (0.9 + Math.random() * 0.9));
	const list = cells.map((cell, i) => ({
		...cell,
		col: i % cols,
		row: Math.floor(i / cols),
		appears: Math.random() * 0.7,
		turns: 0.8 + Math.random() * 0.5,
		letter: Math.floor(Math.random() * letters.length),
		green: Math.random() < 0.2 ? 2 : Math.random() < 0.5 ? 1 : 0,
	}));

	noise({ dur: 1.2, vol: 0.12, type: 'highpass', freq: 3000, to: 900 });
	tone({ freq: 220, to: 40, type: 'sine', at: 1.2, dur: 2.4, vol: 0.2 });
	// Without the ring it lasts about as long as the rain.
	const call = new AbortController();
	modem({ ring: false, gain: 0.6, signal: call.signal });

	let over = false;
	const finish = () => {
		if (over) return;
		over = true;
		stop();
		call.abort();
		undo();
		done();
		canvas.remove();
	};
	const undo = dismissOn(finish, { swallowClicks: true });
	const stop = loop((_dt, t) => {
		if (t < 0.7) g.clearRect(0, 0, W, H);
		else {
			g.fillStyle = '#000';
			g.fillRect(0, 0, W, H);
		}
		let left = 0;
		for (const c of list) {
			if (t < c.appears) {
				left += 1;
				continue;
			}
			const x = c.col * cw;
			let y = c.row * ch;
			if (t < c.turns) {
				left += 1;
				g.fillStyle = c.color;
				g.fillRect(x, y, cw, ch);
				continue;
			}
			const fall = t - starts[c.col] - (rows - c.row) * 0.012;
			if (fall > 0) y += speeds[c.col] * (0.25 * fall + fall * fall);
			if (y > H) continue;
			left += 1;
			if (t < 0.9) {
				g.fillStyle = '#000';
				g.fillRect(x, y, cw, ch);
			}
			if (Math.random() < 0.04) c.letter = Math.floor(Math.random() * letters.length);
			// The lowest falling letters lead the drop, nearly white.
			const shade = fall > 0 && c.row > rows - 3 ? 3 : c.green;
			g.drawImage(ink, c.letter * cw, shade * ch, cw, ch, x, y, cw, ch);
			// A short tail while falling.
			if (fall > 0.15) g.drawImage(ink, ((c.letter + 3) % letters.length) * cw, 0, cw, ch, x, y - ch, cw, ch);
		}
		if (!left || t > 6) {
			finish();
			return false;
		}
	});
}

/** Every letter in every green, ready to stamp. */
function atlas(letters, cw, ch) {
	const c = document.createElement('canvas');
	c.width = letters.length * cw;
	c.height = GREENS.length * ch;
	const g = /** @type {CanvasRenderingContext2D} */ (c.getContext('2d'));
	g.font = `bold ${Math.round(ch * 0.9)}px 'Fira Mono', 'Courier New', monospace`;
	g.textAlign = 'center';
	g.textBaseline = 'middle';
	GREENS.forEach((color, y) => {
		g.fillStyle = color;
		[...letters].forEach((l, x) => g.fillText(l, (x + 0.5) * cw, (y + 0.5) * ch));
	});
	return c;
}

const CLEAR = /^(transparent|none|rgba\(.*, 0\))$/;

/** The color of the page under each cell. */
function readPage(cols, rows, cw, ch) {
	const known = new Map();
	const pictures = new Map();
	const base = [document.body, document.documentElement].map((el) => getComputedStyle(el).backgroundColor).find((c) => !CLEAR.test(c)) ?? '#05050c';

	const paint = (el) => {
		let bg = '';
		for (let e = el; e && !bg; e = e.parentElement) {
			const s = getComputedStyle(e);
			if (e instanceof SVGElement && !(e instanceof SVGSVGElement)) {
				if (/^rgb/.test(s.fill) && !CLEAR.test(s.fill)) bg = s.fill;
			} else if (!CLEAR.test(s.backgroundColor)) bg = s.backgroundColor;
			else bg = s.backgroundImage.match(/rgba?\([^)]*\)|#[0-9a-f]{3,8}/i)?.[0] ?? '';
		}
		const text = [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim());
		return { bg: bg || base, fg: text ? getComputedStyle(el).color : '' };
	};
	// Canvases, pictures and videos: their own pixels, if we may read them.
	const picture = (el) => {
		const r = el.getBoundingClientRect();
		try {
			const c = document.createElement('canvas');
			c.width = Math.max(1, Math.ceil(r.width / cw));
			c.height = Math.max(1, Math.ceil(r.height / ch));
			const g = /** @type {CanvasRenderingContext2D} */ (c.getContext('2d'));
			g.drawImage(el, 0, 0, c.width, c.height);
			return { r, w: c.width, h: c.height, data: g.getImageData(0, 0, c.width, c.height).data };
		} catch {
			return null;
		}
	};

	const out = [];
	for (let row = 0; row < rows; row++)
		for (let col = 0; col < cols; col++) {
			const x = Math.min(innerWidth - 1, (col + 0.5) * cw);
			const y = Math.min(innerHeight - 1, (row + 0.5) * ch);
			const el = document.elementFromPoint(x, y);
			let color = base;
			if (el) {
				if (!known.has(el)) known.set(el, paint(el));
				const k = known.get(el);
				color = k.fg && Math.random() < 0.4 ? k.fg : k.bg;
				if (el instanceof HTMLCanvasElement || el instanceof HTMLImageElement || el instanceof HTMLVideoElement) {
					if (!pictures.has(el)) pictures.set(el, picture(el));
					const p = pictures.get(el);
					if (p) {
						const px = Math.min(p.w - 1, Math.max(0, Math.floor((x - p.r.left) / cw)));
						const py = Math.min(p.h - 1, Math.max(0, Math.floor((y - p.r.top) / ch)));
						const i = (py * p.w + px) * 4;
						if (p.data[i + 3] > 40) color = `rgb(${p.data[i]} ${p.data[i + 1]} ${p.data[i + 2]})`;
					}
				}
			}
			out.push({ color });
		}
	return out;
}
