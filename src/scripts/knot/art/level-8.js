import { W, H, L, BAYER, SKIN, across, dist, down, face, person, ramp, random, round } from '../pixel.js';

/** 8A. A library at night, and under it a cell made of glass. */
function library() {
	const bg = L(), rnd = random(157), FL = 136;
	// Left: shelves and green lamps. Rain on the window.
	bg.rect(0, 0, 176, FL, (x, y) => ramp(['#8a7a54', '#5e5440', '#3c3a34', '#24262a', '#14181e'], dist(x, y, 92, 92) / 150, x, y));
	for (const [x, w] of [[2, 46], [122, 50]]) { bg.rect(x, 8, w, FL - 8, across(['#6a4a34', '#46322a', '#2a2022'], x, x + w)); for (let r = 0; r < 6; r++) { const y = 12 + r * 20; bg.rect(x + 3, y, w - 6, 17, '#1a1618'); let i = x + 4; while (i < x + w - 6) { const bw = 3 + Math.floor(rnd() * 3), h = 11 + Math.floor(rnd() * 5); bg.rect(i, y + 17 - h, bw, h, ['#7a3a34', '#3a5a54', '#8a7444', '#4a4460', '#6a5a4a'][Math.floor(rnd() * 5)]).rect(i, y + 20 - h, bw, 1, '#c8a868'); i += bw + (rnd() > 0.8 ? 3 : 0); } } }
	bg.rect(58, 10, 54, 66, '#3a3230').rect(61, 13, 48, 60, down(['#1c2a40', '#3a4c60', '#5a6a70'], 13, 73)).rect(84, 13, 2, 60, '#3a3230').rect(61, 40, 48, 2, '#3a3230');
	// Right: old brick, and the glass.
	bg.rect(172, 0, 148, FL, (x, y) => { const m = y % 10 === 0 || (x + (Math.floor(y / 10) & 1) * 10) % 20 === 0; return ramp(['#9a8a7c', '#6a5c5a', '#443c44', '#28262e', '#16161c'], dist(x, y, 248, 40) / 130 + (m ? 0.16 : 0), x, y); });
	bg.rect(0, FL, W, H - FL, (x, y) => ramp(['#a08058', '#6c5644', '#443a38', '#242228'], dist(x, (y - FL) * 2, 100, 0) / 220 + ((x + (y - FL) * 2) % 34 < 1 ? 0.2 : 0), x, y));
	bg.rect(198, 14, 112, 152, (x, y) => ramp(['#e8f4f0', '#b0c8c8', '#7a949c', '#4c626e'], dist(x, y, 250, 30) / 130, x, y)).rect(272, 116, 38, 8, '#8a98a0').rect(272, 124, 38, 4, '#4c626e').rect(198, 138, 112, 28, (x, y) => ramp(['#d8e4e4', '#94a8ae', '#5e727c'], (y - 138) / 28, x, y)).rect(284, 36, 20, 26, '#fff4dc').line('M286 58L292 46L297 52L302 40', 1, '#6a5a4a');
	// The doctor, standing very still, in the exact middle of his cell.
	const doc = L(); person(doc, 252, 78, { top: ['#f8fcff', '#c0d0dc', '#8094a4'], legs: ['#e8f0f4', '#a8b8c4', '#6a7e8e'], shoes: '#e8e8f0', left: [[-17, 34], [-13, 50]], right: [[17, 34], [13, 50]] }); face(doc, 252, 78, { brow: '#4a4040', mouth: '#a8504a' }); doc.fill('M243 74Q242 64 252 64Q263 64 261 74L258 70Q252 67 245 71Z', '#6a5e58').rect(248, 77, 2, 2, '#2a4a5a').rect(255, 77, 2, 2, '#2a4a5a').edge('#1c2630');
	const glass = L(); for (const x of [196, 310]) glass.rect(x, 12, 4, 156, across(['#a8b4bc', '#5a6872'], x, x + 4)); glass.rect(196, 10, 118, 4, '#8a98a4').rect(196, 165, 118, 4, '#6a7882').line('M212 60L226 20M220 74L240 18M288 122L302 84', 1, '#ffffff'); for (let i = 0; i < 7; i++) glass.oval(224 + i * 9, 116, 1.6, 1.6, '#28343c');
	// The old detective, hat and all.
	const cop = L(); person(cop, 92, 82, { top: ['#a08868', '#6e5a48', '#403632'], legs: ['#5a5450', '#3c3838', '#242226'], skin: ['#c08a68', '#8a5a42', '#5a382c', '#3a2420'], left: [[-20, 30], [-10, 38]], right: [[21, 30], [22, 14]] }).fill('M79 99Q92 92 105 99L109 142L98 144L92 104L86 144L75 142Z', across(['#b89c78', '#7a644e', '#443832'], 75, 110)).fill('M86 95L98 95L93 116Z', '#f0e8d8').line('M92 98L93 114', 2, '#8a3a34'); face(cop, 92, 82, { skin: ['#c08a68', '#8a5a42', '#5a382c', '#3a2420'], brow: '#8a8078', mouth: '#4a2820' });
	cop.fill('M74 73Q92 64 110 73Q92 79 74 73Z', across(['#7a6a58', '#342c2c'], 74, 110)).fill('M82 71Q82 57 92 58Q103 57 102 71Z', across(['#9a8468', '#4a3e38'], 81, 103)).rect(82, 68, 20, 3, '#1e1a1c').line('M88 90Q92 88 97 90', 1, '#b0a8a0').edge('#0e0e12');
	// A desk with a lamp.
	const desk = L().rect(2, 128, 74, 6, down(['#c08a58', '#6a4a38'], 128, 134)).rect(8, 134, 62, 46, across(['#7a5640', '#3c2c2a'], 8, 70)).rect(16, 118, 14, 10, '#3a5a54').rect(14, 114, 18, 4, '#8a7444').edge('#120e10').rect(39, 104, 2, 24, '#d8b050').rect(33, 126, 14, 2, '#d8b050').fill('M28 104L52 104L47 95L33 95Z', across(['#9af0b0', '#2c9a68', '#14503c'], 28, 52));
	const card = L().fill('M108 88L133 84L136 101L111 105Z', across(['#fffbe8', '#e8d8b0', '#b89c74'], 108, 136)).line('M112 91L130 88', 1, '#c83a3a').line('M113 95L128 93M113 98L131 95M114 101L124 99', 1, '#5a5a6a').edge('#14100e').edge('#ffe8a8');
	const box = L().fill('M96 152L112 143L154 146L150 156Z', '#e0b078').fill('M96 152L150 156L149 179L98 176Z', across(['#d8a468', '#a87848', '#6e4c34'], 96, 152)).fill('M150 156L154 146L155 168L149 179Z', '#5a3e2e').line('M122 146L122 178', 3, '#f0d8a8').line('M97 163L149 167', 1, '#fff4d0').edge('#140e0c');
	const file = L().fill('M170 160L214 152L224 168L180 177Z', across(['#f0d898', '#c8a058', '#8a6a3c'], 170, 224)).fill('M176 158L209 152L212 157L179 164Z', '#ffffff').rect(192, 161, 12, 9, '#6a7a88').oval(198, 165, 3, 3.4, '#e8c8a8').line('M182 170L190 168M183 173L188 172', 1, '#8a3a34').edge('#14100e');
	const cocoon = L().line('M284 130L284 142', 1, '#d8d0b8').fill('M276 146Q276 138 284 138Q293 138 293 148Q292 166 284 172Q276 164 276 146Z', (x, y) => ramp(['#d8a860', '#94683c', '#583c2c', '#2e2224'], (x - 275) / 18 + (y % 5 < 1 ? 0.22 : 0), x, y)).fill('M284 154Q270 142 260 150Q262 162 276 160Q266 168 272 174Q282 172 284 162Q287 172 298 174Q302 166 292 160Q306 162 308 150Q298 142 284 154Z', (x, y) => ramp(['#e8c890', '#a87c50', '#5a4030'], Math.abs(x - 284) / 26 + ((x * 3 + y * 5) % 7 < 2 ? 0.18 : 0), x, y)).oval(284, 157, 3, 7, '#4a3428').rect(282, 154, 1, 1, '#fff0c8').rect(285, 154, 1, 1, '#fff0c8').edge('#0e0c0e');
	return {
		start: 0.45, bg,
		layers: [{ l: doc }, { l: glass }, { l: cop }, { l: card, o: 0 }, { l: desk }, { l: box, o: 3 }, { l: file, o: 1 }, { l: cocoon, o: 2, dy: (t) => (Math.sin(t * 1.7) > 0.6 ? 1 : 0) }],
		anim(g, t) {
			g.fillStyle = '#a8bcc8'; for (let i = 0; i < 22; i++) { const p = (t * 0.9 + i * 0.37) % 1, x = 62 + ((i * 13) % 46), y = Math.round(13 + p * 57); if (x > 81 && x < 88) continue; g.fillRect(x, y, 1, 3); }
			g.fillStyle = '#e8ffd0'; for (let i = 0; i < 7; i++) { const p = (i * 0.618 + t * 0.06) % 1; g.fillRect(Math.round(30 + ((i * 9) % 22) + Math.sin(t + i) * 2), Math.round(106 + p * 18), 1, 1); }
		},
	};
}

