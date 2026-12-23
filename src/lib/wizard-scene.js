// Builds the About page's ASCII night scene at build time: a character grid
// (80 columns x 31 rows) composed in layers (stars, moon, mountains, a distant
// forest, meadow, pines, a river, the wizard), then rendered to HTML with one
// span per run of same-colored characters. Animated parts (twinkling stars,
// flowing water) are plain CSS; the red eyes and the cloud are separate layers
// placed over the grid by about.astro.

export const COLS = 80;
export const ROWS = 31;

// Where things sit in the grid (about.astro positions the overlays from these).
const WIZ_ROW = 4;
const WIZ_COL = 4;
/** The row below the wizard's feet, where his staff ends too. */
export const WIZARD_FEET = WIZ_ROW + 25;
export const EYES = { row: 20, col: 57 }; // "o o", 3 columns
export const CLOUD_ROW = 2;
// A white rabbit in the grass by the staff (a hint to a cheat code; about.astro
// lays a button over it).
export const RABBIT = { row: 26, col: 46, w: 8, h: 3 };
const RABBIT_ART = String.raw`(\(\
( -.-)
o_(")(")`;

// The wizard from the old About art, minus the loose stars around him (the
// sky has its own now). The staff's orb '@' is split out so it can glow.
const WIZARD = String.raw`                         .
                        /\
                       /  \
                      / *  \
                     /  .   \
                    /    *   \
                   /  .    .  \
                  /   *        \
                 /______________\       \|/
                   |  O    O  |        --@--
                   |    /\    |         /|\
                   |   /  \   |          |
                   |  (_/\_)  |          |
                   | ./~~~~\. |          |
                   |//  __  \\|          |
                    \|      |/           |
               .-----\VVVVVV/-----.      |
              /      |VVVVVV|      \_____|
             /  /|   |VVVVVV|   |\  ____ |
            (__/ |   |VVVVVV|   | \/    \|
                 |    \VVVV/    |        |
                /   *  \VV/   .  \       |
               /   .         *    \      |
              /  *     .       .   \     |
             /~~~~~~~~~~~~~~~~~~~~~~\    |`;

const MOON = String.raw`   _.--._
 .'   .  '.
/  o    O  \
|    .     |
\ .    o   /
 '.  .   .'
   '-..-'`;
const MOON_AT = { row: 1, col: 52 };

const CLOUD = String.raw`    .--.
 .-(    )-.
(___.__)___)`;

const PINE_BIG = String.raw`    /\
   //\\
  ///\\\
   //\\
  ///\\\
 ////\\\\
/////\\\\\
    ||`;

const PINE_MID = String.raw`   /\
  //\\
 ///\\\
////\\\\
   ||`;

const PINE_SMALL = String.raw` /\
//\\
 ||`;

// Seeded, so every build draws the same sky.
function rng(seed) {
	let a = seed >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

/** @typedef {[string, string] | null} Cell  [char, class]; null = empty sky */

function makeGrid() {
	/** @type {Cell[][]} */
	const g = [];
	for (let r = 0; r < ROWS; r++) g.push(new Array(COLS).fill(null));
	return g;
}

function put(g, r, c, ch, cls) {
	if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return;
	g[r][c] = [ch, cls];
}

/**
 * Stamps multi-line art. Spaces reachable from outside the art's bounding box
 * stay see-through; enclosed spaces become opaque blanks (so the sky does not
 * show through the wizard's face or the moon).
 * @param {(ch: string, r: number, c: number) => string} clsOf
 */
function stamp(g, art, r0, c0, clsOf) {
	const lines = art.split('\n');
	const h = lines.length;
	const w = Math.max(...lines.map((l) => l.length));
	const at = (r, c) => (c < lines[r].length ? lines[r][c] : ' ');
	const outside = lines.map(() => new Array(w).fill(false));
	const stack = [];
	for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
		if ((r === 0 || c === 0 || r === h - 1 || c === w - 1) && at(r, c) === ' ') stack.push([r, c]);
	}
	while (stack.length) {
		const [r, c] = /** @type {[number, number]} */ (stack.pop());
		if (r < 0 || c < 0 || r >= h || c >= w || outside[r][c] || at(r, c) !== ' ') continue;
		outside[r][c] = true;
		stack.push([r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]);
	}
	for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
		const ch = at(r, c);
		if (ch === ' ' && outside[r][c]) continue;
		put(g, r0 + r, c0 + c, ch, ch === ' ' ? '' : clsOf(ch, r, c));
	}
}

