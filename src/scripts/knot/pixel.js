// The Digital Knot's drawing kit: pixel art in code, 320 x 180, hard edges, small
// palettes, ordered dithering. The scenes are in ./art/level-<n>.js. Each returns
//   { bg: Layer, layers: [{ l: Layer, o?: 0-3, dx?, dy?, clip? }], anim?(g, t), start?: 0-1 }
// `o` marks an object to click: its place in the scene's `things` (lib/knot/scenes.js).
// dx and dy move a layer over time; `clip` hides it below that row. `start` is where a
// narrow screen begins to look (0 = left, 1 = right).
export const W = 320, H = 180;
const tmp = Object.assign(document.createElement('canvas'), { width: W, height: H });
const tc = tmp.getContext('2d', { willReadFrequently: true });
export const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** Picks from a list of colors by t (0 to 1), dithered between neighbors. */
export function ramp(cols, t, x, y) {
	const f = clamp(t) * (cols.length - 1), i = Math.floor(f);
	return cols[Math.min(cols.length - 1, i + (f - i > BAYER[(y & 3) * 4 + (x & 3)] ? 1 : 0))];
}
const u32 = {};
const pack = (h) => (u32[h] ??= (255 << 24) | (parseInt(h.slice(5, 7), 16) << 16) | (parseInt(h.slice(3, 5), 16) << 8) | parseInt(h.slice(1, 3), 16));
/** The same "random" numbers every time, so a scene always looks the same. */
export function random(seed) {
	return () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
}

export class Layer {
	constructor() { this.img = new ImageData(W, H); this.px = new Uint32Array(this.img.data.buffer); }
	set(x, y, c) { if (x >= 0 && y >= 0 && x < W && y < H && c) this.px[y * W + x] = pack(c); }
	rect(x, y, w, h, c) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.set(i, j, typeof c === 'function' ? c(i, j) : c); return this; }
	/** Curves without soft edges: drawn off screen, then only the pixels that are mostly covered count. */
	mask(draw, c, tr) {
		tc.setTransform(1, 0, 0, 1, 0, 0); tc.clearRect(0, 0, W, H);
		if (tr) tc.setTransform(...tr);
		draw(tc);
		const d = tc.getImageData(0, 0, W, H).data;
		for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 120) this.set(x, y, typeof c === 'function' ? c(x, y) : c);
		return this;
	}
	fill(d, c, tr) { return this.mask((g) => g.fill(new Path2D(d)), c, tr); }
	line(d, w, c, tr) { return this.mask((g) => { g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(new Path2D(d)); }, c, tr); }
	oval(x, y, rx, ry, c, tr) { return this.mask((g) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); }, c, tr); }
	text(s, x, y, c, k = 1) {
		for (const ch of s) { (FONT[ch] ?? '').split('').forEach((b, i) => { if (b === '1') this.rect(x + (i % 3) * k, y + Math.floor(i / 3) * k, k, k, c); }); x += 4 * k; }
		return this;
	}
	/** Dark outline around everything drawn so far. */
	edge(c) {
		const src = this.px.slice();
		for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!src[y * W + x] && ((x && src[y * W + x - 1]) || (x < W - 1 && src[y * W + x + 1]) || (y && src[(y - 1) * W + x]) || (y < H - 1 && src[(y + 1) * W + x]))) this.set(x, y, c);
		return this;
	}
	box() { let a = W, b = H, c = 0, d = 0; this.px.forEach((v, i) => { if (v) { const x = i % W, y = (i / W) | 0; a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, y); d = Math.max(d, y); } }); return { x: a, y: b, w: c - a + 1, h: d - b + 1 }; }
	bake() { const c = Object.assign(document.createElement('canvas'), { width: W, height: H }); c.getContext('2d').putImageData(this.img, 0, 0); return c; }
}
const FONT = {
	A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111', F: '111100110100100',
	G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010', K: '101101110101101', L: '100100100100111', M: '101111111101101',
	N: '110101101101101', O: '010101101101010', P: '110101110100100', R: '110101110101101', S: '011100010001110', T: '111010010010010',
	U: '101101101101011', V: '101101101101010', W: '101101111111101', X: '101101010101101', Y: '101101010010010', Z: '111001010100111', 0: '010101101101010',
	1: '010110010010111', 2: '110001010100111', 3: '110001010001110', 4: '101101111001001', 5: '111100110001110', 6: '011100110101010', 7: '111001010010010', '-': '000000111000000',
};
export const L = () => new Layer();
export const dist = (x, y, a, b) => Math.hypot(x - a, y - b);

