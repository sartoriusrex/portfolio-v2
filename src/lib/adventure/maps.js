// The adventure's maps: the world, every region, and every place in them. Each
// one comes as a picture (Pixels, drawn on a canvas by paint) and as colored
// text for terminal mode. Same place, same map, every time.

import { LOCAL } from './local-maps.js';
import { cottage, hill, mountain, NAMES, PALETTE, Pixels, SIGNS, SPOT_ART, tree } from './pixels.js';
import { inland, land, noise, LANDMARKS, placeById, PLACES, REGIONS, seeded, toRail, toRiver, toRoad } from './world.js';

/** @typedef {{ x: number, y: number, text: string, id?: string, small?: boolean }} Label  x, y in map pixels */
/** @typedef {{ pixels: Pixels, labels: Label[], title: string, box?: number[], scale?: number }} Picture */
/** @typedef {{ t: string, c: string }} Char */

export const WORLD_BOX = [-8, 0, 472, 172];

// ---------------------------------------------------------------- big maps

/** Ground colors: [usual, now and then]. */
const GROUND = {
	deep: ['deep', 'sea'], sea: ['sea', 'shallow'], cursed: ['curse', 'cursed'], beach: ['sand', 'dune'], range: ['rock', 'stone'], snow: ['snow', 'ice'],
	hills: ['grass', 'meadow'], timber: ['leaf', 'grass'], cold: ['tundra', 'snow'], forest: ['pine', 'leaf'], marsh: ['marsh', 'bog'], farm: ['meadow', 'wheat'],
	plains: ['meadow', 'grass'], desert: ['dune', 'sand'], jungle: ['leaf', 'pine'],
};
const WET = new Set(['deep', 'sea', 'cursed']);

/** @param {number[]} box km @param {number} scale pixels per km @param {string} key */
function drawLand(box, scale, key) {
	const [west, north, east, south] = box;
	const w = Math.round((east - west) * scale);
	const h = Math.round((south - north) * scale);
	const p = new Pixels(w, h, 'sea');
	const rnd = seeded(key);
	const at = (x, y) => /** @type {[number, number]} */ ([west + x / scale, north + y / scale]);
	const kinds = new Array(w * h);
	for (let y = 0; y < h; y++) {
		for (let x = 0; x < w; x++) {
			const [kx, ky] = at(x, y);
			const kind = land(kx, ky);
			kinds[y * w + x] = kind;
			const [a, b] = GROUND[kind];
			const d = inland(kx, ky);
			let color = noise(x / 5, y / 3) + noise(x / 1.7, y / 1.7) * 0.7 > 0.55 ? b : a;
			if (WET.has(kind)) {
				color = a;
				if ((x + (y % 8 ? 3 : 9)) % 13 < 4 && y % 4 === 0 && rnd() < 0.55) color = b;
				if (d > -1.6 / scale) color = 'foam';
				else if (d > -2.6 && kind === 'sea') color = 'shallow';
			} else if (d * scale < 1) color = 'brown';
			if (kind === 'farm' && (Math.floor(x / 9) + Math.floor(y / 7)) % 3 === 0 && noise(x / 20, y / 20) > -0.2 && y % 2) color = 'wheat';
			if (!WET.has(kind)) {
				if (toRiver(kx, ky) * scale < 1.3 + scale * 0.35 && kind !== 'range' && kind !== 'snow') color = 'shallow';
				else if (toRoad(kx, ky) * scale < 0.9 + scale * 0.12) color = toRiver(kx, ky) * scale < 5 ? 'brown' : kind === 'desert' || kind === 'beach' ? 'clay' : 'sand';
				else if (toRail(kx, ky) * scale < 0.8 && kind !== 'snow' && kind !== 'range') color = (x + y) % 4 < 2 ? 'dark' : 'white';
			}
			p.px(x, y, color);
		}
	}
	// Trees and mountains, from north to south so the near ones cover the far ones.
	const clear = [...PLACES, ...(key === 'world' ? [] : LANDMARKS)].map((q) => [(q.x - west) * scale, (q.y - north) * scale]);
	const every = { range: [13, 9], snow: [15, 11], hills: [17, 11], timber: [11, 9], forest: [7, 5], cold: [23, 13], marsh: [13, 9], jungle: [8, 6], desert: [29, 17], farm: [31, 19], plains: [37, 21] };
	const things = [];
	for (const [kind, [sx, sy]] of Object.entries(every)) {
		for (let y = 0; y < h + 8; y += sy) {
			for (let x = ((y / sy) % 2) * (sx / 2); x < w; x += sx) {
				const tx = Math.round(x + (rnd() - 0.5) * sx * 0.7);
				const ty = Math.round(y + (rnd() - 0.5) * sy * 0.6);
				if (kinds[Math.min(h - 1, Math.max(0, ty)) * w + tx] !== kind || tx < 0) continue;
				const [kx, ky] = at(tx, ty);
				const rocky = kind === 'range' || kind === 'snow';
				if (toRoad(kx, ky) * scale < (rocky ? 9 : 4) || toRiver(kx, ky) * scale < 5 || inland(kx, ky) * scale < 4) continue;
				if (!rocky && toRail(kx, ky) * scale < 4) continue;
				if (clear.some(([cx, cy]) => Math.abs(cx - tx) < 12 && ty > cy - 8 && ty < cy + 16)) continue;
				things.push([tx, ty, kind, rnd()]);
			}
		}
	}
	things.sort((a, b) => a[1] - b[1]);
	for (const [x, y, kind, r] of things) {
		if (kind === 'range') mountain(p, x, y, 8 + Math.floor(r * 5), false);
		else if (kind === 'snow') mountain(p, x, y, 11 + Math.floor(r * 6), true);
		else if (kind === 'hills') hill(p, x, y);
		else if (kind === 'desert') r < 0.5 ? tree(p, x, y, 'cactus') : p.art(x, y, ['  ###   ', '##   ## '], { '#': 'clay' });
		else tree(p, x, y, { timber: 'tall', cold: 'pine', marsh: 'dead', jungle: 'palm' }[kind] ?? (kind === 'forest' && r < 0.3 ? 'pine' : 'oak'));
	}
	return p;
}

