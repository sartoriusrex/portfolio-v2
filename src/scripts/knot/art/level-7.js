import { W, H, L, BAYER, SKIN, across, dist, down, face, person, ramp, random, round } from '../pixel.js';

/** 7A. A kitchen, late, with the phone ringing. And a lake outside. */
function kitchen() {
	const bg = L(), rnd = random(139), FL = 134;
	bg.rect(0, 0, W, FL, (x, y) => ramp(['#e8c890', '#b8926a', '#80624e', '#523f3e', '#30262e'], dist(x, y, 70, 30) / 210 + (y > 74 && (x % 14 < 1 || y % 10 < 1) ? 0.12 : 0), x, y));
	bg.rect(0, FL, W, H - FL, (x, y) => ramp((Math.floor((x + (y - FL) * 0.8) / 22) + Math.floor((y - FL) / 12)) & 1 ? ['#e0d0b8', '#8a7a70', '#4a4048'] : ['#8a5a4c', '#5a3a3c', '#2e2028'], dist(x, (y - FL) * 2, 80, 10) / 240, x, y));
	// The glass doors: a lake, a moon, and somebody on the shore.
	bg.rect(142, 10, 156, 126, '#f0e0c8').rect(148, 16, 144, 118, down(['#101a44', '#24386e', '#4a6a98'], 16, 84)); for (let i = 0; i < 30; i++) bg.set(150 + Math.floor(rnd() * 140), 18 + Math.floor(rnd() * 40), '#c8d8f8');
	bg.oval(252, 36, 11, 11, '#fff8d8').rect(148, 80, 144, 30, (x, y) => (Math.abs(x - 252) < 4 + (y - 80) * 0.3 && (y + (x >> 2)) % 3 ? '#f0f0d8' : ramp(['#5a80a8', '#2c4a78', '#182c54'], (y - 80) / 30, x, y)));
	for (let x = 146; x < 294; x += 9) { const h = 16 + rnd() * 16; bg.fill(`M${x - 5} 81L${x + 1} ${80 - h}L${x + 7} 81Z`, '#0e1c2c'); }
	bg.rect(148, 108, 144, 26, (x, y) => ramp(['#3a5a44', '#20382f', '#101e1e'], (y - 108) / 26, x, y));
	const canoe = L().fill('M206 98Q214 104 224 104L248 104Q260 104 268 97Q266 114 250 115L222 115Q208 114 206 98Z', across(['#f0a060', '#b85a34', '#6a2c24'], 206, 268)).line('M210 102Q236 110 264 101', 1, '#ffd8a0').line('M228 96L252 110', 2, '#d8a868').edge('#0a1020');
	// A hockey mask by the water.
	const camper = L().fill('M270 134L272 96Q282 88 292 94L292 134Z', across(['#5a6448', '#2c3428'], 270, 294)).oval(282, 80, 9, 11, across(['#fffbe8', '#d8ccb0', '#8a8070'], 273, 292)).rect(277, 77, 4, 3, '#14141c').rect(285, 77, 4, 3, '#14141c').fill('M279 68L285 68L282 73Z', '#d8343e').line('M273 82L276 84M291 82L288 84', 2, '#d8343e'); for (const [x, y] of [[279, 84], [283, 86], [287, 84], [281, 88], [285, 88]]) camper.set(x, y, '#3a3430'); camper.edge('#080c14');
	// The caller, right behind the glass.
	const ghost = L().fill('M154 134Q150 84 160 64Q172 46 186 64Q198 84 196 134Z', across(['#4a4a60', '#22222e', '#0c0c14'], 152, 198)).fill('M162 72Q162 56 174 56Q187 56 186 72Q186 90 175 100Q163 90 162 72Z', across(['#ffffff', '#e0e0ea', '#9a9ab0'], 161, 188)).fill('M164 70Q168 64 172 72Q170 80 166 78Z', '#0c0c14').fill('M184 70Q180 64 176 72Q178 80 182 78Z', '#0c0c14').fill('M171 84Q175 80 178 84Q179 94 175 96Q170 94 171 84Z', '#0c0c14').rect(173, 78, 1, 3, '#0c0c14').rect(176, 78, 1, 3, '#0c0c14').edge('#06060c');
	const frame = L().rect(142, 10, 156, 6, '#f8ecd8').rect(142, 10, 6, 126, '#e8d4b8').rect(292, 10, 6, 126, '#b09a88').rect(200, 16, 5, 118, across(['#f0e0c8', '#a08c7c'], 200, 205)).rect(142, 132, 156, 4, '#c8b098').rect(195, 74, 3, 12, '#ffd24a');
	// Cupboards, a stove, a counter.
	bg.rect(4, 8, 122, 34, across(['#f0d8a8', '#b88a60', '#80604c'], 4, 126)); for (let i = 0; i < 4; i++) bg.line(`M${8 + i * 30} 12L${32 + i * 30} 12L${32 + i * 30} 38L${8 + i * 30} 38Z`, 1, '#7a563e').rect(28 + i * 30, 26, 2, 4, '#ffe8a0');
	const counter = L().rect(0, 100, 130, 6, down(['#fff0d8', '#b89c88'], 100, 106)).rect(0, 106, 128, 46, across(['#d8a878', '#9a6e50', '#5e4238'], 0, 128)).rect(8, 104, 50, 48, across(['#ffffff', '#c8c8d0', '#8a8a98'], 8, 58)).rect(14, 118, 38, 24, '#1c1c28').rect(17, 121, 32, 18, down(['#ffb45a', '#a83c1e'], 121, 139)); for (let i = 0; i < 4; i++) counter.oval(15 + i * 12, 111, 2.6, 2.6, '#2a2a38'); for (const x of [62, 96]) counter.line(`M${x + 2} 112L${x + 28} 112L${x + 28} 146L${x + 2} 146Z`, 1, '#5e4238').rect(x + 22, 126, 3, 6, '#ffe8a0'); counter.edge('#1c1418');
	const pan = L().line('M56 94L78 88', 4, '#3a2a28').fill('M14 92L56 92L52 102L18 102Z', across(['#f0f0f8', '#9a9aac', '#5a5a70'], 14, 56)).fill('M14 92Q8 74 20 70Q24 58 36 62Q50 56 54 72Q64 80 56 92Z', (x, y) => ramp(['#ffffff', '#d0d0e0', '#8a8aa4', '#5a5a74'], dist(x, y, 26, 68) / 42 + (((x * 5 + y * 7) >> 2) % 4 === 0 ? 0.2 : 0), x, y)).fill('M30 62L36 54L41 63L36 68Z', '#1c1418').edge('#141018');
	const table = L().fill('M196 146L276 146L286 156L188 156Z', down(['#e8b888', '#a87858'], 146, 156)).rect(188, 156, 98, 4, '#6a4638').rect(194, 160, 6, 20, '#54362e').rect(274, 160, 6, 20, '#46302c').edge('#1c1418');
	const tape = L().fill('M214 136L256 134L262 150L210 152Z', across(['#6a6a7c', '#34344a', '#1a1a26'], 210, 262)).fill('M220 139L251 137L254 144L218 146Z', '#fff4d8').rect(224, 140, 20, 1, '#c82a3a').rect(224, 142, 14, 1, '#5a5a6c').rect(213, 149, 47, 1, '#0c0c12').edge('#0c0c12').edge('#e8d8c0');
	// She only wanted to watch a movie.
	const girl = L(); person(girl, 106, 84, { top: ['#fffbf0', '#e0d0c0', '#a89488'], legs: ['#6a94c8', '#44689a', '#2c4468'], shoes: '#f0ece4', left: [[-21, 32], [-13, 40]], right: [[22, 28], [16, 12]] });
	girl.fill('M96 88Q92 66 106 66Q121 66 117 88L119 98L112 96L100 96L93 98Z', across(['#fff0a8', '#e8c050', '#a87830'], 93, 120)); face(girl, 106, 84, { brow: '#a8782a' }); girl.oval(107, 92, 2, 2.6, '#6a1c24').rect(101, 82, 4, 3, '#ffffff').rect(108, 82, 4, 3, '#ffffff').rect(103, 83, 1, 2, '#2a4a7a').rect(110, 83, 1, 2, '#2a4a7a').fill('M97 80Q97 70 106 70Q117 70 115 80Q106 74 97 80Z', '#f8dc78').edge('#1c1418');
	const phone = L().line('M127 66L119 100', 8, across(['#ffffff', '#d8d8e0', '#8a8a98'], 116, 131)).line('M128 60L131 42', 2, '#3a3a48').rect(123, 70, 4, 2, '#3a3a48'); for (let i = 0; i < 9; i++) phone.rect(120 + (i % 3) * 3 - Math.floor(i / 3), 78 + Math.floor(i / 3) * 4, 2, 2, '#4a4a5c'); phone.edge('#14121a');
	return {
		start: 0.4, bg,
		layers: [{ l: canoe, o: 2, dy: (t) => Math.round(Math.sin(t * 1.1)) }, { l: camper }, { l: ghost, dx: (t) => Math.round(Math.sin(t * 0.6) * 2) }, { l: frame }, { l: counter }, { l: pan, o: 3 }, { l: girl }, { l: table }, { l: tape, o: 0 }, { l: phone, o: 1, dx: (t) => (Math.sin(t * 1.2) > 0.3 ? Math.round(Math.sin(t * 22)) : 0) }],
		anim(g, t) {
			for (let i = 0; i < 10; i++) { const p = (t * 0.35 + i * 0.1) % 1; g.fillStyle = p < 0.4 ? '#8a8490' : '#6a6470'; const s = 2 + Math.round(p * 3); g.fillRect(Math.round(34 + Math.sin(t * 1.4 + i * 1.7) * (3 + p * 9)), Math.round(54 - p * 46), s, s); }
			if (Math.sin(t * 1.2) > 0.3) { g.fillStyle = '#ffe45c'; for (const [x, y] of [[137, 62], [139, 70], [136, 54]]) g.fillRect(x - 1, y, 3, 1); }
		},
	};
}

