// Inline SVGs on this site are decoration next to real text (or inside a labelled
// container), so hide them from screen readers and strip their own labels.
export function decorative(svg) {
	return svg
		.replace(/\s(?:role|aria-label|aria-labelledby)="[^"]*"/g, '')
		.replace(/<svg\b/, '<svg aria-hidden="true" focusable="false"');
}
