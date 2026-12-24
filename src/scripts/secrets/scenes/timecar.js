// wedontneedroads: a real DeLorean, in pixel art made from a photo. It rolls to a
// stop, races up to 88 mph, vanishes in a flash, and leaves two lines of fire.
import { noise, sprite, tone } from '../fx.js';
import { delorean } from './delorean.js';
import { cover, ease, lerp, letters, line, oval, play, rect, span } from './stage.js';

// The photo shows it from the front corner, so the road runs downhill to the
// right: this many pixels down for each pixel across.
const SLOPE = 0.26;
let art;

/** (0, 0) is on the road, under the middle of the car. */
function car(g, t, speed) {
	art ??= sprite(...delorean);
	g.save();
	g.globalAlpha *= 0.45;
	for (let i = -5; i <= 6; i++) oval(g, '#000000', i * 9, i * 9 * SLOPE - 4, 14, 4);
	g.restore();
	g.drawImage(art, -66, -46);
	// Spinning wheels: a glint that goes around.
	for (const [x, y, r] of [[-54, -17, 5], [17, 0, 7]]) {
		const a = t * 4 + speed * 70;
		for (const s of [0, Math.PI]) rect(g, '#e8eef8', x + Math.cos(a + s) * r * 0.8, y + Math.sin(a + s) * r);
	}
}

export function timecar() {
	const [GO, GONE] = [2.4, 5.2];
	return play({
		w: 150,
		h: 112,
		dur: 8.2,
		still: 4.7,
		say: 'A silver DeLorean rolls to a stop, speeds up to 88 miles per hour, and vanishes through time in a flash. Two lines of fire stay behind.',
		credit: 'Car: photo of a DeLorean DMC-12 by Carfanatic2019 (CC BY-SA 4.0), turned into pixel art. More: /credits.txt',
		draw(g, t, api) {
			const { W } = api;
			const fade = Math.min(ease(span(t, 0, 0.5)), 1 - ease(span(t, 7.5, 8.2)));
			cover(g, api, 0.9 * fade, '6,8,20');
			g.globalAlpha = fade;
			const speed = span(t, GO, GONE) ** 1.4;
			for (let x = -Math.ceil(W / 2); x <= W / 2; x += 2) rect(g, '#23263a', x, 6 + x * SLOPE, 2, 46);
			const gone = t > GONE;
			for (let i = -12; i < 13; i++) {
				const x = i * 18 - (gone ? 0 : (t * speed * 260) % 18);
				line(g, '#6a6f8f', 1, [x, 44 + x * SLOPE, x + 9, 44 + (x + 9) * SLOPE]);
			}
			if (!gone) {
				g.save();
				const x = lerp(-W / 2 - 75, 0, ease(span(t, 0.2, 2)));
				g.translate(Math.round(x + Math.sin(t * 55) * speed), Math.round(24 + x * SLOPE));
				car(g, t, speed);
				g.restore();
				// Sparks and speed lines.
				if (speed > 0.35)
					for (let i = 0; i < 16; i++) {
						const x = 60 - ((t * 190 + i * 41) % 124);
						const y = -30 + ((i * 29) % 54) + x * SLOPE;
						line(g, i % 2 ? '#5fc8ff' : '#ffffff', 1, [x, y, x - 8 * speed, y - 8 * speed * SLOPE]);
					}
				const text = `${Math.round(speed * 88)} MPH`;
				letters(g, '#ff5a3c', text, -text.length * 6, -50, 2);
			} else {
				// Two lines of fire, running off to the right.
				const run = ease(span(t, GONE, GONE + 0.5));
				for (const [y, h] of [[10, 9], [29, 13]])
					for (let x = -54; x < -54 + run * (W / 2 + 56); x += 2) {
						const floor = y + x * SLOPE;
						const f = (0.5 + Math.abs(Math.sin(x * 12.9898 + Math.floor(t * 12) * 4.1)) * 0.5) * h * (1 - span(t, 6.6, 8));
						rect(g, '#ff4a1c', x, floor - f, 2, f + 1);
						rect(g, '#ffb52e', x, floor - f * 0.6, 2, f * 0.6 + 1);
						rect(g, '#fff3b0', x, floor - f * 0.2, 2, f * 0.2 + 1);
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