/** 7B. A hotel corridor that goes on too long, and a storm drain. */
function hotel() {
	const bg = L(), VX = 128, VY = 66;
	// Walls, ceiling and carpet, all toward one point.
	bg.rect(0, 0, W, H, (x, y) => {
		const dx = x - VX, dy = y - VY, side = Math.abs(dx) / 1.15 > Math.abs(dy) * 1.0, k = side ? Math.abs(dx) / 1.15 : Math.abs(dy), far = 1 - Math.min(1, k / 100);
		if (!side && dy > 0) { const z = 900 / (dy + 4), u = (dx / (dy + 4)) * 7, a = Math.abs((((u + (Math.floor(z / 6) & 1) * 1.5) % 3) + 3) % 3 - 1.5), b = Math.abs((z % 6) - 3); return a + b * 0.4 < 0.8 ? ramp(['#7a2c24', '#4a1c20'], far, x, y) : a + b * 0.4 < 1.35 ? ramp(['#ff9a3a', '#a8502a'], far, x, y) : ramp(['#d8502a', '#7a2a24'], far, x, y); }
		if (!side) return ramp(['#f8ecd0', '#c8b090', '#806a60'], far, x, y);
		return ramp(['#f8e0b0', '#d8b080', '#a07a5c', '#604838'], far * 0.9 + (dy / k > 0.35 ? 0.16 : 0) + (Math.abs(dy / k - 0.35) < 0.02 ? 0.3 : 0), x, y);
	});
	for (const k of [26, 42, 70]) for (const d of [-1, 1]) { const a = VX + d * k * 1.15, b = VX + d * k * 1.5; if (d > 0 && k > 40) continue; bg.fill(`M${a} ${VY + k * 0.98}L${a} ${VY - k * 0.55}L${b} ${VY - k * 0.72}L${b} ${VY + k * 1.28}Z`, across(d < 0 ? ['#c88a5a', '#7a4a38'] : ['#7a4a38', '#a87050'], Math.min(a, b), Math.max(a, b))).oval(a + (b - a) * 0.2, VY + k * 0.28, Math.max(1, k / 28), Math.max(1, k / 28), '#ffd24a'); }
	bg.rect(VX - 20, VY - 17, 40, 34, across(['#a87a5c', '#d8a878', '#a87a5c'], VX - 20, VX + 20)).rect(VX - 15, VY - 12, 14, 26, '#b8283a').rect(VX + 2, VY - 12, 14, 26, '#a82034').line(`M${VX - 15} ${VY + 1}L${VX + 16} ${VY + 1}`, 1, '#ffd24a'); for (const k of [30, 58, 96]) bg.fill(`M${VX - k * 0.18} ${VY - k * 0.88}L${VX + k * 0.18} ${VY - k * 0.88}L${VX + k * 0.22} ${VY - k}L${VX - k * 0.22} ${VY - k}Z`, '#fffbe0');
	// Two sisters.
	const twins = L(); for (const x of [115, 133]) twins.fill(`M${x - 5} 85L${x + 5} 85L${x + 8} 104L${x - 8} 104Z`, across(['#c8e4f8', '#88b0d8', '#5478a8'], x - 8, x + 8)).rect(x - 5, 92, 10, 2, '#ff9ab8').rect(x - 4, 104, 3, 7, '#ffffff').rect(x + 2, 104, 3, 7, '#ffffff').rect(x - 5, 111, 4, 2, '#1c1418').rect(x + 2, 111, 4, 2, '#1c1418').line(`M${x - 6} 87L${x - 7} 97M${x + 6} 87L${x + 7} 97`, 2, '#a8c8e8').oval(x, 78, 5, 6, SKIN[0]).fill(`M${x - 6} 84Q${x - 7} 70 ${x} 70Q${x + 7} 70 ${x + 6} 84L${x + 4} 76L${x - 4} 76Z`, '#6a4430').rect(x - 3, 78, 2, 1, '#1c1018').rect(x + 2, 78, 2, 1, '#1c1018').rect(x - 1, 82, 3, 1, '#8a3a3a'); twins.edge('#1c1418');
	// A door left open to the snow.
	bg.fill('M4 180L4 22L56 40L56 144L20 180Z', '#f0dcb8').fill('M9 180L9 28L51 43L51 141L14 180Z', down(['#0e1838', '#283c70', '#6a84b8'], 28, 110)).fill('M9 112L20 96L30 100L42 92L51 96L51 120L9 134Z', (x, y) => (y < 98 + ((x * 3) % 5) ? '#ffffff' : ramp(['#2c5a50', '#14302f'], (y - 96) / 34, x, y))).fill('M9 130L51 116L51 141L14 180L9 180Z', down(['#ffffff', '#c0d4f0', '#8aa4d0'], 116, 178));
	const steps = L(); for (const [x, y, k] of [[43, 122, 0.55], [35, 129, 0.7], [37, 139, 0.9], [23, 146, 1.05], [23, 162, 1.3]]) steps.fill(`M${x - 5 * k} ${y + 4 * k}Q${x - 5 * k} ${y - 5 * k} ${x} ${y - 5 * k}Q${x + 5 * k} ${y - 5 * k} ${x + 5 * k} ${y + 1 * k}L${x + 3 * k} ${y + 5 * k}Z`, '#3a5a98').oval(x - 2 * k, y + 7.5 * k, 3 * k, 2 * k, '#3a5a98'); steps.edge('#e8f4ff');
	// The street on the right, in the rain.
	bg.fill('M214 0L320 0L320 180L190 180L214 118Z', down(['#1c2438', '#34445c', '#4a5a70'], 0, 118)).line('M214 0L214 118L190 180', 4, '#f0dcb8').fill('M216 86L320 78L320 118L212 122Z', (x, y) => (y < 90 ? '#c8ccd0' : ramp(['#a0a8b0', '#6a7480', '#444c5c'], (y - 86) / 36 + (x % 34 < 1 ? 0.3 : 0), x, y))).fill('M212 122L320 118L320 180L192 180Z', (x, y) => ramp(['#4a6a80', '#2c4458', '#1a2a3c'], (y - 118) / 62 + (Math.sin(x * 0.2 + y * 0.8) > 0.7 ? -0.2 : 0), x, y));
	bg.fill('M224 96L312 90L312 116L224 120Z', '#0a0c14').line('M224 95L312 89', 3, '#e0e4e8');
	// Somebody lives down there.
	const clown = L().oval(268, 106, 17, 15, across(['#ffffff', '#e0dce4', '#a09cb0'], 251, 286)).fill('M252 100Q244 88 254 86Q256 92 260 94ZM284 100Q293 88 282 85Q280 92 276 94Z', across(['#ff8a3a', '#c84a1e'], 246, 292)).oval(262, 103, 4, 3.4, '#1c1018').oval(275, 103, 4, 3.4, '#1c1018').rect(262, 102, 2, 2, '#ffe45c').rect(275, 102, 2, 2, '#ffe45c').oval(268.5, 108, 2.6, 2.4, '#e8283a').line('M258 111Q268 119 279 111', 2, '#c81c2e').line('M260 97L260 92M277 97L277 92', 1, '#c81c2e').edge('#0a0810');
	const bars = L(); for (const x of [240, 296]) bars.rect(x, 92, 4, 27, across(['#8a94a0', '#3a4450'], x, x + 4)); bars.fill('M222 117L314 112L314 117L222 123Z', '#7a8490');
	// A slice for whoever else lives in a sewer.
	bars.fill('M224 106L238 109L230 121Z', across(['#ffe07a', '#e8a030'], 224, 238)).line('M224 106L238 109', 2, '#b86a2c').rect(229, 110, 2, 2, '#d8343e').rect(231, 114, 2, 2, '#d8343e').edge('#0a0c14');
	const balloon = L().line('M296 66Q290 84 298 104', 1, '#fff8f0').fill('M280 40Q280 18 297 18Q315 18 314 41Q312 58 297 65Q282 58 280 40Z', round(['#ffc8c0', '#f8403e', '#c01c30', '#6a0e24'], 290, 30, 36)).fill('M294 64L300 64L298 69L295 69Z', '#a01628').oval(288, 30, 3, 5, '#ffe8e0').edge('#1c0a14');
	const boat = L().fill('M226 148L272 144L264 162L236 164Z', across(['#ffffff', '#e0e4ec', '#a0a8bc'], 226, 272)).fill('M236 148L250 128L261 146Z', across(['#fffdf4', '#c0c8d8'], 236, 262)).line('M250 129L250 147', 1, '#8a94ac').line('M232 154L268 151', 1, '#a8b0c4').edge('#101828');
	// Big wheel, small rider somewhere else.
	const trike = L(); trike.line('M128 128L118 150M118 130L134 124', 3, across(['#ff6a5a', '#b81c30'], 116, 136)).line('M112 128L122 124', 3, '#2a2430').oval(107, 130, 3, 3, '#4ab8ff').oval(127, 123, 3, 3, '#4ab8ff').fill('M122 142Q140 134 158 142L160 150L126 152Z', across(['#ff7a5a', '#d8283a', '#8a1428'], 122, 160)).fill('M144 128L160 126L160 144L148 144Z', across(['#4ab8ff', '#1f5a9a'], 144, 160)).oval(116, 156, 15, 15, '#1c1820').oval(116, 156, 10, 10, across(['#ffe45c', '#d8921e'], 106, 126)).oval(116, 156, 3, 3, '#1c1820').line('M116 147L116 165M107 156L125 156', 1, '#8a5a14').oval(156, 160, 10, 10, '#1c1820').oval(156, 160, 6, 6, across(['#ffe45c', '#d8921e'], 150, 162)).edge('#100c14');
	return {
		start: 0.55, bg,
		layers: [{ l: steps, o: 0 }, { l: twins }, { l: clown, dy: (t) => Math.round(Math.sin(t * 0.7) * 2) }, { l: bars }, { l: balloon, o: 3, dx: (t) => Math.round(Math.sin(t) * 2) }, { l: boat, o: 2, dy: (t) => Math.round(Math.sin(t * 2.2)), dx: (t) => Math.round(Math.sin(t * 0.8) * 3) }, { l: trike, o: 1 }],
		anim(g, t) {
			g.fillStyle = '#a8c0d8'; for (let i = 0; i < 30; i++) { const p = (t * 1.1 + i * 0.37) % 1; g.fillRect(218 + ((i * 37) % 100), Math.round(p * 170), 1, 4); }
			g.fillStyle = '#ffffff'; for (let i = 0; i < 12; i++) { const p = (t * 0.2 + i * 0.29) % 1; g.fillRect(11 + ((i * 17) % 38), Math.round(44 + p * 74), 1, 1); }
			g.fillStyle = '#c8e4f0'; for (let i = 0; i < 8; i++) { const x = 212 + ((i * 41 + t * 22) % 106), y = 128 + ((i * 11) % 46); if (y > 166 || x > 276) g.fillRect(Math.round(x), y, 6, 1); }
		},
	};
}

