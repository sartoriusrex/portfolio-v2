// Karl and Britney. Whoever travels with Donut meets them in a bar, an inn or a
// shop, from the second other town on (game.js counts them in flags.catTowns).
// If Donut goes with Karl, both of them fall into the fight with the dragon
// (combat.js, edge.karl), and Karl has a plan.
import { give, note, scene } from '../game.js';

/** Are they in here now? @param {any} s the spot, from SPOTS */
export const karlIsHere = (g, s) => Boolean(g.flags.donut && !g.flags.karl && (g.flags.catTowns ?? []).length >= 2 && s && (s.inn !== undefined || s.gossip || s.shop));

const meet = (g) => (g.flags.karl = 'met');
scene('karl.meet', {
	title: 'A private conversation',
	enter: meet,
	text: `You hear them before the door is open.

“It was ONE time,” says a woman’s voice.

“It was a TOUR, Britney,” says a man’s.

They are standing in the middle of the room. Everybody else is looking very hard at their drinks, their shoes, or the price of rope. She has perfect hair and a suitcase. He is big, and tired, and is wearing a leather jacket, shorts with small hearts on them, and no shoes. It does not seem to be a decision. It seems to be how his day went.

“You do not understand his music,” says Britney.

“He is a third-tier bard! He opens for the man who opens for the PUPPET!”

“He sees me, Karl.”

“He sees everybody, Britney! He has a song about it! It has eleven verses, and you are in the FOURTH one!”`,
	options: [{ t: 'Keep looking at your shoes', to: 'karl.dumped' }, { t: 'Ask who is in the other ten', to: 'karl.verses' }],
});
scene('karl.verses', {
	title: 'A private conversation',
	text: `You did not mean to say it out loud.

“THANK you,” says Karl, without turning around.

“Eight of them are the same girl,” says Britney coldly. “It is a metaphor.”

“She is called Debbie,” says Karl.`,
	options: [{ t: 'Look at your shoes', to: 'karl.dumped' }],
});
scene('karl.dumped', {
	title: 'A private conversation',
	text: `It gets quiet. He looks at her for a while, the way you look at a house you used to live in.

“You know what?” says Karl. “We are done. I hope that he makes it to the second tier. I really do.”

“You cannot break up with me in FRONT of people.”

“I think I just did.”

Nobody breathes. In a corner somebody begins to clap, and is stopped. Britney picks up her suitcase, tells the whole room that it smells, and leaves. The door is one of those that cannot be slammed. She tries it three times.

Karl sits down on the floor.

Then your bag moves. Donut climbs out. She has been in the middle of washing one leg, and she leaves it unwashed, which you have never seen before. She walks across the room with her tail straight up. She goes around his bare feet once, and between them, and around them again. She is making a sound like a very small mill.

She is PURRING.

“Hey,” says Karl. He holds out one finger. She pushes her whole face into it. “Hey, you. Who are you, then?”

“Princess Donut,” says Donut, with her eyes closed. “You have no trousers. I respect that. MEOW.”

She has never once said “meow” to you. She told you that it was beneath her.`,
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
	text: `“I think,” you say, “that she has decided.”

“I decided when I came IN,” says Donut from below. “You two are just slow.”

Karl looks at you, and at the cat, and it takes him a moment to find his voice. “I have not got anything,” he says. “I have these.” He gives you two potions. They are warm. You do not ask where he had them.

He lifts her onto his shoulder. She turns around three times, and does not leave a sound or a smell there at all.

At the door she looks back.

“You were adequate,” says Princess Donut. From her, that is a poem.

“There are some stairs behind this place,” you hear Karl say, outside. “They were not there yesterday. They glow a bit. Should we have a look?”

“Obviously,” says Donut.

You finish your drink. When you go out and look, there are no stairs.`,
	options: [{ t: 'Go on. Your bag is very light', to: 'spot' }],
});
scene('karl.keep', {
	title: 'One of them',
	enter: (g) => (g.flags.karl = 'kept'),
	text: `You pick her up. She goes long, the way cats do, until half of her is in your arms and the other half is still with Karl.

“Sure,” he says. “Of course. She is yours.” He scratches her behind the ear, once, and gets up, and goes out without any shoes on into the weather.

Donut does not say anything for a whole hour. Then she says: “He smelled of explosions.”

She sleeps in your bag that night, with her back to you. She is still a great cat. She still has the eyes. But now and then, when a door opens, she looks up, and it is only somebody else.`,
	options: [{ t: 'Go on', to: 'spot' }],
});
