// Time. Every quest has a clock, and so has a parcel: whoever is fast gets more,
// whoever takes too long gets less, and where somebody is in danger, nothing.
// Only data and arithmetic in here: game.js starts the clocks (begin), moves them
// (pass) and pays (reward). The journal shows them.
//
// All times are in hours since the quest began:
//   quick   up to here the reward is 25% bigger
//   slow    from quick to here it shrinks, down to 40%
//   late    from here on there is nothing left to win (missing: never)
//   danger  what the journal says is at stake, if there is a "late"
//   from    who pays, for the line above the gold
//   news    what you hear on the way, and after how many hours
//   with    runs together with this quest

/** @type {Record<string, { quick: number, slow: number, late?: number, danger?: string, from: string, with?: string, news: [number, string][] }>} */
export const CLOCKS = {
	fire: { quick: 3, slow: 24, late: 72, danger: 'before the old town has burned down', from: 'The mayor of Port Nakatomi pays everybody who helped with the fire.', news: [
		[6, 'News from Port Nakatomi: the fire has reached another street. They need every pair of hands.'],
		[36, 'News from Port Nakatomi: half of the old town is gone. If nobody helps soon, there’ll be nothing left to save.'],
		[72, 'News from Port Nakatomi: the old town has burned down. You’re too late to save it.'],
	] },
	donut: { quick: 24, slow: 120, from: 'The innkeeper pays you for finding Donut.', news: [[48, 'News from Port Nakatomi: there are rats in the bakery now, and Donut is still missing.']] },
	miri: { quick: 120, slow: 360, from: 'The village has collected money for whoever ends the bites.', news: [[120, 'News from Stars Hollow: people are still getting bitten every night, and the first families are packing.']] },
	wedding: { quick: 24, slow: 120, from: 'Prince Mastro pays his singer.', news: [
		[24, 'News from Bodhi Beach: Prince Mastro is tired of waiting for his singer. He’s taking it out of the pay.'],
		[96, 'News from Bodhi Beach: half of the wedding guests have gone home, and the prince is furious.'],
	] },
	gang: { quick: 96, slow: 240, from: 'The boys’ parents have put some money together for you.', news: [[120, 'News from Shermer: Mikey has put four chairs around the table again. He’s still playing alone.']] },
	bill: { with: 'gang', quick: 48, slow: 120, late: 168, danger: 'to save Bill', from: 'There’s a purse lying next to the dead monster. Bill says it’s yours.', news: [
		[24, 'News from the East Forest: people have heard a boy calling for help at night. That must be Bill, and he sounds hurt.'],
		[96, 'News from the East Forest: the boy’s calls are getting weaker. Bill doesn’t have much time left!'],
		[144, 'News from the East Forest: last night nobody heard the boy calling. If you want to save Bill, go NOW.'],
		[168, 'News from the East Forest: hunters have found Bill. You’re too late to help him.'],
	] },
	willy: { quick: 48, slow: 240, from: 'You count what you’ve carried out of Willy’s ship.', news: [[72, 'News from Goondock Cove: the Fettuccinis have started to dig under their restaurant. They’re after the treasure, too.']] },
	boys: { quick: 48, slow: 144, late: 240, danger: 'before nobody in the hotel is left to save', from: 'The people you’ve saved pay you.', news: [
		[48, 'News from Santa Casper: somebody else has disappeared.'],
		[144, 'News from Santa Casper: four more people have disappeared. Whoever is still alive won’t be for long!'],
		[240, 'News from Santa Casper: there’s nobody left on the posters who could still be saved.'],
	] },
	shark: { quick: 48, slow: 240, from: 'Captain Steve pays you.', news: [[96, 'News from Port Zissou: the bank wants the captain’s ship. He’s running out of money.']] },
	trees: { quick: 36, slow: 96, late: 144, danger: 'before the old wood is gone', from: 'The lumberjacks pay you.', news: [
		[36, 'News from Endor Hollow: the machine has started to cut down the old wood.'],
		[96, 'News from Endor Hollow: more than half of the old wood is gone. Somebody has to stop that machine NOW!'],
		[144, 'News from Endor Hollow: the old wood is gone. You’re too late to save it.'],
	] },
	road: { quick: 24, slow: 72, late: 72, danger: 'before Furiosa leaves without you', from: 'Furiosa pays you.', news: [
		[36, 'News from Bartertown: riders are asking about five women. Furiosa can’t wait much longer!'],
		[72, 'News from Bartertown: a wagon full of milk left in the middle of the night. Furiosa has gone without you.'],
	] },
};
const LEAST = 0.4;
const BONUS = 1.25;

