// Little pixel pictures for Ye Olde Shoppe and the inventory: cans, and everything else on the
// shelves. Our own drawings: a soda's colors, never its logo.

const COLORS = {
	k: '#141018', w: '#fefefe', s: '#c9ced6', d: '#7d838f', g: '#ffc928', l: '#fff2a0', b: '#8a5208', r: '#e0304a', p: '#fe53bb',
	c: '#08f7fe', n: '#2fa03c', u: '#3457c9', v: '#8a5fd0', t: '#d9b48a', T: '#a87a4e', m: '#9fe8d0',
};
/** Rows of letters as an SVG: one path per color. @param {string[]} rows @param {Record<string, string>} [extra] */
function pixels(rows, extra) {
	const colors = { ...COLORS, ...extra };
	/** @type {Record<string, string>} */
	const d = {};
	rows.forEach((row, y) => [...row].forEach((c, x) => colors[c] && (d[c] = `${d[c] ?? ''}M${x} ${y}h1v1h-1z`)));
	return `<svg class="pixels" viewBox="0 0 ${rows[0].length} ${rows.length}" shape-rendering="crispEdges" aria-hidden="true" focusable="false">${Object.entries(d).map(([c, p]) => `<path fill="${colors[c]}" d="${p}" />`).join('')}</svg>`;
}

/** @param {string[]} colors the can and its band */
export const canSvg = ([can, band]) =>
	pixels(
		['...ssssss...', '..sddddwws..', '.kssssssssk.', '.kAAAAAAwAk.', '.kAAAAAAwAk.', '.kBBBBBBBBk.', '.kBBAAAABBk.', '.kBABBBBABk.', '.kBABBBBABk.', '.kBBAAAABBk.', '.kBBBBBBBBk.', '.kAAAAAAwAk.', '.kAAAAAAwAk.', '.kssssssssk.', '..sddddsss..', '...kkkkkk...'],
		{ A: can, B: band },
	);

const GOODS = {
	token: ['....gggg....', '..ggllllgg..', '.gllggggbbg.', '.glggbbggbg.', 'glggbggbggbg', 'glggbggbggbg', 'glggbggbggbg', '.glggbbggbg.', '.glbggggbbg.', '..ggbbbbgg..', '....gggg....'],
	hint: ['kkkkkkkkkkkk', 'kwwwwwwwwwwk', 'kwkwwwwwwkwk', 'kwwkwwwwkwwk', 'kwwwkwwkwwwk', 'kwwwwrrwwwwk', 'kwwwrrrrwwwk', 'kwwwwrrwwwwk', 'kwwwwwwwwwwk', 'kkkkkkkkkkkk'],
	code: ['kkkkkkkkkkkk', 'kddddddddddk', 'kkkkkkkkkkkk', 'knkkkkkkkkkk', 'kknkkkkkkkkk', 'kkknkkkkkkkk', 'kknkkkkkkkkk', 'knkkknnnnkkk', 'kkkkkkkkkkkk', 'kkkkkkkkkkkk'],
	foot: ['......gg....', '.....g..g...', '......gg....', '.....dddd...', '....twwwt...', '....twwtt...', '...twwwtt...', '...twwtt....', '..twwwtt....', '..twwwwt....', '..twkwkt....', '...tttt.....'],
	rocks: ['............', '...ccc......', '..cwwcc.....', '..cwcccvvv..', '.ccccccvwvv.', '.uccccuvvvv.', '.uuuuuuvvvv.', 'ggg.mmmmvvpp', 'glggmwmmpwpp', 'ggggmmmmpppp', '.bbbbmmbpppb'],
	brick: ['..k.........', '..k.........', '..uuuuuuuu..', '..uddddddu..', '..udmmmmdu..', '..udmkkmdu..', '..udmmmmdu..', '..uddddddu..', '..uuwwwwuu..', '..uwuwwuwu..', '..uwuwwuwu..', '..uwuwwuwu..', '..uuuuuuuu..'],
	razor: ['.ssssssss...', '.sddddddds..', '.sdccccccds.', '.sdcwwcccds.', '.sdccccccds.', '..sddddddds.', '..kkkkkkkkk.', '..spppppppps', '..spwpwpwpps', '..spppppppps', '..spwpwpwpps', '...sssssssss'],
	walk: ['...kkkkkk...', '..k......k..', '.kk......kk.', 'krrk....krrk', 'krrkuuuukrrk', '.kkuuuuuukk.', '..uuwwwwuu..', '..uwkwwkwu..', '..uwwkkwwu..', '..uuwwwwuu..', '..uggggggu..', '..uuuuuuuu..'],
	gem: ['............', '...cccccc...', '..cwwcccuc..', '.cwwcccccuc.', 'cccccccccuuc', '.uccccccuuu.', '..uccccuuu..', '...uccuuu...', '....ucuu....', '.....uu.....'],
	purse: ['....bbbb....', '.....gg.....', '....bbbb....', '...bTTTTb...', '..bTTggTTb..', '.bTTgllgTTb.', '.bTTggggTTb.', '.bTTTggTTTb.', '..bTTTTTTb..', '...bbbbbb...'],
	/** The sign on the way in: a small store and an arrow. */
	sign: ['................', '.rrwwrrwwrr.....', '.rrwwrrwwrr.....', '.rrwwrrwwrr..g..', '..bbbbbbbb...gg.', '..bccbbkkb.ggggg', '..bccbbkkb.ggggg', '..bbbbbgkb...gg.', '..bbbbbkkb...g..', '..bbbbbkkb......'],
};
/** @param {keyof typeof GOODS} id */
export const goodSvg = (id) => pixels(GOODS[id]);
