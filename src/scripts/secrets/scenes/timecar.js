// wedontneedroads: the Meridian, our own time-travelling sports car: a copper
// wedge with clock hands for a spoiler. It rolls to a stop, races up to 88 mph,
// vanishes in a flash, and leaves two lines of fire.
import { noise, tone } from '../fx.js';
import { cover, ease, lerp, letters, line, oval, play, poly, rect, span } from './stage.js';

function car(g, t, speed) {
	const spin = t * 3 + speed * 60;
	// The clock ring on its tail.
	oval(g, '#f2dc9a', -40, -26, 12);
	oval(g, '#1b2338', -40, -26, 10);
	for (let i = 0; i < 12; i++) rect(g, '#f2dc9a', -40 + Math.sin((i * Math.PI) / 6) * 8, -26 - Math.cos((i * Math.PI) / 6) * 8);
	line(g, '#5ff2e0', 1, [-40, -26, -40 + Math.sin(spin) * 7, -26 - Math.cos(spin) * 7]);
	line(g, '#ffffff', 1, [-40, -26, -40 + Math.sin(spin / 12) * 5, -26 - Math.cos(spin / 12) * 5]);
	// One sharp wedge from nose to tail, with a round glass canopy.
	poly(g, '#b5612c', [-48, -8, -46, -19, -20, -22, 14, -20, 52, -9, 53, -5, -48, -5]);
	poly(g, '#e08a48', [-46, -18, -20, -21, 14, -19, 48, -9, -46, -11]);
	oval(g, '#1b2338', -6, -21, 20, 10);
	oval(g, '#3f6d8f', -3, -23, 15, 7);
	line(g, '#cfefff', 1, [-10, -28, 0, -29, 7, -26]);
	rect(g, '#b5612c', -30, -21, 48, 3);
	rect(g, '#5ff2e0', -46, -10, 96, 1);
	for (let i = 0; i < 4; i++) line(g, '#7a3c18', 1, [-42 + i * 5, -17, -39 + i * 5, -12]);
	rect(g, '#fff4c0', 46, -10, 5, 2);
	rect(g, '#ff3b5c', -48, -16, 2, 5);
	for (const x of [-30, 32]) {
		oval(g, '#121219', x, -4, 8);
		oval(g, '#f2dc9a', x, -4, 4);
		for (const a of [0, 1.57]) line(g, '#121219', 1, [x - Math.cos(spin + a) * 4, -4 - Math.sin(spin + a) * 4, x + Math.cos(spin + a) * 4, -4 + Math.sin(spin + a) * 4]);
	}
}

export function timecar() {
	const [GO, GONE] = [2.4, 5.2];
	return play({
		w: 132,
		h: 96,
		dur: 8.2,
		still: 4.7,
		say: 'A copper sports car with a clock on its tail rolls to a stop, speeds up to 88 miles per hour, and vanishes through time in a flash. Two lines of fire stay behind.',
		draw(g, t, api) {
			const { W } = api;
			const fade = Math.min(ease(span(t, 0, 0.5)), 1 - ease(span(t, 7.5, 8.2)));
			cover(g, api, 0.9 * fade, '6,8,20');
			g.globalAlpha = fade;
			const speed = span(t, GO, GONE) ** 1.4;
			rect(g, '#23263a', -W / 2, 28, W + 1, 26);
			const gone = t > GONE;
			for (let i = -12; i < 13; i++) rect(g, '#6a6f8f', i * 18 - (gone ? 0 : (t * speed * 260) % 18), 42, 9, 1);
			if (!gone) {
				g.save();
				g.translate(Math.round(lerp(-W / 2 - 60, 0, ease(span(t, 0.2, 2))) + Math.sin(t * 55) * speed), 34);
				car(g, t, speed);
				g.restore();
				// Sparks and speed lines.
				if (speed > 0.35)
					for (let i = 0; i < 16; i++) {
						const x = 60 - ((t * 190 + i * 41) % 124);
						line(g, i % 2 ? '#5ff2e0' : '#ffffff', 1, [x, -2 + ((i * 17) % 34), x - 5 * speed, -2 + ((i * 17) % 34)]);
					}
				const text = `${Math.round(speed * 88)} MPH`;
				letters(g, '#5ff2e0', text, -text.length * 6, -40, 2);
			} else {
				// Two lines of fire, running off to the right.
				const run = ease(span(t, GONE, GONE + 0.5));
				for (const [y, h] of [[36, 9], [47, 13]])
					for (let x = -40; x < -40 + run * (W / 2 + 42); x += 2) {
						const f = (0.5 + Math.abs(Math.sin(x * 12.9898 + Math.floor(t * 12) * 4.1)) * 0.5) * h * (1 - span(t, 6.6, 8));
						rect(g, '#ff4a1c', x, y - f, 2, f + 1);
						rect(g, '#ffb52e', x, y - f * 0.6, 2, f * 0.6 + 1);
						rect(g, '#fff3b0', x, y - f * 0.2, 2, f * 0.2 + 1);
					}
				g.globalAlpha = fade * (1 - span(t, GONE, GONE + 0.45));
				if (g.globalAlpha > 0) cover(g, api, g.globalAlpha, '225,255,250');
			}
			g.globalAlpha = 1;
			api.at(0.3, () => tone({ freq: 80, to: 55, type: 'sawtooth', dur: 1.7, vol: 0.14 }));
			api.at(GO, () => {
				tone({ freq: 65, to: 420, type: 'sawtooth', dur: GONE - GO, vol: 0.2 });
				noise({ dur: 0.7, vol: 0.2, type: 'bandpass', freq: 1700, q: 5 });
			});
			api.at(GONE, () => {
				noise({ dur: 0.7, vol: 0.7, freq: 3000, to: 120 });
				tone({ freq: 1500, to: 60, type: 'sine', dur: 0.6, vol: 0.4 });
			});
			api.at(5.7, () => noise({ dur: 2, vol: 0.16, type: 'bandpass', freq: 900, to: 400 }));
		},
	});
}
