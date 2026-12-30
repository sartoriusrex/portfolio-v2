// A small pixel canvas in memory (one palette number per pixel) and the little
// pictures the adventure's maps are made of. No DOM in here.

/** The colors, in the spirit of an old VGA game. Pictures use the names. */
export const PALETTE = {
	black: '#0b0a14', ink: '#1d1a2e', white: '#f8f8f0', snow: '#dfe9f2', ice: '#b3cbe0', stone: '#8d93a8', rock: '#5f6379', dark: '#3a3b52',
	deep: '#14306e', sea: '#1f55a5', shallow: '#3f8fd0', foam: '#a9e4f0', curse: '#43286f', cursed: '#6b3a94',
	sand: '#ecd293', dune: '#d9a95b', clay: '#b5793f', brown: '#7c4a2a', bark: '#4f2f22',
	grass: '#6fb043', leaf: '#3f8a35', pine: '#1f6338', moss: '#12432f', meadow: '#9cc94f', wheat: '#e0c040', marsh: '#4d6b3c', bog: '#2f4a3a', tundra: '#9fb3a0',
	red: '#c93434', ember: '#ff7a1f', fire: '#ffd23f', gold: '#f5b800', pink: '#fe53bb', cyan: '#08f7fe', purple: '#8752e0',
};
export const NAMES = Object.keys(PALETTE);
const INDEX = Object.fromEntries(NAMES.map((n, i) => [n, i]));

export class Pixels {
	/** @param {number} w @param {number} h @param {string} color */
	constructor(w, h, color = 'black') {
		this.w = w;
		this.h = h;
		this.data = new Uint8Array(w * h).fill(INDEX[color]);
	}
	px(x, y, color) {
		x |= 0;
		y |= 0;
		if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.data[y * this.w + x] = INDEX[color];
	}
	rect(x, y, w, h, color) {
		for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, color);
	}
	/** A filled oval. */
	oval(cx, cy, rx, ry, color) {
		for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x / (rx + 0.3)) ** 2 + (y / (ry + 0.3)) ** 2 <= 1) this.px(cx + x, cy + y, color);
	}
	/** A picture in letters; key says which color a letter is. */
	art(x, y, rows, key) {
		rows.forEach((row, j) => [...row].forEach((c, i) => key[c] && this.px(x + i, y + j, key[c])));
	}
	/** Small numbers for the map markers. */
	number(x, y, n, color) {
		[...String(n)].forEach((d, i) => this.art(x + i * 4, y, DIGITS[+d], { '#': color }));
	}
}
const DIGITS = ['### # # # # # ###', ' #  ##   #   #  ###', '###   # ### #   ###', '###   # ###   # ###', '# # # # ###   #   #', '### #   ###   # ###', '### #   ### # # ###', '###   #   #   #   #', '### # # ### # # ###', '### # # ###   # ###']
	.map((s, i) => (i === 0 ? ['###', '# #', '# #', '# #', '###'] : [0, 4, 8, 12, 16].map((o) => s.slice(o, o + 3).padEnd(3))));

// ---------------------------------------------------------------- nature

export function mountain(p, x, y, size, snowy) {
	for (let j = 0; j < size; j++) {
		const half = Math.round((j + 1) * 0.85);
		for (let i = -half; i <= half; i++) {
			const cap = j < size * (snowy ? 0.62 : 0.25) + ((i * 7 + 21) % 3) - 1;
			p.px(x + i, y - size + j, i === -half || i === half ? 'dark' : cap ? (i < 1 ? 'white' : 'ice') : i < 1 ? 'stone' : 'rock');
		}
	}
}
export function tree(p, x, y, kind) {
	if (kind === 'pine') {
		p.art(x - 2, y - 7, ['  #  ', ' ### ', ' #o# ', '#####', ' #oo ', '##ooo', '  |  '], { '#': 'leaf', o: 'pine', '|': 'bark' });
	} else if (kind === 'tall') {
		p.art(x - 2, y - 10, [' ### ', '####o', '###oo', ' #oo ', '  |  ', '  |  ', '  |  ', '  |  ', '  |  ', '  |  '], { '#': 'leaf', o: 'pine', '|': 'brown' });
	} else if (kind === 'palm') {
		p.art(x - 3, y - 8, ['## ### ', ' ###  #', '# #### ', '#  | # ', '   |   ', '  |    ', '  |    ', '  |    '], { '#': 'leaf', '|': 'clay' });
	} else if (kind === 'dead') {
		p.art(x - 2, y - 6, ['|   |', ' | | ', '  || ', '| |  ', ' ||  ', '  |  '], { '|': 'bark' });
	} else if (kind === 'cactus') {
		p.art(x - 2, y - 6, ['  #  ', '# # #', '# ###', '###  ', '  #  ', '  #  '], { '#': 'leaf' });
	} else p.art(x - 3, y - 6, ['  ###  ', ' ##### ', '####ooo', ' ##ooo ', '  ooo  ', '   |   '], { '#': 'leaf', o: 'moss', '|': 'bark' });
}
export function hill(p, x, y) {
	p.art(x - 4, y - 4, ['   ###   ', ' ####oo  ', '####ooooo', '##ooooooo'], { '#': 'grass', o: 'leaf' });
}

