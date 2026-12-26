import { W, H, L, BAYER, ramp, dist, random } from '../pixel.js';

const SKIN = ['#ffd3a0', '#e0a071', '#ab6b4c', '#6b3f33'];
/** Shades from left (light) to right (dark), between two columns. */
const across = (cols, a, b) => (x, y) => ramp(cols, (x - a) / (b - a), x, y);
/** Shades from top to bottom, between two rows. */
const down = (cols, a, b) => (x, y) => ramp(cols, (y - a) / (b - a), x, y);

/** 1A. An empty movie theater; the hero steps out through a rip in the screen. */
function theater() {
	const bg = L(), rnd = random(11);
	const sx = 160, sy = 58;
	// Walls, lit by the screen.
	bg.rect(0, 0, W, H, (x, y) => ramp(['#6b2f3f', '#4a2236', '#32182c', '#1f1022', '#120a17', '#0a0610'], dist(x, (y - sy) * 1.3 + sy, sx, sy) / 210 + 0.1, x, y));
	for (const x of [6, 22, 294, 310]) bg.rect(x, 22, 2, 84, '#120a17');
	// The movie: a harbor city at sunset, and something big that just blew up.
	bg.rect(62, 8, 196, 98, '#0a0610').rect(66, 12, 188, 90, down(['#3a2a66', '#8a3f78', '#e0625c', '#ff9a4a', '#ffd27a'], 12, 86));
	bg.oval(110, 70, 13, 13, '#fff0b8');
	for (let x = 66; x < 254; x += 9) { const h = 14 + Math.floor(rnd() * 26); bg.rect(x, 88 - h, Math.min(8, 254 - x), h, across(['#7a2f5a', '#43204a'], x, x + 8)); for (let i = 0; i < 5; i++) if (rnd() > 0.4) bg.rect(x + 1 + Math.floor(rnd() * 5), 90 - h + Math.floor(rnd() * (h - 4)), 1, 2, '#ffd27a'); }
	bg.rect(66, 86, 188, 16, down(['#c0565a', '#6a2f5c', '#2f1c40'], 86, 102));
	for (const [x, y, r] of [[212, 66, 17], [228, 56, 14], [200, 52, 12], [216, 42, 13], [236, 72, 11]]) bg.oval(x, y, r, r, (i, j) => ramp(['#fffbe0', '#ffe066', '#ff9a2e', '#d8481f', '#6a1f2a'], dist(i, j, x - 3, y + 4) / r, i, j));
	for (let i = 0; i < 14; i++) { const a = rnd() * 7, r = 20 + rnd() * 18; bg.rect(Math.round(216 + Math.cos(a) * r), Math.max(13, Math.min(98, Math.round(58 + Math.sin(a) * r * 0.8))), 2, 2, '#ffe066'); }
	// The rip: black behind, the canvas curling away on both sides.
	bg.fill('M157 13L176 20L172 30L190 44L186 58L200 76L196 102L122 102L128 80L122 62L136 46L132 32L146 24Z', down(['#05030a', '#1a0f26', '#2c1a3a'], 14, 102));
	bg.fill('M176 20L172 30L190 44L186 58L200 76L196 102L208 102L210 74L198 56L201 41L184 28Z', across(['#fff6e0', '#d9c0b0', '#8a6a78'], 174, 210)).fill('M146 24L132 32L136 46L122 62L128 80L122 102L110 102L114 82L110 60L123 44L121 29L138 21Z', across(['#8a6a78', '#d9c0b0', '#fff6e0'], 110, 144));
	// Curtains.
	const fold = (x, y) => ramp(['#d8323c', '#a01f32', '#6a1428', '#3a0c1e'], 0.5 + 0.5 * Math.sin(x * 0.62 + Math.sin(y * 0.05) * 1.5) + (y / H) * 0.15, x, y);
	bg.fill('M28 0L68 0Q66 60 54 112L24 116Q30 60 28 0Z', fold).fill('M252 0L292 0Q290 60 298 116L268 112Q256 60 252 0Z', fold);
	bg.fill('M20 0L300 0L300 7Q280 17 260 8Q240 18 220 8Q200 18 180 8Q160 18 140 8Q120 18 100 8Q80 18 60 8Q40 18 20 7Z', fold).line('M20 8Q40 19 60 9Q80 19 100 9Q120 19 140 9Q160 19 180 9Q200 19 220 9Q240 19 260 9Q280 18 300 8', 1, '#f0b94a');
	// The stage and the floor.
	bg.rect(18, 104, 284, 8, (x, y) => (y === 104 ? '#c98a4a' : ramp(['#7a4a30', '#4a2a24', '#2a1820'], Math.abs(x - 160) / 150, x, y)));
	bg.rect(0, 112, W, H - 112, (x, y) => ramp(['#5a2c3a', '#3a1c2c', '#241222', '#140a18'], dist(x, (y - 112) * 2, 160, 0) / 190, x, y));
	bg.fill('M144 112L176 112L196 180L124 180Z', down(['#a03040', '#701f34', '#401426'], 112, 180));
	// Seats: two rows, seen from behind.
	const seat = (x, y, w, h) => bg.fill(`M${x} ${y + h}L${x} ${y + 5}Q${x + 1} ${y} ${x + 5} ${y}L${x + w - 5} ${y}Q${x + w - 1} ${y} ${x + w} ${y + 5}L${x + w} ${y + h}Z`, (i, j) => (j < y + 2 ? '#ff7a6a' : ramp(['#b8283a', '#861c32', '#561428', '#2e0c1c'], (j - y) / h + Math.abs(i - x - w / 2) / w * 0.4, i, j))).rect(x - 2, y + 8, 3, h - 8, '#2a1018').rect(x - 3, y + 7, 5, 2, '#8a5a3a');
	for (const x of [30, 58, 86, 114, 182, 210, 238, 266]) seat(x, 122, 24, 22);
	for (const x of [-10, 28, 66, 212, 250, 288]) seat(x, 146, 34, 36);
	// The hero, stepping out.
	const hero = L();
	hero.line('M154 78L148 92L146 106', 8, across(['#5a7aa6', '#3a5280', '#233354'], 140, 158)).line('M166 78L171 92L172 104', 8, across(['#4a6896', '#2c4270', '#182444'], 162, 178));
	hero.fill('M140 103L152 103L152 110L136 110Z', '#6a3a24').fill('M167 102L177 102L181 109L167 109Z', '#4a2818').line('M137 110L152 110M167 109L181 109', 1, '#c98a4a');
	hero.fill('M147 46Q160 40 173 46L172 80L149 80Z', across(['#f0484a', '#c02434', '#7c1428'], 148, 172));
	hero.line('M149 49L141 63L146 76', 9, across(['#b07a48', '#7a4a2e', '#4a2a20'], 136, 152)).line('M171 49L182 60L176 72', 9, across(['#8a5a38', '#5a3424', '#33201c'], 170, 188)).fill('M147 45L155 43L153 80L146 80Z', '#8a5a38').fill('M165 43L173 45L174 80L167 80Z', '#5a3424');
	hero.oval(146, 78, 3.6, 3.6, SKIN[1]).oval(176, 74, 3.6, 3.6, SKIN[2]).rect(149, 78, 24, 3, (x) => (x > 158 && x < 164 ? '#ffd24a' : '#2a1a1c'));
	hero.rect(156, 38, 8, 7, SKIN[2]).fill('M152 24Q152 17 160 17Q168 17 168 24L167 34Q164 41 160 41Q156 41 153 34Z', across(SKIN, 150, 172)).fill('M151 27L151 20Q154 13 161 13Q169 13 169 21L168 27L166 21Q160 18 154 21Z', '#4a2c22');
	hero.rect(155, 26, 4, 1, '#3a2018').rect(162, 26, 4, 1, '#3a2018').rect(156, 28, 2, 1, '#1a1018').rect(163, 28, 2, 1, '#1a1018').line('M158 36L163 35', 1, '#7a3a30').edge('#120a17');
	// The boy in the front row, arms up.
	const boy = L();
	boy.line('M92 130L82 118L84 106', 5, '#3f7ac0').line('M104 130L113 119L112 107', 5, '#2c5a98').oval(84, 104, 2.8, 2.8, SKIN[0]).oval(112, 105, 2.8, 2.8, SKIN[1]).fill('M88 144L89 128Q98 122 107 128L108 144Z', across(['#4a8ad0', '#2c5a98', '#1c3a68'], 88, 108)).oval(98, 118, 7, 8, '#6a4028').fill('M91 116Q91 108 98 108Q106 108 105 116Z', '#7c4a2e').rect(93, 122, 10, 2, SKIN[2]).edge('#120a17');
	// Puppet strings: the crossbar, the strings and who hangs from them.
	const puppet = L().line('M262 0L262 16', 1, '#e8e0d0').line('M246 20L280 14', 3, down(['#e0b070', '#8a5a34'], 13, 21)).line('M258 12L268 23', 3, '#a8743e').line('M247 21L250 62M264 18L264 46M279 15L281 58M256 19L258 80M271 17L272 80', 1, '#e8e0d0');
	puppet.fill('M257 56L273 56L272 74L258 74Z', across(['#7a8a5a', '#4e5e3a', '#2e3a26'], 256, 274)).line('M258 58L250 64', 4, '#5e6e44').line('M272 58L281 60', 4, '#3e4c2e').line('M261 75L258 84', 5, '#4e5e3a').line('M269 75L272 84', 5, '#3a472c').rect(254, 86, 7, 4, '#1c1a20').rect(269, 86, 7, 4, '#1c1a20').oval(249, 65, 2.4, 2.4, '#f0c090').oval(282, 61, 2.4, 2.4, '#d09a70');
	puppet.oval(265, 47, 7, 8, across(['#ffe0b8', '#e8b080', '#b0744e'], 257, 273)).fill('M257 45Q257 36 265 36Q274 36 273 45Z', '#e8b84a').rect(258, 43, 15, 3, (x) => ['#e03a40', '#fff6e0', '#3a5ab0'][Math.floor((x - 258) / 5)]).rect(261, 48, 2, 2, '#1c2a4a').rect(267, 48, 2, 2, '#1c2a4a').line('M262 51L262 54M268 51L268 54', 1, '#8a4a34').rect(262, 53, 7, 1, '#8a4a34').rect(257, 63, 16, 2, '#2a2a20').edge('#150c1a');
	const ticket = L().fill('M196 158L228 150L233 164L201 173L200 169L203 167L201 164L198 164Z', (x, y) => ramp(['#fff8c8', '#ffe066', '#f0b42a', '#b8781a'], (x - 196 + (y - 150) * 1.4) / 60, x, y)).line('M203 161L225 155M206 168L228 162', 1, '#a86a16').line('M221 153L225 165', 1, '#fff8c8').fill('M210 160L213 159L214 161L216 162L214 163L213 165L211 164L209 164L210 162Z', '#a86a16').edge('#3a200a');
	const popcorn = L().fill('M46 142L74 142L70 170L50 170Z', (x) => (Math.floor((x - 46 + 28) / 4) & 1 ? '#fff6e6' : '#d8323c')).fill('M66 142L74 142L70 170L66 170Z', (x, y) => ((x + y) & 1 ? '#5a1428' : null));
	for (const [x, y] of [[48, 140], [54, 138], [61, 137], [68, 139], [73, 141], [51, 134], [58, 132], [65, 133], [70, 135], [60, 128], [55, 129]]) popcorn.oval(x, y, 3.4, 3, (i, j) => (i < x && j < y + 1 ? '#fffbe6' : (i + j) % 3 ? '#ffe6a0' : '#d8a850'));
	popcorn.edge('#2a0f1a');
	const cigar = L().fill('M262 168L294 168L290 175L266 175Z', across(['#e8f0f0', '#9ab0b8', '#4a5e6c'], 262, 294)).rect(260, 166, 36, 2, '#dfeaea').line('M272 164L300 152', 7, (x, y) => ramp(['#c07a44', '#8a4e2c', '#5a301e'], (y - 148 + (x - 272) * 0.42) / 18, x, y)).line('M277 165L281 157', 2, '#ffd24a').fill('M297 148L304 146L305 154L300 157Z', '#6a6a70').rect(303, 148, 3, 5, '#ff7a2e').line('M305 148Q310 142 307 136', 1, '#e8d8b0').edge('#1a0e14');
	const sway = (t) => Math.round(Math.sin(t * 1.1) * 2);
	return {
		start: 0.5,
		bg,
		layers: [{ l: hero }, { l: boy }, { l: puppet, o: 2, dx: sway }, { l: popcorn, o: 1 }, { l: ticket, o: 0 }, { l: cigar, o: 3 }],
		anim(g, t) {
			// Dust in the beam, the lit fuse, a glint on the ticket.
			g.fillStyle = '#ffe6b0';
			for (let i = 0; i < 16; i++) { const p = (i * 0.618 + t * 0.03 * (1 + (i % 3))) % 1; if ((i + Math.floor(t * 2)) % 4) g.fillRect(Math.round(90 + ((i * 53) % 140) + Math.sin(t + i) * 4), Math.round(20 + p * 110), 1, 1); }
			for (let i = 0; i < 7; i++) { const a = i * 0.9 + Math.floor(t * 9) * 1.7, r = 2 + ((i + Math.floor(t * 9)) % 3) * 2; g.fillStyle = i % 2 ? '#fff4b8' : '#ff9a2e'; g.fillRect(Math.round(307 + Math.cos(a) * r), Math.round(135 + Math.sin(a) * r), 1, 1); }
			const k = Math.floor(t * 3) % 9; if (k < 3) { g.fillStyle = '#fffff0'; g.fillRect(202 + k * 10, 160 - k * 3, 1, 3); g.fillRect(201 + k * 10, 161 - k * 3, 3, 1); }
		},
	};
}

