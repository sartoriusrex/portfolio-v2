// ichooseyou: one of six pocket-sized creatures (from the open-source game
// Tuxemon) fades in
// and makes its noise. The ones not met yet come first. After all six, the next
// one is the seventh: it floats, says nothing, and gives 15 minutes of
// invulnerability (src/lib/shield.js). Then the collection starts over.
// Remembered in localStorage "secrets.creatures" (a list of ids).

import { vault } from '../../../lib/vault.js';
import { startShield } from '../../../lib/shield.js';
import { noise, sprite, toast, tone } from '../fx.js';
import { cover, ease, line, oval, play, rect, shout, span } from './stage.js';
import * as ART from './tuxemon.js';

const KEY = 'secrets.creatures';

const snore = () => {
	noise({ dur: 1.1, vol: 0.4, type: 'bandpass', freq: 130, to: 300, q: 5 });
	noise({ at: 1.25, dur: 0.9, vol: 0.14, type: 'bandpass', freq: 900, to: 450, q: 3 });
};
const roar = () => {
	tone({ freq: 120, to: 48, type: 'sawtooth', dur: 1.9, vol: 0.35 });
	tone({ freq: 83, to: 39, type: 'square', dur: 1.9, vol: 0.2 });
	noise({ dur: 1.9, vol: 0.6, freq: 1100, to: 260, q: 3 });
};
const thunder = () => {
	noise({ dur: 0.18, vol: 0.6, type: 'highpass', freq: 1600 });
	noise({ at: 0.12, dur: 2.2, vol: 0.7, freq: 420, to: 60 });
};
const bubbles = () => {
	for (let i = 0; i < 7; i++) {
		const freq = 380 + Math.random() * 500;
		tone({ freq, to: freq * 2.1, type: 'sine', at: i * 0.13 + Math.random() * 0.06, dur: 0.07, vol: 0.2 });
	}
};
const zap = () => {
	for (let i = 0; i < 4; i++) noise({ at: i * 0.07, dur: 0.04, vol: 0.3, type: 'highpass', freq: 3000 });
	shout('Zippa! Zippa!', { pitch: 2, rate: 1.4 });
};

// Drawn by the people behind Tuxemon, an open-source game; the snores, sparks,
// fire and lightning are ours. Sprites are 64 x 64 and face left.
const pics = {};
/** The sprite with its middle at (x, y), stretched a little if asked. */
function pic(g, id, x = 0, y = 0, sx = 1, sy = 1) {
	const p = (pics[id] ??= sprite(...ART[id]));
	const [w, h] = [Math.round(64 * sx), Math.round(p.height * sy)];
	g.imageSmoothingEnabled = false;
	// Feet stay where they are.
	g.drawImage(p, Math.round(x - w / 2), Math.round(y + 32 - h), w, h);
}

