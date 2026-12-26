import { W, H, L, BAYER, SKIN, across, dist, down, face, person, ramp, random, round } from '../pixel.js';

const GOLD = ['#fffbc8', '#ffe066', '#f0b42a', '#b8781a', '#6a3d10'];
const leafy = (cols, k = 40) => (x, y) => ramp(cols, (y % k) / k * 0.4 + (((x * 5 + y * 3) >> 2) % 5) * 0.12, x, y);

/** 5A. Below the cliffs, on the way to a castle. */
function cliffs() {
	const bg = L(), rnd = random(103);
	bg.rect(0, 0, W, H, down(['#5a6ab8', '#9a86c0', '#e8a0a0', '#ffd0a0', '#fff0c8'], 0, 112));
	bg.oval(214, 78, 15, 15, '#fff8dc');
	for (const [x, y, w] of [[180, 24, 50], [230, 32, 60], [150, 50, 40], [262, 58, 44]]) bg.oval(x, y, w * 0.6, 3, '#ffd8c0');
	// The sea, with a small ship that follows.
	bg.rect(110, 98, 210, 26, down(['#ffd8a8', '#a890b0', '#5a6a98'], 98, 124)).fill('M246 96L266 96L262 102L250 102Z', '#4a3040').line('M256 96L256 80', 1, '#4a3040').fill('M257 81Q266 87 257 94Z', '#fff4e0').fill('M255 82Q248 88 255 94Z', '#d8b8b0');
	// The cliffs, and a rope all the way up.
	const rock = (x, y) => ramp(['#e0c0b0', '#a88890', '#746078', '#4c4060', '#322c48'], Math.abs(Math.sin(x * 0.16 + Math.sin(y * 0.07) * 1.6)) * 0.45 + x / 260 + (y % 17 < 2 ? 0.12 : 0), x, y);
	bg.fill('M0 46L70 42L88 48L94 70L104 88L108 122L122 136L0 140Z', rock);
	for (const [x, y, w, h] of [[8, 14, 16, 32], [30, 4, 14, 42], [50, 20, 24, 24]]) { bg.rect(x, y, w, h, across(['#d8c0c8', '#9a86a0', '#5c5074'], x, x + w)); for (let i = 0; i < w; i += 5) bg.rect(x + i, y - 3, 3, 3, '#9a86a0'); bg.rect(x + w / 2 - 1, y + 9, 3, 6, '#ffd070'); }
	bg.fill('M28 4L37 -10L46 4Z', '#8a3a5a').line('M80 45Q86 80 84 128', 1, '#fff0d0');
	for (const [y, c] of [[72, '#1c1828'], [84, '#a86a3c'], [96, '#4a5a90']]) bg.oval(85, y, 3, 4, c).rect(84, y - 6, 3, 3, '#e8b888');
	// The meadow.
	bg.fill('M0 134Q80 116 160 122Q250 128 320 114L320 180L0 180Z', (x, y) => ramp(['#c8d868', '#8ab04a', '#567e3c', '#345430', '#1e3428'], (y - 116) / 70 + Math.abs(x - 170) / 500, x, y));
	for (let i = 0; i < 70; i++) { const x = Math.floor(rnd() * W), y = 138 + Math.floor(rnd() * 40); bg.rect(x, y, 1, 2, rnd() > 0.7 ? '#fff0a0' : '#2c4a2c'); }
	// Two trees with a washing line between them.
	for (const x of [238, 306]) bg.rect(x, 56, 9, 84, across(['#a87a50', '#6a4838', '#3a2a2c'], x, x + 9)).oval(x + 4, 40, 24, 24, leafy(['#b8d850', '#6aa03c', '#3a7038', '#1f4a30'])).oval(x + 12, 56, 18, 13, leafy(['#8ac048', '#4a8838', '#2a5a34']));
	bg.line('M246 80Q276 86 307 79', 1, '#fff0d0');
	const tights = L().rect(262, 82, 26, 7, '#e8c04a').fill('M262 88L288 88L291 124L298 128L296 132L284 131L280 100L275 97L271 100L269 131L257 133L255 129L260 124Z', across(['#a8f07a', '#4ab83e', '#1f7a34', '#125028'], 255, 298)).rect(265, 79, 2, 6, '#d8a868').rect(282, 79, 2, 6, '#d8a868').edge('#142818');
	// The giant's cloak on its cross of sticks.
	const cloak = L().line('M36 90L36 168', 3, '#6a4838').fill('M36 76Q24 78 24 92Q14 98 10 112L4 164L16 160L24 166L34 160L44 166L54 160L68 165L62 112Q58 98 48 92Q48 78 36 76Z', (x, y) => ramp(['#a87858', '#744c42', '#4a3034', '#2a1c26'], (x - 6) / 62 + (x % 11 < 2 ? 0.16 : 0), x, y)).fill('M36 82Q28 84 29 95Q36 102 43 95Q44 84 36 82Z', '#140e16').line('M30 100Q36 104 42 100', 1, '#e8b85a').edge('#1a1018');
	// The man in black.
	const black = L(); black.line('M116 98L88 66', 2, '#f0f4f8').line('M112 100L120 94', 3, '#ffd24a');
	person(black, 134, 80, { top: ['#4a4860', '#2a2838', '#141220'], legs: ['#3c3a50', '#1c1a28', '#100e18'], shoes: '#5a3828', left: [[-20, 28], [-18, 18]], right: [[20, 32], [12, 42]] }).fill('M126 94L142 94L134 110Z', SKIN[1]).rect(122, 124, 24, 4, '#6a4030'); face(black, 134, 80, { mouth: '#a85a48' });
	black.fill('M125 76Q124 66 134 66Q144 66 143 76L143 81L125 81Z', '#16141e').rect(129, 77, 4, 2, '#fff8f0').rect(136, 77, 4, 2, '#fff8f0').rect(130, 77, 2, 2, '#2a4a8a').rect(137, 77, 2, 2, '#2a4a8a').line('M142 74L152 78L150 84', 3, '#16141e').rect(130, 85, 8, 1, '#c89050').edge('#141020');
	// The one in tights, bow on his back.
	const robin = L(); robin.line('M212 88Q230 110 214 142', 2, '#a87040').line('M212 88L214 142', 1, '#fff0d0');
	person(robin, 196, 82, { top: ['#a8c860', '#6a9440', '#3c6434'], legs: ['#8ae05a', '#3ea03c', '#1f6a34'], shoes: '#7a4a30' }).fill('M182 128L210 128L213 142L204 138L196 143L188 138L179 142Z', across(['#8ab050', '#3c6434'], 180, 212)).rect(183, 125, 26, 4, '#6a4030').rect(194, 125, 5, 4, '#ffd24a').fill('M189 95L203 95L196 104Z', '#fff4dc'); face(robin, 196, 82, { brow: '#7a5030' });
	robin.fill('M187 80Q185 68 196 68Q208 68 205 80L203 74Q196 71 189 75Z', '#a87848').line('M190 89Q196 86 202 89M194 94L198 94', 2, '#a87848').fill('M182 74Q186 62 200 63L216 71Q200 72 182 74Z', across(['#a8c860', '#3c6434'], 182, 214)).line('M188 68Q178 60 176 50', 2, '#f04a3a').edge('#141e18');
	// A sword that belongs to somebody else, and the glove he looks for.
	const glove = L().line('M94 176L94 140', 2, '#e8f0f4').line('M87 140L101 140', 2, '#ffd24a').fill('M84 128Q84 122 94 122Q104 122 104 130L103 142L86 142Z', across(['#7a6058', '#443038', '#241a24'], 84, 104)).line('M86 126L82 116M89 124L86 111M92 123L91 109M96 123L97 109M100 124L102 112M103 130L109 122', 3, across(['#7a6058', '#443038', '#2a1e28'], 81, 109)).rect(85, 141, 19, 3, '#c89a4a').edge('#100c14').edge('#e8c88a');
	const cups = L().fill('M148 156L184 152L192 162L152 167Z', '#c0a8a0').fill('M152 167L192 162L190 176L156 178Z', across(['#8a7480', '#4c4060'], 152, 192));
	for (const x of [156, 173]) cups.fill(`M${x} 138L${x + 12} 138Q${x + 12} 149 ${x + 6} 150Q${x} 149 ${x} 138Z`, across(GOLD, x - 1, x + 13)).oval(x + 6, 138, 6, 1.8, '#8a1c3a').rect(x + 5, 150, 2, 5, '#b8781a').rect(x + 2, 155, 8, 2, '#f0b42a');
	cups.edge('#1c1420');
	return {
		start: 0.5, bg,
		layers: [{ l: tights, o: 2, dx: (t) => Math.round(Math.sin(t * 1.6)) }, { l: cloak, o: 1 }, { l: black }, { l: robin }, { l: glove, o: 0 }, { l: cups, o: 3 }],
		anim(g, t) {
			g.fillStyle = '#fff8dc'; for (let i = 0; i < 16; i++) { const x = 122 + ((i * 41 + t * 4) % 190); if (x < 236) g.fillRect(Math.round(x), 101 + ((i * 7) % 18), 4, 1); }
			for (let i = 0; i < 10; i++) { const p = (t * 0.5 + i * 0.17) % 1; g.fillStyle = p < 0.5 ? '#ffe066' : '#ff7a2e'; g.fillRect(Math.round(8 + ((i * 23) % 56)), Math.round(162 - p * 14), 2, 2); }
			g.fillStyle = '#4a4468'; for (let i = 0; i < 4; i++) { const x = (t * 7 + i * 70) % 340 - 10, y = 36 + i * 6 + Math.sin(t + i) * 3, f = Math.sin(t * 6 + i) > 0 ? 1 : 0; g.fillRect(Math.round(x) - 2, Math.round(y) - f, 2, 1); g.fillRect(Math.round(x), Math.round(y), 1, 1); g.fillRect(Math.round(x) + 1, Math.round(y) - f, 2, 1); }
		},
	};
}

