// "Or give him a can": the row of sodas below the Goat (goat.js), how he drinks them (loudly),
// and what he thinks of them.
import { CANS_FOR_FRIENDSHIP, favoriteSoda, goatDrinks } from '../../lib/goat-pal.js';
import { cans, sodaById, takeCan } from '../../lib/shop.js';
import { audio, motionOff, noise, tone } from '../secrets/fx.js';
import { bagSvg } from '../shop/goods-art.js';

const pick = (list) => list[Math.floor(Math.random() * list.length)];

/** A long, loud slurp: wet noise through a rising throat, chopped up by bubbles. Then a gulp. @returns {number} seconds */
function slurp() {
	const a = audio();
	const len = 1.7;
	if (!a) return len;
	const t = a.currentTime + 0.03;
	const buf = a.createBuffer(1, Math.ceil(a.sampleRate * len), a.sampleRate);
	const d = buf.getChannelData(0);
	let flap = 1;
	for (let i = 0; i < d.length; i++) {
		const s = i / a.sampleRate;
		// Bubbles: the noise opens and closes, faster and faster.
		if (i % 64 === 0) flap = 0.25 + 0.75 * Math.max(0, Math.sin(2 * Math.PI * (17 * s + 7 * s * s)) + (Math.random() - 0.5) * 0.7);
		d[i] = (Math.random() * 2 - 1) * flap;
	}
	const src = a.createBufferSource();
	src.buffer = buf;
	const out = a.createGain();
	out.gain.setValueAtTime(0.0001, t);
	out.gain.exponentialRampToValueAtTime(1.6, t + 0.12);
	out.gain.setValueAtTime(1.6, t + len - 0.25);
	out.gain.exponentialRampToValueAtTime(0.0001, t + len);
	out.connect(a.out);
	// Two bands: the wet mouth and the whistling end of it.
	for (const [from, to, q, vol] of [[420, 1500, 3, 1], [1400, 3600, 7, 1.1]]) {
		const f = a.createBiquadFilter();
		f.type = 'bandpass';
		f.Q.value = q;
		f.frequency.setValueAtTime(from, t);
		f.frequency.exponentialRampToValueAtTime(to, t + len);
		const g = a.createGain();
		g.gain.value = vol;
		src.connect(f).connect(g).connect(out);
	}
	src.start(t);
	[0.05, 0.27].forEach((at) => tone({ freq: 150, to: 330, type: 'sine', at: len + at, dur: 0.13, vol: 0.5 }));
	return len;
}
/** Shells, wrapper and all. @returns {number} seconds */
function chew() {
	[0, 0.4, 0.8, 1.2].forEach((at) => noise({ at, dur: 0.16, vol: 0.8, type: 'bandpass', freq: 1500, to: 450, q: 1.2 }));
	return 1.7;
}
/** Olde Cola comes right back out. */
function spit() {
	noise({ dur: 0.45, vol: 0.9, type: 'bandpass', freq: 900, to: 3200, q: 0.8 });
	tone({ freq: 210, to: 90, type: 'sawtooth', dur: 0.35, vol: 0.25 });
}

const CALMER = ['He slurps it all up. The flames get a little smaller.', 'Gone in one slurp. He looks a tiny bit less furious.', 'He drinks it, can and all. That helped.', 'He burps. You think that was a thank you.'];
const KEEPS = ['He’s calm now, and he’s starting to like you.', 'He slurps it slowly this time. He’s enjoying himself.', 'He makes room for you on his rock. He doesn’t have a rock. He makes room anyway.'];

/** What he lets slip about his favorite, now and then. */
function hint() {
	const fav = favoriteSoda();
	if (!fav || Math.random() < 0.35) return '';
	return pick([` He was hoping for something from ${fav.from.replace(/ \(.*|,.*/, '').replace(/^USA$/, 'the USA')}, though.`, ` He mumbles something about “${fav.flavor.split(/,| and /)[0]}”.`]);
}

/**
 * @param {HTMLElement} layer the Goat's layer
 * @param {{ calm: (rage: number, friend: boolean) => void }} goat
 * @returns {HTMLElement | null} null: no cans
 */
