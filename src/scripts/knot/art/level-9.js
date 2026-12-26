import { W, H, L, BAYER, SKIN, across, dist, down, face, person, ramp, random, round } from '../pixel.js';

const DARK = ['#c08a68', '#8a5a42', '#5a382c', '#3a2420'];

/** 9A. A barracks. Every bed is perfect except one. */
function barracks() {
	const bg = L(), FL = 128, VX = 150, VY = 62;
	bg.rect(0, 0, W, FL, (x, y) => ramp(['#e8ecd0', '#b8c4a4', '#84947e', '#566660', '#36444a'], dist(x, y, VX, VY) / 210 + (y > 86 ? 0.14 : 0), x, y)).rect(0, 85, W, 2, '#4a5a50');
	bg.rect(0, FL, W, H - FL, (x, y) => { const u = (x - VX) / (y - 90); return ramp(['#f0e0b0', '#c09868', '#8a6448', '#563e38'], (y - FL) / 60 + (Math.abs(u) > 0.5 ? 0.25 : 0) + (Math.abs((y - FL) % 9) < 1 ? 0.12 : 0), x, y); });
	bg.fill('M0 0L320 0L240 26L70 26Z', down(['#6a7a70', '#c8d0b4'], 0, 26)); for (const x of [96, 150, 204]) bg.rect(x - 14, 22, 28, 3, '#fffff0').line(`M${x} 0L${x} 22`, 1, '#4a5a50');
	// Rows of bunks, all alike.
	const R = Math.round;
	for (const [x, k] of [[88, 0.5], [60, 0.66], [212, 0.5], [240, 0.66]]) { const w = R(22 * k) * 2, y = R(74 - 20 * k), a = R(5 * k) + 1, b = R(7 * k); for (const j of [0, R(34 * k)]) bg.rect(x - w / 2, y + j, w, a, '#f4f4e8').rect(x - w / 2, y + j + a, w, b, '#5a6a48').rect(x - w / 2, y + j, R(w * 0.25), a, '#c8d0c8'); for (const q of [-1, 1]) bg.rect(x + (q * w) / 2 - 1, y - R(8 * k), 2, R(76 * k), '#6a7478'); }
	bg.rect(132, 40, 36, 46, '#6a4a38').rect(135, 43, 30, 43, down(['#d8f0f8', '#a8c8c8'], 43, 86)).rect(149, 43, 2, 43, '#6a4a38');
	// The one that isn't made.
	const bunk = L(); for (const x of [6, 74]) bunk.rect(x, 48, 5, 116, across(['#c8d0d4', '#6a7680', '#38424c'], x, x + 5)); bunk.rect(8, 66, 68, 7, '#f0f0e4').rect(8, 72, 68, 12, across(['#8a9a68', '#4e5c40'], 8, 76)).rect(12, 60, 20, 8, '#ffffff').rect(8, 124, 68, 8, '#e8e4d8').fill('M20 118Q34 108 46 116Q60 106 80 118Q90 132 84 156Q72 164 64 150Q54 140 42 146Q26 142 20 118Z', (x, y) => ramp(['#a8b880', '#6e8054', '#46543c', '#2c362e'], Math.abs(Math.sin(x * 0.16 + y * 0.09)) * 0.7 + (y - 108) / 120, x, y)).fill('M8 116L28 112L30 126L10 128Z', '#fffbf0').line('M8 100L76 100', 2, '#8a949c').edge('#141a18');
	// The drill sergeant. You can almost hear him.
	const sarge = L(); person(sarge, 128, 82, { top: ['#c8b888', '#948460', '#605440'], legs: ['#8a9468', '#5e6848', '#3a4234'], shoes: '#1a181c', left: [[-22, 30], [-13, 42]], right: [[22, 30], [13, 42]] }).rect(116, 126, 25, 4, '#4a5438').rect(125, 125, 6, 6, '#ffd24a').line('M128 100L128 124', 2, '#4a5438').rect(132, 104, 7, 3, '#d8343e').rect(132, 107, 7, 2, '#ffd24a'); face(sarge, 128, 82, { brow: '#4a2c20' }); sarge.line('M122 78L126 80M136 78L131 80', 2, '#4a2c20').oval(129, 90, 3.6, 3, '#5a1420').rect(127, 88, 5, 1, '#ffffff').fill('M108 72Q128 62 148 72Q128 78 108 72Z', across(['#a8885c', '#5e4a38'], 108, 148)).fill('M118 70Q118 60 122 58L126 62L129 56L134 61Q139 60 138 71Z', across(['#c0a070', '#7a6044'], 117, 139)).edge('#14120f');
	// A major with a gold tooth and a very small army.
	const major = L(); person(major, 222, 80, { top: ['#8a9a6a', '#5c6a48', '#364034'], legs: ['#8a9a6a', '#5c6a48', '#364034'], shoes: '#1a181c', skin: DARK, left: [[-21, 26], [-10, 34]], right: [[21, 26], [10, 34]] }); for (const [x, y] of [[214, 102], [226, 110], [216, 118], [230, 100], [210, 140], [232, 136], [214, 152]]) major.oval(x, y, 3, 2, '#3a4634').rect(x + 2, y + 1, 3, 1, '#a8a878'); major.line('M212 114L232 114', 6, '#5c6a48').oval(212, 114, 3.4, 3.4, DARK[0]).oval(232, 114, 3.4, 3.4, DARK[1]); face(major, 222, 80, { skin: DARK, brow: '#1a1010', mouth: '#4a2420' }); major.rect(219, 86, 8, 3, '#fffbf0').rect(224, 86, 2, 2, '#ffd24a').fill('M212 74Q211 64 222 64Q234 64 232 74L230 71L214 71Z', '#1a1414').edge('#10120e');
	const kids = L(); for (const [x, c, s] of [[262, SKIN, '#d8b060'], [282, DARK, '#1c1414'], [302, SKIN, '#6a3a28']]) kids.line(`M${x - 3} 144L${x - 4} 160M${x + 3} 144L${x + 4} 160`, 5, '#5c6a48').rect(x - 8, 159, 7, 4, '#1a181c').rect(x + 1, 159, 7, 4, '#1a181c').fill(`M${x - 8} 122L${x + 8} 122L${x + 7} 146L${x - 7} 146Z`, across(['#8a9a6a', '#4a583e'], x - 8, x + 8)).line(`M${x - 7} 124L${x - 8} 140M${x + 7} 124L${x + 8} 140`, 4, '#6a7a52').oval(x, 112, 6.4, 7.4, across(c, x - 8, x + 9)).fill(`M${x - 7} 112Q${x - 7} 102 ${x} 102Q${x + 8} 102 ${x + 7} 112L${x + 4} 108L${x - 4} 108Z`, s).rect(x - 3, 112, 2, 1, '#1a1018').rect(x + 2, 112, 2, 1, '#1a1018').rect(x - 1, 116, 3, 1, '#7a3a30'); kids.edge('#10120e');
	const boots = L(); for (const x of [146, 162]) boots.fill(`M${x} 138L${x + 12} 138L${x + 12} 154L${x + 20} 160L${x + 20} 168L${x - 1} 168Z`, across(['#6a6a80', '#2c2c3a', '#101018'], x - 2, x + 20)).rect(x - 1, 167, 22, 3, '#0c0c12').line(`M${x + 3} 142L${x + 3} 158`, 1, '#e8f0ff').line(`M${x + 14} 160L${x + 18} 162`, 1, '#ffffff').line(`M${x + 7} 144L${x + 12} 145M${x + 7} 148L${x + 12} 149`, 1, '#a8a8b8'); boots.edge('#06060a').edge('#f0e8c0');
	const train = L().line('M202 177L306 177', 2, '#6a7478').rect(208, 158, 26, 13, across(['#ff8a5a', '#d8343e', '#7a1c30'], 208, 234)).rect(208, 146, 11, 13, '#3a7ad0').rect(206, 143, 15, 4, '#ffd24a').rect(211, 149, 5, 5, '#d8f0ff').rect(226, 148, 5, 10, '#2a2a38').rect(224, 146, 9, 3, '#ffd24a').fill('M234 164L240 171L234 171Z', '#ffd24a').rect(244, 158, 22, 13, across(['#ffe45c', '#d89a20'], 244, 266)).rect(272, 158, 22, 13, across(['#8ae05a', '#2c8a3e'], 272, 294)).line('M236 168L244 168M266 168L272 168', 2, '#2a2a38'); for (const x of [212, 221, 230, 249, 261, 277, 289]) train.oval(x, 172, 4, 4, '#2a2a38').oval(x, 172, 1.6, 1.6, '#ffe890'); train.edge('#10121a');
	const nut = L().rect(92, 158, 44, 18, across(['#9aa478', '#66704e', '#3e4634'], 92, 136)).rect(90, 154, 48, 5, '#b8c090').rect(110, 162, 8, 5, '#c8d0d4').edge('#10140e').oval(114, 147, 15, 9, round(['#ffe0a0', '#e8a04a', '#a86028', '#6a3818'], 109, 142, 20)).oval(114, 144, 11, 4, '#fff8f0').oval(126, 149, 4, 3.4, '#d8283c').line('M127 151L128 156', 2, '#b01c34').edge('#241410');
	return {
		start: 0.45, bg,
		layers: [{ l: bunk, o: 1 }, { l: sarge, dy: (t) => (Math.sin(t * 5) > 0.5 ? 1 : 0) }, { l: major }, { l: kids }, { l: nut, o: 3 }, { l: boots, o: 0 }, { l: train, o: 2, dx: (t) => Math.round(Math.sin(t * 0.8) * 5) }],
		anim(g, t) {
			g.fillStyle = '#ffffe8'; for (let i = 0; i < 12; i++) { const p = (i * 0.618 + t * 0.05) % 1; g.fillRect(Math.round(90 + ((i * 41) % 130)), Math.round(28 + p * 60), 1, 1); }
			for (let i = 0; i < 3; i++) { const p = (t * 0.5 + i * 0.33) % 1; g.fillStyle = '#f0f0e8'; g.fillRect(Math.round(228 + Math.sin(t * 0.8) * 5 + p * 10), Math.round(145 - p * 14), 2 + Math.round(p * 2), 2); }
		},
	};
}

