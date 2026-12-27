// What the visitor carries around, kept only in this browser (localStorage
// "secrets.inventory": a list of ids from ITEMS; every access is wrapped).
// "Reset my progress" forgets it together with the secrets (reset.js).
//
//   needle   the giant hypodermic needle from the Nyquist page. Used up by the
//            VX gas on the same page (gas.js).
//   d20      the golden d20, won on the home page's arcade (d20.js). Kept for good.

const KEY = 'secrets.inventory';

/** Every item, and what the Critical Hit page calls it. @type {Record<string, string>} */
export const ITEMS = { needle: 'Giant hypodermic needle', d20: 'Golden d20' };

// With storage blocked, things last until the page is left.
let pockets = [];

/** The ids of everything carried. @returns {string[]} */
export function inventory() {
	try {
		const v = JSON.parse(localStorage.getItem(KEY) || '[]');
		return Array.isArray(v) ? Object.keys(ITEMS).filter((id) => v.includes(id)) : [];
	} catch {
		return pockets;
	}
}

function write(ids) {
	pockets = ids;
	try {
		if (ids.length) localStorage.setItem(KEY, JSON.stringify(ids));
		else localStorage.removeItem(KEY);
	} catch {}
}

export const carries = (id) => inventory().includes(id);

export function pickUp(id) {
	write([...new Set([...inventory(), id])]);
}

/** Uses an item up, if it is there. @returns {boolean} true if it was */
export function useUp(id) {
	if (!carries(id)) return false;
	write(inventory().filter((x) => x !== id));
	return true;
}
