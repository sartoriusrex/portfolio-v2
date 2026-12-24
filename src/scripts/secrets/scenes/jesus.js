// heyzoos: fade to black, a golden light from above, and down he comes, gold
// halo, an Uzi in each hand. He says his line, then screams and shoots at
// everything for a second and a half.
import { noise, toast, tone } from '../fx.js';
import { cover, ease, line, oval, picture, play, poly, rect, shout, span } from './stage.js';

const SKIN = '#c98d5e';
const HAIR = '#4a2a14';

const body = () =>
	picture(120, 120, (g) => {
		// Robe, with folds, and the red sash.
		poly(g, '#e9e4d6', [-15, -12, 15, -12, 22, 58, -22, 58]);
		for (const x of [-11, -4, 5, 12]) line(g, '#c4bca6', 1, [x * 0.8, 8, x * 1.4, 57]);
		poly(g, '#a3202c', [-15, -12, -6, -12, 17, 32, 20, 58, 9, 58, 6, 34]);
		line(g, '#7b1520', 1, [-9, -11, 13, 34, 15, 57]);
		// Sleeves out to the sides, forearms up.
		for (const s of [-1, 1]) {
			poly(g, '#f6f2e8', [s * 12, -13, s * 33, 2, s * 38, 13, s * 27, 17, s * 12, 6]);
			line(g, '#c4bca6', 1, [s * 14, 5, s * 28, 15]);
			line(g, SKIN, 6, [s * 33, 7, s * 38, -8]);
		}
		// Hair behind, neck, face, beard.
		poly(g, HAIR, [-12, -40, 12, -40, 15, -10, 9, -6, -9, -6, -15, -10]);
		rect(g, SKIN, -4, -20, 9, 9);
		oval(g, SKIN, 0, -30, 9, 11);
		poly(g, HAIR, [-10, -34, -7, -43, 0, -45, 8, -43, 11, -34, 6, -39, 0, -40, -6, -39]);
		poly(g, HAIR, [-9, -28, -5, -25, 0, -26, 5, -25, 9, -28, 8, -15, 0, -8, -8, -15]);
		rect(g, '#8a4a3a', -3, -23, 7, 1);
		rect(g, '#b87a4c', 0, -31, 2, 5);
		for (const x of [-6, 3]) {
			rect(g, HAIR, x - 1, -35, 5, 1);
			rect(g, '#ffffff', x, -33, 4, 2);
			rect(g, '#2f6fb0', x + 1, -33, 2, 2);
		}
	});

/** An Uzi, muzzle up, the hand around its grip at (0, 0). */
const uzi = () =>
	picture(64, 64, (g) => {
		rect(g, '#15151c', -3, -17, 7, 20);
		rect(g, '#3a3a48', -3, -17, 2, 20);
		rect(g, '#15151c', -1, -23, 3, 6);
		rect(g, '#5a5a6c', -1, -23, 1, 6);
		// The magazine, through the grip, and the hand around it.
		rect(g, '#22222c', -1, 3, 4, 8);
		oval(g, SKIN, 0, 0, 5, 4);
	});