/** 8B. A child's tent, in a room with a hole in the roof. */
function tent() {
	const bg = L(), rnd = random(163), FL = 132;
	bg.rect(0, 0, W, FL, (x, y) => ramp(['#8a90b8', '#626894', '#444a72', '#2c3052', '#1a1c36'], dist(x, y, 226, 40) / 230 + ((x % 22 < 11) ? 0.05 : 0) + (x % 22 === 5 && y % 18 === 9 ? -0.2 : 0), x, y));
	bg.rect(0, FL, W, H - FL, (x, y) => ramp(['#a88a88', '#6e5a6c', '#443a54', '#28243a'], dist(x, (y - FL) * 2, 210, 6) / 240 + ((y - FL) % 10 === 0 ? 0.16 : 0), x, y));
	// The roof is open. The sky looks wrong.
	bg.fill('M176 0L296 0L290 14L298 28L276 38L262 34L246 46L228 38L206 42L198 28L180 22Z', (x, y) => ramp(['#fff0f8', '#b8a0e0', '#5a5ab0', '#262a68'], dist(x, y, 244, 6) / 60 + Math.sin(dist(x, y, 244, 6) * 0.35) * 0.12, x, y)).line('M176 0L180 22L198 28L206 42L228 38L246 46L262 34L276 38L298 28L290 14L296 0', 3, '#d8c0a8').line('M180 22L170 30M206 42L200 54M246 46L250 58M276 38L286 48', 1, '#1a1c36');
	bg.fill('M196 42L276 38L308 180L170 180Z', (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] > 0.5 + y / 420 ? '#c8c0f0' : null));
	const engine = L().fill('M212 22L262 6L278 44L230 64Z', (x, y) => ramp(['#ffffff', '#c8ccd8', '#7a8098', '#40445c'], (y - 6 - (x - 212) * -0.36) / 58, x, y)).oval(272, 24, 11, 22, across(['#e8ecf4', '#8a90a8', '#4a4e68'], 261, 284)).oval(273, 24, 8, 18, '#181a2c'); for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; engine.line(`M273 24L${273 + Math.cos(a) * 7} ${24 + Math.sin(a) * 16}`, 1, '#8a90a8'); } engine.oval(273, 24, 2.6, 4, '#f0e8d8').line('M222 30L236 62M240 14L254 54', 1, '#4a4e68').fill('M212 22L204 30L212 56L230 64Z', '#383c54').line('M206 36L196 32M210 50L200 54', 2, '#ff9a4a').edge('#0e1020');
	// Two rooms, two doors.
	bg.rect(4, 32, 46, 104, '#e8d8c8').rect(8, 36, 38, 100, across(['#d8c4b8', '#a89098', '#6e6078'], 8, 46)); for (const y of [44, 88]) bg.line(`M14 ${y}L40 ${y}L40 ${y + 34}L14 ${y + 34}Z`, 1, '#7a6a80');
	const knob = L().rect(34, 74, 12, 22, across(['#f0d890', '#a8803c'], 34, 46)).oval(40, 82, 6.6, 6.6, round(['#ffc8c0', '#f03a40', '#b01430', '#5a0c24'], 38, 79, 10)).rect(39, 91, 2, 3, '#1c1018').edge('#140c14');
	// The tent, red and warm, with a torch inside.
	bg.oval(100, 158, 58, 8, '#28243a');
	const red = L().fill('M100 50L48 158L152 158Z', (x, y) => ramp(['#ffa07a', '#e8483e', '#a82036', '#5e1630'], dist(x, y, 100, 128) / 84 + ((x * 0.7 + y) % 13 < 1 ? 0.12 : 0), x, y)).fill('M100 66L80 158L122 158Z', (x, y) => ramp(['#fff4b8', '#ffc868', '#d87a3c', '#7a3034'], dist(x, y, 101, 136) / 74, x, y)).line('M100 50L92 40M100 50L108 40', 2, '#e8c890').fill('M100 60L78 158L66 158Z', '#c8303a').fill('M100 60L124 158L136 158Z', '#8a1c30').edge('#1c0c18');
	const boy = L().fill('M86 158Q86 136 100 134Q116 136 116 158Z', across(['#5a7ab8', '#38508a', '#223058'], 86, 116)).oval(91, 151, 3, 3, SKIN[0]).oval(111, 151, 3, 3, SKIN[1]); face(boy, 101, 122, { brow: '#8a6038' }); boy.fill('M92 120Q90 108 101 108Q113 108 110 120L106 114L97 113Z', '#b88a50').rect(97, 120, 4, 3, '#ffffff').rect(104, 120, 4, 3, '#ffffff').rect(98, 121, 2, 2, '#2a4a6a').rect(105, 121, 2, 2, '#2a4a6a').edge('#2a1418');
	// Little statues, all in a row.
	const saints = L(); for (const [x, c] of [[64, '#e8d8b0'], [74, '#a8c0d8'], [134, '#d8b8b0']]) saints.fill(`M${x - 4} 168L${x - 3} 154L${x + 3} 154L${x + 4} 168Z`, c).oval(x, 151, 2.4, 2.8, '#f0d0b0').rect(x - 5, 168, 10, 2, '#8a7a78'); saints.edge('#1c1624');
	const ring = L().line('M170 161m-10 0a10 7 0 1 0 20 0a10 7 0 1 0 -20 0', 3, across(['#fffbd0', '#ffd84a', '#c88a1e', '#7a4a10'], 158, 182)).line('M163 157Q169 153 176 156', 1, '#ffffff').edge('#1c1218').edge('#ffe8a0');
	// The teenager, half in a skeleton suit.
	const teen = L(); person(teen, 208, 84, { top: ['#5a5c78', '#34364e', '#1c1c2e'], legs: ['#4c4e68', '#2c2e44', '#181828'] }).line('M208 102L208 126M200 106L216 106M199 112L217 112M200 118L216 118', 2, '#e8ecf4').line('M202 134L200 158M214 134L216 158', 2, '#e8ecf4').fill('M197 98Q208 90 219 98L214 104L202 104Z', '#8a90a8'); face(teen, 208, 84, { brow: '#2a1c1c' }); teen.fill('M198 84Q195 70 208 70Q222 70 218 84L215 77Q209 74 205 78Q201 76 198 84Z', '#2e2224').rect(203, 82, 4, 1, '#2a1c1c').edge('#0e0c16');
	// The rabbit who isn't one.
	const suit = L().fill('M250 176L248 128Q250 112 266 110Q284 110 288 126L290 176Z', (x, y) => ramp(['#a8a4b0', '#706c7e', '#444254', '#262436'], (x - 246) / 46 + ((x * 5 + y * 3) % 7 < 2 ? 0.16 : 0), x, y)).edge('#0c0a14');
	const mask = L().line('M260 88Q250 70 242 48Q240 42 246 46Q258 62 266 84M276 86Q284 70 296 56Q300 50 300 58Q294 76 282 90', 6, across(['#d8d8e0', '#8a8898', '#4c4a5e'], 240, 302)).fill('M252 94Q252 80 268 80Q286 80 286 96Q286 112 269 118Q253 112 252 94Z', across(['#f0f0f4', '#b0aebc', '#66647a', '#3c3a50'], 251, 288)).oval(261, 95, 4.4, 4, '#f8fcff').oval(277, 95, 4.4, 4, '#f8fcff').rect(260, 94, 2, 2, '#14101c').rect(276, 94, 2, 2, '#14101c').line('M255 89L263 91M284 89L275 91', 1, '#2a2838').fill('M259 105Q269 109 280 104L276 113Q269 116 262 112Z', '#1c1a28'); for (let i = 0; i < 6; i++) mask.rect(261 + i * 3, 105 + (i > 0 && i < 5 ? 1 : 0), 2, 4, '#f0f0f0'); mask.edge('#0c0a14');
	return {
		start: 0.55, bg,
		layers: [{ l: engine, o: 3, dy: (t) => Math.round(Math.sin(t * 0.8) * 2) }, { l: knob, o: 1 }, { l: red }, { l: boy }, { l: saints }, { l: teen }, { l: suit }, { l: mask, o: 2 }, { l: ring, o: 0 }],
		anim(g, t) {
			g.fillStyle = '#ffffff'; for (let i = 0; i < 12; i++) { const p = (t * 0.1 + i * 0.29) % 1; g.fillRect(Math.round(218 + ((i * 23) % 56) + Math.sin(t + i) * 5), Math.round(66 + p * 100), 1, 1); }
			// Cold breath.
			for (let i = 0; i < 3; i++) { const p = (t * 0.35 + i * 0.33) % 1; if (p < 0.6) { g.fillStyle = '#e8f0ff'; g.fillRect(Math.round(110 + p * 16), Math.round(128 - p * 6), 2, 1); } }
		},
	};
}