/** A mountain range: the union of slope-1 tents, so ridges read as / ^ \. */
function range(g, peaks, cls, snowCls, textureCls, rand, density, bottom) {
	const ridge = (c) => Math.min(...peaks.map(([pc, pr]) => pr + Math.abs(c - pc)));
	for (let c = 0; c < COLS; c++) {
		const r = ridge(c);
		const left = ridge(c - 1);
		const right = ridge(c + 1);
		const apex = peaks.find(([pc, pr]) => pr === r && pc === c);
		let ch;
		let top = r;
		if (left > r && right > r) ch = '^';
		else if (left < r && right < r) {
			// a one-column valley: '\_/' on the row above
			ch = '_';
			top = r - 1;
		} else if (left < r || (left === r && right > r)) ch = '\\';
		else ch = '/';
		const nearPeak = peaks.some(([pc, pr]) => Math.abs(c - pc) <= 2 && r - pr <= 2 && ridge(pc) === pr);
		put(g, top, c, ch, nearPeak ? snowCls : cls);
		for (let rr = top + 1; rr <= bottom; rr++) {
			const snow = apex && rr === r + 1;
			const t = rand();
			if (snow) put(g, rr, c, '.', snowCls);
			else if (t < density) put(g, rr, c, t < density / 3 ? ':' : '.', textureCls);
			else put(g, rr, c, ' ', '');
		}
	}
}

