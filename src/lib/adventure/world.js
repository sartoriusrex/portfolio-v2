// The peninsula of the adventure (issue #48): its geography, in kilometers.
// x runs west to east (0 to about 420), y runs north to south (0 to about 165).
// Everything that draws a map (maps.js) asks this file what is where, so the
// world map, the region maps and the terminal's text maps always agree.

/** A repeatable random number generator. @param {string} text */
export function seeded(text) {
	let h = 1779033703 ^ text.length;
	for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 3432918353), (h = (h << 13) | (h >>> 19));
	return () => {
		h = Math.imul(h ^ (h >>> 16), 2246822507);
		h = Math.imul(h ^ (h >>> 13), 3266489909);
		return ((h ^= h >>> 16) >>> 0) / 4294967296;
	};
}

function hash(x, y) {
	let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
	h = Math.imul(h ^ (h >>> 13), 1274126177);
	return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const ease = (t) => t * t * (3 - 2 * t);
/** Smooth noise, -1 to 1. */
export function noise(x, y) {
	const [xi, yi] = [Math.floor(x), Math.floor(y)];
	const [u, v] = [ease(x - xi), ease(y - yi)];
	const top = hash(xi, yi) * (1 - u) + hash(xi + 1, yi) * u;
	const low = hash(xi, yi + 1) * (1 - u) + hash(xi + 1, yi + 1) * u;
	return (top * (1 - v) + low * v) * 2 - 1;
}
const rough = (x, y) => noise(x, y) * 0.6 + noise(x * 2.3 + 9, y * 2.3) * 0.3 + noise(x * 5.1, y * 5.1 + 7) * 0.15;

// ---------------------------------------------------------------- coasts

/** The jagged north coast: how far down the sea reaches. */
export const northCoast = (x) => 13 + (x / 420) * 6 + rough(x / 19, 3) * 11;
const southCoast = (x) => 160 - (x / 420) * 22 + rough(x / 34, 41) * 5;
export const eastCoast = (y) => 402 + (y / 140) * 19 + rough(y / 17, 77) * 8;

const ISLAND = { x: 452, y: 112, rx: 13, ry: 10 };
const ellipse = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;

/** How far inland a point is, in km (negative: at sea). */
export function inland(x, y) {
	const main = Math.min(y - northCoast(x), southCoast(x) - y, eastCoast(y) - x);
	const isle = (1 - Math.sqrt(ellipse(x, y, ISLAND.x, ISLAND.y, ISLAND.rx, ISLAND.ry))) * 10 + rough(x / 5, y / 5) * 2.5;
	return Math.max(main, isle);
}

// ---------------------------------------------------------------- lines

/** The great river, from the Devil's Horns northeast to Bayside. */
export const RIVER = [[222, 66], [236, 56], [252, 53], [268, 58], [288, 52], [306, 44], [330, 45], [352, 38], [372, 37], [392, 32], [412, 30]];

export const ROADS = [
	// All around the Horns
	[[132, 70], [146, 48], [174, 37], [208, 34], [246, 38], [272, 54], [280, 74], [266, 96], [236, 106], [200, 108], [164, 103], [142, 88], [132, 70]],
	// West: the lumber hills and both mines
	[[132, 70], [116, 68], [96, 60], [76, 57], [56, 50], [38, 46]],
	[[142, 88], [124, 106], [104, 116], [86, 120], [62, 122], [40, 118]],
	[[104, 116], [112, 130], [122, 140]],
	// North coast
	[[174, 37], [150, 28], [130, 24]], [[246, 38], [254, 28], [258, 22]],
	// Bayside and down the east coast
	[[272, 54], [300, 56], [328, 51], [360, 44], [391, 36]],
	[[391, 36], [394, 48], [392, 60], [398, 72], [404, 82], [404, 96], [406, 110], [398, 122], [386, 129]],
	// Through the East Forest
	[[280, 74], [304, 72], [326, 78], [344, 86], [372, 84], [404, 82]],
	[[344, 86], [350, 100], [376, 112], [406, 110]],
	// South
	[[236, 106], [226, 116], [214, 122]],
];

/** The Citadel's new railroad: Bartertown, a tunnel under the Horns, Bayside. */
export const RAIL = [[118, 70], [150, 74], [214, 72], [262, 66], [300, 62], [340, 56], [388, 38]];

function near(line, x, y) {
	let best = 1e9;
	for (let i = 1; i < line.length; i++) {
		const [ax, ay] = line[i - 1];
		const [bx, by] = line[i];
		const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)));
		best = Math.min(best, Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)));
	}
	return best;
}
const wobble = (x, y) => [x + noise(x / 7, y / 7) * 2.2, y + noise(x / 7 + 50, y / 7) * 2.2];
export const toRiver = (x, y) => near(RIVER, ...wobble(x, y));
export const toRoad = (x, y) => Math.min(...ROADS.map((r) => near(r, ...wobble(x, y))));
export const toRail = (x, y) => near(RAIL, x, y);