/** 8C. A police line-up, in front of the vault. */
function lineup() {
	const bg = L(), FL = 138;
	bg.rect(0, 0, W, FL, (x, y) => ramp(['#f0ecd8', '#c0bca8', '#8a8880', '#5a5a60'], dist(x, y, 116, 40) / 230, x, y));
	for (let i = 0; i < 9; i++) { const y = 26 + i * 12; bg.rect(0, y, 216, i % 2 ? 1 : 2, i % 2 ? '#8a94a0' : '#4a5a70'); if (i % 2 === 0) bg.text(['6-6', '6-0', '5-6', '5-0', '4-6'][i / 2], 4, y - 7, '#4a5a70'); }
	bg.rect(0, FL, W, H - FL, (x, y) => ramp(['#8a7a88', '#5a4e64', '#342e44'], (y - FL) / 42 + Math.abs(x - 130) / 400, x, y));
	// The vault, and a casino's worth of lights.
	bg.rect(212, 0, 108, FL, across(['#6a2c3c', '#4a1c34', '#2a1024'], 212, 320)); for (let i = 0; i < 9; i++) bg.oval(220 + i * 12, 7, 2.4, 2.4, '#ffe890');
	bg.oval(268, 74, 50, 52, across(['#d8dce4', '#8a90a0', '#4a4e60'], 218, 320)).oval(268, 74, 43, 45, '#2c3040').oval(268, 74, 40, 42, (x, y) => ramp(['#f4f8ff', '#b8c0d0', '#78809a', '#424862'], dist(x, y, 252, 54) / 76, x, y)); for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; bg.oval(268 + Math.cos(a) * 34, 74 + Math.sin(a) * 36, 2.6, 2.6, '#4a5068'); }
	bg.oval(268, 74, 13, 13, '#4a5068').line('M268 56L268 92M250 74L286 74M255 61L281 87M281 61L255 87', 3, across(['#ffe890', '#c08a2e'], 250, 288)).oval(268, 74, 5, 5, '#ffe890');
	// Five men who have never met.
	const men = L(); const S2 = ['#c08a68', '#8a5a42', '#5a382c', '#3a2420'];
	[[34, 62, ['#5a6a8a', '#36425e', '#202840'], SKIN, '#6a4a34', 0], [70, 72, ['#d8d0c0', '#a09484', '#6a6058'], S2, '#1c1418', 1], [106, 58, ['#4a4a54', '#2a2a34', '#16161e'], SKIN, '#2a201e', 2], [142, 66, ['#a83a44', '#6e2434', '#401828'], SKIN, '#3a2822', 3], [178, 80, ['#8a8878', '#5e5c54', '#383838'], SKIN, '#7a5a44', 4]].forEach(([x, y, top, skin, hair, k]) => {
		person(men, x, y, { top, legs: ['#5a5868', '#383644', '#201e2a'], skin, w: 12, left: [[-15, 36], [-13, 52]], right: [[15, 36], [13, 52]] }); face(men, x, y, { skin, brow: hair });
		if (k === 1) men.fill(`M${x - 9} ${y - 3}Q${x - 9} ${y - 13} ${x} ${y - 13}Q${x + 9} ${y - 13} ${x + 9} ${y - 3}L${x + 6} ${y - 7}L${x - 6} ${y - 7}Z`, hair); else if (k === 3) men.fill(`M${x - 9} ${y + 2}Q${x - 11} ${y - 14} ${x} ${y - 14}Q${x + 11} ${y - 14} ${x + 9} ${y + 2}L${x + 6} ${y - 7}Q${x} ${y - 9} ${x - 6} ${y - 5}Z`, hair).rect(x - 2, y + 11, 6, 2, hair); else if (k === 4) men.fill(`M${x - 9} ${y - 2}Q${x - 9} ${y - 12} ${x} ${y - 12}Q${x + 9} ${y - 12} ${x + 9} ${y - 2}L${x + 7} ${y - 7}L${x - 5} ${y - 9}Z`, hair); else men.fill(`M${x - 9} ${y - 2}Q${x - 10} ${y - 14} ${x + 1} ${y - 13}Q${x + 11} ${y - 13} ${x + 9} ${y - 1}L${x + 6} ${y - 8}L${x - 5} ${y - 7}Z`, hair);
		if (k === 2) men.rect(x - 6, y + 10, 12, 2, hair);
	}); men.edge('#14121a');
	// The one in the good suit is not in the line-up.
	const boss = L(); person(boss, 236, 82, { top: ['#5c5c74', '#33334a', '#1a1a2a'], legs: ['#50506a', '#2c2c42', '#181828'], left: [[-20, 32], [-12, 43]], right: [[20, 30], [6, 34]] }).fill('M229 97L243 97L236 122Z', '#ffffff').line('M230 100L236 122L242 100', 1, '#1a1a2a'); face(boss, 236, 82, { brow: '#4a4448', mouth: '#a05a50' }); boss.fill('M227 80Q226 68 236 68Q247 68 245 80L243 74Q236 71 229 75Z', across(['#a8a4a4', '#6a6468'], 226, 246)).line('M233 90L240 89', 1, '#a05a50').edge('#100e18');
	const board = L().rect(284, 86, 34, 44, across(['#d8a468', '#9a6c44'], 284, 318)).rect(287, 89, 28, 38, '#c89058').rect(289, 91, 10, 8, '#fffbe8').rect(302, 90, 11, 12, '#a8d8f0').rect(290, 103, 12, 9, '#ffe890').rect(305, 106, 8, 7, '#ffb8b0').rect(289, 116, 9, 8, '#ffffff').rect(301, 117, 12, 8, '#c8f0b0'); for (const [x, y] of [[293, 91], [307, 90], [296, 103], [308, 106], [293, 116], [306, 117]]) board.rect(x, y, 2, 2, '#d8283c'); board.edge('#1c1216');
	const table = L().fill('M88 154Q150 132 236 154L228 178L98 178Z', (x, y) => ramp(['#5ad88a', '#2a9a5e', '#186844', '#0e4030'], dist(x, y, 150, 150) / 80, x, y)).line('M88 154Q150 132 236 154', 5, across(['#c88a50', '#6a3e2a'], 88, 236)).line('M118 166Q156 156 206 166', 1, '#ffe890'); for (const [x, y, c] of [[128, 152, '#1c1828'], [140, 150, '#d8283c'], [178, 151, '#d8283c']]) table.fill(`M${x} ${y}L${x + 9} ${y - 1}L${x + 10} ${y + 11}L${x + 1} ${y + 12}Z`, '#ffffff').rect(x + 3, y + 3, 4, 5, c); for (const [x, c] of [[198, '#d8283c'], [207, '#2a5ac8']]) for (let i = 0; i < 4; i++) table.oval(x, 164 - i * 3, 5, 2.4, i % 2 ? '#ffffff' : c); table.edge('#0e1014');
	const mug = L().fill('M30 146L54 146L52 170Q42 174 32 170Z', across(['#ffffff', '#e8e4e0', '#a8a4b0'], 30, 54)).line('M54 151Q64 150 62 158Q60 165 52 164', 3, '#d8d4d8').oval(42, 146, 12, 3.4, '#f0ece8').oval(42, 146, 10, 2.4, '#4a2c20').line('M36 158L48 158M37 161L46 161', 1, '#a83a44').edge('#14121a').edge('#fff4c8');
	const tape = L().fill('M254 150L306 146L312 172L260 178Z', across(['#5a5a70', '#2e2e40', '#181824'], 254, 312)).fill('M262 155L300 152L304 168L266 172Z', '#0e2030').oval(283, 161, 8, 8, '#5a90a8').line('M283 154L283 168M276 161L290 161', 1, '#c8f0ff').rect(265, 156, 3, 3, '#ff3a3a').text('REC', 290, 154, '#e8f8ff').edge('#0c0c14').edge('#a8d8e8');
	return {
		start: 0.45, bg,
		layers: [{ l: men }, { l: boss }, { l: board, o: 2 }, { l: table, o: 3 }, { l: mug, o: 0 }, { l: tape, o: 1 }],
		anim(g, t) {
			const n = Math.floor(t * 3) % 3; for (let i = 0; i < 9; i++) if (i % 3 === n) { g.fillStyle = '#ff8a5a'; g.fillRect(219 + i * 12, 6, 3, 3); }
			for (let i = 0; i < 4; i++) { const p = (t * 0.35 + i * 0.25) % 1; g.fillStyle = p < 0.5 ? '#ffffff' : '#c8c4c0'; g.fillRect(Math.round(41 + Math.sin(t * 2 + i * 2) * 3), Math.round(141 - p * 13), 1, 2); }
			if (Math.sin(t * 4) < 0) { g.fillStyle = '#7a1c24'; g.fillRect(265, 156, 3, 3); }
		},
	};
}

