// heyzoos: fade to black, and there he is, gold halo, an Uzi in each hand.
import { noise, toast, tone } from '../fx.js';
import { cover, ease, line, oval, picture, play, poly, rect, span } from './stage.js';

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

/** An Uzi, muzzle up, the hand around its grip. */
function uzi(g, x, y, s) {
	rect(g, '#15151c', x - 3, y - 17, 7, 20);
	rect(g, '#3a3a48', x - 3, y - 17, 2, 20);
	rect(g, '#15151c', x - 1, y - 23, 3, 6);
	rect(g, '#5a5a6c', x - 1, y - 23, 1, 6);
	// The magazine, through the grip, and the hand around it.
	rect(g, '#22222c', x - 1, y + 3, 4, 8);
	oval(g, SKIN, x - s, y, 5, 4);
}

let art;
export function uziJesus() {
	art ??= body();
	const line_ = () => toast('I am the way, motherfuckers', 3600, '#ffe45c');
	return play({
		w: 112,
		h: 128,
		dur: 7,
		still: 3.5,
		say: 'Jesus, with a golden halo and an Uzi in each hand.',
		onStill: line_,
		draw(g, t, api) {
			const out = 1 - ease(span(t, 6, 7));
			cover(g, api, ease(span(t, 0, 1)) * out);
			const k = ease(span(t, 1, 2.2)) * out;
			// Light rays, then the halo.
			for (let i = 0; i < 16; i++) {
				const a = (i / 16) * Math.PI * 2 + t * 0.12;
				g.globalAlpha = k * 0.16;
				poly(g, '#ffd84a', [0, -28, Math.cos(a) * 90, -28 + Math.sin(a) * 90, Math.cos(a + 0.18) * 90, -28 + Math.sin(a + 0.18) * 90]);
			}
			g.globalAlpha = k * 0.35;
			oval(g, '#ffb800', 0, -31, 25 + Math.sin(t * 2) * 1.5);
			g.globalAlpha = k;
			oval(g, '#ffd23a', 0, -31, 20);
			oval(g, '#fff2a8', 0, -31, 17);
			oval(g, '#f0b400', 0, -31, 15);
			g.drawImage(art, -60, -60);
			const up = 6 * (1 - ease(span(t, 2, 2.5)));
			uzi(g, -39, -8 + up, -1);
			uzi(g, 39, -8 + up, 1);
			g.globalAlpha = 1;
			// A choir, then two bolts being pulled.
			api.at(1, () => [262, 330, 392, 523].forEach((freq, i) => tone({ freq, type: 'sine', at: i * 0.12, dur: 4, vol: 0.09 })));
			api.at(2.3, () => [0, 0.14].forEach((s) => noise({ at: s, dur: 0.06, vol: 0.4, type: 'bandpass', freq: 2200 - s * 5000, q: 3 })));
			api.at(2.6, line_);
		},
	});
}