export function goatCans(layer, goat) {
	if (!Object.keys(cans()).length) return null;
	const box = document.createElement('div');
	box.className = 'goat-cans';
	const line = Object.assign(document.createElement('p'), { textContent: Object.keys(cans()).some((id) => sodaById[id].snack) ? 'Or give him something:' : 'Or give him a can:' });
	line.setAttribute('role', 'status');
	const row = document.createElement('div');
	row.className = 'goat-cans__row';
	box.append(line, row);
	let busy = false;

	function fill(focus = false) {
		row.replaceChildren(
			...Object.entries(cans()).map(([id, n]) => {
				const b = document.createElement('button');
				b.type = 'button';
				b.innerHTML = bagSvg(sodaById[id]);
				b.append(`${sodaById[id].name} ×${n}`);
				b.setAttribute('aria-label', `Give him: ${sodaById[id].name}. You have ${n}`);
				b.addEventListener('click', () => give(id));
				return b;
			}),
		);
		if (focus) /** @type {HTMLElement} */ (row.querySelector('button') ?? layer.querySelector('.goat-die')).focus({ preventScroll: true });
	}

	/** @param {string} id */
	function give(id) {
		if (busy || !takeCan(id)) return;
		busy = true;
		row.setAttribute('aria-busy', 'true');
		const cola = id === 'olde-cola';
		// It counts right away, even if somebody leaves in the middle of the slurp.
		const now = cola ? null : goatDrinks(id);
		const food = sodaById[id].verb === 'Eat';
		const seconds = cola ? 0.7 : food ? chew() : slurp();
		if (cola) setTimeout(spit, 350);
		line.textContent = cola ? 'He takes a sip...' : food ? 'CRUNCH. CRUNCH. CRUNCH.' : 'SLUUUUUURP';
		const can = document.createElement('div');
		can.className = 'goat-sip';
		can.innerHTML = bagSvg(sodaById[id]);
		layer.querySelector('.goat-head').append(can);
		if (!motionOff()) {
			can.animate([{ transform: 'translate(-50%, 9em)', opacity: 0 }, { transform: 'translate(-50%, 0) rotate(0)', opacity: 1, offset: 0.2 }, { transform: 'translate(-50%, -0.6em) rotate(155deg)', offset: 0.45 }, { transform: 'translate(-50%, -0.6em) rotate(165deg)', opacity: 1 }], { duration: seconds * 1000 });
			if (cola) setTimeout(() => can.animate({ transform: ['translate(-50%, 0) rotate(160deg)', 'translate(260%, 12em) rotate(900deg)'], opacity: [1, 0] }, { duration: 500, fill: 'forwards' }), 700);
		}
		setTimeout(
			() => {
				can.remove();
				busy = false;
				row.removeAttribute('aria-busy');
				if (!layer.isConnected) return;
				if (!now) line.textContent = 'He spits it out. All of it. On you. That one didn’t count.';
				else {
					goat.calm(now.rage, now.friend);
					if (now.friend) {
						line.textContent = 'The Goat is your friend now. He’ll never scream at you again.';
						row.remove();
						/** @type {HTMLElement} */ (layer.querySelector('.goat-die')).focus({ preventScroll: true });
						return;
					}
					const left = CANS_FOR_FRIENDSHIP - now.kept;
					const mood = now.rage ? pick(CALMER) : now.kept ? `${pick(KEEPS)} ${left} more and you’re friends.` : 'The flames go out. He’s calm. And still thirsty.';
					line.textContent = now.treat ? `Peanuts AND tangerines. He eats the bag, too. ${now.rage ? 'It counts double.' : mood}` : now.favorite ? `His eyes go wide. That’s it. THAT’S HIS SODA. ${now.rage ? 'It counts double.' : mood}` : mood + hint();
				}
				fill(true);
				if (!row.childElementCount) line.textContent += ' That was the last thing in your bag.';
			},
			seconds * 1000 + (cola ? 550 : 450),
		);
	}
	fill();
	return box;
}
