// Midnight Crumbs, the pictures: the mouse from above, the four cats, and what there is to eat.
// Also used by the cabinet in the arcade (sticky-carpet-tokens.js). All our own.

/** Draws rows of letters; each letter is a color, anything else is see-through. */
export function pixels(g, rows, colors, x, y) {
	rows.forEach((row, ry) => {
		for (let rx = 0; rx < row.length; rx++) {
			const c = colors[row[rx]];
			if (!c) continue;
			g.fillStyle = c;
			g.fillRect(x + rx, y + ry, 1, 1);
		}
	});
}
function picture(rows, colors, w = rows[0].length, h = rows.length) {
	const c = document.createElement('canvas');
	c.width = w;
	c.height = h;
	pixels(c.getContext('2d'), rows, colors, 0, 0);
	return c;
}

const MOUSE = ['.....n.....', '....ggg....', '..ppkgkpp..', '..ppgggpp..', '...ggggg...', '...ggggg...', '...ggggg...', '...ggggg...', '....ggg....'];
const TAILS = [['.....t.....', '....t......'], ['.....t.....', '......t....']];
const GRAY = { g: '#c9c4dc', p: '#ff9ec4', k: '#1a1026', n: '#ff6f9f', t: '#ff9ec4' };
const GOLD = { ...GRAY, g: '#ffd84a' };
/** @type {Map<string, HTMLCanvasElement>} */
const mice = new Map();

/** The mouse, 11 x 11, its middle at (x, y). turn: quarter turns from up; tail: 0 or 1 */
export function drawMouse(g, x, y, turn, tail, { size = 1, gold = false } = {}) {
	const key = `${turn}${tail}${gold}`;
	if (!mice.has(key)) {
		const flat = picture([...MOUSE, ...TAILS[tail]], gold ? GOLD : GRAY);
		const c = document.createElement('canvas');
		c.width = c.height = 11;
		const m = c.getContext('2d');
		m.translate(5.5, 5.5);
		m.rotate((turn * Math.PI) / 2);
		m.drawImage(flat, -5.5, -5.5);
		mice.set(key, c);
	}
	const w = Math.round(11 * size);
	g.drawImage(mice.get(key), Math.round(x - w / 2), Math.round(y - w / 2), w, w);
}

const CAT = ['b.........b', 'bb.......bb', 'bpb.....bpb', 'bbbbbbbbbbb', 'bbbbbbbbbbb', 'bb..bbb..bb', 'bb..bbb..bb', 'bbbwwnwwbbb', '.bwwwnwwwb.', '..bwwwwwb..', '...ccccc...'];
const PUFF = ['b.b..b..b.b', '.bbbbbbbbb.', 'bbbbbbbbbbb', '.b...b...b.', 'bb...b...bb', '.b...b...b.', 'bbbbbnbbbbb', '.bbkbkbkbb.', 'bbbbkbkbbbb', '.bbbbbbbbb.', 'b.b..b..b.b'];
const KITTEN = ['b.....b', 'bb...bb', 'bbbbbbb', 'bkbbbkb', 'bbbnbbb', '.bwwwb.'];
/** Fur, muzzle, collar, eyes. */
export const COATS = {
	duchess: { b: '#f3eefc', w: '#ffffff', c: '#e0267d', eye: '#2b6fd6' },
	slink: { b: '#7b5cc4', w: '#a88ae6', c: '#39ff14', eye: '#e9ff5c' },
	mitts: { b: '#ff9434', w: '#fff1dc', c: '#2bb5c9', eye: '#3a8f2f' },
	biscuit: { b: '#8d9ab5', w: '#dfe5f0', c: '#ffc928', eye: '#ff7a2f' },
};
const coat = (id) => ({ ...COATS[id], p: '#ff9ec4', n: '#ff6f9f', k: '#1a1026' });

/** A cat's face, 11 x 11, its middle at (x, y). look: where the eyes go */
export function drawCat(g, id, x, y, { look = { x: 0, y: 0 }, mood = '' } = {}) {
	x = Math.round(x - 5.5);
	y = Math.round(y - 5.5);
	const c = coat(id);
	if (mood === 'kitten') return pixels(g, KITTEN, c, x + 2, y + 3);
	if (mood === 'scared' || mood === 'blink') {
		pixels(g, PUFF, { ...c, b: mood === 'blink' ? c.b : '#6fc3e8' }, x, y);
		g.fillStyle = '#ffffff';
		g.fillRect(x + 2, y + 3, 3, 3);
		g.fillRect(x + 6, y + 3, 3, 3);
		g.fillStyle = '#1a1026';
		g.fillRect(x + 3, y + 4, 1, 1);
		g.fillRect(x + 7, y + 4, 1, 1);
		return;
	}
	pixels(g, CAT, c, x, y);
	for (const ex of [2, 7]) {
		g.fillStyle = mood === 'nap' ? c.b : mood === 'angry' ? '#ff3b3b' : c.eye;
		g.fillRect(x + ex, y + 5, 2, 2);
		g.fillStyle = '#1a1026';
		if (mood === 'nap') g.fillRect(x + ex, y + 6, 2, 1);
		else g.fillRect(x + ex + (look.x > 0 ? 1 : 0), y + 5 + (look.y > 0 ? 1 : 0), 1, 1);
	}
	if (mood === 'nap') pixels(g, ['zzz', '.z.', 'zzz'], { z: '#fefefe' }, x + 10, y - 3);
}

const CHEESE = ['...yyyy...', '.yyyyyyyy.', '.yyhhyyyy.', 'yyyhhyyyyy', 'yyyyyyyhyy', 'yyhyyyyyyy', '.yyyyhhyy.', '.oyyyhhyo.', '...oooo...'];
export const drawCheese = (g, x, y) => pixels(g, CHEESE, { y: '#ffd84a', h: '#b87d12', o: '#d99a1c' }, Math.round(x - 5), Math.round(y - 4.5));
const BERRY = ['...ll....', '..llll.l.', '.rrlrrrr.', 'rrrrryrrr', 'ryrrrrrrr', 'rrrrryrr.', '.rryrrr..', '..rrrr...', '...rr....'];
export const drawBerry = (g, x, y) => pixels(g, BERRY, { r: '#ff3b5c', y: '#ffe08a', l: '#39c95a' }, Math.round(x - 4.5), Math.round(y - 4.5));
const BASKET = ['..wwwwwwwww..', '.wbbbbbbbbbw.', 'wbqqqqqqqqqbw', 'wbqqqqqqqqqbw', 'wwbbbbbbbbbww', '.wdwdwdwdwdw.', '..wdwdwdwdw..'];
export const drawBasket = (g, x, y) => pixels(g, BASKET, { w: '#a8703a', b: '#6b431c', d: '#6b431c', q: '#b0486e' }, Math.round(x - 6.5), Math.round(y - 3));

const DIGITS = ['111101101101111', '010110010010111', '111001111100111', '111001111001111', '101101111001001', '111100111001111', '111100111101111', '111001010010010', '111101111101111', '111101111001111'];
/** A number in 3 x 5 pixels, its middle at x. */
export function drawNumber(g, n, x, y, color, scale = 1) {
	const text = String(n);
	x = Math.round(x - (text.length * 4 - 1) * scale * 0.5);
	g.fillStyle = color;
	for (const ch of text) {
		for (let i = 0; i < 15; i++) if (DIGITS[ch][i] === '1') g.fillRect(x + (i % 3) * scale, y + Math.floor(i / 3) * scale, scale, scale);
		x += 4 * scale;
	}
}
