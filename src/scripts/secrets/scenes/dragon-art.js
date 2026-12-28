// The dragon of the seven balls, drawn in code: a long green snake of a body with a yellow
// belly, brown wooden horns, four small arms and legs, and eyes that are red all over.
// 320 x 180 pixels. The body is painted pixel by pixel into an ImageData, so that it can
// sway; the head and the hands are fixed drawings (Layer, ../../knot/pixel.js) that ride along.
import { across, Layer, random, ramp } from '../../knot/pixel.js';

export const W = 320, H = 180;
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const pack = (h) => {
	const [r, g, b] = rgb(h);
	return ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
};
const GREEN = ['#a8f06a', '#5fd04a', '#2fa03c', '#176b35', '#0c4229'];
const BELLY = ['#fff2a0', '#ffd84a', '#e0a51e', '#a86c10'];
const LINE = pack('#04180f');
const G = GREEN.map(pack), Y = BELLY.map(pack), RIB = pack('#8a5208'), FIN = ['#ff9a3c', '#d8571a'].map(pack);

/** The body's middle, from the neck (0) to the tip of the tail (1): it comes down behind the head and winds below it. */
const KNOTS = [[160, 58], [190, 82], [246, 70], [286, 92], [270, 130], [214, 138], [160, 126], [100, 138], [46, 126], [28, 86], [62, 52], [104, 60], [96, 92], [58, 100]];
function at(u) {
	const f = Math.min(KNOTS.length - 1.001, Math.max(0, u * (KNOTS.length - 1)));
	const i = Math.floor(f), t = f - i;
	const p = [-1, 0, 1, 2].map((d) => KNOTS[Math.min(KNOTS.length - 1, Math.max(0, i + d))]);
	return [0, 1].map((k) => 0.5 * (2 * p[1][k] + (p[2][k] - p[0][k]) * t + (2 * p[0][k] - 5 * p[1][k] + 4 * p[2][k] - p[3][k]) * t * t + (3 * p[1][k] - p[0][k] - 3 * p[2][k] + p[3][k]) * t * t * t));
}
const N = 1300;
const SPINE = Array.from({ length: N }, (_, i) => at(i / (N - 1)));
const LONG = SPINE.reduce((s, p, i) => s + (i ? Math.hypot(p[0] - SPINE[i - 1][0], p[1] - SPINE[i - 1][1]) : 0), 0);
const thick = (u) => (u < 0.06 ? 11 + u * 50 : u < 0.55 ? 14 : 14 - ((u - 0.55) / 0.45) ** 1.3 * 12.5);
const sway = (u, t) => [Math.sin(u * 13 - t * 1.5) * 3 * Math.min(1, u * 6), Math.cos(u * 11 - t * 1.2) * 3.5 * Math.min(1, u * 6)];

const img = new ImageData(W, H);
const px = new Uint32Array(img.data.buffer);
const put = (x, y, c) => {
	if (x >= 0 && y >= 0 && x < W && y < H) px[y * W + x] = c;
};

