import { W, H, L, SKIN, across, dist, down, face, person, ramp, random, round } from '../pixel.js';

/** 11A. A neon grid that runs into a rainy city. */
function grid() {
	const bg = L(), rnd = random(181), HZ = 92;
	const wire = (x, y) => x + Math.sin(y * 0.05) * 5 < 104;
	bg.rect(0, 0, W, HZ, (x, y) => (wire(x, y) ? ramp(['#0a2a58', '#061a3c', '#030a1e'], (HZ - y) / HZ, x, y) : ramp(['#f08a5a', '#a83a6a', '#4a2468', '#1a1440', '#0c0a24'], (HZ - y) / HZ + Math.abs(x - 210) / 420, x, y)));
	// The city: towers, signs, one eye looking out over all of it.
	for (let i = 0; i < 13; i++) { const x = 100 + i * 17 + Math.floor(rnd() * 5), w = 14 + Math.floor(rnd() * 8), y = 14 + Math.floor(rnd() * 44); bg.rect(x, y, w, 110 - y, across(['#3c3260', '#1c1838', '#0e0c22'], x, x + w)); for (let a = x + 2; a < x + w - 2; a += 3) for (let b = y + 4; b < 104; b += 5) if (rnd() > 0.55) bg.rect(a, b, 1, 2, ['#ffd070', '#ff8a5a', '#7ae8ff'][Math.floor(rnd() * 3)]); }
	bg.rect(148, 14, 48, 30, '#0c0a1c').rect(150, 16, 44, 26, down(['#ff9ac0', '#a83a78'], 16, 42)).fill('M154 29Q172 16 190 29Q172 42 154 29Z', '#fff0f0').oval(172, 29, 7, 7, round(['#1c1828', '#4a8ae8', '#1c2c6a'], 172, 29, 8)).oval(170, 27, 1.6, 1.6, '#ffffff'); bg.rect(278, 20, 12, 48, '#120c20').line('M278 20L289 20L289 67L278 67Z', 1, '#4af0ff'); for (let i = 0; i < 4; i++) bg.rect(281, 25 + i * 11, 6, 1, '#4af0ff').rect(283, 25 + i * 11, 1, 7, '#4af0ff').rect(281, 29 + i * 11, 6, 1, '#4af0ff');
	bg.rect(0, HZ, W, H - HZ, (x, y) => (wire(x, y) ? ramp(['#082048', '#040e26'], (y - HZ) / 80, x, y) : ramp(['#7a3a68', '#3c2450', '#1c1636', '#100c22'], (y - HZ) / 88 + (Math.sin(x * 0.3 + y * 0.8) > 0.75 ? -0.22 : 0), x, y)));
	for (let i = 0; i < 9; i++) { const y = HZ + 2 + i * i * 1.15; for (let x = 0; x < 120; x++) if (wire(x, y)) bg.set(x, Math.round(y), '#3ae0ff'); } for (let i = -9; i < 9; i++) { for (let y = HZ; y < H; y++) { const x = Math.round(60 + i * 9 * (1 + (y - HZ) * 0.055)); if (x >= 0 && x < 130 && wire(x, y)) bg.set(x, y, '#2a9ad8'); } }
	bg.fill('M18 92L40 40L62 92Z', '#04102a').line('M18 92L40 40L62 92M40 40L44 92M29 66L52 66', 1, '#ff8a3a').line('M0 78L16 78L16 92M72 92L72 70L96 70', 1, '#3ae0ff');
	// Light trail, and a rider made of light.
	const cycle = L().fill('M0 108L30 106L30 122L0 126Z', across(['#1c7ad0', '#8af0ff'], 0, 30)).fill('M28 118Q30 102 46 102L62 106Q72 110 70 120Q58 126 40 125Z', across(['#d8ffff', '#4ad8ff', '#1c6ab8'], 28, 72)).oval(36, 118, 8, 8, '#04102a').oval(62, 119, 7, 7, '#04102a').oval(36, 118, 4, 4, '#8af0ff').oval(62, 119, 3.4, 3.4, '#8af0ff').fill('M44 104Q48 94 56 100L58 106Z', '#0a2a58').edge('#021020');
	const cab = L().fill('M8 92L42 92L44 112L38 118L46 130L46 176L6 176L6 112Z', across(['#4a6ae0', '#28388a', '#141c4c'], 6, 46)).rect(9, 94, 33, 10, '#ffe45c').text('GRID', 13, 97, '#d82a4a').fill('M11 107L39 107L37 124L12 124Z', '#04121c').line('M14 120L36 120M14 116L36 116M20 108L17 123M30 108L33 123', 1, '#2ac8f0').rect(24, 112, 4, 3, '#ff8a3a').fill('M9 126L43 126L46 134L8 134Z', '#c8d0e8').line('M18 129L16 124', 2, '#1c1c28').oval(16, 123, 2.4, 2.4, '#ff3a4a').oval(30, 130, 2, 1.6, '#ff3a4a').oval(37, 130, 2, 1.6, '#4af08a').rect(16, 146, 20, 18, '#141c4c').rect(19, 150, 5, 8, '#ffd24a').rect(28, 150, 5, 8, '#ffd24a').edge('#02060f').edge('#4ae0ff');
	// The red one, and the boy who built it.
	const R = ['#ffb0a0', '#ff3a3a', '#c01830', '#5e0c24'];
	const bike = L(); for (const x of [124, 216]) bike.oval(x, 157, 19, 19, '#0c0a14').oval(x, 157, 14, 14, across(['#c8d0e0', '#4a4e64'], x - 14, x + 14)).oval(x, 157, 11, 11, '#14121e').line(`M${x - 9} 157L${x + 9} 157M${x} 148L${x} 166`, 2, '#8a90a8').oval(x, 157, 4, 4, R[1]);
	bike.fill('M146 142L192 142L202 158L190 168L152 168L142 158Z', across(['#7a8096', '#3a3e54', '#1c1a2c'], 142, 202)).oval(160, 156, 7, 7, across(['#d8dce8', '#5a6078'], 153, 167)).oval(180, 156, 7, 7, across(['#d8dce8', '#5a6078'], 173, 187)).line('M148 168L202 166L210 160', 3, '#c8d0e0').line('M138 128L126 157', 5, across(['#e8ecf4', '#6a7088'], 122, 140));
	bike.fill('M112 142Q116 124 138 118L150 128L146 146L132 150Q122 142 112 142Z', (x, y) => ramp(R, (y - 118) / 34, x, y)).fill('M136 118Q142 108 150 112L148 126Z', across(['#d8f4ff', '#5a9ac8'], 136, 150)).fill('M146 130Q160 122 172 134L176 142L148 146Z', (x, y) => ramp(R, (y - 122) / 24, x, y)).fill('M172 138L198 136L202 144L176 146Z', '#1c1828').fill('M196 136L230 116L234 122L222 140L200 146Z', (x, y) => ramp(R, (y - 114) / 34, x, y)).rect(229, 119, 5, 4, '#ff8a6a').rect(110, 138, 6, 4, '#fff8c0').line('M150 122L160 116', 3, '#1c1828').rect(152, 134, 12, 3, '#ffd24a').line('M118 134L134 124', 1, '#ffe8e0').edge('#0a0610');
	const rider = L().fill('M170 90Q184 84 194 94L196 138L174 138Z', across(['#ff6a5a', '#d02438', '#7a142c'], 168, 197)).line('M174 96L164 110L158 117', 7, across(['#ff6a5a', '#b01c34'], 154, 178)).oval(158, 117, 3.6, 3.6, '#2a2430').rect(184, 102, 9, 11, '#3a6ae0').rect(186, 105, 5, 5, '#ffe45c'); face(rider, 178, 76, { brow: '#1a1014' }); rider.fill('M169 74Q166 58 179 58Q192 59 188 78L186 70Q178 66 172 71Z', '#1c141c').edge('#0a0610');
	const leg = L().line('M184 138L166 142L172 162', 9, across(['#e8404a', '#a81c34', '#7a142c'], 160, 190)).rect(162, 161, 14, 6, '#1c1828').edge('#0a0610');
	// The detective, coat and rain.
	const cop = L(); person(cop, 254, 84, { top: ['#a88060', '#6e5048', '#3e3038'], legs: ['#4a4250', '#2c2838', '#1a1826'] }).fill('M240 102L268 102L274 152L236 152Z', across(['#a88060', '#6a4c46', '#382c36'], 236, 274)).line('M254 104L254 150', 1, '#2a2028').fill('M242 98L250 92L254 108ZM266 98L258 92L254 108Z', '#c89a74'); face(cop, 254, 84, { brow: '#3a261e' }); cop.fill('M245 82Q243 69 254 69Q266 69 263 82L260 75Q253 73 247 77Z', '#5a3a2c').edge('#0c0a16');
	const uni = L().rect(276, 154, 34, 4, across(['#a87878', '#4a3850'], 276, 310)).rect(280, 158, 5, 22, '#4a3850').rect(302, 158, 5, 22, '#2c2438'); uni.edge('#0c0a16');
	const origami = L().fill('M280 138L300 134L304 146L286 146Z', across(['#ffffff', '#c8d0e8'], 280, 304)).fill('M284 140L276 122L288 128Z', '#e8ecf8').fill('M276 122L268 128L278 132Z', '#ffffff').line('M276 122L270 108', 2, '#ffffff').fill('M286 146L284 154L290 146ZM300 146L303 154L304 144Z', '#a8b4d4').fill('M300 134L310 128L304 142Z', '#d8def0').line('M284 140L300 134M288 146L294 136', 1, '#8a96b8').edge('#141024').edge('#ffe8ff');
	const pill = L().line('M80 172L92 167', 13, R[1]).line('M92 167L104 162', 13, '#3a7af0').line('M79 169L90 164', 2, '#ffd0c8').line('M94 162L102 159', 2, '#c8e8ff').line('M89 160L95 174', 2, '#ffffff').edge('#06040c').edge('#ffffff');
	return {
		start: 0.55, bg,
		layers: [{ l: cycle, dx: (t) => 28 + Math.round(Math.sin(t * 0.9) * 2) }, { l: cab, o: 1 }, { l: rider }, { l: bike, o: 0 }, { l: leg }, { l: cop }, { l: uni }, { l: origami, o: 2 }, { l: pill, o: 3 }],
		anim(g, t) {
			g.fillStyle = '#a8b8e8'; for (let i = 0; i < 40; i++) { const p = (t * 1.1 + i * 0.137) % 1; g.fillRect(114 + ((i * 53) % 204), Math.round(p * 176), 1, 3); }
			g.fillStyle = '#ff5a6a'; for (let i = 0; i < 4; i++) g.fillRect(Math.round(236 + i * 7 + ((t * 20) % 7)), 150 + i * 2, 6, 1);
			const x = (t * 9) % 190; g.fillStyle = '#ffe8a0'; g.fillRect(Math.round(300 - x), 12, 3, 1); g.fillStyle = '#ff5a5a'; g.fillRect(Math.round(304 - x), 12, 1, 1);
		},
	};
}