/** 5B. A swamp, where a street of pastel houses ends. */
function swamp() {
	const bg = L(), rnd = random(107);
	bg.rect(0, 0, W, H, (x, y) => (x + Math.sin(y * 0.14) * 7 < 142 ? ramp(['#c8d890', '#8aa870', '#547a5c', '#34544c'], dist(x, y, 110, 40) / 160, x, y) : ramp(['#7ac8f0', '#b0e0f0', '#e8f4e0'], y / 96, x, y)));
	// The street.
	for (const [x, y, w] of [[204, 18, 30], [270, 26, 40]]) bg.oval(x, y, w * 0.6, 5, '#ffffff').oval(x + 8, y - 4, w * 0.3, 5, '#ffffff');
	bg.fill('M206 90L214 40L222 30L228 38L234 26L242 90Z', '#8a90b0').rect(222, 44, 4, 6, '#4a5078');
	[[146, '#ffb8c8', '#d8809a'], [186, '#a8e0d0', '#6aa8a0'], [232, '#fff0a0', '#d8b060'], [280, '#c8c0f0', '#8a80c0']].forEach(([x, a, b]) => { bg.fill(`M${x - 4} 70L${x + 18} 56L${x + 42} 70Z`, b).rect(x, 70, 38, 30, across([a, a, b], x, x + 40)).rect(x + 5, 76, 9, 8, '#4a7098').rect(x + 25, 76, 9, 8, '#4a7098').rect(x + 16, 82, 7, 18, b); });
	bg.fill('M136 98L320 98L320 180L150 180Z', (x, y) => ramp(['#a8e060', '#6ab848', '#3f8a3c', '#2a6034'], (y - 98) / 84, x, y)).fill('M224 98L250 98L300 180L196 180Z', down(['#d8d0d0', '#a098a8', '#6a6478'], 98, 180));
	// The swamp.
	for (const [x, w] of [[4, 14], [58, 10], [112, 9]]) { bg.fill(`M${x - 6} 132L${x} 0L${x + w} 0L${x + w + 7} 132Z`, across(['#8a8458', '#54543c', '#2c3428'], x - 4, x + w + 5)); for (let i = 0; i < 4; i++) bg.line(`M${x + i * 4 - 6} ${i * 5}Q${x + i * 5 - 8} ${22 + i * 6} ${x + i * 4 - 5} ${38 + i * 8}`, 2, '#6a8a48'); }
	bg.fill('M0 118Q70 106 130 112L164 128L176 180L0 180Z', (x, y) => ramp(['#a8a860', '#74803e', '#4a5a34', '#2a3a2c'], (y - 110) / 70, x, y)).fill('M20 160Q70 150 118 156Q134 166 112 174Q60 180 24 172Z', down(['#8aa848', '#4a6a38', '#2a4030'], 152, 178));
	for (let i = 0; i < 40; i++) { const x = rnd() * 140, y = 120 + rnd() * 56; bg.rect(x, y, 2, 1, rnd() > 0.5 ? '#c8c878' : '#2a3a2c'); }
	const house = L().fill('M24 66L52 54L80 66L78 74L26 74Z', across(['#c89a58', '#7a5234', '#4a3228'], 24, 80)).rect(30, 74, 44, 60, (x, y) => (x % 9 < 1 ? '#3a281e' : ramp(['#d8a868', '#9a6e44', '#5e4230'], (x - 30) / 46 + ((x * 3 + y) % 17 === 0 ? 0.2 : 0), x, y))).rect(38, 82, 27, 52, '#4e3626').rect(40, 84, 23, 50, across(['#b88650', '#6e4c34'], 40, 63)).fill('M53 90Q46 90 47 97Q48 103 55 102Q50 99 53 90Z', '#ffe890').rect(59, 108, 2, 5, '#1c1410').edge('#1a140e');
	// The ogre.
	const G = ['#d0e868', '#92bc3c', '#5c8a2c', '#34582a'];
	const ogre = L(); person(ogre, 106, 78, { top: ['#f0e8d0', '#c8b898', '#8a7860'], legs: ['#a8784c', '#74503a', '#4a3430'], shoes: '#4a3024', skin: G, w: 18, left: [[-26, 34], [-14, 42]], right: [[26, 34], [15, 42]] });
	ogre.oval(106, 114, 19, 17, across(['#f8f0d8', '#c8b898', '#8a7860'], 87, 126)).fill('M90 94L99 91L97 128L89 126Z', across(['#8a6040', '#5a3c2c'], 88, 100)).fill('M122 94L113 91L115 128L123 126Z', '#4e3428').rect(88, 126, 36, 4, '#3a2820');
	ogre.line('M95 68L84 62M117 68L128 62', 4, G[1]).oval(83, 61, 3, 4, G[1]).oval(129, 61, 3, 4, G[2]).fill('M92 78Q91 60 106 60Q121 60 120 78Q122 96 106 97Q90 96 92 78Z', across(G, 91, 122)).line('M97 72L103 74M109 74L115 72', 2, '#4a6a24').rect(98, 76, 5, 3, '#fffbf0').rect(109, 76, 5, 3, '#fffbf0').rect(100, 76, 2, 3, '#3a2414').rect(111, 76, 2, 3, '#3a2414').oval(106, 82, 4, 3, G[0]).line('M98 88Q106 93 114 88', 1, '#34401c').rect(103, 89, 2, 2, '#fffbf0').edge('#1a2010');
	// The gentle one with scissors for hands.
	const P = ['#fffbf8', '#f0e4ec', '#c0b0c8', '#8a7a98'];
	const ed = L(); person(ed, 200, 80, { top: ['#5a5868', '#2c2a38', '#14121c'], legs: ['#4a4858', '#22202c', '#100e18'], skin: P, left: [[-19, 32], [-20, 46]], right: [[19, 32], [20, 46]] });
	for (const y of [100, 107, 114, 121]) ed.rect(189, y, 22, 1, '#a8a8b8'); for (const y of [104, 111, 118]) ed.rect(199, y, 3, 2, '#d8d8e8');
	for (const [x, d] of [[180, -1], [220, 1]]) ed.line(`M${x} 126L${x + d * 12} 146M${x} 126L${x + d * 4} 150M${x} 126L${x - d * 5} 147`, 2, '#f0f8ff').line(`M${x} 126L${x + d * 8} 149M${x} 126L${x - d * 1} 150`, 1, '#8a9ab0').oval(x, 126, 3, 3, '#4a4858');
	ed.fill('M188 82Q176 76 184 66Q178 56 190 56Q192 46 201 52Q212 46 213 58Q224 60 217 70Q222 80 211 83L208 72L192 72Z', '#1c1826'); face(ed, 200, 80, { skin: P, mouth: '#a85a78', brow: '#2a2030' }); ed.rect(195, 78, 3, 1, '#8a6a98').rect(202, 78, 4, 1, '#8a6a98').line('M194 84L196 87', 1, '#c88a98').fill('M191 76Q190 66 200 67Q211 66 209 76L205 71L201 74L197 70Z', '#1c1826').edge('#100e18');
	// A small green dinosaur, clipped to shape.
	const dino = L().fill('M250 150Q248 128 262 120L262 100Q258 88 270 84L290 86Q298 88 296 95L292 100L279 101L281 114Q296 122 298 138L316 146Q306 154 294 150L292 158L280 158L278 152L266 152L264 158L252 158Z', leafy(['#c8f070', '#7ac044', '#458e3a', '#25603a'], 60)).line('M280 116L290 112L294 115', 4, '#5aa83e').rect(281, 90, 3, 3, '#1c3020').line('M286 98L295 96', 1, '#25603a').edge('#143020');
	bg.fill('M244 156L306 156L302 172L248 172Z', across(['#d88a58', '#9a5238'], 244, 306)).rect(242, 154, 66, 5, '#e8a06a');
	const onion = L().rect(130, 152, 34, 22, across(['#a87a50', '#6a4a34', '#443028'], 130, 164)).oval(147, 152, 17, 4, '#d8b07a').oval(147, 152, 10, 2, '#b08850').line('M146 124L142 114M148 124L150 112M147 124L146 110', 2, '#8ab848').fill('M147 122Q152 128 160 134Q164 146 154 152L140 152Q130 146 134 134Q142 128 147 122Z', across(['#fffbf0', '#f0d8e8', '#c890b8', '#8a5080'], 132, 164)).line('M147 126Q138 136 143 151M147 126Q147 138 148 151M147 126Q157 136 152 151', 1, '#a86a98').edge('#1c1418');
	const fork = L().line('M4 176L10 108', 4, across(['#d8a868', '#7a5234'], 1, 13)).line('M2 104L20 106', 3, '#8a94a0').line('M3 105L6 78M11 106L14 80M19 106L22 82', 3, across(['#f0f8ff', '#8a94a0'], 2, 23)).edge('#141418');
	return {
		start: 0.45, bg,
		layers: [{ l: house, o: 1 }, { l: ogre, dy: (t) => (Math.sin(t * 1.6) > 0.3 ? 1 : 0) }, { l: ed }, { l: dino, o: 2 }, { l: onion, o: 0 }, { l: fork, o: 3 }],
		anim(g, t) {
			for (let i = 0; i < 6; i++) { const p = (t * 0.4 + i * 0.21) % 1; g.fillStyle = p > 0.85 ? '#e8f0a0' : '#a8c858'; const r = p > 0.85 ? 1 : 2 + (i % 2); g.fillRect(40 + ((i * 31) % 70), Math.round(170 - p * 8), r, r); }
			g.fillStyle = '#ffffff'; for (let i = 0; i < 18; i++) { const p = (t * 0.12 + i * 0.29) % 1; g.fillRect(Math.round(170 + ((i * 29) % 146) + Math.sin(t + i) * 4), Math.round(p * 96), 1, 1); }
			for (let i = 0; i < 5; i++) if (Math.sin(t * 2 + i * 1.9) > 0.2) { g.fillStyle = '#fff8a0'; g.fillRect(Math.round(20 + i * 24 + Math.sin(t * 0.7 + i) * 6), Math.round(40 + ((i * 17) % 60)), 2, 2); }
		},
	};
}

