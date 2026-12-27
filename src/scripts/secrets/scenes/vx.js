// V and X on the Nyquist page: a green glass ball rolls in, breaks on the right
// edge and lets out VX gas. The giant needle (needle.js) saves your heart;
// without it, it costs a life. What happens is decided the moment the ball
// breaks, so ending the scene early changes nothing.
import { breatheIn } from '../../../lib/gas.js';
import { noise, rand, toast, tone } from '../fx.js';
import { drawNeedle } from './needle.js';
import { cover, ease, lerp, line, oval, play, poly, rect, span } from './stage.js';

const GREENS = ['#2f8f3a', '#4fbf3f', '#8fdc4a', '#c8f06a'];
const R = 9;

/** (x, y) is its middle; a: how far it has turned. */
function ball(g, x, y, a) {
	oval(g, '#0c3d22', x, y, R);
	oval(g, '#1f9d55', x, y, R - 1);
	oval(g, '#46d67e', x - 1, y - 1, R - 4);
	// Beads inside show that it turns.
	for (let i = 0; i < 4; i++) {
		const b = a + (i * Math.PI) / 2;
		oval(g, '#d9ff8a', x + Math.cos(b) * 5, y + Math.sin(b) * 5, 1);
	}
	rect(g, '#eafff0', x - 5, y - 6, 3, 2);
	rect(g, '#eafff0', x - 6, y - 4, 1, 2);
}

/** side: 0 = all of it, -1 or 1 = one half, along a crack. */
function heart(g, x, y, z, [main, light], side = 0) {
	g.save();
	g.translate(Math.round(x), Math.round(y));
	if (side) {
		g.beginPath();
		for (let i = -5; i <= 5; i++) g.lineTo((i % 2 ? 3 : -3) * z, i * 6 * z);
		g.lineTo(side * 40 * z, 30 * z);
		g.lineTo(side * 40 * z, -30 * z);
		g.clip();
	}
	for (const s of [-1, 1]) oval(g, main, s * 8 * z, -6 * z, 9 * z);
	poly(g, main, [-16.5 * z, -2 * z, 17.5 * z, -2 * z, 0.5 * z, 19 * z]);
	oval(g, light, -10 * z, -9 * z, 3 * z, 2 * z);
	g.restore();
}
const RED = ['#e0203a', '#ff9aa8'];
const GRAY = ['#5a5f68', '#8b919c'];
const GOLD = ['#ffc928', '#fff6b0'];

