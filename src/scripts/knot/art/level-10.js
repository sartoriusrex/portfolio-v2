import { W, H, L, SKIN, across, dist, down, face, person, ramp, round } from '../pixel.js';

/** 10A. A diner booth, and a briefcase that lights up whoever opens it. */
function diner() {
	const bg = L(), FL = 140;
	bg.rect(0, 0, W, FL, (x, y) => ramp(['#ffd890', '#e8a060', '#b0624c', '#6e3a44', '#3e2438'], dist(x, y, 170, 60) / 220, x, y)).rect(0, 92, W, 48, (x, y) => ((Math.floor(x / 8) + Math.floor(y / 8)) & 1 ? '#f0e4d0' : ramp(['#d84a4a', '#7a2438'], x / 340, x, y)));
	// Big window: a parking lot, palms, a sign.
	bg.rect(66, 12, 180, 74, '#e8dcd0').rect(70, 16, 172, 66, down(['#4a90c8', '#a8d0d8', '#ffe0a8'], 16, 74)).rect(70, 70, 172, 12, '#8a8088').rect(154, 16, 4, 66, '#e8dcd0'); for (const x of [92, 224]) { bg.line(`M${x} 72Q${x + 3} 50 ${x} 32`, 2, '#6a4a3a'); for (const [a, b] of [[-13, 5], [-8, -5], [0, -8], [8, -5], [13, 5]]) bg.line(`M${x} 32Q${x + a * 0.6} ${27 + b} ${x + a} ${34 + b}`, 2, '#3a7a48'); }
	bg.fill('M168 62L174 54L196 54L204 62L212 64L212 71L164 71L164 64Z', across(['#f05a4a', '#a8283a'], 164, 212)).fill('M176 56L194 56L200 62L172 62Z', '#c8e8f0').oval(174, 71, 4, 4, '#1c1820').oval(202, 71, 4, 4, '#1c1820').rect(110, 24, 34, 15, '#d8343e').text('EAT', 115, 27, '#fff0c0', 2).rect(125, 39, 3, 32, '#6a6470');
	bg.rect(0, FL, W, 40, (x, y) => ((Math.floor((x + (y - FL)) / 16) + Math.floor((y - FL) / 10)) & 1 ? ramp(['#f0e4d0', '#a89ca0'], (y - FL) / 40, x, y) : ramp(['#4a3a48', '#241c2c'], (y - FL) / 40, x, y)));
	const booth = (x, w) => L().fill(`M${x} 160L${x + 3} 74Q${x + w / 2} 64 ${x + w - 3} 74L${x + w} 160Z`, (i, j) => ramp(['#ff7a6a', '#d8303e', '#8a1c34', '#4e1228'], (i - x) / w + ((i - x) % 14 < 1 ? 0.25 : 0), i, j)).line(`M${x + 3} 74Q${x + w / 2} 64 ${x + w - 3} 74`, 2, '#ffd0c0').edge('#1c0c18');
	const seatA = booth(6, 84), seatB = booth(236, 80);
	const S2 = ['#c08a68', '#8a5a42', '#5a382c', '#3a2420'];
	const man = (x, y, skin) => { const l = L(); return l.fill(`M${x - 16} ${y + 20}Q${x} ${y + 11} ${x + 16} ${y + 20}L${x + 18} ${y + 92}L${x - 18} ${y + 92}Z`, across(['#5a5a6c', '#2c2c3c', '#14141e'], x - 18, x + 18)).fill(`M${x - 6} ${y + 14}L${x + 6} ${y + 14}L${x} ${y + 44}Z`, '#ffffff').fill(`M${x - 2} ${y + 17}L${x + 2} ${y + 17}L${x + 2} ${y + 40}L${x} ${y + 44}L${x - 2} ${y + 40}Z`, '#14141c'); };
	const jules = man(66, 58, S2); jules.oval(66, 50, 16, 15, (x, y) => ((x * 3 + y * 5) % 7 < 2 ? '#3a2a2c' : '#1a1216')).line('M56 82L48 100L74 112', 8, across(['#5a5a6c', '#1c1c28'], 46, 78)).oval(77, 112, 4, 3.6, S2[1]); face(jules, 66, 58, { skin: S2, brow: '#140c10', mouth: '#3a1c1c' }); jules.fill('M57 54Q57 45 66 45Q76 45 75 54Q66 48 57 54Z', '#1a1216').line('M61 64Q66 62 72 64M61 64L62 70L70 70L72 64', 2, '#1a1216').rect(63, 66, 7, 2, '#4a2424').edge('#120c14');
	const vince = man(262, 60, SKIN); vince.line('M252 84L244 102L228 112', 8, across(['#3c3c4c', '#1c1c28'], 224, 256)).oval(225, 113, 4, 3.6, SKIN[0]); vince.fill('M252 60Q250 46 262 46Q275 46 272 62L276 78L269 74L268 60Z', '#2a1c20'); face(vince, 262, 60, { brow: '#2a1c20' }); vince.fill('M253 58Q253 48 262 48Q273 48 271 58L268 52Q262 49 256 53Z', '#3a262a').edge('#120c14');
	// The dance contest is next door.
	const dancer = L().fill('M146 126L144 78Q152 70 162 78L160 126Z', across(['#ffffff', '#e0dce4', '#a8a0b4'], 143, 163)).line('M146 80L136 72L142 60', 4, '#f0ecf0').line('M160 80L170 70L166 58', 4, '#d0c8d8').oval(142, 58, 2.6, 2.6, SKIN[0]).oval(166, 56, 2.6, 2.6, SKIN[1]).fill('M143 70Q140 48 153 48Q166 48 163 70L158 70L148 70Z', '#1a141c'); face(dancer, 153, 61, { mouth: '#d82a3c', brow: '#1a141c' }); dancer.fill('M144 58Q144 48 153 48Q163 48 162 58Z', '#241c26').fill('M144 56L147 56L146 71L141 70ZM162 56L159 56L160 71L165 70Z', '#1a141c').edge('#1c1218');
	const table = L().fill('M92 118L232 118L244 130L80 130Z', (x, y) => ramp(['#fff8e8', '#e0d0c0', '#a898a0'], (y - 118) / 12 + (x - 90) / 400, x, y)).rect(80, 130, 164, 5, across(['#ffffff', '#a0a8b8', '#5a6074'], 80, 244)).rect(156, 135, 10, 40, across(['#d0d8e0', '#5a6074'], 156, 166)).rect(138, 174, 46, 5, '#5a6074').edge('#1a141c');
	const shake = L().fill('M178 92L198 92L194 119L182 119Z', across(['#fff4f0', '#f8c8d0', '#c88a9c'], 178, 198)).rect(184, 119, 8, 3, '#d8e4ec').rect(180, 121, 16, 3, '#b8c8d4').fill('M177 92Q176 82 188 80Q200 82 199 92Z', across(['#ffffff', '#e8dce4'], 177, 199)).oval(188, 78, 3, 3, '#e8283c').line('M193 84L200 70', 2, '#f04a5a').line('M182 97L184 114', 1, '#ffffff').edge('#241620');
	const watch = L().fill('M108 108Q114 98 124 104L122 108Q114 104 111 112Z', across(['#fff0a0', '#c88a1e'], 106, 124)).oval(116, 118, 9, 8, across(['#fffbc8', '#ffd040', '#b8781a'], 107, 126)).oval(116, 118, 6.4, 5.6, '#fffdf4').line('M116 118L116 114M116 118L120 119', 1, '#2a1c18').fill('M122 122Q130 126 134 121L136 124Q130 130 121 126Z', '#d89a28').edge('#2a1610');
	const case_ = L().fill('M14 134L22 112L78 112L72 134Z', across(['#4a4048', '#241c26'], 14, 78)).fill('M18 132L25 115L74 115L69 132Z', round(['#fffff0', '#ffe878', '#ffb02e', '#b8641a'], 46, 134, 40)).fill('M8 136L78 136L82 164L4 164Z', across(['#6a5c60', '#3a2e38', '#1c1620'], 4, 82)).rect(34, 142, 18, 4, '#1a1218').rect(16, 140, 6, 4, '#ffd24a').rect(64, 140, 6, 4, '#ffd24a').line('M8 136L78 136', 2, '#fff0a0').edge('#140c12');
	const needle = L().line('M206 170L256 158', 11, (x, y) => ramp(['#ffffff', '#d0ecf0', '#8ab8c8', '#4a7890'], (y - 152 + (x - 206) * 0.24) / 16, x, y)).line('M222 166L254 158', 7, '#ff9a7a').line('M256 158L286 151', 2, '#d8e4ec').line('M206 170L194 173', 4, '#a8b8c8').line('M191 167L195 179', 3, '#7a8ca0').line('M205 163L209 176', 3, '#7a8ca0'); for (let i = 0; i < 5; i++) needle.line(`M${216 + i * 8} ${162 - i * 1.9}L${217 + i * 8} ${166 - i * 1.9}`, 1, '#2a4458'); needle.edge('#141c28');
	return {
		start: 0.3, bg,
		layers: [{ l: seatA }, { l: seatB }, { l: dancer, dx: (t) => Math.round(Math.sin(t * 2.6) * 3), dy: (t) => (Math.sin(t * 5.2) > 0 ? 1 : 0) }, { l: jules }, { l: vince }, { l: table }, { l: shake, o: 2 }, { l: watch, o: 1 }, { l: case_, o: 0 }, { l: needle, o: 3 }],
		anim(g, t) {
			for (let i = 0; i < 12; i++) { const p = (t * 0.3 + i * 0.083) % 1; g.fillStyle = p < 0.5 ? '#fffbd0' : '#ffd060'; g.fillRect(Math.round(24 + ((i * 17) % 46) + Math.sin(t + i) * 2), Math.round(130 - p * 30), 1, 1); }
		},
	};
}