/** 1B. A prison cell above a foggy bay. */
function cell() {
	const bg = L(), rnd = random(23), FL = 134;
	const stone = ['#c3c4a8', '#9a9f8c', '#737c74', '#505c5c', '#354246', '#222d34', '#151d25'];
	bg.rect(0, 0, W, FL, (x, y) => { const row = Math.floor(y / 15), m = y % 15 === 0 || (x + (row % 2) * 17) % 34 === 0; return ramp(stone, dist(x, y * 1.2, 164, 56) / 190 + 0.14 + (m ? 0.16 : 0) + (((x * 5 + row * 47) >> 5) % 4 === 0 ? 0.05 : 0), x, y); });
	bg.rect(0, FL, W, H - FL, (x, y) => ramp(['#a8a88c', '#7c8074', '#566060', '#38444a', '#222c34', '#141b22'], dist(x, (y - FL) * 2.4, 176, 20) / 190, x, y)).rect(0, FL, W, 2, '#1a232a');
	// Moonlight on the floor, striped by the bars.
	for (let i = 0; i < 5; i++) bg.fill(`M${146 + i * 12} ${FL + 6}L${153 + i * 12} ${FL + 6}L${168 + i * 16} 180L${156 + i * 16} 180Z`, (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] > 0.35 ? '#d8dcc0' : null));
	// The window: fog, a bridge, a lighthouse, a boat of men who should not be there.
	bg.rect(118, 22, 92, 62, '#222d34').rect(122, 26, 84, 54, down(['#26406a', '#4a6a8a', '#8aa6ac', '#c8d4c4', '#e8e8cc'], 26, 64)).oval(188, 38, 6, 6, '#fff8dc');
	bg.rect(122, 62, 84, 18, down(['#7a9aa0', '#456a7c', '#24465e'], 62, 80));
	bg.rect(134, 36, 3, 28, '#c8503c').rect(166, 40, 3, 24, '#b04a40').rect(133, 42, 5, 1, '#c8503c').rect(165, 46, 5, 1, '#b04a40').rect(122, 58, 84, 2, '#a8443c').line('M122 48L135 36Q151 66 167 40Q184 62 206 50', 1, '#c8503c');
	for (let x = 138; x < 166; x += 4) bg.rect(x, 56 - Math.round(Math.abs(x - 151) * 0.9), 1, 3 + Math.round(Math.abs(x - 151) * 0.9), '#a8443c');
	bg.fill('M178 72L206 66L206 74Z', '#1f3040').rect(194, 52, 5, 17, '#e8e4d0').rect(193, 50, 7, 3, '#7a3030').rect(195, 47, 3, 3, '#ffe066');
	for (const [x, y, w] of [[122, 60, 50], [140, 64, 60], [122, 69, 34], [160, 57, 40]]) bg.oval(x + w / 2, y, w / 2, 3, (i, j) => (i > 121 && i < 206 && BAYER[(j & 3) * 4 + (i & 3)] > 0.4 ? '#dfe6d8' : null));
	bg.line('M142 77L156 77', 2, '#121a22').rect(144, 74, 2, 2, '#121a22').rect(148, 73, 2, 3, '#121a22').rect(152, 74, 2, 2, '#121a22');
	for (let x = 130; x < 206; x += 14) bg.rect(x, 24, 4, 58, across(['#8a989a', '#3a464c', '#161e24'], x, x + 4));
	bg.rect(114, 82, 100, 5, (x, y) => (y === 82 ? '#d8d8bc' : '#5a6460')).rect(114, 20, 100, 3, '#3a464c');
	// The days, counted.
	for (let i = 0; i < 8; i++) { const x = 222 + (i % 4) * 10, y = 40 + Math.floor(i / 4) * 12; for (const k of [0, 2, 4]) bg.rect(x + k, y, 1, 7, '#d0d2b8'); for (let k = 0; k < 7; k++) bg.set(x - 1 + k, y + 5 - Math.floor(k / 2), '#d0d2b8'); }
	// The bunk.
	bg.rect(94, 104, 118, 5, across(['#8a989a', '#4a585e', '#26323a'], 94, 212)).rect(96, 109, 4, 36, '#2a363e').rect(206, 109, 4, 36, '#1a242b').fill('M94 96Q150 92 212 97L212 105L94 105Z', down(['#d8d0b0', '#9a9480', '#5a5c54'], 94, 105)).fill('M176 90Q194 86 210 91L210 98L178 98Z', down(['#fffbe6', '#c8c4a8', '#8a8a78'], 88, 98)).fill('M96 105L150 105L148 118L96 116Z', across(['#7a5a4a', '#5a4038', '#3a2a2a'], 96, 150));
	bg.oval(150, 148, 58, 5, (x, y) => ((x + y) & 1 ? '#1a232a' : null));
	// A man on the bunk, in prison blue, who hopes.
	const man = L();
	man.line('M136 100L156 106L156 136', 9, across(['#7a9ac0', '#4a6a96', '#2c4468'], 132, 162)).line('M128 100L142 108L140 137', 9, across(['#8aaad0', '#5a7aa8', '#34507a'], 122, 148)).fill('M134 138L146 138L146 145L130 145Z', '#4a2e24').fill('M151 137L162 137L163 144L149 144Z', '#38221e');
	man.fill('M118 70Q131 63 143 70L144 104L118 104Z', across(['#9abadc', '#6a8cb8', '#3e5c8a', '#28406a'], 117, 145)).line('M131 68L131 103', 1, '#3e5c8a').rect(133, 78, 8, 4, '#e8e4d0').rect(134, 79, 6, 1, '#5a5c54');
	man.line('M121 74L118 90L132 98', 7, across(['#9abadc', '#6a8cb8', '#3e5c8a'], 114, 134)).line('M142 74L150 88L140 97', 7, across(['#5a7aa8', '#34507a'], 138, 154)).oval(135, 98, 3.6, 3.2, SKIN[1]).oval(140, 97, 3.4, 3, SKIN[2]);
	man.rect(127, 60, 8, 9, SKIN[2]).fill('M122 46Q123 39 131 39Q140 39 140 47L139 57Q136 64 131 64Q126 64 123 57Z', across(SKIN, 120, 144)).fill('M121 50Q119 36 131 35Q143 35 141 50L139 45Q132 41 124 44Z', '#7a5a38').rect(126, 50, 3, 1, '#3a2a22').rect(133, 50, 3, 1, '#3a2a22').rect(127, 52, 2, 1, '#1a1418').rect(134, 52, 2, 1, '#1a1418').line('M129 59L134 58', 1, '#7a3a30').edge('#141b22');
	// The poster, one corner curling off a very dark hole.
	const poster = L().fill('M22 18L86 18L86 104L22 104Z', '#0c0a10').fill('M22 18L86 18L86 74L64 104L22 104Z', down(['#ffd08a', '#ff9a7a', '#d85a7a', '#7a3a78'], 18, 104)).rect(22, 18, 64, 2, '#fff0d0').rect(22, 18, 2, 86, '#fff0d0');
	poster.oval(68, 36, 9, 9, '#fff0b0').fill('M24 88Q44 80 72 92L64 104L24 104Z', '#3a6a8a');
	poster.fill('M42 54Q50 50 57 54L58 66Q61 74 59 84L56 98L50 98L49 84L46 98L40 98L41 82Q39 74 43 66Z', across(['#ffe0b8', '#f0b080', '#b87050'], 39, 60)).fill('M42 56Q50 60 57 56L57 64L43 64Z', '#fff6e0').fill('M42 74L59 74L58 84L42 84Z', '#fff6e0').line('M43 56L36 66L42 74', 3, '#ffd0a0').line('M56 56L64 46L58 38', 3, '#e0a070').oval(50, 44, 5.4, 6.4, '#ffd8a8').fill('M43 50Q39 34 50 33Q62 34 58 51Q56 44 53 40Q46 40 45 50Z', '#a03a24').rect(48, 44, 1, 1, '#2a1418').rect(52, 44, 1, 1, '#2a1418').rect(49, 47, 3, 1, '#c02434');
	poster.fill('M86 74L64 104L62 84Q72 80 86 74Z', (x, y) => ramp(['#fffbe6', '#d8c8a8', '#8a7a70'], (x + y - 146) / 30, x, y)).line('M70 100L78 94L82 86', 1, '#4a3a38').edge('#1a1418');
	const hammer = L().rect(66, 158, 38, 5, down(['#8a2c30', '#5a1a22'], 158, 163)).rect(68, 155, 34, 4, '#e8dcb8').fill('M66 150L104 150L104 156L66 156Z', '#f6ecd0').rect(71, 151, 27, 4, '#8a7a5a').line('M70 152L92 147', 3, across(['#e0a868', '#8a5a34'], 70, 94)).fill('M88 140L93 139L96 152L91 154Z', across(['#e8f0ec', '#8a9a9c', '#4a585e'], 87, 97)).fill('M88 140L84 134L93 139Z', '#c8d4d0').edge('#141b22');
	const beads = L().fill('M196 156L252 152Q258 158 252 166L198 170Q192 163 196 156Z', down(['#d8e0dc', '#8a9a9c', '#46545c', '#26323a'], 151, 170)).fill('M202 158L246 155L247 162L203 166Z', '#101820').line('M204 164L246 161', 1, '#6a7a7c');
	for (let i = 0; i < 6; i++) beads.oval(207 + i * 7.2, 161 - i * 0.5, 3.6, 3.6, (x, y) => ramp(['#f0ffd0', '#8aff5a', '#2ed03a', '#0f7a34'], dist(x, y, 206 + i * 7.2, 159.5 - i * 0.5) / 5, x, y));
	beads.line('M248 152Q258 146 254 140', 1, '#c8d4d0').rect(196, 160, 3, 5, '#ffd24a').edge('#0e151b');
	const door = L().rect(266, 14, 54, 134, down(['#ffe6a0', '#f0b860', '#b87a44', '#6a4a3a'], 14, 148)).fill('M284 148L286 92Q293 84 301 92L303 148Z', '#241c20').oval(293, 82, 6, 7, '#241c20').rect(285, 75, 17, 3, '#241c20').rect(288, 71, 11, 5, '#241c20').line('M302 96L309 120', 3, '#241c20').rect(262, 10, 5, 140, across(['#aab4b0', '#5a686c', '#26323a'], 262, 267)).rect(262, 10, 58, 5, '#5a686c');
	for (const x of [268, 275]) door.fill(`M${x} 15L${x + 3} 15L${x + 3} 147L${x} 147Z`, across(['#aab4b0', '#26323a'], x, x + 3));
	door.rect(267, 62, 14, 4, '#46545c').rect(267, 100, 14, 4, '#46545c').rect(272, 78, 9, 11, '#8a989a').rect(275, 82, 3, 4, '#141b22').edge('#10171d');
	return {
		start: 0.35,
		bg,
		layers: [{ l: poster, o: 0 }, { l: man, dy: (t) => (Math.sin(t * 1.2) > 0.4 ? 1 : 0) }, { l: door, o: 3 }, { l: hammer, o: 1 }, { l: beads, o: 2 }],
		anim(g, t) {
			// The lighthouse, the fog, and the beads that glow.
			if (Math.sin(t * 1.3) > 0.5) { g.fillStyle = '#fff8c8'; for (let i = 0; i < 26; i += 2) g.fillRect(193 - i, 48 + Math.round(i * 0.12), 1, 1); g.fillRect(195, 47, 3, 3); }
			g.fillStyle = '#eef0e0';
			for (let i = 0; i < 22; i++) { const x = 122 + ((i * 29 + t * (2 + (i % 3))) % 84); if ((x - 130) % 14 > 4) g.fillRect(Math.floor(x), 58 + ((i * 7) % 16), 3, 1); }
			const k = Math.floor(t * 4) % 10; if (k < 6) { g.fillStyle = '#fffff0'; g.fillRect(206 + Math.round(k * 7.2), 159 - Math.round(k * 0.5), 1, 2); }
		},
	};
}

