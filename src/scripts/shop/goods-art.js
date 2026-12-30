// Little pixel pictures for Ye Olde Shoppe and the inventory: cans, and everything else on the
// shelves. Our own drawings: a soda's colors, never its logo.

const COLORS = {
	k: '#141018', w: '#fefefe', s: '#c9ced6', d: '#7d838f', g: '#ffc928', l: '#fff2a0', b: '#8a5208', r: '#e0304a', p: '#fe53bb',
	c: '#08f7fe', n: '#2fa03c', u: '#3457c9', v: '#8a5fd0', t: '#d9b48a', T: '#a87a4e', o: '#f58a1f', m: '#9fe8d0',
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
	// For the holidays (SPECIALS and SNACKS in lib/shop.js).
	cervelat: ['r............r', 'rr..........rr', '.rrrrrrrrrrrr.', '.rwrrTrrTrrrr.', '.rrrrrrrrrrrr.', 'rr..........rr', 'r............r', '..o...oo...o..', '.ogo.ogglo.oo.', '.ogloggllogglo', 'bbbbbbbbbbbbbb'],
	flag: ['rrrrrrrrrrrr', 'rrrrrrrrrrrr', 'rrrrrwwrrrrr', 'rrrrrwwrrrrr', 'rrrrrwwrrrrr', 'rrwwwwwwwwrr', 'rrwwwwwwwwrr', 'rrrrrwwrrrrr', 'rrrrrwwrrrrr', 'rrrrrwwrrrrr', 'rrrrrrrrrrrr', 'rrrrrrrrrrrr'],
	policy: ['wwwwwwwwww..', 'wkkkkkkwwww.', 'wwwwwwwwwww.', 'wddddddddww.', 'wwwwwwwwwww.', 'wdddddddwww.', 'wwwwwwwwwww.', 'wddddddddww.', 'wwwwwwwrrrw.', 'wuuuwwrrlrrw', 'wwwuuwrlllrw', 'wwwwwwrrlrrw', 'wwwwwwwrrrw.', '.......r.r..'],
	bunny: ['............', '...kk..kk...', '..kTwkkwTk..', '..kTTTTTTk..', '..kTkTTkTk..', '..kTTTTTTk..', '..kTTbbTTk..', '...ppppppg..', '..kTTTTTpk..', '.kTTTTTTTTk.', '.kTTTTTTTTkw', '.kTTTTTTTTkk', '.kbTTTTTTbk.', '..kkkkkkkk..'],
	peanuts: ['...b....b...', '....bbbb....', '...bttttb...', '..btttTttb..', '.bttttttttb.', '.btTttttTtb.', '.bttttttttb.', '.bttttTtttb.', '..bbbbbbbb..', '.ooo..ooo.t.', 'oolooooloott', 'ooooooooo.tt', '.ooo..ooo.t.'],
	lamp: ['....gggg....', '...gllllg...', '..gllllllg..', '.gllllllllg.', '.r.r.rr.r.r.', '.....tt.....', '....pwwp....', '....wppw....', '....pwwp....', '.....pp.....', '.....ww.....', '....ppp.....', '....wwww....', '...kkkkkkk..', '..bbbbbbbb..'],
	glasses: ['..............', 'ggg.ggg.ggg.gg', '..g.g.g...g..g', 'ggg.g.g.ggg..g', 'g...ggg.ggg..g', 'pppppppppppppp', 'pcccccppcccccp', 'pcwcccppcwcccp', 'pcccccppcccccp', '.ppppp..ppppp.'],
	sparkler: ['....l.......', '.l..g..l....', '..g.w.g.....', '...www......', 'lgwwwwwgl...', '...www......', '..g.wdg.....', '.l..g.d.l...', '....l..d....', '........d...', '.........d..', '..........d.'],
	broom: ['..........b.', '.........bb.', '........bb..', '.......bb...', '......bb....', '.....bb.....', '...rrb......', '..gggrr.....', '.gglggr.....', 'glggglg.....', 'gglggg......', '.gggg.......'],
	coupon: ['kkkkkkkkkkkk', 'kwwwwwwwwwwk', 'kwrwwrwuuuwk', 'kwwwrwwuwuwk', 'kwwrwwwuwuwk', 'kwrwwrwuuuwk', 'kwwwwwwwwwwk', 'kwddddddddwk', 'kwwwwwwwwwwk', 'k.kk.kk.kk.k'],
	poppy: ['....rrrr....', '..rrrrrrrr..', '.rrrrrrrrrr.', '.rrrrkkrrrr.', '.rrrkkkkrrr.', '.rrrrkkrrrr.', '..rrrrrrrr..', '...rrnnrr...', '.....nn.....', '.....nn.nn..', '.....nnnn...', '.....nn.....'],
	dayoff: ['wwwwwwwwwwww', 'wuuuuuuuuuuw', 'wuggwwwwwwuw', 'wuggwwwwwwuw', 'wuwwwwnnwwuw', 'wuwwwnnnnwuw', 'wuttttTttttw', 'wccccTccccuw', 'wuuuuuuuuuuw', 'wwwwwwwwwwww'],
	card: ['kkkkkkkkkkkk', 'kwwwwwwwwwwk', 'kwwrrwwrrwwk', 'kwrrrrrrrrwk', 'kwrrrrrrrrwk', 'kwwrrrrrrwwk', 'kwwwrrrrwwwk', 'kwwwwrrwwwwk', 'kwwwwwwwwwwk', 'kwwuuuuuuwwk', 'kwwwwwwwwwwk', 'kkkkkkkkkkkk'],
	candy: ['............', '............', 'p..........p', 'pp.kkkkkk.pp', 'pppppgppppp.', '.ppwpgppwpp.', '.ppppgppppp.', 'ppppppgppppp', 'pp.kkkkkk.pp', 'p..........p', '............', '............'],
	leftovers: ['............', '..s..s..s...', '.s..s..s....', '..s..s..s...', '............', '...TTTT.....', '..TTbTTToo..', '.TTTTTTooow.', 'dtttnnnooood', 'dssssssssssd', '.dssssssssd.', '..dddddddd..'],
	reddrink: ['....ss......', '....ss......', '....rr......', '....rr......', '...rrrr.....', '..rrrrrr....', '..rwrrrr....', '..wwwwww....', '..wrnrrw....', '..wrrrrw....', '..wwrrww....', '..wwwwww....', '..rwrrrr....', '..rrrrrr....'],
	/** Our own helicopter: red, with a white stripe. */
	zurich: ['ssssssssssssssss........', '.......ss...............', '.....rrrrrr.........rr..', '...rrrrrrrrrr......rrr..', '..rrcccrrccrrrrrrrrrrr..', '.rrccccrrccrrrrrrrrr....', '.rrccccrrrrrrrrrr.......', '.wwwwwwwwwwwwww.........', '..rrrrrrrrrrr...........', '....ss....ss............', '..sssssssssssss.........'],
	box: ['............', '.TTTTTggTTT.', 'TTTTTTggTTTT', 'bbbbbbggbbbb', 'tttttttttttt', 'twwwwwwwwwwt', 'twrrrwrrrwwt', 'twrwrwrwrwwt', 'twrrrwrwrwwt', 'twwwrwrwrwwt', 'twrrrwrrrwwt', 'twwwwwwwwwwt', 'tttttttttttt'],
	/** The sign on the way in: a small store and an arrow. */
	sign: ['................', '.rrwwrrwwrr.....', '.rrwwrrwwrr.....', '.rrwwrrwwrr..g..', '..bbbbbbbb...gg.', '..bccbbkkb.ggggg', '..bccbbkkb.ggggg', '..bbbbbgkb...gg.', '..bbbbbkkb...g..', '..bbbbbkkb......'],
};
/** @param {keyof typeof GOODS} id */
export const goodSvg = (id) => pixels(GOODS[id]);
/** Whatever is in the bag: a can in its colors, or a snack. @param {{ colors: string[], art?: string }} s */
export const bagSvg = (s) => (s.art ? goodSvg(/** @type {any} */ (s.art)) : canSvg(s.colors));