// ---------------------------------------------------------------- land

/** @typedef {'deep'|'sea'|'cursed'|'beach'|'range'|'snow'|'hills'|'timber'|'cold'|'forest'|'marsh'|'farm'|'plains'|'desert'|'jungle'} Land */

/** What the ground is like at a point. @returns {Land} */
export function land(x, y) {
	const d = inland(x, y);
	const n = rough(x / 16, y / 16);
	if (d < 0) return y > 128 + n * 9 + Math.max(0, x - 405) * 0.9 ? 'cursed' : d < -7 - n * 3 ? 'deep' : 'sea';
	if (x > 432) return d < 1.6 ? 'beach' : 'jungle';
	const wide = y < 60 && x < 380 ? 0.9 : 2 + 3 * Math.max(0, Math.min(1, (x - 350) / 30)) * Math.max(0, Math.min(1, (y - 90) / 15));
	if (d < wide + n * 1.5 && !(x < 60)) return 'beach';
	const range = 34 + n * 13;
	if (x < range) return x < range - 17 ? 'snow' : 'range';
	const west = Math.sqrt(ellipse(x, y, 184, 72, 36, 24));
	const east = Math.sqrt(ellipse(x, y, 230, 70, 33, 25));
	const horns = Math.min(west, east) + n * 0.28;
	if (horns < 0.5) return 'snow';
	if (horns < 1) return 'range';
	if (ellipse(x, y, 322, 113, 27, 11) + n * 0.7 < 1) return 'marsh';
	if (y < 38 + n * 9 - Math.max(0, x - 262) * 0.55) return 'cold';
	if (x < 152 + n * 16 && y > 101 + n * 12 - Math.max(0, Math.min(14, (84 - x) * 0.6))) return 'desert';
	if (x < 150 + n * 10) return n > 0.02 ? 'hills' : 'timber';
	if (x > 268 + n * 14 && x < 372 + n * 12 && y < 124 + n * 8) return 'forest';
	if (x > 360) return 'farm';
	return 'plains';
}

// ---------------------------------------------------------------- places

/**
 * @typedef {object} Place
 * @property {string} id
 * @property {string} name
 * @property {string} region
 * @property {number} x
 * @property {number} y
 * @property {'city'|'town'|'village'|'inn'|'mine'|'ruin'|'wild'|'cave'|'peak'|'sky'} kind
 * @property {string} blurb
 * @property {string} [inside] the place it lies in or under (no dot of its own on the world map)
 */

