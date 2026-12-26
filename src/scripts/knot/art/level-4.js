import { W, H, L, BAYER, SKIN, across, dist, down, face, ramp, random, round } from '../pixel.js';

/** 4A. A locker room between a football field and a small gym. */
function lockers() {
	const bg = L(), rnd = random(91), FL = 134;
	bg.rect(0, 0, W, FL, (x, y) => ramp(['#e0e4c8', '#aab8a4', '#788c84', '#506468', '#34444c'], dist(x, y, 164, 40) / 210 + (y > 84 && (x % 12 === 0 || y % 12 === 0) ? 0.12 : 0), x, y));
	bg.rect(0, FL, W, H - FL, (x, y) => ramp(['#c8c0a8', '#949080', '#625f5c', '#3c3c42'], dist(x, (y - FL) * 2, 160, 10) / 220 + ((x + (y - FL) * 2) % 28 < 1 || (y - FL) % 12 === 0 ? 0.15 : 0), x, y));
	// Left: out to the field, at night, under the lights.
	bg.rect(0, 14, 74, FL - 14, '#34444c').rect(0, 18, 70, FL - 18, down(['#141c4a', '#2c3c7a', '#5a6aa8'], 18, 84)).rect(0, 74, 70, 14, (x, y) => ['#e8b080', '#f07a3a', '#5a7ad8', '#3c2c4a', '#f0e8d8'][(x * 7 + y * 11) % 5]).rect(0, 88, 70, FL - 88, (x, y) => (Math.floor((x + (y - 88) * 0.6) / 16) & 1 ? '#4a9a3e' : '#3a8236')).line('M0 104L70 100M0 122L70 116', 1, '#f0f8e0');
	for (const x of [14, 52]) bg.rect(x, 34, 2, 42, '#a8b0c0').rect(x - 7, 26, 16, 9, '#5a6478').rect(x - 6, 27, 4, 3, '#ffffff').rect(x - 1, 27, 4, 3, '#ffffff').rect(x + 4, 27, 4, 3, '#ffffff').rect(x - 6, 31, 4, 3, '#fff8d0').rect(x - 1, 31, 4, 3, '#fff8d0').rect(x + 4, 31, 4, 3, '#fff8d0');
	bg.line('M34 104L34 84M26 84L42 84M26 84L26 62M42 84L42 62', 2, '#ffe45c');
	// Right: a small gym with a painted line.
	bg.rect(252, 14, 68, FL - 14, '#34444c').rect(256, 18, 64, 74, across(['#f0c890', '#c89058'], 256, 320)).rect(256, 92, 64, FL - 92, down(['#e8a858', '#a86a38'], 92, FL)).rect(256, 90, 64, 3, '#8a4a30').line('M282 134L292 92', 2, '#d8344a').rect(276, 30, 34, 22, '#7a2c5a').text('GYM', 281, 36, '#ffe45c', 2);
	// Lockers.
	for (let i = 0; i < 9; i++) { const x = 82 + i * 18; bg.rect(x, 26, 17, 92, across(['#7ab0c0', '#4a7c94', '#2c5068'], x, x + 17)).rect(x + 3, 32, 11, 1, '#1f3c50').rect(x + 3, 35, 11, 1, '#1f3c50').rect(x + 3, 38, 11, 1, '#1f3c50').rect(x + 12, 72, 2, 7, '#d8e4e0'); }
	bg.rect(80, 22, 166, 4, '#a8ccd0').rect(80, 118, 166, 5, '#1f3c50');
	// The waterboy, in his jersey and helmet hair.
	const boy = L(); boy.line('M118 134L115 164', 9, across(['#f4f0e8', '#b8b0b0'], 110, 124)).line('M130 134L135 164', 9, across(['#e0dcd8', '#a09a9c'], 126, 142)).rect(106, 163, 14, 6, '#1c1a24').rect(130, 163, 14, 6, '#1c1a24').fill('M106 92Q124 84 142 92L139 138L109 138Z', across(['#ff9a4a', '#e86a24', '#a83a1c'], 106, 142)).rect(106, 98, 36, 2, '#2c4aa0').text('9', 120, 106, '#fffbf0', 3); boy.fill('M118 106L130 106L130 122L118 122Z', '#fffbf0').rect(121, 109, 6, 4, '#c84a1e').rect(118, 115, 9, 4, '#c84a1e');
	boy.line('M109 94L98 110L104 124', 8, across(['#ff9a4a', '#c84a1e'], 94, 112)).line('M139 94L150 108L144 122', 8, across(['#d85a1e', '#8a2c18'], 136, 154)).oval(105, 126, 3.8, 3.8, SKIN[0]).oval(143, 124, 3.8, 3.8, SKIN[1]);
	face(boy, 124, 74); boy.fill('M114 74Q111 56 124 57Q138 56 134 74L130 65Q124 62 118 65Z', '#3a2620').rect(121, 80, 7, 2, '#fffbf0').line('M113 78L115 84M135 78L133 84', 2, '#3a2620').edge('#181820');
	const jug = L().fill('M80 134Q80 126 90 126L108 126Q118 126 118 134L118 162Q118 168 110 168L88 168Q80 168 80 162Z', across(['#ffffff', '#a8e0f8', '#5aa8d8', '#2c6a9c'], 78, 118)).rect(80, 138, 38, 2, '#e8f8ff').rect(80, 156, 38, 2, '#2c6a9c').rect(92, 118, 14, 9, across(['#ff7a5a', '#b8283a'], 92, 106)).rect(90, 124, 18, 3, '#d8344a').text('H2O', 88, 144, '#1c3c6a', 2).edge('#122030');
	// The dodgeball player, and his coach who throws other things.
	const dodge = L(); dodge.line('M202 130L196 164', 8, across(SKIN, 190, 208)).line('M214 130L222 164', 8, across(['#e0a071', '#8a523d'], 208, 228)).rect(188, 160, 12, 4, '#f4f0e8').rect(217, 160, 12, 4, '#f4f0e8').rect(186, 164, 15, 5, '#d8344a').rect(216, 164, 15, 5, '#d8344a').fill('M194 122L222 122L224 138L209 136L194 138Z', across(['#f04a4a', '#9a1c30'], 194, 224)).fill('M192 88Q208 80 224 88L222 125L194 125Z', across(['#fff08a', '#f0c02e', '#b0801c'], 192, 224)).text('JOE', 197, 98, '#a81c2c', 2);
	dodge.line('M194 90L182 98L188 110', 7, across(SKIN, 178, 196)).line('M222 90L236 98L232 108', 7, across(['#e0a071', '#ab6b4c'], 220, 240)); face(dodge, 208, 70); dodge.fill('M199 68Q196 53 208 54Q221 53 217 68L214 61Q207 58 202 62Z', '#3c2820').rect(199, 62, 18, 3, '#fff08a').edge('#181820');
	const ball = L().oval(188, 118, 9, 9, round(['#ff9a8a', '#e83a3a', '#9a1c2c'], 185, 114, 13)).edge('#200e14');
	const tail = L().rect(256, 152, 58, 5, '#c8d0d0').line('M260 157L254 178M310 157L316 178', 3, '#6a7478').fill('M262 152Q258 138 274 136Q294 134 312 122Q314 134 300 146Q288 154 262 152Z', down(['#a8d060', '#5a8a3a', '#2c5030'], 122, 153)); for (let i = 0; i < 7; i++) tail.fill(`M${268 + i * 6} ${138 - i * 1.7}l3 -6l3 5Z`, '#c8e87a'); tail.oval(265, 145, 4, 6, '#f0c8a0').oval(265, 145, 1.8, 2.4, '#fffbf0').line('M280 149Q292 147 300 140', 1, '#c8e87a').edge('#101c18');
	const blind = L().line('M198 69L218 69', 7, across(['#6a5a9a', '#3c3068', '#1f1838'], 197, 220)).line('M199 67L215 67', 1, '#a898d8').line('M218 69L226 76L224 86M218 70L231 72L234 81', 3, '#3c3068').rect(216, 66, 5, 6, '#4e4080').edge('#0c0c14');
	const wrench = L().line('M232 44L252 28', 5, across(['#ffffff', '#b0bcc4', '#5a6870'], 230, 254)).fill('M248 20L256 16L258 24L252 27L257 32L264 28L264 36L254 40L246 32Z', across(['#f0f4f8', '#7a8890'], 246, 264)).oval(230, 46, 6, 6, '#a0acb4').oval(230, 46, 2.6, 2.6, '#2c3c48').edge('#10161c').line('M214 52L222 48M212 60L220 55M222 62L228 56', 1, '#ffffff');
	return {
		start: 0.45, bg,
		layers: [{ l: boy, dy: (t) => (Math.sin(t * 2) > 0.2 ? 1 : 0) }, { l: dodge }, { l: blind, o: 2 }, { l: ball }, { l: jug, o: 0 }, { l: tail, o: 1 }, { l: wrench, o: 3, dx: (t) => Math.round(Math.sin(t * 3) * 2), dy: (t) => Math.round(Math.cos(t * 3) * 2) }],
		anim(g, t) {
			for (let i = 0; i < 8; i++) { const p = (t * 0.5 + i * 0.13) % 1; g.fillStyle = '#ffffff'; g.fillRect(86 + ((i * 11) % 28), Math.round(164 - p * 34), 1, 1); }
			for (let i = 0; i < 14; i++) if ((i * 7 + Math.floor(t * 3)) % 9 === 0) { g.fillStyle = '#ffffff'; g.fillRect((i * 17) % 70, 76 + ((i * 5) % 10), 2, 2); }
		},
	};
}

