// The bomb on the old web page: a gray city bus that must not go slower than
// 50 mph races down a highway, jumps a gap in it, and drives off.
import { noise, toast, tone } from '../fx.js';
import { ease, lerp, letters, line, oval, picture, play, poly, rect, span } from './stage.js';

const ROAD = 22; // the wheels touch it here
const SPEED = 130; // canvas pixels per second
const GAP = 114;
const [JUMP, LAND, LEAVE, DUR] = [4.6, 6.05, 7, 9.2];
const WHEELS = [-28, 25];

let art;
/** The bus without its wheels. (0, 0) is on the road, under its middle; it drives to the right. */
function body(g) {
	rect(g, '#5d646e', -46, -35, 92, 29);
	rect(g, '#a3a9b1', -46, -34, 92, 26);
	rect(g, '#ccd1d7', -44, -36, 88, 3);
	rect(g, '#7f868f', -46, -14, 92, 6);
	rect(g, '#4d6a94', -46, -16, 92, 2);
	// Where it goes.
	rect(g, '#14161c', -45, -33, 51, 9);
	letters(g, '#ffae2e', 'ROUTE 50', -43, -32);
	// Windows, and the people behind them.
	for (let i = 0; i < 6; i++) {
		const x = -44 + i * 11;
		rect(g, '#1b2733', x, -23, 10, 7);
		oval(g, ['#c98f6b', '#8a5a3c', '#e3b48f'][i % 3], x + 4 + (i % 2), -18, 2);
		rect(g, '#5b7c98', x + 7, -23, 1, 4);
	}
	// The door, the windshield, the lights.
	rect(g, '#1b2733', 24, -30, 11, 21);
	rect(g, '#a3a9b1', 29, -30, 1, 21);
	rect(g, '#1b2733', 39, -31, 7, 14);
	oval(g, '#c98f6b', 41, -21, 2);
	rect(g, '#8fb4cc', 44, -30, 1, 8);
	rect(g, '#fff3b0', 44, -12, 2, 3);
	rect(g, '#e0203a', -46, -12, 1, 3);
	rect(g, '#363b43', -47, -7, 94, 2);
	for (const x of WHEELS) oval(g, '#23272e', x, -6, 7, 6);
}

/** tilt: how much higher the nose is, per pixel. */
function bus(g, x, y, tilt, turn) {
	art ??= picture(100, 46, (p) => {
		p.translate(0, 20);
		body(p);
	});
	// Column by column, so that the pixels stay square.
	for (let i = 0; i < 100; i++) g.drawImage(art, i, 0, 1, 46, Math.round(x) - 50 + i, Math.round(y - 43 - tilt * (i - 50)), 1, 46);
	for (const w of WHEELS) {
		const [wx, wy] = [Math.round(x) + w, Math.round(y - 5 - tilt * w)];
		oval(g, '#0e1014', wx, wy, 5);
		oval(g, '#9aa1ab', wx, wy, 2);
		for (const s of [0, Math.PI]) rect(g, '#454b55', wx + Math.cos(turn + s) * 2, wy + Math.sin(turn + s) * 2);
	}
}

const some = (i) => Math.abs(Math.sin(i * 127.1) * 43758.5) % 1;