function putPlaces(p, box, scale, only) {
	/** @type {Label[]} */
	const labels = [];
	const list = PLACES.filter((q) => (only ? !q.inside || only === 'region' : !q.inside)).sort((a, b) => a.y - b.y);
	for (const q of list) {
		const x = Math.round((q.x - box[0]) * scale);
		const y = Math.round((q.y - box[1]) * scale);
		if (x < 4 || y < 6 || x > p.w - 4 || y > p.h - 2) continue;
		SIGNS[q.kind](p, x, y);
		labels.push({ x, y, text: q.name, id: q.id });
	}
	if (only) {
		for (const m of LANDMARKS) {
			const [x, y] = [Math.round((m.x - box[0]) * scale), Math.round((m.y - box[1]) * scale)];
			if (x < 8 || y < 10 || x > p.w - 8 || y > p.h - 6) continue;
			SIGNS[m.sign](p, x, y);
			labels.push({ x, y, text: m.name, small: true });
		}
	}
	return labels;
}

/** @returns {Picture} */
export function worldPicture() {
	const pixels = drawLand(WORLD_BOX, 1.4, 'world');
	return { pixels, labels: putPlaces(pixels, WORLD_BOX, 1.4), title: 'The peninsula', box: WORLD_BOX, scale: 1.4 };
}

/** @returns {Picture} */
export function regionPicture(id) {
	const r = REGIONS.find((q) => q.id === id) ?? REGIONS[0];
	const scale = 420 / (r.box[2] - r.box[0]);
	const pixels = drawLand(r.box, scale, id);
	return { pixels, labels: putPlaces(pixels, r.box, scale, 'region'), title: r.name, box: r.box, scale };
}

// ---------------------------------------------------------------- plans of places

const W = 44;
const H = 26;
const CELL = 12;

/**
 * The squares of a place: a grid of letters.
 * . ground  , sand  ~ water  = road  T tree  h house  X spot  W wall  o cobbles
 * # rock    _ floor  (space) sky
 */