/** 5C. An arena in the wheat, and open prairie behind it. */
function wheat() {
	const bg = L(), rnd = random(109);
	bg.rect(0, 0, W, H, down(['#4a78b8', '#8ab0d0', '#f0d8a8', '#ffc878'], 0, 98));
	for (const [x, y, w] of [[180, 20, 60], [250, 34, 70], [212, 52, 40]]) bg.oval(x, y, w * 0.6, 4, '#fff0d8').oval(x + 10, y - 3, w * 0.3, 4, '#fff8e8');
	bg.fill('M150 92L186 74L220 88L262 70L320 90L320 104L150 104Z', down(['#a890b0', '#c8a8a0'], 70, 104));
	// The arena.
	bg.fill('M0 20L120 30L128 44L132 116L0 116Z', across(['#e8c890', '#c09868', '#8a6a54'], 0, 134)).rect(0, 58, 131, 3, '#7a5a48').rect(0, 86, 132, 3, '#7a5a48');
	for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const x = 4 + i * 21, y = 66 + r * 28; if (y + 20 < 117) bg.fill(`M${x} ${y + 19}L${x} ${y + 6}Q${x + 6} ${y - 4} ${x + 12} ${y + 6}L${x + 12} ${y + 19}Z`, '#4a3438'); }
	for (let i = 0; i < 90; i++) bg.rect(Math.floor(rnd() * 124), 34 + Math.floor(rnd() * 20), 2, 2, ['#8a4a3c', '#f0e0c0', '#5a5070', '#d8a060'][Math.floor(rnd() * 4)]);
	// Prairie with a herd, then wheat.
	bg.rect(132, 98, 188, 26, down(['#e8c868', '#c8a048'], 98, 124)); for (const [x, y] of [[214, 100], [228, 102], [243, 99], [258, 103], [276, 100]]) bg.oval(x, y, 6, 4, '#5a3c30').oval(x - 5, y + 1, 3, 3, '#3a2824').rect(x - 3, y + 3, 1, 4, '#3a2824').rect(x + 3, y + 3, 1, 4, '#3a2824');
	bg.fill('M0 116Q160 104 320 122L320 180L0 180Z', (x, y) => ramp(['#ffe890', '#e8b848', '#b8842e', '#7a5424'], (y - 110) / 80 + ((x * 7 + y * 3) % 9 < 2 ? 0.14 : 0), x, y));
	for (let i = 0; i < 130; i++) { const x = rnd() * W, y = 118 + rnd() * 34; bg.line(`M${x} ${y + 14}L${x + 2} ${y}`, 1, rnd() > 0.5 ? '#fff0a8' : '#a87430').rect(x + 1, y - 3, 2, 4, '#ffe078'); }
	bg.fill('M60 180Q90 156 150 158Q230 154 270 180Z', down(['#d8a868', '#9a6e48'], 154, 180));
	// The emperor in his box. His arm is what counts.
	bg.rect(14, 44, 56, 5, '#fff0d0').fill('M10 6L74 6L70 18L14 18Z', across(['#c83a5a', '#7a1c40'], 10, 74)).rect(16, 18, 3, 28, '#ffd24a').rect(65, 18, 3, 28, '#ffd24a').rect(14, 48, 56, 18, across(['#c83a5a', '#7a1c40'], 14, 70)).rect(14, 48, 56, 2, '#ffd24a').oval(42, 57, 5, 5, '#ffd24a');
	const emperor = L().fill('M26 34Q36 28 46 34L47 47L25 47Z', across(['#fffbf0', '#d0c0d8', '#8a78a8'], 25, 48)).fill('M29 33L45 47L36 47L26 38Z', '#8a3a9a').oval(36, 24, 6, 7, across(SKIN, 29, 44)).fill('M29 23Q28 15 36 15Q45 15 43 23Q36 18 29 23Z', '#3a2820').line('M29 21L43 21', 1, '#ffd24a').rect(33, 24, 2, 1, '#1a1018').rect(38, 24, 2, 1, '#1a1018').rect(34, 28, 4, 1, '#7a3a30').edge('#1c1218');
	const thumb = L().line('M46 36L66 36', 7, across(['#e8d8e8', '#fffbf0'], 46, 66)).rect(64, 31, 4, 10, '#ffd24a').fill('M68 30L80 30Q83 34 82 41L70 42Q66 38 68 30Z', across(SKIN, 66, 86)).line('M74 41L74 52', 5, SKIN[0]).line('M72 34L81 34M72 37L82 37', 1, '#ab6b4c').edge('#1c1218');
	// The gladiator, letting sand run through his fingers.
	const glad = L(); person(glad, 116, 80, { top: ['#a89080', '#6a5650', '#3c3234'], legs: SKIN, shoes: '#6a4430', sleeve: SKIN, left: [[-21, 30], [-26, 42]], right: [[20, 32], [12, 43]] }).fill('M102 128L130 128L133 146L99 146Z', (x) => (x % 5 < 1 ? '#2a2024' : '#8a5a40')).fill('M103 98L129 98L127 122L105 122Z', across(['#d0c8c0', '#8a8280', '#4a4448'], 102, 130)).line('M116 98L116 122M106 108L126 108', 1, '#3c3234').oval(116, 104, 3, 3, '#ffd24a').rect(100, 95, 8, 6, '#c0b8b0').rect(124, 95, 8, 6, '#7a7274').fill('M126 96Q140 110 138 148L130 150L128 112Z', across(['#c83a4a', '#7a1c30'], 126, 140));
	face(glad, 116, 80); glad.fill('M107 78Q106 67 116 67Q127 67 125 78L123 73Q116 70 109 74Z', '#3a2820').fill('M109 84Q110 92 116 93Q122 92 124 84L122 87L110 87Z', '#4a3228').rect(113, 87, 6, 1, '#a85a48').edge('#1c1218');
	const sand = L().fill('M80 118L98 118Q99 128 90 128Q81 127 80 118Z', across(SKIN, 78, 102)).line('M82 119L79 113M87 118L85 110M92 118L92 110M97 119L99 113', 3, SKIN[0]).oval(89, 117, 7, 3, '#ffe0a0').fill('M85 126L93 126L95 164L81 164Z', (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] > 0.3 + (y - 126) / 90 ? '#ffd890' : null)).oval(88, 166, 13, 4, '#ffe0a0').edge('#4a2c1c');
	// The lieutenant who went west.
	const lt = L(); person(lt, 212, 82, { top: ['#6a8ad8', '#34509a', '#1f2e68'], legs: ['#a8c0e8', '#6a86b8', '#40588a'], shoes: '#2a2024', right: [[20, 26], [15, 12]] }).rect(200, 126, 25, 4, '#2a2024').rect(210, 125, 5, 6, '#ffd24a').rect(198, 97, 7, 3, '#ffd24a').rect(219, 97, 7, 3, '#ffd24a'); for (const y of [104, 111, 118]) lt.rect(207, y, 2, 2, '#ffe890').rect(215, y, 2, 2, '#ffe890');
	lt.fill('M202 84Q199 66 212 66Q226 66 222 84L223 94L218 92L206 92L201 94Z', '#a87848'); face(lt, 212, 82, { brow: '#7a5030' }); lt.line('M206 88Q212 85 219 88', 2, '#a87848').fill('M203 76Q203 69 212 69Q222 69 221 76Q212 72 203 76Z', '#b88a54').edge('#141828');
	const wolf = L().line('M250 152Q232 146 228 160Q236 168 248 160', 8, (x, y) => ramp(['#e8dccc', '#a89c98', '#5e586a'], (y - 144) / 20, x, y));
	wolf.fill('M246 162Q244 138 258 126L262 116L262 100L270 108L276 99L281 109L291 114L304 118L305 123L296 127L284 127L284 140L280 164L272 164L271 148L262 164Z', (x, y) => ramp(['#fff8e8', '#d0c4b8', '#8e8488', '#54505e'], (y - 100) / 60 + ((x * 3 + y * 5) % 7 < 2 ? 0.16 : 0), x, y)).fill('M270 126L284 126L282 146L274 142Z', '#fff8e8').line('M284 123L300 123', 1, '#54505e').rect(279, 112, 3, 2, '#ffd24a').rect(280, 112, 1, 2, '#1c1418').rect(302, 117, 4, 3, '#1c1418').line('M265 104L267 110', 2, '#54505e').rect(256, 161, 9, 4, '#fff8e8').rect(271, 161, 11, 4, '#fff8e8').edge('#1c1820');
	const paw = L().oval(165, 169, 8, 6, '#4a2e20').oval(155, 162, 3.4, 4, '#4a2e20').oval(162, 158, 3.4, 4, '#4a2e20').oval(170, 158, 3.4, 4, '#4a2e20').oval(177, 162, 3.4, 4, '#4a2e20').edge('#e8c088');
	const ear = L().line('M306 180Q306 146 298 116', 3, across(['#fff0a8', '#b8842e'], 296, 308)); for (let i = 0; i < 6; i++) { const x = 300 - i * 2.2, y = 120 - i * 9; ear.oval(x - 5, y, 4, 6, round(['#fffbc8', '#ffd860', '#c88a2a'], x - 7, y - 3, 9)).oval(x + 5, y - 3, 4, 6, round(['#ffe890', '#e8b040', '#9a641e'], x + 3, y - 6, 9)).line(`M${x - 7} ${y - 4}L${x - 12} ${y - 14}M${x + 7} ${y - 7}L${x + 10} ${y - 18}`, 1, '#fff0a8'); }
	ear.oval(286, 64, 4, 6, '#ffe890').fill('M304 160Q316 148 319 130Q306 140 304 160Z', '#c8b048').edge('#4a2c14');
	return {
		start: 0.4, bg,
		layers: [{ l: emperor }, { l: thumb, o: 3, dy: (t) => (Math.sin(t * 2) > 0.4 ? 1 : 0) }, { l: glad }, { l: sand, o: 1 }, { l: lt }, { l: wolf }, { l: paw, o: 2 }, { l: ear, o: 0, dx: (t) => Math.round(Math.sin(t * 1.3)) }],
		anim(g, t) {
			g.fillStyle = '#fff0c0'; for (let i = 0; i < 9; i++) { const p = (t * 0.9 + i * 0.13) % 1; g.fillRect(86 + ((i * 5) % 7), Math.round(128 + p * 34), 1, 2); }
			g.fillStyle = '#fff8d0'; for (let i = 0; i < 20; i++) { const x = (i * 37 + t * 14) % 330 - 5, y = 118 + ((i * 13) % 26) + Math.sin(t * 1.4 + i) * 2; if (x < 76 || x > 226) g.fillRect(Math.round(x), Math.round(y), 2, 1); }
		},
	};
}

