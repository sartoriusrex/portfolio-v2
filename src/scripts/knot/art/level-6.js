import { W, H, L, BAYER, SKIN, across, dist, down, face, person, ramp, random, round } from '../pixel.js';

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

/** 6B. A dripping corridor. One light still blinks. */
function corridor() {
	const bg = L(), rnd = random(127);
	const steel = ['#7a9a98', '#4c6a70', '#30484f', '#1c2c36', '#101a22', '#080d14'];
	bg.rect(0, 0, W, H, (x, y) => ramp(steel, dist(x, y * 1.2, 150, 84) / 190 + 0.1, x, y));
	// Ribs toward a round hatch at the far end.
	for (let i = 0; i < 6; i++) { const k = 1 - i * 0.15, w = 172 * k, h = 100 * k; bg.line(`M${150 - w} ${84 + h}L${150 - w * 0.94} ${84 - h * 0.5}L${150 - w * 0.55} ${84 - h}L${150 + w * 0.55} ${84 - h}L${150 + w * 0.94} ${84 - h * 0.5}L${150 + w} ${84 + h}`, 9 - i, (x, y) => ramp(steel, dist(x, y, 130, 40) / 260 + 0.05, x, y)).line(`M${150 - w * 0.9} ${84 - h * 0.5}L${150 - w * 0.52} ${84 - h * 0.95}L${150 + w * 0.52} ${84 - h * 0.95}`, 1, '#9abcb4'); }
	bg.oval(150, 80, 27, 29, '#0a1018').oval(150, 80, 23, 25, round(['#d8ffe0', '#5ab09a', '#1f5058', '#0c1c28'], 150, 76, 28)).line('M150 55L150 105M127 80L173 80', 2, '#0a1018');
	bg.fill('M88 122L212 122L300 180L0 180Z', (x, y) => ramp(['#5a7878', '#34505a', '#1c2f3a', '#0c161e'], (y - 122) / 70 + ((x + y) % 8 < 1 || (x - y + 400) % 8 < 1 ? 0.25 : 0), x, y));
	for (const [x, y, x2] of [[0, 34, 84], [0, 44, 78], [320, 30, 224]]) bg.line(`M${x} ${y}Q${(x + x2) / 2} ${y + 14} ${x2} ${y + 20}`, 4, down(['#8aa8a0', '#2a3c44'], y, y + 20));
	for (let i = 0; i < 9; i++) bg.line(`M${20 + i * 34} ${rnd() * 8}q3 ${10 + rnd() * 16} -1 ${20 + rnd() * 20}`, 1, '#1a2830');
	// Something long and black hangs from the ceiling.
	const xeno = L().fill('M52 0Q56 26 76 34Q96 22 116 34Q130 42 128 52Q124 62 112 62L102 58Q92 50 80 48Q56 46 40 20L36 0Z', (x, y) => ramp(['#7a98a8', '#34485a', '#16202e', '#090c14'], (y - 14 + Math.sin(x * 0.2) * 4) / 46, x, y)).line('M78 40Q94 30 116 40', 2, '#a8c8d0').fill('M106 56L127 52L124 64L110 66Z', '#10161e'); for (let i = 0; i < 6; i++) xeno.rect(109 + i * 3, 56, 2, 3, '#e8f8f8').rect(111 + i * 2, 62, 1, 2, '#e8f8f8');
	xeno.line('M50 14L30 44L38 66M58 28L62 58L56 72', 4, across(['#4a6070', '#10161e'], 28, 64)).line('M38 66L34 76M38 66L41 77M56 72L52 82M56 72L60 82', 2, '#1c2834').line('M44 6Q18 10 12 34Q8 58 20 66L16 74', 3, '#243240').edge('#04060a');
	// The loader: yellow, stubborn, and built for lifting.
	const Y = ['#fff08a', '#ffc42e', '#d88a18', '#7a4a14'];
	const loader = L().line('M258 116L250 146L252 168M288 116L298 146L296 168', 12, across(Y, 244, 304)).rect(238, 166, 26, 8, '#5a6068').rect(284, 166, 26, 8, '#3c424a').fill('M246 62L300 62L306 120L242 120Z', across(Y, 242, 306)).fill('M256 70L290 70L292 112L254 112Z', '#1c2028').line('M258 74L288 108M288 74L258 108', 2, '#5a6068').line('M246 68L232 88L230 116', 11, across(Y, 224, 252)).line('M300 68L312 88L313 112', 10, across(['#ffc42e', '#7a4a14'], 296, 318)).fill('M222 114L238 114L236 122L240 138L233 138L230 124L227 138L220 138Z', across(['#c8d0d8', '#5a6068'], 220, 240)).fill('M306 110L319 110L319 136L314 136L312 120L309 134L304 134Z', '#5a6068').fill('M248 50L298 50L302 62L244 62Z', across(['#8a929a', '#3c424a'], 244, 302)).oval(273, 46, 6, 5, round(['#ffffff', '#ffb43a', '#a84a14'], 271, 44, 8)); for (let x = 244; x < 304; x += 10) loader.fill(`M${x} 114l5 0l-3 6l-5 0Z`, '#1c2028'); loader.edge('#0a0c10');
	// She has had enough of this ship.
	const woman = L(); person(woman, 172, 82, { top: ['#a8b088', '#74805c', '#444e3c'], legs: ['#8a9470', '#5a6448', '#363e30'], shoes: '#e8e8e0', left: [[-20, 28], [-32, 30]], right: [[18, 30], [-6, 32]] }).rect(159, 126, 26, 4, '#3a3428').line('M162 98L184 126', 3, '#3a3428').fill('M165 95L179 95L172 104Z', '#e8e0d0');
	woman.fill('M160 88Q155 78 162 72Q161 62 172 62Q184 61 184 72Q191 78 185 90Q182 94 180 88L179 74L165 74L164 88Q163 93 160 88Z', (x, y) => ((x * 3 + y * 5) % 7 < 2 ? '#8a5a38' : '#4a2c20')); face(woman, 172, 82); woman.fill('M163 78Q164 68 173 69Q182 68 181 78Q172 72 163 78Z', '#5a3828').edge('#0a0e12');
	const tracker = L().line('M150 116L146 124', 4, '#3a4038').fill('M118 100L144 96L148 114L122 118Z', across(['#a8b0a0', '#5a6458', '#2c342e'], 118, 148)).fill('M122 102L139 99L141 111L125 114Z', '#0c2c20').line('M127 111Q131 103 138 109', 1, '#4ae08a').rect(132, 103, 2, 2, '#c8ffd8').rect(142, 100, 2, 2, '#ff5a4a').line('M118 104L110 106', 4, '#6a7468').edge('#080c0a').edge('#8af0b0');
	const cat = L().line('M96 152Q110 152 108 138', 4, '#e88a3a').fill('M72 162Q70 144 82 140L98 142Q106 150 102 163Z', (x, y) => (x % 6 < 2 ? '#c8602a' : ramp(['#ffc078', '#e88a3a', '#a84e20'], (y - 138) / 28, x, y))).fill('M66 138L64 124L71 129L78 129L85 124L84 138Q82 147 75 147Q67 147 66 138Z', (x, y) => (y < 133 && x % 4 < 1 ? '#c8602a' : ramp(['#ffc078', '#e88a3a', '#a84e20'], (x - 64) / 24, x, y))).rect(69, 134, 3, 3, '#c8f08a').rect(78, 134, 3, 3, '#c8f08a').rect(70, 134, 1, 3, '#14180c').rect(79, 134, 1, 3, '#14180c').rect(74, 139, 3, 2, '#f0a0a0').fill('M71 142L79 142L75 152Z', '#fff4e0').rect(74, 160, 8, 4, '#fff4e0').rect(92, 160, 8, 4, '#fff4e0').edge('#140c0a');
	const egg = L().fill('M10 178Q4 150 20 134Q30 126 40 134Q56 150 50 178Z', (x, y) => ramp(['#d8c898', '#94845c', '#5a5040', '#2c2a2a'], dist(x, y, 22, 146) / 40 + (Math.abs((x - 30) * Math.sin(y * 0.1)) % 6 < 1 ? 0.18 : 0), x, y)).fill('M20 134Q16 124 24 128L30 134L37 127Q45 126 40 136L30 146Z', across(['#f0b8a0', '#b8605a', '#6a2c38'], 18, 44)).line('M30 134L30 146M24 130L30 140L37 130', 1, '#4a1c28').line('M8 178Q2 172 12 168M52 178Q60 174 48 166', 3, '#5a5040').edge('#0c0c10');
	return {
		start: 0.6, bg,
		layers: [{ l: xeno, dy: (t) => Math.round(Math.sin(t * 0.8) * 2) }, { l: loader, o: 0 }, { l: woman }, { l: tracker, o: 2 }, { l: cat, o: 1 }, { l: egg, o: 3 }],
		anim(g, t) {
			// A slow lamp over the hatch, the beep, and drops.
			const on = Math.sin(t * 1.8) > -0.2; g.fillStyle = on ? '#ffe890' : '#5a4a28'; g.fillRect(143, 40, 14, 4); if (on) { g.fillStyle = '#fffbe0'; g.fillRect(146, 41, 8, 1); }
			const p = (t * 0.8) % 1; g.fillStyle = '#8affb0'; g.fillRect(Math.round(133 - p * 4), Math.round(110 - p * 7), 1, 1); if (p > 0.7) g.fillRect(129, 104, 2, 2);
			g.fillStyle = '#a8d8d0'; for (let i = 0; i < 7; i++) { const q = (t * 0.55 + i * 0.31) % 1; g.fillRect([24, 66, 122, 198, 226, 206, 108][i], Math.round(20 + q * q * 140), 1, 3); }
		},
	};
}

