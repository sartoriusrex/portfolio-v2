// myprecious: fade to black, and a huge burning eye opens: the Ember Watcher.
// A round eye in a ring of violet and orange fire, its pupil a keyhole. It
// looks around, then at you. It costs a life.
import { noise, tone } from '../fx.js';
import { bite, cover, ease, play, span } from './stage.js';

const FIRE = ['#1c0626', '#4a0f5c', '#8f1a6e', '#d9304f', '#ff6a2b', '#ffab3d', '#ffe48a'];
const IRIS = ['#3b0a2a', '#7a1238', '#c22a34', '#f2632a', '#ffb347'];

export function eye(opts = {}) {
	return play({
		w: 124,
		h: 104,
		dur: 7,
		still: 3,
		say: 'A huge round eye, wrapped in violet and orange fire, opens in the dark. Its pupil is a keyhole. It looks around, then straight at you.',
		onEnd: opts.onEnd,
		onStill: bite,
		draw(g, t, api) {
			const out = 1 - ease(span(t, 6.1, 7));
			cover(g, api, ease(span(t, 0, 1)) * out);
			const open = ease(span(t, 1, 2.2)) * out;
			if (open <= 0) return;
			g.globalAlpha = Math.min(1, open * 1.6);
			const look = t < 3 ? 0 : t < 3.9 ? -9 * ease(span(t, 3, 3.3)) : t < 4.7 ? -9 + 18 * ease(span(t, 3.9, 4.2)) : 9 * (1 - ease(span(t, 4.7, 5)));
			const R = 31;
			for (let y = -56; y <= 50; y++)
				for (let x = -60; x <= 60; x++) {
					const d = Math.hypot(x, y);
					const a = Math.atan2(y, x);
					let c;
					if (d < R) {
						// Heavy lids close it from above and below.
						const lid = R * open * Math.sqrt(Math.max(0, 1 - (x / R) ** 2));
						if (Math.abs(y) > lid) c = y < 0 ? '#2a0f33' : '#1c0a24';
						else {
							const [px, py] = [x - look, y];
							const r = Math.hypot(px, py);
							const hole = Math.hypot(px, py + 4) < 5 || (py > -2 && py < 12 && Math.abs(px) < 1.5 + py * 0.28);
							if (hole) c = '#050106';
							else if (r < 17) c = IRIS[Math.max(0, Math.min(4, Math.floor(4.6 - r * 0.2 + Math.sin(Math.atan2(py, px) * 14 + t) * 0.8)))];
							else if (r < 18.5) c = '#3b0a2a';
							else c = Math.sin(a * 9 + d * 0.4) > 0.93 ? '#d9304f' : d > R - 4 ? '#d8b98c' : '#f6e6c2';
						}
					} else {
						// Tongues of fire around it, longest on top.
						const tongue = 9 + (y < 0 ? 12 * (-y / d) : 0) + Math.sin(a * 11 + t * 5) * 4 + Math.sin(a * 23 - t * 8) * 3;
						const k = (d - R) / (tongue * open);
						if (k > 1) continue;
						c = FIRE[Math.max(0, Math.min(6, Math.floor((1 - k) * 6.5 + Math.sin(a * 17 + d - t * 12) * 0.6)))];
					}
					g.fillStyle = c;
					g.fillRect(x, y, 1, 1);
				}
			g.globalAlpha = 1;
			api.at(1, () => {
				tone({ freq: 44, to: 61, type: 'sawtooth', dur: 5, vol: 0.25 });
				noise({ dur: 5, vol: 0.32, freq: 500, to: 220 });
			});
			api.at(3, () => tone({ freq: 300, to: 180, type: 'triangle', dur: 2, vol: 0.12 }));
			api.at(4.9, bite);
		},
	});
}