let art;
export function uziJesus() {
	art ??= [body(), uzi()];
	const line_ = () => toast('I am the way, motherf*ckers', 3000, '#ffe45c');
	const [LAND, FIRE, STOP, END] = [2.9, 4.9, 6.4, 8];
	return play({
		w: 120,
		h: 132,
		dur: END,
		still: 4,
		say: 'Jesus, with a golden halo and an Uzi in each hand, descends in golden light. Then he screams and shoots in all directions.',
		onStill: line_,
		draw(g, t, api) {
			const { W, H } = api;
			const out = 1 - ease(span(t, END - 0.9, END));
			cover(g, api, ease(span(t, 0, 0.8)) * out);
			// The light opens first, straight from above.
			const beam = ease(span(t, 0.6, 1.5)) * out;
			for (let i = 0; i < 5; i++) {
				g.globalAlpha = beam * 0.1;
				poly(g, i > 2 ? '#fff2a8' : '#ffc93a', [-16 + i * 3, -H / 2, 16 - i * 3, -H / 2, 58 - i * 9, H / 2, -58 + i * 9, H / 2]);
			}
			for (let i = 0; i < 24; i++) {
				g.globalAlpha = beam * 0.7;
				rect(g, '#ffe9a0', ((i * 37) % 80) - 40, ((i * 53 + t * 14) % H) - H / 2, 1, 1);
			}
			const firing = t > FIRE && t < STOP;
			const down = Math.round((1 - ease(span(t, 1.2, LAND))) * -(H / 2 + 75)) + (firing ? Math.round(Math.sin(t * 70)) : Math.round(Math.sin(t * 2)));
			g.save();
			g.translate(0, down);
			for (let i = 0; i < 16; i++) {
				const a = (i / 16) * Math.PI * 2 + t * 0.12;
				g.globalAlpha = out * 0.15;
				poly(g, '#ffd84a', [0, -28, Math.cos(a) * 90, -28 + Math.sin(a) * 90, Math.cos(a + 0.18) * 90, -28 + Math.sin(a + 0.18) * 90]);
			}
			g.globalAlpha = out * 0.35;
			oval(g, '#ffb800', 0, -31, 25 + Math.sin(t * 2) * 1.5);
			g.globalAlpha = out;
			oval(g, '#ffd23a', 0, -31, 20);
			oval(g, '#fff2a8', 0, -31, 17);
			oval(g, '#f0b400', 0, -31, 15);
			g.drawImage(art[0], -60, -60);
			if (firing) {
				oval(g, '#3a0d0d', 0, -21, 4, 4 + Math.abs(Math.sin(t * 20)));
				rect(g, '#ffffff', -2, -25, 5, 1);
			}
			g.imageSmoothingEnabled = false;
			for (const s of [-1, 1]) {
				// Both arms swing on their own, wildly.
				const a = firing ? s * (0.5 + Math.sin(t * 13 + s * 1.7) * 1.5 + Math.sin(t * 29 + s) * 0.35) : 0;
				const [x, y] = [s * 39, -8];
				g.save();
				g.translate(x, y);
				g.rotate(a);
				g.drawImage(art[1], -32, -32);
				g.restore();
				if (!firing) continue;
				const [dx, dy] = [Math.sin(a), -Math.cos(a)];
				const shot = Math.floor(t * 22 + (s > 0 ? 0.5 : 0));
				for (let i = 0; i < 3; i++) {
					const from = 30 + ((t * 420 + i * 43) % 120);
					line(g, '#ffe884', 1, [x + dx * from, y + dy * from, x + dx * (from + 9), y + dy * (from + 9)]);
				}
				// A small flash at the muzzle.
				if (shot % 2) {
					oval(g, '#ff9a2e', x + dx * 27, y + dy * 27, 4);
					oval(g, '#fff6c0', x + dx * 27, y + dy * 27, 2);
				}
				// Empty shells.
				for (let i = 0; i < 4; i++) {
					const k = (t * 1.8 + i / 4) % 1;
					rect(g, '#d9a83a', x + s * k * 16, y - 6 - k * 22 + k * k * 60, 2, 1);
				}
			}
			g.restore();
			g.globalAlpha = 1;
			// A choir, two bolts being pulled, his line, and then all hell.
			api.at(0.7, () => [262, 330, 392, 523, 659].forEach((freq, i) => tone({ freq, type: 'sine', at: i * 0.16, dur: 3.6, vol: 0.08 })));
			api.at(LAND, line_);
			api.at(FIRE - 0.45, () => [0, 0.14].forEach((s) => noise({ at: s, dur: 0.06, vol: 0.4, type: 'bandpass', freq: 2200 - s * 5000, q: 3 })));
			api.at(FIRE, () => {
				shout('Aaaaahhhhh!', { pitch: 0.7, rate: 0.6 });
				tone({ freq: 330, to: 410, type: 'sawtooth', dur: 1.4, vol: 0.1 });
				for (let i = 0; i < 27; i++) noise({ at: i * 0.055, dur: 0.045, vol: 0.32, freq: 1500 + (i % 3) * 500, to: 200 });
			});
			for (let i = 0; i < 5; i++) api.at(STOP + 0.1 + i * 0.11, () => tone({ freq: 2400 + ((i * 370) % 900), type: 'triangle', dur: 0.06, vol: 0.07 }));
		},
	});
}