/** 7C. A television in a dark wood. The fog comes in from the sea. */
function wood() {
	const bg = L(), rnd = random(149);
	bg.rect(0, 0, W, H, (x, y) => ramp(['#6a8a9a', '#3f5e74', '#263e56', '#162740', '#0b1428'], dist(x, y, 262, 60) / 250, x, y));
	// The coast, a lighthouse, and a ship that sank a hundred years ago.
	bg.rect(214, 82, 106, 40, down(['#a8c0c8', '#4a6a80'], 82, 120)).fill('M284 86L294 72L320 70L320 100L280 100Z', '#1c2c40').fill('M298 74L301 30L311 30L314 74Z', across(['#ffffff', '#b8c4d0', '#6a7a90'], 298, 314)).rect(300, 44, 12, 6, '#c83a44').rect(299, 58, 14, 6, '#c83a44').rect(299, 22, 14, 8, '#fff4b0').fill('M298 22L306 14L314 22Z', '#c83a44');
	bg.fill('M299 24L210 8L210 40Z', (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] > 0.5 ? '#fff4c0' : null)).fill('M228 90L268 90L262 99L234 99Z', '#22344a').line('M240 90L240 56M254 90L254 62', 1, '#22344a').fill('M241 58Q250 66 241 78ZM255 64Q262 70 255 80ZM239 62Q231 70 239 80Z', '#7a94a4');
	// Trees, bare, with things made of sticks.
	const tree = (l, x, w, c) => { l.fill(`M${x - 8} 146Q${x - 1} 120 ${x} 0L${x + w} 0Q${x + w + 1} 120 ${x + w + 9} 146Z`, across(c, x - 4, x + w + 6)); for (let i = 0; i < 4; i++) { const y = 18 + i * 19, d = i % 2 ? 1 : -1; l.line(`M${x + w / 2} ${y + 14}Q${x + w / 2 + d * 14} ${y + 6} ${x + w / 2 + d * 26} ${y - 6}M${x + w / 2 + d * 14} ${y + 6}L${x + w / 2 + d * 20} ${y + 10}`, 2, c[1]); } };
	for (const [x, w] of [[30, 6], [66, 5], [92, 6], [200, 6], [148, 5]]) tree(bg, x, w, ['#34506a', '#1f344c', '#132238']);
	bg.fill('M0 128Q90 112 180 122Q260 130 320 114L320 180L0 180Z', (x, y) => ramp(['#6a7a5a', '#435444', '#283a38', '#152228'], (y - 114) / 66 + dist(x, y, 146, 140) / 420, x, y)); for (let i = 0; i < 90; i++) bg.rect(rnd() * W, 126 + rnd() * 52, 2, 1, ['#a87a48', '#6a4a34', '#8a9a6a'][Math.floor(rnd() * 3)]);
	for (const [x, w] of [[2, 14], [222, 12]]) tree(bg, x, w, ['#5a5a58', '#34383e', '#181e28']);
	const sticks = L(); for (const [x, y] of [[52, 30], [112, 22], [180, 34]]) sticks.line(`M${x} 0L${x} ${y - 12}`, 1, '#8a8478').line(`M${x} ${y - 12}L${x} ${y + 6}M${x - 9} ${y - 4}L${x + 9} ${y - 4}M${x} ${y + 6}L${x - 7} ${y + 18}M${x} ${y + 6}L${x + 7} ${y + 18}M${x - 9} ${y - 4}L${x - 6} ${y - 10}M${x + 9} ${y - 4}L${x + 6} ${y - 10}`, 2, '#c8a878'); sticks.edge('#0a0f1a');
	// The television, still on.
	const tv = L().line('M128 68L112 42M136 68L150 40', 2, '#a8b0b8').rect(98, 68, 74, 60, across(['#a87a54', '#6a4a3a', '#3e2c2a'], 98, 172)).rect(103, 73, 54, 48, '#14181e').rect(161, 76, 7, 7, '#d8c8a8').rect(161, 88, 7, 7, '#d8c8a8').rect(161, 100, 7, 18, '#2a201e').rect(104, 128, 6, 8, '#3e2c2a').rect(160, 128, 6, 8, '#2a1e1e').edge('#0a0c12');
	// She is halfway out.
	const girl = L().fill('M116 116Q130 104 146 114L152 140Q160 160 150 172L112 172Q104 150 112 138Z', (x, y) => ramp(['#ffffff', '#d8e0e4', '#94a4b0', '#5a6a7c'], (x - 106) / 50 + ((x + y) % 9 < 1 ? 0.15 : 0), x, y)).line('M116 122L98 140L92 160', 6, across(['#e8f0f0', '#a8b8c0'], 88, 118)).line('M146 122L162 138L168 156', 6, across(['#c0ccd4', '#7a8c9c'], 144, 172)).line('M92 160L86 164M92 160L89 168M92 160L95 168M168 156L164 164M168 156L170 165M168 156L175 161', 2, '#e8f0f0').fill('M116 108Q112 84 131 84Q150 84 147 108Q152 134 144 150L138 158L134 146L128 160L122 148L117 152Q110 130 116 108Z', (x, y) => ramp(['#3c4458', '#1c2030', '#0a0c14'], (x - 112) / 38 + (x % 4 < 1 ? 0.25 : 0), x, y)).oval(134, 104, 2, 2, '#d8e8e8').rect(134, 104, 1, 1, '#0a0c14').edge('#080a12');
	const well = L().fill('M8 138L62 138L58 172L12 172Z', (x, y) => { const r = Math.floor((y - 138) / 9), m = (y - 138) % 9 === 0 || (x + (r & 1) * 7) % 14 === 0; return m ? '#2a343c' : ramp(['#c0ccd0', '#84929c', '#525f6c', '#323c4a'], (x - 8) / 54, x, y); }).oval(35, 138, 28, 8, across(['#d8e4e8', '#7a8894'], 7, 63)).oval(35, 138, 21, 5, '#05080e').line('M28 138L26 133M31 138L30 131M34 138L34 131M37 138L38 133', 2, '#d8e4e4').edge('#0a0e16');
	const stump = L().rect(248, 132, 44, 34, across(['#8a6a50', '#584238', '#342a2c'], 248, 292)).oval(270, 132, 22, 5, '#c8a078').oval(270, 132, 13, 3, '#a07a58').edge('#10141c');
	const radio = L().line('M282 108L294 82', 1, '#e8f0f0').rect(250, 106, 40, 26, across(['#e85a4a', '#a82c38', '#5e1828'], 250, 290)).rect(253, 109, 17, 20, '#2a1c24').rect(273, 109, 14, 7, '#ffe8a0').rect(279, 109, 1, 7, '#c82a3a').oval(277, 123, 3, 3, '#f0e0d0').oval(285, 123, 2.4, 2.4, '#f0e0d0').line('M254 105Q270 98 286 105', 2, '#8a94a0'); for (let y = 111; y < 128; y += 3) radio.rect(255, y, 13, 1, '#8a7a7c'); radio.edge('#10101a');
	const tape = L().fill('M78 158L116 164L112 178L74 171Z', across(['#5a6070', '#2a2e3a', '#14161e'], 74, 116)).fill('M86 162L107 166L105 172L84 168Z', '#f8f4e4').line('M89 165L101 167', 1, '#2a4a8a').edge('#080a10').edge('#c8d8e0');
	const creek = L().fill('M320 150Q270 158 236 170L214 180L320 180Z', (x, y) => ramp(['#8ab8c8', '#4a7a94', '#28506e'], (y - 150) / 30 + (Math.sin(x * 0.2 + y) > 0.6 ? -0.2 : 0), x, y));
	const map = L().fill('M206 158L222 153L234 158L250 153L256 172L240 176L228 171L212 177Z', (x, y) => ((x > 222 && x < 234) || x > 250 ? '#d8c89c' : '#fff4d0')).line('M212 166Q222 158 230 166T250 162', 1, '#c83a3a').line('M214 172L224 168M238 170L250 168', 1, '#4a8a5a').line('M242 160L247 165M247 160L242 165', 1, '#1c2030').edge('#101820');
	return {
		start: 0.4, bg,
		layers: [{ l: sticks, dx: (t) => Math.round(Math.sin(t * 0.9)) }, { l: tv }, { l: girl, dy: (t) => Math.round(Math.sin(t * 0.8)) }, { l: well, o: 3 }, { l: creek }, { l: stump }, { l: radio, o: 2 }, { l: tape, o: 0 }, { l: map, o: 1, dx: (t) => Math.round(Math.sin(t * 0.7) * 2) }],
		anim(g, t) {
			// Snow on the screen, only where she isn't, and drifting fog.
			const s = Math.floor(t * 6); for (let i = 0; i < 70; i++) { const h = Math.imul(i * 7919 + s * 104729, 2654435761) >>> 0, x = 104 + (h % 52), y = 74 + ((h >>> 9) % 46); if (dist(x, y, 131, 106) < 24 || y > 104) continue; g.fillStyle = i % 3 ? '#a8c8d8' : '#5a7a90'; g.fillRect(x, y, 2, 1); }
			g.globalAlpha = 0.28; g.fillStyle = '#d8e8ec'; for (let i = 0; i < 9; i++) { const x = 330 - ((t * (5 + (i % 3) * 2) + i * 47) % 250), y = 86 + ((i * 19) % 60); g.fillRect(Math.round(x), y, 54, 3); g.fillRect(Math.round(x) + 8, y - 2, 34, 2); g.fillRect(Math.round(x) + 6, y + 3, 40, 2); } g.globalAlpha = 1;
			g.fillStyle = Math.sin(t * 1.4) > 0 ? '#fffbe0' : '#ffd870'; g.fillRect(302, 24, 8, 4);
		},
	};
}