/** 9B. A bench, a feather, and a road that goes on and on. */
function bench() {
	const bg = L(), rnd = random(173);
	bg.rect(0, 0, W, 130, down(['#5a9ad8', '#9accec', '#e8f0e0', '#ffe8c0'], 0, 92)); for (const [x, y, w] of [[60, 20, 50], [220, 16, 60], [286, 36, 44], [150, 40, 36]]) bg.oval(x, y, w * 0.6, 5, '#ffffff').oval(x + 9, y - 4, w * 0.3, 5, '#ffffff');
	// The mesas, and the road straight through them.
	bg.fill('M150 92L156 64L184 62L190 74L200 92ZM214 92L222 50L230 48L234 58L250 60L258 92ZM274 92L280 58L304 56L312 70L320 72L320 92Z', (x, y) => ramp(['#f0a078', '#b8604e', '#7a3e48'], (y - 48) / 44 + (y % 9 < 1 ? 0.2 : 0), x, y)).rect(120, 90, 200, 90, (x, y) => ramp(['#f0c088', '#d08a5a', '#985a44', '#6a3e3a'], (y - 90) / 92 + ((x * 3 + y * 7) % 19 === 0 ? 0.25 : 0), x, y));
	bg.fill('M246 90L252 90L330 180L176 180Z', (x, y) => ramp(['#b8b4b8', '#7a7884', '#4c4a5a'], (y - 90) / 90, x, y)); for (let i = 0; i < 6; i++) { const y = 94 + i * i * 3.2, h = 2 + i * 2; bg.fill(`M${249 + (y - 90) * 0.05} ${y}l${1 + i * 0.6} 0l${h * 0.1} ${h}l${-1.4 - i * 0.6} 0Z`, '#ffe45c'); }
	// The town square, oaks and moss.
	bg.fill('M0 108Q70 98 150 106L176 126L170 180L0 180Z', (x, y) => ramp(['#b8d068', '#7aa04a', '#4e7440', '#2e4a36'], (y - 100) / 82, x, y)).fill('M0 152L190 150L176 180L0 180Z', (x, y) => (y % 8 < 1 || (x + (Math.floor(y / 8) & 1) * 9) % 18 < 1 ? '#8a5a50' : ramp(['#e8b8a0', '#c08878', '#8a5e5a'], (y - 150) / 32, x, y)));
	bg.fill('M18 112L28 40L42 40L48 112Z', across(['#8a6a50', '#54403a', '#34292c'], 18, 48)).line('M34 52Q60 40 84 20M32 60Q14 44 0 34', 7, across(['#6a5044', '#42343a'], 0, 90)); for (const [x, y, r] of [[8, 14, 26], [40, 6, 30], [76, 10, 26], [104, 18, 18]]) bg.oval(x, y, r, r * 0.7, (i, j) => ramp(['#a8c858', '#5e9040', '#345e38', '#1f3e34'], dist(i, j, x - 6, y - 12) / (r * 1.3) + (((i * 5 + j * 3) >> 2) % 5 < 1 ? 0.18 : 0), i, j)); for (let i = 0; i < 16; i++) { const x = 6 + i * 7; bg.line(`M${x} ${22 + rnd() * 8}q3 9 0 ${14 + rnd() * 12}`, 1, '#a8b890'); }
	bg.rect(128, 38, 3, 90, '#4a4450').rect(116, 34, 27, 15, '#3a6aa8').text('BUS', 121, 37, '#ffffff', 2);
	const seat = L(); for (const y of [92, 100, 108]) seat.rect(16, y, 120, 5, down(['#e8b078', '#9a6448'], y, y + 5)); seat.rect(10, 122, 132, 7, down(['#f0c088', '#a86c4a'], 122, 129)); for (const x of [20, 128]) seat.rect(x, 90, 5, 76, '#3a3a48').rect(x - 6, 162, 17, 4, '#3a3a48'); seat.edge('#1c1620');
	// He is happy to tell you all about it.
	const man = L(); man.line('M68 126L92 128L92 160M58 126L78 130L78 162', 9, across(['#f0e8d0', '#c8b898', '#94846e'], 56, 98)).rect(72, 160, 15, 6, '#8a5a3c').rect(88, 158, 15, 6, '#7a4c34').fill('M50 88Q64 80 78 88L80 128L48 128Z', across(['#fff8e4', '#d8ccac', '#a09478'], 48, 81)).fill('M61 84L68 84L70 112L64 116L59 112Z', '#8ab0d8').line('M64 88L64 112', 2, '#4a6a98').line('M52 90L40 106L54 116', 7, across(['#fff8e4', '#b8a888'], 36, 56)).line('M77 90L90 104L88 116', 7, across(['#e8dcc0', '#a09478'], 74, 94)).oval(56, 117, 3.6, 3.6, SKIN[0]).oval(88, 118, 3.6, 3.6, SKIN[1]); face(man, 64, 70, { brow: '#6a4430' }); man.fill('M55 68Q54 58 64 58Q75 58 73 68L71 63Q64 61 57 64Z', '#5a3c2c').rect(62, 77, 6, 1, '#a85a48').edge('#1c1620');
	const chocs = L().fill('M104 116L132 112L140 122L111 127Z', across(['#fffbf0', '#e8dcd8', '#b0a0a8'], 104, 140)).fill('M107 117L131 114L136 121L112 125Z', '#6a3a30'); for (const [x, y, c] of [[112, 118, '#a8643c'], [119, 117, '#3a1c1a'], [126, 116, '#e8c8a0'], [115, 122, '#3a1c1a'], [122, 121, '#a8643c'], [130, 120, '#d8747c']]) chocs.oval(x, y, 2.6, 1.8, c); chocs.fill('M104 116L132 112L128 96L100 101Z', across(['#ff7a8a', '#c82a44', '#7a1430'], 100, 132)).line('M102 108L130 104', 2, '#ffe0a0').edge('#1c1218');
	// Again, but bearded, a long way down the road.
	const runner = L().line('M244 98L236 108L228 106M246 98L254 106L252 116', 3, SKIN[1]).fill('M240 84L250 83L251 100L240 100Z', across(['#ffe45c', '#d89a28'], 240, 251)).rect(240, 97, 11, 5, '#d8343e').line('M241 86L234 92L238 97M250 86L257 91L254 84', 2, SKIN[0]).oval(246, 76, 4, 5, SKIN[1]).fill('M242 78Q246 88 250 78L250 84L243 85Z', '#7a4a30').rect(241, 71, 10, 4, '#d8343e').rect(250, 74, 4, 1, '#d8343e').rect(225, 104, 5, 3, '#ffffff').rect(250, 115, 6, 3, '#ffffff').edge('#241820');
	const shoes = L(); for (const [x, y] of [[150, 146], [158, 158]]) shoes.fill(`M${x} ${y}L${x + 10} ${y - 2}Q${x + 14} ${y + 6} ${x + 28} ${y + 8}Q${x + 32} ${y + 13} ${x + 29} ${y + 15}L${x} ${y + 15}Q${x - 3} ${y + 8} ${x} ${y}Z`, across(['#ffffff', '#f0ece8', '#b8b0b8'], x - 2, x + 32)).fill(`M${x + 6} ${y + 10}Q${x + 14} ${y + 10} ${x + 22} ${y + 5}L${x + 24} ${y + 7}Q${x + 16} ${y + 13} ${x + 7} ${y + 13}Z`, '#d8283c').rect(x - 1, y + 14, 31, 2, '#3a5aa8').rect(x + 1, y, 8, 2, '#3a5aa8').line(`M${x + 12} ${y + 2}L${x + 17} ${y + 1}M${x + 15} ${y + 5}L${x + 20} ${y + 3}`, 1, '#8a8a98'); shoes.edge('#1c1620');
	const feather = L().fill('M150 72Q150 52 172 44Q180 46 176 54Q170 68 154 76Z', (x, y) => ramp(['#ffffff', '#f0f4ff', '#a8b8d8'], (y - 44 + (x - 150) * 0.2) / 36 + ((x + y * 2) % 7 < 1 ? 0.2 : 0), x, y)).line('M146 82Q156 64 174 48', 1, '#8a98b8').edge('#3a4a70');
	const net = L().line('M262 172L286 118L310 168', 3, across(['#d8a868', '#8a5a40'], 262, 310)).fill('M286 120L268 160Q274 178 288 178Q304 178 306 162Z', (x, y) => ((x + y) % 6 === 0 || (x - y + 300) % 6 === 0 ? '#e8f0d8' : null)); for (const [x, y] of [[282, 164], [291, 168], [286, 154]]) net.line(`M${x} ${y}q5 -4 7 1q1 4 -4 5`, 3, '#ff9a80'); net.oval(286, 118, 3, 3, '#ffd24a').edge('#2a1c20');
	return {
		start: 0.35, bg,
		layers: [{ l: runner, dy: (t) => (Math.sin(t * 7) > 0 ? 1 : 0) }, { l: seat }, { l: man }, { l: chocs, o: 3 }, { l: shoes, o: 0 }, { l: net, o: 2 }, { l: feather, o: 1, dx: (t) => Math.round(Math.sin(t * 0.8) * 8), dy: (t) => Math.round(Math.sin(t * 1.6) * 4) }],
		anim(g, t) {
			g.fillStyle = '#4a4a68'; for (let i = 0; i < 3; i++) { const x = (t * 6 + i * 34) % 220 + 110, y = 26 + i * 6; g.fillRect(Math.round(x), y, 1, 1); const f = Math.sin(t * 6 + i) > 0 ? -1 : 1; g.fillRect(Math.round(x) - 2, y + f, 2, 1); g.fillRect(Math.round(x) + 1, y + f, 2, 1); }
			g.fillStyle = '#e8c8a0'; for (let i = 0; i < 3; i++) { const p = (t * 1.2 + i * 0.33) % 1; g.fillRect(Math.round(238 - p * 8), Math.round(118 - p * 3), 2, 1); }
		},
	};
}

