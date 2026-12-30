// The four difficulty levels, shared by all games: the picker above the game
// (src/components/LevelPicker.astro), the level tag in the score lists, and the
// switch that turns every kind of help off on impossible.
// The last level picked is remembered per game in localStorage "<slug>.level".
// Scores carry { level }; scores from before there were levels count as medium.
import { deusActive, onDeusChange } from '../../lib/deus.js';
import { invulnerable, onShieldChange, shieldActive } from '../../lib/shield.js';
import { hasExtraLife, lifeLost, takeExtraLife } from '../../lib/lives.js';
import { bulletTimeActive, onBulletTimeChange } from '../../lib/bullet-time.js';
import { hasPaddle } from '../../lib/balls.js';
import { sodaHelp } from '../../lib/soda.js';
import { cooler, usedUp } from './drinks.js';
import { holdQuiet, releaseQuiet, toast } from '../secrets/fx.js';
import { bailOut } from '../secrets/helicopter.js';

export const LEVELS = ['easy', 'medium', 'hard', 'impossible'];
export const LEVEL_NAMES = { easy: 'Easy', medium: 'Medium', hard: 'Hard', impossible: 'Impossible' };
const COLORS = { easy: '#09FBD3', medium: '#7A8CFF', hard: '#FF9500', impossible: '#FF6B6B' };

/** When impossible stops being fair, in seconds. */
export const DOOM_AT = 60;

/** @param {{ level?: string }} e a score */
export const levelOf = (e) => (LEVELS.includes(e.level) ? e.level : 'medium');

/**
 * The picker. A level is for a whole game: picking another one halfway pauses the
 * game and asks first, and yes means a new game.
 * @param {string} slug
 * @param {(level: string) => void} onChange another level, with no game going on
 * @param {{ playing: () => boolean, pause: () => void, restart: () => void, resumeButton: HTMLElement, drank?: (buff: string) => void }} game
 *   restart() must read picker.level; drank(): a can was opened
 */
export function levelPicker(slug, onChange, game) {
	const box = /** @type {HTMLFieldSetElement} */ (document.getElementById('roll-levels'));
	const note = document.getElementById('roll-level-note');
	const dialog = /** @type {HTMLDialogElement} */ (document.getElementById('roll-switch'));
	const inputs = /** @type {HTMLInputElement[]} */ ([...box.querySelectorAll('input')]);
	const key = `${slug}.level`;
	let level = 'medium';
	let wanted = level;
	const check = () => {
		for (const i of inputs) i.checked = i.value === level;
		note.textContent = inputs.find((i) => i.checked).dataset.note;
	};
	const set = (l) => {
		level = l;
		check();
		try {
			localStorage.setItem(key, l);
		} catch {}
	};
	try {
		const saved = localStorage.getItem(key);
		if (LEVELS.includes(saved)) level = saved;
	} catch {}
	check();
	box.addEventListener('change', (e) => {
		wanted = /** @type {HTMLInputElement} */ (e.target).value;
		if (!game.playing()) {
			set(wanted);
			onChange(level);
			return;
		}
		check(); // the old level stays until the answer
		game.pause();
		document.getElementById('roll-switch-text').textContent = `Switching to ${LEVEL_NAMES[wanted]} starts a new game. Your ${LEVEL_NAMES[level]} game ends here.`;
		dialog.returnValue = '';
		holdQuiet('level-switch');
		dialog.showModal();
	});
	// The game behind it must not see these keys (Esc, Enter, P).
	dialog.addEventListener('keydown', (e) => e.stopPropagation());
	dialog.addEventListener('close', () => {
		releaseQuiet('level-switch');
		if (dialog.returnValue === 'yes') {
			set(wanted);
			game.restart();
		} else game.resumeButton.focus();
	});
	cooler(slug, game, () => level);
	return {
		get level() {
			return level;
		},
	};
}

/** The last life is gone: the mushroom's spare life, or else the red helicopter (the Zurich Insurance Policy). It says so on screen. */
function spared() {
	if (!takeExtraLife()) return bailOut();
	toast('Extra life! The mushroom saves you.', 2600, '#39ff14');
	return true;
}

/**
 * Deus Mode, the shield, Bullet Time, spare lives and sodas, as this game may use them:
 * none of it works on impossible.
 * @param {() => string} level the level being played
 * @param {string} slug
 */
export function helpFor(level, slug) {
	const ok = () => level() !== 'impossible';
	const when = (sub) => (cb) => sub((on) => ok() && cb(on));
	return {
		soda: sodaHelp(ok, usedUp, slug),
		deusActive: () => ok() && deusActive(),
		invulnerable: () => ok() && invulnerable(),
		shieldActive: () => ok() && shieldActive(),
		bulletTimeActive: () => ok() && bulletTimeActive(),
		goldenPaddle: () => ok() && hasPaddle(),
		hasExtraLife: () => ok() && hasExtraLife(),
		takeExtraLife: () => ok() && spared(),
		/** For the games without lives: only the helicopter. */
		bailOut: () => ok() && bailOut(),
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