/** 6C. An outpost in the snow, with a desert on one side and a jungle on the other. */
function outpost() {
	const bg = L(), rnd = random(131);
	const desert = (x, y) => x + Math.sin(y * 0.11) * 6 < 100, jungle = (x, y) => x + Math.sin(y * 0.13 + 1) * 6 > 226;
	bg.rect(0, 0, W, H, (x, y) => (desert(x, y) ? ramp(['#6ab0e0', '#b0dce8', '#f8e8c0'], y / 90, x, y) : jungle(x, y) ? ramp(['#7ab86a', '#3a7a48', '#1c4c38', '#0e2c28'], dist(x, y, 262, 30) / 120, x, y) : ramp(['#0e1840', '#1f3468', '#4a6a9a'], y / 100, x, y)));
	// Desert.
	bg.fill('M0 74L22 58L50 60L62 72L96 78L96 92L0 92Z', across(['#e8a070', '#a8604c'], 0, 96)); bg.rect(0, 88, 108, 92, (x, y) => (desert(x, y) ? ramp(['#ffe0a0', '#e8b468', '#b87c48', '#7a4c38'], (y - 88) / 96 + (Math.sin(x * 0.12 + y * 0.6) > 0.8 ? 0.12 : 0), x, y) : null)); bg.line('M12 88L12 66M12 76L4 72M12 72L20 68', 4, '#4a8a4a');
	// Snow, and the hut.
	bg.rect(94, 96, 140, 84, (x, y) => (desert(x, y) || jungle(x, y) ? null : ramp(['#ffffff', '#d8e8f8', '#a0b8dc', '#6a80b0'], (y - 96) / 90 + Math.abs(x - 162) / 300, x, y)));
	bg.rect(116, 44, 92, 56, (x, y) => (x % 12 < 1 ? '#4a3038' : ramp(['#b87860', '#7a4a4c', '#4a2e3c'], (x - 116) / 92, x, y))).fill('M108 46L124 30L200 30L216 46Z', down(['#ffffff', '#b8cce8'], 30, 46)).rect(130, 60, 20, 16, '#2a1c28').rect(132, 62, 16, 12, '#ffd070').rect(139, 62, 2, 12, '#2a1c28').rect(176, 58, 20, 42, '#3a2430').text('31', 157, 54, '#fff0d8', 2).line('M206 30L206 6M200 10L212 10', 1, '#a8b8d0');
	// Jungle.
	bg.rect(218, 118, 102, 62, (x, y) => (jungle(x, y) ? ramp(['#6a8a3c', '#42602e', '#28402a', '#142420'], (y - 118) / 64, x, y) : null)); for (const [x, w] of [[242, 9], [300, 13]]) bg.fill(`M${x - 5} 130L${x} 0L${x + w} 0L${x + w + 6} 130Z`, across(['#7a7a48', '#4a5438', '#202e28'], x - 3, x + w + 3)); for (let i = 0; i < 26; i++) { const x = 238 + rnd() * 82, y = rnd() * 44, d = rnd() > 0.5 ? 1 : -1; bg.fill(`M${x} ${y}Q${x + 9 * d} ${y - 10} ${x + 20 * d} ${y + 3}Q${x + 9 * d} ${y + 4} ${x} ${y}Z`, rnd() > 0.5 ? '#5aa048' : '#2a6a3c'); }
	// The thing under the sand.
	const worm = L().fill('M26 128Q22 96 40 84Q50 76 64 78L78 86L74 98Q62 100 58 110L62 128Z', (x, y) => ramp(['#d8a888', '#9a6c5c', '#5e3e40', '#34242c'], (x - 24) / 46 + (y % 6 < 1 ? 0.2 : 0), x, y)).fill('M62 78L82 84L80 92L68 90Z', across(['#a88068', '#4a3034'], 60, 84)).fill('M58 92L70 92L74 100L60 104Z', '#c84a4a').line('M68 94Q82 96 86 106M66 96Q78 102 78 114M64 98Q70 106 66 116', 3, across(['#e8848a', '#8a3040'], 62, 88)).edge('#20141a'); bg.oval(44, 128, 32, 6, '#b87c48').oval(44, 126, 28, 4, '#7a4c38');
	const boulder = L().fill('M8 168Q2 146 18 138Q36 128 56 136Q74 142 72 160Q72 172 58 174L20 174Z', (x, y) => ramp(['#ffd8b0', '#d89c78', '#9a665a', '#5a3c40'], dist(x, y, 26, 140) / 54 + (((x * 5 + y * 3) >> 3) % 5 === 0 ? 0.1 : 0), x, y)).line('M34 138L40 152L34 162M56 144L52 156', 1, '#7a4c48').edge('#24161a');
	// The pilot, warm hat, warmer flamethrower.
	const pilot = L(); person(pilot, 142, 84, { top: ['#c89a68', '#8a6244', '#4e3630'], legs: ['#6a7a98', '#44506c', '#283048'], shoes: '#2a2028', left: [[-20, 32], [-6, 40]], right: [[20, 30], [30, 34]] }).line('M130 126L178 116', 5, across(['#a8b0b8', '#4a525c'], 128, 180)).rect(176, 112, 6, 7, '#2a2e36').fill('M130 98L154 98L148 106L136 106Z', '#f0e0c8');
	pilot.fill('M132 84Q130 72 142 72Q155 72 152 84L152 92Q148 104 142 104Q135 104 132 92Z', '#7a4a30'); face(pilot, 142, 84); pilot.fill('M134 88Q136 86 142 88Q149 86 151 88L150 96Q146 102 142 102Q137 102 135 96Z', across(['#a86a44', '#6a3e2c'], 133, 152)).rect(138, 92, 7, 1, '#5a2420').fill('M120 78Q142 66 164 78Q142 84 120 78Z', across(['#8a6a4c', '#4a3630'], 120, 164)).fill('M132 76Q131 62 142 62Q154 62 152 76Z', across(['#a88460', '#5a4236'], 131, 154)).edge('#14101a');
	// A hunter you can hardly see, and three red dots.
	const hunter = L().fill('M262 44Q260 32 274 32Q288 32 286 44L286 58L300 66L304 92L298 116L292 116L294 90L290 84L292 146L282 146L276 108L268 146L258 146L260 84L254 92L254 116L246 116L246 88L250 66L262 58Z', (x, y) => { const v = Math.sin(x * 0.5 + Math.sin(y * 0.3) * 2); return v > 0.8 ? '#a8e0b0' : v > -0.35 ? null : ramp(['#6aa878', '#357050', '#1f4c40'], (y - 32) / 114, x, y); }).line('M262 44Q256 56 258 70M286 44Q292 56 290 70', 2, '#a8d8a8').rect(267, 43, 5, 2, '#ffe890').rect(276, 43, 5, 2, '#ffe890').edge('#7ac890');
	const mud = L().oval(268, 164, 42, 13, down(['#a87a50', '#6a4834', '#3a2824'], 151, 177)).oval(262, 161, 24, 6, down(['#c89868', '#7a5440'], 155, 167)).oval(290, 166, 10, 3, '#8a6044').line('M250 162Q262 158 274 162', 1, '#ffe0b0').edge('#180f12');
	const table = L().rect(158, 142, 46, 5, down(['#e8c8a0', '#9a7458'], 142, 147)).rect(162, 147, 5, 26, '#6a4c40').rect(195, 147, 5, 26, '#54383a').edge('#1a1218');
	const dish = L().oval(178, 137, 15, 5, across(['#ffffff', '#c0d4e8', '#7a90b0'], 163, 194)).oval(178, 136, 11, 3, '#c81c2c').line('M184 134Q190 116 202 118Q208 112 200 106', 2, across(['#fff0a0', '#ff8a2e', '#a85a3a'], 180, 210)).rect(182, 131, 4, 4, '#fff8d0').edge('#140e18');
	const dog = L().fill('M96 168L98 150Q92 146 96 138L100 126L104 132L110 126L114 134L122 138L121 144L113 146L114 150L136 148Q146 150 144 168L138 168L136 160L118 161L116 168L110 168L108 160L103 168Z', (x, y) => ramp(['#ffffff', '#c0ccd8', '#7a8698', '#444e64'], (y > 150 ? 0.1 : 0.34) + (x - 94) / 90 + ((x + y * 3) % 7 < 2 ? 0.12 : 0), x, y)).line('M143 152Q154 150 152 140', 5, '#7a8698').rect(108, 135, 2, 2, '#4ac8f0').rect(120, 138, 3, 2, '#14101a').line('M98 150L112 150', 3, '#d83a3a').edge('#14121c');
	return {
		start: 0.45, bg,
		layers: [{ l: hunter, dx: (t) => Math.round(Math.sin(t * 0.7) * 2) }, { l: worm, dy: (t) => Math.round(Math.sin(t * 1.3) * 2), clip: 130 }, { l: boulder, o: 1 }, { l: pilot }, { l: table }, { l: dish, o: 0 }, { l: mud, o: 2 }, { l: dog, o: 3 }],
		anim(g, t) {
			g.fillStyle = '#ffffff'; for (let i = 0; i < 34; i++) { const p = (t * 0.22 + i * 0.137) % 1, x = 104 + ((i * 29) % 116) + Math.sin(t + i) * 5; g.fillRect(Math.round(x), Math.round(p * 176), i % 4 ? 1 : 2, i % 4 ? 1 : 2); }
			for (let i = 0; i < 6; i++) { const p = (t * 1.6 + i * 0.17) % 1; g.fillStyle = p < 0.4 ? '#fff4a0' : '#ff7a2e'; g.fillRect(Math.round(182 + p * 9), Math.round(115 - p * 5 + Math.sin(i * 3) * 2), 2, 2); }
			const x = Math.round(160 + Math.sin(t * 0.9) * 5), y = Math.round(106 + Math.cos(t * 0.7) * 4); g.fillStyle = '#ff2a2a'; g.fillRect(x, y, 2, 2); g.fillRect(x - 2, y + 3, 2, 2); g.fillRect(x + 2, y + 3, 2, 2);
		},
	};
}

