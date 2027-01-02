// What is on the other channels of Channel 3's TV (woodgrain-channel-three.js): five channels
// from the nineties, 128 x 96 pixels each. Nods to the shows; the drawings are our own.

import { fill, g, H, still, W, words } from './tv-set.js';

/** A filled ellipse made of whole pixel rows. */
function oval(/** @type {string} */ color, /** @type {number} */ cx, /** @type {number} */ cy, /** @type {number} */ rx, /** @type {number} */ ry) {
	for (let y = -ry; y <= ry; y++) {
		const half = Math.round(rx * Math.sqrt(1 - (y / ry) ** 2));
		if (half) fill(color, cx - half, cy + y, half * 2, 1);
	}
}
/** A triangle with its tip at (x, y), `high` rows down (or up, if negative), leaning by `lean`. */
function spike(/** @type {string} */ color, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ wide, /** @type {number} */ high, lean = 0) {
	const rows = Math.abs(high);
	for (let i = 0; i < rows; i++) {
		const w = Math.max(1, Math.round((wide * (i + 1)) / rows));
		fill(color, x - w / 2 + (lean * i) / rows, y + (high > 0 ? i : -i), w, 1);
	}
}
function corner(/** @type {string} */ text, color = '#ffffff') {
	g.fillStyle = color;
	g.font = '16px VT323, monospace';
	g.textAlign = 'left';
	g.fillText(text, 4, 12);
}

/** Shark Week: a fin goes by, and then the rest of it. */
function discovery(/** @type {number} */ s) {
	const t = s % 9;
	fill('#0a2f52');
	fill('#7fc4e8', 0, 0, W, 34);
	fill('#1b6a9c', 0, 34, W, 22);
	for (let i = 0; i < 9; i++) fill('#a8dcf2', ((i * 31 + s * 6) % (W + 12)) - 12, 36 + ((i * 7) % 16), 10, 1);
	if (t < 4) {
		const x = -14 + t * 38;
		spike('#3c4a56', x, 20, 17, 16, -5);
		fill('#d8f2fb', x - 16, 36, 24, 1);
	} else {
		// Straight up, mouth open.
		const y = Math.round(86 - Math.min(1, (t - 4) * 1.6) * 62);
		oval('#4d5d6b', 64, y + 32, 31, 40);
		oval('#e4ebee', 64, y + 40, 23, 32);
		oval('#5a0f16', 64, y + 20, 19, 14);
		for (let i = -2; i <= 2; i++) {
			spike('#ffffff', 64 + i * 7, y + 17 + Math.abs(i) * 2, 6, -8 + Math.abs(i));
			spike('#ffffff', 64 + i * 7, y + 24 - Math.abs(i) * 2, 6, 8 - Math.abs(i));
		}
		fill('#0b0d10', 41, y + 9, 4, 4);
		fill('#0b0d10', 83, y + 9, 4, 4);
	}
	fill('#0a2f52', 0, 78, W, 18);
	words('SHARK WEEK', 91, '#ffffff');
	corner('DISCOVERY', '#0a2f52');
}

/** Kaioken: a fighter in orange, and a red glow that keeps growing. */
function cartoons(/** @type {number} */ s) {
	const t = s % 8;
	const power = Math.min(1, Math.max(0, (t - 1.2) / 3.5));
	fill('#7fb8dc');
	spike('#9a7a50', 18, 40, 34, 40);
	spike('#8a6a44', 112, 34, 42, 46);
	fill('#b08a58', 0, 76, W, 20);
	if (power) {
		const r = 20 + power * 20 + Math.sin(s * 9) * 1.5;
		oval('#c8201e', 64, 56, Math.round(r), Math.round(r + 8));
		for (let i = -2; i <= 2; i++) spike('#c8201e', 64 + i * 10, 20 - power * 12 + Math.abs(i) * 9 + Math.sin(s * 8 + i * 2) * 2, 15, 34);
		oval('#ff6a4a', 64, 58, Math.round(r - 8), Math.round(r));
	}
	// Legs, arms, gi, belt.
	fill('#e8701c', 53, 68, 9, 16);
	fill('#e8701c', 66, 68, 9, 16);
	fill('#1d2f6e', 52, 82, 10, 5);
	fill('#1d2f6e', 66, 82, 10, 5);
	fill('#f0bd92', 44, 53, 7, 13);
	fill('#f0bd92', 77, 53, 7, 13);
	fill('#1d2f6e', 43, 65, 8, 4);
	fill('#1d2f6e', 77, 65, 8, 4);
	fill('#e8701c', 48, 48, 32, 19);
	fill('#1d2f6e', 59, 48, 10, 5);
	fill('#1d2f6e', 51, 66, 26, 4);
	// Head, and that hair.
	fill('#f0bd92', 55, 32, 18, 16);
	for (const [x, y, w, h, lean] of [[40, 24, 13, 13, 16], [44, 15, 14, 19, 13], [57, 10, 14, 24, 5], [74, 13, 14, 21, -6], [88, 22, 13, 14, -16]]) spike('#14121a', x, y, w, h, lean);
	fill('#14121a', 53, 29, 22, 6);
	spike('#14121a', 60, 40, 6, -7);
	spike('#14121a', 68, 39, 5, -6);
	fill('#ffffff', 57, 39, 5, 3);
	fill('#ffffff', 66, 39, 5, 3);
	fill('#14121a', 60, 39, 2, 3);
	fill('#14121a', 66, 39, 2, 3);
	fill('#14121a', 56, 37, 6, 1);
	fill('#14121a', 66, 37, 6, 1);
	fill(power ? '#6a1418' : '#a8694a', 61, 44, 6, power ? 3 : 1);
	fill('#101010', 0, 82, W, 14);
	words(t < 1.2 ? 'KAIO...' : t > 4 ? 'KAIOKEN TIMES TEN!' : 'KAIOKEN!!!', 93, '#ffe25a');
	corner('CARTOON NETWORK', '#14121a');
}