/** 1C. An elevator shaft beside a freeway with a gap in it. */
function shaft() {
	const bg = L(), rnd = random(5), MID = 142;
	// Right: a hot evening, a city, a road that stops.
	bg.rect(MID, 0, W - MID, H, down(['#2f4a8a', '#7a5a9a', '#e07a72', '#ffb45a', '#ffe08a'], 0, 108));
	bg.oval(286, 74, 13, 13, '#fff6c8');
	for (let x = MID; x < W; x += 8) { const h = 14 + Math.floor(rnd() * 34); bg.rect(x, 112 - h, 7, h, across(['#a8607a', '#5a3a6a'], x, x + 7)); for (let i = 0; i < 4; i++) if (rnd() > 0.5) bg.rect(x + 1 + Math.floor(rnd() * 5), 114 - h + Math.floor(rnd() * (h - 5)), 1, 1, '#ffe08a'); }
	bg.rect(MID, 112, W - MID, 68, down(['#8a4a62', '#53324f', '#2c2036', '#17131f'], 112, 180));
	const road = (d, d2) => bg.fill(d, down(['#b8a89a', '#7c7078', '#4c4656'], 116, 128)).fill(d2, down(['#6a5a62', '#352c3c'], 126, 140));
	road('M142 118L196 116L190 121L198 126L142 127Z', 'M142 127L198 126L191 132L194 138L142 138Z');
	road('M262 114L320 112L320 122L258 124L265 119Z', 'M258 124L320 122L320 134L264 136L268 130Z');
	for (const x of [150, 168, 280, 304]) bg.rect(x, 121 - (x > 200 ? 3 : 0), 9, 1, '#ffe08a');
	for (const [x, y] of [[196, 129], [199, 135], [257, 128], [261, 133]]) bg.line(`M${x} ${y}l${x < 220 ? 6 : -6} 3`, 1, '#8a7a7a');
	bg.rect(160, 138, 10, 42, across(['#7c6a70', '#3a3040'], 160, 170)).rect(290, 134, 10, 46, across(['#7c6a70', '#3a3040'], 290, 300));
	// Left: the shaft.
	const steel = ['#7aa6a8', '#4a7480', '#2c4c5c', '#1a3040', '#0f1c28', '#090f18'];
	bg.rect(0, 0, MID, H, (x, y) => ramp(steel, 0.18 + dist(x, y, 74, 46) / 150 + (y % 30 === 0 ? 0.12 : 0), x, y));
	for (const x of [14, 122]) bg.rect(x, 0, 7, H, across(['#8ab0ac', '#3a5a64', '#101c28'], x, x + 7));
	for (let y = 12; y < H; y += 34) bg.rect(0, y, MID, 5, down(['#6a9498', '#22394a', '#0b141e'], y, y + 5)).line(`M21 ${y + 5}L122 ${y + 33}`, 1, '#1f3646');
	bg.rect(MID - 6, 0, 8, H, across(['#c8c0a8', '#7a746c', '#38343c'], MID - 6, MID + 2)); for (let y = 6; y < H; y += 14) bg.rect(MID - 6, y, 8, 1, '#4a4448');
	bg.line('M62 0L62 180M67 0L67 180M84 0L84 180', 1, '#a8bab0');
	// Firelight from far below.
	bg.rect(0, 140, MID - 6, 40, (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] < (y - 138) / 52 - Math.abs(x - 70) / 190 ? (y > 168 ? '#ff9a3a' : '#a8402c') : null));
	// The bus, all wheels off the ground.
	const bus = L(), a = -0.13, tr = [Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), 184, 88];
	bus.fill('M0 2Q0 -2 4 -2L72 -2Q78 -2 79 4L81 22L81 30L0 30Z', down(['#fffdf0', '#e0e4dc', '#a8b4ba', '#6a7684'], 74, 118), tr).fill('M0 17L80 17L81 22L0 22Z', '#e8742c', tr).fill('M0 22L81 22L81 24L0 24Z', '#c23a34', tr);
	for (let i = 0; i < 5; i++) bus.fill(`M${4 + i * 12} 3l10 0l0 10l-10 0Z`, (x, y) => ((x + y) % 9 < 3 ? '#a8d8e0' : '#2c5068'), tr);
	bus.fill('M65 3L75 3L77 15L65 15Z', (x, y) => ((x + y) % 9 < 3 ? '#a8d8e0' : '#2c5068'), tr).fill('M69 8Q71 6 73 8L74 15L68 15Z', '#ffd3a0', tr).fill('M68 9Q70 4 74 8L73 9Z', '#4a2c22', tr).fill('M56 -7L74 -7L74 -2L56 -2Z', '#1c2430', tr).fill('M58 -5.5L72 -5.5L72 -3.5L58 -3.5Z', '#ffd24a', tr).fill('M77 24L82 24L82 28L77 28Z', '#fff6b0', tr);
	for (const x of [15, 62]) bus.oval(x, 31, 7.4, 7.4, '#16141c', tr).oval(x, 31, 3.2, 3.2, '#c8d0d0', tr);
	bus.edge('#1a1420');
	// The man in the undershirt, no shoes, on the end of the hose.
	const man = L();
	man.line('M66 112L60 126L50 134', 8, across(['#7c8070', '#565c52', '#343a38'], 46, 72)).line('M75 112L84 124L82 138', 8, across(['#6a6e60', '#464c46', '#262c2e'], 72, 90)).oval(47, 136, 4.6, 2.8, SKIN[1]).oval(82, 143, 3, 4.4, SKIN[2]).rect(80, 145, 4, 2, '#a83234');
	man.fill('M61 84Q71 79 81 84L79 112L63 112Z', across(['#f6f0da', '#cfc6ac', '#8c8674'], 60, 82)).line('M66 94L72 98M70 104L75 102', 1, '#8c5a4a').rect(63, 110, 16, 4, '#2c241e');
	man.line('M63 86L55 74L66 62', 6, across(SKIN, 50, 70)).line('M80 86L88 76L76 58', 6, across(['#e0a071', '#ab6b4c', '#6b3f33'], 72, 92)).oval(67, 60, 3.6, 3.6, SKIN[0]).oval(75, 56, 3.6, 3.6, SKIN[1]);
	man.rect(68, 77, 7, 7, SKIN[2]).fill('M64 68Q64 62 71 62Q79 62 79 69L78 76Q75 81 71 81Q67 81 65 76Z', across(SKIN, 63, 82)).fill('M63 70Q62 59 71 59Q81 59 80 70L77 66Q71 64 66 66Z', '#4a3426').rect(67, 70, 2, 1, '#1a1418').rect(73, 70, 2, 1, '#1a1418').line('M69 77L74 76', 1, '#7a3a30').rect(76, 72, 2, 3, '#a83234').edge('#0b121a');
	const hose = L().rect(34, 8, 26, 22, across(['#ff6a4a', '#d0302e', '#7c1a26'], 34, 60)).oval(47, 19, 8, 8, '#f0e0b0').oval(47, 19, 5, 5, '#a8926a').oval(47, 19, 2, 2, '#2a1a1c').line('M54 20Q72 22 71 44L71 58Q73 78 88 100Q100 116 94 130Q88 144 100 154', 4, (x, y) => ((x + y) % 5 === 0 ? '#a8926a' : ramp(['#fff0c8', '#d8c088', '#a08450'], (x % 9) / 9, x, y))).fill('M97 152L104 152L107 166L98 168Z', across(['#ffe08a', '#c8922e', '#7a5218'], 96, 108)).edge('#121018');
	const vent = L().rect(86, 30, 34, 24, '#0a1018').rect(88, 32, 30, 20, (x, y) => ((y - 32) % 4 < 2 ? ramp(['#f0f4dc', '#a8bcb4', '#5a7478'], (x - 88) / 30, x, y) : '#101a24')).rect(86, 30, 34, 2, '#cfdcd0').rect(86, 30, 2, 24, '#cfdcd0').rect(118, 32, 2, 22, '#46606a').rect(88, 52, 32, 2, '#46606a').edge('#0a1018');
	const button = L().rect(98, 82, 20, 36, across(['#f0d890', '#c09a50', '#7a5a30'], 98, 118)).rect(100, 84, 16, 32, across(['#d8b868', '#9a7638'], 100, 116)).oval(108, 93, 5, 5, '#fff6d0').oval(108, 107, 5, 5, '#ff8a2e').fill('M108 90L111 95L105 95Z', '#4a3420').fill('M108 110L111 105L105 105Z', '#5a1a14').edge('#0b121a');
	const wheel = L().line('M222 158m-24 0a24 13 0 1 0 48 0a24 13 0 1 0 -48 0', 5, (x, y) => ramp(['#e8e8f0', '#a8a8b8', '#6a6878', '#3a3846'], (y - 143) / 30, x, y)).line('M222 158L200 154M222 158L244 154M222 158L222 170', 4, across(['#c8c8d4', '#7a7888'], 198, 246)).oval(222, 157, 7, 4.6, across(['#c8c8d0', '#6a6874', '#2c2a34'], 214, 230)).oval(222, 156, 2.6, 1.8, '#e8742c').edge('#08070c');
	const rush = (t) => Math.round(Math.sin(t * 2.1) * 2);
	return {
		start: 0.2,
		bg,
		layers: [{ l: bus, dy: rush }, { l: vent, o: 0 }, { l: button, o: 1 }, { l: hose, o: 3 }, { l: man }, { l: wheel, o: 2 }],
		anim(g, t) {
			// Speed lines behind the bus, crumbs of road, sparks from the fire below.
			g.fillStyle = '#fff0c0';
			for (let i = 0; i < 6; i++) { const p = (t * 1.4 + i * 0.31) % 1; g.fillRect(Math.round(182 - p * 34), 92 + i * 6, 5 + (i % 3) * 3, 1); }
			g.fillStyle = '#c8b0a4';
			for (let i = 0; i < 7; i++) { const p = (t * 0.5 + i * 0.27) % 1; g.fillRect(199 + ((i * 13) % 26), Math.round(126 + p * p * 50), 1 + (i % 2), 1 + (i % 2)); }
			for (let i = 0; i < 14; i++) { const p = (i * 0.618 + t * 0.3) % 1; g.fillStyle = p < 0.5 ? '#ffd27a' : '#e0602c'; g.fillRect(Math.round(20 + ((i * 37) % 100) + Math.sin(t * 2 + i) * 3), Math.round(178 - p * 80), 1, 1); }
			if (Math.floor(t * 2) % 2) { g.fillStyle = '#ffe08a'; g.fillRect(106, 104, 1, 1); }
		},
	};
}

