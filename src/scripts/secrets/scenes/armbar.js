// oss: two people spar on black and red mats. The one in white pulls guard,
// swings a leg over and finishes the armbar on the one in blue. Tap, tap, tap.
import { noise, tone } from '../fx.js';
import { cover, ease, lerp, line, oval, play, rect, span } from './stage.js';

const WHITE = { gi: '#f2f2ee', fold: '#b9b9b4', belt: '#6b3f1d', skin: '#d9a47c', hair: '#1c1410' };
const BLUE = { gi: '#2458c8', fold: '#163c92', belt: '#6a2fa8', skin: '#b87a50', hair: '#0e0b0a' };

// Joints, x then y, y = 0 at the mat: head, shoulder, hip, then elbow + hand
// (twice) and knee + foot (twice). White starts on the right.
const POSES = [
	// Circling.
	{ w: [20, -47, 22, -38, 25, -21, 14, -31, 8, -37, 15, -30, 10, -33, 18, -11, 15, 0, 32, -11, 34, 0], b: [-20, -47, -22, -38, -25, -21, -14, -31, -8, -37, -15, -30, -10, -33, -18, -11, -15, 0, -32, -11, -34, 0] },
	// Grips.
	{ w: [9, -44, 14, -36, 22, -21, 4, -33, -7, -35, 6, -28, -6, -28, 12, -11, 11, 0, 30, -11, 34, 0], b: [-9, -44, -14, -36, -22, -21, -4, -29, 8, -34, -6, -25, 7, -26, -12, -11, -11, 0, -30, -11, -34, 0] },
	// White sits to guard, legs around blue.
	{ w: [30, -9, 23, -7, 7, -5, 14, -14, 3, -21, 15, -11, 3, -15, -3, -21, -17, -20, 0, -19, -15, -13], b: [1, -31, -7, -27, -20, -12, 3, -21, 14, -11, 1, -17, 12, -8, -8, -3, -24, -1, -10, -3, -27, -1] },
	// The leg swings over blue's head.
	{ w: [29, -5, 21, -5, 5, -7, 17, -13, 9, -16, 16, -10, 8, -13, 5, -27, -9, -34, -4, -18, -17, -13], b: [-5, -24, -10, -20, -23, -9, 1, -17, 12, -14, -9, -10, -5, -3, -14, -3, -28, -1, -18, -3, -32, -1] },
	// Down: blue on their back, the arm trapped.
	{ w: [33, -5, 25, -5, 8, -6, 23, -12, 16, -12, 22, -9, 15, -10, -1, -16, -15, -8, 3, -15, -9, -10], b: [-3, -4, -10, -4, -28, -4, 3, -9, 15, -11, -14, -11, -20, -8, -37, -13, -43, 0, -39, -11, -47, 0] },
	// Hips up, arm straight.
	{ w: [35, -4, 27, -5, 10, -11, 26, -12, 21, -13, 25, -10, 20, -11, 0, -18, -15, -7, 4, -17, -9, -9], b: [-3, -4, -10, -4, -28, -4, 5, -11, 21, -13, -13, -12, -8, -14, -37, -13, -43, 0, -39, -11, -47, 0] },
];
const WHEN = [0.5, 1.8, 3, 3.9, 4.7, 5.5];

function fighter(g, j, c) {
	const p = (i) => [j[i * 2], j[i * 2 + 1]];
	const limb = (a, b, d, far) => {
		line(g, far ? c.fold : c.gi, 6, [...p(a), ...p(b), ...p(d)]);
		const [x, y] = p(d);
		oval(g, c.skin, x, y - 1, 2);
	};
	limb(2, 9, 10, true);
	limb(1, 5, 6, true);
	line(g, c.gi, 11, [...p(1), ...p(2)]);
	line(g, c.fold, 1, [...p(1), ...p(2)]);
	const [hx, hy] = p(2);
	const [sx, sy] = p(1);
	const n = Math.hypot(hx - sx, hy - sy) || 1;
	const [bx, by] = [lerp(sx, hx, 0.85), lerp(sy, hy, 0.85)];
	const [ux, uy] = [-(hy - sy) / n, (hx - sx) / n];
	line(g, c.belt, 2, [bx - ux * 6, by - uy * 6, bx + ux * 6, by + uy * 6]);
	limb(2, 7, 8, false);
	limb(1, 3, 4, false);
	const [x, y] = p(0);
	oval(g, c.skin, x, y, 5);
	// Hair on the side away from the body's front.
	oval(g, c.hair, x + (x - sx) * 0.25, y + (y - sy) * 0.25, 4);
	oval(g, c.skin, x - (x - sx) * 0.15, y - (y - sy) * 0.15, 3);
}