// ---------------------------------------------------------------- buildings

function house(p, x, y, w, h, roof, shade, wall = 'sand', wallShade = 'dune') {
	const front = Math.max(5, Math.round(h * 0.36));
	p.rect(x - 1, y + h, w + 3, 2, 'ink');
	p.rect(x + w, y + 3, 1, h - 3, 'ink');
	p.rect(x, y, w, h - front, roof);
	for (let j = 3; j < h - front; j += 3) for (let i = (j % 2) * 2; i < w; i += 4) p.px(x + i, y + j, shade);
	p.rect(x, y + Math.floor((h - front) / 2), w, 1, shade);
	p.rect(x, y, w, 1, 'white');
	p.rect(x, y + h - front, w, front, wall);
	p.rect(x, y + h - front, w, 1, shade);
	p.rect(x + w - 2, y + h - front + 1, 2, front - 1, wallShade);
	const door = x + Math.floor(w / 2) - 2;
	p.rect(door, y + h - 5, 4, 5, 'bark');
	for (let i = x + 3; i < x + w - 4; i += 7) if (i + 2 < door - 1 || i > door + 5) p.rect(i, y + h - 5, 3, 2, 'fire');
}
const ROOFS = [['red', 'brown'], ['clay', 'brown'], ['rock', 'dark'], ['pine', 'moss'], ['sea', 'deep'], ['brown', 'bark']];
/** An ordinary house. */
export const cottage = (p, x, y, w, h, n) => house(p, x, y, w, h, ...ROOFS[n % ROOFS.length]);

function flames(p, x, y, w) {
	for (let i = 0; i < w; i += 5) {
		const t = (i * 13) % 5;
		p.oval(x + i + 2, y - 2 - t, 3, 5, 'ember');
		p.oval(x + i + 2, y - 1 - t, 1, 3, 'fire');
		p.rect(x + i + 1 + (t % 2), y - 12 - t * 2, 3, 2, 'rock');
	}
}

