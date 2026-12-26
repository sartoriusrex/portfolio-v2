// cheats.txt and secrets.txt on the System alert desktop. Locked until the
// visitor has Deus Mode on, or has used one of the two codes that reveal things
// (blacksheepwall, iddt). Besides the prize for winning the adventure (user-directory.astro), the only place
// on the site that prints all the codes.

import { foundSecrets, olympusUnlocked, SECRETS } from './achievements.js';
import { ALL_CHEATS, usedCheats } from './cheat-log.js';
import { CHEATS } from './cheat-info.js';
import { deusActive } from './deus.js';
import { SECRET_INFO } from './secret-info.js';

export const filesUnlocked = () => deusActive() || usedCheats().some((c) => c === 'blacksheepwall' || c === 'iddt');

const row = (done, title, note = '') => `[${done ? 'x' : ' '}] ${title}${note ? `\n    ${note}` : ''}`;

export function cheatsFile() {
	const used = usedCheats();
	// Nothing on the site gives the gods away before they are earned.
	const godsKnown = deusActive() || olympusUnlocked() || used.includes('deus');
	const rows = ALL_CHEATS.map((name) => {
		if (name === 'deus' && !godsKnown) return row(false, '(somebody spilled coffee on this line)');
		const [code, what] = CHEATS[name] ?? [name, ''];
		return row(used.includes(name), code, what);
	});
	return `MY CHEATS. DO NOT READ.\nType them anywhere on this site.\n${used.length} of ${ALL_CHEATS.length} used so far.\n\n${rows.join('\n')}`;
}

export function secretsFile() {
	const found = new Set(foundSecrets());
	const rows = SECRETS.map((id) => row(found.has(id), SECRET_INFO[id] ?? id));
	return `MY SECRETS. DEFINITELY DO NOT READ.\n${SECRETS.filter((id) => found.has(id)).length} of ${SECRETS.length} found so far.\n\n${rows.join('\n')}`;
}
