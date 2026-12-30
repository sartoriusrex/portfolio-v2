// The cooler under the levels (components/LevelPicker.astro): the cans from Ye Olde Shoppe, what
// each does in this game, and a button to drink it. Also the burps and the hiccups.
import { COLA_BUFF, drink, effectIn, onSodaChange, sodaNow } from '../../lib/soda.js';
import { cans, sodaById, takeCan } from '../../lib/shop.js';
import { bagSvg } from '../shop/goods-art.js';
import { siteSoundOff } from '../site-sound.js';
import { motionOff, noise, toast, tone } from '../secrets/fx.js';

const loud = (/** @type {() => void} */ play) => siteSoundOff() || play();
export const burp = () =>
	loud(() => {
		for (const [at, freq, dur] of [[0, 95, 0.5], [0.12, 70, 0.55], [0.3, 82, 0.35]]) tone({ freq, to: freq * 0.6, type: 'sawtooth', at, dur, vol: 0.3 });
		noise({ dur: 0.7, vol: 0.12, freq: 380, to: 120, q: 4 });
	});
const openCan = () =>
	loud(() => {
		noise({ dur: 0.05, vol: 0.4, type: 'highpass', freq: 3500 });
		noise({ at: 0.06, dur: 0.7, vol: 0.16, type: 'highpass', freq: 5000, to: 8000 });
		[0.85, 1.1, 1.35].forEach((at) => tone({ freq: 190, to: 420, type: 'sine', at, dur: 0.11, vol: 0.25 }));
	});
const bite = () =>
	loud(() => [0, 0.22, 0.44].forEach((at) => noise({ at, dur: 0.09, vol: 0.5, type: 'bandpass', freq: 1400, to: 500, q: 1.5 })));
const hiccup = () => loud(() => tone({ freq: 320, to: 900, type: 'triangle', dur: 0.09, vol: 0.2 }));

/** A can did the one thing it does. */
export function usedUp(buff, text) {
	if (buff === 'Big Burp') burp();
	toast(`${buff === 'Big Burp' ? 'BUUUURP. ' : ''}${text}`, 2600, '#8fe3c0');
}

/** "🥤" after a score in a list, spelled out for screen readers. */
export function canMark() {
	const span = document.createElement('span');
	span.title = 'Scored on soda';
	const icon = Object.assign(document.createElement('span'), { textContent: ' 🥤' });
	icon.setAttribute('aria-hidden', 'true');
	span.append(icon, Object.assign(document.createElement('span'), { className: 'roll-sr-only', textContent: ' (on soda)' }));
	return span;
}

/**
 * @param {string} slug
 * @param {{ playing: () => boolean, pause: () => void, resumeButton: HTMLElement, drank?: (buff: string) => void }} game
 * @param {() => string} level the level picked
 */
export function cooler(slug, game, level) {
	const box = /** @type {HTMLDetailsElement} */ (document.getElementById('roll-cooler'));
	const list = box.querySelector('ul');
	const note = box.querySelector('p');
	const el = (tag, text, className = '') => Object.assign(document.createElement(tag), { textContent: text, className });

	function fill() {
		const have = Object.entries(cans());
		const n = have.reduce((sum, [, k]) => sum + k, 0);
		box.hidden = !n;
		box.querySelector('summary').textContent = `Your ${have.some(([id]) => sodaById[id].snack) ? 'sodas and snacks' : 'sodas'} (${n})`;
		const off = level() === 'impossible';
		note.textContent = off ? 'No sodas or snacks on impossible.' : 'One can works for 3 minutes of play. A new one replaces the old one. Scores get a 🥤.';
		list.replaceChildren(
			...have.map(([id, k]) => {
				const soda = sodaById[id];
				const buff = id === 'olde-cola' ? COLA_BUFF : soda.buff;
				const effect = effectIn(slug, buff);
				const li = document.createElement('li');
				li.innerHTML = bagSvg(soda);
				const text = document.createElement('div');
				text.append(el('b', `${soda.name} ×${k}`), el('span', `${buff === COLA_BUFF || !buff ? '' : `${buff}: `}${soda.meal ? 'gives back health in the adventure, nothing here' : effect || 'does nothing in this game'}.`));
				const button = /** @type {HTMLButtonElement} */ (el('button', soda.verb ?? 'Drink'));
				button.type = 'button';
				button.setAttribute('aria-label', `${soda.verb ?? 'Drink'}: ${soda.name}`);
				button.dataset.can = id;
				button.disabled = off || !effect;
				button.addEventListener('click', () => {
					const busy = game.playing();
					if (busy) game.pause();
					if (!takeCan(id)) return fill();
					soda.verb === 'Eat' ? bite() : openCan();
					drink({ name: soda.name, buff });
					toast(`${soda.name}: ${effect}.`, 3600, '#8fe3c0');
					fill();
					game.drank?.(buff);
					if (busy) game.resumeButton.focus();
					else /** @type {HTMLElement} */ (box.hidden ? document.querySelector('#roll-levels input:checked') : (list.querySelector(`[data-can="${id}"]`) ?? box.querySelector('summary'))).focus();
				});
				li.append(text, button);
				return li;
			}),
		);
	}
	fill();
	document.getElementById('roll-levels').addEventListener('change', () => setTimeout(fill));
	document.getElementById('roll-switch').addEventListener('close', () => setTimeout(fill));
	addEventListener('storage', fill);

	// Olde Cola: a hiccup every 5 to 10 seconds of play, and the game jumps a little.
	let next = 0;
	const hic = () => {
		clearTimeout(next);
		if (sodaNow()?.buff !== COLA_BUFF) return;
		next = window.setTimeout(() => {
			if (game.playing() && 'quiet' in document.documentElement.dataset && level() !== 'impossible' && !document.hidden) {
				hiccup();
				const at = document.querySelector('[id$="-game"], #sol-table, #qh-table');
				if (!motionOff()) at?.animate({ transform: ['none', 'translate(3px, -7px)', 'translate(-2px, 3px)', 'none'] }, 260);
			}
			hic();
		}, 5000 + Math.random() * 5000);
	};
	onSodaChange(hic);
	hic();
}