/** A boy with a wide head and a tiny hat, and a girl who has noticed. */
function nick(/** @type {number} */ s) {
	const yells = s % 5 > 1.2;
	fill('#e8a04c');
	for (let y = 0; y < 60; y += 10) for (let x = (y % 20) / 2; x < W; x += 20) fill('#d48c3c', x, y, 18, 8);
	fill('#8a8a92', 0, 66, W, 30);
	// Him.
	fill('#4f9aa0', 20, 56, 24, 26);
	fill('#c83c3c', 23, 68, 18, 12);
	oval('#f2c49a', 32, 42, 29, 13);
	for (const [x, lean] of [[8, 5], [16, 3], [47, -3], [56, -5]]) spike('#f4dc5a', x, 20, 9, 15, lean);
	fill('#3a6ac8', 26, 24, 13, 6);
	fill('#2c52a0', 24, 29, 17, 2);
	oval('#ffffff', 24, 42, 5, 4);
	oval('#ffffff', 40, 42, 5, 4);
	fill('#14121a', 26, 41, 2, 3);
	fill('#14121a', 42, 41, 2, 3);
	fill('#8a4a34', 29, 50, 7, 1);
	// Her: the bow, the pigtails, the one eyebrow.
	const y = yells && Math.floor(s * 6) % 2 ? 1 : 0;
	fill('#f08ab8', 86, 58 + y, 24, 26);
	fill('#d0528c', 86, 72 + y, 24, 2);
	spike('#f4dc5a', 74, 30 + y, 12, 18, 8);
	spike('#f4dc5a', 122, 30 + y, 12, 18, -8);
	oval('#f2c49a', 98, 43 + y, 14, 16);
	spike('#e8529a', 86, 16 + y, 12, 12, 7);
	spike('#e8529a', 110, 16 + y, 12, 12, -7);
	fill('#c03478', 95, 23 + y, 6, 5);
	oval('#ffffff', 92, 41 + y, 5, 4);
	oval('#ffffff', 103, 41 + y, 5, 4);
	fill('#14121a', 89, 40 + y, 2, 3);
	fill('#14121a', 100, 40 + y, 2, 3);
	fill('#14121a', 87, 35 + y, 21, 2);
	if (yells) oval('#6a1418', 96, 52 + y, 7, 4);
	else fill('#6a1418', 92, 52, 8, 1);
	fill('#101010', 0, 82, W, 14);
	words(yells ? 'HEY, FOOTBALLHEAD!' : '...', 93);
	corner('NICKELODEON', '#ffffff');
}

