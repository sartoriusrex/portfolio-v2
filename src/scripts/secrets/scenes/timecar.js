// wedontneedroads: a real DeLorean, in pixel art made from a photo. It rolls to a
// stop, races up to 88 mph, vanishes in a flash, and leaves two lines of fire.
import { noise, sprite, tone } from '../fx.js';
import { delorean } from './delorean.js';
import { cover, ease, lerp, letters, line, oval, play, rect, span } from './stage.js';

let art;

/** (0, 0) is on the road, under the middle of the car. */
function car(g, t, speed) {
	art ??= sprite(...delorean);
	g.save();
	g.globalAlpha *= 0.45;
	oval(g, '#000000', 0, 0, 37, 1);
	g.restore();
	g.drawImage(art, -38, -23);
	// Turning wheels: two dark spokes that go around.
	const a = t * 4 + speed * 70;
	for (const x of [-21, 24]) {
		rect(g, '#14161c', x, -6);
		for (const s of [0, Math.PI]) rect(g, '#14161c', x + Math.cos(a + s) * 2.4, -6 + Math.sin(a + s) * 2.4);
	}
}

export function timecar() {
	const [GO, GONE] = [2.4, 5.2];
	return play({
		w: 86,
		h: 66,
		dur: 8.2,
		still: 4.7,
		say: 'A silver DeLorean rolls to a stop, speeds up to 88 miles per hour, and vanishes through time in a flash. Two lines of fire stay behind.',
		credit: 'Car: photo of a DeLorean DMC-12 by Alexander Migl (CC BY-SA 4.0), turned into pixel art. More: /credits.txt',
		draw(g, t, api) {
			const { W } = api;
			const fade = Math.min(ease(span(t, 0, 0.5)), 1 - ease(span(t, 7.5, 8.2)));
			cover(g, api, 0.9 * fade, '6,8,20');
			g.globalAlpha = fade;
			const speed = span(t, GO, GONE) ** 1.4;
			rect(g, '#23263a', -W / 2, 10, W + 1, 16);
			const gone = t > GONE;
			for (let i = -12; i < 13; i++) {
				const x = i * 18 - (gone ? 0 : (t * speed * 260) % 18);
				rect(g, '#6a6f8f', x, 21, 9, 1);
			}
			if (!gone) {
				g.save();
				const x = lerp(-W / 2 - 42, 0, ease(span(t, 0.2, 2)));
				g.translate(Math.round(x + Math.sin(t * 55) * speed), 17);
				car(g, t, speed);
				g.restore();
				// Sparks and speed lines.
				if (speed > 0.35)
					for (let i = 0; i < 16; i++) {
						const x = 60 - ((t * 190 + i * 41) % 124);
						const y = -12 + ((i * 29) % 30);
						line(g, i % 2 ? '#5fc8ff' : '#ffffff', 1, [x, y, x - 6 * speed, y]);
					}
				const text = `${Math.round(speed * 88)} MPH`;
				letters(g, '#ff5a3c', text, -text.length * 6 + 1, -32, 2);
			} else {
				// Two lines of fire, running off to the right.
				const run = ease(span(t, GONE, GONE + 0.5));
				for (const [y, h] of [[13, 4], [23, 6]])
					for (let x = -30; x < -30 + run * (W / 2 + 32); x += 2) {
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