function compose() {
	const g = makeGrid();
	const rand = rng(20261221);

	// --- mountains: a far, hazy range and a nearer, darker one
	range(g, [[3, 10], [12, 7], [60, 8], [71, 11], [78, 9]], 'mf', 'sn', 'mt', rand, 0.05, 18);
	range(g, [[1, 15], [11, 13], [21, 16], [33, 15], [55, 15], [67, 14], [76, 13]], 'mn', 'mn', 'mt', rand, 0.12, 18);

	// --- moon (over the far peak at column 60)
	stamp(g, MOON, MOON_AT.row, MOON_AT.col, (ch) => (ch === 'o' || ch === 'O' || ch === '.' ? 'mc' : 'mo'));

	// --- distant forest (rows 19-21) with a dark clearing for the eyes
	for (let c = 0; c < COLS; c++) {
		const a = rand();
		put(g, 19, c, a < 0.35 ? '^' : ' ', 'fo');
		put(g, 20, c, rand() < 0.8 ? '^' : ' ', 'fo');
		put(g, 21, c, rand() < 0.5 ? 'A' : '^', 'fo');
	}
	for (let c = EYES.col - 2; c <= EYES.col + 4; c++) put(g, 20, c, ' ', '');
	for (let c = EYES.col - 1; c <= EYES.col + 3; c++) put(g, 19, c, ' ', '');
	put(g, 19, EYES.col - 2, '^', 'fo');
	put(g, 19, EYES.col + 4, '^', 'fo');

	// --- meadow (rows 22-28)
	for (let r = 22; r <= 28; r++) {
		for (let c = 0; c < COLS; c++) {
			const t = rand();
			put(g, r, c, t < 0.06 ? ',' : t < 0.1 ? "'" : t < 0.12 ? '"' : ' ', 'gr');
		}
	}

	// --- a river: it leaves the forest on the right and widens toward us
	const flows = [];
	const meander = [[21, 64, 65], [22, 63, 66], [23, 62, 66], [24, 61, 67], [25, 60, 67], [26, 59, 68], [27, 58, 68], [28, 56, 69]];
	for (const [r, a, b] of meander) {
		put(g, r, a - 1, '/', 'bk');
		put(g, r, b + 1, '\\', 'bk');
		for (let c = a; c <= b; c++) put(g, r, c, ' ', '');
		flows.push({ r, a, b, speed: r < 25 ? 'f-slow' : 'f-med' });
	}
	for (let c = 0; c < COLS; c++) {
		put(g, 29, c, ' ', '');
		put(g, 30, c, ' ', '');
	}
	flows.push({ r: 29, a: 0, b: COLS - 1, speed: 'f-med' }, { r: 30, a: 0, b: COLS - 1, speed: 'f-fast' });

	// --- pines
	const pine = (ch) => (ch === '|' ? 'tk' : 'tr');
	stamp(g, PINE_BIG, 21, 0, pine);
	stamp(g, PINE_MID, 24, 10, pine);
	stamp(g, PINE_MID, 24, 72, pine);
	stamp(g, PINE_SMALL, 22, 70, pine);
	stamp(g, PINE_SMALL, 24, 50, pine);

	// --- the white rabbit
	stamp(g, RABBIT_ART, RABBIT.row, RABBIT.col, () => 'rb');

	// --- the wizard, in front of everything
	let orb = { row: 0, col: 0 };
	const wizLines = WIZARD.split('\n');
	wizLines.forEach((line, r) => {
		const c = line.indexOf('@');
		if (c >= 0) orb = { row: WIZ_ROW + r, col: WIZ_COL + c };
	});
	stamp(g, WIZARD, WIZ_ROW, WIZ_COL, (ch, r) => {
		if (ch === '@') return 'orb';
		// stars and dust on his hat and robe
		if ((ch === '*' || ch === '.') && r > 1) return 'wz-st';
		return 'wz';
	});
	// the folded arm is see-through by the outline alone: fill it in
	for (let r = 18; r <= 19; r++) for (let c = 34; c <= 39; c++) {
		const cell = g[WIZ_ROW + r][WIZ_COL + c];
		if (!cell) put(g, WIZ_ROW + r, WIZ_COL + c, ' ', '');
	}

	// --- stars last, only into empty sky
	const twinkles = ['tw0', 'tw1', 'tw2', 'tw3', 'tw4'];
	for (let r = 0; r < 17; r++) {
		for (let c = 0; c < COLS; c++) {
			if (g[r][c]) continue;
			// keep a little dark halo around the moon
			if (r <= MOON_AT.row + 7 && c >= MOON_AT.col - 2 && c <= MOON_AT.col + 13) continue;
			const t = rand();
			if (t > 0.075) continue;
			const k = rand();
			const ch = k < 0.5 ? '.' : k < 0.68 ? '*' : k < 0.8 ? '+' : k < 0.92 ? "'" : '`';
			const color = ['s1', 's2', 's3'][Math.floor(rand() * 3)];
			const tw = rand() < 0.5 ? ' ' + twinkles[Math.floor(rand() * twinkles.length)] : '';
			put(g, r, c, ch, color + tw);
		}
	}

	return { g, flows, orb };
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function runs(cells) {
	let html = '';
	let cur = null;
	let buf = '';
	const flush = () => {
		if (!buf) return;
		html += cur ? `<span class="${cur}">${esc(buf)}</span>` : esc(buf);
		buf = '';
	};
	for (const cell of cells) {
		const [ch, cls] = cell || [' ', ''];
		const k = ch === ' ' ? cur : cls; // spaces join whatever run they are in
		if (k !== cur) {
			flush();
			cur = k;
		}
		buf += ch;
	}
	flush();
	return html;
}

// Water: a strip of characters, PERIOD wider than the window it shows through,
// that CSS slides left one column at a time.
const PERIOD = 24;
function water(rand, width) {
	const tile = [];
	for (let i = 0; i < PERIOD; i++) {
		const t = rand();
		tile.push(t < 0.38 ? ['~', 'w1'] : t < 0.52 ? ['-', 'w2'] : t < 0.58 ? ['=', 'w3'] : [' ', '']);
	}
	const cells = [];
	for (let i = 0; i < width + PERIOD; i++) cells.push(tile[i % PERIOD]);
	return runs(cells);
}

/** The scene's HTML (goes inside a <pre>) and where the orb sits. */
export function wizardScene() {
	const { g, flows, orb } = compose();
	const rand = rng(1999);
	const out = [];
	for (let r = 0; r < ROWS; r++) {
		let line = '';
		let c = 0;
		const rowFlows = flows.filter((f) => f.r === r).sort((x, y) => x.a - y.a);
		for (const f of rowFlows) {
			line += runs(g[r].slice(c, f.a));
			const w = f.b - f.a + 1;
			line += `<span class="flow" style="width:${w}ch"><span class="flow-in ${f.speed}">${water(rand, w)}</span></span>`;
			c = f.b + 1;
		}
		line += runs(g[r].slice(c));
		out.push(line.replace(/ +$/, ''));
	}
	return { html: out.join('\n'), orb };
}

export const CLOUD_ART = CLOUD;