function mill() {
	const bg = L(), FL = 140;
	const heat = ['#ffe08a', '#ffab3d', '#e8661f', '#9c3a1c', '#5a2422', '#2e2029', '#16242f', '#0d1a24'];
	const glow = (x, y) => dist(x, y, 268, 128) / 205;
	bg.rect(0, 0, W, H, (x, y) => ramp(heat, 0.2 + glow(x, y) * 0.85, x, y));
	// Far machinery, then nearer beams.
	for (const [x, y, w, h] of [[92, 62, 26, 80], [176, 44, 18, 96], [198, 74, 22, 66], [226, 58, 12, 82], [306, 50, 14, 90]]) bg.rect(x, y, w, h, (i, j) => ramp(heat, 0.42 + glow(i, j) * 0.7 + (i === x + w - 1 ? -0.2 : 0) + (j % 12 === 0 ? 0.1 : 0), i, j));
	bg.rect(0, 40, 214, 3, (x, y) => (y === 40 ? ramp(['#d2763a', '#6b4038', '#2a4450'], (214 - x) / 150, x, y) : '#0a131b'));
	for (let x = 2; x < 214; x += 14) bg.rect(x, 27, 1, 13, '#0a131b');
	bg.rect(0, 27, 214, 1, '#0a131b').rect(0, 33, 214, 1, '#0a131b');
	bg.line('M0 12L214 12M0 3L214 3', 2, '#0a131b'); for (let x = 0; x < 214; x += 18) bg.line(`M${x} 12L${x + 9} 3L${x + 18} 12`, 1, '#0a131b');
	for (const x of [84, 208]) bg.rect(x, 0, 8, FL, (i) => (i === x + 7 ? '#c25a2a' : i === x + 6 ? '#5a2f2b' : '#0c161f'));
	// The door to the night, and the motorcycle in it.
	bg.rect(8, 58, 70, FL - 58, '#0a131b').rect(12, 62, 62, FL - 62, (x, y) => ramp(['#1b4a66', '#2f7f96', '#6fc0c4', '#bfe9df'], (y - 62) / 78, x, y));
	bg.oval(58, 76, 6, 6, '#dff6ee');
	const M = '#0a121a';
	for (const x of [27, 69]) bg.oval(x, 131, 12, 12, M).oval(x, 131, 9, 9, '#3a6a78').oval(x, 131, 7.4, 7.4, M).oval(x, 131, 2, 2, '#9fd0d4');
	bg.fill('M24 118L40 114L50 108L62 110L66 118L56 130L40 132L30 126Z', M).fill('M18 118L38 113L42 118L22 122Z', '#16303c').line('M69 130L60 104L52 100', 3, M).line('M56 101L49 98', 2, '#9fd0d4').fill('M44 109Q52 104 60 109L58 114L45 114Z', '#2c5d6c').line('M30 133L52 133', 3, '#7fb4ba').rect(44, 119, 10, 9, '#4f8792').rect(45, 121, 8, 1, M).rect(45, 124, 8, 1, M).oval(66, 108, 4, 4, '#fff6cf');
	// Ladle and stream.
	bg.line('M262 0L262 20M304 0L304 20', 2, '#0c161f').fill('M254 18L312 14L306 48Q286 58 266 50Z', (x, y) => ramp(['#7c3320', '#3b1f24', '#17171f', '#0c161f'], (y - 14) / 38 + Math.abs(x - 270) / 90, x, y)).fill('M254 18L312 14L310 20L256 24Z', '#ffd66b').fill('M253 17L262 18L262 34L256 30Z', '#ffab3d');
	// Floor plates, pool.
	bg.rect(0, FL, W, H - FL, (x, y) => ramp(['#c9622b', '#7a3a2a', '#43302f', '#263038', '#17232c', '#0e1820'], (228 - x) / 205 + (y - FL) / 180, x, y));
	bg.rect(0, FL, 214, 1, '#3f5560').rect(0, 153, 220, 1, '#0c151c').line('M30 140L2 180M78 140L62 180M126 140L122 180M172 140L182 180', 1, '#0c151c');
	const pool = 'M212 146Q262 138 320 142L320 180L226 180Q214 164 212 146Z';
	bg.fill(pool, (x, y) => ramp(['#fff4b8', '#ffd04a', '#ff9426', '#e0531a'], Math.abs(Math.sin(x * 0.09 + Math.sin(y * 0.4) * 2)) * 0.6 + (180 - y) / 130, x, y)).line('M212 146Q214 164 226 180', 3, '#1a1a20').line('M214 147Q262 139 320 143', 2, '#2a1c20');
	// The visitor.
	bg.oval(148, 158, 36, 5, (x, y) => ((x + y) & 1 ? '#0a1016' : null));
	const man = L();
	const leather = (a, b) => (x, y) => { const t = (x - a) / (b - a); return t < 0.07 ? '#5fa3ad' : t < 0.16 ? '#2c4a56' : t > 0.93 ? '#ffab3d' : t > 0.84 ? '#a34a22' : ramp(['#1e2b34', '#131b22', '#0d1218', '#1d1819'], t, x, y); };
	man.fill('M130 98L147 98L146 150L129 150Z', leather(129, 147)).fill('M149 98L167 98L170 150L152 150Z', leather(149, 170));
	man.fill('M127 148L146 148L146 157L122 157Q122 152 127 150Z', leather(122, 147)).fill('M152 148L171 148Q177 152 177 157L152 157Z', leather(151, 178));
	man.fill('M125 52Q148 43 172 52Q176 76 169 101L128 101Q121 76 125 52Z', leather(122, 174)).fill('M142 47L156 47L154 100L143 100Z', (x, y) => ramp(['#7f8f92', '#59666b', '#8c6a55'], (x - 142) / 14, x, y)).fill('M137 47L143 47L146 76L143 100L139 100L134 62Z', '#0d1218').fill('M162 47L155 47L152 76L154 100L158 100L165 62Z', '#0d1218').line('M137 49L143 74', 1, '#3f6672').line('M161 49L155 74', 1, '#a34a22');
	man.line('M128 58L116 80L128 92', 12, leather(110, 134)).line('M170 58L181 78L168 90', 12, leather(162, 187));
	man.rect(143, 40, 12, 9, '#8a4a34').fill('M138 24Q138 14 149 14Q160 14 160 24L159 37Q155 45 149 45Q143 45 139 37Z', (x, y) => ramp(['#7fa3a0', '#a8765a', '#c98055', '#e89455', '#ffbf78'], (x - 138) / 22, x, y));
	man.fill('M137 25L137 13Q141 8 149 8Q158 7 161 13L161 25L158 18Q149 15 140 18Z', (x) => (x > 158 ? '#8a4a22' : '#1c1718')).rect(138, 25, 23, 2, '#07090c').fill('M139 25L148 25L147 31L141 31Z', '#07090c').fill('M151 25L160 25L158 31L152 31Z', '#07090c').rect(141, 26, 3, 1, '#4f8792').rect(147, 36, 6, 1, '#6b3426').rect(148, 33, 3, 1, '#a35c3c').line('M144 42L154 42', 1, '#a35c3c');
	man.edge('#05090d');
	const box = L().fill('M112 93L180 81L184 93L116 106Z', (x, y) => ramp(['#fff6e0', '#e8d6b8', '#b98f6c'], (y - 81 + (x - 112) * 0.17) / 24, x, y)).line('M146 87L149 100', 4, '#c2203a').fill('M112 93L116 106L112 107L107 95Z', '#7a4a3a').line('M112 98L100 92M113 102L101 103M112 95L104 84', 1, '#3f8a4c');
	for (const [x, y] of [[99, 91], [100, 103], [103, 82], [108, 98]]) box.oval(x, y, 4, 4, (i, j) => ((i + j * 2) % 5 === 0 ? '#ff6a78' : i > x + 1 ? '#8f1228' : '#d8213c'));
	box.edge('#120a0e');
	const hands = L().oval(130, 95, 5, 5, (x, y) => ramp(['#a8765a', '#c98055', '#8a4a34'], (y - 90) / 10, x, y)).oval(167, 91, 5, 5, (x, y) => ramp(['#ffbf78', '#c98055', '#8a4a34'], (y - 86) / 10, x, y)).line('M128 93L133 94M127 97L132 98M165 89L170 89M165 93L170 93', 1, '#8a4a34').edge('#120a0e');
	const photo = L().fill('M10 144L48 139L54 170L15 176Z', '#fff3d8').fill('M13 147L46 143L50 163L17 168Z', (x, y) => ramp(['#ffe2a0', '#f2a256', '#b8552f'], (y - 143) / 22, x, y));
	photo.fill('M18 159L31 157L31 153L33 153L34 157L46 155L48 162L19 166Z', '#3a4a3c').rect(33, 149, 1, 6, '#3a4a3c').oval(24, 165, 3, 3, '#17120f').oval(43, 162, 3, 3, '#17120f').rect(24, 165, 1, 1, '#8fa9b0').rect(43, 162, 1, 1, '#8fa9b0').fill('M23 152L30 151L30 157L23 158Z', '#8c3a30').fill('M22 146Q23 143 27 143Q31 144 30 150L30 153L28 152L22 152Z', '#5b2f1c').oval(27, 148, 2.2, 2.8, '#f6c49a').rect(23, 146, 7, 1, '#d8213c').edge('#0a1016');
	const metal = ['#ffffff', '#cfe0e2', '#8fa9b0', '#4c6470', '#22333d'];
	const puddle = L().fill('M70 164Q76 157 90 160Q102 154 116 159Q132 158 134 165Q136 172 118 172Q106 177 92 173Q72 174 70 164Z', (x, y) => ramp(metal, Math.abs(Math.sin(x * 0.1 + y * 0.42)) * 0.9, x, y)).oval(101, 163, 7, 4, (x, y) => ramp(metal, (y - 159) / 7, x, y)).line('M78 164Q86 161 94 163', 1, '#ffffff').line('M112 169Q122 170 129 166', 1, '#ffab3d').edge('#0a1016');
	const steel = (a, b) => (x, y) => ramp(['#ffe6b0', '#dfe9e6', '#8fa3aa', '#4c5f6a', '#ff9426'], (x - a) / (b - a), x, y);
	const arm = L().line('M254 166L255 140', 4, steel(251, 258)).line('M264 166L263 140', 4, steel(260, 267)).line('M259 166L259 140', 2, '#2a343c').rect(251, 151, 16, 3, steel(251, 267)).rect(251, 135, 16, 6, steel(251, 267)).rect(250, 117, 18, 18, (x, y) => ramp(['#ffe6b0', '#b9c9cb', '#6b7f88', '#39474f'], (x - 250) / 18 + ((y - 117) % 5 === 4 ? 0.4 : 0), x, y));
	for (let i = 0; i < 4; i++) arm.rect(262, 117 + i * 5, 10, 4, steel(258, 273)).set(266, 119 + i * 5, '#1a2229');
	arm.line('M254 117L252 101', 5, steel(249, 257)).rect(250, 108, 6, 1, '#1a2229').edge('#20120f');
	return {
		bg, layers: [{ l: man }, { l: box, o: 0 }, { l: hands }, { l: photo, o: 1 }, { l: puddle, o: 2 }, { l: arm, o: 3, dy: (t) => Math.round(Math.sin(t * 0.6) * 2), clip: 162 }],
		anim(g, t) {
			for (let y = 49; y < 148; y++) { const w = 5 + Math.round(Math.sin(y * 0.3 - t * 9)); g.fillStyle = '#ff9426'; g.fillRect(295, y, w + 2, 1); g.fillStyle = (y + 900 - Math.floor(t * 40) % 900) % 9 < 5 ? '#fff4b8' : '#ffd04a'; g.fillRect(296, y, w, 1); }
			for (let i = 0; i < 26; i++) { const p = (i * 0.618 + t * (0.25 + (i % 5) * 0.06)) % 1; g.fillStyle = p < 0.4 ? '#fff4b8' : p < 0.7 ? '#ffab3d' : '#c2481c'; g.fillRect(Math.round(298 + Math.sin(i * 12.9) * 66 * p), Math.round(146 - Math.sin(p * 2.6) * (28 + (i % 7) * 9)), 1, 1); }
			for (let i = 0; i < 12; i++) { g.fillStyle = '#fff4b8'; g.fillRect(Math.round(230 + ((i * 37 + t * 4) % 84)), 152 + ((i * 11) % 26), 3 + (i % 3), 1); }
			const r = 0.5 + 0.5 * Math.sin(t * 2.4); g.fillStyle = r > 0.3 ? '#ff2a2a' : '#8f1228'; g.fillRect(154, 27, 2, 2); if (r > 0.8) { g.fillStyle = '#ff9a8a'; g.fillRect(154, 27, 1, 1); }
		},
	};
}