/** 4B. A nightclub, with a dog-shaped van at the stage. */
function club() {
	const bg = L(), FL = 126;
	bg.rect(0, 0, W, FL, (x, y) => ramp(['#6a5ae0', '#46389c', '#2e2468', '#1c1644', '#100c2a'], dist(x, y * 1.2, 104, 70) / 200, x, y));
	bg.fill('M60 0L82 0L136 126L64 126Z', (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] > 0.5 + y / 420 ? '#fff4b0' : null)).fill('M176 0L192 0L150 126L96 126Z', (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] > 0.62 + y / 500 ? '#ff8ad0' : null));
	// Palm trees made of brass, a neon sign.
	for (const x of [18, 164]) { bg.rect(x, 40, 6, 86, across(['#ffe890', '#c08a2e', '#5a3a1c'], x, x + 6)); for (const [a, b] of [[-20, 6], [-14, -10], [0, -16], [14, -10], [20, 6]]) bg.line(`M${x + 3} 42Q${x + 3 + a * 0.6} ${36 + b} ${x + 3 + a} ${44 + b}`, 4, across(['#a8ff9a', '#2ca86a'], x - 20, x + 24)); }
	bg.rect(208, 12, 86, 24, '#120c24').line('M209 13L293 13L293 35L209 35Z', 2, '#4af0ff').text('COCO CLUB', 216, 19, '#ff5aa8', 2);
	bg.rect(0, FL, 206, 10, down(['#ffd878', '#a86a2c'], FL, FL + 10)).rect(0, FL + 10, 206, 44, (x) => (x % 20 < 2 ? '#1c1030' : ramp(['#a82a5a', '#5a1a44'], x / 206, x, 0))); for (let x = 6; x < 206; x += 10) bg.rect(x, FL + 3, 3, 3, '#fffbe0');
	bg.rect(206, FL, 114, 54, (x, y) => ramp(['#5a4a8a', '#342a5c', '#1c1638'], (y - FL) / 54 + ((x + y) % 13 === 0 ? 0.15 : 0), x, y));
	// The wide-hatted one, mid-dance.
	const Y = ['#fff69a', '#ffe02e', '#e8a81c', '#a86a14'];
	const mask = L(); mask.line('M98 104L82 118L88 126', 11, across(Y, 76, 104)).line('M110 104L126 114L124 126', 11, across(['#ffe02e', '#c0841a'], 104, 132)).rect(76, 122, 18, 6, '#fffbf0').rect(118, 122, 18, 6, '#fffbf0').rect(76, 125, 7, 3, '#1c1428').rect(129, 125, 7, 3, '#1c1428').fill('M86 64Q104 54 122 64L118 108L90 108Z', across(Y, 86, 124)).fill('M99 60L109 60L107 84L104 88L101 84Z', '#fffbf0').fill('M102 62L106 62L107 84L104 89L101 84Z', (x, y) => ((x + y) % 4 < 2 ? '#1c1428' : '#e8443a'));
	mask.line('M88 66L70 60L62 44', 9, across(Y, 58, 90)).line('M120 66L134 74L144 60', 9, across(['#ffe02e', '#c0841a'], 116, 148)).oval(61, 41, 5, 5, '#fffbf0').oval(146, 57, 5, 5, '#fffbf0');
	const G = ['#d8ff8a', '#7ae03e', '#36a02e', '#1c6428'];
	mask.rect(100, 54, 8, 8, G[2]).fill('M94 38Q94 28 104 28Q115 28 114 40Q114 56 104 59Q95 56 94 46Z', across(G, 93, 116)).rect(97, 38, 5, 4, '#ffffff').rect(106, 38, 5, 4, '#ffffff').rect(99, 39, 2, 2, '#10101c').rect(108, 39, 2, 2, '#10101c').fill('M96 46Q104 51 113 46L111 54Q104 57 98 53Z', '#fffbf0').line('M97 49L112 49M101 47L101 54M105 48L105 55M109 47L109 53', 1, '#a8a8a0').rect(87, 28, 34, 4, across(Y, 87, 121)).fill('M93 28L95 16Q104 12 113 16L115 28Z', across(Y, 92, 116)).rect(94, 24, 21, 4, '#1c1428').line('M112 24L122 12', 2, '#ff7a3a').edge('#120c1c');
	// The van: ears, tongue and all.
	const FUR = ['#fff4e0', '#e0c49a', '#a88660', '#6a5040'];
	const van = L().fill('M212 126L212 78Q212 62 228 60L288 58Q304 60 306 78L308 126Z', (x, y) => ramp(FUR, (y - 58) / 74 + (((x * 5 + y * 7) >> 2) % 5 === 0 ? 0.16 : 0), x, y)).fill('M222 66L250 65L250 86L220 86Z', across(['#a8d8f0', '#3c5a88'], 220, 250)).fill('M257 65L286 64L290 86L257 86Z', across(['#a8d8f0', '#3c5a88'], 257, 290)).fill('M212 66Q196 72 202 104Q212 106 216 88Z', across(['#a87850', '#5a3828'], 198, 218)).fill('M304 64Q320 70 316 104Q306 108 302 88Z', across(['#8a5c3c', '#4a2e22'], 302, 318));
	van.oval(258, 100, 13, 8, across(['#4a3a40', '#1a1418'], 246, 272)).rect(250, 96, 6, 2, '#c8b8c0').line('M258 108L258 114M244 114Q258 120 274 113', 1, '#5a4034').fill('M250 116Q258 114 266 116L265 130Q258 136 251 130Z', across(['#ff9ab0', '#d84a6a'], 250, 266)).oval(224, 104, 5, 5, '#fff8c0').oval(294, 104, 5, 5, '#fff8c0').oval(226, 132, 9, 9, '#14101c').oval(296, 132, 9, 9, '#14101c').oval(226, 132, 4, 4, '#c8c8d4').oval(296, 132, 4, 4, '#c8c8d4').line('M216 124L212 132M306 124L310 132', 3, FUR[1]).edge('#1a1220');
	// Two friends, dressed for the evening.
	const pal = (x, y, c, hair, bowl) => { const l = L(); l.line(`M${x - 5} ${y + 46}L${x - 7} ${y + 66}`, 7, across(c, x - 12, x)).line(`M${x + 5} ${y + 46}L${x + 7} ${y + 66}`, 7, across(c.slice(1), x, x + 14)).rect(x - 13, y + 65, 11, 5, '#fffbf0').rect(x + 3, y + 65, 11, 5, '#fffbf0').fill(`M${x - 13} ${y + 16}Q${x} ${y + 10} ${x + 13} ${y + 16}L${x + 11} ${y + 50}L${x - 11} ${y + 50}Z`, across(c, x - 13, x + 14)).fill(`M${x - 4} ${y + 13}L${x + 4} ${y + 13}L${x + 2} ${y + 38}L${x - 2} ${y + 38}Z`, '#fffbf0').rect(x - 4, y + 15, 9, 3, '#1c1428').line(`M${x - 12} ${y + 18}L${x - 18} ${y + 32}L${x - 13} ${y + 42}`, 6, c[1]).line(`M${x + 12} ${y + 18}L${x + 18} ${y + 32}L${x + 13} ${y + 42}`, 6, c[2]).oval(x - 13, y + 43, 3, 3, SKIN[0]).oval(x + 13, y + 43, 3, 3, SKIN[1]); face(l, x, y, { brow: hair }); if (bowl) l.fill(`M${x - 9} ${y - 2}Q${x - 11} ${y - 17} ${x} ${y - 17}Q${x + 11} ${y - 17} ${x + 9} ${y - 2}L${x + 6} ${y - 5}L${x - 6} ${y - 5}Z`, hair).rect(x - 1, y + 7, 4, 2, '#fffbf0').rect(x + 1, y + 7, 1, 2, '#4a1c20'); else l.fill(`M${x - 9} ${y + 1}Q${x - 14} ${y - 10} ${x - 6} ${y - 15}L${x - 2} ${y - 20}L${x + 2} ${y - 15}L${x + 8} ${y - 18}Q${x + 15} ${y - 8} ${x + 9} ${y + 1}L${x + 6} ${y - 7}L${x - 6} ${y - 7}Z`, hair); return l.edge('#1a1220'); };
	const orange = pal(196, 92, ['#ffc07a', '#ff8a2e', '#c85a18'], '#4a2e20', true), blue = pal(232, 96, ['#d0f0ff', '#8ac8f0', '#4a86b8'], '#d8b86a', false);
	const plinth = L().rect(26, 132, 34, 5, '#ffe890').rect(30, 137, 26, 43, across(['#c08a2e', '#5a3a1c'], 30, 56)).edge('#1a1220');
	const wood = L().fill('M30 108Q30 98 43 98Q57 98 57 109Q57 128 43 133Q31 128 30 116Z', (x, y) => ramp(['#f0c080', '#c08448', '#875228', '#4e2c18'], (x - 29) / 30 + ((x + (y >> 2)) % 6 === 0 ? 0.2 : 0), x, y)).fill('M33 109L41 111L40 115L34 114Z', '#1c100a').fill('M54 109L46 111L47 115L53 114Z', '#1c100a').line('M43 110L42 119L46 119', 1, '#4e2c18').fill('M36 123Q43 127 51 123L48 128Q43 130 38 127Z', '#1c100a').line('M35 104L52 104M39 100L48 100', 1, '#ffe0a8').rect(41, 95, 5, 4, '#c0a02e').edge('#160c08');
	const mallet = L().line('M132 176L170 128', 5, across(['#f0c080', '#9a6438', '#5a3824'], 130, 172)).line('M152 116L184 142', 24, (x, y) => ramp(['#ffd8a0', '#d89a5a', '#9a6438', '#5a3824'], (y - 104 + (x - 150) * -0.1) / 46, x, y)).line('M146 124L160 107M176 150L190 134', 3, '#e8443a').edge('#1a0e14');
	const case_ = L().fill('M76 150L84 132L128 132L122 150Z', across(['#6a4a3a', '#3a2620'], 76, 128)).fill('M72 150L124 150L128 172L68 172Z', across(['#c08058', '#7a4a34', '#4a2c24'], 68, 128)); for (const [x, y, r] of [[78, 146, 0], [90, 141, 2], [102, 145, -2], [112, 142, 1], [84, 149, 1], [98, 150, -1]]) case_.fill(`M${x} ${y}l12 ${r}l-1 7l-12 ${-r}Z`, r > 0 ? '#fffbf0' : '#fff4a0').line(`M${x + 2} ${y + 2}l7 ${r / 2}M${x + 1} ${y + 4}l6 ${r / 2}`, 1, '#7a88a8'); case_.rect(90, 156, 14, 3, '#ffd24a').line('M70 160L126 160', 1, '#4a2c24').edge('#160e14');
	return {
		start: 0.4, bg,
		layers: [{ l: mask, dy: (t) => (Math.sin(t * 6) > 0 ? 1 : 0), dx: (t) => Math.round(Math.sin(t * 3) * 2) }, { l: van, o: 1 }, { l: orange }, { l: blue }, { l: plinth }, { l: wood, o: 0 }, { l: case_, o: 2 }, { l: mallet, o: 3 }],
		anim(g, t) {
			const n = Math.floor(t * 3) % 3; for (let x = 6, i = 0; x < 206; x += 10, i++) if (i % 3 === n && (x < 24 || (x > 60 && x < 130))) { g.fillStyle = '#ff8ad0'; g.fillRect(x, 129, 3, 3); }
			g.fillStyle = '#a8ff6a'; for (let i = 0; i < 10; i++) { const a = t * 2 + i * 0.63; g.fillRect(Math.round(43 + Math.cos(a) * (18 + (i % 3) * 2)), Math.round(114 + Math.sin(a) * 19), 1, 1); }
			g.fillStyle = '#fffbe0'; for (let i = 0; i < 12; i++) if ((i + Math.floor(t * 2)) % 3) g.fillRect((i * 43 + 20) % 200, 36 + ((i * 23) % 70), 1, 1);
		},
	};
}