function city(g, { W, H }, s) {
	const top = -H / 2;
	rect(g, '#33508f', -W / 2 - 1, top - 1, W + 2, H + 2);
	for (const [y, c] of [[-46, '#5b78b5'], [-28, '#93a4cc'], [-14, '#e8b98f'], [-4, '#ffd9a0']]) rect(g, c, -W / 2 - 1, y, W + 2, 30);
	oval(g, '#fff2c4', W * 0.28, -26, 8);
	rect(g, '#574a68', -W / 2 - 1, ROAD - 6, W + 2, H);
	// Far away it goes by slowly.
	const far = s * 0.12;
	for (let i = Math.floor((far - W / 2) / 15) - 1; i * 15 - far < W / 2 + 15; i++) {
		const h = 10 + some(i) * (i % 7 === 0 ? 42 : 24);
		const x = i * 15 - far;
		rect(g, i % 2 ? '#7d7396' : '#8d83a4', x, ROAD - 6 - h, 14, h);
		for (let y = 3; y < h - 3; y += 5) if (some(i * 9 + y) > 0.5) rect(g, '#ffe6a8', x + 3 + (y % 3) * 3, ROAD - 6 - h + y, 2, 2);
	}
	const near = s * 0.45;
	for (let i = Math.floor((near - W / 2) / 58) - 1; i * 58 - near < W / 2 + 40; i++) {
		const [x, h] = [i * 58 - near, 34 + some(i + 3) * 12];
		line(g, '#5c4632', 2, [x, ROAD - 7, x + 2, ROAD - h * 0.5, x + 1, ROAD - h]);
		for (const [dx, dy] of [[-10, 2], [-8, -5], [0, -8], [9, -5], [11, 2]]) line(g, '#2f6b46', 2, [x + 1, ROAD - h, x + 1 + dx * 0.6, ROAD - h + dy - 2, x + 1 + dx, ROAD - h + dy + 2]);
	}
}

/** The highway on its pillars, from x0 to x1. */
function highway(g, { H }, s, x0, x1) {
	if (x1 <= x0) return;
	g.save();
	g.beginPath();
	g.rect(Math.round(x0), -H, Math.round(x1) - Math.round(x0), H * 2);
	g.clip();
	const each = (step, draw) => {
		for (let i = Math.floor((x0 + s) / step) - 1; i * step - s < x1; i++) draw(Math.round(i * step - s));
	};
	each(76, (x) => {
		rect(g, '#8b8791', x, ROAD + 10, 13, H);
		rect(g, '#6d6975', x + 9, ROAD + 10, 4, H);
	});
	each(19, (x) => rect(g, '#767d88', x, ROAD - 9, 2, 7));
	rect(g, '#c3c9d1', x0, ROAD - 10, x1 - x0, 3);
	rect(g, '#3a3d47', x0, ROAD - 3, x1 - x0, 9);
	each(26, (x) => rect(g, '#f2d34a', x, ROAD + 2, 12, 1));
	rect(g, '#b5b1ba', x0, ROAD + 6, x1 - x0, 7);
	rect(g, '#8b8791', x0, ROAD + 11, x1 - x0, 2);
	g.restore();
}

/** The broken end of the road. dir: which way the hole is. */
function broken(g, x, dir) {
	poly(g, '#8b8791', [x, ROAD - 3, x + dir * 5, ROAD, x + dir * 2, ROAD + 4, x + dir * 7, ROAD + 8, x, ROAD + 13]);
	for (const [y, n] of [[1, 9], [6, 12], [10, 8]]) line(g, '#7a4a32', 1, [x, ROAD + y, x + dir * n, ROAD + y + (n % 3) - 1]);
}

function speedometer(g, mph) {
	rect(g, '#5d646e', -41, 40, 82, 21);
	rect(g, '#14161c', -40, 41, 80, 19);
	const at = (v, r) => [-24 + Math.cos(Math.PI * (1 + v / 100)) * r, 56 + Math.sin(Math.PI * (1 + v / 100)) * r];
	for (let v = 0; v <= 100; v += 10) rect(g, v < 50 ? '#ff4a3c' : '#8dff9a', ...at(v, 12), 2, 2);
	line(g, '#ffffff', 1, [-24, 56, ...at(mph, 9)]);
	letters(g, '#ffae2e', `${mph} MPH`, -3, 47);
}