/** 6D. A door, a raft and a volleyball. And water, all the way round. */
function adrift() {
	const bg = L(), rnd = random(137), SEA = 72;
	bg.rect(0, 0, W, SEA, (x, y) => ((x - 118) / 64 < (BAYER[(y & 3) * 4 + (x & 3)] ?? 0) ? ramp(['#0c1238', '#1c2a5c', '#3a4a80'], y / SEA + x / 500, x, y) : ramp(['#3a6ab0', '#7ab0d8', '#ffe0b0'], y / SEA + (x - 150) / 600, x, y))); for (let i = 0; i < 40; i++) bg.set(Math.floor(rnd() * 130), Math.floor(rnd() * 54), '#ffffff');
	bg.oval(286, 52, 12, 12, '#fff8d8').rect(0, SEA, W, H - SEA, (x, y) => ramp(['#7ac8d0', '#3a90b0', '#22648e', '#16406a', '#0c2448'], (y - SEA) / 110 + (150 - x) / 560 + (Math.sin(x * 0.12 + y * 0.9) > 0.86 ? -0.14 : 0), x, y));
	// The unsinkable one.
	const ship = L().fill('M22 82L58 14L72 22L60 82Z', across(['#4a5070', '#24283c', '#12141f'], 24, 72)).line('M59 14L72 22', 3, '#d8a060').fill('M50 28L30 66L22 60L42 24Z', across(['#fff4dc', '#b0a8a8'], 22, 50)).fill('M60 18L70 22L64 40L58 36Z', '#a83a34'); for (let i = 0; i < 5; i++) ship.rect(43 - i * 4, 32 + i * 7, 2, 2, '#ffd860').rect(56 - i * 3, 40 + i * 8, 2, 2, '#ffd860'); ship.line('M38 34L22 26M32 46L16 38', 6, across(['#f0b060', '#a86a3a'], 14, 38)).edge('#0a0c18');
	bg.fill('M84 74L94 52L100 60L106 46L118 74Z', across(['#ffffff', '#a8d0e8', '#5a88b8'], 84, 118));
	// A trimaran made of leftovers.
	const boat = L().fill('M212 104L312 102L300 116L222 117Z', across(['#c0907a', '#7a5a5a', '#46384a'], 212, 312)).line('M200 116L238 118M286 118L318 114', 6, across(['#a88a80', '#4a3c4a'], 200, 318)).line('M262 104L262 20', 3, '#8a7a78').fill('M265 22Q304 54 300 94L265 96Z', (x, y) => ramp(['#ffe8c0', '#d8a884', '#966a68'], (x - 265) / 40 + (y % 14 < 1 ? 0.25 : 0), x, y)).fill('M259 30Q236 58 232 96L259 96Z', across(['#e8b890', '#a87870'], 232, 260)).rect(270, 60, 12, 10, '#7a9a98').edge('#1a1624');
	const child = L().line('M234 112L230 124M244 112L248 124', 5, SKIN[1]).fill('M228 88Q239 82 250 88L252 114L226 114Z', across(['#e8c8a0', '#b08a70', '#74564c'], 226, 252)).line('M229 90L223 104M249 90L255 104', 4, across(SKIN, 220, 256)).fill('M230 82Q228 66 239 66Q251 66 248 82L250 90Q239 94 228 90Z', across(['#e8c078', '#a87444', '#6a4634'], 228, 250)).edge('#1c1420');
	const chart = L().oval(239, 101, 9, 9, across(['#fff4d0', '#e0c090'], 230, 248)).line('M232 100Q236 94 240 99T246 102M236 107L240 104L243 107', 1, '#3a4a6a').fill('M239 94L242 99L239 98L236 99Z', '#c83a3a').edge('#3a2a30').edge('#ffe8a0');
	// The castaway and his best friend.
	const raft = L(); for (let i = 0; i < 5; i++) raft.fill(`M${112 + i * 2} ${140 + i * 5}L${206 - i} ${138 + i * 5}L${206 - i} ${143 + i * 5}L${112 + i * 2} ${145 + i * 5}Z`, (x, y) => (x < 118 + i * 2 ? '#f0d0a0' : ramp(['#d8a878', '#9a6c50', '#5a3e3c'], (y - 138 - i * 5) / 6, x, y))); raft.line('M134 138L136 164M184 138L183 164', 2, '#fff0c8').edge('#1c1420');
	const man = L(); man.line('M150 134L136 144L152 148', 8, across(SKIN, 134, 156)).line('M162 134L176 144L166 150', 8, across(['#e0a071', '#8a523d'], 158, 180)).fill('M144 98Q156 92 168 98L167 130L145 130Z', across(SKIN, 144, 170)).fill('M144 128L168 128L172 140L140 140Z', '#8a7a68').line('M146 100L134 114L128 120', 6, SKIN[0]).line('M166 100L176 114L172 126', 6, SKIN[1]).fill('M144 88Q138 66 156 65Q175 66 168 88L172 100L163 98L150 98L141 100Z', (x, y) => ((x + y) % 5 < 2 ? '#d8a868' : '#a87440')); face(man, 156, 82); man.fill('M148 85Q152 84 156 86Q161 84 165 85L165 94Q163 108 156 110Q149 106 147 94Z', across(['#d8a868', '#8a5c38'], 146, 166)).rect(152, 90, 8, 1, '#7a3a30').fill('M147 77Q147 69 156 69Q166 69 165 77Q156 73 147 77Z', '#c89858').edge('#1c1218');
	const ball = L().oval(116, 126, 13, 13, round(['#ffffff', '#f4ece0', '#c0b8c0', '#8a84a0'], 111, 120, 23)).line('M105 119Q116 124 128 119M106 134Q116 129 126 134', 1, '#a8a0b0').fill('M108 122Q110 116 114 119Q117 114 120 119Q125 117 125 124Q126 134 118 135Q108 136 107 129Z', across(['#e8483a', '#a82430'], 106, 126)).rect(112, 122, 2, 4, '#fff8f0').rect(119, 122, 2, 4, '#fff8f0').line('M112 130Q116 133 121 130', 1, '#fff8f0').line('M112 114L109 105M116 113L116 102M120 114L124 105', 2, '#d8b868').edge('#1c1420');
	// The door, and a whistle on a floating crate.
	const door = L().fill('M14 142L88 132L98 154L22 166Z', (x, y) => ramp(['#e8b888', '#b07c58', '#74503f', '#48323a'], (y - 132) / 38 + ((x + y) % 9 === 0 ? 0.12 : 0), x, y)).line('M24 146L48 142L53 157L31 160ZM58 141L82 137L88 151L63 155Z', 2, '#5a3a34').line('M50 141L57 157', 2, '#f0c898').oval(88, 146, 2, 2, '#ffd24a').line('M14 142L88 132', 1, '#f0f8ff').edge('#121c34');
	const crate = L().fill('M262 146L302 144L306 164L266 167Z', (x, y) => (y % 7 < 1 ? '#4a302c' : ramp(['#d8a070', '#8a5a48', '#54383a'], (x - 262) / 44, x, y))).edge('#121c34');
	const whistle = L().fill('M268 128L292 124L293 131L284 133Q287 144 277 145Q266 145 267 135Z', across(['#ffffff', '#c8d4e0', '#74849c'], 266, 294)).oval(276, 137, 4, 4, '#3a4a68').rect(277, 128, 5, 2, '#2a3854').line('M267 138Q256 142 262 150Q270 154 274 148', 1, '#e8c87a').edge('#0e1428').edge('#fff0b0');
	const wave = (a) => (t) => Math.round(Math.sin(t * 1.2 + a) * 2);
	return {
		start: 0.5, bg,
		layers: [{ l: ship, dy: (t) => Math.round(Math.sin(t * 0.4) * 2 + 2), clip: 80 }, { l: boat, dy: wave(2) }, { l: child, dy: wave(2) }, { l: chart, o: 2, dy: wave(2) }, { l: raft, dy: wave(0) }, { l: man, dy: wave(0) }, { l: ball, o: 0, dy: wave(0) }, { l: door, o: 3, dy: wave(1) }, { l: crate, dy: wave(3) }, { l: whistle, o: 1, dy: wave(3) }],
		anim(g, t) {
			for (let i = 0; i < 46; i++) { const y = 76 + ((i * 17) % 100), x = (i * 53 + t * (4 + (i % 3) * 2)) % 330 - 6; if ((x > 100 && x < 214 && y > 60 && y < 170) || (x > 196 && y > 80 && y < 124) || (x < 102 && y > 124 && y < 170) || (x > 254 && y > 120)) continue; g.fillStyle = i % 3 ? '#a8e0e8' : '#ffffff'; g.fillRect(Math.round(x), y, 3 + (y > 120 ? 3 : 0), 1); }
			g.fillStyle = '#e8f8ff'; for (let i = 0; i < 8; i++) g.fillRect(Math.round(22 + i * 6 + Math.sin(t * 2 + i) * 2), 79 + (i % 2), 3, 1);
		},
	};
}

export default { '6A': jaws, '6B': corridor, '6C': outpost, '6D': adrift };