/** 11C. A white room with one ringing phone. */
function white() {
	const bg = L(), rnd = random(191), HZ = 118;
	bg.rect(0, 0, W, HZ, (x, y) => ramp(['#ffffff', '#f4faf4', '#d8e8dc', '#a8c4b0'], dist(x, y * 1.2, 160, 90) / 230, x, y)).rect(0, HZ, W, H - HZ, (x, y) => ramp(['#ffffff', '#e8f2ea', '#c0d4c6', '#8aa898'], (y - HZ) / 80 + Math.abs(x - 160) / 420, x, y));
	// The white wears thin at the edges.
	for (const [a, b] of [[0, 46], [276, 320]]) for (let x = a; x < b; x += 5) { const n = 8 + Math.floor(rnd() * 22), s = Math.floor(rnd() * 90), edge = a ? (x - a) / 44 : (46 - x) / 46; for (let i = 0; i < n; i++) if (rnd() < edge + 0.15) bg.text('01KXTZ7'[Math.floor(rnd() * 6)], x, s + i * 6 - 40, i > n - 3 ? '#1c8a4a' : i > n / 2 ? '#6ac08a' : '#a8dcb8'); }
	// He was told to sit down for this.
	const morpheus = L(); const S2 = ['#c08a68', '#8a5a42', '#5a382c', '#3a2420'];
	const chair = L().fill('M52 170L50 92Q52 74 76 74Q100 74 102 92L102 170Z', (x, y) => ramp(['#d8584a', '#94303a', '#581c30', '#2e1020'], (x - 50) / 54 + ((x * 0.5 + y) % 16 < 1 || (y - x * 0.5 + 100) % 16 < 1 ? 0.2 : 0), x, y)).fill('M42 128Q42 120 50 120Q58 120 58 130L58 172L42 172Z', across(['#d8584a', '#6a2034'], 42, 58)).fill('M94 130Q94 120 102 120Q110 120 110 128L110 172L94 172Z', across(['#a8384a', '#3e1424'], 94, 110)).edge('#1a0a12');
	morpheus.line('M70 140L66 152L64 170M84 140L92 150L96 170', 9, across(['#4a4a54', '#1c1c24'], 60, 100)).rect(56, 168, 14, 6, '#0c0c12').rect(92, 168, 14, 6, '#0c0c12').fill('M62 104Q76 96 92 104L92 144L62 144Z', across(['#5a5a62', '#26262e', '#101016'], 61, 94)).fill('M70 102L84 102L77 122Z', '#6a4a7a').line('M64 106L52 122L60 132', 7, '#34343e').line('M90 106L104 114L114 112', 7, '#26262e').oval(61, 133, 3.4, 3.4, S2[0]).oval(116, 112, 4, 3, S2[1]); face(morpheus, 77, 86, { skin: S2, brow: '#5a382c', mouth: '#4a2420' }); morpheus.oval(73, 85, 3.4, 2.4, '#0a0a10').oval(82, 85, 3.4, 2.4, '#0a0a10').rect(72, 84, 2, 1, '#a8c8b8').rect(81, 84, 2, 1, '#a8c8b8').edge('#0a0a10');
	const blue = L().line('M110 104L122 101', 9, '#2a6af0').line('M110 102L120 99', 2, '#c8e4ff').edge('#0c1c4c').edge('#8ac0ff');
	// The one in the long black coat, leaning back further than anyone should.
	const coat = ['#5a5a66', '#26262e', '#0e0e14'];
	const neo = L().fill('M212 132Q196 142 184 170L194 164L200 176L210 162L220 172Q226 150 222 136Z', across(coat, 184, 224)).line('M214 134L230 146L222 168', 9, across(['#4a4a54', '#16161e'], 210, 234)).line('M218 132L240 144L238 168', 9, across(['#3a3a44', '#101018'], 214, 244)).rect(218, 166, 15, 6, '#0a0a10').rect(234, 166, 15, 6, '#0a0a10');
	neo.fill('M178 112Q182 98 194 98L224 124L218 140L206 140Z', across(coat, 176, 224)).line('M184 112L168 124L154 122', 6, across(['#4a4a54', '#16161e'], 152, 188)).line('M196 102L206 88L200 74', 6, across(['#26262e', '#4a4a54'], 192, 210)).oval(152, 122, 3.4, 3.4, SKIN[0]).oval(199, 71, 3.4, 3.4, SKIN[1]).line('M184 104L178 100', 7, SKIN[2]);
	neo.oval(170, 94, 10, 8.4, across(SKIN, 160, 184)).fill('M164 102Q154 98 158 90Q162 84 168 86Q164 94 172 102Q168 104 164 102Z', '#1c1418').line('M168 88L178 91', 3, '#0a0a10').rect(169, 87, 2, 1, '#a8c8b8').rect(179, 95, 2, 1, '#7a3a30').edge('#0a0a10');
	const table = L().rect(262, 116, 44, 5, across(['#4a5a50', '#1c2a24'], 262, 306)).line('M268 121L264 178M300 121L304 178', 4, '#2a3a32').edge('#0c1410');
	const phone = L().fill('M266 114Q266 98 276 96L292 96Q302 98 302 114Z', across(['#6a6a74', '#2c2c36', '#121218'], 266, 302)).oval(284, 106, 7, 6, '#d8e4dc').oval(284, 106, 2.4, 2, '#2c2c36').fill('M260 92Q260 84 270 85L298 85Q308 84 308 92L302 98L296 92L272 92L266 98Z', down(['#7a7a86', '#1c1c26'], 84, 98)); for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.28; phone.rect(Math.round(284 + Math.cos(a) * 5), Math.round(106 + Math.sin(a) * 4), 1, 1, '#2c2c36'); } phone.edge('#06060a').edge('#4ae88a');
	const spoon = L().line('M136 176L138 158Q140 148 130 144', 3, across(['#ffffff', '#8a9a94'], 128, 142)).oval(124, 139, 7, 9, across(['#ffffff', '#c8d4ce', '#6a7c74'], 117, 132)).oval(123, 138, 4, 6, across(['#a8b8b0', '#f4fcf8'], 118, 128)).edge('#1c2a24');
	const cat = (l, x, k) => l.line(`M${x + 24} 168Q${x + 36} 164 ${x + 33} 150`, 4, k[1]).fill(`M${x} 174L${x + 2} 156Q${x - 2} 150 ${x + 1} 144L${x + 2} 136L${x + 7} 141L${x + 12} 141L${x + 17} 136L${x + 17} 146Q${x + 18} 152 ${x + 14} 154Q${x + 28} 156 ${x + 26} 174Z`, across(k, x, x + 27)).rect(x + 4, 146, 3, 2, '#a8ff8a').rect(x + 11, 146, 3, 2, '#a8ff8a').rect(x + 5, 146, 1, 2, '#0a0a10').rect(x + 12, 146, 1, 2, '#0a0a10');
	const ghost = L(); cat(ghost, 12, ['#a8c4b0', '#8aa898', '#7a9a8a']); const black = cat(L(), 24, ['#5a5a66', '#26262e', '#0e0e14']).edge('#06060a');
	return {
		start: 0.45, bg,
		layers: [{ l: chair }, { l: morpheus }, { l: blue, o: 3 }, { l: ghost, dx: (t) => Math.round(Math.sin(t * 0.8) * 3) }, { l: black, o: 1 }, { l: spoon, o: 2, dx: (t) => Math.round(Math.sin(t * 1.4)) }, { l: neo }, { l: table }, { l: phone, o: 0, dx: (t) => (Math.sin(t * 1.5) > 0 ? Math.round(Math.sin(t * 26)) : 0) }],
		anim(g, t) {
			// Bullets, in no hurry, and the ringing.
			for (let i = 0; i < 3; i++) { const x = Math.round(262 - ((t * 7 + i * 44) % 130)), y = [74, 86, 80][i]; g.fillStyle = '#b8d4c4'; for (let k = 1; k < 5; k++) g.fillRect(x + 4 + k * 5, y - 1, 1, 4); g.fillStyle = '#a87a3a'; g.fillRect(x, y, 4, 2); g.fillStyle = '#ffe0a0'; g.fillRect(x, y, 2, 1); }
			if (Math.sin(t * 1.5) > 0) { g.fillStyle = '#1c8a4a'; for (const [x, y] of [[256, 82], [253, 90], [311, 82], [313, 90]]) g.fillRect(x, y, 3, 1); }
			g.fillStyle = '#1c8a4a'; for (let i = 0; i < 10; i++) { const p = (t * 0.2 + i * 0.1) % 1; g.fillRect(i % 2 ? 2 + i * 4 : 282 + i * 4, Math.round(p * 130), 2, 3); }
		},
	};
}

