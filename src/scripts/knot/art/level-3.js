import { W, H, L, BAYER, SKIN, across, dist, down, face, ramp, random, round } from '../pixel.js';

/** 3A. A teenager's bedroom, on a day with better things to do than school. */
function bedroom() {
	const bg = L(), FL = 132;
	bg.rect(0, 0, W, FL, (x, y) => ramp(['#bfe0e4', '#8ab8cc', '#6090ae', '#446a8c', '#324c6c'], dist(x, y, 214, 50) / 240 + (x % 16 < 1 ? 0.1 : 0), x, y)).rect(0, FL - 5, W, 5, '#e8e4d4');
	bg.rect(0, FL, W, H - FL, (x, y) => ramp(['#e8a888', '#b8705e', '#7e4a4a', '#4a3038'], dist(x, (y - FL) * 2, 210, 10) / 220 + ((x + y) % 7 === 0 ? 0.08 : 0), x, y));
	// The window, and a glass garage on stilts among the trees.
	bg.rect(150, 10, 124, 84, '#f4f0e0').rect(154, 14, 116, 76, down(['#7ac8f0', '#b8e4f0', '#f0f4d8'], 14, 74));
	for (const [x, r] of [[160, 16], [182, 12], [250, 17], [268, 12]]) bg.oval(x, 66, r, r + 5, (i, j) => (i > 153 && i < 270 && j < 90 ? ramp(['#a8d860', '#5a9a3e', '#2c5e34'], (j - 46) / 44, i, j) : null));
	bg.rect(172, 30, 80, 5, down(['#e8e8e0', '#8a8a88'], 30, 35)).rect(174, 35, 76, 34, down(['#d8f0f0', '#a8ccd4'], 35, 69)).rect(170, 69, 84, 5, '#7a6a5c').rect(178, 74, 4, 16, '#5a4a40').rect(242, 74, 4, 16, '#5a4a40'); for (const x of [174, 211, 247]) bg.rect(x, 35, 3, 34, '#6a7478');
	bg.fill('M144 6L160 6Q162 56 152 98L142 98Z', across(['#fff6d8', '#e0c898'], 142, 162)).fill('M280 6L264 6Q262 56 272 98L282 98Z', across(['#fff6d8', '#d0b080'], 262, 282)).rect(138, 4, 148, 3, '#8a5a3c');
	const car = L().fill('M178 66Q176 58 190 56L200 48Q214 46 224 52L238 55Q248 57 247 66Z', down(['#ff9a7a', '#f03a30', '#a81a26'], 47, 67)).fill('M202 55L206 50L216 50L222 55Z', '#c8ecf4').line('M180 61L246 61', 1, '#ffc8b0').oval(192, 66, 6, 6, '#141218').oval(234, 66, 6, 6, '#141218').oval(192, 66, 3, 3, '#d8dce0').oval(234, 66, 3, 3, '#d8dce0').rect(244, 58, 3, 3, '#fff8c0').edge('#1a1418');
	// The bed.
	bg.rect(4, 70, 8, 74, across(['#c88a58', '#6a4030'], 4, 12)).rect(4, 116, 122, 20, across(['#7ab0e0', '#3c62a0', '#28406e'], 4, 126)).fill('M10 104L44 104L48 118L10 118Z', down(['#ffffff', '#c8d0e0'], 104, 118)).rect(118, 100, 7, 44, across(['#c88a58', '#6a4030'], 118, 125));
	const dummy = L().fill('M36 110Q52 92 84 98Q112 98 118 114L118 128L34 128Z', (x, y) => (((x >> 3) + (y >> 3)) & 1 ? ramp(['#8ac0f0', '#3c62a0'], (y - 96) / 32, x, y) : ramp(['#fff0f0', '#d06a7a'], (y - 96) / 32, x, y))).oval(30, 102, 10, 9, round(['#ffe8c8', '#e8c098', '#b08064'], 26, 97, 16)).fill('M20 102Q18 90 30 90Q42 90 40 100Q34 95 28 96Q22 97 20 102Z', '#4a2c22').line('M26 103L29 103M33 103L36 103', 1, '#4a2c22').line('M46 104L62 86L74 80', 1, '#f0e8d0').rect(72, 74, 10, 9, '#d8b060').rect(74, 76, 6, 5, '#7a5228').edge('#1c1c2c');
	// The desk, and a computer that knows what to wear.
	const desk = L().rect(196, 114, 92, 5, down(['#fff0d0', '#c8986a'], 114, 119)).rect(202, 119, 6, 40, '#a87850').rect(278, 119, 6, 40, '#8a5c40').rect(214, 80, 46, 34, across(['#f0ecd8', '#c0b8a0', '#8a826e'], 214, 260)).rect(218, 84, 38, 25, '#1c3a6a').rect(234, 87, 9, 9, '#ffd24a').rect(231, 97, 14, 10, '#e84a8a').rect(222, 88, 6, 6, '#4af0c0').rect(248, 88, 5, 12, '#a87af0').rect(221, 104, 9, 3, '#4af0c0').rect(262, 109, 18, 4, '#d8d0b8').edge('#1c1c28');
	// The girl with the whole wardrobe.
	const girl = L();
	girl.line('M170 126L168 158', 6, '#fff8f0').line('M180 126L183 158', 6, '#e0d8dc').rect(162, 156, 10, 6, '#1a1820').rect(180, 156, 11, 6, '#1a1820').fill('M164 100L186 100L192 130L160 130Z', (x, y) => (x % 7 < 1 || y % 7 < 1 ? '#fff6e0' : (x + y) % 9 < 4 ? '#f4d03a' : '#e0b020')).fill('M165 78Q175 74 186 78L186 102L165 102Z', across(['#ffffff', '#e0dce8'], 164, 188));
	girl.line('M166 80L156 92L150 84', 5, across(SKIN, 146, 168)).line('M185 80L196 92L204 88', 5, across(SKIN, 180, 212)).rect(146, 74, 6, 10, '#2a2a34').fill('M162 70Q160 46 176 46Q192 46 190 72L194 92L186 90L184 66L168 66L166 90L158 92Z', across(['#fff0a8', '#f0c84a', '#b8842a'], 158, 194));
	face(girl, 176, 62, { brow: '#a8702a', mouth: '#e0405a' }); girl.fill('M167 58Q168 48 177 48Q186 49 186 58Q178 51 167 58Z', '#f8dc70').edge('#1c1c28');
	const jacket = L().line('M296 40L296 34Q300 28 304 34', 1, '#e8e8e8').line('M280 50L296 41L314 50', 2, '#a87850').fill('M278 52L292 45L302 45L316 52L318 78L310 80L309 96L285 96L284 80L276 78Z', (x, y) => (x % 8 < 1 || y % 8 < 1 ? '#2a2a34' : x % 8 === 4 || y % 8 === 4 ? '#fffbe0' : ramp(['#ffe45a', '#e8b820', '#b0841a'], (x - 276) / 42, x, y))).line('M297 48L297 95', 1, '#6a4a10').fill('M291 45L303 45L297 58Z', '#fffbf0').edge('#1c1c28');
	// The one who isn't at school.
	const boy = L();
	boy.line('M86 138L82 166', 9, across(['#5a5a68', '#2c2c38'], 78, 92)).line('M97 138L103 166', 9, across(['#4a4a58', '#20202c'], 94, 110)).rect(74, 165, 13, 6, '#f4f0e8').rect(98, 165, 13, 6, '#e0dcd8').fill('M78 98Q92 92 106 98L104 142L80 142Z', across(['#f8ecd0', '#d8c098', '#96805e'], 78, 107)).fill('M88 96L97 96L96 138L89 138Z', (x, y) => ((x * 3 + y * 5) % 11 < 4 ? '#5a3a20' : '#d8a860'));
	boy.line('M80 100L70 112L80 122', 7, across(['#f8ecd0', '#c0a478'], 66, 84)).line('M105 100L117 106L124 94', 7, across(['#d8c098', '#96805e'], 102, 128)).oval(81, 122, 3.6, 3.6, SKIN[1]).oval(125, 91, 3.4, 4, SKIN[0]);
	face(boy, 92, 80); boy.fill('M83 78Q81 65 92 65Q103 65 101 78L98 71Q91 68 86 72Z', '#5a3a26').rect(83, 76, 8, 5, '#14121c').rect(93, 76, 8, 5, '#14121c').rect(85, 77, 2, 1, '#a8e0f0').rect(95, 77, 2, 1, '#a8e0f0').rect(90, 77, 4, 1, '#14121c').edge('#1c1c28');
	const phone = L().rect(130, 146, 40, 26, across(['#c88a58', '#7a4a34'], 130, 170)).rect(126, 142, 48, 5, '#e8b078').edge('#241820');
	const answer = L().rect(134, 130, 32, 12, across(['#5a5a68', '#2c2c38'], 134, 166)).rect(134, 126, 14, 4, '#3c3c48').rect(150, 133, 13, 6, '#8a8a98').rect(152, 135, 3, 3, '#1a1820').rect(158, 135, 3, 3, '#1a1820').rect(137, 134, 9, 5, '#e83a3a').rect(139, 135, 1, 3, '#ffe0d0').rect(141, 135, 3, 3, '#ffe0d0').edge('#0e0e16');
	return {
		start: 0.5, bg,
		layers: [{ l: car, o: 0 }, { l: dummy, o: 1, dy: (t) => (Math.sin(t * 1.4) > 0.3 ? 1 : 0) }, { l: desk }, { l: jacket, o: 2 }, { l: boy }, { l: girl }, { l: phone }, { l: answer, o: 3 }],
		anim(g, t) {
			const k = Math.floor(t) % 3; g.fillStyle = ['#e84a8a', '#4af0c0', '#ff9a3a'][k]; g.fillRect(231, 97, 14, 10); g.fillStyle = ['#ffd24a', '#a87af0', '#fff6e0'][k]; g.fillRect(234, 87, 9, 9);
			if (Math.floor(t * 1.6) % 2) { g.fillStyle = '#ff9a8a'; g.fillRect(148, 127, 2, 2); }
			g.fillStyle = '#fffbe0'; for (let i = 0; i < 9; i++) if ((i + Math.floor(t)) % 3) g.fillRect(Math.round(150 + ((i * 41) % 110) + Math.sin(t * 0.6 + i) * 4), 96 + ((i * 17) % 60), 1, 1);
		},
	};
}