/** 4C. A living room that a jungle is taking over. */
function jungle() {
	const bg = L(), rnd = random(97), FL = 130;
	bg.rect(0, 0, W, FL, (x, y) => ramp(['#f0dca0', '#c8b078', '#96885e', '#64644a', '#3c4436'], dist(x, y, 220, 50) / 230 + (Math.abs(((x + 200) % 20) - 10) + (y % 20) < 6 ? 0.12 : 0), x, y)).rect(0, 100, W, 30, (x, y) => ramp(['#a87048', '#744a34', '#462e28'], Math.abs(x - 200) / 230 + (x % 22 < 2 ? 0.3 : 0) + (y - 100) / 90, x, y)).rect(0, 98, W, 3, '#d8a068');
	bg.rect(0, FL, W, H - FL, (x, y) => ramp(['#d8945a', '#985c40', '#5e3a32', '#38262a'], dist(x, (y - FL) * 2, 200, 10) / 220 + ((y - FL) % 9 === 0 ? 0.14 : 0), x, y)).fill('M70 150Q160 138 262 150L286 180L46 180Z', (x, y) => ((x + y * 2) % 22 < 3 ? '#e8c878' : ramp(['#a83a4a', '#6a2438'], (y - 140) / 40, x, y)));
	// The fireplace, and what comes out of it.
	bg.rect(12, 54, 92, 80, (x, y) => (y % 9 === 0 || (x + (Math.floor(y / 9) & 1) * 8) % 16 === 0 ? '#d8b8a0' : ramp(['#d0765a', '#94463c', '#5a2c30'], (x - 12) / 92, x, y))).rect(4, 48, 108, 8, down(['#f0c890', '#8a5438'], 48, 56)).fill('M30 134L30 88Q34 70 58 70Q82 70 86 88L86 134Z', round(['#4a9a3e', '#1c5a34', '#0c2c20', '#060e10'], 58, 120, 56));
	const vine = L(); for (const d of ['M50 118Q20 96 28 62Q32 36 12 14', 'M62 114Q100 90 92 56Q88 26 118 10', 'M68 122Q112 120 128 98Q146 74 134 40', 'M46 126Q14 132 6 160', 'M70 128Q100 146 98 168']) vine.line(d, 4, (x, y) => ramp(['#a8e05a', '#4a9a3e', '#1f5a30'], ((x + y) % 12) / 12, x, y));
	for (let i = 0; i < 44; i++) { const a = [[26, 60], [20, 30], [92, 56], [104, 24], [122, 102], [134, 60], [12, 146], [96, 150], [40, 104], [78, 104], [58, 130]][i % 11], x = a[0] + (rnd() - 0.5) * 26, y = a[1] + (rnd() - 0.5) * 28, d = rnd() > 0.5 ? 1 : -1; vine.fill(`M${x} ${y}Q${x + 6 * d} ${y - 8} ${x + 14 * d} ${y - 2}Q${x + 7 * d} ${y + 5} ${x} ${y}Z`, rnd() > 0.5 ? '#6ac83e' : rnd() > 0.4 ? '#2f8a3a' : '#c8f078'); }
	for (const [x, y] of [[14, 40], [106, 38], [128, 82]]) vine.oval(x, y, 4, 4, '#f05aa0').oval(x, y, 1.6, 1.6, '#ffe45c'); vine.edge('#0e2018');
	// A rhino, through the wall.
	bg.fill('M250 34L268 22L290 28L312 20L320 30L320 100L300 108L282 100L262 104L252 82L244 60Z', '#140e14').line('M250 34L268 22L290 28L312 20M244 60L252 82L262 104L282 100L300 108', 3, '#fff0c0');
	const rhino = L().fill('M320 40Q296 34 280 48L262 60Q250 66 250 78Q254 90 270 90L292 96L320 102Z', across(['#c0bcc0', '#8a868e', '#5a5862', '#383640'], 250, 320)).fill('M256 64Q250 48 256 34Q264 48 270 58Z', across(['#fffbe8', '#b8a88c'], 252, 270)).fill('M272 54L273 42L282 50Z', '#e0d4b8').fill('M296 42L300 26L310 40Z', '#7a7680').oval(286, 62, 3, 3, '#14101c').rect(285, 60, 1, 1, '#ffffff').line('M256 80Q262 84 272 82M290 72Q296 82 292 94M304 60Q308 74 304 92', 1, '#383640').rect(254, 72, 3, 2, '#383640').edge('#140e14');
	// The boy who was in there for 26 years, in leaves and a beard.
	const man = L(); man.line('M146 136L141 164', 9, across(SKIN, 136, 152)).line('M158 136L165 164', 9, across(['#e0a071', '#8a523d'], 154, 170)).fill('M132 162L146 162L146 169L130 169Z', '#5a3a26').fill('M160 162L171 162L175 169L160 169Z', '#46301f').fill('M134 94Q152 86 170 94L167 142L137 142Z', (x, y) => ramp(['#a8c85a', '#5e8a3a', '#36582e', '#22382a'], (x - 134) / 38 + ((x * 3 + y * 5) % 13 < 4 ? 0.2 : 0), x, y)); for (let i = 0; i < 12; i++) man.fill(`M${135 + (i % 4) * 9} ${100 + Math.floor(i / 4) * 15}l9 3l-3 9l-6 -3Z`, i % 2 ? '#7ab03e' : '#3c6a30');
	man.line('M137 96L124 106L130 92', 7, across(SKIN, 120, 140)).line('M167 96L180 108L172 118', 7, across(['#e0a071', '#ab6b4c'], 164, 184)).oval(131, 89, 3.8, 3.8, SKIN[0]).oval(171, 119, 3.8, 3.8, SKIN[1]).fill('M138 78Q132 50 152 50Q173 50 167 78L170 90L160 88L144 88L134 90Z', '#6a4228'); face(man, 152, 72); man.fill('M144 74Q145 79 152 77Q159 79 160 74L161 84Q159 96 152 98Q145 96 143 84Z', across(['#a87044', '#5a3824'], 142, 162)).rect(148, 80, 9, 2, '#fffbf0').fill('M142 66Q142 56 152 56Q163 56 162 66Q153 60 142 66Z', '#7e5030').edge('#160f12');
	// The nanny, without the hair.
	const nan = L(); nan.line('M212 138L210 164', 7, '#b89078').line('M224 138L227 164', 7, '#9a7460').rect(202, 162, 13, 6, '#3a2c34').rect(222, 162, 13, 6, '#2c2028').fill('M200 92Q218 84 236 92L242 144L194 144Z', across(['#a8a0d0', '#746a9c', '#463e68'], 194, 242)).fill('M206 104L230 104L234 142L202 142Z', across(['#fffbf0', '#d8ccc0'], 202, 234)).line('M206 104L204 92M230 104L232 92', 2, '#fffbf0').fill('M210 88L226 88L218 98Z', '#fff0f4').oval(218, 96, 2, 2, '#e8c85a').line('M202 94L190 108L198 118', 8, across(['#a8a0d0', '#5e5484'], 186, 204)).line('M234 94L246 106L240 118', 8, across(['#746a9c', '#3a3358'], 230, 250)).oval(199, 119, 3.6, 3.6, SKIN[0]).oval(239, 119, 3.6, 3.6, SKIN[1]);
	face(nan, 218, 72, { mouth: '#d84a5a' }); nan.fill('M208 70Q206 56 218 56Q231 56 228 70L225 63Q218 60 212 63Z', '#4a3024').line('M212 70L216 70L216 74L212 74ZM221 70L225 70L225 74L221 74ZM216 71L221 71', 1, '#d8b850').rect(208, 77, 3, 4, '#f0a090').rect(225, 77, 3, 4, '#d88878').edge('#160f12');
	const wig = L().rect(248, 144, 22, 4, '#d8a068').rect(256, 134, 6, 10, '#a87048').oval(259, 126, 8, 10, '#f0e0cc').fill('M247 132Q242 108 259 107Q277 108 271 132L266 124Q264 118 259 118Q253 118 252 124Z', (x, y) => ramp(['#ffffff', '#d0ccd8', '#8a8698'], (x - 245) / 28 + ((x + y) % 5 === 0 ? 0.25 : 0), x, y)).oval(259, 106, 6, 5, across(['#f4f2f8', '#a09cac'], 253, 266)).edge('#1c161c');
	const stool = L().rect(244, 148, 32, 5, '#c88a58').line('M248 153L246 178M272 153L275 178', 4, '#744a34').edge('#1c1418');
	const cake = L().fill('M280 164L280 146Q296 138 314 146L314 164Q296 172 280 164Z', across(['#fffbf4', '#f0d8dc', '#c09aa8'], 279, 315)).oval(297, 146, 17, 6, '#fffdf8').line('M281 150Q285 158 289 151Q293 160 298 152Q303 160 307 151Q311 157 313 150', 2, '#ff9ab8').oval(292, 145, 2, 1.4, '#d8b8c0').oval(301, 145, 2, 1.4, '#d8b8c0').rect(294, 148, 6, 1, '#d8b8c0').rect(295, 134, 3, 8, '#7ac8f0').rect(296, 131, 1, 3, '#ffd24a').fill('M274 166Q297 178 320 166L320 171Q297 182 274 170Z', across(['#e8f0f4', '#90a0ac'], 274, 320)).edge('#1c141a');
	const game = L().fill('M178 150L226 148L238 170L170 173Z', across(['#d89a58', '#94582e', '#5a321e'], 170, 238)).fill('M170 173L238 170L238 175L170 178Z', '#46281a').line('M182 154L224 152L231 167L177 169Z', 2, '#ffe0a0').line('M190 159L198 156L206 163L214 157L222 162', 2, '#5a321e').oval(204, 160, 6, 4, round(['#b0ffc0', '#2ca85a', '#0f4a34'], 202, 158, 8)).rect(186, 162, 3, 4, '#fffbf0').rect(217, 156, 3, 4, '#c8c8d0').edge('#1a0f0c').edge('#ffe0a0');
	const helmet = L().rect(120, 20, 3, 8, '#8a5438').oval(172, 34, 25, 7, across(['#f8eccc', '#c0a878', '#7e6a4c'], 147, 198)).fill('M156 32Q156 14 172 13Q189 14 189 32Z', across(['#fffbe4', '#d8c494', '#94805c'], 155, 190)).rect(156, 28, 33, 4, '#6a4a30').rect(171, 10, 4, 4, '#c0a878').line('M152 38Q160 48 172 47', 1, '#6a4a30').edge('#1c1614');
	return {
		start: 0.55, bg,
		layers: [{ l: rhino, dx: (t) => Math.round(Math.sin(t * 2.4)) }, { l: vine }, { l: helmet, o: 3 }, { l: man, dy: (t) => (Math.sin(t * 1.7) > 0.3 ? 1 : 0) }, { l: nan }, { l: stool }, { l: wig, o: 1 }, { l: cake, o: 2 }, { l: game, o: 0 }],
		anim(g, t) {
			const r = 0.5 + 0.5 * Math.sin(t * 2.4); g.fillStyle = r > 0.5 ? '#e0ffe8' : '#4ae08a'; g.fillRect(202, 158, 3, 2); g.fillRect(206, 161, 2, 1);
			if (Math.sin(t * 0.9) > -0.8) for (const [x, y] of [[48, 98], [66, 104]]) { g.fillStyle = '#ffe45c'; g.fillRect(x, y, 2, 2); g.fillRect(x + 5, y, 2, 2); }
			g.fillStyle = '#fff4c0'; for (let i = 0; i < 12; i++) { const p = (i * 0.618 + t * 0.05) % 1; g.fillRect(Math.round(246 + ((i * 19) % 70) - p * 20), Math.round(30 + p * 84), 1, 1); }
			const f = Math.floor(t * 4) % 2; g.fillStyle = '#fff0a0'; g.fillRect(296, 130 + f, 1, 2);
		},
	};
}

