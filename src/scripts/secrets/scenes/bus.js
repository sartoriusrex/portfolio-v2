// The bomb on the old web page: an old silver city bus that must not go slower than
// 50 mph races down a highway, jumps a gap in it, and drives off.
import { noise, toast, tone } from '../fx.js';
import { ease, lerp, letters, line, oval, picture, play, poly, rect, span } from './stage.js';

const ROAD = 22; // the wheels touch it here
const SPEED = 130; // canvas pixels per second
const GAP = 114;
const [JUMP, LAND, LEAVE, DUR] = [4.6, 6.05, 7, 9.2];
const [REAR, FRONT] = [-37, 25]; // its wheels
const QUOTE = "Pop quiz, hotshit. There's a bomb on a bus.";

let art;
/** A window that leans forward: x, y is its lower left corner. */
const pane = (g, x, y, w, h) => {
	poly(g, '#1a222c', [x, y, x + w, y, x + w + h * 0.45, y - h, x + h * 0.45, y - h]);
	line(g, '#6f8798', 1, [x + 2, y - 2, x + h * 0.45, y - h + 1]);
};
/** An old silver city bus, without its wheels. (0, 0) is on the road, under its middle; it drives to the right. */
function body(g) {
	// The shell, with rounded ends.
	poly(g, '#d5d9de', [-56, -29, -53, -33, 45, -33, 51, -29, 56, -17, 56, -6, -56, -6]);
	rect(g, '#f3f5f7', -52, -33, 98, 2);
	rect(g, '#4c525c', -54, -30, 90, 2);
	// Ribbed metal, and a blue stripe under the windows.
	for (let y = -13; y < -6; y += 2) rect(g, '#aeb5be', -56, y, 104, 1);
	rect(g, '#4a6a9c', -56, -16, 92, 2);
	rect(g, '#3a3f48', -55, -6, 108, 2);
	// Two pairs of windows behind the middle door, two in front of it.
	for (const x of [-55, -48, -37, -30, -5, 2, 11, 18]) pane(g, x, -18, 6, 9);
	// An ad: hills by the sea.
	rect(g, '#9fc0cf', -4, -13, 19, 6);
	poly(g, '#33505c', [-4, -7, 1, -11, 5, -9, 10, -12, 15, -7]);
	// The middle door: two halves that meet in the middle, two windows each.
	rect(g, '#5a616b', -20, -28, 13, 23);
	for (const x of [-19, -13]) {
		rect(g, '#c3c9d0', x, -27, 5, 21);
		rect(g, '#1a222c', x + 1, -26, 3, 9);
		rect(g, '#1a222c', x + 1, -15, 3, 7);
		rect(g, '#6f8798', x + 1, -26, 1, 4);
	}
	rect(g, '#14161c', -14, -28, 1, 23);
	// Somebody with dark hair stands right behind the driver.
	poly(g, '#2c3a47', [27, -16, 35, -16, 35, -28, 32, -28]);
	rect(g, '#1c110c', 30, -26, 4, 8);
	rect(g, '#d9a27c', 32, -25, 2, 4);
	rect(g, '#7d3f46', 30, -20, 5, 4);
	// The front door, all black glass.
	rect(g, '#5a616b', 36, -30, 11, 25);
	rect(g, '#07080b', 37, -29, 9, 23);
	line(g, '#333c48', 1, [39, -21, 43, -27]);
	// The blue nose, the big windshield, and the driver.
	poly(g, '#27437c', [47, -17, 56, -17, 57, -10, 57, -6, 47, -6]);
	poly(g, '#2c3a47', [47, -17, 47, -29, 51, -29, 56, -17]);
	oval(g, '#d9a27c', 50, -22, 1.5, 2);
	rect(g, '#5b4030', 48, -25, 4, 2);
	rect(g, '#2f4d8a', 48, -19, 4, 2);
	line(g, '#a9c3d4', 1, [52, -28, 55, -20]);
	rect(g, '#14161c', 45, -33, 5, 3);
	rect(g, '#fff3b0', 54, -14, 3, 3);
	rect(g, '#eef1f4', 48, -8, 11, 3);
	rect(g, '#8d949d', 48, -6, 11, 1);
	rect(g, '#d8203a', -56, -13, 1, 4);
	for (const x of [REAR, FRONT]) {
		oval(g, '#8d949d', x, -7, 8, 7);
		oval(g, '#17191e', x, -6, 7, 6);
		rect(g, '#17191e', x - 7, -6, 15, 2);
	}
}

/** One solid piece that turns around the foot of its rear wheel. angle: how far the nose points up, in radians. */
function bus(g, x, y, angle, turn) {
	art ??= picture(124, 44, (p) => {
		p.translate(0, 20);
		body(p);
	});
	g.save();
	g.imageSmoothingEnabled = false;
	g.translate(Math.round(x) + REAR, Math.round(y));
	g.rotate(-angle);
	g.drawImage(art, -62 - REAR, -42);
	g.restore();
	for (const w of [REAR, FRONT]) {
		const [dx, up] = [w - REAR, 5];
		const wx = Math.round(Math.round(x) + REAR + dx * Math.cos(angle) - up * Math.sin(angle));
		const wy = Math.round(y - dx * Math.sin(angle) - up * Math.cos(angle));
		oval(g, '#0e1014', wx, wy, 5);
		oval(g, '#c3c9d0', wx, wy, 2);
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
	return play({
		w: 164,
		h: 124,
		dur: DUR,
		still: 5.2,
		say: 'An old silver city bus with only a driver and one passenger races along a highway at just over 50 miles per hour, jumps over a gap in the road, lands on the other side, and drives off.',
		onStill: () => toast(QUOTE, 3800, '#ffae2e'),
		draw(g, t, api) {
			const { W } = api;
			const s = t * SPEED;
			const fade = Math.min(ease(span(t, 0, 0.4)), 1 - ease(span(t, DUR - 0.6, DUR)));
			g.globalAlpha = fade;
			city(g, api, s);
			// The hole comes from the right.
			const hole = 30 - (t - JUMP) * SPEED;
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
			const lift = 56 * air * (1 - air);
			const bump = flying ? 0 : Math.sin(t * 27) > 0.75 ? 1 : 0;
			// Nose up all the way over. The rear wheels land first, then the front drops and bounces once.
			const down = t - LAND;
			const angle = down < 0 ? 0.3 * ease(span(t, JUMP - 0.05, JUMP + 0.3)) - 0.16 * ease(span(t, LAND - 0.5, LAND)) : down < 0.16 ? 0.14 * (1 - (down / 0.16) ** 2) : down < 0.42 ? 0.035 * Math.sin(((down - 0.16) / 0.26) * Math.PI) : 0;
			const x = lerp(-W / 2 - 70, 0, ease(span(t, 0.2, 1.7))) + span(t, LEAVE, DUR - 0.4) ** 2 * (W / 2 + 70);
			bus(g, x, ROAD - lift - bump, angle, s / 5);
			// Dust where it lands.
			const dust = span(t, LAND, LAND + 0.8);
			if (dust > 0 && dust < 1)
				for (let i = 0; i < 9; i++) {
					g.globalAlpha = fade * 0.5 * (1 - dust);
					oval(g, '#d8cfc4', x - 46 + i * 9 - dust * 60, ROAD - 2 - dust * (5 + (i % 3) * 5), 2 + dust * 5);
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
			api.at(1.4, () => toast(QUOTE, 3000, '#ffae2e'));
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