/** Paints the body as it is at time t. Later parts lie under earlier ones. */
function body(t) {
	px.fill(0);
	const pts = SPINE.map((p, i) => {
		const s = sway(i / (N - 1), t);
		return [p[0] + s[0], p[1] + s[1]];
	});
	for (let i = N - 1; i >= 0; i--) {
		const u = i / (N - 1), r = thick(u), [x, y] = pts[i];
		const a = pts[Math.max(0, i - 6)], b = pts[Math.min(N - 1, i + 6)];
		const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
		const nx = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len;
		// Where the belly is, from one edge of the body (-1) to the other (1): it hangs down, so
		// in the turns it passes across the front, as if the body twists.
		const c0 = Math.max(-1, Math.min(1, ny * 1.7));
		const s = u * LONG;
		// The fin along the back: small triangles.
		const tooth = 4.5 - Math.abs((s % 9) - 4.5);
		if (Math.abs(c0) > 0.75 && u < 0.93) for (let k = 0; k < tooth * 1.3; k++) put(Math.round(x - nx * Math.sign(c0) * (r + k)), Math.round(y - ny * Math.sign(c0) * (r + k)), k > tooth * 1.3 - 1.4 ? LINE : FIN[k > 2 ? 0 : 1]);
		for (let d = -r - 1; d <= r + 1; d += 0.5) {
			const X = Math.round(x + nx * d), Y0 = Math.round(y + ny * d);
			// v: 0 in the middle of the belly, 2 on the back.
			const v = Math.abs(d / r - c0), light = (Y0 - (y - r)) / (2 * r);
			let c;
			if (Math.abs(d) > r - 0.4) c = LINE;
			else if (v < 0.62) c = s % 5 < 1 ? RIB : Y[Math.min(3, Math.max(0, Math.floor(light * 3.6 - 0.4)))];
			else if (v < 0.72) c = G[4];
			else {
				// Scales: rows of little arcs, every second one shifted.
				const row = Math.floor(v * 3.4), along = (s + (row % 2) * 3.5) % 7, across = (v * 3.4) % 1;
				const shade = Math.min(3, Math.max(0, Math.floor(light * 3.4)));
				c = along < 1 + across * 1.2 ? G[Math.min(4, shade + 1)] : along > 5.4 && across < 0.55 ? G[Math.max(0, shade - 1)] : G[shade];
			}
			put(X, Y0, c);
		}
	}
	return pts;
}

/** The head, seen from the front and a little from the side, around (160, 48). */
function headLayer(glow) {
	const l = new Layer();
	const wood = across(['#c08a4a', '#8a5a2c', '#5a3618'], 118, 206);
	// Horns, like branches.
	l.line('M146 28Q136 18 130 4M138 17Q128 16 121 9M133 10L139 1', 4, wood).line('M174 28Q184 18 190 4M182 17Q192 16 199 9M187 10L181 1', 4, wood);
	// Mane.
	const mane = across(['#3fae45', '#1c7a38', '#0f5230'], 118, 204);
	for (const s of [-1, 1]) for (const [x, y, dx, dy] of [[20, 34, 20, -6], [22, 42, 24, 0], [22, 50, 22, 8], [18, 58, 18, 13]]) l.fill(`M${160 + s * x} ${y - 4}L${160 + s * (x + dx)} ${y + dy}L${160 + s * x} ${y + 5}Z`, mane);
	// Skull, cheeks, snout.
	const skin = (x, y) => ramp(GREEN, (y - 22) / 54 + Math.abs(x - 156) / 90, x, y);
	l.fill('M138 32Q160 16 182 32L186 48Q184 60 176 66L172 80Q160 90 148 80L144 66Q136 60 134 48Z', skin);
	// Jaw, with the mouth open.
	l.fill('M146 72Q160 66 174 72L171 90Q160 100 149 90Z', across(['#7a1020', '#4a0612', '#2a0208'], 144, 176));
	l.fill('M150 88Q160 82 170 88Q168 96 160 97Q152 96 150 88Z', '#e0506a');
	l.fill('M146 86Q150 98 160 100Q170 98 174 86L172 96Q168 104 160 105Q152 104 148 96Z', across([BELLY[0], BELLY[1], BELLY[2]], 146, 176));
	// Teeth.
	for (const x of [148, 153, 158, 163, 168]) l.fill(`M${x} 73h4l-2 ${x === 148 || x === 168 ? 9 : 5}Z`, '#fffbe6');
	for (const x of [152, 157, 162, 166]) l.fill(`M${x} 94h3l-1.5 -4Z`, '#fffbe6');
	// Snout and nostrils.
	l.fill('M144 60Q160 50 176 60L175 72Q160 66 145 72Z', across([GREEN[0], GREEN[1], GREEN[2]], 142, 180));
	l.rect(151, 61, 4, 3, '#04180f').rect(165, 61, 4, 3, '#04180f').rect(151, 60, 4, 1, GREEN[0]).rect(165, 60, 4, 1, GREEN[0]);
	// Eyes: red all over, under heavy brows.
	l.fill('M139 42L155 48L153 54Q145 55 140 50Z', glow ? '#ff5a4a' : '#ff1a1a').fill('M181 42L165 48L167 54Q175 55 180 50Z', glow ? '#ff5a4a' : '#ff1a1a');
	l.line('M137 39L156 47', 3, GREEN[4]).line('M183 39L164 47', 3, GREEN[4]);
	l.line('M138 37L156 45', 1.5, GREEN[0]).line('M182 37L164 45', 1.5, GREEN[1]);
	// Scales on the forehead.
	for (const [x, y] of [[152, 28], [160, 26], [168, 28], [156, 33], [164, 33], [160, 39]]) l.rect(x - 2, y, 4, 1, GREEN[3]).rect(x - 1, y + 1, 2, 1, GREEN[0]);
	return l.edge('#04180f');
}
/** A small arm or leg with a clawed hand. */
function limb(d, hx, hy, s) {
	const l = new Layer();
	l.line(d, 7, across([GREEN[1], GREEN[2], GREEN[3]], hx - 14, hx + 14)).oval(hx, hy, 5, 4, GREEN[1]);
	for (const a of [-5, -1.5, 2, 5]) l.line(`M${hx + a} ${hy + 1}l${a * 0.7 + s} 6`, 2, GREEN[2]).rect(Math.round(hx + a * 1.7 + s), hy + 7, 1, 3, '#fffbe6');
	return l.edge('#04180f');
}
const LIMBS = [
	{ u: 0.115, l: () => limb('M212 84Q222 96 216 106', 216, 106, 1), x: 212, y: 80 },
	{ u: 0.5, l: () => limb('M130 134Q118 146 124 156', 124, 156, -1), x: 130, y: 132 },
	{ u: 0.33, l: () => limb('M238 138Q250 150 244 160', 244, 160, 1), x: 238, y: 136 },
	{ u: 0.63, l: () => limb('M52 128Q42 142 48 152', 48, 152, -1), x: 52, y: 126 },
];