function gym() {
	const bg = L(), FL = 126, lx = 160;
	const wall = ['#b7ae86', '#8f8a70', '#696a5d', '#4a4f4b', '#30383a', '#1d2429', '#11161b'];
	bg.rect(0, 0, W, FL, (x, y) => { const row = Math.floor(y / 9), m = y % 9 === 0 || (x + (row & 1) * 11) % 22 === 0; return ramp(wall, dist(x, y * 1.25, lx, 58) / 172 + (m ? 0.13 : 0) + (((x * 7 + row * 31) >> 4) % 5 === 0 ? 0.03 : 0), x, y); });
	bg.rect(0, FL, W, H - FL, (x, y) => ramp(['#d8c48e', '#a8946c', '#76694f', '#4d483c', '#2f302d', '#1b1f21', '#101417'], dist(x, (y - 148) * 3.2, lx, 0) / 175, x, y));
	bg.rect(0, FL, W, 2, (x, y) => ramp(['#4d483c', '#1b1f21', '#0b0f12'], Math.abs(x - lx) / 150, x, y));
	bg.line('M60 180L96 128M250 180L222 128', 1, '#4d483c');
	for (const [y, h] of [[6, 7], [17, 4]]) bg.rect(0, y, W, h, (x, j) => ramp(['#9c7a55', '#6b5240', '#3f342e', '#1f1c1d'], (j - y) / h + Math.abs(x - lx) / 420, x, j));
	for (const x of [52, 214, 296]) bg.rect(x, 4, 4, 19, '#2b2624').rect(x, 4, 1, 19, '#8a6a4b');
	// Mirror and ballet bar.
	bg.rect(8, 34, 98, 68, '#3a2c22').rect(10, 36, 94, 64, (x, y) => ramp(['#c4d0c0', '#8fa6a2', '#5f7a7d', '#3d565e', '#263b45'], (106 - x) / 105 + ((x + y) % 40 < 8 ? -0.18 : 0), x, y)).rect(56, 36, 1, 64, '#263b45');
	bg.rect(4, 86, 118, 3, (x, y) => ['#e3b57a', '#a66f42', '#5b3826'][y - 86]);
	for (const x of [12, 62, 114]) bg.rect(x, 89, 2, 6, '#2b2624');
	// Stairs up to the street.
	for (let i = 0; i < 7; i++) bg.rect(268 + i * 9, FL - 6 - i * 9, 60, 9, (x, y) => (y < FL - 4 - i * 9 ? '#6d7470' : '#252d31'));
	bg.line('M262 104L320 46', 2, '#8a6a4b').rect(262, 104, 2, 24, '#6b5240');
	// Punching bag.
	bg.line('M246 22L246 40', 1, '#a5a08c').line('M240 44L246 38L252 44', 1, '#a5a08c').fill('M237 45L255 45Q257 80 255 108Q246 112 237 108Q235 80 237 45Z', (x, y) => ramp(['#c04a3a', '#8c2f2c', '#551d22', '#2c1318'], (x - 235) / 21, x, y)).rect(236, 70, 21, 7, (x, y) => ramp(['#d8d2ba', '#96917f', '#55544c'], (x - 236) / 20, x, y));
	// Shadows on the floor.
	const sh = (cx, cy, rx, ry) => bg.oval(cx, cy, rx, ry, (x, y) => ((x + y) & 1 ? '#3b362c' : null));
	sh(127, 150, 32, 5); sh(204, 152, 26, 5); sh(278, 158, 30, 5);
	const skin = (a, b) => (x, y) => ramp(['#ffd3a0', '#e0a071', '#ab6b4c', '#6b3f33', '#3d2529'], (x - a) / (b - a), x, y);
	const flip = (a, b) => (x, y) => ramp(['#ffd3a0', '#e0a071', '#ab6b4c', '#6b3f33'], (b - x) / (b - a), x, y);
	// The boy, in the middle of a jump.
	const boy = L();
	boy.line('M122 77L111 66L101 52', 4, flip(98, 132)).line('M133 77L145 68L153 54', 4, flip(125, 160)).oval(101, 50, 2.3, 2.6, '#ffd3a0').oval(153, 52, 2.3, 2.6, '#ffd3a0');
	boy.line('M112 101L95 98', 5, flip(88, 118)).line('M146 101L163 105', 5, flip(130, 164)).line('M124 95L112 101', 8, '#2c4d74').line('M132 95L146 101', 8, '#3f6a96');
	boy.line('M95 98L87 94', 5, '#33303a').line('M163 105L171 111', 5, '#33303a').line('M97 98L94 97', 5, '#d9d4c0').line('M161 104L164 106', 5, '#d9d4c0');
	boy.fill('M120 75L136 75L135 97L122 97Z', (x, y) => ramp(['#fffbe8', '#ded6bd', '#a29b8b'], (136 - x) / 17, x, y)).fill('M121 91L136 91L136 98L121 98Z', (x) => (x > 129 ? '#3f6a96' : '#2c4d74')).rect(126, 71, 5, 5, '#ab6b4c').rect(125, 75, 7, 2, '#e0a071');
	boy.oval(128, 64, 6.5, 7.5, flip(120, 136)).fill('M121 64Q119 54 128 55Q137 54 135 63Q131 59 127 60Q123 61 121 64Z', '#4a2c22').rect(128, 64, 1, 2, '#2a1a1e').rect(132, 64, 1, 2, '#2a1a1e').rect(129, 69, 3, 1, '#7c3a34').edge('#17171b');
	// The fighter.
	const man = L();
		man.line('M207 113L217 130L215 148', 11, (x, y) => ramp(['#5c6150', '#3f4539', '#262b27'], (x - 204) / 18, x, y)).line('M196 113L189 131L187 149', 11, (x, y) => ramp(['#8a8b6d', '#5c6150', '#3a3f35'], (x - 183) / 18, x, y));
	man.fill('M183 151L183 156L176 157L176 160L194 160L194 151Z', skin(174, 200)).fill('M210 150L210 157L205 159L205 161L221 161L221 150Z', skin(195, 222));
	man.fill('M187 74Q200 69 214 74Q217 88 211 108L192 108Q186 90 187 74Z', skin(186, 216)).line('M190 87Q197 92 201 86Q206 91 212 86', 1, '#8a523d').line('M201 88L201 106M195 96L208 96M196 102L207 102', 1, '#8a523d');
	man.rect(191, 107, 22, 5, (x) => (x > 199 && x < 204 ? '#d9b55a' : '#2a1c18'));
	man.line('M212 80L223 95L209 86', 9, '#2a1a1c').line('M212 80L223 95L209 86', 7, skin(196, 228)).oval(207, 84, 5.6, 5.6, '#2a1a1c').oval(207, 84, 4.6, 4.6, skin(200, 218)).rect(203, 85, 9, 2, '#b8b09c');
	man.line('M190 79L178 92L176 78', 7, skin(172, 196)).oval(176, 75, 4.8, 4.8, skin(170, 186)).rect(172, 75, 9, 2, '#e8e2cc');
	man.rect(196, 66, 8, 7, '#ab6b4c').oval(199, 60, 7.5, 8.8, skin(191, 209)).fill('M191 58L190 49L194 52L196 46L199 50L203 46L204 51L209 50L207 62L205 56L196 55Z', '#6b4a2c').rect(194, 60, 2, 1, '#2a1a1e').rect(199, 60, 3, 1, '#2a1a1e').rect(198, 58, 5, 1, '#5b3826').rect(195, 65, 4, 1, '#7c2a2c').rect(204, 63, 2, 3, '#8c3a48').edge('#17171b');
	const lamp = L().line('M160 0L160 24', 1, '#0f1114').fill('M155 22L165 22L174 32L146 32Z', (x, y) => (y > 30 ? '#ffe9a0' : ramp(['#4e7a62', '#2f5145', '#1b302b'], (x - 146) / 28, x, y))).oval(160, 34, 4, 4, '#fffbe0');
	const soap = L().rect(262, 140, 38, 20, (x, y) => (y % 7 === 6 ? '#3a281d' : ramp(['#a87a4c', '#7a5535', '#4d3524'], (x - 262) / 38, x, y))).rect(260, 137, 42, 4, (x, y) => (y === 137 ? '#d0a066' : '#8c633c')).edge('#15110f');
	const bar = L().fill('M268 128L288 126L294 131L294 137L273 139L267 134Z', (x, y) => ramp(['#ffd9e6', '#ff9cc0', '#e3608f'], (y - 126) / 12, x, y)).fill('M267 134L273 135L273 139L268 136Z', '#b83c6c').fill('M273 134L294 132L294 137L273 139Z', '#e3608f').line('M276 130L287 129', 1, '#e3608f').edge('#4a1a30');
	const cat = L().fill('M14 152L42 146L56 160L27 168Z', '#f4efdc').fill('M16 153L41 148L48 155L22 161Z', '#2f63a8').fill('M28 153L34 151L36 154L41 153L42 156L32 158Z', '#ffd02e').line('M25 163L50 158M27 165L52 160', 1, '#a39c88').line('M27 169L56 161', 1, '#8a836f').edge('#14181c');
	const shoes = L().line('M42 87L40 104M47 87L51 103', 1, '#ffb9c6').rect(40, 85, 9, 5, '#ffb9c6').fill('M36 103Q41 100 43 105L43 118Q40 124 37 118Z', (x, y) => ramp(['#ffe0e4', '#f79fb2', '#c4617c'], (x - 35) / 9, x, y)).fill('M49 102Q54 99 56 104L57 117Q54 123 51 117Z', (x, y) => ramp(['#ffe0e4', '#f79fb2', '#c4617c'], (x - 48) / 10, x, y)).oval(40, 106, 1.6, 2.5, '#8c3a54').oval(53, 105, 1.6, 2.5, '#8c3a54').edge('#2a1a22');
	const card = L().fill('M146 163L171 160L175 169L149 172Z', '#fffdf0').line('M151 165L161 164', 1, '#b83c6c').line('M153 168L170 166', 1, '#7c7a70').line('M165 163L169 163', 1, '#7c7a70').edge('#3b362c');
	return {
		bg, layers: [{ l: lamp, dx: (t) => Math.round(Math.sin(t * 1.3) * 2) }, { l: shoes, o: 2 }, { l: boy, dy: (t) => Math.round(Math.sin(t * 1.8) * 2) }, { l: man, dy: (t) => (Math.sin(t * 3) > 0.3 ? 1 : 0) }, { l: soap }, { l: bar, o: 0 }, { l: cat, o: 1 }, { l: card, o: 3 }],
		anim(g, t) {
			g.fillStyle = '#ffeeb0';
			for (let i = 0; i < 16; i++) { const p = (i * 0.618 + t * 0.02 * (1 + (i % 3))) % 1; const y = 40 + p * 90, x = 160 + Math.sin(i * 9 + t * 0.3) * (12 + p * 60); if ((i + Math.floor(t * 2)) % 5) g.fillRect(Math.round(x), Math.round(y), 1, 1); }
		},
	};
}