/** 3B. A basement studio, with a radio booth next door. */
function basement() {
	const bg = L(), rnd = random(61), FL = 130, SX = 206;
	bg.rect(0, 0, SX, FL, (x, y) => ramp(['#e8b878', '#b08050', '#7e5a40', '#523c34', '#342a2c'], dist(x, y, 96, 40) / 190 + (x % 14 < 2 ? 0.16 : 0), x, y));
	bg.rect(0, FL, W, H - FL, (x, y) => ramp(['#d88a58', '#9a5a44', '#643c3a', '#38262c'], dist(x, (y - FL) * 2, 110, 20) / 230 + ((x >> 2) + (y >> 2) & 1 ? 0.06 : 0), x, y));
	// Posters, a small window, a homemade sign.
	bg.rect(8, 14, 26, 34, '#1c1a2c').fill('M12 40L20 22L24 30L28 20L31 40Z', '#e8482e').rect(12, 42, 18, 3, '#ffd24a').rect(168, 12, 26, 34, '#2c5a68').oval(181, 26, 8, 8, '#f0e0b8').rect(172, 39, 18, 3, '#f0e0b8');
	bg.rect(62, 10, 80, 26, '#14121c').rect(64, 12, 76, 22, down(['#5a2c7a', '#2c1c4a'], 12, 34)).text('CABLE 10', 71, 18, '#ffe45c', 2);
	// The sofa.
	bg.fill('M20 98Q22 82 36 82L166 82Q180 82 182 98L182 136L20 136Z', (x, y) => ramp(((x >> 3) + (y >> 3)) & 1 ? ['#d89a58', '#8a5a34'] : ['#a86a3c', '#5e3a28'], (y - 82) / 54, x, y)).fill('M12 104Q12 96 22 96Q32 96 32 106L32 140L12 140Z', across(['#d89a58', '#6a4028'], 12, 32)).fill('M170 106Q170 96 180 96Q190 96 190 104L190 140L170 140Z', across(['#a86a3c', '#4e3024'], 170, 190)).rect(30, 112, 142, 6, '#6a4028');
	// The booth.
	bg.rect(SX, 0, W - SX, FL + 8, '#2c2430').rect(SX + 6, 8, W - SX - 12, 84, down(['#1c3a5c', '#3a2c5a', '#8a3a5a'], 8, 92));
	bg.line('M296 90L306 14L316 90M299 70L313 70M301 50L311 50M303 32L309 32M299 70L311 50M313 70L303 50', 1, '#c8d0e0'); for (let i = 0; i < 24; i++) bg.set(SX + 8 + Math.floor(rnd() * 96), 10 + Math.floor(rnd() * 40), '#ffffff');
	bg.rect(SX, 92, W - SX, 8, down(['#e0c8a8', '#7a6258'], 92, 100)).rect(SX, 100, W - SX, 38, (x) => (x % 10 < 2 ? '#2c2430' : '#54424c'));
	bg.rect(226, 12, 38, 12, '#4a1418').text('ON AIR', 233, 16, '#ff6a5a');
	const pal = (x, y, s) => { const l = L(); l.line(`M${x - 6} ${y + 58}L${x - 14} ${y + 74}L${x - 15} ${y + 96}`, 9, across(['#6a94c8', '#34568a'], x - 20, x)).line(`M${x + 6} ${y + 58}L${x + 14} ${y + 74}L${x + 13} ${y + 96}`, 9, across(['#4a74a8', '#28406a'], x, x + 20)).rect(x - 23, y + 94, 13, 6, '#f0ece4').rect(x + 8, y + 94, 13, 6, '#f0ece4').fill(`M${x - 13} ${y + 20}Q${x} ${y + 13} ${x + 13} ${y + 20}L${x + 12} ${y + 60}L${x - 12} ${y + 60}Z`, s.shirt); return l; };
	const one = pal(74, 54, { shirt: across(['#3c3c4c', '#1c1a26'], 60, 88) });
	one.fill('M64 58Q62 40 74 40Q87 40 85 58L88 78L80 76L80 58L68 58L68 76L61 78Z', '#2a1c1c'); face(one, 74, 55); one.fill('M65 50Q65 40 74 40Q84 40 84 50Z', '#14141c').rect(64, 49, 22, 3, '#14141c').rect(70, 43, 8, 5, '#f0f0f0').text('W', 73, 43, '#14141c').line('M62 76L50 88L56 98', 6, across(SKIN, 46, 64)).line('M87 76L98 70L98 56', 6, across(['#e0a071', '#ab6b4c'], 84, 102)).oval(98, 54, 3.4, 4, SKIN[0]).line('M96 51L95 46M100 51L101 46', 2, SKIN[0]).edge('#1a141c');
	const two = pal(130, 56, { shirt: (x, y) => (x % 8 < 2 || y % 8 < 2 ? '#e8d8c8' : ramp(['#d8445a', '#7a2438'], (x - 116) / 28, x, y)) });
	two.fill('M120 60Q116 42 130 42Q145 42 141 62L144 80L136 78L136 60L124 60L125 78L116 80Z', across(['#fff0a0', '#e0b83e', '#9a7228'], 116, 144)); face(two, 130, 57, { brow: '#b8903a' }); two.fill('M121 53Q121 44 130 44Q140 45 139 54Q130 48 121 53Z', '#f4d864').line('M122 55L128 55L128 59L122 59ZM132 55L138 55L138 59L132 59ZM128 56L132 56', 1, '#14121c').line('M118 78L108 88L112 100', 6, '#d8445a').line('M143 78L152 90L146 100', 6, '#8a2c40').oval(113, 101, 3.4, 3.4, SKIN[0]).oval(145, 101, 3.4, 3.4, SKIN[1]).edge('#1a141c');
	// The singer who only wants his song on the radio.
	const rocker = L(); rocker.fill('M238 72Q252 64 268 72L272 98L234 98Z', across(['#4a4a5a', '#22202c'], 234, 272)).fill('M247 70L259 70L257 98L249 98Z', '#f0ece4').fill('M240 48Q238 28 253 28Q269 28 266 50L271 82L261 78L260 50L246 50L245 78L235 82Z', across(['#a8703c', '#6a4024', '#3a2418'], 235, 271)); face(rocker, 253, 46); rocker.fill('M244 42Q243 30 253 30Q264 30 262 43Q253 36 244 42Z', '#8a5a30').line('M238 76L226 86L232 92', 6, '#3a3a48').line('M269 76L280 82', 6, '#2a2834').edge('#120e18');
	bg.line('M284 96L280 78L272 72', 2, '#a8a8b8').oval(271, 71, 4, 4, '#3c3c4c');
	const guitar = L().line('M188 34L183 104', 4, across(['#e8b878', '#8a5a38'], 182, 192)).fill('M184 24L194 28L191 38L185 38Z', '#fffbf0').fill('M170 108Q166 98 176 98L190 100Q200 98 198 110Q192 118 200 128Q202 148 184 148Q164 148 166 130Q174 118 170 108Z', across(['#ffffff', '#f0ece0', '#b8b0a8'], 166, 201)).fill('M178 108L192 108L191 134L176 136Z', '#e8dcc0').rect(178, 114, 12, 3, '#2a2430').rect(177, 124, 12, 3, '#2a2430').rect(178, 133, 10, 3, '#c0c4cc').line('M187 38L183 133', 1, '#6a6a78').oval(194, 132, 2, 2, '#ffd24a').line('M168 162L182 146L196 162', 2, '#3a3a48').edge('#141018');
	const pass = L().line('M34 56Q40 40 50 56L44 66', 2, '#4af0c0').rect(33, 66, 22, 28, across(['#ffe45c', '#f0a020', '#b06a18'], 33, 55)).rect(36, 69, 16, 12, '#2c1c4a').fill('M40 79L43 71L45 76L48 70L49 79Z', '#ff4a8a').rect(36, 84, 16, 3, '#2c1c4a').rect(38, 89, 12, 2, '#2c1c4a').edge('#141018');
	const table = L().fill('M50 150L156 150L166 160L42 160Z', down(['#e8b078', '#a86a44'], 150, 160)).rect(42, 160, 124, 4, '#6a4030').rect(50, 164, 6, 16, '#543428').rect(152, 164, 6, 16, '#543428').edge('#1a1218');
	const tape = L().fill('M92 144L126 144L130 156L90 156Z', across(['#f8f4e8', '#c8c0b8'], 90, 130)).rect(96, 146, 28, 3, '#e8483a').rect(101, 151, 5, 3, '#2a2430').rect(114, 151, 5, 3, '#2a2430').rect(107, 152, 6, 1, '#5a5464').edge('#141018');
	const gun = L().fill('M218 92L222 82L250 80L252 74L257 74L257 86L240 90L240 94L236 102L228 102L230 92Z', across(['#a8ff6a', '#4ad83a', '#1f8a3a'], 218, 257)).fill('M224 80Q226 72 236 72Q242 74 242 80Z', '#4ac8f0').rect(255, 76, 5, 6, '#ff8a2e').edge('#101a18');
	return {
		start: 0.3, bg,
		layers: [{ l: one, dy: (t) => (Math.sin(t * 5) > 0 ? 1 : 0) }, { l: two, dy: (t) => (Math.sin(t * 5 + 0.6) > 0 ? 1 : 0) }, { l: rocker }, { l: gun, o: 3 }, { l: guitar, o: 0 }, { l: pass, o: 1 }, { l: table }, { l: tape, o: 2 }],
		anim(g, t) {
			g.fillStyle = Math.sin(t * 2) > -0.4 ? '#ff3a3a' : '#7a1c20'; g.fillRect(305, 12, 3, 3); g.fillRect(228, 16, 3, 3);
			for (let i = 0; i < 12; i++) { const h = Math.round(3 + 5 * Math.abs(Math.sin(t * 4 + i * 1.3))); g.fillStyle = h > 6 ? '#ff8a3a' : '#4af0a0'; g.fillRect(268 + i * 4, 112 - h, 3, h); }
			const k = Math.floor(t * 2) % 8; if (k < 3) { g.fillStyle = '#ffffff'; g.fillRect(172 + k * 8, 104 + k * 12, 1, 5); g.fillRect(170 + k * 8, 106 + k * 12, 5, 1); }
		},
	};
}