function plan(id) {
	const spec = LOCAL[id];
	const rnd = seeded(id);
	const under = Boolean(spec.rock);
	const grid = Array.from({ length: H }, () => new Array(W).fill(under ? '#' : '.'));
	const get = (x, y) => grid[y]?.[x];
	const put = (x, y, c) => {
		x = Math.round(x);
		y = Math.round(y);
		if (y >= 0 && y < H && x >= 0 && x < W) grid[y][x] = c;
	};
	const each = (f) => grid.forEach((row, y) => row.forEach((c, x) => f(x, y, c)));
	/** Squares along a line, one step at a time (no diagonal gaps). */
	const walk = (a, b, f) => {
		let [x, y] = a;
		const [dx, dy] = [Math.abs(b[0] - x), Math.abs(b[1] - y)];
		let [i, j] = [0, 0];
		f(x, y);
		while (i < dx || j < dy) {
			if ((0.5 + i) / dx < (0.5 + j) / dy) (x += Math.sign(b[0] - x)), i++;
			else (y += Math.sign(b[1] - y)), j++;
			f(x, y);
		}
	};
	const houses = [];

	if (under && spec.rock === 'maze') {
		// A real maze: every corner of it can be reached.
		const seen = new Set();
		const stack = [[21, 13]];
		put(21, 13, '_');
		seen.add('21,13');
		while (stack.length) {
			const [x, y] = stack[stack.length - 1];
			const next = [[2, 0], [-2, 0], [0, 2], [0, -2]].map(([dx, dy]) => [x + dx, y + dy, dx / 2, dy / 2]).filter(([a, b]) => a > 0 && b > 0 && a < W - 1 && b < H - 1 && !seen.has(`${a},${b}`));
			if (!next.length) {
				stack.pop();
				continue;
			}
			const [a, b, dx, dy] = next[Math.floor(rnd() * next.length)];
			put(x + dx, y + dy, '_');
			put(a, b, '_');
			seen.add(`${a},${b}`);
			stack.push([a, b]);
		}
		for (const [x, y, w, h] of spec.spots) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, '_');
		for (let y = 11; y < 14; y++) put(0, y, '_');
	} else if (under) {
		const mid = ([x, y, w, h]) => [Math.floor(x + w / 2), Math.floor(y + h / 2)];
		for (const [x, y, w, h] of spec.spots) {
			for (let j = -1; j <= h; j++) for (let i = -1; i <= w; i++) {
				const edge = i < 0 || j < 0 || i === w || j === h;
				if (!edge || (spec.rock !== 'brick' && spec.rock !== 'sand' && rnd() < 0.55)) if (x + i > 0 && y + j > 0 && x + i < W - 1 && y + j < H - 1) put(x + i, y + j, '_');
			}
		}
		for (const [a, b] of spec.links) {
			const [p, q] = [mid(spec.spots[a]), mid(spec.spots[b])];
			const bend = spec.canal || spec.rock === 'sand' ? [q[0], p[1]] : [Math.round((p[0] + q[0]) / 2 + (rnd() - 0.5) * 5), Math.round((p[1] + q[1]) / 2 + (rnd() - 0.5) * 5)];
			for (const [s, e] of [[p, bend], [bend, q]]) walk(s, e, (x, y) => [[0, 0], [1, 0], [0, 1]].forEach(([i, j]) => get(x + i, y + j) === '#' && put(x + i, y + j, spec.canal && !i && !j ? '~' : spec.rails && !i && !j ? '-' : '_')));
		}
		// The way in, from the edge of the map.
		const [ex, ey, , eh] = spec.spots[0];
		if (spec.spots[0][4] === 'gate') for (let x = 0; x < ex; x++) for (const j of [0, 1]) put(x, ey + Math.floor(eh / 2) - j, '_');
		for (let n = 0; n < (spec.pools ?? 0); n++) blob(4 + rnd() * 36, 4 + rnd() * 18, 2.4, (x, y) => get(x, y) === '#' && x > 0 && y > 0 && x < W - 1 && y < H - 1, '~');
	} else {
		// Water first.
		const wave = (n, k) => noise(n / 4, k) * 1.8;
		const sand = spec.beach ?? 2;
		each((x, y) => {
			if (!spec.water) return;
			const d = spec.water === 'N' ? y - 6 - wave(x, 1) : spec.water === 'S' ? 20 - y - wave(x, 2) : spec.water === 'E' ? 35 - x - wave(y, 3) : (1 - Math.hypot((x - 21.5) / 20.5, (y - 12.5) / 12)) * 12 + noise(x / 3, y / 3) * 1.5;
			if (d < 0) put(x, y, spec.water === 'sky' ? ' ' : '~');
			else if (d < sand && spec.water !== 'sky') put(x, y, ',');
		});
		if (spec.river) for (let x = 0; x < W; x++) for (let j = 0; j < 4; j++) put(x, 5 + j + Math.round(noise(x / 6, 9) * 1.2) - (id === 'boathouse' ? 1 : 2), '~');
		for (let n = 0; n < (spec.pools ?? 0); n++) blob(rnd() * W, rnd() * H, 2.2 + rnd() * 1.5, () => true, '~');
		for (const road of spec.roads) for (let i = 1; i < road.length; i++) walk(road[i - 1], road[i], (x, y) => [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([a, b]) => get(x + a, y + b) !== ' ' && put(x + a, y + b, get(x + a, y + b) === '~' || get(x + a, y + b) === '+' ? '+' : '=')));
		if (spec.wall) each((x, y, c) => ((x === 1 || y === 1 || y === H - 2 || (x === W - 2 && !spec.water)) && x > 0 && y > 0 && y < H - 1 && x < W - 1 && '.,'.includes(c)) && put(x, y, 'W'));
		const water = (c) => c === '~' || c === ' ';
		const floats = new Set(['ship', 'pier', 'airship', 'wreck', 'cave', 'dragon']);
		for (const [x, y, w, h, art] of spec.spots) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (!(floats.has(art) && water(get(x + i, y + j)))) put(x + i, y + j, 'X');
		// Ordinary houses, near a road.
		const free = (x, y, w, h) => {
			for (let j = -1; j <= h; j++) for (let i = -1; i <= w; i++) if (get(x + i, y + j) !== '.') return false;
			return true;
		};
		const roadNear = (x, y) => {
			for (let d = 0; d < 7; d++) for (const [a, b] of [[0, d], [0, -d], [d, 0], [-d, 0]]) if ('=o'.includes(get(x + a, y + b) ?? '')) return true;
			return false;
		};
		for (let tries = 0; houses.length < spec.fill && tries < 6000; tries++) {
			const [w, h] = [rnd() < 0.4 ? 4 : 3, 3];
			const [x, y] = [2 + Math.floor(rnd() * (W - 6)), 2 + Math.floor(rnd() * (H - 6))];
			if (!free(x, y, w, h) || !roadNear(x + 1, y + h)) continue;
			houses.push([x, y, w, h, Math.floor(rnd() * 6)]);
			for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, 'h');
		}
		// A path from each front door to the nearest road.
		for (const [x, y, w, h, art] of [...spec.spots, ...houses]) if (!floats.has(art)) path(x + Math.floor(w / 2), y + h);
		if (spec.paved) each((x, y, c) => c === '.' && [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, -1]].some(([a, b]) => 'hX='.includes(get(x + a, y + b) ?? '.')) && put(x, y, 'o'));
		each((x, y, c) => (c === '.' || (c === ',' && spec.palms && rnd() < 0.3)) && rnd() < spec.trees * 0.5 && ![[0, 1], [1, 1], [-1, 1]].some(([a, b]) => 'X='.includes(get(x + a, y + b) ?? '.')) && put(x, y, 'T'));
	}

	function blob(cx, cy, r, ok, c) {
		for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r * 1.6); x <= cx + r * 1.6; x++) if (Math.hypot((x - cx) / 1.6, y - cy) < r + noise(x, y) * 0.8 && ok(x, y)) put(x, y, c);
	}
	function path(sx, sy) {
		const from = new Map([[`${sx},${sy}`, null]]);
		const queue = [[sx, sy]];
		while (queue.length) {
			const [x, y] = queue.shift() ?? [0, 0];
			if (get(x, y) === '=') {
				for (let k = from.get(`${x},${y}`); k; k = from.get(k)) {
					const [a, b] = k.split(',').map(Number);
					if ('.,'.includes(get(a, b))) put(a, b, ':');
				}
				return;
			}
			for (const [a, b] of [[x, y + 1], [x - 1, y], [x + 1, y], [x, y - 1]]) if (!from.has(`${a},${b}`) && '.,=:'.includes(get(a, b) ?? '#')) from.set(`${a},${b}`, `${x},${y}`), queue.push([a, b]);
		}
	}
	return { grid, houses, spec };
}

