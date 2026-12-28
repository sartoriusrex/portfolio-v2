// The paddle and the pile of gold, for the inventory on the Critical Hit page.

const COLORS = { g: '#ffc928', l: '#fff2a0', d: '#c98a14', b: '#8a5208', r: '#d4001a', n: '#2fa03c' };
/** Rows of letters as an SVG: one path per color. */
function pixels(rows) {
	/** @type {Record<string, string>} */
	const d = {};
	rows.forEach((row, y) => [...row].forEach((c, x) => COLORS[c] && (d[c] = `${d[c] ?? ''}M${x} ${y}h1v1h-1z`)));
	return `<svg class="pixels" viewBox="0 0 ${rows[0].length} ${rows.length}" shape-rendering="crispEdges">${Object.entries(d).map(([c, p]) => `<path fill="${COLORS[c]}" d="${p}" />`).join('')}</svg>`;
}
export const paddleSvg = () =>
	pixels([
		'....gggggg......',
		'...glllgggg.....',
		'..glllgggggd....',
		'..gllggnngggd...',
		'..glggngggggd...',
		'..gggggnngggd...',
		'..gggggggnggd...',
		'...gggnnnggdd...',
		'....gggggggddd..',
		'.....dddddd.bbb.',
		'...........bbbb.',
		'............bbbb',
		'.............bbb',
	]);
export const goldSvg = () =>
	pixels([
		'.......ll.......',
		'......lggd......',
		'.....lggdld.....',
		'....dlgddggd....',
		'...lggdlggdll...',
		'...ggddggddgg...',
		'..lgdlggdllgdd..',
		'.lggddggdlggdlg.',
		'.ggdlggddggdlggd',
		'lgdlggddlgdlggdd',
		'dddddddddddddddd',
	]);