/** @type {Place[]} */
export const PLACES = [
	{ id: 'black-mines', name: 'Mines of the Black Dwarves', region: 'range', x: 36, y: 46, kind: 'mine', blurb: 'They dug too greedily and found eggs.' },
	{ id: 'golden-mines', name: 'Mines of the Golden Dwarves', region: 'range', x: 38, y: 118, kind: 'mine', blurb: 'Hot, rich, and very proud of the smelter.' },
	{ id: 'endor', name: 'Endor Hollow', region: 'hills', x: 78, y: 56, kind: 'village', blurb: 'Lumberjacks below, elves above, small furry people everywhere.' },
	{ id: 'bartertown', name: 'Bartertown', region: 'hills', x: 118, y: 67, kind: 'town', blurb: 'The trading post. Two men enter, one man gets a discount.' },
	{ id: 'zissou', name: 'Port Zissou', region: 'north', x: 130, y: 21, kind: 'town', blurb: 'Fishermen in red hats, looking for one particular shark.' },
	{ id: 'goondock', name: 'Goondock Cove', region: 'north', x: 258, y: 20, kind: 'town', blurb: 'About to become a golf course, unless somebody finds treasure.' },
	{ id: 'willy', name: 'Two-Eyed Willy’s Caves', region: 'north', x: 266, y: 19, kind: 'cave', inside: 'goondock', blurb: 'Under the Fettuccini family’s restaurant.' },
	{ id: 'crom', name: 'Crom’s Peak', region: 'horns', x: 216, y: 64, kind: 'peak', blurb: 'The tallest mountain of the Horns. She lives at the top.' },
	{ id: 'citadel', name: 'The Citadel', region: 'sky', x: 186, y: 60, kind: 'sky', blurb: 'A flying city. Best shops in the world, terrible railings.' },
	{ id: 'hemingway', name: 'Hemingway', region: 'forest', x: 304, y: 71, kind: 'village', blurb: 'A clean, well-lighted hamlet. It has one bar.' },
	{ id: 'boathouse', name: 'River Squad Boathouse', region: 'forest', x: 330, y: 47, kind: 'inn', blurb: 'Tattoo holders only. Quack.' },
	{ id: 'double-deuce', name: 'The Double Deuce', region: 'forest', x: 344, y: 86, kind: 'inn', blurb: 'The rule here is: be nice. Until it’s time to not be nice.' },
	{ id: 'labyrinth', name: 'The Labyrinth', region: 'forest', x: 306, y: 94, kind: 'ruin', blurb: 'A goblin king lives here. He had power over somebody, once.' },
	{ id: 'bayside', name: 'Bayside', region: 'east', x: 392, y: 34, kind: 'city', blurb: 'The great trade town, where the river meets the sea. Everyone meets at the Max.' },
	{ id: 'shermer', name: 'Shermer', region: 'east', x: 392, y: 59, kind: 'village', blurb: 'Farms, one school, and detention on Saturdays.' },
	{ id: 'nakatomi', name: 'Port Nakatomi', region: 'east', x: 404, y: 82, kind: 'city', blurb: 'The city. A very tall tower, with an old town around its feet.' },
	{ id: 'sewers', name: 'Nakatomi Sewers', region: 'east', x: 404, y: 84, kind: 'cave', inside: 'nakatomi', blurb: 'The Rat King held court here. Four turtles moved out.' },
	{ id: 'kapa', name: 'Kapa', region: 'surf', x: 408, y: 110, kind: 'town', blurb: 'Coconuts, long waves, and people who say it will be fine.' },
	{ id: 'bodhi', name: 'Bodhi Beach', region: 'surf', x: 385, y: 128, kind: 'village', blurb: 'One hundred percent pure adrenaline. Prince Mastro has the villa on the hill.' },
	{ id: 'swamp', name: 'Swamp of Sadness', region: 'surf', x: 322, y: 114, kind: 'wild', blurb: 'Special mushrooms. Don’t bring a horse you like.' },
	{ id: 'stars-hollow', name: 'Stars Hollow', region: 'plains', x: 214, y: 122, kind: 'village', blurb: 'Everybody talks very fast, and nobody sleeps anymore.' },
	{ id: 'santa-casper', name: 'Santa Casper', region: 'desert', x: 86, y: 120, kind: 'town', blurb: 'High desert, a boardwalk without a beach, and a man with a saxophone.' },
	{ id: 'crescent', name: 'Temple of the Crescent Moon', region: 'desert', x: 122, y: 141, kind: 'ruin', blurb: 'Choose wisely.' },
	{ id: 'nublada', name: 'Isla Nublada', region: 'island', x: 452, y: 112, kind: 'wild', blurb: 'Someone spared no expense, then left in a hurry.' },
];

