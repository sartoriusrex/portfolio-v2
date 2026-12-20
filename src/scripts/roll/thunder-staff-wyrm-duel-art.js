// Builds the ASCII scene for "The duel" (roll page 3) at build time.
// The scene is a fixed W x H character grid. Pieces are stamped onto it in
// order (sky, moon, mountains, castle, ground, wizard, dragon, fireball), each
// character carrying a CSS class. buildScene() returns rows of runs:
// [{ cls, text }], so the page renders one <span> per run of equal class.

export const W = 180;
export const H = 56;

// Small seeded PRNG so the starfield is the same on every build.
function mulberry32(seed) {
	return function () {
		seed |= 0;
		seed = (seed + 0x6d2b79f5) | 0;
		let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

const sp = (n) => ' '.repeat(Math.max(0, n));

function makeGrid() {
	return Array.from({ length: H }, () => Array.from({ length: W }, () => ({ ch: ' ', cls: '' })));
}

function put(grid, x, y, ch, cls) {
	if (y < 0 || y >= H || x < 0 || x >= W) return;
	grid[y][x] = { ch, cls };
}

// Stamp a block of lines at (x, y). Leading and trailing spaces of every line
// are transparent; inner spaces are opaque (they hide what is behind).
// `classify(ch, row, col)` returns the class for each character.
function stamp(grid, x, y, lines, classify) {
	lines.forEach((line, r) => {
		const start = line.search(/\S/);
		if (start < 0) return;
		const end = line.replace(/\s+$/, '').length;
		for (let c = start; c < end; c++) {
			const ch = line[c];
			put(grid, x + c, y + r, ch, typeof classify === 'function' ? classify(ch, r, c) : classify);
		}
	});
}

// Like stamp, but every space is transparent.
function stampSparse(grid, x, y, lines, classify) {
	lines.forEach((line, r) => {
		for (let c = 0; c < line.length; c++) {
			const ch = line[c];
			if (ch === ' ') continue;
			put(grid, x + c, y + r, ch, typeof classify === 'function' ? classify(ch, r, c) : classify);
		}
	});
}

const lines = (s) => s.replace(/^\n/, '').split('\n');

// ---------------------------------------------------------------- sky

function sky(grid, rand) {
	const glyphs = ['.', '.', '.', '.', '*', '+', "'", '`', '.', '*'];
	const colors = ['s1', 's1', 's1', 's2', 's3', 's4'];
	for (let i = 0; i < 260; i++) {
		const x = Math.floor(rand() * W);
		const y = Math.floor(rand() * 40);
		const tw = rand() < 0.3 ? ' tw' + (1 + Math.floor(rand() * 3)) : '';
		put(grid, x, y, glyphs[Math.floor(rand() * glyphs.length)], colors[Math.floor(rand() * colors.length)] + tw);
	}
	// A few big sparkly stars.
	const big = [
		[18, 2],
		[60, 5],
		[104, 3],
		[171, 7],
		[132, 25],
		[8, 30],
	];
	for (const [x, y] of big) {
		put(grid, x, y - 1, '|', 's3');
		put(grid, x - 2, y, '-', 's3');
		put(grid, x - 1, y, '-', 's3');
		put(grid, x, y, '*', 's3 tw2');
		put(grid, x + 1, y, '-', 's3');
		put(grid, x + 2, y, '-', 's3');
		put(grid, x, y + 1, '|', 's3');
	}
}

const MOON = lines(String.raw`
       _.--""""--._
    .-'  o   .     '-.
  .'    .  ___   o    '.
 /   O    (   )    .    \
;   .      '-'   O       ;
|      o       .     ()  |
;  ()     .  O           ;
 \     .         o   .  /
  '.     O   ()       .'
    '-._    .    _.-'
        '"----"'`);

function moon(grid) {
	stamp(grid, 78, 1, MOON, (ch) => (/[oO()]/.test(ch) ? 'crater' : 'moon'));
}

// Two ranges of mountains, drawn from a height profile.
function mountains(grid, rand) {
	const ridge = (base, peaks, cls, snow) => {
		const hgt = new Array(W).fill(0);
		for (const [px, ph, slope] of peaks) {
			for (let x = 0; x < W; x++) {
				const h = ph - Math.abs(x - px) / slope;
				if (h > hgt[x]) hgt[x] = h;
			}
		}
		for (let x = 0; x < W; x++) {
			const top = Math.round(base - hgt[x]);
			const l = Math.round(base - (hgt[x - 1] ?? hgt[x]));
			const r = Math.round(base - (hgt[x + 1] ?? hgt[x]));
			let ch = '_';
			if (r < top) ch = '/';
			else if (l < top) ch = '\\';
			else if (r > top && l > top) ch = '^';
			put(grid, x, top, ch, cls + (snow && base - top > snow ? ' snow' : ''));
			for (let y = top + 1; y < base + 6 && y < H; y++) {
				const fill = rand() < 0.08 ? (rand() < 0.5 ? '.' : ':') : ' ';
				put(grid, x, y, fill, cls + '-in');
			}
		}
	};
	ridge(
		40,
		[
			[10, 14, 1],
			[38, 18, 1],
			[66, 11, 1],
			[118, 13, 1],
			[150, 19, 1],
			[176, 12, 1],
		],
		'mtn2',
		13,
	);
	ridge(
		46,
		[
			[22, 9, 1.4],
			[58, 6, 1.6],
			[92, 12, 1.3],
			[132, 8, 1.5],
			[165, 9, 1.4],
		],
		'mtn1',
		0,
	);
}

const CASTLE = lines(String.raw`
                 |>>>
                 |
             _  _|_  _
            |;|_|;|_|;|
            \\.    .  /
     |>>>    \\:  .  /    |>>>
     |        ||:   |     |
   _ |_ _     ||:.  |   _ |_ _
  |;|_|;|     ||    |  |;|_|;|
  \\.  ./  ___||_.._|__ \\.  ./
   ||  |__|;|_|;|_|;|_||_|| |
   ||  [] .    _      [] .|
   ||:   .   /   \   .  : |
   ||    _  |  #  |  _    |
 __||___|.|_|_____|_|.|___|__`);

// Where the flag on the tallest tower flies (first '>' of row 0 of CASTLE).
export const TOP_FLAG = { x: 76 + 18, y: 31, w: 3 };

function castle(grid) {
	stamp(grid, 76, 31, CASTLE, (ch, r) => (ch === '>' ? (r === 0 ? 'flag top-flag' : 'flag') : /[\[\]#]/.test(ch) ? 'window' : 'castle'));
}

function ground(grid, rand) {
	for (let x = 0; x < W; x++) {
		const wave = Math.round(Math.sin(x / 9) * 1.2 + Math.sin(x / 23) * 1.5);
		const top = 51 + wave;
		put(grid, x, top, rand() < 0.5 ? '_' : '~', 'grass');
		for (let y = top + 1; y < H; y++) {
			const r = rand();
			const ch = r < 0.12 ? ',' : r < 0.2 ? "'" : r < 0.24 ? '"' : r < 0.27 ? '.' : ' ';
			put(grid, x, y, ch, y === top + 1 ? 'grass' : 'dirt');
		}
	}
}

// ---------------------------------------------------------------- wizard

function wizard(grid, rand) {
	const X = 2;
	const Y = 6;
	const cx = 27; // hat/face center column inside the wizard block

	// Hat: a cone with a bent tip, full of stars.
	const hat = [];
	hat.push(sp(cx + 2) + '_.');
	hat.push(sp(cx + 1) + "/ ')");
	hat.push(sp(cx) + '/  /');
	for (let i = 1; i <= 14; i++) {
		const inner = Array.from({ length: 2 * i }, (_, k) => {
			if (i === 14) return k % 7 === 3 ? '*' : '_';
			const r = rand();
			return r < 0.09 ? '*' : r < 0.17 ? '.' : ' ';
		}).join('');
		hat.push(sp(cx - i) + '/' + inner + '\\');
	}
	hat.push(sp(cx - 20) + "__.-'" + '~'.repeat(32) + "'-.__");
	hat.push(sp(cx - 22) + '(' + '_'.repeat(44) + ')');
	stamp(grid, X, Y, hat, (ch) => (ch === '*' ? 'hat-star tw3' : ch === '.' ? 'hat-dot' : ch === '~' || ch === '(' || ch === ')' || ch === "'" ? 'hat-band' : 'hat'));

	// Face under the brim.
	const fy = Y + hat.length;
	const face = lines(String.raw`
|     .-.        .-.     |
|    ( O )      ( O )    |
|     '-'   /\   '-'     |
|          /  \          |
|    .--. (_/\_) .--.    |
|   /    ~~~~~~~~    \   |`);
	stamp(grid, X + cx - 12, fy, face, (ch) => (ch === 'O' ? 'eye' : /[~()_]/.test(ch) && ch !== '|' ? 'stache' : 'face'));

	// Robe: a widening triangle with folds, a belt and a starry hem.
	const ry = fy + face.length;
	const robe = [];
	const rows = 20;
	const halfAt = (k) => 15 + Math.floor(k * 0.75);
	for (let k = 0; k < rows; k++) {
		const half = halfAt(k);
		const grows = halfAt(k + 1) > half;
		let inner = '';
		for (let j = 0; j < 2 * half; j++) {
			if (k === 0) inner += j < 5 || j > 2 * half - 6 ? '-' : ' ';
			else if (k === 9) inner += j === half - 1 || j === half ? 'O' : '=';
			else if (k === rows - 1) inner += j % 4 === 1 ? '*' : '~';
			else if ((j === Math.floor(half * 0.55) || j === Math.floor(half * 1.45)) && k > 9) inner += ':';
			else if (k > 10 && k < rows - 1 && (j * 7 + k * 5) % 19 === 0) inner += k % 2 ? '*' : 'C';
			else inner += ' ';
		}
		const l = k === 0 ? '.' : k === rows - 1 ? '/' : grows ? '/' : '|';
		const r = k === 0 ? '.' : k === rows - 1 ? '\\' : grows ? '\\' : '|';
		robe.push(sp(cx - half) + l + inner + r);
	}
	stamp(grid, X, ry, robe, (ch, r) =>
		r === 9 ? (ch === 'O' ? 'buckle' : 'belt') : ch === '*' || ch === 'C' ? 'robe-star tw2' : r === rows - 1 ? 'trim' : 'robe',
	);

	// Beard over the robe, down to the belt.
	const beard = [];
	for (let k = 0; k < 10; k++) {
		const half = 9 - k;
		if (half <= 0) {
			beard.push(sp(cx) + '\\/');
			break;
		}
		beard.push(sp(cx - half) + '\\' + (k % 3 === 2 ? 'v' : 'V').repeat(2 * half) + '/');
	}
	stamp(grid, X, ry, beard, 'beard');

	// Left sleeve, hanging.
	const leftArm = lines(String.raw`
     .'|
    /  |
   /   |
  /    |
 /_____|
   (__)`);
	stamp(grid, X + cx - 22, ry + 1, leftArm, (ch) => (ch === '(' || ch === ')' || (ch === '_' && false) ? 'hand' : 'robe'));

	// Right arm reaching out to the staff.
	const sx = cx + 26; // staff column
	const rightArm = lines(String.raw`
  '-._
      '-.____
  \_______(#|#)`);
	stamp(grid, X + cx + 14, ry + 1, rightArm, (ch) => (ch === '#' || ch === '(' || ch === ')' ? 'hand' : 'robe'));

	// The staff: orb on top, crackling with energy.
	const top = Y + 10;
	for (let y = top + 1; y < 52; y++) {
		if (y === ry + 3) continue;
		put(grid, X + sx, y, y % 6 === 0 ? '#' : '|', 'staff');
	}
	const orb = lines(String.raw`
  \ | /
 '.\|/.'
--=(@)=--
 .'/|\'.
  / | \ `);
	stampSparse(grid, X + sx - 4, top - 2, orb, (ch) => (ch === '@' ? 'orb' : 'orb-ray zap'));
	return { x: X + sx, y: top };
}

// ---------------------------------------------------------------- dragon

// Plot a dense list of points as ASCII line art, picking each character from
// the local direction of the line. Cells are about twice as tall as wide.
function plot(grid, pts, cls) {
	let lastX = null;
	let lastY = null;
	for (let i = 0; i < pts.length; i++) {
		const [x, y] = pts[i];
		const cx = Math.round(x);
		const cy = Math.round(y);
		const a = pts[Math.max(0, i - 2)];
		const b = pts[Math.min(pts.length - 1, i + 2)];
		const deg = ((Math.atan2((b[1] - a[1]) * 2, b[0] - a[0]) * 180) / Math.PI + 180) % 180;
		const steep = deg > 45 && deg < 135;
		// One character per row on steep lines, one per column on flat ones.
		if (steep ? cy === lastY : cx === lastX) continue;
		lastX = cx;
		lastY = cy;
		let ch;
		const frac = y - cy;
		if (deg < 12 || deg > 168) ch = frac > 0.2 ? '_' : '-';
		else if (!steep) ch = frac < -0.2 ? "'" : frac > 0.2 ? '.' : '-';
		else if (deg > 70 && deg < 110) ch = '|';
		else ch = deg < 90 ? '\\' : '/';
		put(grid, cx, cy, ch, cls);
	}
}

const lerp = (a, b, t) => a + (b - a) * t;

function quad(p0, c, p1, n = 120) {
	return Array.from({ length: n + 1 }, (_, i) => {
		const t = i / n;
		return [lerp(lerp(p0[0], c[0], t), lerp(c[0], p1[0], t), t), lerp(lerp(p0[1], c[1], t), lerp(c[1], p1[1], t), t)];
	});
}

function inside(poly, x, y) {
	let hit = false;
	for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
		const [xi, yi] = poly[i];
		const [xj, yj] = poly[j];
		if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
	}
	return hit;
}

// A raised bat wing: arm from shoulder to wrist, fingers fanning out from the
// wrist, and a scalloped membrane between the finger tips.
function wing(grid, s) {
	const S = [s.x, s.y];
	const Wr = [s.x + 8, s.y - 20];
	const tips = [
		[s.x + 17, s.y + 2],
		[s.x + 30, s.y - 1],
		[s.x + 40, s.y - 8],
		[s.x + 42, s.y - 17],
	];
	const toward = (p, q, k) => [lerp(p[0], Wr[0], k) + 0 * q, lerp(p[1], Wr[1], k)];
	const arm = quad(S, [s.x - 2, s.y - 11], Wr);
	const lead = quad(Wr, [s.x + 24, s.y - 25], tips[3]);
	const scallops = [];
	const chain = [tips[3], tips[2], tips[1], tips[0], S];
	for (let i = 0; i < chain.length - 1; i++) {
		const mid = [(chain[i][0] + chain[i + 1][0]) / 2, (chain[i][1] + chain[i + 1][1]) / 2];
		scallops.push(quad(chain[i], toward(mid, 0, 0.22), chain[i + 1], 60));
	}
	const outline = [...arm, ...lead, ...scallops.flat()];

	// Membrane: opaque, with a faint texture.
	const xs = outline.map((p) => p[0]);
	const ys = outline.map((p) => p[1]);
	for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) {
		for (let x = Math.floor(Math.min(...xs)); x <= Math.ceil(Math.max(...xs)); x++) {
			if (inside(outline, x, y)) put(grid, x, y, (x * 3 + y * 7) % 7 === 0 ? (y % 2 ? '.' : ':') : ' ', 'wing-in');
		}
	}
	for (const t of tips.slice(0, 3)) plot(grid, quad(Wr, [lerp(Wr[0], t[0], 0.5) + 2, lerp(Wr[1], t[1], 0.5) - 1], t), 'wing');
	for (const sc of scallops) plot(grid, sc, 'wing-edge');
	plot(grid, arm, 'wing-bone');
	plot(grid, lead, 'wing-bone');
	put(grid, Wr[0], Wr[1] - 1, 'V', 'claw');
	put(grid, Wr[0] - 1, Wr[1], '<', 'claw');
}

const DRAGON_BODY = lines(String.raw`
                      ___....----'''''
                 _.-''    ___...---''
             _.-'     _.-''
         _.-'      .-'
       .'   .-.    |
      /    ( @ )    '.
    .' o    '-'       '-._
   /                      '-.
  |\/\/\/\/\/\/\/\           '.
  |               \            \
   \/\/\/\/\/\/\/\/ \            \___
    \                |               ''--.__
     '-.________.-' /                       ''-.
                 /  /                           '.
                /  / .-"""""""""""""-.            \
               /  /.'  =  =  =  =  =  '.           \
              |  / /  =  =  =  =  =  =  \           |
              |  ||  =  =  =  =  =  =  = |          |
              |  | \  =  =  =  =  =  =  /           /
               \  \ '.  =  =  =  =  = .'          .'
                \  '. '-.___________.-'       _.-'
                 '.  '-.__           ___..--''
                   '-.    ''-------'' \  \
                     /  /             \  \
                    /  /               \  \
                 __/  /_             __\  \__
                (_|_|_|_)           (_|_|_|_)`);

const DRAGON_TAIL = lines(String.raw`
                        /\
  ___...---''''''---...<  >
-'                      \/`);

function dragon(grid) {
	const X = 106;
	const Y = 5;
	const by = Y + 12;
	wing(grid, { x: X + 30, y: by + 5 });
	stamp(grid, X, by, DRAGON_BODY, (ch, r) => {
		if (ch === '@') return 'dragon-eye';
		if (r <= 3) return 'horn';
		if (r === 8 || r === 10) return ch === '|' ? 'dragon' : 'teeth';
		if (ch === '=') return 'belly';
		if (r >= 25) return 'claw';
		return 'dragon';
	});
	stamp(grid, X + 44, by + 19, DRAGON_TAIL, (ch) => (/[<>\\/]/.test(ch) ? 'spine' : 'dragon'));
	// Spines down the neck and back.
	const spines = [
		[X + 21, by + 3],
		[X + 25, by + 5],
		[X + 30, by + 7],
		[X + 36, by + 8],
		[X + 42, by + 10],
	];
	for (const [x, y] of spines) put(grid, x, y, '^', 'spine');
	return { mouthX: X, mouthY: by + 9, footY: by + DRAGON_BODY.length };
}

// The rocky crag the dragon perches on.
function crag(grid, rand, x0, x1, top) {
	for (let y = top; y < 52; y++) {
		const d = y - top;
		const l = x0 - d;
		const r = x1 + d;
		for (let x = l; x <= r; x++) {
			let ch = ' ';
			if (y === top) ch = rand() < 0.3 ? '.' : '_';
			else if (x === l) ch = '/';
			else if (x === r) ch = '\\';
			else if (rand() < 0.07) ch = rand() < 0.5 ? '.' : ':';
			put(grid, x, y, ch, 'rock');
		}
	}
}

// ---------------------------------------------------------------- fireball

const FIREBALL = lines(String.raw`
       .  '  .   ,
    .  ' .:*%%%*:. '  .
  '  .:%%%%@@@@%%%%:.   '
 -=:%%%%@@@@@@@@@@%%%%:=-
'  ':%%%%@@@@@@@@%%%%:'  '
     ':%%%%%%%%%%%%:'  .
   '    '  :%%%%: '    '`);

function fireball(grid, from, x, y) {
	// Trail from the orb to the ball, dipping in a gentle arc.
	const cy = y + 3;
	const tx0 = from.x + 5;
	const tx1 = x + 2;
	for (let tx = tx0; tx <= tx1; tx++) {
		const t = (tx - tx0) / (tx1 - tx0);
		const wob = Math.round(Math.sin(tx / 1.7) * (1 - t) * 0.8);
		const row = Math.round(from.y + (cy - from.y) * Math.sin((t * Math.PI) / 2)) + wob;
		const ch = t < 0.3 ? (tx % 2 ? '~' : '-') : t < 0.65 ? (tx % 3 ? '~' : '=') : '=';
		const cls = t < 0.3 ? 'trail3' : t < 0.65 ? 'trail2' : 'trail1';
		put(grid, tx, row, ch, cls + ' flick');
		// The flame gets fatter as it nears the ball.
		const spread = Math.floor(t * 2.6);
		for (let d = 1; d <= spread; d++) {
			const up = (tx * 7 + d * 3) % 5;
			const dn = (tx * 5 + d * 11) % 5;
			if (up < 3) put(grid, tx, row - d, d === spread ? (up ? "'" : '`') : up ? '~' : '-', cls + (d === 1 ? ' flick' : ''));
			if (dn < 3) put(grid, tx, row + d, d === spread ? (dn ? '.' : ',') : dn ? '~' : '=', cls + (d === 1 ? ' flick' : ''));
		}
	}
	stamp(grid, x, y, FIREBALL, (ch) => {
		if (ch === '@') return 'fb-core';
		if (ch === '%') return 'fb-mid flick';
		if (ch === '*' || ch === ':') return 'fb-out';
		return 'fb-spark tw1';
	});
}

// ---------------------------------------------------------------- build

export function buildGrid() {
	const rand = mulberry32(1993);
	const grid = makeGrid();
	sky(grid, rand);
	moon(grid);
	mountains(grid, rand);
	castle(grid);
	ground(grid, rand);
	const orb = wizard(grid, rand);
	crag(grid, rand, 124, 160, 44);
	const d = dragon(grid);
	fireball(grid, orb, d.mouthX - 30, d.mouthY - 3);
	return grid;
}

export function buildScene() {
	return buildGrid().map((row) => {
		const runs = [];
		for (const cell of row) {
			const last = runs[runs.length - 1];
			const cls = cell.ch === ' ' ? (last ? last.cls : '') : cell.cls;
			if (last && last.cls === cls) last.text += cell.ch;
			else runs.push({ cls, text: cell.ch });
		}
		return runs;
	});
}

export function plainText() {
	return buildGrid()
		.map((row) => row.map((c) => c.ch).join(''))
		.join('\n');
}