const BASE = {
	grass: ['grass', 'meadow'], dirt: ['clay', 'dune'], snow: ['snow', 'white'], cold: ['tundra', 'grass'], farm: ['meadow', 'wheat'], plains: ['meadow', 'grass'], desert: ['dune', 'sand'],
	paved: ['stone', 'snow'], mountain: ['rock', 'stone'], marsh: ['marsh', 'bog'], jungle: ['leaf', 'grass'],
};
const ROCK = {
	black: ['dark', 'ink', 'stone', 'rock'], gold: ['brown', 'bark', 'dune', 'clay'], brick: ['brown', 'bark', 'rock', 'stone'], cave: ['rock', 'dark', 'clay', 'dune'], maze: ['leaf', 'moss', 'sand', 'dune'], sand: ['clay', 'brown', 'sand', 'dune'],
};

/** hidden: spots that nobody has seen with light yet, by number. @param {string} id @param {number[]} [hidden] @returns {Picture} */
export function placePicture(id, hidden = []) {
	const { grid, houses, spec } = plan(id);
	const rnd = seeded(`${id} picture`);
	const p = new Pixels(W * CELL, H * CELL, 'black');
	const [ground, speck] = BASE[spec.ground] ?? BASE.grass;
	const rock = ROCK[spec.rock];
	const get = (x, y) => grid[y]?.[x];
	const solid = (c) => c === undefined || c === '#';
	for (let y = 0; y < H * CELL; y++) {
		for (let x = 0; x < W * CELL; x++) {
			const [cx, cy] = [Math.floor(x / CELL), Math.floor(y / CELL)];
			const [ix, iy] = [x % CELL, y % CELL];
			const c = grid[cy][cx];
			const r = rnd();
			let color = r < 0.07 ? speck : ground;
			if (c === '~') {
				const edge = [[ix < 2, -1, 0], [ix > 9, 1, 0], [iy < 2, 0, -1], [iy > 9, 0, 1]].some(([on, a, b]) => on && !'~+'.includes(get(cx + Number(a), cy + Number(b)) ?? '~') && !(get(cx + Number(a), cy + Number(b)) === 'X'));
				color = spec.ground === 'marsh' ? (r < 0.1 ? 'marsh' : 'bog') : spec.canal ? (y % 5 ? 'marsh' : 'meadow') : edge ? 'foam' : (x + ((y >> 2) % 2) * 9) % 18 < 5 && y % 6 === 2 ? 'shallow' : 'sea';
			} else if (c === ' ') color = noise(x / 34, y / 15) > 0.15 ? 'white' : noise(x / 34, y / 15) > 0 ? 'ice' : 'shallow';
			else if (c === ',') color = r < 0.08 ? 'dune' : 'sand';
			else if (c === '=') color = spec.paved ? (y % 6 === 0 || (x + (Math.floor(y / 6) % 2) * 5) % 10 === 0 ? 'stone' : 'snow') : spec.ground === 'desert' || spec.ground === 'dirt' ? (r < 0.1 ? 'clay' : 'brown') : r < 0.1 ? 'clay' : 'dune';
			else if (c === ':') color = r < 0.12 ? ground : 'dune';
			else if (c === 'o') color = (x + y) % 6 === 0 || (x - y + 600) % 6 === 0 ? 'rock' : 'stone';
			else if (c === '+') color = x % 4 === 0 ? 'bark' : 'clay';
			else if (c === 'W') color = iy < 3 ? (ix % 6 < 3 ? 'snow' : 'dark') : iy % 5 === 0 || (ix + (iy > 5 ? 3 : 0)) % 7 === 0 ? 'rock' : 'stone';
			else if ((c === 'X' || c === 'h') && spec.paved) color = 'stone';
			else if (c === '#') {
				// Rock: dark, with a lit face above every floor.
				const face = !solid(get(cx, cy + 1));
				color = face && iy > 3 ? (iy === 4 ? rock[3] : iy % 4 === 0 || (ix + (iy > 7 ? 4 : 0)) % 8 === 0 ? rock[1] : rock[0]) : noise(x / 4, y / 4) > 0.45 ? rock[1] : 'ink';
				if (spec.rock === 'maze') color = r < 0.25 ? 'leaf' : iy > 8 && !solid(get(cx, cy + 1)) ? 'moss' : 'pine';
			} else if (rock) {
				color = r < 0.08 ? rock[3] : rock[2];
				if (solid(get(cx, cy - 1)) && iy < 3) color = rock[1];
				if ((spec.rock === 'brick' || spec.rock === 'sand') && (ix === 0 || iy === 0)) color = rock[3];
				if (c === '-') color = iy === 3 || iy === 8 ? 'white' : ix % 4 < 2 && iy > 1 && iy < 10 ? 'bark' : color;
				if (spec.canal && (ix === 0 || iy === 0)) color = 'dark';
			}
			p.px(x, y, color);
		}
	}
	const treeKind = spec.dead ? 'dead' : spec.cacti ? 'cactus' : spec.palms ? 'palm' : spec.ground === 'snow' || spec.ground === 'cold' ? 'pine' : id === 'endor' ? 'tall' : 'oak';
	// Far things first.
	/** @type {[number, () => void][]} */
	const things = [];
	grid.forEach((row, y) => row.forEach((c, x) => {
		if (c === 'T') {
			const [tx, ty] = [x * CELL + 3 + Math.floor(rnd() * 6), y * CELL + 11];
			things.push([ty, () => big(tx, ty, treeKind)]);
		}
		if (spec.ground === 'mountain' && c === '.' && rnd() < 0.2 && ![-1, 0, 1].some((a) => [0, 1, 2].some((b) => '=X'.includes(get(x + a, y + b) ?? '.')))) things.push([y * CELL + 12, () => mountain(p, x * CELL + 6, y * CELL + 12, 13 + Math.floor((26 - y) / 2), y < 14)]);
	}));
	/** A tree at twice the size. */
	function big(x, y, kind) {
		const t = new Pixels(12, 12, 'black');
		t.data.fill(255);
		tree(t, 5, 11, kind);
		p.oval(x, y, 5, 1, spec.ground === 'marsh' ? 'moss' : 'bark');
		t.data.forEach((v, i) => v !== 255 && p.rect(x + ((i % 12) - 5) * 2, y - (11 - Math.floor(i / 12)) * 2, 2, 2, NAMES[v]));
	}
	for (const [x, y, w, h, n] of houses) things.push([(y + h) * CELL, () => cottage(p, x * CELL + 2, y * CELL + 2, w * CELL - 5, h * CELL - 4, n)]);
	/** @type {Label[]} */
	const labels = [];
	spec.spots.forEach(([x, y, w, h, art, name], i) => {
		things.push([(y + h) * CELL, () => (hidden.includes(i + 1) ? gloom(p, x * CELL, y * CELL, w * CELL, h * CELL) : SPOT_ART[art](p, x * CELL, y * CELL, w * CELL, h * CELL))]);
		labels.push({ x: (x + w / 2) * CELL, y: (y + h) * CELL, text: name, id: String(i + 1) });
	});
	things.sort((a, b) => a[0] - b[0]).forEach(([, f]) => f());
	// The numbers, on top of everything.
	spec.spots.forEach(([x, y], i) => {
		const [nx, ny] = [Math.max(1, x * CELL - 4), Math.max(1, y * CELL - 4)];
		p.rect(nx, ny, 11, 11, 'black');
		p.rect(nx + 1, ny + 1, 9, 9, 'fire');
		p.number(nx + (i > 8 ? 2 : 4), ny + 3, i + 1, 'black');
	});
	return { pixels: p, labels, title: placeById[id].name };
}