/** 4D. A bowling alley, with office desks between the lanes. */
function bowling() {
	const bg = L(), FL = 82;
	bg.rect(0, 0, W, FL, (x, y) => ramp(['#4a8a9a', '#2f6274', '#1f4456', '#14303e'], Math.abs(x - 160) / 200 + (y % 20 === 0 ? 0.1 : 0), x, y));
	// Stars on the wall, and a sign.
	const star = (x, y, r, c) => { let d = ''; for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 - 1.57, q = i % 2 ? r * 0.42 : r; d += `${i ? 'L' : 'M'}${(x + Math.cos(a) * q).toFixed(1)} ${(y + Math.sin(a) * q).toFixed(1)}`; } bg.fill(d + 'Z', c); };
	for (const [x, y, r, c] of [[26, 20, 13, '#ff8a4a'], [62, 40, 8, '#ffe45c'], [100, 16, 10, '#ff5a7a'], [222, 18, 11, '#ffe45c'], [262, 38, 9, '#ff8a4a'], [298, 18, 14, '#ff5a7a']]) star(x, y, r, c);
	bg.rect(130, 5, 62, 25, '#1c1424').line('M131 6L191 6L191 29L131 29Z', 1, '#ff5a7a').text('BOWL', 138, 10, '#ffe45c', 3);
	// Lanes, with pins at the end.
	bg.rect(0, FL - 26, W, 26, '#0e1018').rect(0, FL, W, H - FL, down(['#3a2c30', '#241c24'], FL, H));
	for (const [a, b, c, d] of [[20, 62, -90, 46], [92, 134, 66, 146], [186, 228, 174, 254], [258, 300, 274, 410]]) { bg.fill(`M${a} ${FL}L${b} ${FL}L${d} 180L${c} 180Z`, (x, y) => ramp(['#ffe8b0', '#f0b868', '#c07a3c', '#8a5030'], (y - FL) / 130 + ((x * 3 + (y >> 1)) % 17 === 0 ? 0.12 : 0), x, y)); const m = (a + b) / 2; bg.rect(a, FL - 24, b - a, 24, '#2a2028'); for (let r = 3; r >= 0; r--) for (let i = 0; i <= r; i++) bg.oval(m + (i - r / 2) * 9, FL - 7 - r * 2, 2.4, 6, '#fffbf0').rect(Math.round(m + (i - r / 2) * 9) - 1, FL - 13 - r * 2, 3, 1, '#e8343e'); }
	// A cubicle wall with a desk, right on the lane.
	bg.rect(196, 62, 118, 60, (x, y) => ramp(['#c8ccc0', '#9aa096', '#6a7270'], (x - 196) / 118 + ((x + y) & 1 ? 0.06 : 0), x, y)).rect(194, 60, 122, 4, '#5a6260').rect(194, 60, 4, 76, '#5a6260').rect(204, 70, 18, 14, '#fff8a0').line('M206 74L219 74M206 78L216 78', 1, '#8a8450').rect(290, 70, 16, 20, '#fffbf0').rect(292, 73, 12, 8, '#5a9ad8');
	const desk = L().rect(200, 124, 116, 6, down(['#f0dcc0', '#a88a6a'], 124, 130)).rect(204, 130, 26, 44, across(['#a8a49a', '#6a6862'], 204, 230)).rect(208, 136, 18, 2, '#4a4844').rect(208, 150, 18, 2, '#4a4844').rect(306, 130, 6, 46, '#6a6862').rect(262, 92, 38, 30, across(['#e8e0c8', '#a89e88', '#746c5c'], 262, 300)).rect(266, 96, 30, 20, '#14342c').rect(270, 100, 16, 1, '#6affb0').rect(270, 104, 20, 1, '#6affb0').rect(270, 108, 11, 1, '#6affb0').rect(274, 121, 14, 3, '#8a8272').edge('#16141a');
	// The man in the robe, taking it easy.
	const dude = L(); dude.line('M106 128L100 162', 8, across(['#e8dcc0', '#a8987c'], 94, 112)).line('M120 128L127 162', 8, across(['#c8b898', '#8a7a62'], 114, 132)).rect(90, 162, 14, 5, '#e0a071').rect(124, 162, 14, 5, '#c08860').rect(92, 161, 7, 2, '#8ae0f0').rect(127, 161, 7, 2, '#8ae0f0').fill('M96 78Q113 70 130 78L138 146L122 148L118 100L108 100L104 148L88 146Z', (x, y) => ((x + y * 2) % 12 < 2 ? '#8a7a9a' : ramp(['#e0d4e4', '#b0a0b8', '#786a84', '#4c4258'], (x - 88) / 50, x, y))).fill('M105 76L121 76L121 128L105 128Z', across(['#fffbf0', '#d0c8c0'], 104, 122));
	dude.line('M98 80L86 96L94 108', 9, across(['#e0d4e4', '#8a7a9a'], 80, 100)).line('M128 80L142 92L136 104', 9, across(['#a090a8', '#5a4e66'], 124, 146)).oval(95, 110, 3.8, 3.8, SKIN[0]).rect(131, 98, 10, 12, across(['#ffffff', '#c8d8e0'], 131, 141)).rect(132, 101, 8, 5, '#f0e0c8').rect(132, 106, 8, 3, '#6a4028').oval(133, 106, 3.4, 3.4, SKIN[1]).fill('M102 62Q96 38 113 38Q131 38 124 62L128 78L119 74L107 74L98 78Z', '#b88a50'); face(dude, 113, 57); dude.fill('M105 60Q106 65 113 63Q120 65 121 60L122 68Q119 78 113 79Q107 78 104 68Z', across(['#d8a868', '#8a6038'], 103, 123)).rect(109, 66, 8, 2, '#a85a48').fill('M103 52Q103 43 113 43Q124 43 123 52Q114 46 103 52Z', '#c89a5c').rect(104, 53, 8, 5, '#18141e').rect(114, 53, 8, 5, '#18141e').rect(111, 54, 4, 1, '#18141e').rect(106, 54, 2, 1, '#7ac8f0').rect(116, 54, 2, 1, '#7ac8f0').edge('#16121a');
	// The man who was promised he could keep his stapler.
	const clerk = L(); clerk.fill('M222 98Q238 90 254 98L256 126L220 126Z', (x, y) => (x % 6 === 0 ? '#c8a8a0' : ramp(['#fff4e4', '#d8c4b4', '#98867c'], (x - 220) / 36, x, y))).fill('M235 94L241 94L240 120L236 120Z', '#7a3a4a').line('M224 100L216 114L228 120', 7, across(['#fff4e4', '#c0a898'], 212, 230)).oval(229, 121, 3.4, 3, SKIN[0]); face(clerk, 238, 78, { brow: '#6a4a38' }); clerk.fill('M229 76Q227 62 238 62Q250 62 247 76L245 69Q238 66 232 69Z', '#7a5a44').line('M229 75L237 75L237 81L229 81ZM240 75L248 75L248 81L240 81ZM237 77L240 77', 1, '#18141e').rect(231, 77, 5, 3, '#d8f0f8').rect(242, 77, 5, 3, '#d8f0f8').rect(233, 78, 1, 1, '#18141e').rect(244, 78, 1, 1, '#18141e').rect(233, 84, 11, 3, '#7a5a44').edge('#16121a');
	const rug = L().fill('M40 158L150 154L168 178L20 180Z', (x, y) => { const e = y < 159 || y > 174 || x < 46 - (y - 158) || x > 146 + (y - 154) * 0.7; return e ? ((x >> 2) & 1 ? '#f0c878' : '#8a2434') : Math.abs(((x + 100) % 28) - 14) + Math.abs(y - 167) < 7 ? '#ffe0a0' : ((x + y) % 7 < 2 ? '#3a5a8a' : '#b83a44'); }); for (let y = 158; y < 180; y += 3) rug.rect(36 - Math.round((y - 158) * 0.9), y, 4, 1, '#fff0d0').rect(152 + Math.round((y - 156) * 0.75), y, 4, 1, '#fff0d0'); rug.edge('#1a1016');
	const ball = L().oval(44, 134, 15, 15, round(['#b0f0ff', '#3aa0d8', '#1f4e9a', '#142454'], 38, 127, 24)).oval(42, 124, 2, 1.6, '#0c1430').oval(48, 125, 2, 1.6, '#0c1430').oval(45, 129, 2, 1.6, '#0c1430').line('M33 130Q34 124 38 122', 1, '#ffffff').edge('#0c1020');
	const stapler = L().fill('M210 122L210 118L240 118L240 122Z', '#5a0f1c').fill('M208 118L212 108L240 104Q246 106 244 112L216 117Z', across(['#ff8a7a', '#f0283a', '#9a1028'], 208, 246)).line('M213 110L239 106', 1, '#ffd0c8').rect(208, 121, 36, 3, '#c0c8d0').edge('#1a0a10').edge('#ffe0d8');
	const sheet = L().fill('M284 128L312 124L318 158L291 163Z', across(['#ffffff', '#ece8e0', '#c0bcb8'], 284, 318)).text('TPS', 292, 131, '#1c2c5a', 2).line('M292 146L310 143M293 150L311 147M294 154L306 152', 1, '#8a90a8').edge('#16141a');
	return {
		start: 0.4, bg,
		layers: [{ l: dude, dy: (t) => (Math.sin(t * 1.2) > 0.4 ? 1 : 0) }, { l: clerk }, { l: desk }, { l: stapler, o: 1 }, { l: rug, o: 2 }, { l: ball, o: 0 }, { l: sheet, o: 3 }],
		anim(g, t) {
			const p = (t * 0.22) % 1; if (p < 0.8) { const q = p / 0.8, r = Math.max(1, Math.round(6 - q * 4)), x = Math.round(-14 + q * 55), y = Math.round(172 - q * 90); g.fillStyle = '#e8344a'; for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(r * r - j * j)); g.fillRect(x - w, y + j, w * 2 + 1, 1); } }
			if (Math.floor(t * 2) % 2) { g.fillStyle = '#6affb0'; g.fillRect(283, 107, 3, 3); }
			g.fillStyle = '#ffffff'; const k = Math.floor(t * 2) % 6; g.fillRect([26, 62, 100, 222, 262, 298][k], [12, 34, 9, 10, 32, 9][k], 1, 3);
		},
	};
}

export default { '4A': lockers, '4B': club, '4C': jungle, '4D': bowling };
