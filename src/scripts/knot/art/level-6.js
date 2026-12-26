import { W, H, L, BAYER, ramp, random } from '../pixel.js';

function jaws() {
	const bg = L(), rnd = random(7);
	const SEA = 66;
	bg.rect(0, 0, W, SEA, (x, y) => ramp(['#2b2d5b', '#5d4478', '#b85f73', '#f0936a', '#ffc98c'], y / SEA, x, y));
	bg.oval(258, 52, 15, 15, '#ffe9b0').oval(258, 52, 11, 11, '#fff7da');
	for (const [x, y, w] of [[120, 20, 50], [140, 23, 60], [230, 14, 44], [245, 17, 50], [92, 38, 34], [180, 42, 40], [280, 36, 40]]) bg.rect(x, y, w, 2, (i, j) => (j === y ? '#ffb28a' : '#c96f7b'));
	bg.fill('M150 66 L158 61 L176 59 L196 62 L206 66Z', '#5d4478').rect(171, 47, 4, 13, '#ffd9b0').rect(170, 44, 6, 4, '#7a3550').rect(171, 53, 4, 2, '#b04a55');
	bg.rect(0, SEA, W, H - SEA, (x, y) => ramp(['#46a9a6', '#2a8093', '#1d5f82', '#15456b', '#0d2d4d', '#081a33', '#061226'], (y - SEA) / 110, x, y));
	for (const [a, b, w] of [[150, 118, 9], [186, 160, 14], [226, 214, 10], [262, 268, 16], [298, 316, 9]])
		bg.fill(`M${a} ${SEA}L${a + w} ${SEA}L${b + w * 2} 170L${b} 170Z`, (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] > 0.45 + ((y - SEA) / 100) * 0.55 ? ramp(['#6cc7b8', '#3f97a3', '#2a7391', '#1d5f82'], (y - SEA) / 80, x, y) : null));
	const beach = 'M0 48C30 47 60 51 84 59C104 66 116 78 128 98C140 122 150 150 178 180L0 180Z';
	bg.fill(beach, (x, y) => (y < SEA ? ramp(['#ffe2ac', '#eebf85', '#d99d6c'], (y - 48) / 18, x, y) : ramp(['#a9a07c', '#6f8a80', '#44697a', '#2a4a68', '#183252', '#0d2140'], (y - SEA) / 105, x, y)));
	for (let i = 0; i < 90; i++) { const x = Math.floor(rnd() * 80), y = 53 + Math.floor(rnd() * 11); if (y > 50 + x * 0.12) bg.set(x, y, rnd() > 0.5 ? '#c48a5e' : '#fff0c8'); }
	for (let i = 0; i < 26; i++) { const x = 95 + rnd() * 70, y = 166 + rnd() * 10; bg.line(`M${x} 180Q${x + 3} ${y - 6} ${x - 2} ${y - 14 - rnd() * 10}`, 1, '#0d3a4a'); }
	const shark = L(), a = (17 * Math.PI) / 180, k = 0.98, ox = 163, oy = 104;
	const tr = [Math.cos(a) * k, Math.sin(a) * k, -Math.sin(a) * k, Math.cos(a) * k, ox, oy];
	const loc = (x, y) => [((x - ox) * Math.cos(a) + (y - oy) * Math.sin(a)) / k, (-(x - ox) * Math.sin(a) + (y - oy) * Math.cos(a)) / k];
	const back = ['#8fb3b8', '#5f8794', '#3f6478', '#2a4a62'];
	const skin = (x, y) => { const [u, v] = loc(x, y); const mid = 5 + (u > 100 ? -(u - 100) * 0.12 : 0); return v > mid ? ramp(['#dfeae0', '#b4cbcb', '#7d9fa9'], (v - mid) / 17, x, y) : ramp(back, (v + 26) / 28 + 0.1, x, y); };
	const fin = (x, y) => ramp(['#5f8794', '#3f6478', '#2a4a62', '#1f3a52'], (loc(x, y)[0] % 30) / 30, x, y);
	shark.fill('M60 -20C68 -36 78 -46 92 -50C88 -38 90 -28 97 -17Z', fin, tr).fill('M104 10L118 24L120 8Z', '#2a4a62', tr);
	shark.fill('M0 -4C16 -19 46 -27 80 -23C108 -19 126 -9 139 -4C146 -14 154 -26 166 -34C161 -18 160 -8 161 0C162 10 163 16 166 23C154 18 146 10 139 5C118 14 92 21 66 22C46 24 28 28 12 27C20 22 27 16 33 9C22 7 10 6 2 4Z', skin, tr);
	shark.fill('M2 4C10 6 22 7 33 9C27 16 20 22 12 27C12 20 12 12 2 4Z', '#4a1626', tr).fill('M10 8L31 10L16 21Z', '#8c2f3c', tr);
	for (let i = 0; i < 7; i++) shark.fill(`M${4 + i * 4} ${4 + i * 0.7}l3 .5l-1 5Z`, '#fbfff4', tr);
	for (let i = 0; i < 5; i++) shark.fill(`M${13 + i * 3.4} ${26 - i * 3.2}l3 -2.6l-2.6 -3Z`, '#fbfff4', tr);
	shark.oval(27, -7, 2.4, 2.4, '#081018', tr).rect(189, 105, 1, 1, '#ffffff');
	for (let i = 0; i < 5; i++) shark.line(`M${46 + i * 4} -8Q${43 + i * 4} 2 ${47 + i * 4} 10`, 1, '#2a4a62', tr);
	shark.fill('M54 14C58 28 66 40 80 46C80 34 80 24 76 14Z', fin, tr);
	const tank = L().line('M174 119L196 126', 9, (x, y) => ramp(['#ffffff', '#c9d6d6', '#8497a0', '#4b5d6b'], (y - (112 + (x - 170) * 0.32)) / 12, x, y)).rect(182, 117, 2, 10, '#e2662f').line('M168 116L170 118', 3, '#e2b13f').rect(164, 113, 5, 2, '#e2b13f').edge('#0a1a2a');
	const sign = L().rect(43, 40, 4, 20, (x) => (x < 45 ? '#b98352' : '#7d4f35')).rect(16, 11, 58, 31, '#f5ead0').rect(18, 13, 54, 27, '#b3252e').text('BEACH', 26, 15, '#fff6e0', 2).text('CLOSED', 22, 28, '#fff6e0', 2).edge('#3a2030');
	const rope = L().line('M292 68Q284 92 262 116', 1, '#d8c48c');
	const barrel = L().fill('M283 50L301 50Q304 60 301 70L283 70Q280 60 283 50Z', (x, y) => ramp(['#fff3a0', '#ffd02e', '#e79a14', '#a35c12'], (x - 280) / 23, x, y)).rect(281, 55, 22, 1, '#a35c12').rect(281, 64, 22, 1, '#a35c12').edge('#3a2418').rect(279, 69, 26, 1, '#bfeae0');
	const raft = L().rect(196, 58, 52, 4, (x, y) => (y === 58 ? '#f3cf96' : x % 8 === 4 ? '#6b4030' : '#b5794d')).rect(200, 62, 9, 6, (x, y) => (y > 65 ? '#8a3a2c' : '#d85a3c')).rect(235, 62, 9, 6, (x, y) => (y > 65 ? '#8a3a2c' : '#d85a3c')).rect(209, 62, 26, 2, '#6b4030').rect(222, 62, 1, 14, '#e8e8e0').rect(228, 62, 1, 14, '#e8e8e0').rect(222, 67, 7, 1, '#e8e8e0').rect(222, 71, 7, 1, '#e8e8e0').edge('#2a2238');
	const drift = (t) => Math.round(Math.sin(t * 0.9) * 2);
	return {
		bg, layers: [{ l: shark, dy: drift }, { l: rope }, { l: tank, o: 0, dy: drift }, { l: sign, o: 1 }, { l: barrel, o: 2, dy: (t) => Math.round(Math.sin(t * 2)) }, { l: raft, o: 3, dy: (t) => Math.round(Math.sin(t * 1.4 + 1)) }],
		anim(g, t) {
			for (let x = 90; x < W; x += 1) { const s = Math.sin(x * 0.21 + t * 1.7) + Math.sin(x * 0.09 - t); if (s > 0.7) { g.fillStyle = x > 236 && x < 280 ? '#fff0c0' : '#a5e0d2'; g.fillRect(x, SEA + (s > 1.4 ? 0 : 1), 1, 1); } }
			g.fillStyle = '#bfeae0';
			for (let i = 0; i < 9; i++) { const p = (t * (0.12 + i * 0.013) + i * 0.37) % 1; g.fillRect(Math.round(162 - i * 2 + Math.sin(t * 2 + i) * 3), Math.round(112 - p * 44), i % 3 ? 1 : 2, i % 3 ? 1 : 2); }
		},
	};
}

export default { '6A': jaws };