/** A room without any light: black, with a ragged edge. */
function gloom(p, x, y, w, h) {
	for (let i = -8; i <= w + 8; i += 2) {
		const n = 5 + Math.round(4 * noise(i / 7, y));
		p.rect(x + i, y - n, 2, h + n * 2, 'black');
	}
	for (const i of [-10, w + 8]) p.rect(x + i, y + 6, 4, h - 12, 'black');
}

/** The numbered things on a place's map. @returns {{ n: number, name: string, note: string }[]} */
export const placeLegend = (id) => LOCAL[id].spots.map(([, , , , , name, note], i) => ({ n: i + 1, name, note }));

// ---------------------------------------------------------------- text maps

/** Letters and colors for the terminal. */
const LETTERS = {
	deep: [' ', 'sea'], sea: ['~', 'shallow'], cursed: ['~', 'purple'], beach: ['.', 'sand'], range: ['^', 'stone'], snow: ['A', 'white'], hills: ['n', 'grass'], timber: ['t', 'leaf'], cold: ['*', 'ice'],
	forest: ['&', 'leaf'], marsh: ['%', 'marsh'], farm: ['"', 'wheat'], plains: ["'", 'meadow'], desert: [':', 'dune'], jungle: ['&', 'grass'],
};
const char = (t, c) => ({ t, c: PALETTE[c] });

