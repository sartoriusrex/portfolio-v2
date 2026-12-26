import { W, H, L, BAYER, SKIN, across, dist, down, face, ramp, random, round } from '../pixel.js';

const GOLD = ['#fffbc8', '#ffe066', '#f0b42a', '#b8781a', '#6a3d10'];

/** 2A. The Goonies far off by their ship; up close, a lawn as two shrunken kids see it. */
function cave() {
	const bg = L(), rnd = random(41);
	bg.rect(0, 0, W, H, (x, y) => ramp(['#5a9aa0', '#38707e', '#234c60', '#163446', '#0d2030', '#08131f'], dist(x, y * 1.2, 142, 60) / 190, x, y));
	// Far away: the lagoon with the ship, lit from a hole in the roof. Drawn big, then moved back.
	const K = 0.66, X = (x) => (x - 142) * K + 146, Y = (y) => (y - 116) * K + 88;
	const far = (d) => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${X(+x).toFixed(1)} ${Y(+y).toFixed(1)}`);
	bg.fill(far('M50 116Q46 34 104 16Q150 -2 200 22Q240 44 234 116Z'), down(['#e8f4c8', '#a8dcc0', '#6abcb0', '#4a9a9c'], 14, 88));
	bg.fill(far('M128 6L160 6L196 116L94 116Z'), (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] > 0.55 ? '#f8ffe0' : null));
	bg.fill(far('M92 92Q100 106 112 110L176 110Q190 104 196 84L182 90L108 92Z'), down(['#a0704a', '#6a4a3a', '#443638'], 66, 84)).line(far('M96 97L188 96'), 1, '#d0a060').line(far('M92 92L74 82'), 1, '#6a4a3a');
	for (const [x, a] of [[117, 34], [143, 24], [169, 36]]) bg.line(far(`M${x} ${a}L${x} 92`), 2, '#5a4438');
	for (const [x, y, w, h] of [[117, 38, 24, 17], [117, 60, 30, 22], [143, 29, 26, 18], [143, 51, 34, 27], [169, 40, 20, 16], [169, 60, 26, 18]]) bg.fill(far(`M${x - w / 2} ${y}L${x + w / 2} ${y}Q${x + w / 2 + 5} ${y + h / 2} ${x + w / 2} ${y + h}L${x - w / 2} ${y + h}Q${x - w / 2 + 5} ${y + h / 2} ${x - w / 2} ${y}Z`), across(['#fff8e0', '#e0d4b8', '#b0a494'], X(x - w / 2), X(x + w / 2 + 4)));
	bg.rect(146, 21, 9, 6, '#24222c').rect(148, 23, 1, 1, '#fff8e0').rect(151, 23, 1, 1, '#fff8e0').rect(149, 25, 2, 1, '#fff8e0');
	bg.rect(85, 84, 122, 14, down(['#a0e8d8', '#5ab0b0', '#357c88'], 84, 98));
	for (const [x, h] of [[92, 26], [102, 16], [180, 13], [194, 22], [203, 32]]) bg.fill(`M${x - 4} 0L${x + 4} 0L${x} ${h}Z`, across(['#38707e', '#163446'], x - 4, x + 4));
	// The kids in raincoats on the far shore, no bigger than they look from here.
	bg.fill('M62 92Q84 84 108 88Q122 90 128 98L128 108L56 108Z', down(['#5a8a82', '#2f5a60'], 85, 106));
	for (const [x, y, c, h] of [[86, 70, '#e8c04a', '#4a3028'], [94, 68, '#c84a40', '#2a2024'], [102, 70, '#4a80b8', '#b8863e'], [110, 72, '#6a9a4a', '#3a2820']]) bg.rect(x - 2, y + 14, 2, 5, '#2c3c54').rect(x + 1, y + 14, 2, 5, '#2c3c54').fill(`M${x - 2} ${y + 5}L${x + 3} ${y + 5}L${x + 4} ${y + 15}L${x - 3} ${y + 15}Z`, c).oval(x + 0.5, y + 2.5, 2.4, 2.8, '#e8b888').rect(x - 2, y - 1, 5, 2, h);
	bg.rect(80, 80, 3, 4, '#fff4a0').rect(80, 79, 3, 1, '#3a3a40').line('M84 78L82 79', 1, '#e8c04a');
	// Up close: the lawn. Crumbs of earth like boulders.
	bg.fill('M0 112Q60 98 130 106Q220 114 320 100L320 180L0 180Z', (x, y) => ramp(['#c8b070', '#94824e', '#5e5a38', '#35402c', '#1c2822'], (y - 100) / 84 + Math.abs(x - 150) / 420, x, y));
	for (let i = 0; i < 26; i++) { const x = rnd() * W, y = 116 + rnd() * 60, r = 2 + rnd() * 5; bg.oval(x, y + 1, r, r * 0.6, '#2c3224').oval(x, y, r, r * 0.6, round(['#d8c088', '#94804e', '#5a5034'], x - r * 0.4, y - r * 0.4, r * 1.5)); }
	const blade = (l, x, w, lean, top, y) => l.fill(`M${x} ${y}Q${x + lean * 0.2} ${(y + top) / 2} ${x + lean} ${top}Q${x + w + lean * 0.4} ${(y + top) / 2} ${x + w} ${y}Z`, across(['#d8f078', '#8ac83e', '#4a8e30', '#1f5a2c'], x + Math.min(0, lean), x + w + Math.max(0, lean) * 0.6)).line(`M${x + w / 2} ${y}Q${x + w / 2 + lean * 0.3} ${(y + top) / 2} ${x + lean} ${top + 8}`, 1, '#c8e868');
	for (const a of [[34, 13, 16, 20, 136], [52, 11, -12, 48, 130], [226, 12, 14, 34, 132], [244, 12, -10, 10, 134]]) blade(bg, ...a);
	// The sprinkler: a tower from down here.
	const spray = L().rect(269, 44, 16, 96, across(['#d8e4e8', '#8a9aa4', '#38444e'], 269, 285)).rect(266, 78, 22, 6, across(['#ffe066', '#8a5214'], 266, 288)).fill('M252 26L302 26L294 46L260 46Z', across(['#ffe066', '#e09a20', '#8a5214'], 252, 302)).rect(246, 18, 62, 9, across(['#f0f8f8', '#9aacb4', '#4a5a64'], 246, 308)).fill('M254 138L300 138L306 150L248 150Z', across(['#f07a4a', '#a83a28', '#5a1c1c'], 248, 306));
	for (let x = 251; x < 306; x += 9) spray.rect(x, 21, 4, 3, '#1c2830');
	spray.edge('#101c20');
	const front = L();
	for (const a of [[-8, 20, 16, -10, 186], [16, 15, -14, 26, 184], [296, 17, 14, -6, 186], [312, 18, -12, 34, 186]]) blade(front, ...a);
	front.edge('#123020');
	// An ant, and two kids just small enough to ride it.
	const ant = L();
	ant.line('M147 128L141 139L137 140M153 129L152 140M160 128L166 138L170 139', 1, '#5a2418').oval(165, 122, 10, 6.4, round(['#f0905a', '#b04a2c', '#5a2018'], 162, 119, 12)).oval(152, 124, 5.6, 4.2, round(['#f0905a', '#a84428', '#5a2018'], 150, 122, 8)).oval(141, 122, 6.4, 5.4, round(['#f8a868', '#b84c2c', '#5a2018'], 138, 119, 9)).line('M139 117L133 110L129 111M142 117L141 109L137 107', 1, '#7a3020').oval(138, 121, 1.4, 1.8, '#140a0c');
	for (const [x, c, h] of [[150, '#f05a80', '#f0c850'], [156, '#4a90e0', '#3a2620']]) ant.rect(x - 1, 115, 4, 6, c).rect(x - 1, 111, 4, 4, SKIN[0]).rect(x - 1, 110, 4, 2, h).rect(x - 1, 120, 2, 4, '#3a4a68');
	ant.edge('#160c10');
	const key = L().oval(38, 146, 14, 13, across(['#fffbe8', '#e0d0a8', '#a08a68'], 24, 52)).rect(31, 154, 14, 9, across(['#f4e8c8', '#b09a74'], 30, 46)).rect(31, 143, 5, 6, '#2a201c').rect(41, 143, 5, 6, '#2a201c').fill('M38 150L41 154L36 154Z', '#2a201c').line('M34 158L34 162M38 158L38 162M42 158L42 162', 1, '#6a5848').line('M50 152L84 168', 6, across(['#f0e4c0', '#b8a07a'], 48, 86)).line('M72 163L67 173M80 167L75 177', 4, '#d8c8a0').edge('#1a1410');
	const coin = L().oval(109, 146, 19, 21, '#6a3d10').oval(106, 145, 19, 21, round(GOLD, 98, 133, 36)).oval(106, 145, 15, 16.6, '#c8881e').oval(106, 145, 13.6, 15.2, round(GOLD, 99, 135, 32)).rect(105, 134, 3, 22, '#8a4f0c').rect(96, 143, 21, 3, '#8a4f0c').rect(98, 136, 4, 4, '#2a1608').rect(111, 149, 4, 3, '#2a1608').rect(111, 137, 3, 3, '#2a1608').edge('#2a1808');
	const cookie = L().oval(207, 160, 45, 16, '#7a4422').oval(206, 154, 45, 18, (x, y) => ramp(['#f8d890', '#e0a858', '#b8783a', '#8a5228'], (y - 136) / 36 + (((x * 7 + y * 13) >> 2) % 5 === 0 ? 0.2 : 0), x, y));
	for (const [x, y] of [[180, 150], [196, 144], [214, 148], [232, 155], [190, 161], [212, 163], [222, 142]]) cookie.oval(x, y, 3.6, 2.6, '#5a2c30').rect(Math.round(x) - 2, y - 2, 2, 1, '#a86a6e');
	cookie.edge('#2a160e');
	return {
		start: 0.35, bg,
		layers: [{ l: spray, o: 3 }, { l: ant, dy: (t) => (Math.sin(t * 5) > 0 ? 1 : 0) }, { l: front }, { l: key, o: 0 }, { l: coin, o: 1 }, { l: cookie, o: 2 }],
		anim(g, t) {
			// Drops as big as a car, if you are the size of an ant.
			for (let i = 0; i < 18; i++) { const p = (t * 0.45 + i * 0.137) % 1, d = i % 2 ? 1 : -1, x = Math.round(277 + d * (18 + p * (14 + (i % 5) * 9))), y = Math.round(18 - Math.sin(p * 3) * 14 + p * p * 96), s = i % 3 ? 3 : 4; g.fillStyle = '#8adcf0'; g.fillRect(x, y, s, s + 1); g.fillStyle = '#ffffff'; g.fillRect(x, y, 1, 2); }
			g.fillStyle = '#e8fff0'; for (let i = 0; i < 8; i++) g.fillRect(Math.round(130 + ((i * 31 + t * 3) % 76)), 86 + ((i * 5) % 11), 3, 1);
			g.fillStyle = Math.sin(t * 7) > 0 ? '#ffffff' : '#ffe890'; g.fillRect(81, 81, 1, 2);
		},
	};
}

/** 2B. A temple, with rails that run into a mine. */
function temple() {
	const bg = L(), rnd = random(17);
	const stone = ['#e8c078', '#b88a50', '#80603e', '#523f32', '#332a28', '#1c181c'];
	bg.rect(0, 0, W, H, (x, y) => { const r = Math.floor(y / 18), m = y % 18 === 0 || (x + (r & 1) * 20) % 40 === 0; return ramp(stone, dist(x, y * 1.1, 160, 84) / 200 + 0.08 + (m ? 0.2 : 0) + (((x >> 3) * 5 + r * 7) % 6 === 0 ? 0.05 : 0), x, y); });
	bg.rect(0, 138, W, 42, (x, y) => ramp(stone, Math.abs(x - 160) / 220 + (y - 138) / 90 + ((x + y * 2) % 46 === 0 || (y - 138) % 14 === 0 ? 0.2 : 0), x, y));
	// Pillars with faces cut into them.
	for (const x of [96, 208]) { bg.rect(x, 0, 24, 138, across(['#d8ac68', '#8a6440', '#3a2c28'], x, x + 24)).rect(x - 3, 128, 30, 10, across(['#d8ac68', '#4a3830'], x - 3, x + 27)); for (const y of [18, 62]) bg.rect(x + 4, y, 16, 24, '#6a4c36').rect(x + 6, y + 5, 4, 4, '#1c181c').rect(x + 14, y + 5, 4, 4, '#1c181c').rect(x + 10, y + 9, 4, 5, '#a8824e').rect(x + 7, y + 17, 10, 4, '#1c181c').rect(x + 8, y + 17, 2, 2, '#e8c078').rect(x + 13, y + 17, 2, 2, '#e8c078'); }
	bg.fill('M136 0L184 0L206 138L114 138Z', (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] > 0.52 + y / 500 ? '#fff0b0' : null));
	// The altar.
	bg.rect(140, 98, 40, 8, down(['#fff0b8', '#c89a58'], 98, 106)).rect(145, 106, 30, 30, across(['#d8ac68', '#80603e', '#44342c'], 145, 175)).rect(136, 134, 48, 8, down(['#e8c078', '#5a4434'], 134, 142)).rect(151, 112, 18, 14, '#5a4434').rect(155, 116, 3, 3, '#e8c078').rect(162, 116, 3, 3, '#e8c078');
	// The mine on the right.
	bg.fill('M240 146L240 86Q246 62 274 60Q306 62 312 88L314 146Z', round(['#3a2018', '#1a1014', '#0a080c'], 300, 140, 80)).line('M240 146L240 86M313 146L312 86M236 84L318 82', 5, '#7a4a2a').line('M238 84L316 82', 1, '#d89a50');
	bg.line('M282 122L236 180M296 122L292 180', 2, '#a8a8a0'); for (let i = 0; i < 6; i++) bg.rect(276 - i * 8, 126 + i * 9, 24 + i * 7, 3, '#5a3824');
	// Shelf with the wrong cups.
	bg.rect(4, 72, 80, 5, (x, y) => (y === 72 ? '#f0cc88' : '#6a4c36')).rect(4, 28, 80, 44, down(['#2a2022', '#44342e'], 28, 72));
	for (const [x, c] of [[10, '#ffd24a'], [26, '#e8e8f0'], [66, '#ffd24a']]) bg.fill(`M${x} 48L${x + 12} 48Q${x + 11} 60 ${x + 6} 61Q${x + 1} 60 ${x} 48Z`, across(['#fffbe0', c, '#7a5020'], x, x + 12)).rect(x + 5, 61, 2, 7, c).rect(x + 2, 68, 9, 3, c).rect(x + 5, 52, 2, 2, '#d8283c');
	// The big round stone, on its way.
	const rock = L().oval(212, 8, 40, 38, (x, y) => ramp(['#f0d090', '#b08a5a', '#745840', '#44342e', '#241c20'], dist(x, y, 196, -8) / 62 + (((x * 3 + y * 5) >> 4) % 4 === 0 ? 0.08 : 0), x, y)).edge('#141014');
	// The professor, with a bag of sand, bareheaded.
	const man = L();
	man.line('M104 124L96 142L98 160', 9, across(['#c8a878', '#8a6c4c', '#4e3c30'], 92, 110)).line('M112 124L122 140L118 160', 9, across(['#a88a60', '#6a5240', '#3a2c28'], 108, 126)).fill('M92 160L104 160L106 167L88 167Z', '#4a2c1c').fill('M112 160L124 160L128 167L112 167Z', '#38201a');
	man.fill('M94 84Q108 76 121 84L119 124L97 124Z', across(['#a87848', '#74492c', '#42281e'], 93, 122)).fill('M103 82L113 82L112 122L104 122Z', across(['#f0e4c0', '#b8a880'], 103, 113)).rect(98, 118, 22, 4, '#2a1a16').rect(107, 118, 4, 4, '#ffd24a').line('M96 86L112 120', 2, '#c89a58');
	man.line('M97 88L90 102L94 114', 7, across(['#a87848', '#5a3824'], 86, 100)).line('M119 88L132 94L140 88', 7, across(['#74492c', '#42281e'], 116, 144)).oval(142, 86, 3.4, 3.4, SKIN[1]).fill('M136 74Q142 70 147 75L149 84L136 84Z', across(['#d8b880', '#8a6844'], 136, 149)).oval(94, 116, 3.6, 3.6, SKIN[0]);
	man.line('M94 118m-7 0a7 5 0 1 0 14 0a7 5 0 1 0 -14 0M88 121Q84 134 94 138', 2, '#3a2018');
	face(man, 108, 68); man.fill('M99 66Q97 54 108 53Q120 53 117 67L114 60Q107 57 102 61Z', '#5a3a22').fill('M101 72Q104 80 108 81Q113 80 116 72L116 75Q113 82 108 82Q103 82 100 75Z', '#a87850').edge('#1c1214');
	// Snakes. It had to be.
	const snakes = L();
	for (const [x, y, c] of [[26, 154, '#7ab84a'], [58, 168, '#c88a3a'], [190, 170, '#7ab84a'], [214, 160, '#c85a3a']]) snakes.line(`M${x} ${y}q5 -7 10 0t10 0t10 -2`, 3, across([c, '#3a4a2a'], x - 4, x + 44)).line(`M${x + 30} ${y - 2}l3 -4`, 4, c).rect(x + 33, y - 7, 1, 1, '#140c10').line(`M${x + 35} ${y - 7}l3 -1`, 1, '#e83a4a');
	snakes.edge('#1c1416');
	const cup = L().fill('M43 46L57 46Q56 60 51 62Q44 60 43 46Z', across(['#d8a468', '#94623a', '#553420'], 43, 58)).rect(48, 62, 4, 6, '#94623a').rect(45, 68, 11, 3, '#74492c').line('M44 52L56 52', 1, '#553420').edge('#140e10');
	const hat = L().oval(152, 166, 24, 6, across(['#a87040', '#6e4428', '#3a221a'], 128, 176)).fill('M138 165Q138 150 146 149Q152 153 158 149Q167 151 166 165Z', across(['#b87c48', '#7c4c2c', '#44281c'], 137, 168)).rect(138, 160, 29, 4, '#2a1814').edge('#140c0e');
	const cart = L().fill('M246 110L300 106L294 140L254 142Z', across(['#a8b0b0', '#6a7478', '#343c44'], 246, 300)).line('M246 110L300 106', 3, '#d0d8d4').line('M258 112L262 140M280 110L280 139', 2, '#4a545a').oval(262, 145, 6, 6, '#2a2c34').oval(286, 143, 6, 6, '#2a2c34').oval(262, 145, 2, 2, '#c8d0d0').oval(286, 143, 2, 2, '#c8d0d0').fill('M254 108L262 100L276 102L292 104L294 107Z', across(['#8ae0e8', '#e878c0', '#ffd24a'], 254, 294)).edge('#120e12');
	const idol = L().oval(160, 78, 7.4, 8.4, round(GOLD, 156, 73, 16)).fill('M151 98L152 88Q160 83 168 88L169 98Z', across(GOLD, 150, 172)).rect(154, 75, 4, 3, '#6a3d10').rect(162, 75, 4, 3, '#6a3d10').rect(156, 81, 8, 3, '#6a3d10').rect(157, 82, 6, 1, '#fffbc8').rect(154, 68, 12, 2, '#b8781a').line('M154 91Q160 96 166 91', 2, '#8a4f0c').edge('#3a200a');
	return {
		start: 0.45, bg,
		layers: [{ l: rock, dy: (t) => Math.round(Math.sin(t * 1.5) * 2) }, { l: cup, o: 0 }, { l: cart, o: 2 }, { l: idol, o: 3 }, { l: man }, { l: snakes, dx: (t) => Math.round(Math.sin(t * 2) * 2) }, { l: hat, o: 1 }],
		anim(g, t) {
			for (const x of [88, 236]) for (let i = 0; i < 16; i++) { const p = (i * 0.21 + t * 1.3) % 1; g.fillStyle = p < 0.3 ? '#fffbc8' : p < 0.6 ? '#ffb43a' : '#d84a1e'; g.fillRect(Math.round(x + Math.sin(i * 5 + t * 6) * 4 * (1 - p)), Math.round(50 - p * 18), 2, 2); }
			g.fillStyle = '#6a4024'; g.fillRect(87, 52, 4, 16); g.fillRect(235, 52, 4, 16);
			g.fillStyle = '#ffeeb0'; for (let i = 0; i < 14; i++) { const p = (i * 0.618 + t * 0.05) % 1; g.fillRect(Math.round(136 + ((i * 17) % 48) + Math.sin(t + i) * 3), Math.round(p * 120), 1, 1); }
			const k = Math.floor(t * 3) % 12; if (k < 3) { g.fillStyle = '#ffffff'; g.fillRect(155 + k, 68, 1, 5); g.fillRect(153 + k, 70, 5, 1); }
		},
	};
}

/** 2C. A tomb under a neon alley. */
function tomb() {
	const bg = L(), rnd = random(29), MID = 88;
	// Upstairs: a wet alley at night.
	bg.rect(0, 0, W, MID, (x, y) => ramp(['#7a3a7a', '#4a2a68', '#2a1e50', '#181638', '#0e0e24'], dist(x, y, 200, 30) / 210, x, y));
	for (const [x, w, a] of [[0, 62, '#2c2450'], [62, 44, '#1c1a40'], [246, 74, '#2c2450']]) { bg.rect(x, 0, w, 78, across([a, '#12122c'], x, x + w)); for (let i = 0; i < 9; i++) bg.rect(x + 5 + (i % 3) * 14, 8 + Math.floor(i / 3) * 20, 8, 11, rnd() > 0.5 ? '#ffc860' : '#3a3468'); }
	bg.rect(0, 76, W, 12, down(['#5a4a78', '#2a2448'], 76, 88));
	for (const [x, c] of [[70, '#ff4a7a'], [92, '#4af0e0']]) { bg.rect(x, 12, 13, 46, '#140e28').line(`M${x + 1} 12L${x + 12} 12L${x + 12} 57L${x + 1} 57Z`, 1, c); for (let i = 0; i < 3; i++) bg.rect(x + 3, 16 + i * 14, 7, 1, c).rect(x + 6, 16 + i * 14, 1, 9, c).rect(x + 3, 20 + i * 14, 7, 1, c).rect(x + 4, 24 + i * 14, 2, 1, c).rect(x + 8, 24 + i * 14, 2, 1, c); }
	bg.line('M0 8Q80 24 160 8T320 10', 1, '#0e0e24'); for (const x of [30, 130, 176, 232, 290]) bg.oval(x, 20, 7, 6, round(['#ffe890', '#ff6a3a', '#b0242e'], x - 2, 18, 9)).rect(x - 3, 13, 6, 2, '#3a1820').rect(x - 1, 26, 2, 5, '#ffc860');
	// The truck.
	bg.rect(252, 28, 60, 48, across(['#e8e4e8', '#a8a0b8', '#5a5478'], 252, 312)).rect(252, 46, 60, 5, '#d8344a').fill('M226 76L226 52L236 38L252 38L252 76Z', across(['#8ab8e0', '#4a74a8', '#28406e'], 226, 252)).fill('M230 52L237 42L247 42L247 54L230 54Z', '#d8f0f0').rect(224, 60, 5, 8, '#fff8c0').rect(222, 70, 32, 5, '#c0c8d0');
	for (const x of [238, 268, 298]) bg.oval(x, 78, 7, 7, '#0c0a14').oval(x, 78, 3, 3, '#b0b8c0');
	// The ground between, and downstairs.
	bg.rect(0, MID, W, 7, (x, y) => ramp(['#8a7a9a', '#4a3a4a', '#2a2028'], (y - MID) / 7 + (((x >> 3) + y) % 3) * 0.12, x, y));
	bg.rect(0, 95, W, 85, (x, y) => { const m = (y - 95) % 17 === 0 || (x + (Math.floor((y - 95) / 17) & 1) * 22) % 44 === 0; return ramp(['#ffd890', '#d89c50', '#96643a', '#5a3c2c', '#2e2222', '#181418'], dist(x, y * 1.3, 160, 190) / 190 + (m ? 0.17 : 0), x, y); });
	bg.rect(0, 160, W, 20, down(['#c88c48', '#7a5232', '#3a2824'], 160, 180));
	for (const [x, k] of [[76, 0], [92, 1], [108, 2], [212, 1], [228, 0], [244, 2]]) { const c = '#4a2e22'; if (k === 0) bg.oval(x, 116, 4, 3, c).rect(x - 1, 119, 2, 9, c).rect(x - 4, 122, 8, 1, c); if (k === 1) bg.line(`M${x - 5} 116Q${x} 110 ${x + 5} 116Q${x} 121 ${x - 5} 116M${x} 119L${x + 3} 126`, 1, c).rect(x - 1, 115, 2, 2, c); if (k === 2) bg.fill(`M${x - 4} 128L${x - 3} 116L${x} 110L${x + 3} 116L${x + 5} 128Z`, c); }
	// The trucker, in a tank top.
	const jack = L();
	jack.line('M140 62L137 84', 7, across(['#7aa0c8', '#3c5a88'], 134, 144)).line('M149 62L153 84', 7, across(['#5a80a8', '#28406a'], 146, 158)).fill('M131 82L141 82L141 88L128 88Z', '#5a3424').fill('M149 82L158 82L162 88L149 88Z', '#44281e');
	jack.fill('M135 38Q145 34 155 38L153 64L137 64Z', across(['#fffbf0', '#e0d8d0', '#a098a8'], 134, 156)).rect(141, 45, 8, 6, '#e85a3a').rect(143, 47, 4, 2, '#ffd24a').line('M136 40L126 52L134 60', 6, across(SKIN, 122, 138)).line('M154 40L164 50L172 44', 6, across(['#e0a071', '#ab6b4c'], 152, 174));
	jack.line('M172 44L180 32', 2, '#e8f0f0').rect(169, 43, 6, 3, '#5a3424'); jack.rect(141, 32, 8, 6, SKIN[2]).oval(145, 25, 6.6, 8, across(SKIN, 138, 154)).fill('M137 26Q135 14 146 14Q156 14 153 32L150 34L150 22Q145 19 140 22L140 34L137 33Z', '#a87038').rect(141, 24, 2, 1, '#1a1018').rect(147, 24, 2, 1, '#1a1018').rect(143, 29, 4, 1, '#7a3a30').edge('#0c0a18');
	// A storm wizard under a very wide hat.
	const storm = L().fill('M196 78L200 44Q208 38 217 44L222 78Z', across(['#8a94c8', '#4a5090', '#242858'], 196, 222)).line('M201 48L190 58M216 48L228 56', 6, '#5a62a0').oval(209, 36, 6, 7, across(SKIN, 202, 217)).fill('M186 32Q209 14 232 32Q209 36 186 32Z', across(['#f0d890', '#b88a4a', '#6a4a30'], 186, 232)).rect(205, 36, 2, 1, '#e8ffff').rect(211, 36, 2, 1, '#e8ffff').rect(206, 40, 6, 1, '#5a2824').edge('#0c0a18');
	// The mummy climbs out.
	const mum = L().fill('M130 178L134 126Q160 112 186 126L190 178Z', across(['#ffe28a', '#d89a30', '#8a5a1c', '#4a2c14'], 130, 190)).fill('M138 178L141 131Q160 120 179 131L182 178Z', '#120c10');
	mum.fill('M147 178L149 142Q160 134 172 142L174 178Z', across(['#e8dcb8', '#b0a07c', '#6a5c4a'], 146, 175)).line('M150 146L134 142L126 126', 6, across(['#e8dcb8', '#a0906c'], 122, 152)).line('M171 146L186 140L194 124', 6, across(['#b0a07c', '#6a5c4a'], 168, 196)).oval(160, 129, 8, 9.6, across(['#f0e6c4', '#b8a884', '#6a5c4a'], 151, 170));
	for (let y = 121; y < 178; y += 5) mum.line(`M${y < 139 ? 153 : 149} ${y}L${y < 139 ? 167 : 172} ${y + 3}`, 1, '#6a5c4a');
	mum.rect(155, 126, 3, 3, '#1a0c0c').rect(163, 126, 3, 3, '#1a0c0c').fill('M156 133L165 133L163 138L158 138Z', '#1a0c0c').edge('#1c1010');
	const stand = (l, x) => l.rect(x, 146, 34, 6, down(['#ffd890', '#96643a'], 146, 152)).rect(x + 5, 152, 24, 22, across(['#c88c48', '#5a3c2c'], x + 5, x + 29)).rect(x + 1, 172, 32, 6, '#7a5232');
	const stands = L(); stand(stands, 30); stand(stands, 252); stands.edge('#1c1010');
	const book = (x, a) => L().fill(`M${x} 146L${x + 4} 124L${x + 34} 124L${x + 30} 146Z`, across(a, x, x + 34)).line(`M${x + 6} 128L${x + 29} 128L${x + 26} 142L${x + 4} 142Z`, 1, a[3]).oval(x + 17, 135, 4, 4, a[3]).oval(x + 17, 135, 2, 2, a[0]).rect(x + 1, 145, 30, 3, '#e8d8b0').edge('#120a0c');
	const box = L().fill('M206 160L220 155L234 160L234 173L220 179L206 173Z', across(['#fff0a0', '#e0a838', '#8a5a1c'], 206, 234)).line('M206 160L220 165L234 160M220 165L220 179', 1, '#6a3d10').line('M210 166L216 168L216 173M224 168L230 166L230 171', 1, '#6a3d10').oval(220, 160, 4, 1.6, '#6a3d10').edge('#1a0e0a');
	const keys = L().rect(14, 40, 8, 3, '#c8c0d8').line('M18 48m-6 0a6 6 0 1 0 12 0a6 6 0 1 0 -12 0', 2, '#f0e8c0').line('M14 54L10 70', 3, across(['#ffe890', '#b8842a'], 8, 16)).rect(6, 66, 4, 2, '#b8842a').rect(6, 70, 4, 2, '#b8842a').line('M21 54L25 70', 3, across(['#f0f4f8', '#8a94a4'], 20, 28)).rect(27, 66, 4, 2, '#8a94a4').rect(26, 70, 4, 2, '#8a94a4').fill('M17 54L20 54L22 66L15 66Z', '#d8344a').edge('#0a0818');
	return {
		start: 0.5, bg,
		layers: [{ l: storm }, { l: jack }, { l: mum }, { l: stands }, { l: keys, o: 0, dx: (t) => Math.round(Math.sin(t * 2)) }, { l: book(30, ['#fffbc8', '#ffd24a', '#c0861e', '#7a4a10']), o: 1 }, { l: box, o: 2 }, { l: book(252, ['#6a6a80', '#38384c', '#1c1a28', '#a8a8c0']), o: 3 }],
		anim(g, t) {
			// Lightning between his hands (dim, slow), rain, and beetles.
			const s = Math.floor(t * 1.5); g.fillStyle = '#a8e8ff';
			for (let i = 0; i < 18; i++) g.fillRect(190 + i * 2, Math.round(58 + Math.sin(i * 2.3 + s * 1.9) * 4 * Math.sin((i / 18) * 3.1)), 2, 1);
			g.fillStyle = '#7a88c8'; for (let i = 0; i < 26; i++) { const p = (t * 1.2 + i * 0.37) % 1; g.fillRect((i * 47) % W, Math.round(p * 74), 1, 3); }
			g.fillStyle = '#1a0e14'; for (let i = 0; i < 9; i++) { const x = (i * 61 + t * (9 + (i % 3) * 4)) % 340 - 10; g.fillRect(Math.round(x), 164 + ((i * 7) % 13), 3, 2); }
		},
	};
}

/** 2D. A bike and a white dragon, both in front of a huge moon. */
function moon() {
	const bg = L(), rnd = random(53);
	bg.rect(0, 0, W, H, (x, y) => ramp(['#7a9ae0', '#4a62b8', '#2c3c8a', '#1a245c', '#101638', '#0a0e24'], dist(x, y, 150, 66) / 210, x, y));
	for (let i = 0; i < 90; i++) { const x = Math.floor(rnd() * W), y = Math.floor(rnd() * 120); if (dist(x, y, 150, 66) > 66) bg.set(x, y, rnd() > 0.6 ? '#ffffff' : '#a8b8f0'); }
	bg.oval(150, 66, 62, 62, round(['#fffdf0', '#f4ecd0', '#dcd0ac', '#bcae90'], 136, 48, 92));
	for (const [x, y, a, b] of [[128, 40, 11, 8], [172, 52, 15, 10], [140, 84, 18, 10], [176, 96, 9, 6], [112, 66, 7, 6]]) bg.oval(x, y, a, b, (i, j) => (BAYER[(j & 3) * 4 + (i & 3)] > 0.4 ? '#d0c29e' : null));
	for (const [x, y, w] of [[60, 104, 44], [236, 30, 36], [30, 42, 26]]) bg.oval(x, y, w, 6, down(['#8a9ad8', '#3a4a90'], y - 6, y + 6)).oval(x + 12, y - 4, w * 0.5, 5, '#98a8e0');
	// Hills and pines.
	bg.fill('M0 128Q50 108 110 126Q170 140 230 122Q280 110 320 122L320 180L0 180Z', down(['#2c4a68', '#1c3048', '#101c2e'], 112, 180));
	for (const [x, h] of [[8, 46], [22, 34], [38, 40], [54, 26], [262, 28], [278, 40], [294, 34], [312, 48]]) for (let k = 0; k < 4; k++) bg.fill(`M${x} ${130 - h + k * h * 0.2}L${x + 5 + k * 2.4} ${130 - h * 0.6 + k * h * 0.2}L${x - 5 - k * 2.4} ${130 - h * 0.6 + k * h * 0.2}Z`, across(['#2c5a5c', '#12283a'], x - 10, x + 10));
	bg.rect(0, 150, W, 30, (x, y) => ramp(['#3a5a4a', '#22382f', '#121e20'], (y - 150) / 30 + ((x * 3 + y) % 11 === 0 ? 0.2 : 0), x, y));
	// The boy on the bike, a basket, a blanket.
	const bike = L(), D = '#0c1228';
	for (const x of [106, 138]) bike.line(`M${x} 66m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0`, 2, D).line(`M${x - 8} 66L${x + 8} 66M${x} 58L${x} 74`, 1, '#4a5a90');
	bike.line('M106 66L116 52L132 52L138 66M116 52L122 66L132 52M122 66L106 66M132 52L134 46L140 45', 2, '#c8344a').rect(112, 50, 9, 2, D);
	bike.line('M118 50L124 58L122 68', 4, '#3a5a98').fill('M112 34Q118 29 124 34L122 52L113 52Z', '#d8344a').fill('M110 38Q108 26 118 25Q126 26 125 36L121 38L119 32L114 38Z', '#e8485a').oval(119, 32, 4, 4.4, SKIN[0]).rect(121, 31, 1, 1, D).line('M121 39L136 45', 3, '#d8344a');
	bike.rect(139, 38, 14, 11, (x, y) => ((x + y) & 1 ? '#c89a58' : '#8a6438')).oval(146, 34, 6, 6, '#f4f0e8').oval(147, 34, 4, 3.6, '#a87850').rect(145, 33, 2, 2, D).rect(149, 33, 2, 2, D).edge('#0a0e20');
	// The luckdragon: a long white body, a friendly dog's face.
	const fur = (x, y) => ramp(['#ffffff', '#f4eef4', '#d0c4dc', '#9a90b8', '#6a648c'], (y - 60) / 74 + (((x * 5 + y * 3) >> 2) % 4 === 0 ? 0.14 : 0), x, y);
	const dragon = L().line('M318 40Q290 30 284 60Q282 84 256 94Q236 100 226 96', 24, fur).line('M300 34Q286 30 280 52', 8, '#f0d0d8');
	for (let i = 0; i < 9; i++) dragon.fill(`M${302 - i * 7} ${50 + i * 6}l-7 -9l11 3Z`, '#ffffff');
	dragon.fill('M262 96L256 120L250 108L244 128L238 114L230 130L224 118L216 126L212 114Z', fur);
	dragon.fill('M204 92Q208 74 230 72Q254 72 258 94Q256 112 238 116Q224 118 214 122Q196 128 180 122Q170 118 172 108Q176 100 190 100Q200 99 204 92Z', fur).oval(175, 107, 5, 4, '#4a2c3c').rect(173, 105, 2, 1, '#c89ab0').line('M178 118Q196 122 212 112', 1, '#5a3a4a').line('M184 111L172 118M188 112L180 124', 1, '#ffffff');
	dragon.oval(214, 92, 3.6, 4, '#1a1428').rect(212, 90, 2, 2, '#ffffff').oval(230, 91, 3.6, 4, '#1a1428').rect(228, 89, 2, 2, '#ffffff').line('M207 85L217 82M225 81L236 83', 3, '#ffffff').line('M222 72L218 64M230 71L229 61M238 72L241 63', 3, '#f4eef4').edge('#1a1c40');
	const ear = L().fill('M240 78Q256 70 266 86Q276 106 268 126Q258 132 252 116Q250 96 240 86Z', across(['#ffffff', '#ead8e4', '#a890b8'], 240, 274)).line('M252 86Q262 100 262 120', 3, '#f0a8b8').edge('#1a1c40');
	// The little visitor.
	const et = L().fill('M52 172Q50 152 60 150Q74 150 74 172Z', across(['#c89a68', '#8a6244', '#4e3630'], 50, 76)).line('M62 152L62 142', 4, '#8a6244').fill('M46 134Q48 124 64 124Q82 126 80 136Q74 146 62 145Q48 144 46 134Z', across(['#d8aa78', '#94694a', '#5a3e34'], 45, 82)).oval(56, 134, 4, 4, '#cfe8f0').oval(70, 134, 4, 4, '#cfe8f0').oval(57, 134, 2, 2.4, '#101830').oval(71, 134, 2, 2.4, '#101830').line('M60 141L68 141', 1, '#4e3630').line('M72 158L84 152L86 138', 3, '#a87850').rect(85, 133, 3, 4, '#ffb45a').edge('#101426');
	const phone = L().fill('M10 156L38 150L42 168L14 175Z', across(['#ff8a4a', '#d8482e', '#8a2424'], 10, 42)).fill('M14 157L35 153L36 158L15 162Z', '#a8e07a');
	for (let i = 0; i < 12; i++) phone.rect(17 + (i % 4) * 5, 164 - (i % 4) + Math.floor(i / 4) * 3, 3, 2, '#ffe9a0');
	phone.line('M26 151L24 128', 2, '#c8c8d8').line('M6 134Q24 108 42 128Z', 2, '#e8e8f4').line('M24 119L24 131M14 126L24 131L36 126', 1, '#a8a8c0').line('M38 152Q48 150 46 160', 1, '#c8c8d8').edge('#101426');
	const swamp = L().fill('M170 162Q186 150 224 152Q268 146 306 156Q318 166 300 174Q250 182 200 177Q172 174 170 162Z', (x, y) => ramp(['#a88a5a', '#6e5a40', '#463a32', '#2a2428'], Math.abs(Math.sin(x * 0.07 + y * 0.35)) * 0.6 + (y - 150) / 70, x, y)).fill('M226 164L230 150L216 153Q208 152 210 145L226 135L234 124L238 131Q254 140 256 164Z', across(['#ffffff', '#dcd4e0', '#8a84a0'], 210, 256)).line('M238 130Q250 138 252 160', 4, '#a8a0b8').rect(227, 140, 2, 2, '#1a1428').rect(212, 147, 2, 1, '#5a4a5a').line('M218 144L222 152M210 150L230 146', 1, '#8a4a2c').line('M220 165L262 165', 3, '#463a32').line('M186 166L204 165M268 168L290 166', 1, '#c8aa78').edge('#14141e');
	return {
		start: 0.45, bg,
		layers: [{ l: dragon, dy: (t) => Math.round(Math.sin(t) * 2) }, { l: ear, o: 2, dy: (t) => Math.round(Math.sin(t) * 2) }, { l: bike, o: 0, dy: (t) => Math.round(Math.sin(t * 1.3 + 1) * 2) }, { l: swamp, o: 3 }, { l: et }, { l: phone, o: 1 }],
		anim(g, t) {
			const r = 0.5 + 0.5 * Math.sin(t * 2); g.fillStyle = r > 0.4 ? '#fff0a0' : '#ff9a4a'; g.fillRect(85, 131, 3, 4); if (r > 0.75) { g.fillRect(84, 132, 5, 2); g.fillRect(86, 129, 1, 7); }
			g.fillStyle = '#ffffff'; for (let i = 0; i < 9; i++) if (Math.sin(t * 1.4 + i * 2.1) > 0.75) g.fillRect([20, 60, 84, 230, 252, 300, 280, 44, 216][i], [12, 26, 8, 12, 40, 14, 96, 70, 30][i], 2, 2);
			g.fillStyle = '#c8aa78'; for (let i = 0; i < 3; i++) { const p = (t * 0.5 + i * 0.33) % 1; if (p < 0.7) g.fillRect(200 + i * 34, 170 - Math.round(p * 3), 2, 2); }
		},
	};
}

export default { '2A': cave, '2B': temple, '2C': tomb, '2D': moon };
