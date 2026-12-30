// Karl and Britney. Whoever travels with Donut meets them in a bar, an inn or a
// shop, from the second other town on (game.js counts them in flags.catTowns).
// If Donut goes with Karl, both of them fall into the fight with the dragon
// (combat.js, edge.karl), and Karl has a plan.
import { bard, give, note, scene, several } from '../game.js';

/** She sat down on somebody's shoulder and blew up a lamp (the Bard), instead of ruining a shirt. */
const shoulder = (g) => g.flags.onShoulder || (!several(g) && bard(g));

/** Are they in here now? @param {any} s the spot, from SPOTS */
export const karlIsHere = (g, s) => Boolean(g.flags.donut && !g.flags.karl && (g.flags.catTowns ?? []).length >= 2 && s && (s.inn !== undefined || s.gossip || s.shop));

const meet = (g) => (g.flags.karl = 'met');
scene('karl.meet', {
	title: 'A private conversation',
	enter: meet,
	text: `You can hear them before you’ve even got the door open.

“It was ONE time,” says a woman’s voice.

“It was a TOUR, Britney,” says a man’s.

They’re standing in the middle of the room, and everybody else has suddenly become very interested in their drinks, their shoes, or the price of rope. She has perfect hair and a suitcase. He’s big and tired, and he’s wearing a leather jacket, boxer shorts with little hearts on them, and no shoes, which doesn’t look like a decision so much as how his day has been going.

“You just don’t understand his music,” says Britney.

“He’s a third-tier bard! He opens for the guy who opens for the PUPPET!”

“He sees me, Karl.”

“He sees everybody, Britney! He has a song about it! It has eleven verses, and you’re in the FOURTH one!”`,
	options: [{ t: 'Keep looking at your shoes', to: 'karl.dumped' }, { t: 'Ask who is in the other ten', to: 'karl.verses' }],
});
scene('karl.verses', {
	title: 'A private conversation',
	text: `You really didn’t mean to say that out loud.

“THANK you,” says Karl, without turning around.

“Eight of them are the same girl,” says Britney coldly. “It’s a metaphor.”

“Her name is Debbie,” says Karl.`,
	options: [{ t: 'Look at your shoes', to: 'karl.dumped' }],
});
scene('karl.dumped', {
	title: 'A private conversation',
	text: (g) => `It gets quiet. He looks at her for a while, the way you’d look at a house you used to live in.

“You know what?” says Karl. “We’re done. I hope he makes it to the second tier. I really do.”

“You can’t break up with me in FRONT of people.”

“I think I just did.”

Nobody breathes. Somebody in the corner starts to clap and is quickly talked out of it. Britney picks up her suitcase, informs the entire room that it smells, and leaves through one of those doors that you can’t slam, although she does give it three honest tries.

Karl sits down on the floor.

Then your bag starts to move, and Donut climbs out. She was in the middle of washing a leg, and she’s just left it like that, half done, which you have never seen her do before. She walks across the room with her tail straight up, goes around his bare feet once, then between them, then around them again, and the whole time she’s making a noise like a very small coffee grinder.

She’s PURRING.

“Hey,” says Karl, and holds out a finger, and she shoves her entire face into it. “Hey, you. And who are you?”

“Donut,” says Donut, with her eyes closed. “Despite your terrible sense of fashion, you handled that situation very well. I admire that.”

${shoulder(g) ? 'In all your time together, she has only ever admired your hair. You did ask about the rest once.' : 'In all your time together, she has never admired a single thing about you. You did ask once.'} She said she’d get back to you.`,
	options: [
		{ t: 'Give Donut to Karl', note: 'she leaves you for good', to: 'karl.give' },
		{ t: 'Pick her up again. She is YOUR cat', to: 'karl.keep' },
	],
});
scene('karl.give', {
	title: 'Two of them',
	enter: (g) => {
		g.flags.karl = 'given';
		g.flags.donut = false;
		give(g, 'potion', 2);
		note(g, 'Donut has left you.', 'big');
	},
	text: (g) => `“I think,” you say, “that she’s already decided.”

“I decided when I came IN,” says Donut from somewhere around his ankles. “You two are just slow.”

Karl looks at you, and then at the cat, and it takes him a moment to find his voice. “I don’t have anything to give you,” he says. “Well. I have these.” He hands you two potions, and they’re warm, and considering how little he’s wearing, you decide not to ask where he was keeping them.

He lifts her onto his shoulder. She turns around three times and settles in, ${shoulder(g) ? 'and nothing hums, and not a single lamp explodes, which, after everything you two have been through, feels a little personal.' : 'and there’s no sound and no smell at all, which, after everything your shirts have been through, feels a little personal.'}

At the door she looks back.

“You were adequate,” says Donut. Coming from her, that’s basically a love poem.

“There are some stairs behind this place,” you hear Karl say outside. “They weren’t there yesterday, and they’re kind of glowing. Should we go have a look?”

“Obviously,” says Donut.

You wait a moment, and then you go out and look for yourself, but there aren’t any stairs.`,
	options: [{ t: 'Go on. Your bag is very light', to: 'spot' }],
});
scene('karl.keep', {
	title: 'One of them',
	enter: (g) => (g.flags.karl = 'kept'),
	text: `You pick her up. She goes long, the way cats do, until half of her is in your arms and the other half is still with Karl.

“Sure,” he says. “Of course. She’s yours.” He scratches her behind the ear, just once, and then he gets up and walks out into the weather without any shoes on.

Donut doesn’t say a word for a whole hour, and then she says: “He smelled like used fireworks.”

She sleeps in your bag that night with her back to you. She’s still a great cat, and there’s still something humming behind her eyes, but every now and then, when a door opens somewhere, she looks up, and it’s only ever somebody else.`,
	options: [{ t: 'Go on', to: 'spot' }],
});