/** 10C. A train through Europe. There is a wedding in the dining car. */
function train() {
	const bg = L(), FL = 134;
	bg.rect(0, 0, W, FL, across(['#a8744c', '#d09a68', '#e0ac78', '#b07c54', '#7a5040'], 0, W)).rect(0, 0, W, 12, down(['#fff0c8', '#c89868'], 0, 12)).rect(0, 92, W, 42, (x, y) => ramp(['#8a4a3c', '#5e3034', '#3a2028'], (y - 92) / 60 + (x % 40 < 1 ? 0.3 : 0), x, y)).rect(0, 90, W, 3, '#ffd890');
	bg.rect(0, FL, W, H - FL, (x, y) => ramp(['#c83a4a', '#8a2440', '#4e1a34'], (y - FL) / 46 + ((x + y) % 16 < 2 || (x - y + 400) % 16 < 2 ? -0.25 : 0), x, y));
	// Three windows; three countries go by.
	const win = (x, f) => { bg.rect(x, 18, 88, 64, '#6a4034').rect(x + 4, 22, 80, 56, f); };
	win(8, down(['#7a90b8', '#c8d0d0', '#f0e0c0'], 22, 70)); bg.rect(12, 66, 80, 12, '#6a7a70').line('M66 66L66 26', 2, '#5a6478').oval(66, 40, 6, 6, across(['#f0f4f8', '#7a84a0'], 60, 72)).rect(16, 48, 34, 4, '#c8a878').rect(18, 44, 30, 4, '#e0c090'); for (let i = 0; i < 6; i++) bg.rect(17 + i * 6, 52, 3, 14, '#d8b888');
	win(116, down(['#4a98d8', '#a8d8f0'], 22, 70)); bg.fill('M120 78L120 60L138 38L150 52L166 30L184 54L200 44L200 78Z', across(['#8aa0c0', '#5a7098'], 120, 200)).fill('M138 38L144 46L139 48L133 45ZM166 30L175 42L168 44L158 41Z', '#ffffff').fill('M120 78L120 68Q160 58 200 68L200 78Z', '#6ab058').rect(150, 64, 8, 6, '#fff0d8').fill('M148 64L154 59L160 64Z', '#a84a3a');
	win(224, down(['#2a88d0', '#8ad0f0'], 22, 60)); bg.rect(228, 58, 80, 20, down(['#2a70b8', '#1c4a88'], 58, 78)).fill('M228 78L228 56L250 50L276 56L290 78Z', '#ffffff'); for (const [x, y] of [[236, 54], [256, 48], [268, 58]]) bg.rect(x - 6, y, 12, 14, '#f0f4ff').fill(`M${x - 7} ${y}Q${x} ${y - 12} ${x + 7} ${y}Z`, '#2a70c8').rect(x - 1, y + 7, 3, 7, '#2a5a98');
	for (const x of [96, 100, 204, 208, 312]) bg.fill(`M${x} 16L${x + 10} 16Q${x + 6} 50 ${x + 10} 84L${x} 84Z`, across(['#ff8a6a', '#a82a3e'], x, x + 10));
	// Bunting, for the wedding.
	bg.line('M0 12Q80 26 160 13Q240 26 320 12', 1, '#fff8e8'); for (let i = 0; i < 16; i++) { const x = 8 + i * 20, y = 13 + 6 * Math.abs(Math.sin((x / 160) * Math.PI)); bg.fill(`M${x} ${y}L${x + 9} ${y}L${x + 4} ${y + 9}Z`, i % 2 ? '#ffffff' : '#4a9ae0'); }
	// The one who just wants to get to Berlin.
	const boy = L(); person(boy, 48, 84, { top: ['#8ab84a', '#567c38', '#345030'], legs: ['#6a88b8', '#44608c', '#2c3e62'], shoes: '#f0ece4', right: [[20, 28], [26, 14]] }).line('M38 100L38 130M58 100L58 130', 3, '#c84a3a').fill('M42 97L54 97L48 106Z', '#ffffff'); face(boy, 48, 84, { brow: '#6a4028' }); boy.fill('M39 82Q37 70 48 70Q60 70 57 82L54 76Q47 73 41 78Z', '#7a4c30').edge('#1a1420');
	const ticket = L().fill('M64 78L92 72L96 88L68 95Z', across(['#fff8e0', '#f0c878', '#c08a48'], 64, 96)).line('M70 82L88 78M71 86L82 84', 1, '#5a4a6a').line('M89 74L93 88', 1, '#c08a48').oval(85, 86, 2.4, 2.4, '#d8343e').edge('#241620').edge('#fff0b0');
	// The bride, the groom, and a father with an answer to everything.
	const bride = L().fill('M138 172L146 104Q156 96 168 104L182 172Z', (x, y) => ramp(['#ffffff', '#fff4f0', '#e0d0dc', '#b0a0b8'], (x - 138) / 46 + ((x + y) % 11 < 1 ? 0.15 : 0), x, y)).fill('M146 104Q156 96 168 104L166 126L148 126Z', across(['#ffffff', '#d8c8d8'], 146, 168)).line('M147 106L138 118L150 128', 5, SKIN[0]).line('M167 106L176 118L162 128', 5, SKIN[1]).fill('M142 74Q142 60 157 60Q172 60 172 76L180 120L170 116L168 82L146 82L144 114L134 118Z', across(['#ffffff', '#f0e8f0', '#c8bcd0'], 134, 180)).fill('M146 84Q144 68 157 68Q170 68 168 84L171 96L163 94L151 94L143 96Z', '#2a1a1c'); face(bride, 157, 84, { mouth: '#d8344a', brow: '#2a1a1c' }); bride.fill('M148 80Q148 71 157 71Q167 71 166 80Q157 75 148 80Z', '#3a2426'); for (const [x, y, c] of [[152, 128, '#ff8aa0'], [159, 126, '#ffffff'], [156, 132, '#ffd0a0'], [163, 131, '#ff8aa0']]) bride.oval(x, y, 4, 4, c); bride.edge('#241824');
	const groom = L(); person(groom, 200, 80, { top: ['#5a5a70', '#30304a', '#1a1a2a'], legs: ['#4c4c62', '#28283c', '#161624'] }).fill('M193 95L207 95L200 116Z', '#ffffff').rect(196, 96, 9, 3, '#1a1a2a').oval(190, 104, 2, 2, '#ff8aa0'); face(groom, 200, 80, { brow: '#5a3828' }); groom.fill('M190 84Q186 62 200 63Q214 62 210 84L206 74Q200 70 194 74Z', '#6a4430').edge('#14121e');
	const dad = L(); person(dad, 248, 86, { top: ['#c8a878', '#94744e', '#5e4a3a'], legs: ['#7a6a5c', '#54483e', '#36302e'], w: 15, left: [[-20, 26], [-22, 10]], right: [[22, 30], [13, 42]] }).fill('M240 101L256 101L248 116Z', '#ffffff').fill('M247 104L250 104L251 122L246 122Z', '#3a6ab0'); face(dad, 248, 86, { brow: '#8a8488' }); dad.line('M243 93Q248 90 254 93', 3, '#8a8488').fill('M239 84Q238 74 242 76L241 86ZM257 84Q258 74 254 76L256 86Z', '#a8a2a4').edge('#1a1418');
	const spray = L().fill('M218 88L234 88L236 116Q228 119 216 116Z', across(['#a8e8ff', '#3a9ae8', '#1c4c98'], 216, 236)).rect(222, 82, 8, 6, '#ffffff').fill('M216 74L232 74L232 82L222 82L222 79L216 79Z', across(['#ff7a6a', '#c82a3c'], 216, 232)).line('M220 82L217 88', 2, '#d8343e').rect(219, 97, 14, 10, '#ffffff').rect(221, 100, 10, 2, '#1c4c98').edge('#101c30').edge('#d8f4ff');
	const cart = L().fill('M98 152L142 152L146 158L94 158Z', '#ffffff').fill('M94 158L146 158L142 180L98 180Z', across(['#ffffff', '#d8d0e0'], 94, 146)).edge('#1c1420');
	const cake = L().oval(120, 151, 22, 5, across(['#e8f0f4', '#90a0b4'], 98, 142)).fill('M102 149Q100 130 120 128Q140 130 138 149Z', (x, y) => ramp(['#ffd890', '#d8944a', '#94582e', '#5e3422'], (y - 128) / 24 + ((x - 100) % 8 < 2 ? 0.22 : 0), x, y)).oval(120, 131, 7, 3, '#4a2a20').fill('M116 131L124 131L123 124L117 124Z', '#c86a4a').line('M120 124L120 112M120 118L114 112M120 116L127 111', 2, '#4a9a48').oval(119, 109, 3, 3, '#ff7a9a').oval(113, 111, 3, 3, '#ffd24a').oval(128, 110, 3, 3, '#ffffff').edge('#241416');
	const scarf = L().line('M276 104Q292 116 308 104', 9, (x) => (Math.floor(x / 6) & 1 ? '#ffffff' : '#d8283c')).fill('M302 104L314 106L310 154L298 152Z', (x, y) => (Math.floor(y / 7) & 1 ? '#ffffff' : ramp(['#ff5a5a', '#a81c34'], (x - 298) / 16, x, y))).line('M299 153L298 160M303 154L302 161M307 154L306 161', 1, '#ffffff'); scarf.edge('#1c1018');
	const fan = L().fill('M278 180L280 118Q292 108 306 118L308 180Z', across(['#a83a40', '#5e2030'], 278, 308)); face(fan, 292, 92, { mouth: '#5a1c20' }); fan.fill('M283 90Q283 80 292 80Q302 80 301 90L298 86L286 86Z', '#c8a878').rect(287, 98, 11, 5, '#5a1c20').rect(289, 98, 7, 2, '#ffffff').edge('#1c1018');
	return {
		start: 0.4, bg,
		layers: [{ l: boy }, { l: ticket, o: 0 }, { l: bride }, { l: groom }, { l: dad }, { l: spray, o: 1 }, { l: fan, dy: (t) => (Math.sin(t * 4) > 0.3 ? 1 : 0) }, { l: scarf, o: 3, dy: (t) => (Math.sin(t * 4) > 0.3 ? 1 : 0) }, { l: cart }, { l: cake, o: 2 }],
		anim(g, t) {
			g.fillStyle = '#e8f8ff'; for (let i = 0; i < 8; i++) { const p = (t * 0.7 + i * 0.125) % 1; g.fillRect(Math.round(213 - p * 12), Math.round(77 + Math.sin(i * 2.4) * p * 6), 1, 1); }
			for (let i = 0; i < 14; i++) { const p = (t * 0.16 + i * 0.29) % 1; g.fillStyle = ['#ffffff', '#ffd0dc', '#ffe8a0'][i % 3]; g.fillRect(Math.round(130 + ((i * 23) % 90) + Math.sin(t + i) * 3), Math.round(22 + p * 140), 2, 1); }
		},
	};
}