/** 3C. A snowed-in house, two boys and two burglars. */
function snowed() {
	const bg = L(), rnd = random(71), FL = 134;
	bg.rect(0, 0, W, FL, (x, y) => ramp(['#e86a5a', '#b83c44', '#842a3c', '#561f34', '#34182a'], dist(x, y, 176, 50) / 220 + ((x % 18 < 1) ? 0.12 : 0) + ((x % 18 === 9 && y % 14 === 7) ? -0.24 : 0), x, y)).rect(0, 100, W, 34, (x, y) => ramp(['#fff6e4', '#d8c4ac', '#a08c80'], Math.abs(x - 176) / 200 + (y - 100) / 90 + (x % 26 < 1 ? 0.3 : 0), x, y)).rect(0, 98, W, 3, '#fffbf0');
	bg.rect(0, FL, W, H - FL, (x, y) => ramp(['#e8a860', '#b07040', '#744630', '#442c28'], dist(x, (y - FL) * 2, 170, 0) / 220 + ((y - FL) % 8 === 0 ? 0.14 : 0), x, y));
	// Stairs on the left.
	for (let i = 0; i < 7; i++) bg.rect(0, 42 + i * 14, 24 + i * 12, 14, (x, y) => (y < 45 + i * 14 ? '#f0c890' : x % 24 > 18 ? '#6a3428' : '#8a4a34')).rect(0, 42 + i * 14, 14 + i * 12, 3, '#d8344a');
	bg.line('M4 6L102 104', 4, across(['#c88a50', '#7a4a30'], 0, 104)); for (let i = 0; i < 7; i++) bg.rect(9 + i * 14, 12 + i * 14, 2, 30, '#fff6e4');
	// The front door, with somebody's shadow behind the glass.
	bg.rect(122, 26, 62, 110, '#fff6e4').rect(127, 31, 52, 105, across(['#4a8a5a', '#2c6444', '#1a4030'], 127, 179)).rect(135, 38, 36, 36, down(['#3a4a8a', '#7a8ad0'], 38, 74)).fill('M139 74Q138 56 146 54L146 48Q150 42 154 48L154 54Q160 56 160 74Z', '#141830').fill('M157 74L158 60Q160 54 165 56Q170 60 170 74Z', '#141830').rect(143, 46, 14, 3, '#141830').rect(152, 38, 2, 36, '#2c6444').rect(135, 84, 36, 18, '#245a3c').rect(135, 108, 36, 20, '#245a3c').oval(153, 30, 13, 9, (x, y) => ((x * 3 + y) % 5 ? '#3a8a4a' : '#e83a3a')).oval(153, 30, 6, 4, '#fff6e4');
	// The window.
	bg.rect(204, 20, 84, 78, '#fff6e4').rect(208, 24, 76, 70, down(['#1c2c6a', '#4a62a8', '#a8b8e0'], 24, 94)); for (let i = 0; i < 34; i++) bg.rect(209 + Math.floor(rnd() * 74), 25 + Math.floor(rnd() * 60), 1 + (i % 3 === 0 ? 1 : 0), 1, '#ffffff');
	bg.fill('M208 94L208 84Q230 76 250 84Q270 78 284 82L284 94Z', '#f4f8ff').rect(244, 24, 3, 70, '#fff6e4').rect(208, 54, 76, 3, '#fff6e4').rect(200, 94, 92, 6, down(['#ffffff', '#c8b8a8'], 94, 100));
	for (let x = 204; x < 290; x += 9) bg.rect(x, 18 + (x % 2), 3, 3, ['#ff4a4a', '#ffe45c', '#4af08a', '#4ab8ff'][(x / 9 | 0) % 4]);
	const lamp = L().fill('M224 30L262 30L270 50L216 50Z', across(['#fff4a8', '#ffc84a', '#d8842a'], 216, 270)).line('M217 51L269 51', 2, '#c83a2e'); for (let x = 218; x < 270; x += 4) lamp.rect(x, 52, 1, 5, '#1c1418');
	lamp.fill('M236 57L252 57Q256 70 250 78Q250 86 246 90L248 95L230 95L232 91L240 88Q240 78 236 70Z', (x, y) => ((x + y) % 4 === 0 || (x - y + 200) % 4 === 0 ? '#3a2028' : ramp(['#ffd8b0', '#e0a078', '#b06a54'], (x - 234) / 20, x, y))).fill('M230 92L248 88L250 96L245 96L243 94L230 97Z', '#141018').line('M236 62L253 62', 2, '#e8385a').edge('#1c1014');
	const knob = L().oval(170, 94, 9, 9, round(['#fffbe0', '#ffc83a', '#ff6a1e', '#d82a1a'], 168, 92, 10)).rect(166, 105, 9, 9, '#c8a050').rect(169, 107, 3, 4, '#1c1014').edge('#4a1410');
	const sled = L().fill('M44 40L52 32L110 90L102 98Z', across(['#f0b870', '#b87840', '#744628'], 44, 110)).line('M48 36L106 94', 1, '#5a3420').line('M40 48L98 106Q108 114 114 106', 3, across(['#ff6a5a', '#b8242e'], 40, 112)).line('M56 28L114 86Q122 96 114 104', 3, across(['#ff6a5a', '#8a1c28'], 56, 118)).line('M46 42L54 34M66 62L74 54M88 84L96 76', 3, '#8a5630').edge('#201018');
	// The boy who was left behind.
	const kid = L(); kid.line('M196 138L194 162', 8, across(['#6a7a5a', '#38442f'], 188, 202)).line('M206 138L209 162', 8, across(['#56664a', '#2c3626'], 202, 214)).rect(186, 160, 13, 6, '#6a4028').rect(204, 160, 13, 6, '#54321f').fill('M186 106Q200 98 215 106L215 142L187 142Z', across(['#f05a4a', '#c02a34', '#7a1a28'], 186, 216));
	face(kid, 201, 88); kid.fill('M191 86Q189 72 201 72Q214 72 211 86Q208 78 200 78Q194 79 191 86Z', across(['#ffe890', '#d8a83e'], 190, 212)).oval(202, 95, 2.6, 4, '#4a1418').line('M189 108L180 114L191 98', 6, '#d8343e').line('M213 108L222 114L212 98', 6, '#9a2230').oval(192, 94, 3.4, 5, SKIN[0]).oval(211, 94, 3.4, 5, SKIN[1]).edge('#1c1014');
	// And the other one, in his aunt's present.
	const bunny = L().line('M280 146L278 166', 10, '#f0a0b8').line('M294 146L297 166', 10, '#d88098').oval(276, 169, 9, 5, '#f8b8c8').oval(299, 169, 9, 5, '#e898b0').fill('M270 116Q287 106 304 116L304 150L271 150Z', across(['#ffc8d8', '#f0a0b8', '#b8687e'], 270, 305)).line('M272 118L262 132L268 142', 7, '#f8b0c4').line('M303 118L311 132L306 142', 7, '#c8788e').line('M279 84L272 58M295 84L303 60', 8, across(['#ffc8d8', '#e898b0'], 268, 308)).line('M278 80L273 62M296 80L302 64', 3, '#fff0f4').oval(287, 97, 14, 15, across(['#ffc8d8', '#f0a0b8', '#b8687e'], 273, 302)).oval(287, 99, 9.6, 10.6, across(SKIN, 276, 302)).line('M279 96L285 96L285 101L279 101ZM289 96L295 96L295 101L289 101ZM285 98L289 98', 1, '#14121c').line('M283 106L291 106', 1, '#7a3a30').edge('#1c1014');
	const lotion = L().rect(236, 140, 30, 24, across(['#c88a58', '#7a4a34'], 236, 266)).rect(232, 137, 38, 4, '#f0c890').fill('M243 137L243 124Q243 120 248 119L254 119Q259 120 259 124L259 137Z', across(['#c8fff0', '#4ad0b0', '#1f7a70'], 243, 259)).rect(247, 111, 8, 8, across(['#ffe890', '#a8782a'], 247, 255)).rect(245, 126, 12, 7, '#fffbe8').rect(247, 128, 8, 1, '#1f7a70').rect(247, 130, 6, 1, '#1f7a70').edge('#1c1014');
	return {
		start: 0.7, bg,
		layers: [{ l: lamp, o: 2 }, { l: knob, o: 3 }, { l: sled, o: 0 }, { l: kid }, { l: lotion, o: 1 }, { l: bunny }],
		anim(g, t) {
			g.fillStyle = '#ffffff'; for (let i = 0; i < 22; i++) { const x = 209 + ((i * 23 + Math.sin(t + i) * 3) % 73), y = 24 + ((i * 19 + t * 9) % 62); if (!(x > 215 && x < 272 && y > 28)) g.fillRect(Math.round(x), Math.round(y), 1, 1); }
			for (let i = 0; i < 3; i++) { const p = (t * 0.6 + i * 0.33) % 1; g.fillStyle = p < 0.5 ? '#ffe0c0' : '#c88a80'; g.fillRect(Math.round(169 + Math.sin(t * 3 + i * 2) * 3), Math.round(84 - p * 16), 2, 2); }
			const n = Math.floor(t * 1.5) % 4; for (let x = 204, i = 0; x < 290; x += 9, i++) if (i % 4 === n) { g.fillStyle = '#ffffff'; g.fillRect(x + 1, 19 + (x % 2), 1, 1); }
		},
	};
}