/** 9C. A bridge in a broken town. The jungle starts on the other side. */
function bridge() {
	const bg = L(), rnd = random(179);
	const wild = (x, y) => x + Math.sin(y * 0.12) * 7 > 196;
	bg.rect(0, 0, W, H, (x, y) => (wild(x, y) ? ramp(['#ffb060', '#e0704a', '#8a3c4c', '#40243c'], y / 104, x, y) : ramp(['#98a0a0', '#b8bab0', '#d8d4c0', '#c0b8a8'], y / 100, x, y)));
	// The town.
	for (const [x, y, w, d] of [[0, 30, 44, 'M0 30L10 18L18 28L30 22L44 40'], [48, 50, 34, 'M48 50L58 40L66 52L82 46'], [150, 40, 38, 'M150 40L164 28L172 42L188 36']]) { bg.fill(`${d}L${x + w} 124L${x} 124Z`, (i, j) => ramp(['#a89c90', '#78706e', '#4c484e'], (i - x) / w + (j % 8 === 0 || (i + (Math.floor(j / 8) & 1) * 7) % 14 === 0 ? 0.14 : 0), i, j)); for (let i = x + 5; i < x + w - 7; i += 12) for (let j = y + 18; j < 110; j += 20) bg.rect(i, j, 6, 10, '#34343c').rect(i, j, 6, 2, '#c8bca8'); }
	bg.fill('M92 26L104 4L116 26L116 124L92 124Z', across(['#b0a498', '#6a6468', '#46444e'], 92, 116)).rect(99, 36, 10, 16, '#c8d0d0').rect(103, 0, 2, 8, '#4a484e'); bg.rect(0, 122, 200, 58, (x, y) => (wild(x, y) ? null : ramp(['#a89e90', '#7c7470', '#504c52', '#343238'], (y - 122) / 58 + ((x * 7 + y * 5) % 23 === 0 ? 0.3 : 0), x, y)));
	for (let i = 0; i < 46; i++) { const x = rnd() * 186, y = 122 + rnd() * 26, r = 1 + rnd() * 4; bg.oval(x, y, r, r * 0.6, rnd() > 0.5 ? '#c0b4a4' : '#46444a'); }
	bg.fill('M0 138Q96 104 196 134L196 146Q96 118 0 152Z', across(['#c8bca8', '#8a8078', '#5a5458'], 0, 196)); for (let x = 6; x < 194; x += 17) { const y = 138 - 24 * (1 - ((x - 98) / 98) ** 2); bg.rect(x, y - 9, 5, 12, '#8a8078'); }
	// The jungle, and three helicopters against the sun.
	bg.oval(262, 46, 24, 24, (x, y) => (wild(x, y) ? '#ffe8a0' : null)); for (const [x, y] of [[224, 26], [250, 34], [290, 20]]) bg.oval(x, y, 6, 3, '#2c1c30').line(`M${x + 5} ${y}L${x + 14} ${y - 1}M${x - 9} ${y - 5}L${x + 9} ${y - 5}M${x} ${y - 5}L${x} ${y}`, 1, '#2c1c30');
	bg.fill('M196 118Q214 88 230 100Q246 78 264 96Q284 76 300 94L320 82L320 180L190 180Z', (x, y) => ramp(['#5e7a3c', '#36542f', '#1f3828', '#12221f'], (y - 80) / 90 + (((x * 5 + y * 3) >> 2) % 5 < 1 ? -0.2 : 0), x, y)); for (const x of [214, 312]) { bg.line(`M${x} 170Q${x + 4} 110 ${x - 2} 62`, 4, '#3a2c2a'); for (const [a, b] of [[-22, 6], [-16, -10], [0, -14], [15, -10], [22, 6]]) bg.line(`M${x - 2} 62Q${x - 2 + a * 0.6} ${54 + b} ${x - 2 + a} ${66 + b}`, 3, '#24402c'); }
	const captain = L(); person(captain, 72, 76, { top: ['#a09a70', '#6e6a50', '#444438'], legs: ['#8a8a78', '#5c5c54', '#3a3a3a'], shoes: '#4a3428', left: [[-20, 32], [-8, 40]], right: [[20, 32], [8, 40]] }).line('M62 94L82 124M82 94L62 122', 2, '#4a4434').rect(60, 122, 25, 4, '#4a4434').rect(59, 126, 6, 7, '#6e6a50').rect(80, 126, 6, 7, '#5a5644'); face(captain, 72, 76, { brow: '#4a3428' }); captain.fill('M60 72Q58 56 72 56Q87 56 85 72Q73 67 60 72Z', across(['#9a9a70', '#5e6048', '#3a3e34'], 59, 87)).line('M63 74L66 88M82 74L79 88', 1, '#3a3428').rect(70, 59, 4, 6, '#e8e4d0').line('M66 85Q72 88 79 85', 1, '#8a6a54').edge('#141418');
	// The other one, arms up to the sky.
	const fall = L().line('M262 148L252 160L240 168M272 148L282 158L294 166', 8, across(['#6a7a4a', '#34442f'], 238, 298)).fill('M256 114Q267 108 278 114L279 148L255 148Z', across(['#8a9a5e', '#546640', '#2e3e2e'], 254, 280)).line('M258 116L246 98L240 78', 6, across(SKIN, 236, 260)).line('M276 116L288 98L296 80', 6, across(['#e0a071', '#8a523d'], 274, 298)).oval(240, 75, 3.4, 4, SKIN[0]).oval(296, 77, 3.4, 4, SKIN[1]); face(fall, 267, 98, { brow: '#4a3024', mouth: '#5a2420' }); fall.fill('M258 96Q256 84 267 84Q279 84 276 96L273 91L261 91Z', '#4a3024').rect(258, 90, 19, 3, '#5a7a4a').line('M259 148L276 148', 3, '#3a3428').edge('#100e14');
	const player = L().fill('M118 144L166 142L170 164L120 168Z', across(['#a87048', '#6a4434', '#3e2a2a'], 118, 170)).oval(140, 141, 20, 5, '#1c1820').oval(140, 141, 6, 1.8, '#d8483e').line('M162 141L150 141', 2, '#d8d0b8').fill('M162 138Q160 122 150 112Q168 100 182 112Q176 124 166 138Z', across(['#ffe8a0', '#d89a3c', '#7a4a24'], 150, 182)).oval(166, 111, 15, 6, across(['#a86a2c', '#4a2c1c'], 151, 181)).line('M170 154L178 154L178 148', 2, '#c8c8d0').edge('#14101a');
	const tags = L().line('M10 142Q16 128 30 132Q46 134 44 150', 1, '#e8e8f0').line('M10 142Q12 152 22 154', 1, '#e8e8f0'); for (const [x, y] of [[14, 152], [36, 150]]) tags.fill(`M${x + 3} ${y}L${x + 15} ${y + 1}Q${x + 19} ${y + 4} ${x + 18} ${y + 19}Q${x + 16} ${y + 23} ${x + 4} ${y + 22}Q${x} ${y + 20} ${x} ${y + 4}Z`, across(['#ffffff', '#c0c8d4', '#78849a'], x, x + 19)).line(`M${x + 4} ${y + 8}L${x + 14} ${y + 8}M${x + 4} ${y + 12}L${x + 12} ${y + 12}M${x + 4} ${y + 16}L${x + 14} ${y + 16}`, 1, '#5a647a').rect(x + 8, y + 3, 2, 2, '#3a4456'); tags.edge('#12141c');
	const letter = L().fill('M88 150L112 146L118 170L94 175Z', across(['#fffbe8', '#f0e0c0', '#c0a884'], 88, 118)).line('M92 154L108 151M93 158L111 155M94 162L106 160M95 166L110 163', 1, '#5a6078').oval(110, 166, 6, 5, '#a83a34').oval(112, 164, 3, 2.6, '#c85a4a').edge('#16141a').edge('#f0dca8');
	const flare = L().line('M214 176L232 152', 7, across(['#ff8a6a', '#c82a3a', '#6a1428'], 210, 236)).line('M216 178L221 171', 7, '#e8dcc0').oval(234, 148, 5, 5, '#fff8d0').oval(234, 148, 3, 3, '#ffffff').line('M234 142L236 134M240 146L248 142M228 144L222 138', 2, '#ffb05a').edge('#1c0c14');
	return {
		start: 0.3, bg,
		layers: [{ l: captain }, { l: fall }, { l: player, o: 2 }, { l: tags, o: 0 }, { l: letter, o: 1 }, { l: flare, o: 3 }],
		anim(g, t) {
			for (let i = 0; i < 14; i++) { const p = (t * 0.5 + i * 0.071) % 1; g.fillStyle = p < 0.4 ? '#fff0b0' : '#ff7a5a'; g.fillRect(Math.round(234 + Math.sin(i * 2.4 + t) * 12 * p + p * 6), Math.round(144 - p * 30), 2, 2); }
			g.fillStyle = '#6a6668'; for (let i = 0; i < 12; i++) { const p = (t * 0.07 + i * 0.083) % 1; g.fillRect(Math.round(20 + ((i * 47) % 160) + p * 14), Math.round(118 - p * 108), 2, 2); }
			const a = Math.sin(t * 2); g.fillStyle = '#ffffff'; g.fillRect(Math.round(140 + a * 13), 141, 3, 1);
		},
	};
}