/** 10D. A café in Paris. The flat across the street is in London. */
function cafe() {
	const bg = L(), FL = 138;
	bg.rect(0, 0, 168, FL, (x, y) => ramp(['#ffe0a0', '#e8a85a', '#a8603c', '#5e3834'], dist(x, y, 82, 50) / 150, x, y)).rect(0, 96, 168, 42, (x, y) => ramp(['#4a8a5a', '#2c6048', '#1c3c38'], (y - 96) / 50 + (x % 28 < 1 ? 0.3 : 0), x, y)).rect(0, 94, 168, 3, '#ffd890');
	// The bar: bottles, a clock, a window on the street.
	bg.rect(6, 20, 62, 4, '#7a4434').rect(6, 46, 62, 4, '#7a4434'); for (let i = 0; i < 9; i++) for (const y of [20, 46]) { const c = ['#4a9a5a', '#d8483e', '#e8b040', '#5a8ac8', '#8a4a7a'][(i * 3 + y) % 5]; bg.rect(9 + i * 7, y - 12, 4, 12, c).rect(10 + i * 7, y - 16, 2, 4, c).rect(9 + i * 7, y - 11, 1, 8, '#fff8e0'); }
	bg.oval(86, 26, 10, 10, '#7a4434').oval(86, 26, 8, 8, '#fff8e0').line('M86 26L86 21M86 26L90 28', 1, '#2a1c1c');
	bg.rect(108, 10, 50, 78, '#6a3a34').rect(112, 14, 42, 70, down(['#5a6ab0', '#c88ab0', '#ffd0a0'], 14, 84)).fill('M129 84L132 46L133 22L134 46L138 84L135 84Q133 70 132 84Z', '#4a3a5c').fill('M112 84L112 66L124 60L128 72L128 84ZM140 84L142 64L154 68L154 84Z', '#7a6488').rect(133, 14, 1, 70, '#6a3a34');
	bg.rect(0, FL, 168, 42, (x, y) => ((Math.floor(x / 14) + Math.floor((y - FL) / 9)) & 1 ? ramp(['#f0d8a8', '#a8805c'], (y - FL) / 42, x, y) : ramp(['#c85a44', '#702c34'], (y - FL) / 42, x, y)));
	// London, with snow.
	bg.rect(168, 0, 152, H, (x, y) => ramp(['#1c2850', '#34487a', '#5a74a0'], y / 130, x, y)).rect(186, 14, 134, 128, (x, y) => (y % 7 < 1 || (x + (Math.floor(y / 7) & 1) * 6) % 12 < 1 ? '#6a3c3c' : ramp(['#b86a54', '#844444', '#54303c'], (x - 186) / 134, x, y))).rect(182, 8, 138, 7, down(['#ffffff', '#c0d0e8'], 8, 15));
	const lit = (x, y, w, h) => bg.rect(x - 3, y - 3, w + 6, h + 6, '#f0e8dc').rect(x, y, w, h, round(['#fff4c0', '#ffd070', '#d88a44'], x + w / 2, y + h / 2, w)).rect(x - 5, y + h + 2, w + 10, 4, '#ffffff'); lit(200, 26, 30, 36); lit(272, 26, 30, 36); bg.rect(214, 26, 2, 36, '#f0e8dc').rect(286, 26, 2, 36, '#f0e8dc');
	bg.rect(236, 78, 34, 64, '#f0e8dc').rect(240, 82, 26, 60, across(['#4a7ad0', '#28487e'], 240, 266)).rect(261, 112, 2, 4, '#ffd24a').rect(168, 140, 152, 40, (x, y) => ramp(['#ffffff', '#d0dcf0', '#8a9ec8'], (y - 140) / 42, x, y)).rect(162, 0, 8, 180, across(['#8a4a3a', '#4a2830'], 162, 170));
	// The waitress with the bob.
	const am = L(); person(am, 60, 84, { top: ['#ff6a5a', '#d0283a', '#7a1a30'], legs: ['#4a8a5a', '#2c6048', '#1c3c38'], shoes: '#1c1418', right: [[20, 28], [22, 14]] }).fill('M48 128L72 128L80 152L40 152Z', across(['#6ab870', '#3a7a50', '#1f4a3c'], 40, 80)).line('M56 152L54 164M66 152L68 164', 5, SKIN[1]); am.fill('M50 96L46 82Q44 66 60 66Q76 66 74 82L70 94L68 78L52 78Z', '#1c1418'); face(am, 60, 84, { mouth: '#d8283c', brow: '#1c1418' }); am.fill('M50 82Q49 68 60 68Q72 68 70 82L68 78L52 78Z', '#2a1c20').fill('M50 78L53 78L52 95L47 92ZM70 78L67 78L68 95L73 92Z', '#1c1418').rect(55, 82, 3, 2, '#ffffff').rect(63, 82, 3, 2, '#ffffff').rect(56, 82, 2, 2, '#1c1418').rect(64, 82, 2, 2, '#1c1418').edge('#1a0e14');
	// The one across the street, in pajamas, and a man in a terrible sweater.
	const br = L(); person(br, 214, 86, { top: ['#ffd0dc', '#e08aa4', '#9a5474'], legs: ['#ffd0dc', '#d88aa4', '#94506e'], shoes: '#f0e0e8', left: [[-20, 28], [-12, 38]] }); for (const [x, y] of [[206, 108], [218, 114], [210, 124], [222, 126], [207, 142], [222, 150]]) br.rect(x, y, 2, 2, '#ffffff'); br.fill('M203 86Q200 68 214 68Q229 68 226 86L229 98L221 96L207 96L200 99Z', across(['#f0c870', '#b88438', '#7a5228'], 200, 229)); face(br, 214, 86, { mouth: '#d8344a', brow: '#8a5c2c' }); br.fill('M205 82Q205 72 214 72Q225 72 223 82Q214 76 205 82Z', '#e0b458').edge('#1c1424');
	const mark = L(); person(mark, 264, 82, { top: ['#5aa85a', '#2e7244', '#1c4636'], legs: ['#5a5a70', '#38384c', '#222232'] }).line('M258 116L254 106L250 104M254 106L255 101M270 116L274 106L278 104M274 106L273 101', 1, '#fff0d0').oval(264, 119, 7, 6, '#a86a44').rect(260, 116, 2, 2, '#1c1418').rect(267, 116, 2, 2, '#1c1418').oval(264, 122, 2.4, 2.2, '#f03a40').fill('M252 98Q264 92 276 98L275 103L253 103Z', '#ffffff'); face(mark, 264, 82, { brow: '#2a1c1c' }); mark.fill('M255 80Q254 67 264 67Q275 67 273 80L271 74Q264 70 257 75Z', '#34242a').edge('#141420');
	const album = L().fill('M82 82L108 78L112 104L86 109Z', across(['#a85a44', '#6a3034'], 82, 112)).fill('M84 85L95 83L98 103L87 105Z', '#fff4dc').fill('M97 83L107 81L110 101L100 103Z', '#f0e0c0'); for (const [x, y] of [[86, 87], [88, 96], [100, 85], [102, 94]]) album.rect(x, y, 6, 6, '#7a8a94').rect(x + 2, y + 2, 2, 3, '#e8c8a8').line(`M${x} ${y + 5}L${x + 5} ${y}`, 1, '#fff4dc'); album.edge('#1a0e14').edge('#ffe0a0');
	const table = L().oval(126, 144, 32, 7, down(['#ffffff', '#c8b0a0'], 137, 151)).rect(122, 150, 8, 26, across(['#8a8a98', '#3a3a48'], 122, 130)).oval(126, 176, 16, 4, '#3a3a48').edge('#1a0e14');
	const soup = L().oval(126, 139, 24, 5, across(['#ffffff', '#b8c0d0'], 102, 150)).fill('M108 128L144 128Q142 140 126 141Q110 140 108 128Z', across(['#ffffff', '#e0e4ec', '#98a4b8'], 108, 144)).oval(126, 128, 18, 5, '#f0f4f8').oval(126, 128, 15, 3.6, across(['#8ad8ff', '#2a7ae0', '#1c4aa8'], 111, 141)).rect(121, 126, 4, 1, '#d8f4ff').line('M137 126L146 114', 2, '#c8d0dc').edge('#14182c');
	const gnome = L().fill('M14 176Q10 150 22 142Q36 150 34 176Z', across(['#5a9af0', '#2c5ab0', '#1c3470'], 12, 36)).rect(13, 160, 21, 4, '#5a3428').rect(21, 159, 5, 6, '#ffd24a').rect(12, 174, 10, 5, '#4a2c24').rect(25, 174, 10, 5, '#4a2c24').oval(23, 140, 8, 8, SKIN[0]).fill('M14 140Q14 156 23 160Q32 156 32 140Q23 148 14 140Z', '#ffffff').oval(23, 141, 2.4, 2, '#f08a7a').rect(19, 137, 2, 2, '#1c1418').rect(26, 137, 2, 2, '#1c1418').fill('M13 136L22 112Q32 120 33 136Q23 131 13 136Z', across(['#ff7a5a', '#d8283a', '#8a1830'], 13, 34)).edge('#1a0e18');
	const diary = L().fill('M168 160L198 152L210 168L180 178Z', across(['#ff6a5a', '#d02438', '#7a1430'], 168, 210)).fill('M180 178L210 168L210 173L181 183Z', '#fff4e0').line('M174 163L202 155', 1, '#ffd890').line('M190 156L203 172', 2, '#ffd24a').text('D', 184, 163, '#ffe8b0', 1).edge('#1c0c18').edge('#fff0d0');
	return {
		start: 0.4, bg,
		layers: [{ l: am }, { l: album, o: 0 }, { l: br }, { l: mark }, { l: table }, { l: soup, o: 3 }, { l: gnome, o: 2 }, { l: diary, o: 1 }],
		anim(g, t) {
			g.fillStyle = '#ffffff'; for (let i = 0; i < 34; i++) { const p = (t * 0.13 + i * 0.137) % 1; g.fillRect(Math.round(174 + ((i * 29) % 144) + Math.sin(t + i) * 3), Math.round(p * 178), i % 4 ? 1 : 2, i % 4 ? 1 : 2); }
			for (let i = 0; i < 4; i++) { const p = (t * 0.3 + i * 0.25) % 1; g.fillStyle = '#e0f0ff'; g.fillRect(Math.round(120 + i * 4 + Math.sin(t * 2 + i) * 2), Math.round(122 - p * 13), 1, 2); }
		},
	};
}

export default { '10A': diner, '10B': gym, '10C': train, '10D': cafe };
