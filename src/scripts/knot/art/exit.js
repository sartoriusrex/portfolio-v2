import { W, H, L, across, dist, down, ramp, random, round } from '../pixel.js';

/** The way out: the back door of the movie theater, and it is morning. */
export default function exit() {
	const bg = L(), rnd = random(211), FL = 136;
	bg.rect(0, 0, W, FL, (x, y) => ramp(['#6a4660', '#40284a', '#241632', '#120b1e'], dist(x, y, 160, 84) / 170 + (y % 12 < 1 || (x + (Math.floor(y / 12) & 1) * 12) % 24 < 1 ? 0.14 : 0), x, y));
	bg.rect(0, FL, W, H - FL, (x, y) => ramp(['#5a3c54', '#34203e', '#1a1026'], (y - FL) / 46 + Math.abs(x - 160) / 260, x, y));
	// Morning: a street, a tree, the sun just over the roofs.
	bg.rect(112, 26, 96, 110, down(['#4a9ad8', '#9ad0e8', '#ffe8b0', '#ffc88a'], 26, 110)).oval(174, 82, 11, 11, '#fff8d0').oval(174, 82, 8, 8, '#ffffff');
	bg.fill('M112 112L112 78L124 78L124 70L138 70L138 90L150 90L150 112ZM208 112L208 74L194 74L194 92L182 92L182 112Z', across(['#8a6a90', '#6a5080'], 112, 208)); for (const [x, y] of [[116, 84], [127, 76], [127, 86], [142, 96], [198, 80], [198, 90], [186, 98]]) bg.rect(x, y, 4, 5, '#ffe8a0');
	bg.rect(112, 110, 96, 26, (x, y) => ramp(['#fff0c8', '#e0b890', '#b08a80'], (y - 110) / 28, x, y)).line('M150 136L158 110M170 136L166 110', 1, '#fffbe8').rect(131, 92, 3, 24, '#6a4038').oval(132, 86, 11, 10, round(['#b8e080', '#5aa050', '#2e6a48'], 129, 82, 16));
	// The light it throws on the carpet.
	bg.fill('M112 136L208 136L262 180L58 180Z', (x, y) => ramp(['#fff0c0', '#f0b880', '#a86a70', '#5a3c54'], (y - 136) / 46 + Math.abs(x - 160) / 420, x, y));
	const frame = L().fill('M104 136L104 18L216 18L216 136L208 136L208 26L112 26L112 136Z', across(['#c8a0a0', '#8a6078', '#5a3c58'], 104, 216)).edge('#120b1e');
	const door = L().fill('M208 26L250 14L250 156L208 136Z', across(['#e04a58', '#a02844', '#5e1836'], 208, 250)).fill('M215 36L242 29L242 74L215 76Z', across(['#a02844', '#701c38'], 215, 242)).fill('M215 86L242 87L242 140L215 128Z', across(['#a02844', '#701c38'], 215, 242)).line('M213 82L246 81', 3, '#ffe8c0').edge('#120b1e');
	const sign = L().rect(136, 1, 48, 15, '#0c3a28').rect(138, 3, 44, 11, down(['#4af0a0', '#1ca868'], 3, 14)).text('EXIT', 145, 4, '#ffffff', 2).edge('#06140e');
	// Posters on the wall: every one of them behind you now.
	const poster = (x, a, b) => L().rect(x, 44, 34, 50, '#d8b070').rect(x + 3, 47, 28, 44, down(a, 47, 91)).fill(b, '#1a1026').edge('#120b1e');
	const p1 = poster(16, ['#ff9a5a', '#c8385a', '#4a2468'], 'M20 90L30 64L36 76L40 70L46 90Z'), p2 = poster(60, ['#8af0e0', '#2a8ab0', '#1c3a6a'], 'M70 90L70 74Q77 60 84 74L84 90Z'), p3 = poster(270, ['#ffe89a', '#e08a4a', '#7a3a4a'], 'M276 84Q287 62 298 84L298 90L276 90Z');
	// The knot itself, untied, and a golden token that is no longer needed.
	const rope = L().line('M20 164Q44 146 66 160Q88 174 104 160Q112 150 100 148Q88 148 94 160Q104 174 132 164', 5, (x, y) => ramp(['#ffe8b0', '#d8a860', '#8a5e40'], ((x + y * 2) % 9) / 9, x, y)).line('M132 164L139 160M132 164L140 165M132 164L138 170', 1, '#ffe8b0').edge('#1c1018');
	const token = L().oval(196, 163, 9, 5, across(['#fff6b0', '#ffc928', '#b8741a'], 187, 205)).oval(196, 162, 6, 3, across(['#ffe070', '#e0a020'], 190, 202)).rect(195, 160, 2, 4, '#fff6b0').edge('#3a1c10');
	const dust = Array.from({ length: 26 }, () => [rnd(), rnd(), rnd()]);
	return {
		start: 0.5, bg,
		layers: [{ l: frame }, { l: door }, { l: sign }, { l: p1 }, { l: p2 }, { l: p3 }, { l: rope }, { l: token }],
		anim(g, t) {
			for (const [a, b, c] of dust) { const p = (b + t * (0.02 + c * 0.03)) % 1; g.fillStyle = c > 0.5 ? '#fffbe0' : '#ffd8a0'; g.fillRect(Math.round(96 + a * 128 + Math.sin(t * 0.7 + a * 9) * 5), Math.round(166 - p * 120), 1, 1); }
			for (let i = 0; i < 3; i++) { const x = 206 - ((t * 5 + i * 15) % 92), y = 44 + i * 6, up = Math.sin(t * 7 + i) > 0 ? -1 : 1; if (x > 114 && x < 204) { g.fillStyle = '#3a3a5a'; g.fillRect(Math.round(x), y, 1, 1); g.fillRect(Math.round(x) - 2, y + up, 2, 1); g.fillRect(Math.round(x) + 1, y + up, 2, 1); } }
		},
	};
}
