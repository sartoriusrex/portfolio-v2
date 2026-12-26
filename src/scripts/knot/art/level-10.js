import { W, H, L, ramp, dist } from '../pixel.js';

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

export default { '10B': gym };
