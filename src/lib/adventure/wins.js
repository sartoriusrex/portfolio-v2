// Who has won the adventure with which class. In its own file so that the user
// directory does not have to load the whole game. See saves.js for the storage.
import { vault } from '../vault.js';

export const KEY = 'adventure.saves';
export const AT = 'adventure.at';
export const KEEP_DAYS = 90;

/** What is stored, or null when there is nothing or the 3 months are over. @returns {any} */
export function stored() {
	try {
		// Without a time (it was deleted, or changed by hand) the games themselves still count.
		const at = vault.getItem(AT);
		if (at !== null && Date.now() - Number(at) > KEEP_DAYS * 864e5) return null;
		const s = JSON.parse(vault.getItem(KEY) || 'null');
		return s && typeof s === 'object' ? s : null;
	} catch {
		return null;
	}
}
const NAMES = ['thief', 'cleric', 'wizard', 'paladin', 'bard', 'ventriloquist'];
/** @param {any} wins @returns {Record<string, number>} */
export const cleanWins = (wins) => Object.fromEntries(Object.entries(wins ?? {}).filter(([c, n]) => NAMES.includes(c) && Number(n) > 0).map(([c, n]) => [c, Number(n)]));
export const readWins = () => cleanWins(stored()?.wins);

/** The rocket badge: when somebody first flew Elon Mosk's rocket (story/dark.js). It stays when the saved game is gone. */
const ROCKET = 'adventure.rocket';
export function noteRocket() {
	try {
		if (!vault.getItem(ROCKET)) vault.setItem(ROCKET, String(Date.now()));
	} catch {}
}
export const rocketFlown = () => {
	try {
		return Boolean(Number(vault.getItem(ROCKET)));
	} catch {
		return false;
	}
};