/** 9D. A quiet room. Nothing moves here but the flame. */
function quiet() {
	const bg = L(), FL = 126;
	const lit = (x, y) => dist(x, y * 1.1, 150, 108) / 190;
	bg.rect(0, 0, W, FL, (x, y) => ramp(['#c8b08c', '#8e8070', '#605a58', '#403e44', '#282830', '#18181f'], lit(x, y), x, y));
	// A window, evening, a few stones left on the sill.
	bg.rect(34, 18, 62, 70, '#34323a').rect(38, 22, 54, 62, down(['#3a4458', '#5e6878', '#9a9894'], 22, 84)).rect(64, 22, 2, 62, '#34323a').rect(38, 50, 54, 2, '#34323a').rect(28, 86, 74, 5, across(['#6a645e', '#a8977c'], 28, 102)); for (const [x, w] of [[44, 4], [54, 5], [62, 4], [76, 5], [85, 4]]) bg.oval(x, 84, w, 2.6, across(['#8a8680', '#d0c4b0'], x - w, x + w));
	// A coat hook with nothing on it. An empty chair.
	bg.rect(232, 36, 44, 4, '#5a4e48'); for (const x of [240, 254, 268]) bg.line(`M${x} 40L${x} 48L${x + 4} 46`, 2, '#8a7c6a');
	bg.rect(0, FL, W, H - FL, (x, y) => ramp(['#8a7664', '#5a4e4a', '#38343a', '#1e1c24'], lit(x, y) + 0.1 + ((y - FL) % 11 === 0 ? 0.12 : 0), x, y));
	const chair = L().line('M286 78L284 172M308 80L310 172', 4, across(['#8a7058', '#3e3638'], 282, 312)).line('M286 84L308 86M286 94L308 96M286 104L308 106', 3, '#6a5648').fill('M268 126L308 126L312 134L264 134Z', across(['#9a8064', '#4a4040'], 264, 312)).line('M268 134L266 176', 4, '#7a644e').edge('#121218');
	const desk = L().fill('M28 122L250 122L264 136L16 136Z', (x, y) => ramp(['#d8b888', '#9a7c5e', '#645248', '#3c3438'], dist(x, y * 1.4, 150, 172) / 130 + ((y - 122) % 5 === 0 ? 0.08 : 0), x, y)).rect(16, 136, 248, 6, '#4a3e3c').rect(24, 142, 8, 38, '#3c3436').rect(248, 142, 8, 38, '#2c282e').edge('#121218');
	const machine = L().fill('M84 128L88 106L136 106L142 128Z', across(['#4a4a52', '#6a6862', '#3a3840'], 84, 142)).rect(82, 100, 60, 8, across(['#3a3a42', '#7a766c', '#3a3840'], 82, 142)).oval(80, 104, 3, 4, '#24242c').oval(144, 104, 3, 4, '#24242c'); for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) machine.rect(91 + i * 5 - r, 113 + r * 5, 3, 2, '#d8d0bc'); machine.edge('#101016');
	const list = L().fill('M92 100L91 58Q112 52 133 58L132 100Z', across(['#e0d8c4', '#fffbec', '#e8dcc0'], 90, 134)); for (let i = 0; i < 9; i++) list.rect(97, 63 + i * 4, 14 + ((i * 7) % 9), 1, '#4a4a54').rect(124, 63 + i * 4, 4, 1, '#4a4a54'); list.edge('#1a1a20');
	const candle = L().fill('M146 128Q160 122 174 128Q172 134 160 134Q148 134 146 128Z', across(['#d8b070', '#8a6844'], 146, 174)).rect(154, 94, 12, 34, across(['#fffaf0', '#f0e0c0', '#b8a084'], 154, 166)).line('M156 98L156 108M164 96L164 102', 2, '#ffffff').line('M160 94L160 89', 1, '#2a2428').edge('#141218');
	const radio = L().fill('M190 126L190 90Q192 72 214 72Q238 72 240 90L240 126Z', across(['#c0946a', '#7e5e4c', '#483a3c'], 190, 240)).oval(215, 90, 14, 11, '#d8c49a'); for (let x = 203; x < 228; x += 4) radio.rect(x, 81, 2, 19, '#6a5244'); radio.rect(202, 106, 27, 7, '#f0dca8').rect(214, 106, 1, 7, '#a83a34').oval(203, 119, 3, 3, '#e0d0b0').oval(227, 119, 3, 3, '#e0d0b0').edge('#141218');
	// A child's drawing, on the floor by the desk.
	const drawing = L().fill('M170 148L212 144L218 172L176 177Z', across(['#fffdf4', '#f4ead4', '#c8bca8'], 170, 218)).oval(204, 152, 4, 4, '#e8b848').line('M178 171L212 167', 1, '#6a9a5a').line('M186 158L186 169M182 162L190 161', 1, '#4a6a98').oval(186, 156, 2, 2, '#4a6a98').line('M195 157L195 168M191 161L199 160', 1, '#a85a68').oval(195, 155, 2, 2, '#a85a68').line('M201 164L208 163M202 164L202 168M207 163L207 167M208 163L211 159', 1, '#7a5e4a').edge('#1a1820');
	return {
		start: 0.45, bg,
		layers: [{ l: chair }, { l: desk }, { l: list, o: 0 }, { l: machine }, { l: candle, o: 1 }, { l: radio, o: 2 }, { l: drawing, o: 3 }],
		anim(g, t) {
			const s = Math.round(Math.sin(t * 1.1)), h = Math.sin(t * 1.7) > 0 ? 1 : 0;
			g.fillStyle = '#e8984a'; g.fillRect(158, 84 - h, 5, 7 + h); g.fillStyle = '#ffd880'; g.fillRect(159, 82 - h, 3, 8 + h); g.fillStyle = '#fffbe0'; g.fillRect(160, 85, 1, 5); g.fillStyle = '#ffd880'; g.fillRect(160 + (s > 0 ? 1 : 0), 80 - h, 1, 3);
			g.fillStyle = '#8a8480'; for (let i = 0; i < 5; i++) { const p = (t * 0.12 + i * 0.2) % 1; g.fillRect(Math.round(160 + Math.sin(p * 7 + i) * 3), Math.round(76 - p * 50), 1, 2); }
		},
	};
}

export default { '9A': barracks, '9B': bench, '9C': bridge, '9D': quiet };