/** 5D. A bath house for spirits, high above the bamboo. */
function bathhouse() {
	const bg = L(), rnd = random(113);
	bg.rect(0, 0, W, H, down(['#1c1a4a', '#3c2a6a', '#7a3a7a', '#d8607a', '#ff9a6a'], 0, 120));
	for (let i = 0; i < 40; i++) bg.set(Math.floor(rnd() * W), Math.floor(rnd() * 40), '#fff0f8');
	bg.fill('M44 17A14 14 0 1 0 53 36A12 12 0 0 1 44 17Z', '#fff4d8');
	bg.fill('M0 110L40 84L78 104L130 80L190 106L250 88L320 108L320 180L0 180Z', down(['#6a3a70', '#2c2450'], 80, 150));
	// The bath house, every window lit.
	const roof = (x, y, w) => bg.fill(`M${x - 10} ${y + 9}Q${x + 2} ${y + 6} ${x + 8} ${y - 4}L${x + w - 8} ${y - 4}Q${x + w - 2} ${y + 6} ${x + w + 10} ${y + 9}L${x + w} ${y + 11}L${x} ${y + 11}Z`, down(['#5a9a8a', '#2a5a68', '#1c3448'], y - 4, y + 11));
	for (const [x, y, w, h] of [[136, 22, 44, 18], [126, 48, 66, 20], [116, 78, 88, 30]]) { bg.rect(x, y, w, h, across(['#e85a4a', '#b0343e', '#6a1c38'], x, x + w)); for (let i = x + 4; i < x + w - 5; i += 10) bg.rect(i, y + 6, 6, h - 10, '#ffd860').rect(i + 2, y + 6, 1, h - 10, '#c8602e'); roof(x, y - 6, w); }
	bg.rect(192, 26, 8, 52, '#4a2c4a').rect(190, 24, 12, 4, '#7a4a5a');
	bg.fill('M106 108L214 108L222 134L98 134Z', down(['#6a4a60', '#2c2448'], 108, 134));
	// The red bridge.
	bg.fill('M0 142Q160 112 320 142L320 180L0 180Z', down(['#e8a878', '#a8645a', '#5a3450'], 118, 180)); for (let x = 0; x < W; x += 12) bg.line(`M${x} ${142 - 28 * (1 - ((x - 160) / 160) ** 2) * 0.55}L${160 + (x - 160) * 1.5} 180`, 1, '#7a4450');
	bg.line('M0 124Q160 94 320 124', 4, across(['#ff7a5a', '#c82e3a'], 0, W)).line('M0 134Q160 106 320 134', 2, '#a82438'); for (let x = 6; x < W; x += 28) { const y = 124 - 15 * (1 - ((x - 160) / 160) ** 2); bg.rect(x, y - 5, 5, 20, '#c82e3a').rect(x, y - 7, 5, 3, '#ffd24a'); }
	// Bamboo, with a swordswoman on the tips.
	const reed = (x, lean, top) => { bg.line(`M${x} 180Q${x + lean * 0.3} 100 ${x + lean} ${top}`, 5, across(['#c8e870', '#6aa848', '#2c6440'], x + Math.min(0, lean) - 2, x + Math.max(0, lean) + 3)); for (let i = 0; i < 6; i++) { const p = i / 6, px = x + lean * p * p, py = 180 - (180 - top) * p; bg.rect(px - 3, py, 6, 1, '#2c6440'); if (i > 2) bg.fill(`M${px} ${py}Q${px + 10} ${py - 8} ${px + 20} ${py + 2}Q${px + 9} ${py + 2} ${px} ${py}ZM${px} ${py - 6}Q${px - 10} ${py - 12} ${px - 18} ${py - 3}Q${px - 8} ${py - 4} ${px} ${py - 6}Z`, i % 2 ? '#7ab84a' : '#3f8444'); } };
	reed(232, 10, 60); reed(304, -20, 20); reed(316, -4, 44); reed(282, -16, 66); reed(6, 10, 30); reed(24, 16, 62);
	const jump = L().fill('M250 46Q262 38 272 46L284 70L298 84L282 82L268 74L250 84L236 82L250 66Z', across(['#ffffff', '#d8d0f0', '#8a80b8'], 238, 292)).line('M268 78L278 92M256 80L250 94', 4, '#d8d0f0').rect(276, 90, 6, 3, '#1c1a28').rect(246, 92, 6, 3, '#1c1a28').line('M252 48L238 46', 5, '#f0ecff').line('M270 48L282 40', 5, '#c0b8e0').rect(251, 56, 20, 3, '#6a78b0').oval(261, 34, 6, 7, across(SKIN, 254, 268)).fill('M254 34Q252 24 262 24Q272 25 269 38L276 48L268 44L266 32Q260 29 256 32Z', '#1c1826').rect(258, 34, 2, 1, '#1a1018').rect(263, 34, 2, 1, '#1a1018').rect(260, 38, 3, 1, '#a84a48').edge('#141024');
	const sword = L().line('M234 46L198 30', 3, across(['#e8fff0', '#7af0b0', '#2ca878'], 198, 236)).line('M200 30L232 44', 1, '#ffffff').line('M235 41L232 51', 3, '#ffd24a').line('M235 46L244 49', 4, '#1f6a50').edge('#0c2420').edge('#a8ffd0');
	// A quiet guest in a white mask, holding out a ticket.
	const guest = L().fill('M96 178Q92 120 98 98Q102 80 116 80Q130 80 134 98Q140 122 138 178Z', across(['#4a4468', '#262238', '#120f1e'], 94, 138)).line('M102 116L84 126', 7, '#262238').oval(116, 97, 11, 14, across(['#ffffff', '#e8e4f0', '#a8a0c0'], 105, 128)).oval(112, 95, 2.4, 1.8, '#1c1828').oval(121, 95, 2.4, 1.8, '#1c1828').line('M112 88L112 91M121 88L121 91M112 99L112 103M121 99L121 103', 2, '#9a5ab0').line('M113 106L120 106', 2, '#1c1828').edge('#0c0a14');
	const ticket = L().fill('M58 118L84 114L87 128L61 132Z', across(['#fffbe8', '#f0d8a0', '#c8a068'], 58, 87)).line('M62 121L80 118M63 125L74 123', 1, '#c83a4a').oval(80, 124, 2.4, 2.4, '#c83a4a').edge('#241624');
	// The girl raised by wolves.
	const girl = L().fill('M168 104Q184 92 202 104L212 140L198 144L172 144L160 140Z', (x, y) => ramp(['#ffffff', '#e8e4f0', '#b0a8c8'], (x - 160) / 52 + ((x + y * 2) % 7 < 2 ? 0.14 : 0), x, y)).fill('M174 112L196 112L200 150L170 150Z', across(['#7a70a8', '#4a4078'], 170, 200)).line('M178 150L176 168M192 150L195 168', 6, SKIN[1]).rect(170, 166, 10, 5, '#6a4438').rect(191, 166, 10, 5, '#6a4438').line('M202 112L212 126L206 134', 5, SKIN[1]).line('M170 112L160 126L166 134', 5, SKIN[0]); face(girl, 185, 86, { brow: '#3a2820' });
	girl.fill('M175 90Q172 72 185 72Q199 72 195 90L191 80Q185 77 179 80Z', '#4a3228').fill('M180 88L184 88L182 95ZM187 88L191 88L189 95Z', '#d8283c').fill('M173 78Q172 60 185 60Q199 60 197 78Q185 70 173 78Z', across(['#ff7a6a', '#d8343e', '#8a1c34'], 173, 198)).oval(180, 70, 2.4, 3, '#fffbe0').oval(190, 70, 2.4, 3, '#fffbe0').fill('M174 66L170 54L180 62ZM196 66L201 54L190 62Z', '#ffffff').edge('#1a1020');
	const spirit = L().fill('M26 176Q24 160 30 156Q40 153 46 157Q51 162 49 176Z', across(['#ffffff', '#e0f4e8', '#a0c8c0'], 25, 51)).line('M27 162L19 170M48 162L55 169', 3, '#e0f4e8').fill('M22 146Q22 132 36 131Q53 130 54 144Q55 157 39 158Q24 158 22 146Z', across(['#ffffff', '#ecfaf0', '#a8d0c4'], 22, 56)).oval(31, 143, 3, 3.4, '#1c2a30').oval(44, 141, 4, 3, '#1c2a30').oval(38, 151, 2, 2.6, '#1c2a30').edge('#1c3040');
	const table = L().rect(222, 150, 94, 6, down(['#e8946a', '#8a4448'], 150, 156)).rect(228, 156, 6, 24, '#6a3040').rect(304, 156, 6, 24, '#6a3040').edge('#1a0f1c');
	const food = L().oval(268, 146, 36, 6, down(['#ffffff', '#a8b8d8'], 140, 152)).oval(268, 144, 30, 4, '#d0dcf0').oval(252, 137, 12, 9, round(['#ffd890', '#d8843a', '#8a4424'], 248, 132, 16)).line('M242 137L234 131', 3, '#fff4e0').oval(274, 138, 8, 7, round(['#fff8f0', '#f0d8d0', '#c09a98'], 271, 134, 12)).oval(287, 139, 8, 6, round(['#fff8f0', '#f0d8d0', '#c09a98'], 284, 136, 11)).oval(268, 129, 8, 6, round(['#ff9a6a', '#d8442e', '#8a1f28'], 265, 126, 11)).oval(281, 130, 6, 5, round(['#c8f08a', '#5aa848', '#2c6440'], 279, 128, 8)).edge('#241420');
	return {
		start: 0.5, bg,
		layers: [{ l: jump, dy: (t) => Math.round(Math.sin(t * 1.2) * 3) }, { l: sword, o: 0, dy: (t) => Math.round(Math.sin(t * 1.2) * 3) }, { l: guest }, { l: ticket, o: 1 }, { l: girl }, { l: spirit, o: 2, dx: (t) => (Math.sin(t * 14) > 0.4 && Math.sin(t) > 0.3 ? 1 : 0) }, { l: table }, { l: food, o: 3 }],
		anim(g, t) {
			for (let i = 0; i < 4; i++) { const p = (t * 0.35 + i * 0.25) % 1; g.fillStyle = p < 0.5 ? '#f0d8e8' : '#a07aa0'; g.fillRect(Math.round(195 + Math.sin(t + i * 2) * 3 + p * 8), Math.round(22 - p * 20), 3, 3); g.fillStyle = '#fff4f0'; g.fillRect(Math.round(256 + i * 9 + Math.sin(t * 2 + i) * 2), Math.round(124 - p * 14), 1, 2); }
			for (let i = 0; i < 12; i++) { const p = (t * 0.1 + i * 0.13) % 1; g.fillStyle = Math.sin(t * 2 + i * 2) > 0 ? '#a8ffd8' : '#5ac8a8'; g.fillRect(Math.round(10 + ((i * 47) % 300)), Math.round(170 - p * 80), 1, 1); }
		},
	};
}

export default { '5A': cliffs, '5B': swamp, '5C': wheat, '5D': bathhouse };