/** Draws the picture for a numbered spot. x, y, w, h in pixels. @type {Record<string, (p: Pixels, x: number, y: number, w: number, h: number) => void>} */
export const SPOT_ART = {
	house: (p, x, y, w, h) => house(p, x, y, w, h, 'red', 'brown'),
	hall: (p, x, y, w, h) => {
		house(p, x, y, w, h, 'gold', 'clay');
		p.rect(x + w - 9, y - 4, 4, 7, 'rock');
	},
	burning: (p, x, y, w, h) => {
		house(p, x, y, w, h, 'dark', 'black', 'clay', 'brown');
		flames(p, x, y + 6, w);
	},
	villa: (p, x, y, w, h) => {
		house(p, x, y, w, h, 'pink', 'purple', 'white', 'snow');
		for (let i = 4; i < w; i += 12) p.rect(x + i, y + h - 18, 3, 16, 'gold');
		p.oval(x + w / 2, y + 2, 9, 6, 'gold');
	},
	hut: (p, x, y, w, h) => house(p, x, y, w, h, 'sand', 'clay', 'brown', 'bark'),
	church: (p, x, y, w, h) => {
		house(p, x, y + 14, w, h - 14, 'rock', 'dark', 'white', 'snow');
		p.rect(x + w / 2 - 5, y, 10, 22, 'snow');
		for (let j = 0; j < 9; j++) p.rect(x + w / 2 - j / 2, y - 9 + j, j + 1, 1, 'rock');
		p.rect(x + w / 2 - 2, y + 6, 4, 5, 'ink');
	},
	tower: (p, x, y, w, h) => {
		p.rect(x + 3, y + h, w, 3, 'ink');
		p.rect(x, y - 14, w, h + 14, 'stone');
		p.rect(x + w - 8, y - 14, 8, h + 14, 'rock');
		for (let j = y - 10; j < y + h - 9; j += 6) for (let i = x + 3; i < x + w - 3; i += 6) p.rect(i, j, 3, 3, (i * j) % 5 ? 'fire' : 'ink');
		p.rect(x + 4, y - 19, w - 8, 5, 'rock');
		p.rect(x + w / 2, y - 28, 1, 9, 'white');
		p.px(x + w / 2, y - 29, 'red');
		p.rect(x + w / 2 - 4, y + h - 7, 8, 7, 'bark');
	},
	dome: (p, x, y, w, h) => {
		p.oval(x + w / 2, y + h * 0.55, Math.floor(w / 2), Math.floor(h * 0.5), 'rock');
		p.oval(x + w / 2 - 3, y + h * 0.5, Math.floor(w / 2) - 5, Math.floor(h * 0.4), 'stone');
		for (let i = 6; i < w; i += 9) p.rect(x + i, y + h * 0.2, 1, h * 0.6, 'dark');
		p.rect(x, y + h - 9, w, 9, 'clay');
		p.rect(x + w / 2 - 5, y + h - 8, 10, 8, 'ink');
	},
	light: (p, x, y, w, h) => {
		for (let j = 0; j < h; j++) p.rect(x + w / 2 - 6 - j / 14, y + j, 12 + j / 7, 1, Math.floor(j / 8) % 2 ? 'red' : 'white');
		p.rect(x + w / 2 - 7, y - 8, 14, 8, 'fire');
		p.rect(x + w / 2 - 8, y - 11, 16, 3, 'dark');
	},
	mill: (p, x, y, w, h) => {
		house(p, x + 6, y + 6, w - 12, h - 6, 'brown', 'bark');
		const [cx, cy] = [x + w / 2, y + 8];
		for (let i = -15; i <= 15; i++) for (const d of [0, 1, 2]) p.px(cx + i, cy + i + d, 'white'), p.px(cx + i, cy - i + d, 'white');
		p.oval(cx, cy, 2, 2, 'bark');
	},
	tent: (p, x, y, w, h) => {
		for (let j = 0; j < h; j++) for (let i = -Math.floor((j * w) / h / 2); i <= (j * w) / h / 2; i++) p.px(x + w / 2 + i, y + j, Math.abs(Math.floor(i / 4)) % 2 ? 'white' : 'red');
		p.rect(x + w / 2 - 2, y + h - 8, 5, 8, 'ink');
	},
	treehouse: (p, x, y, w, h) => {
		p.rect(x + w / 2 - 4, y + 8, 9, h - 6, 'brown');
		p.oval(x + w / 2, y + 4, Math.floor(w / 2), 14, 'pine');
		p.oval(x + w / 2 - 4, y, Math.floor(w / 2) - 6, 9, 'leaf');
		house(p, x + w / 2 - 12, y + 8, 24, 16, 'clay', 'brown');
	},
	station: (p, x, y, w, h) => {
		house(p, x, y, w, h - 10, 'rock', 'dark', 'red', 'brown');
		p.rect(x - 10, y + h - 6, w + 20, 1, 'white');
		p.rect(x - 10, y + h - 2, w + 20, 1, 'white');
		for (let i = -10; i < w + 10; i += 4) p.rect(x + i, y + h - 7, 2, 7, 'bark');
		p.rect(x + 8, y + h - 14, 20, 9, 'ink');
		p.rect(x + 24, y + h - 20, 4, 7, 'ink');
		p.oval(x + 27, y + h - 26, 4, 3, 'snow');
	},
	tank: (p, x, y, w, h) => {
		for (const i of [2, w / 2, w - 4]) p.rect(x + i, y + 18, 2, h - 18, 'bark');
		p.rect(x, y, w, 20, 'clay');
		p.rect(x, y + 6, w, 1, 'dark');
		flames(p, x + 2, y + 2, w - 4);
	},
	ship: (p, x, y, w, h) => {
		const b = y + h;
		for (let j = 0; j < 9; j++) p.rect(x + j, b - 9 + j, w - j * 2, 1, j < 2 ? 'clay' : 'brown');
		for (const m of w > 40 ? [0.3, 0.7] : [0.5]) {
			const mx = Math.round(x + w * m);
			p.rect(mx, b - 32, 2, 24, 'bark');
			p.rect(mx - 9, b - 28, 20, 13, 'white');
			p.rect(mx - 9, b - 17, 20, 2, 'ice');
		}
	},
	wreck: (p, x, y, w, h) => {
		SPOT_ART.ship(p, x, y, w, h);
		for (let i = 0; i < 260; i++) p.px(x + ((i * 37) % w), y + h - 32 + ((i * 53) % 26), 'black');
		flames(p, x + 6, y + h - 8, w - 20);
	},
	airship: (p, x, y, w, h) => {
		p.oval(x + w / 2, y + 8, Math.floor(w / 2), 11, 'red');
		p.oval(x + w / 2 - 4, y + 5, Math.floor(w / 2) - 10, 5, 'ember');
		p.rect(x + w / 2 - 12, y + 21, 24, 8, 'brown');
		for (const i of [-10, 10]) p.rect(x + w / 2 + i, y + 17, 1, 5, 'white');
	},
	pier: (p, x, y, w, h) => {
		p.rect(x, y, w, h, 'clay');
		for (let i = 0; i < w; i += 4) p.rect(x + i, y, 1, h, 'brown');
		for (let i = 2; i < w; i += 14) p.rect(x + i, y + h, 2, 4, 'bark');
	},
	well: (p, x, y) => {
		p.oval(x + 6, y + 6, 8, 6, 'stone');
		p.oval(x + 6, y + 6, 5, 3, 'deep');
	},
	stones: (p, x, y, w, h) => {
		for (let a = 0; a < 7; a++) {
			const [sx, sy] = [x + w / 2 + Math.cos(a * 0.9) * w * 0.55, y + h / 2 + Math.sin(a * 0.9) * h * 0.45];
			p.rect(sx - 2, sy - 7, 5, 9, 'stone');
			p.rect(sx + 1, sy - 7, 2, 9, 'rock');
		}
	},
	swords: (p, x, y, w, h) => {
		p.oval(x + w / 2, y + h - 6, Math.floor(w / 2), 7, 'dark');
		for (const [i, j] of [[4, 8], [13, 0], [22, 6], [30, 12]]) {
			p.rect(x + i, y + j + 6, 2, h - 14 - j, 'white');
			p.rect(x + i - 3, y + j + 5, 8, 2, 'gold');
			p.rect(x + i, y + j, 2, 5, 'red');
		}
	},
	stage: (p, x, y, w, h) => {
		p.rect(x, y + h - 10, w, 10, 'clay');
		p.rect(x, y + h - 10, w, 1, 'white');
		for (const i of [1, w - 3]) p.rect(x + i, y - 2, 2, h - 6, 'white');
		for (let j = 0; j < 8; j++) p.rect(x + 8 - j - 3, y - 10 + j, w - 10 + j * 2, 1, 'pink');
	},
	gate: (p, x, y, w, h) => {
		for (const i of [0, w - 9]) {
			p.rect(x + i, y - 6, 9, h + 6, 'stone');
			p.rect(x + i + 6, y - 6, 3, h + 6, 'rock');
			p.oval(x + i + 4, y - 9, 3, 3, 'fire');
		}
		p.rect(x + 9, y, w - 18, 6, 'rock');
		for (let i = 11; i < w - 10; i += 4) p.rect(x + i, y + 6, 1, h - 6, 'dark');
	},
	cave: (p, x, y, w, h) => {
		p.oval(x + w / 2, y + h / 2, Math.floor(w / 2) + 3, Math.floor(h / 2) + 3, 'rock');
		p.oval(x + w / 2, y + h / 2 + 3, Math.floor(w / 2) - 3, Math.floor(h / 2) - 2, 'black');
	},
	fence: (p, x, y, w, h) => {
		for (let i = 0; i <= w; i += 6) p.rect(x + i, y, 1, h, 'white');
		for (const j of [2, 9, 16, 23]) if (j < h) p.rect(x, y + j, w, 1, 'stone');
		p.art(x + 14, y + 12, ['    ###', '    #o#', '#  ####', '######  ', ' ####   ', '  # #   '], { '#': 'ember', o: 'black' });
	},
	paw: (p, x, y, w, h) => {
		p.oval(x + w / 2, y + h - 8, 7, 7, 'bark');
		for (const i of [-9, 0, 9]) p.oval(x + w / 2 + i, y + 4 + Math.abs(i) / 3, 2, 6, 'bark');
	},
	ball: (p, x, y) => {
		p.oval(x + 5, y + 5, 7, 7, 'white');
		p.art(x + 1, y + 1, ['# # # #', ' ##### ', '#######', '##o#o##', '#######', '##ooo##', ' ##### '], { '#': 'red', o: 'white' });
	},
	shroom: (p, x, y, w) => {
		for (const [i, s] of [[6, 6], [18, 9], [w - 6, 5]]) {
			p.rect(x + i - 1, y + 14 - s / 2, 4, 10, 'white');
			p.oval(x + i, y + 12 - s / 2, s, Math.ceil(s / 2) + 1, 'purple');
			p.px(x + i - 2, y + 10 - s / 2, 'cyan');
			p.px(x + i + 3, y + 11 - s / 2, 'cyan');
		}
	},
	shell: (p, x, y, w, h) => {
		p.oval(x + w + 3, y + h - 12, 6, 5, 'marsh');
		p.px(x + w + 5, y + h - 14, 'white');
		p.oval(x + w / 2, y + h / 2, Math.floor(w / 2), Math.floor(h / 2), 'bog');
		p.oval(x + w / 2 - 3, y + h / 2 - 3, Math.floor(w / 2) - 6, Math.floor(h / 2) - 6, 'marsh');
		for (let i = 8; i < w - 6; i += 9) p.rect(x + i, y + 8, 1, h - 16, 'bog');
	},
	dragon: (p, x, y, w, h) => {
		const cx = x + w / 2;
		for (let i = 0; i < 40; i++) for (const s of [-1, 1]) p.rect(cx + s * i, y + 8 - Math.sin(i / 13) * 12 + i * 0.25, 1, Math.max(2, 22 - i * 0.5 + (i % 9)), i % 9 ? 'ink' : 'cursed');
		p.oval(cx, y + 22, 13, 13, 'black');
		p.oval(cx, y + 24, 7, 9, 'dark');
		p.rect(cx - 4, y - 4, 9, 18, 'black');
		p.oval(cx, y - 5, 8, 6, 'black');
		for (const s of [-1, 1]) p.rect(cx + s * 7, y - 15, 2, 8, 'stone'), p.rect(cx + s * 4 - 1, y - 7, 3, 2, 'ember');
		flames(p, cx - 7, y + 12, 14);
		void h;
	},
	// ---------------------------------------------------------- underground
	ladder: (p, x, y, w) => {
		p.rect(x + w / 2 - 6, y, 2, 30, 'clay');
		p.rect(x + w / 2 + 5, y, 2, 30, 'clay');
		for (let j = 3; j < 30; j += 5) p.rect(x + w / 2 - 6, y + j, 13, 2, 'clay');
	},
	chest: (p, x, y, w, h) => {
		const [cx, cy] = [x + w / 2 - 11, y + h / 2 - 7];
		p.rect(cx, cy, 22, 15, 'brown');
		p.rect(cx, cy, 22, 5, 'clay');
		p.rect(cx, cy + 5, 22, 1, 'ink');
		for (const i of [2, 18]) p.rect(cx + i, cy, 2, 15, 'gold');
		p.rect(cx + 9, cy + 4, 4, 5, 'gold');
	},
	bones: (p, x, y, w, h) => {
		p.oval(x + w / 2, y + h / 2 - 3, 8, 7, 'snow');
		p.rect(x + w / 2 - 5, y + h / 2 + 3, 10, 5, 'snow');
		for (const i of [-4, 3]) p.oval(x + w / 2 + i, y + h / 2 - 2, 2, 2, 'black');
		for (const i of [-3, 0, 3]) p.rect(x + w / 2 + i, y + h / 2 + 5, 1, 3, 'black');
		p.rect(x + 6, y + h - 10, 14, 2, 'white');
		p.rect(x + w - 22, y + 8, 13, 2, 'white');
	},
	eggs: (p, x, y, w, h) => {
		for (let i = 0; i < 9; i++) {
			const [ex, ey] = [x + 9 + (i % 4) * ((w - 18) / 3) + ((i * 7) % 5), y + 10 + Math.floor(i / 4) * ((h - 20) / 2) + ((i * 5) % 7)];
			p.oval(ex, ey, 4, 6, 'marsh');
			p.oval(ex - 1, ey - 2, 2, 3, 'meadow');
			p.rect(ex - 2, ey - 6, 4, 1, 'pink');
		}
	},
	armor: (p, x, y, w, h) => {
		const [cx, cy] = [Math.round(x + w / 2), Math.round(y + h / 2)];
		p.rect(cx - 12, cy - 17, 24, 2, 'bark');
		p.rect(cx - 1, cy - 15, 2, 4, 'stone');
		p.oval(cx, cy - 8, 5, 5, 'ink');
		p.rect(cx - 3, cy - 8, 7, 1, 'gold');
		p.rect(cx - 13, cy - 3, 26, 6, 'ink');
		p.rect(cx - 8, cy - 3, 16, 17, 'ink');
		for (const j of [0, 5, 10]) p.rect(cx - 7, cy + j, 14, 1, 'stone');
		p.rect(cx - 5, cy + 2, 6, 2, 'white');
		for (const s of [-12, 8]) p.rect(cx + s, cy - 3, 5, 1, 'stone');
	},
	bunker: (p, x, y, w, h) => {
		const [cx, cy] = [Math.round(x + w / 2), Math.round(y + h / 2)];
		p.rect(cx - 26, cy - 14, 52, 28, 'stone');
		p.rect(cx - 24, cy - 12, 48, 24, 'dark');
		for (let i = 0; i < 6; i++) p.rect(cx - 22 + i * 6, cy - 10, 5, 4, i % 2 ? 'shallow' : 'red');
		p.rect(cx - 22, cy + 3, 14, 6, 'rock');
		p.rect(cx - 22, cy + 3, 4, 6, 'white');
		p.rect(cx + 15, cy - 6, 6, 15, 'white');
		p.rect(cx + 16, cy - 9, 4, 3, 'red');
		p.rect(cx + 13, cy + 5, 2, 5, 'red');
		p.rect(cx + 21, cy + 5, 2, 5, 'red');
	},
	nest: (p, x, y, w, h) => {
		for (let a = 0; a < 60; a++) p.rect(x + w / 2 + Math.cos(a) * (w * 0.2 + (a % 7) * 3), y + h / 2 + Math.sin(a) * (h * 0.2 + (a % 5) * 4), 4, 2, a % 2 ? 'ink' : 'marsh');
		const [cx, cy] = [x + w / 2, y + h / 2];
		p.oval(cx + 6, cy - 9, 17, 5, 'black');
		p.oval(cx + 3, cy - 11, 12, 2, 'rock');
		p.rect(cx - 10, cy - 7, 8, 6, 'black');
		p.rect(cx - 11, cy - 4, 6, 2, 'white');
		p.rect(cx - 5, cy - 4, 9, 20, 'black');
		for (let j = 0; j < 16; j += 3) p.rect(cx - 5, cy + j, 9, 1, 'rock');
		for (const s of [-1, 1]) p.rect(cx + s * 11 - 4, cy + 2, 9, 2, 'black'), p.rect(cx + s * 5 - 2, cy + 15, 3, 10, 'black');
	},
	cart: (p, x, y, w, h) => {
		p.rect(x + w / 2 - 12, y + h / 2 - 6, 24, 12, 'rock');
		p.rect(x + w / 2 - 12, y + h / 2 - 6, 24, 2, 'stone');
		for (let i = -10; i < 10; i += 4) p.oval(x + w / 2 + i, y + h / 2 - 8, 2, 2, 'gold');
		for (const i of [-7, 7]) p.oval(x + w / 2 + i, y + h / 2 + 7, 3, 3, 'ink');
	},
	beds: (p, x, y, w, h) => {
		for (let i = 6; i < w - 12; i += 18) for (let j = 6; j < h - 16; j += 20) p.rect(x + i, y + j, 11, 16, 'red'), p.rect(x + i, y + j, 11, 5, 'white');
	},
	vent: (p, x, y, w, h) => {
		p.rect(x + w / 2 - 16, y + h / 2 - 10, 32, 20, 'dark');
		for (let j = 2; j < 18; j += 4) p.rect(x + w / 2 - 14, y + h / 2 - 10 + j, 28, 2, 'stone');
	},
	throne: (p, x, y, w, h) => {
		const [cx, cy] = [x + w / 2, y + h / 2];
		p.rect(cx - 20, cy + 8, 40, 8, 'red');
		p.rect(cx - 9, cy - 18, 18, 30, 'gold');
		p.rect(cx - 6, cy - 14, 12, 16, 'red');
		p.rect(cx - 12, cy, 3, 12, 'clay');
		p.rect(cx + 9, cy, 3, 12, 'clay');
		for (const i of [-8, 0, 7]) p.rect(cx + i, cy - 22, 2, 5, 'fire');
	},
	lava: (p, x, y, w, h) => {
		p.oval(x + w / 2, y + h / 2, Math.floor(w / 2) - 5, Math.floor(h / 2) - 6, 'ember');
		p.oval(x + w / 2 - 4, y + h / 2 - 2, Math.floor(w / 2) - 14, Math.floor(h / 2) - 13, 'fire');
		p.rect(x + w / 2 + 9, y + h / 2 - 12, 4, 12, 'sand');
		p.rect(x + w / 2 + 9, y + h / 2 - 17, 3, 6, 'sand');
	},
	pizza: (p, x, y, w, h) => {
		for (const [i, j] of [[8, 10], [26, 20], [42, 8]]) {
			p.rect(x + i, y + j, 17, 15, 'sand');
			p.oval(x + i + 8, y + j + 7, 6, 6, 'fire');
			for (const [a, b] of [[5, 5], [10, 6], [7, 10]]) p.rect(x + i + a, y + j + b, 2, 2, 'red');
		}
		void w, h;
	},
	piano: (p, x, y, w, h) => {
		const [cx, cy] = [x + 8, y + h / 2 - 8];
		p.rect(cx, cy - 6, w - 16, 12, 'snow');
		for (let i = 2; i < w - 18; i += 6) p.rect(cx + i, cy - 16 - ((i * 7) % 8), 3, 18, 'white');
		p.rect(cx, cy + 6, w - 16, 10, 'white');
		for (let i = 3; i < w - 18; i += 4) p.rect(cx + i, cy + 6, 2, 6, 'black');
	},
	pool: (p, x, y, w, h) => {
		p.oval(x + w / 2, y + h / 2, Math.floor(w / 2) - 2, Math.floor(h / 2) - 2, 'marsh');
		for (const [i, j] of [[-9, -3], [5, 4], [12, -5]]) p.oval(x + w / 2 + i, y + h / 2 + j, 2, 2, 'wheat');
	},
	pit: (p, x, y, w, h) => {
		p.rect(x + 8, y, w - 16, h, 'black');
		for (let j = 5; j < h; j += 9) p.rect(x + 6 + (j % 5), y + j, w - 14, 1, 'ink');
	},
	cups: (p, x, y, w, h) => {
		['gold', 'gold', 'stone', 'gold', 'brown', 'gold'].forEach((c, i) => {
			const [cx, cy] = [x + 9 + (i % 3) * 19, y + 9 + Math.floor(i / 3) * 21];
			p.rect(cx, cy, 9, 6, c);
			p.rect(cx + 3, cy + 6, 3, 4, c);
			p.rect(cx + 1, cy + 10, 7, 2, c);
		});
		void w, h;
	},
};