/** 7D. An empty city in the morning, and a club nobody should visit. */
function city() {
	const bg = L(), rnd = random(151), M = 190;
	bg.rect(0, 0, M, H, down(['#7a98b8', '#c8c0b8', '#ffe0a8', '#ffc888'], 0, 110));
	for (const [x, y, w, h, c] of [[0, 34, 30, 90, '#8a7c88'], [28, 52, 26, 72, '#a89490'], [124, 40, 30, 84, '#9a8a90'], [150, 26, 42, 98, '#7a6c7c']]) { bg.rect(x, y, w, h, across([c, '#5a4c60'], x, x + w + 10)); for (let i = x + 4; i < x + w - 4; i += 7) for (let j = y + 6; j < 116; j += 10) bg.rect(i, j, 3, 5, rnd() > 0.75 ? '#e8d8b0' : '#4a4058'); }
	// The clock tower, and a bus on its side.
	bg.rect(76, 28, 18, 96, across(['#f0d8a0', '#b89468', '#74604c'], 76, 94)).rect(73, 24, 24, 26, across(['#ffe8b0', '#b08c60'], 73, 97)).fill('M73 24L79 8L85 -4L91 8L97 24Z', '#5a6a70').oval(85, 37, 8, 8, '#fffbe8').line('M85 37L85 31M85 37L89 39', 1, '#1c1820');
	bg.fill('M0 118L190 118L190 180L0 180Z', (x, y) => ramp(['#c8b8a8', '#948890', '#605a6c', '#3a3648'], (y - 118) / 64 + (Math.abs(x - 84 - (y - 118) * 0.1) < 2 && y % 14 < 8 ? -0.5 : 0), x, y));
	bg.fill('M2 100L50 96L54 122L4 126Z', across(['#f04a3e', '#b01c2c', '#6a1024'], 2, 54)).rect(8, 103, 8, 7, '#d8e8f0').rect(20, 102, 8, 7, '#d8e8f0').rect(32, 101, 8, 7, '#d8e8f0').line('M4 114L52 110', 2, '#ffe8c0').oval(14, 97, 5, 5, '#1c1820').oval(40, 94, 5, 5, '#1c1820');
	for (let i = 0; i < 26; i++) bg.rect(rnd() * 180, 126 + rnd() * 48, 3, 2, rnd() > 0.4 ? '#f0e8d8' : '#c8a868');
	const sheet = L().line('M96 40Q134 52 186 40', 1, '#fff8e8').fill('M106 44Q142 52 180 43L181 72Q142 80 107 73Z', (x, y) => ramp(['#ffffff', '#f0ece8', '#b8b4c0'], (y - 44) / 36 + (x % 13 < 2 ? 0.2 : 0), x, y)).text('HELLO', 115, 54, '#c8283a', 3).edge('#3a3040');
	// The club: tiles, red light, wet floor.
	bg.fill(`M${M} 0L320 0L320 180L${M} 180Z`, (x, y) => ramp(['#f05a5a', '#a82440', '#641638', '#340e2a', '#18081a'], dist(x, y, 262, 40) / 150 + (x % 12 < 1 || y % 12 < 1 ? 0.14 : 0), x, y)).fill(`M${M} 132L320 132L320 180L${M} 180Z`, (x, y) => ramp(['#e83a4a', '#8a1a34', '#3c0e26'], (y - 132) / 48 + (Math.sin(x * 0.18 + y * 0.9) > 0.6 ? -0.25 : 0), x, y)).rect(M - 3, 0, 7, H, across(['#8a7c88', '#2a1c2c'], M - 3, M + 4));
	bg.line('M194 14L320 14', 3, '#8a94a4').line('M194 13L320 13', 1, '#e0e8f0'); for (const x of [212, 246, 280, 308]) bg.rect(x - 1, 15, 3, 5, '#a8b0bc').fill(`M${x - 5} 24L${x} 19L${x + 6} 24Z`, '#d8e0e8');
	for (const [x, h] of [[204, 28], [218, 34], [296, 32], [311, 27]]) bg.oval(x, 122 - h, 5, 6, '#200a1c').fill(`M${x - 8} 134L${x - 6} ${132 - h}L${x + 7} ${132 - h}L${x + 9} 134Z`, '#200a1c').line(`M${x - 5} ${134 - h}L${x - 9} ${112 - h}M${x + 6} ${134 - h}L${x + 11} ${116 - h}`, 3, '#200a1c');
	// He wakes up, and everybody is gone.
	const man = L(); person(man, 64, 84, { top: ['#d8f4ec', '#94c8c0', '#5a8a90'], legs: SKIN, shoes: '#8a523d', sleeve: SKIN, left: [[-18, 34], [-17, 50]], right: [[18, 34], [17, 50]] }); face(man, 64, 84, { brow: '#3a2820' }); man.fill('M55 82Q53 69 64 69Q76 69 73 82L71 76Q64 73 57 77Z', '#4a3228').line('M58 91Q64 96 70 91', 1, '#a87a60').line('M44 132L48 142L42 144', 1, '#c8c8d0').rect(36, 142, 12, 14, '#fff4e0').rect(38, 145, 8, 1, '#5a4a50').rect(38, 148, 6, 1, '#5a4a50').edge('#1c1824');
	const gown = L().fill('M51 101Q64 94 77 101L84 112L77 118L80 147L48 147L51 118L44 112Z', (x, y) => ((x % 7 === 2 && y % 7 === 2) ? '#3a7a90' : ramp(['#e8fff8', '#a8dcd0', '#64a0a0'], (x - 44) / 42, x, y))).line('M58 99L64 106L70 99', 1, '#4a8088').line('M64 122L64 146', 1, '#7ab4b0').edge('#1c2830');
	// He walks by day.
	const D = ['#c08a68', '#8a5a42', '#5a382c', '#3a2420'];
	const day = L(); person(day, 252, 82, { top: ['#4a4a5c', '#22222e', '#0c0c14'], legs: ['#3c3c4c', '#1c1c26', '#0a0a10'], shoes: '#0a0a10', skin: D, left: [[-22, 26], [-24, 12]], right: [[20, 32], [12, 42]] }).fill('M239 100L232 156L244 152L247 104ZM265 100L274 156L261 152L257 104Z', across(['#5a4a5c', '#241c2a', '#0c0a12'], 232, 274)).fill('M243 100L261 100L258 124L246 124Z', across(['#5a5a6c', '#2a2a38'], 243, 262)).rect(240, 126, 25, 4, '#8a94a4').rect(250, 125, 5, 6, '#e8f0f8'); face(day, 252, 82, { skin: D, mouth: '#4a2420', brow: '#1a1010' }); day.fill('M243 76Q242 69 252 69Q263 69 261 76L258 72L246 72Z', '#14101a').rect(243, 79, 8, 5, '#08080e').rect(254, 79, 8, 5, '#08080e').rect(250, 80, 5, 1, '#08080e').rect(245, 80, 2, 1, '#ff8a8a').rect(256, 80, 2, 1, '#ff8a8a').line('M247 92L250 93M257 92L254 93', 1, '#1a1010').edge('#08060c');
	const sword = L().line('M228 94L212 34', 4, across(['#ffffff', '#c8d8e8', '#7a8ca4'], 211, 230)).line('M213 36L227 90', 1, '#ffffff').line('M221 96L236 91', 3, '#8a94a4').line('M229 96L233 108', 4, '#2a2430').rect(231, 107, 5, 4, '#c8d0dc').edge('#0c0a14');
	const tap = L().rect(290, 112, 8, 68, across(['#c8d0dc', '#6a7488', '#343c50'], 290, 298)).oval(294, 128, 15, 15, across(['#ffd8c8', '#f04a3e', '#a01c30'], 279, 309)).oval(294, 128, 10, 10, '#641638').line('M294 114L294 142M280 128L308 128', 3, across(['#f04a3e', '#a01c30'], 280, 308)).oval(294, 128, 4, 4, '#ffe0d0').edge('#10060e').edge('#ffb8a8');
	return {
		start: 0.45, bg,
		layers: [{ l: sheet, o: 2 }, { l: man }, { l: gown, o: 1 }, { l: day }, { l: sword, o: 0 }, { l: tap, o: 3 }],
		anim(g, t) {
			for (let i = 0; i < 36; i++) { const p = (t * 0.7 + i * 0.137) % 1, x = [212, 246, 280, 308][i % 4] + Math.round(((i % 9) - 4) * p * 5); if (x < 195 || (x > 236 && x < 268 && p > 0.3)) continue; g.fillStyle = i % 3 ? '#d81c34' : '#ff5a5a'; g.fillRect(x, Math.round(25 + p * 118), 1, 3); }
			for (let i = 0; i < 5; i++) { const p = (t * 0.09 + i * 0.2) % 1; g.fillStyle = '#fff8e8'; g.fillRect(Math.round(p * 186), Math.round(112 + ((i * 23) % 34) - Math.abs(Math.sin(t * 1.8 + i)) * 12), 3, 2); }
			for (let i = 0; i < 3; i++) { const x = 176 - ((t * 5 + i * 26) % 170), y = 18 + i * 5; g.fillStyle = '#4a4458'; g.fillRect(Math.round(x), y, 2, 1); g.fillRect(Math.round(x) - 2, y - (Math.sin(t * 7 + i) > 0 ? 1 : -1), 2, 1); g.fillRect(Math.round(x) + 2, y - (Math.sin(t * 7 + i) > 0 ? 1 : -1), 2, 1); }
		},
	};
}

export default { '7A': kitchen, '7B': hotel, '7C': wood, '7D': city };