/** 11D. Two suns, a farm, and something round and gray that is no moon. */
function suns() {
	const bg = L(), rnd = random(193), HZ = 104;
	bg.rect(0, 0, W, HZ, down(['#2c3a78', '#6a5a9a', '#d87a7a', '#ffb468', '#ffe0a0'], 0, HZ)); for (let i = 0; i < 40; i++) bg.set(Math.floor(rnd() * W), Math.floor(rnd() * 26), '#e8e8ff');
	bg.oval(128, 70, 15, 15, '#fff0b8').oval(128, 70, 12, 12, '#fffbe8').oval(162, 86, 10, 10, '#ff9a68').oval(162, 86, 8, 8, '#ffc890');
	bg.oval(270, 28, 21, 21, (x, y) => ramp(['#e0e4f0', '#a8aec8', '#6a7098', '#4a4a80'], dist(x, y, 260, 18) / 38 + (y === 29 || (x * 5 + y * 3) % 13 === 0 ? 0.2 : 0), x, y)).oval(263, 19, 5, 5, '#6a7098').oval(263, 19, 2.4, 2.4, '#4a4a80');
	bg.fill('M0 104L0 92L26 84L44 96L70 90L92 104ZM210 104L232 90L262 96L290 82L320 92L320 104Z', across(['#b8606a', '#8a4a68'], 0, W)).rect(0, HZ, W, H - HZ, (x, y) => ramp(['#ffe0a0', '#f0b070', '#c07c54', '#7e4c48'], (y - HZ) / 84 + (Math.sin(x * 0.06 + y * 0.5) > 0.7 ? 0.12 : 0), x, y));
	// The farm: a white dome, half in the ground.
	bg.fill('M6 116Q8 88 34 88Q60 88 62 116Z', across(['#fff4dc', '#d8b898', '#8a6a68'], 6, 62)).rect(28, 100, 13, 17, '#4a3440').rect(30, 102, 9, 15, '#2a1c2c').rect(46, 84, 2, 12, '#a88a7a').rect(42, 84, 10, 2, '#a88a7a');
	// The old freighter, parked.
	const ship = L().fill('M190 94Q196 78 238 76Q284 78 290 94L276 104Q240 112 204 104Z', (x, y) => ramp(['#ffffff', '#d0d0d8', '#8e90a4', '#565a74'], (y - 74) / 36 + ((x * 3 + y * 5) % 17 === 0 ? 0.25 : 0), x, y)).fill('M190 94L168 88L166 94L190 100ZM196 101L172 102L172 108L204 105Z', across(['#e8e8f0', '#8a8ca0'], 166, 204)).oval(238, 82, 13, 5, across(['#d8d8e4', '#7a7e94'], 225, 251)).oval(238, 80, 4, 3, '#4a4e68').fill('M268 100L292 104L298 112L282 114L266 106Z', across(['#e8e8f0', '#6a6e88'], 266, 298)).fill('M286 106L296 108L297 112L286 112Z', '#4ab8f0').oval(218, 72, 7, 3.4, '#c0c4d0').line('M218 74L220 80', 2, '#7a7e94').line('M204 100L276 100', 1, '#4a4e68').line('M214 107L212 120M262 107L264 120M238 110L238 121', 3, '#6a6e88').rect(207, 119, 10, 2, '#4a4e68').rect(233, 120, 10, 2, '#4a4e68').rect(259, 119, 10, 2, '#4a4e68').edge('#2a2440');
	const land = L().oval(68, 142, 44, 3, '#7e4c48').fill('M22 134Q26 122 46 120L84 118Q108 120 116 132L108 138L30 138Z', (x, y) => ramp(['#ffc8a0', '#d87a5a', '#8e4448', '#54283c'], (y - 117) / 22, x, y)).fill('M58 120Q64 108 76 109L84 119Z', across(['#d8f4ff', '#7ab0d0'], 58, 84)).fill('M40 121L58 119L56 125L42 126Z', '#3a2434').line('M24 134L114 132', 1, '#ffe0c0'); for (const [x, y] of [[26, 124], [32, 116], [26, 131]]) land.fill(`M${x - 14} ${y - 3}L${x + 10} ${y - 3}L${x + 13} ${y}L${x + 10} ${y + 3}L${x - 14} ${y + 3}Z`, across(['#6a6478', '#e8d8d0', '#a87868'], x - 14, x + 13)); land.edge('#2a1828');
	// The farm boy, looking the way they always look.
	const boy = L(); person(boy, 142, 88, { top: ['#fffbf0', '#e8d8c0', '#a8947e'], legs: ['#e8d8b8', '#b8a07e', '#7a6656'], shoes: '#c8a878' }).fill('M132 104L152 104L146 124L138 124Z', '#fffbf0').line('M134 103L148 126M150 103L136 126', 1, '#a8947e').rect(129, 130, 26, 4, '#6a4a38').fill('M130 134L154 134L156 144L128 144Z', across(['#fff4e0', '#b8a488'], 128, 156)); face(boy, 142, 88, { brow: '#a87838' }); boy.fill('M133 90Q129 72 142 73Q156 72 151 90L148 80Q140 77 135 82Z', '#d8a850').edge('#241828');
	// Somebody small, somebody hairy.
	const wook = L().fill('M170 172L168 124Q166 96 172 84Q176 70 188 70Q201 70 204 84Q210 98 208 124L206 172L192 172L190 146L184 172Z', (x, y) => ramp(['#d8a068', '#9a6440', '#5e3c30', '#36242a'], (x - 166) / 42 + (Math.sin(x * 1.1 + y * 0.35) > 0.4 ? 0.18 : 0), x, y)).rect(181, 82, 3, 2, '#e8f4ff').rect(191, 82, 3, 2, '#e8f4ff').rect(182, 82, 1, 2, '#14101c').rect(192, 82, 1, 2, '#14101c').oval(188, 88, 3, 2, '#1c1218').rect(184, 93, 8, 2, '#fff0e0').line('M170 102L160 124L164 142', 7, (x, y) => ramp(['#d8a068', '#9a6440', '#5e3c30'], (x - 156) / 14 + ((x + y) % 5 === 0 ? 0.2 : 0), x, y)).line('M205 102L215 122L210 140', 7, (x, y) => ramp(['#9a6440', '#5e3c30', '#36242a'], (x - 204) / 14 + ((x + y) % 5 === 0 ? 0.2 : 0), x, y)).line('M172 104L206 142', 5, (x, y) => ((x >> 2) & 1 ? '#e8e8f0' : '#5a4a48')).edge('#1c1220');
	const wise = L().fill('M212 174Q212 152 222 148Q234 152 234 174Z', across(['#d8c0a0', '#9a7e68', '#5e4c4c'], 212, 234)).fill('M214 142L200 136Q204 146 214 147ZM232 142L246 136Q242 146 232 147Z', across(['#b8d878', '#5e8a48'], 200, 246)).oval(223, 142, 9.4, 8, across(['#c8e888', '#8ab058', '#4e7440'], 213, 233)).rect(218, 140, 3, 3, '#ffffff').rect(226, 140, 3, 3, '#ffffff').rect(219, 141, 1, 2, '#241828').rect(227, 141, 1, 2, '#241828').line('M219 147L227 147', 1, '#3a5230').line('M209 174L211 154', 2, '#6a4a34').edge('#1c1824');
	const droid = L().fill('M88 174L88 146L112 146L112 174Z', across(['#ffffff', '#e0e4f0', '#9aa0b8'], 88, 112)).fill('M88 146Q88 132 100 132Q112 132 112 146Z', across(['#ffffff', '#c0c8d8', '#7a829c'], 88, 112)).rect(88, 143, 24, 2, '#2a5ad0').rect(91, 137, 6, 5, '#2a5ad0').oval(102, 138, 3, 3, '#14182c').rect(101, 137, 1, 1, '#ff5a4a').rect(107, 138, 3, 3, '#ff4a4a').rect(92, 149, 16, 3, '#2a5ad0').rect(92, 154, 16, 3, '#2a5ad0').rect(95, 161, 3, 8, '#2a5ad0').rect(102, 161, 3, 8, '#2a5ad0').fill('M82 148L88 148L88 168L90 178L80 178L82 168ZM112 148L118 148L118 168L120 178L110 178L112 168Z', across(['#f0f4ff', '#8a92ac'], 80, 120)).rect(83, 152, 4, 7, '#2a5ad0').rect(113, 152, 4, 7, '#2a5ad0').edge('#1a1830').edge('#c8e8ff');
	const hatch = L().fill('M258 180L258 140L268 130L306 130L316 140L316 180Z', across(['#c0c4d4', '#7a7e98', '#3e425e'], 258, 316)).fill('M266 178L266 144L272 138L302 138L308 144L308 178Z', '#14141e').fill('M268 178L268 162Q288 154 306 164L306 178Z', (x, y) => ['#5a6a3a', '#7a5a4a', '#8a8a98', '#3a4a34'][((x * 3 + y * 5) >> 3) % 4]).line('M280 166Q276 154 286 150Q292 150 290 156', 3, '#7a9a4a').rect(287, 150, 2, 2, '#ffe45c').rect(262, 134, 5, 3, '#ff4a4a'); for (let i = 0; i < 6; i++) hatch.fill(`M${262 + i * 9} 130l4 0l-3 5l-4 0Z`, '#ffd24a'); hatch.edge('#141428');
	return {
		start: 0.5, bg,
		layers: [{ l: ship, o: 2 }, { l: land, o: 1, dy: (t) => Math.round(Math.sin(t * 1.6)) }, { l: boy }, { l: wook }, { l: wise }, { l: droid, o: 0 }, { l: hatch, o: 3 }],
		anim(g, t) {
			for (let i = 0; i < 2; i++) { const x = Math.round(330 - ((t * 11 + i * 26) % 360)), y = 22 + i * 9; g.fillStyle = '#3a3a5a'; g.fillRect(x, y, 5, 2); g.fillRect(x + 1, y - 2, 1, 6); g.fillRect(x + 4, y - 2, 1, 6); }
			g.fillStyle = '#ffe8c0'; for (let i = 0; i < 14; i++) { const x = (i * 43 + t * 10) % 330 - 5, y = 108 + ((i * 17) % 9); g.fillRect(Math.round(x), y, 4, 1); }
			if (Math.sin(t * 2.4) > 0.2) { g.fillStyle = '#8ad8ff'; g.fillRect(107, 138, 3, 3); }
		},
	};
}

export default { '11A': grid, '11B': mill, '11C': white, '11D': suns };
