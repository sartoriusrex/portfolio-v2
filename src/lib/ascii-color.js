// Colored ASCII art: a grid of characters plus a grid of color keys, turned
// into HTML with one <span> per run of same-colored characters.

/** @param {string} s */
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * @param {string[]} rows the characters
 * @param {string[]} keys one color key per character (space = no color)
 * @param {Record<string, string>} colors key → CSS color
 * @returns {string} HTML for a <pre>
 */
export function asciiHtml(rows, keys, colors) {
	return rows
		.map((row, r) => {
			let html = '';
			for (let c = 0; c < row.length; ) {
				const key = keys[r][c];
				let end = c + 1;
				while (end < row.length && keys[r][end] === key) end++;
				const text = esc(row.slice(c, end));
				html += colors[key] ? `<span style="color:${colors[key]}">${text}</span>` : text;
				c = end;
			}
			return html;
		})
		.join('\n');
}
