// Until VT323 and Fira Mono have arrived, the text is shown in a font the device already has,
// stretched to the same size, so nothing moves when they come. This adds that stand-in after
// each of the two in every font list, and its @font-face where it is used.
// (Sizes measured in the font files: how wide a letter is, how far it goes up and down.)
const MONO = ['Courier New', 'Liberation Mono', 'Cousine', 'Menlo', 'DejaVu Sans Mono', 'Droid Sans Mono', 'Roboto Mono'].map((n) => `local('${n}')`).join(', ');
// Every one of those is 0.6 em wide. VT323 is 0.4 em wide: two thirds
// (a hair less, or a line that just fits would wrap). The other numbers count from the new size.
const STAND_INS = {
	VT323: { size: 66.6, up: 0.8, down: 0.2 },
	'Fira Mono': { size: 100, up: 0.935, down: 0.265 },
};

// Only what both fonts have. Arrows, card suits and so on still come from the next font in the list.
const LETTERS = 'U+20-7E, U+A0-FF, U+2013-2014, U+2018-201D, U+2022, U+2026';

module.exports = () => ({
	postcssPlugin: 'font-fallback',
	OnceExit(root, { AtRule, Declaration }) {
		const used = new Set();
		root.walkDecls(/^font(-family)?$/, (decl) => {
			if (decl.parent.type === 'atrule' && decl.parent.name === 'font-face') return;
			for (const name of Object.keys(STAND_INS)) {
				if (decl.value.includes(`${name} stand-in`)) continue;
				const value = decl.value.replace(new RegExp(`(['"]?)\\b${name}\\b\\1`), `$&, '${name} stand-in'`);
				if (value === decl.value) continue;
				decl.value = value;
				used.add(name);
			}
		});
		for (const name of used) {
			const { size, up, down } = STAND_INS[name];
			const percent = (/** @type {number} */ x) => `${((x / size) * 10000).toFixed(1)}%`;
			const face = new AtRule({ name: 'font-face' });
			for (const [prop, value] of [['font-family', `'${name} stand-in'`], ['src', MONO], ['size-adjust', `${size}%`], ['ascent-override', percent(up)], ['descent-override', percent(down)], ['line-gap-override', '0%'], ['unicode-range', LETTERS]])
				face.append(new Declaration({ prop, value }));
			root.append(face);
		}
	},
});
module.exports.postcss = true;