/** 3D. A catwalk inside a volcano. */
function volcano() {
	const bg = L(), rnd = random(83);
	bg.rect(0, 0, W, H, (x, y) => ramp(['#e8602c', '#a83a2c', '#6e2838', '#421c3a', '#241430', '#140c20'], dist(x, y * 1.2, 160, 160) / 210 + (Math.sin(x * 0.11 + Math.sin(y * 0.09) * 3) > 0.6 ? 0.08 : 0), x, y));
	bg.fill('M128 0L196 0Q206 18 188 26Q164 34 138 26Q118 16 128 0Z', down(['#4a7ad8', '#a8c8f0'], 0, 28)); for (let i = 0; i < 12; i++) bg.fill(`M${i * 30 - 8} 0L${i * 30 + 14} 0L${i * 30 + 4} ${10 + Math.floor(rnd() * 26)}Z`, '#1c1028');
	bg.rect(0, 120, W, 60, (x, y) => ramp(['#fff4a8', '#ffc23a', '#ff7a1e', '#d8401e', '#8a2224'], Math.abs(Math.sin(x * 0.06 + Math.sin(y * 0.3) * 2)) * 0.5 + Math.abs(x - 160) / 330 + (y - 120) / 200, x, y));
	bg.fill('M0 112Q20 104 36 116L48 134L30 150L0 158ZM320 108Q300 104 286 118L270 136L292 150L320 156Z', down(['#5a2c3c', '#241430'], 104, 158));
	// Little helpers in orange, screens, a rocket.
	bg.rect(256, 30, 24, 74, across(['#f4f0f0', '#a8a0b0', '#5a5068'], 256, 280)).fill('M256 30L268 8L280 30Z', across(['#ff6a5a', '#8a1c30'], 256, 280)).rect(262, 44, 12, 10, '#4a7ad8').fill('M250 104L256 84L256 104ZM286 104L280 84L280 104Z', '#c82a3a').rect(246, 104, 46, 6, '#5a5068').rect(292, 26, 3, 84, '#7a7088'); for (let y = 30; y < 108; y += 8) bg.rect(280, y, 12, 1, '#7a7088');
	bg.rect(12, 26, 50, 36, '#1c1428').rect(15, 29, 44, 30, down(['#1f6a5a', '#0f3440'], 29, 59)).line('M18 50L26 42L32 48L42 36L56 46', 1, '#6affb0').rect(20, 33, 10, 3, '#6affb0').rect(6, 78, 70, 5, '#7a7088').rect(8, 62, 3, 16, '#5a5068');
	for (const x of [12, 66]) bg.rect(x, 86, 4, 26, '#5a5068');
	// The catwalk itself.
	bg.fill('M138 84L182 84L238 180L82 180Z', (x, y) => ramp(['#ffffff', '#f0ecf8', '#c8c0dc', '#9088b0'], (y - 84) / 130 + Math.abs(x - 160) / 200, x, y)).line('M138 84L82 180M182 84L238 180', 3, '#fff4a8'); for (let i = 0; i < 6; i++) { const y = 92 + i * 16, k = (y - 84) * 0.58; bg.rect(Math.round(134 - k), y, 4, 3, '#ffffff').rect(Math.round(182 + k), y, 4, 3, '#ffffff'); }
	bg.rect(122, 40, 76, 46, '#1c1428').rect(126, 44, 68, 42, down(['#ff4a9a', '#7a2c8a'], 44, 86)).rect(130, 48, 60, 2, '#fff4a8').rect(130, 82, 60, 2, '#fff4a8');
	// The model. He has one look.
	const model = L(); model.line('M126 120L118 158', 9, across(['#5a5a70', '#2a2838'], 112, 130)).line('M138 120L148 156', 9, across(['#4a4a5e', '#1f1d2a'], 134, 154)).fill('M112 156L124 156L123 163L106 163Z', '#e8e8f4').fill('M143 154L154 154L160 161L144 162Z', '#c0c0d0').fill('M117 78Q132 70 147 78L144 124L120 124Z', across(['#f4f8ff', '#b0b8cc', '#6a7088', '#3c4054'], 116, 148)).fill('M127 76L138 76L136 104L129 104Z', across(SKIN, 125, 142)).line('M118 80L106 94L119 106', 8, across(['#e8f0ff', '#8a90a8'], 102, 122)).line('M146 80L158 70L146 60', 8, across(['#8a90a8', '#4a4e62'], 142, 162)).oval(120, 107, 3.6, 3.6, SKIN[0]).oval(144, 59, 3.6, 3.6, SKIN[1]);
	face(model, 132, 60, { mouth: '#c05a58' }); model.fill('M122 58Q119 38 128 42Q131 32 137 41Q146 40 142 58L139 50Q131 47 125 51Z', '#2a1a1c').rect(123, 50, 19, 3, '#4af0e0').rect(131, 66, 4, 2, '#c05a58').edge('#18101e');
	// The spy, in velvet and ruffles.
	const spy = L(); spy.line('M190 122L186 158', 9, across(['#5a7af0', '#2c3a9a'], 180, 196)).line('M202 122L208 158', 9, across(['#3c52c8', '#1f2870'], 198, 214)).fill('M180 156L191 156L190 164L174 164Z', '#14121c').fill('M204 156L214 156L220 164L204 164Z', '#14121c').fill('M181 80Q196 72 212 80L210 126L183 126Z', across(['#7a9aff', '#4a62e0', '#2c3a9a', '#1c2468'], 180, 213)).fill('M190 78L203 78L200 106L193 106Z', '#fffbf0'); for (let i = 0; i < 5; i++) spy.oval(196.5, 81 + i * 5, 5 - i * 0.4, 2, i % 2 ? '#d8d0d8' : '#ffffff');
	spy.line('M182 82L170 92L178 102', 8, across(['#7a9aff', '#3c52c8'], 166, 186)).line('M211 82L222 90L228 74', 8, across(['#3c52c8', '#1f2870'], 208, 232)).oval(179, 103, 4, 3, '#ffffff').oval(181, 105, 3.2, 3.2, SKIN[0]).oval(228, 72, 4, 3, '#ffffff').line('M227 69L225 62M230 69L233 62', 2, SKIN[1]); face(spy, 196, 62, { mouth: '#7a3a30' });
	spy.fill('M186 62Q182 44 197 44Q212 44 207 64L204 54Q196 50 189 54Z', across(['#a86a3c', '#5a3422'], 184, 210)).line('M188 58L194 58L194 63L188 63ZM199 58L205 58L205 63L199 63ZM194 60L199 60', 1, '#14121c').rect(195, 69, 6, 3, '#fff8e0').rect(197, 69, 1, 3, '#c8b89a').edge('#18101e');
	const cushion = L().fill('M66 160Q86 152 108 160Q112 170 106 176Q86 180 68 176Q62 168 66 160Z', down(['#ff7aa8', '#c82a6a', '#6e1a44'], 154, 178)).rect(64, 158, 3, 3, '#ffe45c').rect(107, 158, 3, 3, '#ffe45c').edge('#1c0e18');
	const phone = L().rect(80, 150, 13, 8, '#c8d0e0').rect(82, 146, 9, 6, '#8ae0a0').rect(80, 142, 13, 5, '#e8f0f8').rect(91, 137, 2, 6, '#5a6078').rect(81, 153, 2, 1, '#3c4054').rect(85, 153, 2, 1, '#3c4054').rect(89, 153, 2, 1, '#3c4054').rect(81, 155, 2, 1, '#3c4054').rect(85, 155, 2, 1, '#3c4054').rect(89, 155, 2, 1, '#3c4054').edge('#141020').edge('#fff4a8');
	const plinth = L().rect(242, 142, 46, 6, down(['#ffffff', '#a8a0b8'], 142, 148)).rect(248, 148, 34, 32, across(['#f0ecf8', '#a098b8', '#5a5270'], 248, 282)).edge('#18101e');
	const school = L().fill('M242 126L265 114L288 126Z', across(['#ff8a6a', '#b83a34'], 242, 288)).rect(246, 126, 38, 16, across(['#fff0c8', '#d8b888', '#9a7c60'], 246, 284)).rect(261, 131, 8, 11, '#6a3a28'); for (const x of [249, 255, 272, 278]) school.rect(x, 129, 3, 4, '#4a7ad8').rect(x, 136, 3, 4, '#4a7ad8'); school.rect(264, 105, 1, 10, '#e8e8f0').rect(265, 105, 7, 4, '#4a7ad8').edge('#18101e');
	const pump = L().rect(14, 104, 32, 64, across(['#ff8a5a', '#d8342e', '#7a1c2a'], 14, 46)).rect(12, 100, 36, 6, '#fff6e4').rect(18, 110, 24, 14, '#fffbe8').rect(20, 112, 20, 4, '#1c1428').text('GAS', 24, 117, '#c82a3a').rect(18, 130, 24, 20, '#a82430').rect(10, 166, 40, 7, '#5a5068').line('M46 116Q60 122 56 144Q54 160 60 152', 3, '#1c1828').fill('M54 138L64 134L66 140L58 146Z', '#c8d0e0').edge('#180c14');
	const mojo = L().rect(290, 148, 26, 32, across(['#a8a0b8', '#5a5270'], 290, 316)).rect(287, 144, 32, 5, '#d8d0e8').fill('M295 116L311 116L309 143L297 143Z', across(['#ffffff', '#d8c8f8', '#a890d0'], 295, 311)).fill('M296 123L310 123L309 142L297 142Z', across(['#f08aff', '#b03ae8', '#5a1c9a'], 296, 310)).rect(298, 126, 1, 12, '#ffd8ff').edge('#18101e');
	return {
		start: 0.5, bg,
		layers: [{ l: model }, { l: spy, dy: (t) => (Math.sin(t * 4) > 0.2 ? 1 : 0) }, { l: pump, o: 3 }, { l: cushion }, { l: phone, o: 0 }, { l: plinth }, { l: school, o: 1 }, { l: mojo, o: 2 }],
		anim(g, t) {
			for (let i = 0; i < 22; i++) { const p = (i * 0.618 + t * (0.12 + (i % 4) * 0.03)) % 1, x = (i * 53) % W; if (x > 84 && x < 240) continue; g.fillStyle = p < 0.4 ? '#fff4a8' : '#ff8a2e'; g.fillRect(Math.round(x + Math.sin(t * 2 + i) * 4), Math.round(140 - p * 120), 1, 1); }
			const n = Math.floor(t * 3) % 6; g.fillStyle = '#ffe45c'; { const y = 92 + n * 16, k = (y - 84) * 0.58; g.fillRect(Math.round(134 - k), y, 4, 3); g.fillRect(Math.round(182 + k), y, 4, 3); }
			g.fillStyle = '#ffd8ff'; for (let i = 0; i < 4; i++) { const p = (t * 0.5 + i * 0.25) % 1; g.fillRect(299 + ((i * 3) % 9), Math.round(140 - p * 16), 1, 1); }
		},
	};
}

export default { '3A': bedroom, '3B': basement, '3C': snowed, '3D': volcano };