export const hours = (g) => g.day * 24 + g.hour;
const key = (id) => CLOCKS[id]?.with ?? id;
/** Hours since the quest began. The clock stands still once stop() was called. */
export const elapsed = (g, id) => {
	const now = g.stopped?.[id] ?? hours(g);
	return now - (g.since?.[key(id)] ?? now);
};
export const start = (g, id) => void ((g.since ??= {})[id] ??= hours(g));
/** You are there: from now on it does not matter how long it takes. */
export const stop = (g, id) => void ((g.stopped ??= {})[id] ??= hours(g));
export const late = (g, id) => elapsed(g, id) >= (CLOCKS[id]?.late ?? Infinity);
/** How much of the reward is left: 1.25 at first, then 1 down to 0.4, and 0 when it is too late. */
export function share(g, id) {
	const { quick, slow } = CLOCKS[id];
	const h = elapsed(g, id);
	if (late(g, id)) return 0;
	return h <= quick ? BONUS : Math.max(LEAST, 1 - ((1 - LEAST) * (h - quick)) / (slow - quick));
}
const percent = (n) => `${Math.round(n * 100)}%`;
/** What the time did to the reward, in words. */
export const verdict = (n) => (n > 1 ? 'You were fast: 25% extra.' : n <= 0 ? 'You came too late: no reward.' : n > 0.99 ? '' : `You took your time: only ${percent(n)} of the full reward.`);

const running = (g) => Object.keys(CLOCKS).filter((id) => g.quests[key(id)] === 'open' && g.stopped?.[id] === undefined && !(id === 'bill' && g.flags.bill));
/** Moves time with f(), and returns the news from everywhere where that made a difference. */
export function tick(g, f) {
	// Games from before the clocks: they start now.
	for (const id of Object.keys(g.quests)) if (CLOCKS[id] && g.quests[id] === 'open') start(g, id);
	const list = running(g).map((id) => ({ id, was: elapsed(g, id) }));
	const parcel = g.parcel?.due && hours(g) <= g.parcel.due;
	f();
	const news = list.map(({ id, was }) => CLOCKS[id].news.filter(([h]) => was < h && elapsed(g, id) >= h).at(-1)?.[1]).filter(Boolean);
	if (parcel && hours(g) > g.parcel.due) news.push('Your parcel is overdue. From now on you only get half of the money for it.');
	return news;
}

const span = (h) => (h < 36 ? `${Math.max(1, Math.round(h))} ${Math.round(h) <= 1 ? 'hour' : 'hours'}` : `${Math.round(h / 24)} days`);
/** For the journal: how much time is left. urgent: something can be lost for good. @returns {{ time: string, urgent: boolean }} */
export function pressure(g, id) {
	if (!running(g).includes(id)) return { time: '', urgent: false };
	const c = CLOCKS[id];
	const [h, n] = [elapsed(g, id), share(g, id)];
	if (!n) return { time: 'It’s too late for the reward.', urgent: false };
	const pay = n > 1 ? `25% extra if you do it within ${span(c.quick - h)}.` : n > LEAST ? `The reward is down to ${percent(n)}, and it’s getting smaller.` : `The reward is down to ${percent(n)}.`;
	return c.late ? { time: `Urgent: ${span(c.late - h)} left ${c.danger}. ${pay}`, urgent: true } : { time: pay, urgent: false };
}

/** A parcel: on time, faster than anybody expected, too late, or much too late. */
export function parcelShare(g) {
	const p = g.parcel;
	if (!p.due) return 1; // from before the clocks
	return hours(g) <= p.quick ? BONUS : hours(g) <= p.due ? 1 : hours(g) <= p.late ? 0.5 : 0;
}
export function parcelTime(g) {
	const p = g.parcel;
	if (!p.due) return '';
	const n = parcelShare(g);
	return n > 1 ? `25% extra if you’re there within ${span(p.quick - hours(g))}.` : n === 1 ? `Due in ${span(p.due - hours(g))}.` : n ? `Overdue: you only get half. In ${span(p.late - hours(g))} you get nothing.` : 'Much too late. Nobody is going to pay for it anymore.';
}