/** @param {{ onEnd?: () => void }} [opts] @returns {boolean} false if something else has the screen */
export function vx({ onEnd } = {}) {
	const [BREAK, CRY, STAB, TELL] = [1.2, 2.4, 3.6, 4.7];
	const FLOOR = 34;
	/** @type {ReturnType<typeof breatheIn> | undefined} */
	let fate;
	const happened = () => (fate ??= breatheIn());
	let told = false;
	const tell = () => {
		if (told) return;
		told = true;
		const { how, then } = happened();
		toast(then, 3400, { needle: '#8dff9a', safe: '#ff9be8' }[how] ?? '#ff8a8a');
	};
	const cry = () => toast(happened().cry, 0, '#d9ff8a');
	const shards = Array.from({ length: 16 }, () => ({ vx: rand(-75, -8), vy: rand(-95, -20), s: rand(1, 4) }));
	const puffs = Array.from({ length: 46 }, (_, i) => ({ x: rand(-0.55, 0.5), y: rand(-0.5, 0.5), r: rand(9, 26), d: rand(0, 0.9), c: GREENS[i % 4], p: rand(0, 6) }));
	return play({
		w: 150,
		h: 112,
		dur: 8.4,
		still: 5.4,
		stillMs: 5500,
		say: 'A green glass ball rolls across the screen, hits the right edge and breaks. Green poison gas fills the screen.',
		onStill() {
			cry();
			setTimeout(tell, 2000);
		},
		onEnd() {
			tell();
			onEnd?.();
		},
		draw(g, t, api) {
			const { W, H } = api;
			const fade = Math.min(ease(span(t, 0, 0.3)), 1 - ease(span(t, 7.7, 8.4)));
			cover(g, api, 0.72 * fade, '4,10,8');
			const wall = W / 2 - R;
			if (t < BREAK) {
				const k = span(t, 0.1, BREAK);
				const x = lerp(-W / 2 - R * 2, wall, k);
				g.globalAlpha = fade;
				ball(g, x, FLOOR - Math.abs(Math.sin(k * 9)) * 7 * (1 - k), x / R);
			} else {
				const { how } = happened();
				const s = t - BREAK;
				g.globalAlpha = fade * (1 - span(s, 1.2, 2));
				for (const p of shards) rect(g, p.s > 2.5 ? '#46d67e' : '#b8ffd0', wall + p.vx * s, Math.min(FLOOR + R - 2, FLOOR + p.vy * s + 130 * s * s), p.s, p.s * 0.7);
				// The gas: out of the corner, over everything. It leaves again if you are fine.
				const gone = how === 'needle' || how === 'safe' ? ease(span(t, STAB + 0.3, STAB + 1.7)) : 0;
				for (const p of puffs) {
					const k = ease(span(s, p.d, p.d + 1.5));
					if (!k) continue;
					g.globalAlpha = fade * 0.34 * (1 - gone);
					oval(g, p.c, lerp(wall, p.x * W + Math.sin(t * 0.8 + p.p) * 6, k), lerp(FLOOR, p.y * H + Math.cos(t * 0.7 + p.p) * 4, k) - gone * 24, p.r * (0.3 + k * 0.7) * Math.max(1, H / 150));
				}
				// Your heart.
				g.globalAlpha = fade * ease(span(s, 0.5, 1));
				const weak = t < STAB;
				const beat = Math.max(0, Math.sin(t * (weak ? 5 : 8))) ** 6 * 0.12;
				if (how === 'needle') {
					heart(g, 0, 14, 1 + beat, RED);
					const down = span(t, STAB - 0.35, STAB) ** 2;
					g.save();
					g.translate(0, Math.round(lerp(-H / 2 - 8, 14, down)));
					drawNeedle(g, ease(span(t, STAB + 0.2, STAB + 1)));
					g.restore();
					// The point is inside.
					if (t > STAB) heartFront(g, 14, 1 + beat);
				} else if (how === 'safe') heart(g, 0, 0, 1.2 + beat, t < STAB ? RED : GOLD);
				else if (weak) heart(g, 0, 0, 1.2 + beat, RED);
				else {
					const apart = ease(span(t, STAB, STAB + 0.3)) * 4;
					const fall = Math.max(0, t - (how === 'spare' ? 4.6 : 6)) ** 2 * 60;
					for (const side of [-1, 1]) heart(g, side * (apart + fall * 0.1), fall, 1.2, GRAY, side);
					if (how === 'spare') heart(g, 0, lerp(H / 2 + 30, 0, ease(span(t, 4.8, 5.4))), 1.2 + beat, RED);
				}
			}
			g.globalAlpha = 1;
			api.at(0.1, () => {
				for (let i = 0; i < 9; i++) noise({ at: i * 0.11, dur: 0.07, vol: 0.12, type: 'bandpass', freq: 500 + (i % 3) * 180, q: 3 });
			});
			api.at(BREAK, () => {
				noise({ dur: 0.35, vol: 0.4, type: 'highpass', freq: 3600 });
				for (let i = 0; i < 6; i++) tone({ freq: 2100 + i * 430, to: 1500 + i * 300, type: 'triangle', at: i * 0.05, dur: 0.18, vol: 0.09 });
				noise({ at: 0.2, dur: 2.6, vol: 0.13, type: 'highpass', freq: 2400, to: 5200 });
			});
			api.at(CRY, cry);
			api.at(STAB, () => {
				const { how } = happened();
				if (how === 'needle') {
					noise({ dur: 0.18, vol: 0.5, freq: 1300, to: 200, q: 4 });
					tone({ freq: 90, to: 45, type: 'sine', dur: 0.3, vol: 0.6 });
					for (let i = 0; i < 4; i++) tone({ freq: 62, to: 40, type: 'sine', at: 0.7 + i * 0.78, dur: 0.16, vol: 0.5 });
				} else if (how === 'safe') tone({ freq: 520, to: 1040, type: 'triangle', dur: 0.6, vol: 0.12 });
				else tone({ freq: 220, to: 50, type: 'sawtooth', dur: 0.9, vol: 0.18 });
			});
			api.at(TELL, tell);
		},
	});
}

/** The lower half of the heart again, over the needle's point. */
function heartFront(g, y, z) {
	poly(g, RED[0], [-15 * z, y, 16 * z, y, 0.5 * z, y + 19 * z]);
	line(g, '#8d0f22', 1, [-3, y, 4, y]);
}