/** @type {Record<string, Place>} */
export const placeById = Object.fromEntries(PLACES.map((p) => [p.id, p]));

/** Smaller landmarks, only on the region maps. They have no map of their own. */
export const LANDMARKS = [
	{ x: 12, y: 60, sign: 'inn', name: 'The Overlook, closed for winter' },
	{ x: 22, y: 92, sign: 'stone', name: 'The Pass of Nope' },
	{ x: 92, y: 80, sign: 'stone', name: 'The Tallest Stump' },
	{ x: 134, y: 48, sign: 'camp', name: 'Goblin camp' },
	{ x: 200, y: 22, sign: 'wreck', name: 'The Unsinkable' },
	{ x: 160, y: 27, sign: 'camp', name: 'Outpost 30, nobody answers' },
	{ x: 150, y: 74, sign: 'cave', name: 'Tunnel, west end' },
	{ x: 262, y: 66, sign: 'cave', name: 'Tunnel, east end' },
	{ x: 250, y: 51, sign: 'camp', name: 'River Squad landing' },
	{ x: 290, y: 84, sign: 'camp', name: 'Camp Crystal Pond' },
	{ x: 362, y: 72, sign: 'inn', name: 'Cabin in the woods' },
	{ x: 372, y: 48, sign: 'stone', name: 'If you build it' },
	{ x: 384, y: 72, sign: 'stone', name: 'Crop circles' },
	{ x: 366, y: 122, sign: 'camp', name: 'Surfers’ bonfire' },
	{ x: 176, y: 114, sign: 'wall', name: 'The Wall' },
	{ x: 252, y: 124, sign: 'cave', name: 'The rabbit’s cave' },
	{ x: 184, y: 136, sign: 'stone', name: 'Stonehenge, 18 inches high' },
	{ x: 140, y: 122, sign: 'stone', name: 'Thelma’s Leap' },
	{ x: 66, y: 142, sign: 'bones', name: 'Something with a large mouth' },
	{ x: 458, y: 107, sign: 'bones', name: 'The goat was here' },
];

/** Regions, and the part of the map each one shows: [west, north, east, south] in km. */
export const REGIONS = [
	{ id: 'range', name: 'The Impassable Range', box: [-8, 22, 82, 142], blurb: 'Nobody has crossed it. Two dwarf mines, and a lot of snow.' },
	{ id: 'hills', name: 'The Lumber Hills', box: [44, 34, 152, 100], blurb: 'Very tall trees, and people who want to make tables out of them.' },
	{ id: 'north', name: 'The Frostbite Coast', box: [104, 0, 290, 50], blurb: 'Jagged, cold, and full of ships that didn’t listen.' },
	{ id: 'horns', name: 'The Devil’s Horns', box: [128, 28, 286, 116], blurb: 'A road goes all the way around. Sensible people stay on it.' },
	{ id: 'forest', name: 'The East Forest', box: [262, 34, 380, 108], blurb: 'Lush, thick, and trying to eat you.' },
	{ id: 'east', name: 'The Trade Coast', box: [338, 14, 440, 100], blurb: 'Fish, grain, money, and the road that connects them.' },
	{ id: 'surf', name: 'The Surf Coast', box: [292, 92, 440, 146], blurb: 'Perfect waves on one side, a swamp on the other.' },
	{ id: 'plains', name: 'The Shermanless Plains', box: [146, 96, 300, 156], blurb: 'Grass. More grass. A wall somebody insists is beautiful.' },
	{ id: 'desert', name: 'The Tremor Desert', box: [36, 94, 160, 164], blurb: 'Walk softly. They can feel you.' },
	{ id: 'island', name: 'Isla Nublada', box: [434, 98, 470, 126], blurb: 'Off the coast, and off most maps.' },
];
