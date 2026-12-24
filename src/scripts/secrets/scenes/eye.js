// myprecious: fade to black, and a huge burning eye opens: the Ember Watcher.
// Its lids part sideways, like a curtain. A bloodshot ball in violet and orange
// fire, with a slit for a pupil. The whole ball turns as it looks around, then
// at you. It costs a life.
import { noise, tone } from '../fx.js';
import { bite, cover, ease, line, play, span } from './stage.js';

const FIRE = ['#1c0626', '#4a0f5c', '#8f1a6e', '#d9304f', '#ff6a2b', '#ffab3d', '#ffe48a'];
const IRIS = ['#3b0a2a', '#7a1238', '#c22a34', '#f2632a', '#ffb347'];

// Veins, drawn once on a map of the ball (1 px = 0.025 rad): thick ones from the
// rim toward the iris, wandering and forking into thinner ones.
const MAP = 160;
let veins;
function veinMap() {
	const c = Object.assign(document.createElement('canvas'), { width: MAP, height: MAP });
	const g = c.getContext('2d', { willReadFrequently: true });
	let seed = 7;
	const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
	const grow = (x, y, dir, left, wide) => {
		while (left-- > 0) {
			const home = Math.atan2(80 - y, 80 - x);
			dir += (rnd() - 0.5) * 1.3 + Math.sin(home - dir) * 0.25;
			const [nx, ny] = [x + Math.cos(dir) * 3, y + Math.sin(dir) * 3];
			if (Math.hypot(nx - 80, ny - 80) < 25) return;
			line(g, wide > 1 ? '#a3122a' : '#d8504e', wide, [x, y, nx, ny]);
			[x, y] = [nx, ny];
			if (rnd() < 0.24) grow(x, y, dir + (rnd() < 0.5 ? -0.8 : 0.8), Math.floor(left * 0.7), 1);
		}
	};
	for (let i = 0; i < 17; i++) {
		const a = (i / 17) * Math.PI * 2 + rnd() * 0.3;
		grow(80 + Math.cos(a) * 74, 80 + Math.sin(a) * 74, a + Math.PI, 15 + rnd() * 8, i % 2 ? 1 : 2);
	}
	return g.getImageData(0, 0, MAP, MAP).data;
}

export function eye(opts = {}) {
	veins ??= veinMap();
	return play({
		w: 124,
		h: 104,
		dur: 7,
		still: 3,
		say: 'A huge round eye, wrapped in violet and orange fire, opens in the dark. Its pupil is a slit. It looks around, then straight at you.',
		onEnd: opts.onEnd,
		onStill: bite,
		draw(g, t, api) {
			const out = 1 - ease(span(t, 6.1, 7));
			cover(g, api, ease(span(t, 0, 1)) * out);
			const open = ease(span(t, 1, 2.2)) * out;
			if (open <= 0) return;
			g.globalAlpha = Math.min(1, open * 1.6);
			// Where it looks, in radians.
			const look = 0.62 * (t < 3 ? 0 : t < 3.9 ? -ease(span(t, 3, 3.4)) : t < 4.7 ? -1 + 2 * ease(span(t, 3.9, 4.3)) : 1 - ease(span(t, 4.7, 5.1)));
			const R = 33;
			// The eye leans the way it looks, too.
			const lean = Math.round(look * 7);
			for (let y = -56; y <= 50; y++)
				for (let x = -60; x <= 60; x++) {
					const d = Math.hypot(x, y);
					const a = Math.atan2(y, x);
					let c;
					if (d < R) {
						// The lids part to the left and the right.
						const lid = R * open * (1 - (y / R) ** 2) ** 0.6;
						if (Math.abs(x) > lid) c = Math.abs(x) - lid < 1.5 ? '#6b1f3a' : (Math.abs(x) + (y >> 2)) % 5 ? '#2a0f33' : '#3d1747';
						else {
							// A point on the ball, turned with it.
							const lat = Math.asin(y / R);
							const lon = Math.asin(Math.max(-1, Math.min(1, x / Math.sqrt(R * R - y * y)))) - look;
							const r = Math.hypot(lon, lat);
							if (Math.abs(lat) < 0.5 && Math.abs(lon) < 0.11 * (1 - (lat / 0.5) ** 2) + 0.012) c = '#050106';
							else if (r < 0.58) c = IRIS[Math.max(0, Math.min(4, Math.floor(4.7 - r * 6.4 + Math.sin(Math.atan2(lat, lon) * 14 + t) * 0.8)))];
							else if (r < 0.63) c = '#3b0a2a';
							else {
								const i = ((Math.round(80 + lat * 40) * MAP + Math.round(80 + lon * 40)) * 4) | 0;
								if (veins[i + 3]) c = veins[i] < 190 ? '#a3122a' : '#d8504e';
								else c = d > R - 5 ? '#d8a98c' : r < 0.85 ? '#f3d3b4' : '#f6e6c2';
							}
						}
					} else {
						// Tongues of fire around it, longest on top.
						const tongue = 9 + (y < 0 ? 12 * (-y / d) : 0) + Math.sin(a * 11 + t * 5) * 4 + Math.sin(a * 23 - t * 8) * 3;
						const k = (d - R) / (tongue * open);
						if (k > 1) continue;
						c = FIRE[Math.max(0, Math.min(6, Math.floor((1 - k) * 6.5 + Math.sin(a * 17 + d - t * 12) * 0.6)))];
					}
					g.fillStyle = c;
					g.fillRect(x + lean, y, 1, 1);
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
