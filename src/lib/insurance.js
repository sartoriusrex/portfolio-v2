// The insurance from Ye Olde Shoppe (issue #123): policies against things that sound impossible and
// do happen in the adventure. When one does, there is paperwork, and then a little gold in the
// purse for the store, always less than the policy cost (claim() in shop.js).

/** @type {{ id: string, name: string, text: string }[]} */
export const POLICIES = [
	{ id: 'worm', name: 'Worm insurance', text: 'Pays if you’re eaten by a worm the size of a train, in the desert or anywhere else. Not if you walked with rhythm.' },
	{ id: 'piano', name: 'Piano insurance', text: 'Pays if you have to carry a piano up a staircase for somebody.' },
	{ id: 'presidents', name: 'President insurance', text: 'Pays if you’re robbed on the road by four former presidents.' },
	{ id: 'goat', name: 'Unusual goat insurance', text: 'Pays if a goat attacks you, but only if it’s an unusual color.' },
	{ id: 'city', name: 'Flying city insurance', text: 'Pays if you fall off a city. The city has to be flying at the time.' },
	{ id: 'dragon', name: 'Second dragon insurance', text: 'Pays if you’re killed by a dragon for the second time. The first time is considered normal.' },
	{ id: 'pirates', name: 'Pirate insurance', text: 'Pays if you’re attacked by pirates. Parrots are extra.' },
];

/** Against catastrophes, and very expensive: a red helicopter, once, when nothing else is left (helicopter.js). */
export const ZURICH = { id: 'zurich', name: 'Zurich Insurance Policy' };

/** What claims() needs to know from before a choice. */
export const before = (g) => ({ scene: g.scene, fight: g.battle ? g.after?.fight : '', falls: g.falls?.length ?? 0, dragons: (g.falls ?? []).filter((f) => f.by === 'dragon').length });
/** What has just happened that somebody could have insured. @param {any} g @param {ReturnType<typeof before>} was @returns {string[]} policy ids */
export function claims(g, was) {
	const began = g.battle && !was.fight ? g.after?.fight : '';
	const fell = (g.falls?.length ?? 0) > was.falls ? g.falls.at(-1).by : '';
	return [
		fell === 'worm' && 'worm',
		was.scene === 'job' && g.job === 'piano' && ['job.won', 'job.lost'].includes(g.scene) && 'piano',
		began === 'robbers' && 'presidents',
		began === 'goat' && 'goat',
		began === 'pirates' && 'pirates',
		g.scene === 'citadel.fell' && was.scene !== 'citadel.fell' && 'city',
		fell === 'dragon' && was.dragons > 0 && 'dragon',
	].filter((x) => typeof x === 'string');
}

const FORMS = [
	'You fill in form 27B, and then form 27B/6, which says that you’ve filled in form 27B',
	'They want to see it in triplicate, with a stamp, and a second stamp that says that the first stamp is real',
	'You have to draw a sketch of what happened. They send it back, because it’s “not to scale”',
	'The clerk asks whether you could’ve avoided it by staying at home. You say yes. He writes that down for a long time',
	'They ask for two witnesses who aren’t related to you, and for a photo of the witnesses watching',
];
/** The letter. @param {{ covered: number, deductible: number, paid: number }} c */
export const letter = (id, c, n = 0) => `Your ${POLICIES.find((p) => p.id === id)?.name.toLowerCase()} from Ye Olde Shoppe covers this! ${FORMS[n % FORMS.length]}. Covered: ${c.covered} gold. Deductible: ${c.deductible} gold. That leaves ${c.paid} gold, which is in your purse at Ye Olde Shoppe now, and the policy is used up.`;