/** 1D. A small flat, with a flying taxi waiting at the window. */
function flat() {
	const bg = L(), rnd = random(31), FL = 136;
	const paper = ['#d8b070', '#b0884e', '#80633e', '#544632', '#33302a', '#1f2022'];
	bg.rect(0, 0, W, FL, (x, y) => ramp(paper, dist(x, y, 196, 60) / 230 + 0.1 + (x % 12 < 2 ? 0.08 : 0) + ((x % 12 === 6 && y % 12 === 5) ? -0.16 : 0), x, y));
	bg.rect(0, 100, 118, FL - 100, (x, y) => ramp(['#7a5236', '#533828', '#33241e'], (y - 100) / 40 + (x % 20 === 0 ? 0.3 : 0), x, y)).rect(0, 98, 118, 3, '#a87848');
	bg.rect(0, FL, W, H - FL, (x, y) => ramp(['#c08a58', '#8a5e40', '#5c402f', '#382a26', '#1f1a1c'], dist(x, (y - FL) * 2, 210, 0) / 210 + ((x + Math.floor((y - FL) / 9) * 37) % 60 === 0 || (y - FL) % 9 === 0 ? 0.14 : 0), x, y)).rect(0, FL, W, 2, '#2a201e');
	// The window: a city with no ground.
	bg.rect(122, 8, 190, 118, '#3a2a20').rect(126, 12, 182, 110, down(['#1c3f6a', '#2f7a94', '#5ab8b0', '#b8e0b0', '#f4e6a0'], 12, 122));
	for (const [x, w, top, c] of [[128, 20, 30, 0], [152, 14, 12, 1], [170, 22, 42, 0], [236, 18, 12, 1], [258, 24, 28, 0], [286, 22, 12, 1]]) {
		bg.rect(x, top, w, 122 - top, (i, j) => ramp(c ? ['#4a8a96', '#2c5a70', '#1c3a54', '#14283e'] : ['#8ac4b8', '#5a98a0', '#3a6e84'], (i - x) / w + (j - 60) / 300, i, j));
		for (let y = top + 4; y < 118; y += 5) for (let i = x + 2; i < x + w - 2; i += 3) if (rnd() > 0.45) bg.rect(i, y, 1, 2, rnd() > 0.3 ? '#ffe9a0' : '#ff9a5a');
	}
	for (const [x, y, c] of [[140, 58, '#e85a4a'], [148, 60, '#e8e4d0'], [282, 66, '#5a7ae0'], [272, 64, '#e8e4d0'], [160, 88, '#e85a4a'], [232, 28, '#e8e4d0'], [224, 30, '#e8b84a']]) bg.rect(x, y, 6, 2, c).rect(x + 1, y - 1, 3, 1, '#1c3a54').rect(x - 3, y + 1, 2, 1, '#fff6c0');
	bg.rect(122, 122, 192, 6, (x, y) => (y === 122 ? '#ecc48a' : '#7a5236'));
	// The taxi, hovering, and the driver's fare with the orange hair.
	const taxi = L();
	taxi.fill('M176 84L184 66Q188 58 200 58L238 58Q248 58 254 68L262 82L290 88Q296 91 295 100L292 108L172 108Q166 104 168 94Q169 86 176 84Z', down(['#fff08a', '#ffd02e', '#e89a1c', '#a8601a'], 58, 108));
	taxi.fill('M188 82L194 68Q196 64 202 64L216 64L216 82Z', across(['#9ad0d0', '#3a6a80', '#1c3a50'], 186, 216)).fill('M221 64L238 64Q244 64 248 70L255 82L221 82Z', across(['#9ad0d0', '#3a6a80', '#1c3a50'], 220, 256));
	for (let x = 170; x < 294; x += 6) taxi.rect(x, 92, 3, 3, '#1c1a1e').rect(x + 3, 95, 3, 3, '#1c1a1e');
	taxi.rect(208, 51, 24, 7, '#fff6d0').rect(208, 51, 24, 1, '#ffffff').text('TAXI', 212, 52, '#1c1a1e').rect(290, 92, 5, 5, '#fffbe0').rect(168, 96, 4, 5, '#ff4a3a').line('M218 64L218 106', 1, '#a8601a').rect(222, 86, 6, 2, '#7a4a18');
	taxi.fill('M182 108L210 108L206 114L186 114ZM250 108L282 108L278 114L254 114Z', '#3a3a44').rect(186, 114, 20, 2, '#8ae8ff').rect(254, 114, 24, 2, '#8ae8ff');
	taxi.oval(202, 74, 4.6, 5.6, '#ffe0c0').fill('M195 80Q193 65 202 65Q211 65 209 80L206 80Q208 71 204 69Q198 69 198 80Z', '#ff7a1e').rect(200, 74, 1, 1, '#1c4a5a').rect(204, 74, 1, 1, '#1c4a5a').rect(201, 78, 3, 1, '#c8483a').oval(234, 75, 4.4, 5.4, SKIN[0]).fill('M229 72Q229 67 234 67Q240 67 239 72Z', '#f0d070').rect(236, 75, 1, 1, '#1a1418').rect(230, 81, 9, 2, '#ff8a2e').edge('#1c1418');
	// The window frame goes in front of the taxi.
	const frame = L().rect(158, 12, 4, 110, across(['#c89a64', '#7a5236', '#3a2a20'], 158, 162)).rect(126, 34, 182, 3, down(['#c89a64', '#4a3426'], 34, 37)).fill('M118 4L140 4Q138 60 128 122L118 124Z', across(['#e8dcc0', '#b0a488', '#746c5c'], 118, 140)).fill('M316 4L298 4Q300 60 306 122L316 124Z', across(['#c8bc9e', '#8a8068', '#565044'], 298, 316)).rect(114, 2, 206, 3, '#6a4830');
	// The man in the chair: round dark glasses, a knit cap, a long coat.
	const man = L();
	man.fill('M34 78L40 76L42 128L36 160L32 160L36 126ZM84 118L88 118L92 160L88 160Z', '#6a4428').rect(36, 118, 52, 5, '#a87848');
	man.line('M60 116L84 122L84 150', 10, across(['#5a5a58', '#3c3c3e', '#232428'], 56, 90)).line('M56 118L74 126L72 152', 10, across(['#6a6a66', '#46464a', '#2a2b30'], 50, 80)).fill('M66 153L80 153L82 160L64 160Z', '#1c1a1e').fill('M80 151L92 151L95 158L79 158Z', '#17151a');
	man.fill('M44 76Q58 68 72 76Q77 98 74 122L70 142L46 142L43 122Q40 98 44 76Z', across(['#7a6a54', '#54483c', '#38302c', '#231f20'], 41, 76)).fill('M53 72L64 72L62 104L55 104Z', '#e8dfc8').line('M53 73L56 104M64 73L61 104', 2, '#38302c').line('M55 82L62 82M55 90L62 90', 1, '#b0a488');
	man.line('M46 82L42 100L56 110', 8, across(['#8a7860', '#5e5042', '#3a322c'], 38, 58)).line('M71 82L78 98L68 109', 8, across(['#54483c', '#2e2826'], 66, 84)).oval(58, 111, 3.8, 3.4, SKIN[1]).oval(67, 110, 3.6, 3.2, SKIN[2]);
	man.rect(54, 63, 9, 9, SKIN[2]).fill('M49 52L68 52L67 60Q64 69 58 69Q52 69 50 61Z', across(SKIN, 47, 72)).fill('M48 53Q47 40 58 39Q70 40 69 53Z', across(['#6a5a4c', '#443a34', '#2a2424'], 47, 70)).rect(47, 51, 23, 3, '#2a2424').oval(54, 57, 3.6, 3.4, '#0e0c10').oval(63, 57, 3.6, 3.4, '#0e0c10').rect(57, 56, 3, 1, '#0e0c10').rect(52, 55, 2, 1, '#8ac4b8').rect(61, 55, 2, 1, '#8ac4b8').rect(55, 64, 7, 1, '#5a3428').fill('M51 63Q54 61 58 62Q63 61 66 63L65 67Q58 71 52 67Z', (x, y) => ((x + y) & 1 ? '#6b4a3a' : null)).edge('#17120f');
	// A small table for the milk and the pass.
	const table = L().rect(94, 140, 74, 5, (x, y) => (y === 140 ? '#ecc48a' : '#9a6a42')).rect(98, 145, 5, 35, '#5c402f').rect(158, 145, 5, 35, '#4a3226').edge('#1c1414');
	const plant = L().fill('M262 122L286 122L282 142L266 142Z', across(['#f09a5a', '#c0643a', '#7a3a2a'], 262, 286)).rect(260, 119, 28, 4, '#f0a868');
	for (const d of ['M274 120Q270 102 256 98Q262 112 272 121', 'M274 120Q276 98 290 92Q290 110 276 121', 'M274 120Q264 114 252 118Q262 124 273 122', 'M274 120Q288 112 298 116Q288 124 275 122', 'M273 120Q268 96 274 84Q282 98 275 121']) plant.fill(d + 'Z', (x, y) => ramp(['#d0f08a', '#6ac04a', '#2f8a3e', '#1a5a34'], (x + y - 350) / 70 + 0.3, x, y)).line(d.split('Q')[0] + 'Q' + d.split('Q')[1], 1, '#e0ffa0');
	plant.edge('#14201a');
	const milk = L().fill('M108 118L122 118L120 140L110 140Z', across(['#ffffff', '#d8e8e8', '#9ab8c0'], 108, 122)).fill('M109 123L121 123L120 139L110 139Z', across(['#fffff8', '#f0ecdc', '#c0bcae'], 109, 121)).rect(110, 120, 1, 16, '#ffffff').edge('#1f2a30');
	const pass = L().fill('M134 134L160 131L163 138L137 142Z', (x, y) => ramp(['#ffb85a', '#ff7a1e', '#c84a14'], (x - 134) / 30, x, y)).fill('M137 135L143 134L145 139L139 140Z', '#ffe0c0').line('M147 135L158 134M148 137L159 136', 1, '#5a1c10').rect(139, 135, 3, 2, '#ff5a1e').edge('#2a120c');
	const ring = L().rect(14, 72, 8, 3, '#8a989a').line('M18 74L18 78', 1, '#c8d4d0').line('M18 85m-6.5 0a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0 -13 0', 2, (x, y) => ramp(['#ffffff', '#c8d4d0', '#6a7a7c'], (x + y - 92) / 22, x, y)).line('M18 92L17 106M21 92L23 105', 1, '#c8d4d0').rect(16, 90, 6, 3, '#e8f0ec').edge('#1a1614');
	const hover = (t) => Math.round(Math.sin(t * 1.3) * 2);
	return {
		start: 0.4,
		bg,
		layers: [{ l: taxi, dy: hover }, { l: frame }, { l: ring, o: 3 }, { l: man, dy: (t) => (Math.sin(t) > 0.5 ? 1 : 0) }, { l: table }, { l: milk, o: 1 }, { l: pass, o: 2 }, { l: plant, o: 0 }],
		anim(g, t) {
			// Far traffic between the towers, and dust in the light.
			for (let i = 0; i < 9; i++) { const right = i % 2, p = (i * 0.29 + t * (0.03 + (i % 3) * 0.012)) % 1; const x = Math.round(142 + (right ? p : 1 - p) * 154); if (x > 156 && x < 163) continue; const y = 18 + ((i * 7) % 14); g.fillStyle = right ? '#ff6a5a' : '#fff6c0'; g.fillRect(x, y, 2, 1); }
			g.fillStyle = '#ffeec0';
			for (let i = 0; i < 12; i++) if ((i + Math.floor(t * 1.5)) % 4) g.fillRect(Math.round(86 + ((i * 47) % 190) + Math.sin(t * 0.5 + i) * 5), Math.round(126 + ((i * 13 + t * 2) % 46)), 1, 1);
		},
	};
}

export default { '1A': theater, '1B': cell, '1C': shaft, '1D': flat };