/** The news, on the last night of 1999. */
function news(/** @type {number} */ s) {
	fill('#14285c');
	for (let x = 0; x < W; x += 16) fill('#1c3674', x, 0, 8, 66);
	// The picture over the shoulder: a computer that has lost a century.
	fill('#c8ccd4', 74, 17, 46, 36);
	fill('#0a1410', 77, 20, 40, 30);
	g.fillStyle = '#5aff7a';
	g.font = '16px VT323, monospace';
	g.textAlign = 'center';
	g.fillText('Y2K', 97, 33);
	if (Math.floor(s) % 2 === 0) g.fillText('1900?', 97, 46);
	// The anchor.
	fill('#2a2a34', 20, 52, 36, 20);
	spike('#ffffff', 38, 64, 12, -12);
	fill('#b8242c', 37, 54, 3, 11);
	fill('#eeb78e', 29, 28, 18, 22);
	fill('#5a4030', 27, 23, 22, 8);
	fill('#5a4030', 27, 28, 3, 9);
	fill('#5a4030', 46, 28, 3, 9);
	fill('#14121a', 33, 36, 2, 2);
	fill('#14121a', 41, 36, 2, 2);
	fill('#8a3a30', 35, 44, 6, Math.floor(s * 5) % 2 ? 1 : 3);
	fill('#7a4a28', 0, 66, W, 6);
	fill('#b8242c', 0, 70, W, 12);
	words('DEC 31, 1999', 80);
	// The line at the bottom.
	fill('#f0f0f0', 0, 82, W, 14);
	g.save();
	g.beginPath();
	g.rect(0, 82, W, 14);
	g.clip();
	g.fillStyle = '#14285c';
	g.textAlign = 'left';
	const line = 'TONIGHT: WILL THE COMPUTERS WORK TOMORROW?   EXPERTS: “UH.”   STORES OUT OF CANNED BEANS   ';
	const long = g.measureText(line).width;
	const from = Math.round(4 - ((s * 30) % long));
	g.fillText(line, from, 93);
	g.fillText(line, from + long, 93);
	g.restore();
	corner('NBC NEWS');
}

const CUT = 9; // seconds
/** A big man in a bathrobe, the ducks in his pool, and an ending. */
function hbo(/** @type {number} */ s) {
	if (s > CUT) return fill('#000000');
	fill('#a8d4ec');
	fill('#3c6a34', 0, 22, W, 16);
	for (let x = 0; x < W; x += 9) oval('#4c7e3e', x + 4, 22, 6, 5);
	fill('#d8d0c0', 0, 36, W, 10);
	fill('#2c9cc4', 0, 46, W, 50);
	for (let i = 0; i < 12; i++) fill('#7fd0e8', ((i * 29 + s * 4) % (W + 10)) - 10, 49 + ((i * 11) % 32), 9, 1);
	// In up to the knees, robe and all.
	fill('#f0ece0', 20, 30, 30, 36);
	fill('#d4cebe', 34, 42, 2, 24);
	fill('#ffffff', 29, 30, 12, 13);
	fill('#f0ece0', 48, 36, 16, 7);
	fill('#e8b48c', 63, 37, 5, 5);
	fill('#e8b48c', 27, 13, 16, 18);
	fill('#2c221c', 26, 16, 3, 8);
	fill('#2c221c', 28, 12, 7, 2);
	fill('#14121a', 34, 20, 2, 2);
	fill('#14121a', 40, 20, 2, 2);
	fill('#8a4a34', 35, 26, 6, 1);
	fill('#7fd0e8', 17, 66, 36, 1);
	for (let i = 0; i < 4; i++) {
		const x = Math.round((i ? 88 + i * 10 : 82) + Math.sin(s * 0.8 + i) * 3);
		const y = i ? 69 : 60;
		const k = i ? 0 : 1;
		fill(k ? '#7a5a3c' : '#e8d05a', x - 5 * k, y, 7 + 7 * k, 3 + 2 * k);
		fill(k ? '#1f6a40' : '#e8d05a', x - 6 * k - 1, y - 3 - 2 * k, 4 + k, 4 + k);
		fill('#e89028', x - 6 * k - 3, y - 1 - k, 2, 1);
	}
	corner('HBO', '#14121a');
	fill('#101010', 0, 82, W, 14);
	words('THE DUCKS CAME BACK', 93);
}

/** @type {Record<number, { say: string, draw: (s: number) => void }>} */
const ON = {
	4: { say: 'Channel 4. NBC News, December 31, 1999. At midnight, every computer will think it’s 1900. Buy beans.', draw: news },
	5: { say: 'Channel 5. Nickelodeon. “Hey, Footballhead!” She likes him. Don’t tell anybody.', draw: nick },
	6: { say: 'Channel 6. The Discovery Channel. It’s Shark Week. It’s always Shark Week.', draw: discovery },
	9: { say: 'Channel 9. Cartoon Network. “Kaio... KEN!” He’ll be yelling for three more episodes.', draw: cartoons },
	10: { say: 'Channel 10. HBO. A man in a bathrobe is talking to ducks. He should talk to somebody. It all works out in the end, when', draw: hbo },
};
export const saysOn = (/** @type {number} */ channel) => ON[channel]?.say;
/** Draws it, if something is on. With animations paused: one still picture, from a moment when every show is at its best. */
export function showOn(/** @type {number} */ channel, /** @type {number} */ seconds) {
	if (!ON[channel]) return false;
	ON[channel].draw(still() ? 6.5 : seconds);
	return true;
}