/** 8D. A stage full of lightbulbs. A man who can't remember is standing on it. */
function stage() {
	const bg = L(), rnd = random(167), FL = 134;
	bg.rect(0, 0, W, FL, (x, y) => ramp(['#c89a68', '#7e5e58', '#4a3c50', '#2a2440', '#14122a'], dist(x, y, 190, 100) / 200, x, y));
	bg.rect(0, FL, W, H - FL, (x, y) => ramp(['#f0c078', '#a87850', '#644844', '#30263a'], dist(x, (y - FL) * 2.4, 190, 0) / 200 + ((x + (x - 160) * (y - FL) * 0.02) % 20 < 1 ? 0.18 : 0), x, y));
	// The machine, and its lightning.
	bg.rect(176, 20, 34, 114, across(['#b08a6a', '#5e4a50', '#322a40'], 176, 210)); for (let y = 24; y < 130; y += 6) bg.rect(174, y, 38, 3, across(['#ffc890', '#b0683c', '#5e342c'], 174, 212)); bg.oval(193, 16, 24, 10, across(['#f0f4ff', '#a8a8c0', '#5a5878'], 169, 217)).oval(193, 13, 12, 3, '#ffffff');
	const drape = (x, w) => bg.fill(`M${x} 0L${x + w} 0Q${x + w - 4} 70 ${x + w} 146L${x} 146Z`, (i, j) => ramp(['#f05a5a', '#a82440', '#641630', '#340e24'], Math.abs(Math.sin((i - x) * 0.34)) * 0.7 + j / 420, i, j)); drape(0, 34); drape(290, 30); bg.fill('M0 0L320 0L320 12Q300 24 280 12Q260 24 240 12Q220 24 200 12Q180 24 160 12Q140 24 120 12Q100 24 80 12Q60 24 40 12Q20 24 0 12Z', down(['#c8304a', '#5e1430'], 0, 24)).line('M0 13Q20 25 40 13Q60 25 80 13Q100 25 120 13Q140 25 160 13Q180 25 200 13Q220 25 240 13Q260 25 280 13Q300 25 320 13', 1, '#ffd24a');
	// Photos pinned to a string.
	bg.line('M36 40Q90 56 170 38', 1, '#e8dcc0'); for (const [x, y, c] of [[50, 44, '#8a9a9a'], [76, 49, '#b08a70'], [104, 50, '#7a8a6a'], [132, 47, '#9a7a8a']]) bg.rect(x, y, 16, 19, '#fff8e8').rect(x + 2, y + 2, 12, 11, c).rect(x + 5, y + 5, 5, 7, '#4a4048').rect(x + 7, y - 2, 2, 4, '#d8a868');
	// He wrote it down, so that he would know.
	const man = L(); person(man, 92, 84, { top: ['#f0e8d0', '#c0b094', '#8a7a68'], legs: ['#8a8478', '#5c5850', '#383638'], shoes: '#6a4a38', left: [[-20, 30], [-11, 40]], right: [[21, 28], [30, 18]] }).fill('M79 100Q86 94 88 98L87 134L78 134Z', '#6a7a94').fill('M105 100Q98 94 96 98L97 134L106 134Z', '#44526c').rect(88, 104, 7, 1, '#4a5a70').rect(88, 108, 8, 1, '#4a5a70').rect(89, 112, 6, 1, '#4a5a70'); face(man, 92, 84, { brow: '#a8803c' }); man.fill('M83 82L82 72L86 76L87 69L91 73L94 68L97 73L102 71L101 82L98 77L86 77Z', '#f0d070').edge('#16121c');
	const photo = L().fill('M118 82L141 78L146 105L123 109Z', across(['#ffffff', '#f0e8d8', '#c0b4b0'], 118, 146)).fill('M121 85L139 82L142 97L124 100Z', (x, y) => ramp(['#fff8e8', '#e8d8b8', '#a89c88', '#6a7a78'], (y - 80) / 24, x, y)).fill('M129 98Q128 88 132 87Q136 88 136 97Z', '#c8b8a0').line('M126 105L140 102', 1, '#4a4a60').edge('#16121c').edge('#ffe8b0');
	// Two magicians. Or one. Or more.
	const mage = L(); person(mage, 236, 82, { top: ['#5a5470', '#302c44', '#181626'], legs: ['#4a4660', '#28243a', '#141222'], left: [[-24, 24], [-34, 20]], right: [[22, 22], [26, 6]] }).fill('M229 97L243 97L238 126L234 126Z', '#ffffff').rect(232, 98, 8, 3, '#1a1626').fill('M224 128L220 152L230 140ZM248 128L252 152L242 140Z', '#1f1c30'); face(mage, 236, 82, { brow: '#2a1c1c' }); mage.fill('M227 80Q226 67 236 67Q247 67 245 80L243 74L236 72L229 75Z', '#2e2024').line('M231 91Q236 89 242 91', 1, '#2e2024').edge('#0e0c18');
	const ball = L().oval(196, 98, 8, 8, round(['#ffd0c0', '#f0483e', '#b01c34', '#5e1028'], 193, 94, 13)).line('M189 96Q196 101 203 95', 1, '#ffb0a0').edge('#1c0c18').edge('#ffd0a0');
	const tank = L().rect(262, 46, 44, 116, (x, y) => ramp(['#c8f8f0', '#5ac0c8', '#2a7e98', '#1a4c70'], (x - 262) / 60 + (y - 46) / 300, x, y)).rect(258, 38, 52, 9, across(['#f0c880', '#a87440', '#5e3c34'], 258, 310)).rect(258, 160, 52, 14, across(['#f0c880', '#a87440', '#5e3c34'], 258, 310)); for (const x of [260, 304]) tank.rect(x, 46, 4, 114, across(['#ffe0a0', '#94643c'], x, x + 4)); tank.rect(278, 30, 12, 10, '#ffd24a').line('M280 31Q280 24 284 24Q288 24 288 31', 2, '#c8c8d8').rect(283, 34, 2, 4, '#2a1c20').line('M270 60L270 110M274 56L274 78', 1, '#ffffff').edge('#101428');
	// Hats on the floor. All the same hat.
	const pile = L(); const hat = (l, x, y, k = 1) => l.oval(x, y, 15 * k, 4 * k, across(['#5c5874', '#1c1a2c'], x - 15 * k, x + 15 * k)).fill(`M${x - 9 * k} ${y - 1}L${x - 10 * k} ${y - 17 * k}Q${x} ${y - 20 * k} ${x + 10 * k} ${y - 17 * k}L${x + 9 * k} ${y - 1}Z`, across(['#6e6a88', '#34304a', '#16142a'], x - 10 * k, x + 10 * k)).rect(x - 9 * k, y - 6 * k, 18 * k, 3 * k, '#a82440'); for (const [x, y] of [[44, 146], [66, 152], [132, 150], [28, 158]]) hat(pile, x, y, 0.62); pile.edge('#0c0a16');
	const top = hat(L(), 164, 172, 1.2).edge('#0c0a16').edge('#ffe0a0');
	// Bulbs planted in the floor.
	const bulbs = []; for (let i = 0; i < 16; i++) bulbs.push([44 + i * 13 + Math.floor(rnd() * 6), 160 + Math.floor(rnd() * 14)]);
	const lights = L(); for (const [x, y] of bulbs) { if (x > 140 && x < 190) continue; lights.rect(x - 1, y + 2, 3, 3, '#8a6a4a').oval(x, y, 2.6, 3, '#ffe8a0').rect(x - 1, y - 1, 1, 1, '#ffffff'); }
	return {
		start: 0.55, bg,
		layers: [{ l: pile }, { l: man }, { l: photo, o: 1 }, { l: mage }, { l: ball, o: 2, dy: (t) => Math.round(-Math.abs(Math.sin(t * 1.8)) * 12 + 6) }, { l: tank, o: 3 }, { l: lights }, { l: top, o: 0 }],
		anim(g, t) {
			// The bolt moves slowly, and never flashes the whole stage.
			const s = Math.floor(t * 2); g.fillStyle = '#c8e8ff'; let x = 170, y = 18; for (let i = 0; i < 16; i++) { g.fillRect(x, y, 2, 2); x -= 3; y += Math.round(Math.sin(i * 2.1 + s * 1.7) * 3); }
			g.fillStyle = '#e8ffff'; for (let i = 0; i < 6; i++) { const p = (t * 0.3 + i * 0.19) % 1; g.fillRect(272 + ((i * 11) % 28), Math.round(156 - p * 104), 2, 2); }
			for (const [i, [a, b]] of bulbs.entries()) if (!(a > 140 && a < 190) && Math.sin(t * 1.2 + i) > 0.4) { g.fillStyle = '#ffffff'; g.fillRect(a - 1, b - 1, 2, 2); }
		},
	};
}

export default { '8A': library, '8B': tent, '8C': lineup, '8D': stage };