/**
 * A big map as text. Places are numbered; the numbers are in list.
 * @param {string} [region] a region's id; the whole peninsula without
 * @param {{ cols?: number, here?: string, marks?: Record<string, string>, lit?: string }} [opts]
 *   marks: what to write at which place (else 1, 2, 3...). lit: this one stands out.
 * @returns {{ rows: Char[][], list: { n: number, name: string }[] }}
 */
export function textMap(region, { cols = 78, here, marks, lit, graves = [] } = {}) {
	const box = REGIONS.find((r) => r.id === region)?.box ?? WORLD_BOX;
	const step = (box[2] - box[0]) / cols;
	const rows = Array.from({ length: Math.round((box[3] - box[1]) / step / 2) }, (_, j) =>
		Array.from({ length: cols }, (_, i) => {
			const [x, y] = [box[0] + (i + 0.5) * step, box[1] + (j + 0.5) * step * 2];
			const kind = land(x, y);
			if (!WET.has(kind) && toRiver(x, y) < step * 0.7) return char('~', 'shallow');
			if (!WET.has(kind) && toRoad(x, y) < step * 0.55) return char('+', 'clay');
			const [t, c] = LETTERS[kind];
			return char(t, c);
		}),
	);
	for (const s of graves) {
		const [i, j] = [Math.floor((s.x - box[0]) / step), Math.floor((s.y - box[1]) / step / 2)];
		if (rows[j]?.[i]) rows[j][i] = char('†', 'white');
	}
	const list = [];
	for (const q of PLACES) {
		const [i, j] = [Math.floor((q.x - box[0]) / step), Math.floor((q.y - box[1]) / step / 2)];
		if (q.inside || !rows[j]?.[i] || q.x < box[0] || q.x > box[2]) continue;
		const n = list.push({ n: list.length + 1, name: q.name });
		const mark = q.id === here ? '@' : marks ? marks[q.id] ?? '?' : String(n);
		[...mark].forEach((t, k) => rows[j][i + k] && (rows[j][i + k] = char(t, q.id === here ? 'pink' : q.id === lit ? 'gold' : 'white')));
	}
	return { rows, list };
}

