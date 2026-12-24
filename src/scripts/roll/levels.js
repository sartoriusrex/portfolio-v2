// The four difficulty levels, shared by all 7 games: the picker above the game
// (src/components/LevelPicker.astro), the level tag in the score lists, and the
// switch that turns every kind of help off on impossible.
// The last level picked is remembered per game in localStorage "<slug>.level".
// Scores carry { level }; scores from before there were levels count as medium.
import { deusActive, onDeusChange } from '../../lib/deus.js';
import { invulnerable, onShieldChange, shieldActive } from '../../lib/shield.js';
import { hasExtraLife, lifeLost, takeExtraLife } from '../../lib/lives.js';
import { bulletTimeActive, onBulletTimeChange } from '../../lib/bullet-time.js';

export const LEVELS = ['easy', 'medium', 'hard', 'impossible'];
export const LEVEL_NAMES = { easy: 'Easy', medium: 'Medium', hard: 'Hard', impossible: 'Impossible' };
const COLORS = { easy: '#09FBD3', medium: '#7A8CFF', hard: '#FF9500', impossible: '#FF6B6B' };

/** When impossible stops being fair, in seconds. */
export const DOOM_AT = 60;

/** @param {{ level?: string }} e a score */
export const levelOf = (e) => (LEVELS.includes(e.level) ? e.level : 'medium');

/**
 * The picker. lock(true) while a game is on: a level is for a whole game.
 * @param {string} slug @param {(level: string) => void} [onChange]
 */
export function levelPicker(slug, onChange = () => {}) {
	const box = /** @type {HTMLFieldSetElement} */ (document.getElementById('roll-levels'));
	const note = document.getElementById('roll-level-note');
	const inputs = /** @type {HTMLInputElement[]} */ ([...box.querySelectorAll('input')]);
	const key = `${slug}.level`;
	const current = () => inputs.find((i) => i.checked) ?? inputs[1];
	const describe = () => (note.textContent = current().dataset.note);
	try {
		const saved = localStorage.getItem(key);
		for (const i of inputs) i.checked = i.value === (LEVELS.includes(saved) ? saved : 'medium');
	} catch {}
	describe();
	box.addEventListener('change', () => {
		describe();
		try {
			localStorage.setItem(key, current().value);
		} catch {}
		onChange(current().value);
	});
	return {
		get level() {
			return current().value;
		},
		/** @param {boolean} on */
		lock(on) {
			box.disabled = on;
		},
	};
}

/**
 * Deus Mode, the shield, Bullet Time and spare lives, as this game may use them:
 * none of it works on impossible.
 * @param {() => string} level the level being played
 */
export function helpFor(level) {
	const ok = () => level() !== 'impossible';
	const when = (sub) => (cb) => sub((on) => ok() && cb(on));
	return {
		deusActive: () => ok() && deusActive(),
		invulnerable: () => ok() && invulnerable(),
		shieldActive: () => ok() && shieldActive(),
		bulletTimeActive: () => ok() && bulletTimeActive(),
		hasExtraLife: () => ok() && hasExtraLife(),
		takeExtraLife: () => ok() && takeExtraLife(),
		lifeLost: () => ok() && lifeLost(),
		onDeusChange: when(onDeusChange),
		onShieldChange: when(onShieldChange),
		onBulletTimeChange: when(onBulletTimeChange),
	};
}

// ---------- scores ----------

/** Keeps the best `n` of every level from a sorted list, so easy scores don't push hard ones out. */
export function keepPerLevel(list, n) {
	const seen = {};
	return list.filter((e) => (seen[levelOf(e)] = (seen[levelOf(e)] ?? 0) + 1) <= n);
}

/** The best score on one level, from a sorted list, or null. */
export const bestOn = (list, level) => list.find((e) => levelOf(e) === level) ?? null;

/** The `n` scores to show: the best of each level played is always one of them. */
export function toShow(list, n) {
	const must = new Set(LEVELS.map((l) => bestOn(list, l)).filter(Boolean));
	let room = n - must.size;
	return list.filter((e) => must.has(e) || room-- > 0);
}

/** " Hard" after a score in a list. */
export function levelMark(e) {
	const l = levelOf(e);
	const span = document.createElement('span');
	span.textContent = ` [${LEVEL_NAMES[l]}]`;
	span.style.color = COLORS[l];
	return span;
}
