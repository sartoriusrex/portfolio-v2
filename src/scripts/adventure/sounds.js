// The adventure's sounds (issue #77). Off until the player turns them on; the
// choice is kept with the saved games.
import { noise, tone } from '../secrets/fx.js';

const dice = () => [0, 0.07, 0.13, 0.21, 0.32].forEach((at, i) => noise({ at, dur: 0.035, vol: 0.22 - i * 0.02, type: 'bandpass', freq: 2100 + (i % 2) * 900, q: 3 }));
const hit = (at = 0) => {
	noise({ at, dur: 0.12, vol: 0.3, type: 'lowpass', freq: 900, to: 120 });
	tone({ at, freq: 150, to: 60, type: 'triangle', dur: 0.12, vol: 0.2 });
};
const ouch = (at = 0) => tone({ at, freq: 200, to: 85, type: 'sawtooth', dur: 0.2, vol: 0.1 });
/** Wah, wah, wah, waaah. */
const trombone = (at = 0) => [[233, 0, 0.26], [220, 0.3, 0.26], [208, 0.6, 0.26], [196, 0.9, 0.9]].forEach(([freq, when, dur]) => tone({ at: at + when, freq, to: freq * 0.94, type: 'sawtooth', dur, vol: 0.1 }));
const fanfare = (at = 0) => [523, 659, 784, 1047].forEach((freq, i) => tone({ at: at + i * 0.09, freq, type: 'square', dur: i === 3 ? 0.35 : 0.1, vol: 0.06 }));

/** What to compare before and after a choice. */
export const hearing = (g) => ({ us: g.battle?.us.reduce((n, x) => n + (x.player ? x.hp : 0), 0), them: g.battle?.them.reduce((n, x) => n + x.hp, 0), level: g.hero.level });
/** Plays what has just happened. @param {any} g @param {ReturnType<typeof hearing>} was */
export function play(g, was) {
	const now = hearing(g);
	if (g.rolled) {
		dice();
		if (g.rolled === 1) return trombone(0.45);
		if (g.rolled === 20) return fanfare(0.45);
	}
	if (was.them !== undefined && now.them !== undefined) {
		if (now.them < was.them) hit();
		if (now.us < was.us) ouch(0.18);
	}
	if (g.battle?.over === 'lost') trombone(0.5);
	else if (g.battle?.over === 'won' || now.level > was.level) fanfare(0.4);
}
export const hello = () => (dice(), fanfare(0.45));