// ---------------------------------------------------------------- signs on the big maps

/** @type {Record<string, (p: Pixels, x: number, y: number) => void>} */
export const SIGNS = {
	city: (p, x, y) => p.art(x - 7, y - 10, ['      ^        ', '     ###       ', '     #o#   ^   ', '  ^  ###  ###  ', ' ###r#o#rr#o#  ', ' #o#r###rr###  ', '##############_', '#o##o#||#o##o#_', '######||######_'], { '^': 'red', '#': 'white', o: 'ink', r: 'red', '|': 'bark', _: 'ink' }),
	town: (p, x, y) => p.art(x - 6, y - 7, ['   ^    ^   ', '  ^^^  ^^^  ', ' ^^^^^^^^^^^', ' #####^#####', ' #o#o###o#o#', ' ##|##|###|#', ' ##|##|###|#'], { '^': 'red', '#': 'white', o: 'ink', '|': 'bark' }),
	village: (p, x, y) => p.art(x - 4, y - 6, ['   ^    ', '  ^^^   ', ' ^^^^^ ^', '  ###o^^^', '  #|# ###', '  #|# #|#'], { '^': 'clay', '#': 'white', '|': 'bark', o: 'fire' }),
	inn: (p, x, y) => p.art(x - 4, y - 7, ['     #  ', '   ^ #  ', '  ^^^^^ ', ' ^^^^^^^', '  oo#oo ', '  ##|## ', '  ##|## '], { '^': 'gold', '#': 'white', '|': 'bark', o: 'fire' }),
	mine: (p, x, y) => p.art(x - 5, y - 8, ['   #####   ', '  #######  ', ' ##ooooo## ', '##o     o##', '##o     o##', '##o =-= o##', '##o=-=-=o##'].map((r) => r.replace(/ (?=.*o)/g, (m, i, s) => (i > s.indexOf('o') && i < s.lastIndexOf('o') ? '.' : m))), { '#': 'stone', o: 'brown', '.': 'black', '=': 'gold', '-': 'black' }),
	ruin: (p, x, y) => p.art(x - 5, y - 8, ['##     ##  ', '## ### ##  ', '## # # ## #', '## # # ##  ', '## # # ## #', '## # # ## #', '###########'], { '#': 'snow' }),
	wild: (p, x, y) => p.art(x - 4, y - 7, ['  ####   ', ' ######  ', ' #o##o#  ', ' ######  ', '  #o#o   ', '  ####   '], { '#': 'white', o: 'black' }),
	stone: (p, x, y) => p.art(x - 3, y - 5, ['  ##   ', ' ###o  ', ' ###o  ', '#####o ', '#####oo'], { '#': 'snow', o: 'rock' }),
	camp: (p, x, y) => p.art(x - 3, y - 5, ['   #   ', '  ##o  ', '  ##o  ', ' ##|oo ', '###|ooo'], { '#': 'white', o: 'red', '|': 'ink' }),
	bones: (p, x, y) => p.art(x - 5, y - 4, [' # # # # ##', '# # # # ###', '###########', '# # # # ## '], { '#': 'white' }),
	wreck: (p, x, y) => p.art(x - 5, y - 7, ['   #       ', '   ##  |   ', '   ### |   ', 'o  |  oo   ', 'ooo| oooo  ', ' oooooooooo', '  oooooooo '], { '#': 'white', '|': 'bark', o: 'brown' }),
	wall: (p, x, y) => {
		for (let j = -26; j < 26; j++) p.rect(x + (j % 13 ? 0 : -1), y + j, j % 13 ? 4 : 6, 1, j % 4 ? 'stone' : 'dark');
	},
	cave: (p, x, y) => p.art(x - 3, y - 5, [' ##### ', '##ooo##', '#ooooo#', '#ooooo#'], { '#': 'stone', o: 'black' }),
	peak: (p, x, y) => {
		mountain(p, x, y + 4, 19, true);
		p.art(x - 7, y - 21, ['#     #     # ', '##   ###   ## ', '#### #o# #### ', ' ###########  ', '   # ### #    '], { '#': 'black', o: 'ember' });
	},
	sky: (p, x, y) => {
		for (const [i, j, r] of [[-9, 2, 5], [0, 3, 7], [9, 2, 5]]) p.oval(x + i, y + j, r, 3, 'white');
		p.rect(x - 12, y + 4, 24, 1, 'ice');
		p.art(x - 7, y - 11, ['      ^        ', '     ###   ^   ', '  ^  #o#  ###  ', ' ### ###  #o#  ', ' #o###o#######  ', ' ############# '], { '^': 'gold', '#': 'cyan', o: 'ink' });
	},
};
