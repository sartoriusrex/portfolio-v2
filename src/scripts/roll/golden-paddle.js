// The Golden Paddle of Shenron (the dragon's second wish, src/lib/balls.js) in the games:
// its color, a little drawing of it, and the 🏓 after a score made with it.
// What it does is up to each game; helpFor() in levels.js says whether it works.

export const PADDLE_GOLD = '#ffc928';
const ROWS = ['.ggg.', 'gwggg', 'gwggg', 'ggggg', '.ggg.', '..b..', '..b..', '..b..'];
const COLORS = { g: PADDLE_GOLD, w: '#fff2a0', b: '#8a5208' };

/** The paddle, 5 x 8 pixels, its top-left at (x, y). */
export function drawPaddle(ctx, x, y) {
	ROWS.forEach((row, ry) => {
		for (let rx = 0; rx < row.length; rx++) {
			if (row[rx] === '.') continue;
			ctx.fillStyle = COLORS[row[rx]];
			ctx.fillRect(Math.round(x) + rx, Math.round(y) + ry, 1, 1);
		}
	});
}

/** "🏓" after a score in a list, spelled out for screen readers. */
export function paddleMark() {
	const span = document.createElement('span');
	span.title = 'Scored with the Golden Paddle of Shenron';
	const icon = document.createElement('span');
	icon.setAttribute('aria-hidden', 'true');
	icon.textContent = ' 🏓';
	const sr = document.createElement('span');
	sr.className = 'roll-sr-only';
	sr.textContent = ' (Golden Paddle)';
	span.append(icon, sr);
	return span;
}