const CREATURES = [
	{
		id: 'konuit',
		by: 'Catch Challenger, CC BY-SA 3.0',
		say: 'Konuit, a black and white koala holding on to a branch, snores.',
		glow: '#5d7fa8',
		sounds: [[0.6, snore], [3, snore]],
		draw(g, t) {
			const b = Math.sin(t * 2.6);
			pic(g, 'konuit', 0, 0, 1 + b * 0.02, 1 + b * 0.03);
			// Fast asleep: lids over its eyes.
			const y = 32 - 43 * (1 + b * 0.03);
			for (const x of [-4.5, 9]) {
				oval(g, '#68666a', x, y, 4, 3);
				line(g, '#000000', 1, [x - 3, y, x, y + 2, x + 3, y]);
			}
			for (let i = 0; i < 3; i++) {
				const k = (t * 0.35 + i / 3) % 1;
				const [x, y, z] = [24 + k * 14 + Math.sin(k * 8) * 2, -18 - k * 20, 2 + k * 4];
				line(g, '#cfe4ff', 1, [x, y, x + z, y, x, y + z, x + z, y + z]);
			}
		},
	},
	{
		id: 'devidra',
		by: 'Georg Eckert and HippasusTwo, CC BY-SA 3.0',
		say: 'Devidra, an orange dragon with a flame-red crest, breathes fire.',
		glow: '#b5502a',
		sounds: [[0.9, roar], [3.4, roar]],
		draw(g, t) {
			const hot = (t > 0.9 && t < 2.8) || (t > 3.4 && t < 5.2);
			const x = 12 + (hot ? Math.round(Math.sin(t * 40)) : 0);
			pic(g, 'devidra', x, 0, 1, 1 + Math.sin(t * 3) * 0.02);
			if (hot)
				for (let i = 0; i < 46; i++) {
					const k = (i / 46 + t * 1.7) % 1;
					const c = k < 0.3 ? '#fff6c0' : k < 0.6 ? '#ffc22e' : k < 0.85 ? '#ff7a1c' : '#c22e1a';
					oval(g, c, x - 22 - k * 30, -9 + k * 8 + Math.sin(i * 7.3 + t * 9) * (1 + k * 9), 1 + k * 3);
				}
		},
	},
	{
		id: 'joulraton',
		by: 'Spalding004, CC BY 4.0',
		say: 'Joulraton, a brown mouse with yellow ears and a tail like a lightning bolt, jumps up and down and sparks.',
		glow: '#c9a52e',
		sounds: [[0.7, zap], [3.2, zap]],
		draw(g, t) {
			const hop = Math.abs(Math.sin(t * 5));
			g.globalAlpha *= 0.4;
			oval(g, '#000000', 0, 29, 17 - hop * 7, 2);
			g.globalAlpha /= 0.4;
			pic(g, 'joulraton', 0, -hop * 18, 1, hop < 0.15 ? 0.92 : 1);
			for (let i = 0; i < 4; i++) {
				if (Math.floor(t * 9 + i * 1.7) % 3) continue;
				const a = i * 1.57 + 0.6 + Math.floor(t * 3);
				const p = [];
				for (let k = 0; k < 5; k++) p.push(Math.cos(a) * (24 + k * 4) + (k % 2 ? 3 : -3) * Math.sin(a), 6 - hop * 18 + Math.sin(a) * (18 + k * 4) + (k % 2 ? 3 : -3) * Math.cos(a));
				line(g, i % 2 ? '#fff9a8' : '#ffe23a', 1, p);
			}
		},
	},
	{
		id: 'possessun',
		by: 'Spalding004, CC BY-SA 4.0',
		say: 'Possessun, a ghost in a purple cloak with nothing but red eyes inside, floats closer. Boo!',
		glow: '#8a4fc0',
		sounds: [[1.6, () => shout('Boo!', { pitch: 0.3, rate: 0.7 })], [1.7, () => tone({ freq: 520, to: 180, type: 'sine', dur: 0.9, vol: 0.12 })]],
		draw(g, t) {
			const near = 0.75 + ease(span(t, 0.6, 1.7)) * 0.5;
			g.globalAlpha *= 0.82 + Math.sin(t * 4) * 0.1;
			pic(g, 'possessun', Math.sin(t * 1.3) * 9, 2 + near * 4 + Math.sin(t * 2.1) * 4, near, near);
		},
	},
	{
		id: 'spycozeus',
		by: 'Catch Challenger, CC BY-SA 4.0',
		say: 'Spycozeus, a small green four-legged creature with purple spots, takes tiny steps.',
		glow: '#4f9a4a',
		sounds: [[0.5, bubbles], [1.8, bubbles], [3.1, bubbles], [4.4, bubbles]],
		draw(g, t) {
			pic(g, 'spycozeus', 18 - t * 6, -Math.abs(Math.sin(t * 9)) * 2);
			for (let i = 0; i < 5; i++) {
				const k = (t * 0.5 + i / 5) % 1;
				line(g, '#bfeaff', 1, [-14 - t * 6 + Math.sin(i * 5 + t) * 4, 4 - k * 36, -13 - t * 6 + Math.sin(i * 5 + t) * 4, 3 - k * 36]);
			}
		},
	},
	{
		id: 'elowind',
		by: 'Catch Challenger, CC BY-SA 3.0',
		say: 'Elowind, a pale yellow bird of prey, beats its wings. Thunder.',
		glow: '#6a6fb8',
		sounds: [[0.8, thunder], [3.3, thunder]],
		draw(g, t) {
			const f = Math.sin(t * 9);
			const strike = [0.8, 3.3].some((s) => t > s && t < s + 0.4);
			for (let i = -2; i <= 2; i++) oval(g, '#353a50', i * 14, -36 + (i % 2) * 3, 13, 6);
			pic(g, 'elowind', 0, 4 - f * 4, 1 - f * 0.05, 1 + f * 0.09);
			if (strike) for (const s of [-1, 1]) line(g, '#fff9a8', 2, [s * 27, -30, s * 22, -14, s * 30, -10, s * 23, 8, s * 31, 12, s * 25, 34]);
		},
	},
];

const LAST = {
	id: 'altie',
	by: 'Hugop, CC BY-SA 3.0',
	say: 'The seventh creature: Altie, small and pale blue, with long ears and closed eyes. It floats and says nothing. For 15 minutes, nothing can hurt you.',
	glow: '#7f8fe0',
	sounds: [],
	dur: 8,
	draw(g, t) {
		const y = Math.sin(t * 1.5) * 5;
		// The bubble it came in.
		for (let i = 0; i < 40; i++) {
			const a = (i / 40) * Math.PI * 2 + t * 0.3;
			rect(g, i % 5 ? '#9fb0ff' : '#ffffff', Math.cos(a) * 41, y + Math.sin(a) * 41);
		}
		pic(g, 'altie', 0, y);
	},
};

function met() {
	try {
		const v = JSON.parse(vault.getItem(KEY) || '[]');
		return CREATURES.map((c) => c.id).filter((id) => Array.isArray(v) && v.includes(id));
	} catch {
		return [];
	}
}
function save(list) {
	try {
		vault.setItem(KEY, JSON.stringify(list));
	} catch {}
}

export function chooseYou() {
	const seen = met();
	const rest = CREATURES.filter((c) => !seen.includes(c.id));
	const c = rest.length ? rest[Math.floor(Math.random() * rest.length)] : LAST;
	const dur = c.dur ?? 6;
	const started = play({
		w: 100,
		h: 96,
		dur,
		still: 1.8,
		stillMs: 4500,
		say: c.say,
		credit: `${c.id[0].toUpperCase()}${c.id.slice(1)}: from Tuxemon, by ${c.by}. More: /credits.txt`,
		onStill: () => c.sounds[0]?.[1](),
		draw(g, t, api) {
			const a = Math.min(ease(span(t, 0, 0.8)), 1 - ease(span(t, dur - 0.8, dur)));
			cover(g, api, 0.9 * a, '5,5,12');
			g.globalAlpha = a * 0.16;
			for (let i = 1; i < 4; i++) oval(g, c.glow, 0, 0, i * 20, i * 17);
			g.globalAlpha = a;
			g.save();
			c.draw(g, t);
			g.restore();
			g.globalAlpha = 1;
			for (const [when, fn] of c.sounds) api.at(when, fn);
		},
	});
	if (!started) return false;
	save(c === LAST ? [] : [...seen, c.id]);
	if (c === LAST) {
		startShield();
		toast('Nothing can hurt you for 15 minutes.', 5000, '#ff9be8');
	}
	return true;
}
