import { W, H, L, ramp, dist } from '../pixel.js';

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

export default { '11B': mill };
