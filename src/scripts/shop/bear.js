// Ye Olde Shoppe from the inside, 320 x 180 pixels, drawn in code: shelves, a counter, and the
// shopkeeper: a teddy bear on two feet, in a tie-dye shirt, with a can of light beer.
import { across, down, H, Layer, ramp, W } from '../knot/pixel.js';
import { SODAS } from '../../lib/shop.js';

const FUR = ['#d9a066', '#b9814a', '#8f5f33', '#6b4424'];
const LINE = '#1c0f0a';
const DYE = ['#ff4d6d', '#ff9f1c', '#ffe14d', '#3ddc84', '#29b6f6', '#8e5bf0'];
/** A spiral from the middle of the shirt. */
const dye = (cx, cy) => (x, y) => {
	const r = Math.hypot(x - cx, y - cy), a = Math.atan2(y - cy, x - cx) / (Math.PI * 2);
	const turn = (((a + r / 34) % 1) + 1) % 1;
	return (x * 7 + y * 13) % 29 === 0 ? '#fefefe' : DYE[Math.floor(turn * DYE.length)];
};

function room() {
	const l = new Layer();
	// Planks, and light from a lamp.
	l.rect(0, 0, W, 140, (x, y) => (x % 32 === 0 ? '#2a170d' : ramp(['#7a4c2a', '#5d381e', '#432614', '#321b0e'], Math.hypot(x - 150, (y - 30) * 1.3) / 230, x, y)));
	l.rect(0, 140, W, 40, (x, y) => ((y - 140) % 13 === 0 || (x + Math.floor((y - 140) / 13) * 40) % 80 === 0 ? '#1c0f08' : ramp(['#5a3820', '#3e2513', '#2c190c'], (y - 140) / 40, x, y)));
	// The shelves, full of cans.
	for (const [i, y] of [26, 58, 90].entries()) {
		for (const [a, b] of [[8, 94], [212, 312]]) {
			l.rect(a, y + 22, b - a, 4, '#a8703c').rect(a, y + 26, b - a, 1, '#1c0f08');
			for (let x = a + 4, k = i * 9 + a; x < b - 9; x += 12, k++) {
				const [c, band] = SODAS[(k * 5) % SODAS.length].colors;
				l.rect(x, y + 9, 8, 13, c).rect(x, y + 13, 8, 4, band).rect(x + 6, y + 10, 1, 11, '#ffffff').rect(x + 1, y + 8, 6, 1, '#c9ced6').rect(x - 1, y + 9, 1, 13, LINE);
			}
		}
	}
	// The sign.
	l.rect(103, 6, 100, 18, '#3a2010').rect(105, 8, 96, 14, '#c98f4e').rect(120, 0, 1, 6, '#c9ced6').rect(186, 0, 1, 6, '#c9ced6');
	l.text('YE OLDE SHOPPE', 126, 13, '#2a1408');
	return l;
}
function counter() {
	const l = new Layer();
	l.rect(196, 118, 124, 6, '#c98f4e').rect(196, 124, 124, 2, '#1c0f08').rect(202, 126, 118, 42, (x, y) => ((x - 202) % 24 === 0 ? '#2a170d' : ramp(['#8a5830', '#6b4022', '#4a2a14'], (y - 126) / 42, x, y)));
	// The till, and a bowl of gold.
	l.rect(262, 94, 34, 24, across(['#c0392b', '#8f2318', '#5f140d'], 262, 296)).rect(266, 98, 26, 8, '#0c2417').rect(268, 100, 3, 4, '#39ff14').rect(273, 100, 3, 4, '#39ff14').rect(278, 100, 3, 4, '#39ff14');
	for (const y of [109, 113]) for (let x = 266; x < 292; x += 5) l.rect(x, y, 3, 2, '#f4e9d0');
	l.fill('M212 108L238 108L233 118L217 118Z', '#6fa8b8').oval(225, 107, 11, 3, '#ffc928').oval(222, 105, 4, 2, '#fff2a0');
	return l;
}
/** The bear, without his right arm. His feet are at y = 170. */
function bear() {
	const l = new Layer();
	const x = 150;
	const fur = across(FUR, x - 34, x + 40);
	// Legs and feet, with their pads.
	l.fill('M126 130L146 130L145 164L125 164Z', fur).fill('M154 130L174 130L175 164L155 164Z', fur);
	l.oval(132, 165, 13, 6, fur).oval(168, 165, 13, 6, fur).oval(130, 166, 7, 3, '#e8c39a').oval(170, 166, 7, 3, '#e8c39a');
	// The arm that rests on his belly's side, below the sleeve.
	l.line('M120 98L112 116L120 130', 13, fur).oval(121, 131, 8, 7, FUR[1]);
	// The shirt over a round belly.
	l.fill('M126 80Q150 72 174 80L184 100L178 134Q150 146 122 134L116 100Z', dye(150, 110));
	l.fill('M126 80L112 98L124 106L130 92Z', dye(150, 110));
	l.edge(LINE);
	// Ears, head, muzzle.
	const h = new Layer();
	h.oval(128, 32, 10, 10, fur).oval(172, 32, 10, 10, fur).oval(128, 33, 5, 5, '#e8b98a').oval(172, 33, 5, 5, '#c99565');
	h.oval(x, 54, 31, 27, (a, b) => ramp(FUR, Math.hypot(a - 138, b - 40) / 62, a, b));
	h.oval(x, 65, 14, 11, down(['#f2d6b0', '#dcb588'], 54, 76));
	h.oval(x, 59, 5, 3.5, LINE).rect(148, 57, 2, 1, '#8a6a5a').line('M150 62L150 67', 1.4, LINE).line('M143 68Q150 74 157 68', 1.6, LINE);
	h.oval(138, 50, 3, 3.6, LINE).oval(162, 50, 3, 3.6, LINE).rect(137, 48, 2, 2, '#fefefe').rect(161, 48, 2, 2, '#fefefe');
	h.line('M133 43L142 41', 1.8, FUR[3]).line('M158 41L167 43', 1.8, FUR[3]);
	h.edge(LINE);
	h.px.forEach((v, i) => v && (l.px[i] = v));
	return l;
}
/** His right arm with the can: resting, or at his mouth. */
function arm(up) {
	const l = new Layer();
	const [hx, hy] = up ? [168, 74] : [196, 104];
	const fur = across(FUR, 150, 206);
	l.line(up ? `M178 98L198 100L${hx + 6} ${hy + 6}` : `M178 96L192 116L${hx} ${hy + 6}`, 13, fur);
	l.fill('M172 82L190 94L182 108L168 100Z', dye(150, 110));
	const tr = up ? [0.8, -0.6, 0.6, 0.8, hx - 6, hy - 9] : [1, 0, 0, 1, hx - 5, hy - 15];
	l.fill('M0 0H11V19H0Z', '#dfe6ee', tr).fill('M0 5H11V13H0Z', '#3457c9', tr).fill('M2 7H9V8.4H2Z', '#fefefe', tr).fill('M2 10H7V11.2H2Z', '#fefefe', tr).fill('M8.6 0H10V19H8.6Z', '#ffffff', tr);
	l.oval(hx + (up ? 6 : 1), hy + (up ? 5 : 3), 8, 6.5, FUR[1]);
	return l.edge(LINE);
}

