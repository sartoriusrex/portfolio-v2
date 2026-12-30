// What the journal lists as open: every quest you have started, with what to do
// next and where, and the parcel you are carrying. Both screens use it.
import { late, parcelTime, pressure } from '../clocks.js';
import { QUESTS } from '../game.js';
import { placeById } from '../world.js';
import { PARCELS } from './jobs.js';

/** The next step of every quest. A new quest needs one, or adventure-test.mjs fails. */
export const NEXT = {
	fire: () => 'Help put out the fire in the old town of Port Nakatomi.',
	donut: (g) => (g.flags.donutbag ? 'You’re carrying Donut. Bring her to the Lazy Duck Inn in Port Nakatomi.' : 'Find the innkeeper’s cat. She was last seen in Port Nakatomi.'),
	miri: (g) => {
		// The mushrooms can be picked before anybody knows about her.
		if (!g.flags.metMiri) return 'Find out what’s biting people in Stars Hollow at night.';
		if (g.flags.mushrooms) return 'You’re carrying the special mushrooms. Bring them to Miri, in the last house in Stars Hollow.';
		if (g.flags.miriPromise) return 'You promised Miri special mushrooms. They grow in the Swamp of Sadness.';
		return 'Decide what to do about Miri, in the last house in Stars Hollow.';
	},
	wedding: () => 'Prince Mastro is waiting for you at Bodhi Beach.',
	gang: (g) => {
		const left = [!g.flags.dusty && 'Dusty is at his girlfriend’s house in Shermer.', !g.flags.luke && 'Luke is at the library in Bayside.', !g.flags.bill && (late(g, 'bill') ? 'Hunters have found Bill. Ask Mikey about him.' : 'Bill is lost in the East Forest, and he’s hurt. Ask about him at the Double Deuce, or in Hemingway.')].filter(Boolean);
		return left.join(' ') || (g.flags.billLate ? 'Dusty and Luke are on their way back, and Bill is at home, in bed. Look in on Mikey in Shermer.' : 'All three are on their way home. Look in on Mikey in Shermer.');
	},
	willy: (g) => (g.flags.willyIn ? 'The way down is under the restaurant in Goondock Cove.' : 'Talk to the children in the attic in Goondock Cove.'),
	mango: (g) => (g.at === 'nublada' ? 'Find out what’s left on Isla Nublada, and get off it again.' : 'Go back to Isla Nublada. The boats leave from Kapa.'),
	boys: (g) => (g.flags.boysHunt ? `Go to the hotel in Santa Casper.${g.flags.boysArmed ? '' : ' The brothers in the comic book store can help you prepare.'}` : 'Be on the boardwalk of Santa Casper when the lamps go on.'),
	shark: () => 'Go to sea with the captain in Port Zissou.',
	trees: (g) => (g.flags.treesUp ? 'Stop the machine in the old wood above Endor Hollow.' : 'Find out what’s in the forest at Endor Hollow.'),
	road: () => 'Help Furiosa get the five across the desert. Her wagon is in Bartertown.',
};

/** What is left to do when it is too late (clocks.js). A quest with a "late" needs one. */
export const LATE = {
	fire: 'The old town of Port Nakatomi has burned down. Go and see what’s left of it.',
	boys: 'Ask the brothers in the comic book store in Santa Casper what has happened.',
	trees: 'The old wood is gone. Ask about it at the Lumberjack Inn in Endor Hollow.',
	road: 'Furiosa has left. Look for her wagon in Bartertown.',
};

/** What is urgent comes first. time: how much is left of the time and of the reward. @returns {{ name: string, next: string, time: string, urgent: boolean }[]} */
export function errands(g) {
	// Bill's clock runs inside another quest, and is the one that matters there.
	const clock = (k) => (k === 'gang' && pressure(g, 'bill').urgent ? pressure(g, 'bill') : pressure(g, k));
	const list = Object.keys(QUESTS).filter((k) => g.quests[k] === 'open').map((k) => ({ name: QUESTS[k], next: (late(g, k) && LATE[k]) || NEXT[k](g), ...clock(k) })).sort((a, b) => Number(b.urgent) - Number(a.urgent));
	if (g.parcel) list.unshift({ name: 'A delivery', next: `You’re carrying ${PARCELS[g.parcel.what][0]}. Somebody in ${placeById[g.parcel.to].name} is waiting, and pays ${g.parcel.pay} gold.`, time: parcelTime(g), urgent: false });
	return list;
}
