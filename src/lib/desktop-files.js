// cheats.txt and secrets.txt on the System alert desktop. Locked until the
// visitor has Deus Mode on, or has used one of the two codes that reveal things
// (blacksheepwall, iddt). The only place on the site that prints the codes.

import { foundSecrets, olympusUnlocked, SECRETS } from './achievements.js';
import { ALL_CHEATS, usedCheats } from './cheat-log.js';
import { deusActive } from './deus.js';
import { SECRET_INFO } from './secret-info.js';

export const filesUnlocked = () => deusActive() || usedCheats().some((c) => c === 'blacksheepwall' || c === 'iddt');

/** By badge name (ALL_CHEATS): what to type, what happens. @type {Record<string, [string, string]>} */
export const CHEATS = {
	konami: ['↑ ↑ ↓ ↓ ← → ← → B A', 'A fireball. (Phones: the pad in the T box.)'],
	iddqd: ['iddqd', 'It rains fire.'],
	idclip: ['idclip', 'Clipford, on and off.'],
	thereisnocowlevel: ['thereisnocowlevel', 'There really is no cow level.'],
	money: ['motherlode / showmethemoney', 'Swiss francs, falling from the sky.'],
	xyzzy: ['xyzzy', 'Nothing happens.'],
	goat: ['goat', 'You know who.'],
	boo: ['boo', 'Turn your sound down first.'],
	hesoyam: ['hesoyam', 'Health, armor and $250,000.'],
	blacksheepwall: ['blacksheepwall', 'Shows what is hidden on a page.'],
	iddt: ['iddt', 'The map of the 20 rooms. Type it twice for the secrets.'],
	howdoyouturnthison: ['howdoyouturnthison', 'A car. Vroom.'],
	deus: ['whosyourdaddy / poweroverwhelming', 'One minute of being a god.'],
	abacabb: ['abacabb', 'Finish them. Three ways.'],
	kaioken: ['kaioken', 'Over 9000.'],
	iwanttoplayagame: ['iwanttoplayagame', 'You will not want to.'],
	bullettime: ['bullettime', '15 minutes of slow motion.'],
	glurpglurp: ['glurpglurp', 'Poor hamster.'],
	terminal: ['whiterabbit / dejavu', 'The whole site, as a terminal.'],
	heyzoos: ['heyzoos', 'He is the way.'],
	iwkym: ['iwkym / iwillkillyourmother', 'She means it.'],
	ichooseyou: ['ichooseyou', 'There are seven. The last one is worth it.'],
	wedontneedroads: ['wedontneedroads', '88 miles per hour.'],
	youshallnotpass: ['youshallnotpass / youcannotpass', 'A wizard, a bridge, a demon.'],
	epsteindidntkillhimself: ['epsteindidntkillhimself', 'Top secret.'],
	oss: ['oss', 'Tap, or nap.'],
	maga: ['maga', 'Take your time. You will have to.'],
	myprecious: ['myprecious', 'It sees you. It costs a life.'],
	turtles: ['B A B A ↑ ↓ B A ← → B A', 'Four brothers, one pizza, an extra life. (Phones: the pad in the T box.)'],
	lostwoods: ['↑ ← ↓ ←', 'Leads to a room you have not found. Not where the arrow keys are taken.'],
};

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