/** A place's map as text. @returns {Char[][]} */
export function textPlace(id, hidden = []) {
	const { grid, spec } = plan(id);
	const rock = ROCK[spec.rock];
	const [ground] = BASE[spec.ground] ?? BASE.grass;
	const look = { '.': ['.', ground], ',': ['.', 'sand'], '~': ['~', 'shallow'], '=': ['+', 'dune'], ':': ['+', 'clay'], T: [spec.cacti ? 'Y' : '&', spec.dead ? 'clay' : 'leaf'], h: ['H', 'clay'], X: ['H', 'gold'], W: ['#', 'stone'], o: ['.', 'stone'], '+': ['=', 'clay'], ' ': [' ', 'white'], '#': ['#', rock?.[0] ?? 'rock'], _: ['.', 'dune'], '-': ['=', 'stone'] };
	const rows = grid.map((row) => row.map((c) => char(look[c][0], look[c][1])));
	for (const n of hidden) {
		const [x, y, w, h] = spec.spots[n - 1];
		for (let j = -1; j <= h; j++) for (let i = -1; i <= w; i++) if (rows[y + j]?.[x + i]) rows[y + j][x + i] = char(' ', 'white');
	}
	spec.spots.forEach(([x, y, w, h], i) => {
		const [cx, cy] = [Math.floor(x + w / 2), Math.floor(y + h / 2)];
		[...String(i + 1)].forEach((t, k) => rows[cy]?.[cx + k] && (rows[cy][cx + k] = char(t, 'white')));
	});
	return rows;
}