export const SKIN = ['#ffd3a0', '#e0a071', '#ab6b4c', '#6b3f33'];
/** Shades from left (light) to right (dark), between two columns. */
export const across = (cols, a, b) => (x, y) => ramp(cols, (x - a) / (b - a), x, y);
/** Shades from top to bottom, between two rows. */
export const down = (cols, a, b) => (x, y) => ramp(cols, (y - a) / (b - a), x, y);
/** Shades from a point outward. */
export const round = (cols, a, b, r) => (x, y) => ramp(cols, dist(x, y, a, b) / r, x, y);
/** A head with a neck, about 16 x 20 around (x, y). Nobody's face in particular. */
export function face(l, x, y, { skin = SKIN, eyes = '#1a1018', brow = '#3a2018', mouth = '#7a3a30' } = {}) {
	l.rect(x - 4, y + 8, 8, 7, skin[2]).fill(`M${x - 8} ${y - 5}Q${x - 8} ${y - 12} ${x} ${y - 12}Q${x + 8} ${y - 12} ${x + 8} ${y - 5}L${x + 7} ${y + 5}Q${x + 4} ${y + 12} ${x} ${y + 12}Q${x - 4} ${y + 12} ${x - 7} ${y + 5}Z`, across(skin, x - 10, x + 12));
	return l.rect(x - 5, y - 3, 4, 1, brow).rect(x + 2, y - 3, 4, 1, brow).rect(x - 4, y - 1, 2, 1, eyes).rect(x + 3, y - 1, 2, 1, eyes).rect(x - 1, y + 7, 5, 1, mouth);
}
/**
 * A standing body for a face at (x, y); the feet are 85 lower. Each arm is [elbow, hand],
 * measured from the face. Draw the face after it.
 */
export function person(l, x, y, { top, legs, shoes = '#1c1a24', skin = SKIN, sleeve = top, w = 13, left = [[-20, 32], [-12, 42]], right = [[20, 32], [12, 42]] }) {
	l.line(`M${x - 5} ${y + 46}L${x - 8} ${y + 80}`, 8, across(legs, x - 13, x + 2)).line(`M${x + 5} ${y + 46}L${x + 9} ${y + 80}`, 8, across(legs.slice(1), x, x + 16)).rect(x - 15, y + 79, 13, 6, shoes).rect(x + 4, y + 79, 13, 6, shoes);
	l.fill(`M${x - w} ${y + 17}Q${x} ${y + 10} ${x + w} ${y + 17}L${x + w - 1} ${y + 50}L${x - w + 1} ${y + 50}Z`, across(top, x - w, x + w + 1));
	for (const [s, [e, h], c] of /** @type {any} */ ([[-1, left, sleeve], [1, right, sleeve.slice(1)]])) l.line(`M${x + s * (w - 2)} ${y + 19}L${x + e[0]} ${y + e[1]}L${x + h[0]} ${y + h[1]}`, 7, across(c, x + Math.min(s * w, e[0], h[0]) - 3, x + Math.max(s * w, e[0], h[0]) + 3)).oval(x + h[0], y + h[1], 3.6, 3.6, skin[s < 0 ? 0 : 1]);
	return l;
}

/** A scene's drawing (see art/), ready to be painted again and again. */
export const bakeScene = (art) => ({ bg: art.bg.bake(), anim: art.anim, hot: -1, layers: art.layers.map((k) => ({ ...k, c: k.l.bake() })) });

/** Paints a baked scene as it looks at time t. The layer whose `o` is v.hot gets its glow. */
export function paint(g, v, t) {
	g.drawImage(v.bg, 0, 0);
	for (const k of v.layers) {
		const x = k.dx?.(t) ?? 0, y = k.dy?.(t) ?? 0;
		g.save();
		if (k.clip) {
			g.beginPath();
			g.rect(0, 0, W, k.clip);
			g.clip();
		}
		if (k.o !== undefined && k.o === v.hot) g.drawImage(k.glow, x, y);
		g.drawImage(k.c, x, y);
		g.restore();
	}
	v.anim?.(g, t);
}
