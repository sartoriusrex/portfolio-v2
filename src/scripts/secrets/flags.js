// Flags that wave: small canvases, shifted column by column.
import { loop, motionOff } from './fx.js';
import { line, poly, rect } from './scenes/stage.js';

const W = 60;
const H = 40;
export const FLAGS = {
	israel(g) {
		rect(g, '#ffffff', 0, 0, W, H);
		rect(g, '#0038b8', 0, 5, W, 5);
		rect(g, '#0038b8', 0, 30, W, 5);
		line(g, '#0038b8', 1, [30, 12, 23, 24, 37, 24, 30, 12]);
		line(g, '#0038b8', 1, [30, 28, 23, 16, 37, 16, 30, 28]);
	},
	palestine(g) {
		rect(g, '#101010', 0, 0, W, 14);
		rect(g, '#ffffff', 0, 13, W, 14);
		rect(g, '#149954', 0, 27, W, 13);
		poly(g, '#e4312b', [0, 0, 20, 20, 0, 40]);
	},
};

/** A canvas with the flag, waving until it leaves the page. */
export function wavingFlag(name) {
	const src = document.createElement('canvas');
	src.width = W;
	src.height = H;
	FLAGS[name](src.getContext('2d'));
	const c = document.createElement('canvas');
	c.width = W + 3;
	c.height = H + 8;
	c.setAttribute('aria-hidden', 'true');
	const g = c.getContext('2d');
	const draw = (t) => {
		g.clearRect(0, 0, c.width, c.height);
		rect(g, '#8a6a3a', 0, 0, 2, c.height);
		for (let x = 0; x < W; x++) {
			const amp = 3 * Math.min(1, x / 18);
			const wave = Math.sin(x * 0.16 - t * 5);
			const y = Math.round(4 + wave * amp);
			g.drawImage(src, x, 0, 1, H, x + 2, y, 1, H);
			// Light and shadow in the folds.
			const slope = Math.cos(x * 0.16 - t * 5) * (amp / 3);
			g.fillStyle = slope > 0 ? `rgba(255,255,255,${slope * 0.18})` : `rgba(0,0,30,${-slope * 0.22})`;
			g.fillRect(x + 2, y, 1, H);
		}
	};
	draw(0.6);
	if (!motionOff()) loop((dt, t) => (t > 0.5 && !c.isConnected ? false : void draw(t + 0.6)));
	return c;
}
