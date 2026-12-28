// What "Reset my progress" on the Critical Hit page can forget, part by part.
// Everything lives in localStorage; every access is wrapped.

const PARTS = {
	pages: ['roll.progress'],
	scores: [/\.scores$/],
	// Deus Mode comes from the secrets, so it goes with them.
	secrets: ['secrets.olympus', 'secrets.deus', 'secrets.deusCheat', 'secrets.creatures', 'secrets.prize', 'secrets.inventory', 'secrets.wish', 'secrets.shield', 'secrets.purse', 'secrets.shop', 'secrets.soda', 'secrets.goatPal', 'green-glass-terminal.progress'],
	cheats: ['secrets.cheats', 'secrets.caught'],
	knot: ['knot.tokens', 'knot.out'],
};

/** @param {string[]} parts names from PARTS */
export function forget(parts) {
	const rules = parts.flatMap((p) => PARTS[p] ?? []);
	try {
		for (const key of Object.keys(localStorage))
			if (rules.some((r) => (typeof r === 'string' ? r === key : r.test(key)))) localStorage.removeItem(key);
	} catch {}
}