/** @returns {(g: CanvasRenderingContext2D, t: number, still?: boolean) => void} paints the store at t seconds */
export function storePainter() {
	const [bg, body, rest, sip, desk] = [room(), bear(), arm(false), arm(true), counter()].map((l) => l.bake());
	return (g, t, still = false) => {
		g.drawImage(bg, 0, 0);
		const breath = still ? 0 : Math.round(Math.sin(t * 1.6) * 0.8);
		// A shadow, so he stands on the floor.
		g.fillStyle = 'rgba(0, 0, 0, 0.35)';
		g.fillRect(116, 168, 70, 4);
		g.drawImage(body, 0, 0);
		const drinks = !still && t % 9 > 6.8;
		g.drawImage(drinks ? sip : rest, 0, drinks ? 0 : breath);
		// He blinks, and closes his eyes for the good part.
		if (!still && (t % 4.3 < 0.14 || (drinks && t % 9 > 7.3))) {
			g.fillStyle = FUR[1];
			g.fillRect(134, 46, 9, 8);
			g.fillRect(158, 46, 9, 8);
			g.fillStyle = LINE;
			g.fillRect(135, 51, 7, 1);
			g.fillRect(159, 51, 7, 1);
		}
		g.drawImage(desk, 0, 0);
	};
}
export { H, W };