/** Dark clouds with gold light in them, for behind. */
function clouds() {
	const l = new Layer();
	const r = random(77);
	const cols = ['#4a3a14', '#2c2412', '#17150f', '#0a0b0a'];
	for (let i = 0; i < 46; i++) {
		const x = r() * W, low = i % 2, y = low ? H - 14 + r() * 26 : r() * 22 - 10, R = 14 + r() * 24;
		l.oval(x, y, R * 1.5, R * 0.8, (a, b) => ramp(cols, Math.hypot((a - x) / 1.5, b - (y - R * 0.3)) / R, a, b));
	}
	return l;
}

/** @returns {(g: CanvasRenderingContext2D, t: number) => void} paints the dragon at t seconds */
export function dragonPainter() {
	const c = document.createElement('canvas');
	c.width = W;
	c.height = H;
	const bg = c.getContext('2d');
	const [sky, calm, hot] = [clouds(), headLayer(false), headLayer(true)].map((l) => l.bake());
	const limbs = LIMBS.map((k) => ({ ...k, c: k.l().bake() }));
	return (g, t) => {
		g.clearRect(0, 0, W, H);
		g.drawImage(sky, 0, 0);
		const pts = body(t);
		bg.putImageData(img, 0, 0);
		g.drawImage(c, 0, 0);
		for (const k of limbs) {
			const [x, y] = pts[Math.round(k.u * (N - 1))];
			g.drawImage(k.c, Math.round(x - k.x), Math.round(y - k.y + 4));
		}
		const [hx, hy] = [Math.round(Math.sin(t * 0.9) * 2), Math.round(Math.cos(t * 1.1) * 1.6)];
		// The whiskers float.
		g.fillStyle = '#ffd84a';
		for (const s of [-1, 1]) for (let i = 0; i < 46; i++) g.fillRect(Math.round(160 + hx + s * (17 + i)), Math.round(64 + hy - Math.sin(i / 11 + 0.4) * 9 + Math.sin(i / 9 - t * 2.2) * (i / 14)), 1, i < 26 ? 2 : 1);
		// The eyes glow slowly, never fast.
		g.drawImage(calm, hx, hy);
		g.globalAlpha = 0.5 + 0.5 * Math.sin(t * 1.7);
		g.drawImage(hot, hx, hy);
		g.globalAlpha = 1;
	};
}
