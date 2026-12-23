// epsteindidntkillhimself: an open desk drawer, a thick file, mostly black bars.
// Then somebody slams it shut.
import { noise, toast, tone } from '../fx.js';
import { cover, ease, letters, line, picture, play, poly, rect, span } from './stage.js';

/** The open file: beige folder, a thick stack, one name nobody blacked out. */
const file = () =>
	picture(116, 86, (g) => {
		poly(g, '#b98f55', [-54, -36, -30, -36, -27, -40, -6, -40, -3, -36, 54, -36, 54, 40, -54, 40]);
		rect(g, '#d9b579', -53, -35, 106, 74);
		for (let i = 7; i >= 0; i--) {
			rect(g, i % 2 ? '#d6d2c4' : '#f4f1e6', -47 + i * 0.7, -31 + i, 92, 66);
			rect(g, '#a9a490', -47 + i * 0.7, 34 + i, 92, 1);
		}
		rect(g, '#f8f5ea', -47, -31, 92, 65);
		rect(g, '#3a3a40', -42, -27, 34, 2);
		rect(g, '#3a3a40', -42, -23, 22, 1);
		// Lines of text, nearly all of them censored.
		const bars = [
			[82],
			[30, 46],
			[34],
			[0],
			[52, 24],
			[82],
			[20, 56],
			[70],
		];
		bars.forEach((row, i) => {
			const y = -18 + i * 6;
			if (!row[0]) {
				rect(g, '#0a0a0c', -42, y - 1, 20, 6);
				letters(g, '#16161c', 'TRUMP', -19, y - 2);
				rect(g, '#0a0a0c', 13, y - 1, 27, 6);
				return;
			}
			let x = -42;
			for (const w of row) {
				rect(g, '#0a0a0c', x, y, w, 4);
				x += w + 2;
				rect(g, '#77777c', x, y + 2, 3, 1);
				x += 4;
			}
		});
	});

const closed = () =>
	picture(116, 86, (g) => {
		poly(g, '#a57c45', [-54, -36, -30, -36, -27, -40, -6, -40, -3, -36, 54, -36, 54, 40, -54, 40]);
		rect(g, '#cfa86a', -53, -34, 106, 73);
		rect(g, '#e0be86', -53, -34, 106, 1);
		rect(g, '#f4f1e6', -50, 40, 101, 2);
		// The stamp, a bit crooked.
		g.save();
		g.rotate(-0.12);
		for (const [x, y, w, h] of [
			[-39, -16, 78, 2],
			[-39, 14, 78, 2],
			[-39, -16, 2, 32],
			[37, -16, 2, 32],
		])
			rect(g, '#c01818', x, y, w, h);
		letters(g, '#c01818', 'TOP', -17, -11, 1.5);
		letters(g, '#c01818', 'SECRET', -26, 2, 1.5);
		g.restore();
	});

let art;
export function papers() {
	art ??= [file(), closed()];
	const line_ = () => toast('Release the damn files!', 3400, '#ff8a8a');
	const [SLAM, SHUT, END] = [4.2, 5.8, 6.5];
	return play({
		w: 146,
		h: 124,
		dur: 10,
		still: 3,
		stillMs: 5000,
		say: 'A thick, mostly redacted file lies in an open desk drawer. One name is readable: Trump. The file slams shut, stamped Top Secret, and the drawer closes.',
		onStill: line_,
		draw(g, t, api) {
			const { W, H } = api;
			const out = 1 - ease(span(t, 9.3, 10));
			cover(g, api, ease(span(t, 0, 0.9)) * out);
			g.globalAlpha = ease(span(t, 0.9, 1.7)) * out;
			// The desk from above. The drawer slides up under it, its front last.
			const slide = span(t, SHUT, END) ** 2 * 112;
			const edge = -54;
			const jolt = t > SLAM && t < SLAM + 0.25 ? Math.sin(t * 70) * 1.5 : t > END && t < END + 0.2 ? Math.sin(t * 70) : 0;
			g.save();
			g.beginPath();
			g.rect(-W, edge, W * 2, H * 2);
			g.clip();
			g.translate(0, Math.round(jolt - slide));
			rect(g, '#3b2212', -68, -60, 136, 116);
			rect(g, '#1a0e07', -63, -60, 126, 110);
			rect(g, '#2a180c', -63, -56, 126, 105);
			g.drawImage(art[t < SLAM ? 0 : 1], -58, -45);
			// The cover on its way down.
			if (t > SLAM - 0.16 && t < SLAM) {
				const k = span(t, SLAM - 0.16, SLAM);
				poly(g, '#8a6636', [-54, -36, 54, -36, 54 + 8 * (1 - k), -36 + 76 * k, -54 - 8 * (1 - k), -36 + 76 * k]);
			}
			rect(g, '#7a4a28', -70, 50, 140, 12);
			rect(g, '#9a6238', -70, 50, 140, 2);
			rect(g, '#d8b050', -10, 55, 20, 3);
			g.restore();
			rect(g, '#5e3820', -W / 2, edge - H, W + 1, H);
			rect(g, '#8a5632', -W / 2, edge - 3, W + 1, 3);
			for (let i = 0; i < 4; i++) line(g, '#50301b', 1, [-W / 2, edge - 8 - i * 7, W / 2, edge - 9 - i * 7]);
			g.globalAlpha = 1;
			api.at(1.4, () => noise({ dur: 0.5, vol: 0.12, type: 'highpass', freq: 2500 }));
			api.at(SLAM, () => {
				noise({ dur: 0.16, vol: 0.7, freq: 1400 });
				tone({ freq: 130, to: 45, type: 'sine', dur: 0.3, vol: 0.6 });
			});
			api.at(SHUT, () => noise({ dur: 0.7, vol: 0.22, type: 'bandpass', freq: 380, q: 2 }));
			api.at(END, () => {
				tone({ freq: 90, to: 34, type: 'sine', dur: 0.4, vol: 0.7 });
				noise({ dur: 0.2, vol: 0.5, freq: 500 });
			});
			api.at(6.8, line_);
		},
	});
}