/** A text map at night: the land gets darker, the marks don't. @param {Char[][]} rows @param {number} dark 0 to 1 */
export const nightfall = (rows, dark) => (dark > 0 ? rows.map((r) => r.map((x) => ([PALETTE.white, PALETTE.pink, PALETTE.gold].includes(x.c) ? x : { ...x, c: shade(x.c, dark * 0.5) }))) : rows);
const NIGHT = [9, 10, 44];
const shade = (hex, k) => `#${[1, 3, 5].map((i, n) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - k) + NIGHT[n] * k).toString(16).padStart(2, '0')).join('')}`;

// ---------------------------------------------------------------- on the screen

/** The stone of a fallen hero (graves.js). */
const GRAVE = ['..###..', '.#ooo#.', '#ooooo#', '#o###o#', '#oxxxo#', '#o###o#', '#oxxxo#', '#######'];
const RGB = NAMES.map((n) => [1, 3, 5].map((i) => parseInt(PALETTE[n].slice(i, i + 2), 16)));

/**
 * Draws a picture on a canvas. names: write the places' names on it (big maps).
 * @param {HTMLCanvasElement} canvas @param {Picture} picture @param {{ zoom?: number, names?: boolean, here?: string, graves?: any[], dark?: number }} [opts]
 *   dark: from 0 (day) to 1 (night)
 */
export function paint(canvas, { pixels: p, labels, box, scale }, { zoom = 2, names = false, here, graves = [], dark = 0 } = {}) {
	const small = document.createElement('canvas');
	[small.width, small.height] = [p.w, p.h];
	const image = new ImageData(p.w, p.h);
	p.data.forEach((v, i) => image.data.set([...RGB[v], 255], i * 4));
	small.getContext('2d')?.putImageData(image, 0, 0);
	[canvas.width, canvas.height] = [p.w * zoom, p.h * zoom];
	const g = canvas.getContext('2d');
	if (!g) return;
	g.imageSmoothingEnabled = false;
	g.drawImage(small, 0, 0, canvas.width, canvas.height);
	// The night lies on the land, but not on the names and the pin.
	if (dark > 0) {
		g.fillStyle = `rgb(9 10 44 / ${(dark * 0.56).toFixed(2)})`;
		g.fillRect(0, 0, canvas.width, canvas.height);
	}
	const spot = here && labels.find((l) => l.id === here);
	if (box && scale) {
		for (const s of graves) {
			const [x, y] = [Math.round((s.x - box[0]) * scale), Math.round((s.y - box[1]) * scale)];
			GRAVE.forEach((row, j) => [...row].forEach((c, i) => {
				if (c === '.') return;
				g.fillStyle = PALETTE[c === '#' ? 'dark' : c === 'o' ? 'white' : 'stone'];
				g.fillRect(x * zoom + (i - 3) * (zoom + 1), y * zoom + (j - 7) * (zoom + 1), zoom + 1, zoom + 1);
			}));
		}
	}
	if (names) {
		g.font = "20px 'VT323', monospace";
		g.textBaseline = 'middle';
		const taken = labels.map((l) => [l.x * zoom - 16, l.y * zoom - 18, 32, 26]);
		const hits = (a) => taken.some((b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3]);
		for (const l of labels) {
			const [w, h] = [g.measureText(l.text).width + 10, 18];
			const [x, y] = [l.x * zoom, l.y * zoom];
			const tries = [[x - w / 2, y + 6], [x + 18, y - 15], [x - w - 18, y - 15], [x - w / 2, y - 42], [x + 18, y + 4], [x - w - 18, y + 4], [x - w / 2, y + 24]]
				.map(([a, b]) => [Math.min(canvas.width - w - 2, Math.max(2, a)), Math.min(canvas.height - h - 2, Math.max(2, b)), w, h]);
			const box = tries.find((b) => !hits(b)) ?? tries[0];
			taken.push(box);
			g.fillStyle = l.id && l.id === here ? '#fe53bb' : 'rgb(11 10 20 / 0.82)';
			g.fillRect(box[0], box[1], w, h);
			g.fillStyle = l.id && l.id === here ? '#0b0a14' : l.small ? '#ecd293' : '#f8f8f0';
			g.fillText(l.text, box[0] + 5, box[1] + 9);
		}
	}
	if (spot) {
		const [x, y] = [spot.x * zoom, spot.y * zoom - 30];
		g.fillStyle = '#fe53bb';
		g.beginPath();
		g.moveTo(x - 9, y - 14);
		g.lineTo(x + 9, y - 14);
		g.lineTo(x, y);
		g.fill();
	}
}
