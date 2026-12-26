// Ways through The Digital Knot, worked out from the map. For the exit page, the admin map
// and scripts/check-knot.mjs; the game itself does not load this file.
import { SCENES, START, FRONT, OUT, EXIT } from './scenes.js';

/** @typedef {[scene: string, object: number]} Step a scene, and which of its objects to click */

/**
 * The shortest walk from the first scene to the exit, by breadth-first search.
 * @param {boolean} everything true: only through a level's last door once all its scenes were seen
 * @returns {Step[]} empty when there is none
 */
function walk(everything) {
	const levels = {};
	for (const id of Object.keys(SCENES)) (levels[parseInt(id, 10)] ??= []).push(id);
	const first = { id: START, seen: START, /** @type {any} */ from: null, k: -1 };
	const queue = [first], known = new Set([`${START}|${START}`]);
	for (const at of queue) {
		const level = parseInt(at.id, 10);
		const full = !everything || at.seen.split(' ').length === levels[level].length;
		for (const [k, [, to]] of SCENES[at.id].things.entries()) {
			if (to === FRONT || to === OUT) continue;
			if (to === EXIT) {
				if (!full) continue;
				/** @type {Step[]} */
				const steps = [[at.id, k]];
				for (let s = at; s.from; s = s.from) steps.unshift([s.from.id, s.k]);
				return steps;
			}
			const same = parseInt(to, 10) === level;
			// Seeing everything: finish a level, then never go back to it.
			if (everything && !same && (!full || parseInt(to, 10) < level)) continue;
			const seen = !everything ? '' : same ? [...new Set([...at.seen.split(' '), to])].sort().join(' ') : to;
			const key = `${to}|${seen}`;
			if (known.has(key)) continue;
			known.add(key);
			queue.push({ id: to, seen, from: at, k });
		}
	}
	return [];
}

export const fastest = () => walk(false);
export const everyScene = () => walk(true);