export function bus50() {
	const SAY = 'Stay above 50!';
	return play({
		w: 164,
		h: 124,
		dur: DUR,
		still: 5.2,
		say: 'A gray city bus races along a highway at just over 50 miles per hour, jumps over a gap in the road, lands on the other side, and drives off.',
		onStill: () => toast(SAY, 3000, '#ffae2e'),
		draw(g, t, api) {
			const { W } = api;
			const s = t * SPEED;
			const fade = Math.min(ease(span(t, 0, 0.4)), 1 - ease(span(t, DUR - 0.6, DUR)));
			g.globalAlpha = fade;
			city(g, api, s);
			// The hole comes from the right.
			const hole = 40 - (t - JUMP) * SPEED;
			const edge = Math.max(-W / 2 - 1, Math.min(W / 2 + 1, hole));
			highway(g, api, s, -W / 2 - 1, edge);
			highway(g, api, s, Math.max(-W / 2 - 1, hole + GAP), W / 2 + 1);
			broken(g, hole, 1);
			broken(g, hole + GAP, -1);
			// A barrier stands in the way, for a while.
			const hit = JUMP - 0.2;
			for (let i = 0; i < 5; i++) {
				const f = Math.max(0, t - hit);
				const x = hole - 20 + (i - 2) * 5 + f * (SPEED * 0.5 + i * 34);
				rect(g, i % 2 ? '#ffffff' : '#ff7a1c', x, ROAD - 12 - (f ? f * (90 + i * 17) - f * f * 150 : 0), 5, 4);
				if (!f && i % 4 === 0) rect(g, '#767d88', x + 2, ROAD - 8, 1, 8);
			}
			const air = span(t, JUMP, LAND);
			const flying = air > 0 && air < 1;
			const lift = 104 * air * (1 - air);
			const bump = flying ? 0 : Math.sin(t * 27) > 0.75 ? 1 : 0;
			const shock = t > LAND ? Math.exp((LAND - t) * 5) * Math.cos((t - LAND) * 17) : 0;
			const x = lerp(-W / 2 - 60, 0, ease(span(t, 0.2, 1.7))) + span(t, LEAVE, DUR - 0.4) ** 2 * (W / 2 + 60);
			bus(g, x, ROAD - lift - bump, flying ? lerp(0.17, -0.13, air) : shock * -0.08, s / 5);
			// Dust where it lands.
			const dust = span(t, LAND, LAND + 0.8);
			if (dust > 0 && dust < 1)
				for (let i = 0; i < 9; i++) {
					g.globalAlpha = fade * 0.5 * (1 - dust);
					oval(g, '#d8cfc4', x - 34 + i * 7 - dust * 60, ROAD - 2 - dust * (5 + (i % 3) * 5), 2 + dust * 5);
				}
			g.globalAlpha = fade;
			speedometer(g, Math.round(52.5 + Math.sin(t * 2.1) * 1.4 + (flying ? 2 : 0)));
			g.globalAlpha = 1;
			// The engine, in short pieces: ending the scene ends the noise, too.
			for (let i = 0; i < 7; i++)
				api.at(0.05 + i * 0.64, () => {
					tone({ freq: 72 + i * 4, to: 76 + i * 4, type: 'sawtooth', dur: 0.7, vol: 0.12 });
					noise({ dur: 0.7, vol: 0.08, freq: 260 });
				});
			api.at(1.4, () => toast(SAY, 2400, '#ffae2e'));
			for (let i = 0; i < 6; i++) api.at(1.5 + i * 0.5, () => tone({ freq: 1900, type: 'square', dur: 0.03, vol: 0.05 }));
			api.at(3.4, () => [311, 370].forEach((freq) => tone({ freq, type: 'sawtooth', dur: 0.8, vol: 0.09 })));
			api.at(hit, () => noise({ dur: 0.25, vol: 0.45, freq: 2200, to: 300 }));
			api.at(JUMP, () => {
				tone({ freq: 110, to: 260, type: 'sawtooth', dur: LAND - JUMP, vol: 0.1 });
				noise({ dur: LAND - JUMP, vol: 0.16, type: 'bandpass', freq: 500, to: 1300 });
			});
			api.at(LAND, () => {
				noise({ dur: 0.5, vol: 0.6, freq: 900, to: 90 });
				tone({ freq: 95, to: 35, type: 'sine', dur: 0.4, vol: 0.6 });
				tone({ freq: 96, to: 150, type: 'sawtooth', at: 0.3, dur: DUR - LAND - 0.6, vol: 0.12 });
			});
		},
	});
}