export function armbar() {
	return play({
		w: 116,
		h: 84,
		dur: 8.2,
		still: 6,
		say: 'Two people spar in blue and white gis on black and red mats. The one in white finishes an armbar on the one in blue, who taps.',
		draw(g, t, api) {
			const { W, H } = api;
			const fade = Math.min(ease(span(t, 0, 0.5)), 1 - ease(span(t, 7.5, 8.2)));
			cover(g, api, 0.86 * fade);
			g.globalAlpha = fade;
			const mat = 24;
			// Black mats with a red edge, in rough perspective.
			for (let row = 0; row < 4; row++) {
				const y = mat - 6 + row * (6 + row * 2);
				for (let i = -9; i < 9; i++) {
					const w = 22 + row * 5;
					const red = row === 0 || (i + 90) % 6 === 0;
					rect(g, red ? ((i + row) % 2 ? '#a31621' : '#b81c28') : (i + row) % 2 ? '#1b1b20' : '#25252b', i * w, y, w - 1, 6 + row * 2 + 1);
				}
			}
			let i = 0;
			while (i < POSES.length - 2 && t > WHEN[i + 1]) i++;
			const k = ease(span(t, WHEN[i], WHEN[i + 1]));
			const mix = (a, b) => a.map((v, n) => lerp(v, b[n], k));
			const w = mix(POSES[i].w, POSES[i + 1].w);
			const b = mix(POSES[i].b, POSES[i + 1].b);
			// Light feet while circling, then the tap.
			if (t < 1.8) for (const j of [w, b]) for (let n = 1; n < 14; n += 2) j[n] += Math.sin(t * 9 + (j === w ? 0 : 1.6)) * 1.2;
			if (t > 6) j_tap(b, t);
			g.save();
			g.translate(4, mat);
			g.globalAlpha = 0.35 * fade;
			oval(g, '#000000', 0, 2, 44, 3);
			g.globalAlpha = fade;
			fighter(g, b, BLUE);
			fighter(g, w, WHITE);
			// The trapped arm, in front of white's legs.
			if (t > 4.3) {
				line(g, BLUE.gi, 5, [b[2], b[3], b[6], b[7], b[8] - 3, b[9]]);
				oval(g, BLUE.skin, b[8], b[9], 2);
				oval(g, WHITE.skin, w[8], w[9] + 1, 2);
			}
			g.restore();
			g.globalAlpha = 1;
			for (const s of [0.6, 0.95, 1.3]) api.at(s, () => noise({ dur: 0.05, vol: 0.14, freq: 500 }));
			api.at(1.8, () => noise({ dur: 0.18, vol: 0.25, type: 'bandpass', freq: 1200 }));
			for (const s of [3, 4.65])
				api.at(s, () => {
					tone({ freq: 85, to: 40, type: 'sine', dur: 0.25, vol: 0.5 });
					noise({ dur: 0.14, vol: 0.35, freq: 420 });
				});
			for (const s of [6.1, 6.35, 6.6]) api.at(s, () => noise({ dur: 0.07, vol: 0.5, type: 'bandpass', freq: 900 }));
		},
	});
}

/** Blue's free hand slaps white's leg. */
function j_tap(j, t) {
	const hit = Math.abs(Math.sin((t - 6) * Math.PI * 4)) * (t < 6.8 ? 1 : 0);
	j[13] -= hit * 5;
}
