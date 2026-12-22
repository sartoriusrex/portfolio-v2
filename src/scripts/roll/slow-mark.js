// Bullet Time in the games (src/lib/bullet-time.js): the green "⏱ SLOW" pixel
// badge for a canvas HUD, and the "⏱" after a score made in Bullet Time.

export const SLOW_GREEN = '#39FF14';

// "⏱SLOW" in pixels: a 5x5 stopwatch, then 3x5 letters (W is 5 wide).
const ROWS = (() => {
	const glyphs = [
		['01110', '10101', '10111', '10001', '01110'],
		['111', '100', '111', '001', '111'],
		['100', '100', '100', '100', '111'],
		['111', '101', '101', '101', '111'],
		['10001', '10001', '10101', '10101', '01010'],
	];
	return [0, 1, 2, 3, 4].map((r) => glyphs.map((g, i) => g[r] + (i === 0 ? '00' : '0')).join(''));
})();

/** Width in canvas pixels of the badge at `scale`, backing included. */
export function slowBadgeWidth(scale = 1) {
	return (ROWS[0].length + 1) * scale;
}

/** Draws the green "⏱SLOW" badge with its top-left pixel at (x, y). */
export function drawSlowBadge(ctx, x, y, scale = 1) {
	x = Math.round(x);
	y = Math.round(y);
	ctx.fillStyle = 'rgba(5, 5, 12, 0.75)';
	ctx.fillRect(x - scale, y - scale, slowBadgeWidth(scale), 7 * scale);
	ctx.fillStyle = SLOW_GREEN;
	ROWS.forEach((row, ry) => {
		for (let rx = 0; rx < row.length; rx++) if (row[rx] === '1') ctx.fillRect(x + rx * scale, y + ry * scale, scale, scale);
	});
}

/** "⏱" after a Bullet Time score in a list, spelled out for screen readers. */
export function slowMark() {
	const span = document.createElement('span');
	span.title = 'Scored in Bullet Time';
	span.style.color = SLOW_GREEN;
	const icon = document.createElement('span');
	icon.setAttribute('aria-hidden', 'true');
	icon.textContent = ' ⏱';
	const sr = document.createElement('span');
	sr.className = 'roll-sr-only';
	sr.textContent = ' (Bullet Time)';
	span.append(icon, sr);
	return span;
}
