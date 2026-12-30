// The seven side quests. Each one hangs on spots of the towns (VISITS) and ends
// with finish(g, id).
import { arrive, bard, begin, clue, finish, front, give, go, gold, has, hurt, is, lose, mate, night, note, over, party, pass, pick, price, reward, scene, take, VISITS } from '../game.js';
import { late, stop } from '../clocks.js';
import { figures } from '../combat.js';
import { WEAPONS } from '../rules.js';

const visit = (at, spot, v) => VISITS.push({ at, spot, ...v });
const back = [{ t: 'Go on', to: 'town' }];
const name = (g) => mate(g).name;
/** The hero in front is the Bard: only then “your hair” is the hair. */
const hair = (g) => g.hero.cls === 'bard';

// ================================================================ the fire

const burning = (g) => !over(g, 'fire') && !late(g, 'fire');
for (const s of [1, 2, 3, 4, 7]) visit('nakatomi', s, { when: burning, t: 'Help to put out the fire', to: 'fire', look: 'The old town is burning, and you can feel it on your teeth.' });
for (const s of [1, 7]) visit('nakatomi', s, { when: (g) => !over(g, 'fire') && !burning(g), t: 'Go and see what’s left of the old town', to: 'fire.late' });
scene('fire.late', { title: 'What’s left of the old town', enter: (g) => lose(g, 'fire'), text: 'There’s nothing left to put out. The old town is a black field with chimneys standing in it, and people are walking around between them, looking for things that they’d recognize.\n\nThe innkeeper and the shopkeepers have hung up their old signs over tents and stalls, and they’re open. What else are they going to do?\n\nThe guard with no shoes is sitting on the steps of the tower. “We could’ve used you three days ago,” he says. He isn’t even angry, and that makes it worse.', options: back });
scene('arrive.nakatomi', {
	title: 'Port Nakatomi',
	enter: (g) => begin(g, 'fire'),
	text: `You smell the city before you see it, and then you come over the last hill and there it is, and it’s orange.

The old town of Port Nakatomi is burning all around the foot of a very tall tower. People are running past you with buckets, with children, and in one case with a piano. A guard with no shoes is sitting on the steps, holding a piece of glass that was still in his foot a moment ago.

“The dragon was here,” he says. “We’ve been fighting the fire ever since, and we’re losing. Another three days like this, and there won’t be an old town anymore. We need everybody. We need you NOW.”

Somewhere behind him a roof falls in.`,
	options: [{ t: 'Help right away', to: 'fire' }, { t: 'Look around the city first', note: 'the fire won’t wait for you', to: 'town' }],
});
scene('fire', {
	title: 'The fire',
	enter: (g) => (begin(g, 'fire'), stop(g, 'fire')),
	text: (g) => `Two streets are already gone, and three more are thinking about it. The wind is coming in from the sea, and everybody is doing something, and no two of them are doing the same thing.

“We need ONE plan,” says the guard. “Any plan. I’m just a guard. I’ve been making it up as I go along.”

${name(g)} looks at you, and then so does everybody else. It must be that face of yours.`,
	options: [
		{ t: 'Get everybody into one line, with buckets', roll: ['charm', 13], to: 'fire.line', no: 'fire.bad' },
		{ t: 'Pull down a house, so that the fire has nowhere to go', roll: ['strength', 14], to: 'fire.house', no: 'fire.bad' },
		{ t: 'Up the tower, across the roof, and burst the tank', roll: ['dexterity', 15], to: 'fire.roof', no: 'fire.fall' },
		{ t: 'Work out where the wind will be in an hour', roll: ['intelligence', 13], to: 'fire.wind', no: 'fire.bad' },
		{ t: 'Talk the fire into being water, with magic', when: (g) => is(g, 'wizard'), to: 'fire.magic' },
		{ t: 'Pray for rain', when: (g) => is(g, 'cleric'), to: 'fire.pray' },
		{ t: 'Sing something slow', when: (g) => bard(g), to: 'fire.sing' },
	],
});
const burnt = [{ t: 'Into the smoke. Somebody might still be in there', to: 'fire.smoke' }];
scene('fire.line', { title: 'The fire', enter: (g) => pass(g, 5), text: 'You climb up on a barrel and tell them that they’re not three hundred people with buckets. They’re one person with six hundred arms.\n\nThere’s a pause while everybody imagines this, and it’s not a pretty picture, but then they form a line. It goes all the way from the harbor to the flames, and it doesn’t stop for five hours, and somewhere in the middle of it two people fall in love.', options: burnt });
scene('fire.house', { title: 'The fire', enter: (g) => pass(g, 4), text: 'You put your shoulder against the corner of an empty house. It’s a good house, too, with a little cat carved over the door. “Sorry,” you say to the cat.\n\nIt goes down like a tired man at the end of a long shift. The fire comes around the corner, sees the gap, and has to stay right where it is.', options: burnt });
scene('fire.roof', { title: 'The fire', enter: (g) => pass(g, 2), text: 'It’s forty floors up, and on the roof there’s a water tank as big as a house, and a fire hose. You kick the first one open and tie the second one around your waist, because by now the roof is on fire, too.\n\nYou promise yourself that you’ll never even think about going up in a tall building again. Then you jump.\n\nThe water gets to the old town a moment before you do. You come in through a window, and yes, everybody saw it.', options: burnt });
scene('fire.wind', { title: 'The fire', enter: (g) => pass(g, 4), text: 'You lick a finger, hold it up, and then draw in the ash for a while. “In an hour,” you say, “it turns.” So they go and soak the west side, where absolutely nothing is burning, and they look at you the whole time as if you’d lost your mind.\n\nAn hour later it turns. The fire runs straight into a wall of wet wood and just stands there, feeling stupid.', options: burnt });
scene('fire.magic', { title: 'The fire', enter: (g) => pass(g, 2), text: 'You explain to the fire that, if you look at it the right way, it’s really just a very excited kind of water. This takes a while. It’s not a bright fire, in that sense.\n\nBut slowly it comes around, and then the old town isn’t burning anymore. For about a minute, it’s raining upwards.', options: burnt });
scene('fire.pray', { title: 'The fire', enter: (g) => pass(g, 3), text: 'You kneel down in the street and ask for rain, and nothing happens. You ask again, politely this time, and nothing happens. So you mention, just in passing, how many of the people here give to the collection.\n\nIt rains so hard that the fish swim up the street to have a look.', options: burnt });
scene('fire.sing', { title: 'The fire', enter: (g) => pass(g, 3), text: 'You sing something slow, and people stop running. The wind stops, too, because it wants to hear this. The fire gets smaller and smaller, swaying a little from side to side, like a lighter at a concert.\n\nOn the last note it goes out, and four hundred people hold up their buckets and scream your name.', options: burnt });
scene('fire.bad', { title: 'The fire', enter: (g) => (hurt(g, 30), pass(g, 8)), text: 'It’s a good idea. It’s just a good idea for a different fire.\n\nAnother street goes. You keep at it anyway, with no plan and a wet blanket, for eight hours, until your eyebrows are only a memory. In the end the fire is exhausted, and so are you, but it quits first.', options: burnt });
scene('fire.fall', { title: 'The fire', enter: (g) => (hurt(g, 45), pass(g, 6)), text: 'You reach for the roof. The roof, unfortunately, doesn’t reach back.\n\nYou come down through floors thirty-nine to thirty-six, and after that you leave the building with what’s left of your dignity: by the stairs, over glass, and without your shoes, which are still up on thirty-nine. Then the tank bursts all by itself, probably from secondhand embarrassment, and it works, and nobody is ever going to believe that this was the plan.', options: burnt });
scene('fire.smoke', {
	title: 'In the smoke',
	text: `The flames are out, but nobody has told the smoke. You’re somewhere in the old town, and you can’t even see your own hands.

There are still people in here, in three different houses, and you’ve only got enough breath left for one of them. The others will have to wait for the next helper. You stand still and listen.

On the left, something is barking. Straight ahead, a man is yelling prices. And on the right, unbelievably, somebody is snoring.`,
	options: [{ t: 'Toward the barking', to: 'fire.pet' }, { t: 'Toward the yelling', to: 'fire.store' }, { t: 'Toward the snoring', to: 'fire.inn' }],
});
scene('fire.pet', {
	title: 'In front of the pet shop',
	enter: (g) => {
		g.flags.biscuits = true;
		if (is(g, 'paladin', 'bard')) g.flags.pink = true;
		note(g, g.flags.pink ? 'You have: special pet biscuits. One of them is pink, and smells really sweet.' : 'You have: special pet biscuits.', 'good');
		reward(g, 'fire', 120);
		finish(g, 'fire');
	},
	text: (g) => `You carry out eleven puppies, a snake, and a parrot that’s only resting. The owner cries into the parrot.

“Take these,” he says. “My own recipe. No animal can say no to them. I tried one myself once, and then I bit the mailman.”

It’s a paper bag full of dog biscuits.${g.flags.pink ? ' One of them is pink. It smells like strawberries, and like something else, too: like being right all the time. He looks at you, and at your ' + (hair(g) ? 'hair' : 'shining armor') + ', and nods. “That one’s for cats,” he says. “For the really difficult ones. She’ll follow you anywhere.”' : ''}`,
	options: back,
});
scene('fire.store', {
	title: 'In front of the general store',
	enter: (g) => {
		if (!['mithril', 'xeno', 'nightshift'].includes(g.hero.armor.id)) give(g, 'fireproof');
		else note(g, 'Your own armor is better, so you give the overalls to somebody with a bucket.', 'dim');
		reward(g, 'fire', 120);
		finish(g, 'fire');
	},
	text: `“BUCKETS!” yells the man in the doorway. The door itself is gone, and so is most of the store. “LOVELY BUCKETS! ONE CAREFUL OWNER!”

You throw him over your shoulder and carry him out, and somehow he manages to sell you a hat on the way.

“You saved my life,” he says once you’re outside, in a perfectly normal voice, and it’s strange to hear it. “Here. Overalls. They were in the window for the whole fire.” He turns them around, and there isn’t a mark on them. “FREE OF CHARGE,” he adds, and then he has to sit down for a minute.`,
	options: back,
});
scene('fire.inn', {
	title: 'In front of the inn',
	enter: (g) => {
		g.flags.duck = true;
		pass(g, 10);
		note(g, 'You have: a tattoo of an angry duck. It opens the River Squad Boathouse.', 'good');
		reward(g, 'fire', 120);
		finish(g, 'fire');
	},
	text: `You follow the snoring up a staircase, into a room, and right up to a bed with the innkeeper in it. You lie down next to him, just for a second, because the smoke is so heavy, and the bed is so soft.

You wake up in a cellar. Your arm hurts, and eleven people in matching shirts are standing around you, beaming.

“We’re the River Squad,” says the biggest one. “We pulled you out. You went into a burning house for a stranger, so you’re one of us now. Show that at our boathouse in the East Forest, and they’ll let you in.” You look down at your arm, and there’s a tattoo on it. It’s a duck, and it’s very angry.

“I didn’t ask for this,” you say.

“Nobody does,” they say, all together. “Quack.”`,
	options: back,
});

// ================================================================ the River Squad

visit('boathouse', 1, { t: 'Ask nicely for a boat', to: 'squad.boat' });
visit('boathouse', 2, { t: 'Ask nicely for a boat', to: 'squad.boat' });
visit('boathouse', 1, { t: 'Say something rude about ducks', to: 'squad.rude', when: (g) => !g.flags.islandmap && !g.flags.brawled });
scene('squad.boat', {
	title: 'A boat',
	text: '“Where to?” Members ride for free. Members also row.',
	options: [
		{ t: 'Up the river, to the foot of the mountains', to: 'squad.up' },
		{ t: 'Down the river, to Bayside and the coast', do: (g) => (pass(g, 8), arrive(g, 'bayside')) },
		{ t: 'Into the forest, to a landing near Hemingway', do: (g) => (pass(g, 6), arrive(g, 'hemingway')) },
		{ t: 'Nowhere, thank you', to: 'spot' },
	],
});
scene('squad.up', { title: 'Up the river', enter: (g) => (pass(g, 14), (g.flags.gate = true)), text: 'They sing while they row, and all of the songs are about ducks, except for one, and that one’s about a goose, and it’s so sad that nobody rows during the last verse.\n\nAnd then the Horns are standing right in front of you, black, with snow on their shoulders. There’s a light on the highest peak. It’s moving.\n\n“This is as far as we go,” says the biggest one. “Up there is where the dragon lives.”', options: [{ t: 'Get out at the foot of Crom’s Peak', do: (g) => arrive(g, 'crom') }] });
scene('squad.rude', { title: 'It goes quiet', text: 'You say it. Somebody drops an oar.\n\n“You’re tired,” says the biggest one, slowly. “You’ve come a long way. We didn’t hear that.” And everybody starts breathing again.', options: [{ t: 'Apologize', to: 'spot' }, { t: 'Say it again, with gestures', to: 'squad.ruder' }] });
scene('squad.ruder', {
	title: 'It goes very quiet',
	text: 'Somewhere nearby, an actual duck gets up and leaves.\n\n“Outside,” says the biggest one. In the ring of rope, three of them take off their shirts. All of their ducks look angry, but these three look like you’ve insulted them personally.\n\n“You choose,” they say. “That’s the rule. Fists only, and you’re on your own.”',
	options: [
		{ t: 'The big one', fight: 'brawl', do: (g) => (g.flags.brawled = true), to: 'squad.win', ran: 'town' },
		{ t: 'The fast one', fight: 'brawl', do: (g) => (g.flags.brawled = true), to: 'squad.win', ran: 'town' },
		{ t: 'The quiet one', note: 'he smiles', fight: 'quiet', do: (g) => (g.flags.brawled = g.flags.quiet = true), to: 'squad.win', ran: 'town' },
	],
});
scene('squad.win', {
	title: 'The ring',
	enter: (g) => {
		g.flags.islandmap = true;
		if (g.flags.quiet) give(g, 'elixir');
		note(g, 'You have: a map of Isla Nublada.', 'good');
	},
	text: (g) => `Your opponent lies on his back and looks up at the sky for a while, and then he starts to laugh.${g.flags.quiet ? ' It’s the first sound that anybody has heard out of him since spring, and two of the others start to cry.' : ''}

“Nobody ever has the nerve to say it twice,” he says, and reaches into his boot. “Here. You’ve earned this. It’s a map of an island, east of Kapa. I won it off an old man with a cane, who’d had a park built there, with some kind of animals in it.” He thinks about it. “He was running when he told me about it.”

It’s a map. Right in the middle somebody has written CLEVER, and underlined it three times.`,
	options: back,
});

// ================================================================ Donut

visit('nakatomi', 4, { when: (g) => over(g, 'fire') && !g.quests.donut, t: 'Ask what’s wrong', to: 'donut' });
visit('nakatomi', 4, { when: (g) => g.flags.donutbag, t: 'Put the cat on the counter', to: 'donut.home' });
scene('donut', {
	title: 'The Lazy Duck Inn',
	enter: (g) => begin(g, 'donut'),
	text: `The innkeeper is awake, and that’s how you know it’s serious.

“My cat,” he says. “Donut. Persian, light brown and black, very fluffy, wears a small tiara. She kept the rats away, all of them. She’s the only reason why this city has never had a plague.” Something runs over his foot. “She’s been gone since the fire. And the rats know.”

He leans in closer. “She swears,” he says. “I should probably warn you. She swears a LOT.”`,
	options: [{ t: 'Say that you’ll find her', to: 'donut.search' }],
});
visit('nakatomi', 4, { when: (g) => g.quests.donut === 'open' && !g.flags.donutbag, t: 'Think about where a cat would go', to: 'donut.search' });
scene('donut.search', {
	title: 'Looking for Donut',
	text: 'Light brown and black, fluffy, wearing a tiara. It would be easier if half the city weren’t light brown and black now, too.',
	options: [
		{ t: 'Search the roofs', roll: ['dexterity', 12], to: 'donut.roofs', no: 'donut.slip', when: (g) => !g.flags.dRoofs },
		{ t: 'Ask at the fish market', roll: ['charm', 12], to: 'donut.fish', no: 'donut.nofish', when: (g) => !g.flags.dFish },
		{ t: 'Follow the rats, down into the sewers', to: 'donut.sewers' },
		{ t: 'Later', to: 'town' },
	],
});
scene('donut.roofs', { title: 'The roofs', enter: (g) => ((g.flags.dRoofs = g.flags.dHint = true), pass(g, 2)), text: 'There’s a tuft of light brown fur on a chimney. There’s a small paw print in the soot, and next to it, scratched into the slate with a single claw, a word that you wouldn’t say in front of your grandmother.\n\nThe prints lead to an iron grate behind city hall. They go in, and none of them come back out.', options: [{ t: 'Go on', to: 'donut.search' }] });
scene('donut.slip', { title: 'The roofs', enter: (g) => ((g.flags.dRoofs = true), hurt(g, 25), pass(g, 2)), text: 'Slate is slippery when it’s wet. It’s also slippery when it’s dry, and you get to find out about both.\n\nFrom down in the gutter you can see a cat. It’s not the right cat, but it’s having a wonderful time watching you.', options: [{ t: 'Climb down what’s left', to: 'donut.search' }] });
scene('donut.fish', { title: 'The fish market', enter: (g) => ((g.flags.dFish = g.flags.dHint = true), pass(g, 1)), text: '“Fluffy? With a TIARA?” The man points at the four scratches on his nose. “She told me that my mackerel was a disgrace, and that I was one, too. Then she heard something under the street, and her tail went like THIS.” He shows you, and he uses his whole body for it.\n\n“And down the grate she went. She said, and I’m quoting here: ‘Mommy is going to work.’”', options: [{ t: 'Go on', to: 'donut.search' }] });
scene('donut.nofish', { title: 'The fish market', enter: (g) => ((g.flags.dFish = true), pass(g, 1)), text: 'Nobody has seen a cat, but everybody has seen you coming. You get away with four free samples of mackerel, one of them in your sleeve, and no information whatsoever.', options: [{ t: 'Go on', to: 'donut.search' }] });
visit('nakatomi', 10, { when: (g) => g.quests.donut === 'open' && !g.flags.donutbag, t: 'Climb down', to: 'donut.sewers' });
scene('donut.sewers', {
	title: 'The sewers',
	enter: (g) => pass(g, 1),
	text: (g) => `You climb down. It’s warm down here, and it smells exactly the way you’d think.

On the way you pass a big empty room with four beds and forty pizza boxes. Whoever lived here had great taste in toppings and moved out in a hurry, because there’s a note on the door that says THE RENT WAS RADICAL.

${g.flags.dHint ? 'The paw prints keep going, off into the dark and straight down the middle, as if she owned the place.' : 'You have no idea which way to go. Then the walls start to move, and it turns out that the walls are rats.'}`,
	options: (g) => (g.flags.dHint ? [{ t: 'Follow the prints', to: 'donut.court' }] : [{ t: 'Fight your way through', fight: 'rats', to: 'donut.court', ran: 'town' }]),
});
scene('donut.court', {
	title: 'The court of the Rat King',
	text: `You come out in a hall as big as a church. In the middle of it, on a throne made of bones and lost gloves, sits something that used to be nine rats and has never stopped arguing about it.

And in front of the throne stands a small, fluffy, light brown and black cat with a tiara.

“You call this a PLAGUE?” she says. “I’ve COUGHED UP better plagues. I had a cold last spring that would’ve put your whole family in the ground, you nine-assed son of a sewer pipe.”

She’s bleeding from one ear, and there are two hundred rats behind her. Then she notices you.

“I am WINNING,” says Donut.`,
	options: [
		{ t: 'Help her', fight: 'ratking', to: 'donut.helped', ran: 'town' },
		{ t: 'Tell her that of course she is, and that she’s magnificent', roll: ['charm', 15], to: 'donut.magnificent', no: 'donut.notenough' },
	],
});
scene('donut.notenough', { title: 'The court of the Rat King', text: '“She’s lovely,” you say. “So brave, for such a small cat.”\n\nIt goes quiet. Even the rats take a step back.\n\n“SMALL?” says Donut.\n\nShe’s so furious with you that she completely forgets about the Rat King. He hasn’t forgotten about you.', options: [{ t: 'Fight', fight: 'ratking', edge: { surprised: true }, to: 'donut.helped', ran: 'town' }] });
scene('donut.helped', { title: 'The court of the Rat King', enter: (g) => (g.flags.donutbag = true), text: 'The Rat King falls apart into nine separate rats, who look each other in the face for the first time in years and then leave in nine different directions.\n\n“You’re welcome,” says Donut.\n\nYou’re covered in things, and you’d rather not know which things. She’s licking a paw. “I loosened him up for you,” she says. “Now carry me. Not like THAT. What are you, a goddamn ape?”', options: [{ t: 'Carry her up', do: (g) => (g.at = 'nakatomi'), to: 'donut.carry' }] });
scene('donut.magnificent', { title: 'The court of the Rat King', enter: (g) => (g.flags.donutbag = true), text: '“Look at her,” you say, nice and loud. “Look at that coat. Those eyes. I’ve seen queens, and you know what they looked like? THAT.” You point at a bucket. “She’s the most terrifying thing I’ve ever seen in my life. I almost feel sorry for him.”\n\nDonut grows. You could swear that she actually grows.\n\n“You hear that?” she says to the Rat King. “That is a person with TASTE.”\n\nYou don’t really see what happens next, because it’s too fast, and because at one point you have to look away. When it’s over, there’s a throne, and she’s sitting on it.\n\n“Now carry me,” says Donut.', options: [{ t: 'Carry her up', do: (g) => (g.at = 'nakatomi'), to: 'donut.carry' }] });
scene('donut.carry', { title: 'Port Nakatomi', text: 'She has a comment about everything the whole way back: your walk, your hair, how you breathe. By the time you’re out in the daylight again, you’ve learned eleven new words, and you can’t use any of them at dinner.', options: [{ t: 'To the inn', to: 'donut.home' }] });
scene('donut.home', {
	title: 'The Lazy Duck Inn',
	enter: (g) => {
		g.flags.donutbag = false;
		give(g, 'elixir');
		reward(g, 'donut', 100);
		finish(g, 'donut');
	},
	text: `The innkeeper cries, and Donut lets him, for about four seconds.

“Enough,” she says. “You’re getting it on the fur.”

He gives you a bottle the size of your thumb with something brown and shiny in it. “Elixir of the Cockroach,” he says. “They survive everything, you know. This is how.” You decide not to ask what’s in it, and then a small leg floats by, so now you know anyway.

Donut sits down on the counter and stares at your bag.`,
	options: [
		{ t: 'Give her the pink biscuit', when: (g) => g.flags.pink, do: (g) => (g.flags.pink = false), to: 'donut.join' },
		{ t: 'Give her a normal biscuit', when: (g) => g.flags.biscuits, to: 'donut.normal' },
		{ t: 'Eat the pink biscuit yourself, while she watches', when: (g) => g.flags.pink, do: (g) => (g.flags.pink = false), to: 'donut.soap' },
		{ t: 'Say goodbye', to: 'town' },
	],
});
scene('donut.join', {
	title: 'The Lazy Duck Inn',
	enter: (g) => {
		g.flags.donut = true;
		g.flags.onShoulder = hair(g);
		note(g, 'Donut has joined you. More or less.', 'big');
	},
	text: (g) => `She sniffs at it, and her eyes get very, very large.

She eats it slowly, with her back to you, so that you can’t see her face. Then she says to the wall: “It is acceptable.”

She walks up your arm${hair(g) ? ', sits down on your shoulder, and takes a long look at your hair. “Finally,” says Donut. “Somebody who makes an EFFORT.” Something hums behind her eyes, and they glow red for a moment, and a lamp on the other side of the room explodes. “That was already broken,” she says' : ', climbs into your bag and onto your clean shirt, and turns around three times. There’s a sound. Then there’s a smell. “That’s for the ‘small’ thing,” says a voice from inside the bag, although you may not even have said it'}.

The innkeeper looks at you with real pity. “She likes you,” he says.`,
	options: back,
});
scene('donut.normal', { title: 'The Lazy Duck Inn', text: 'She eats it, and she chews on it for a long, long time. “I’ve licked things off this floor,” says Donut, “that I think about more fondly.”\n\nThen she goes back to work, and somewhere under the floor something small starts to scream.', options: back });
scene('donut.soap', { title: 'The Lazy Duck Inn', enter: (g) => (g.flags.soap = true), text: 'It tastes like soap.\n\nDonut doesn’t say a word. In all the time that you’ll know her, this is the only time she ever has nothing to say. She just looks at you, and somewhere, in a very small book, a very small claw writes down your name.', options: back });

// ================================================================ Miri

scene('arrive.stars-hollow', {
	title: 'Stars Hollow',
	enter: (g) => begin(g, 'miri'),
	text: `Everybody in Stars Hollow talks very, very fast, because nobody has slept for a month, and they’re all afraid of what might happen in the pauses.

“There’s something in the village, it comes at night, it bites people, not badly, it bit Kirk, it said sorry to Kirk, who says sorry, we’re thinking about a festival,” says a woman with a coffee, all in one breath. “Do you want coffee?”

There’s garlic hanging on every door in the village, except for the last one, way out at the edge. That one has none.`,
	options: [{ t: 'Say that you’ll look into it', to: 'town' }],
});
visit('stars-hollow', 1, { when: (g) => g.quests.miri === 'open' && !g.flags.metMiri, t: 'Stand watch here tonight', to: 'miri.night' });
visit('stars-hollow', 4, { when: (g) => g.quests.miri === 'open' && !g.flags.metMiri, t: 'Look for footprints around the church', roll: ['intelligence', 13], to: 'miri.prints', no: 'miri.noprints' });
visit('stars-hollow', 5, { when: (g) => g.quests.miri === 'open' && g.flags.metMiri, t: 'Knock', to: 'miri.cottage' });
scene('miri.night', { title: 'Stars Hollow, at night', enter: (g) => pass(g, ((23 - g.hour + 24) % 24) || 1), text: (g) => `You sit down in the gazebo and wait. The lamps go out, one after the other, and nobody is turning them off.

Shortly before midnight you realize that somebody is sitting next to you. She’s small and pale, and her teeth are very clean.

“I’m so sorry,” she says. “I really am. It’ll only take a second.”

${name(g)} is saying something, but it’s coming from very far away.`, options: [{ t: 'Fight her off', fight: 'miri', edge: { surprised: true }, do: (g) => (g.flags.miriFought = true), to: 'miri.stop', ran: 'town' }, { t: 'Ask her name', roll: ['charm', 14], to: 'miri.talk', no: 'miri.bite' }] });
scene('miri.bite', { title: 'Stars Hollow, at night', enter: (g) => hurt(g, 40), text: '“Oh, that’s so nice of you to ask,” she says, and bites you.\n\nTo be fair, it really does only take a second. “Miri,” she says afterwards, wiping her mouth. “My name’s Miri. I feel terrible about this. Do you want to sit down?”', options: [{ t: 'Sit down', to: 'miri.talk' }] });
scene('miri.stop', { title: 'Stars Hollow, at night', text: '“Stop!” she says. “Please. You’re very good at this, I give up, I hate it, I’ve hated it the whole time.”\n\nShe sits down on the steps and pulls her sleeves down over her hands.', options: [{ t: 'Finish it', to: 'miri.kill' }, { t: 'Listen', to: 'miri.talk' }] });
scene('miri.prints', { title: 'Behind the church', text: 'Small feet, no shoes. They come from the last house in the village, the one without any garlic, and they go back there, too. Underneath them, older and half washed away, are the prints of a goat. He used to come and visit. He doesn’t anymore.', options: [{ t: 'Go to the last house', to: 'miri.cottage' }] });
scene('miri.noprints', { title: 'Behind the church', enter: (g) => pass(g, 2), text: 'You find eleven footprints and follow them for two whole hours, and then it dawns on you that they’re yours.', options: back });
scene('miri.cottage', {
	title: 'Miri’s cottage',
	enter: (g) => (g.flags.metMiri = true),
	text: `The curtains are closed. There are candles everywhere, and paintings, forty or fifty of them, and every single one is of the same goat. The goat on a hill. The goat in a hat. The goat, looking right at you.

On the table there’s a jar, and in the jar there’s a beetle with very long legs.

“A stork beetle,” says a small voice from the stairs. “They can’t bite. Everybody knows that. I think it was sick, and it bit me.” She shows you her arm. “I just wanted mushrooms, there’s a special kind, in the swamp, they glow, they were for him. He loves them. And now I’m THIS, and I can’t go out during the day, and at night I get so hungry.”`,
	options: [{ t: 'Listen to the rest', to: 'miri.talk' }, { t: 'Draw your weapon', fight: 'miri', to: 'miri.kill', ran: 'town' }],
});
scene('miri.talk', {
	title: 'Miri',
	enter: (g) => {
		g.flags.metMiri = true;
		if (g.motive === 'egg') clue(g, 'egg2', 'Miri flies at night. She has seen short people with lamps carry something round, wrapped in a blanket, out of a cave on Crom’s Peak, to the southwest.');
		else clue(g, 'shine', 'Miri flies at night. She says that the dragon doesn’t sleep, but sits in front of her cave and counts something, over and over.');
	},
	text: (g) => `“${g.seen['miri.bite'] ? '' : 'I’m Miri. '}I used to teach painting,” she says.

She tells you everything, and it takes a while, and she keeps apologizing for how long it’s taking. There is a cure. She found it in one of her books: soup, made of the glowing mushrooms from the swamp. “That’s the stupid part,” says Miri. “I was on my way to pick some, for a goat I know, when the beetle bit me. And now I can’t go back there. It’s too far for one night, and there’s nowhere in that swamp to hide from the sun.”

She looks up. “I see things, at night, from up there. ${g.motive === 'egg' ? 'There were short men with lamps, at the dragon’s cave, and they were carrying something out. It was round, and they’d wrapped it in a blanket, and they took it southwest.' : 'The dragon doesn’t sleep. She just sits in front of her cave and counts something, over and over, and it never comes out right.'}”`,
	options: [
		{ t: 'Promise her the mushrooms', do: (g) => (g.flags.miriPromise = true), to: 'miri.promise' },
		{ t: 'Give her the mushrooms', when: (g) => has2(g), to: 'miri.save' },
		{ t: 'She’s bitten half a village. End it', to: 'miri.kill' },
	],
});
const has2 = (g) => g.flags.mushrooms;
scene('miri.promise', { title: 'Miri', text: '“The Swamp of Sadness,” she says. “East, behind the forest. There’s a little fence around them. They belong to the goat, he loves them more than anything. Don’t take all of them, please? He counts them.”\n\nShe gives you a thermos. She says it’s tomato soup. You check, and it really is just tomato soup.', options: back });
visit('stars-hollow', 5, { when: (g) => g.flags.mushrooms && g.quests.miri === 'open', t: 'Bring her the mushrooms', to: 'miri.save' });
visit('swamp', 2, { when: (g) => !g.flags.mushrooms && !g.flags.fungus, t: 'Pick just enough', do: (g) => ((g.flags.mushrooms = true), note(g, 'You have: special mushrooms, just enough.', 'good')), to: 'spot' });
visit('swamp', 2, { when: (g) => !g.flags.mushrooms && !g.flags.fungus, t: 'Pick all of them', do: (g) => ((g.flags.mushrooms = g.flags.greedy = true), give(g, 'potion', 3), note(g, 'You have: all of the special mushrooms. The spare ones make three healing potions. Somewhere, a goat looks up.', 'bad')), to: 'spot' });
scene('arrive.swamp', {
	title: 'The Swamp of Sadness',
	enter: (g) => {
		if (g.flags.horse) g.flags.artaxNow = true;
	},
	text: (g) => `At some point the forest stops pretending and admits that it’s a swamp. Everything here is gray, and wet, and a little bit disappointed.

${name(g)} hasn’t said a word for an hour, and you’ve started thinking about every birthday that anybody ever forgot.${g.flags.horse ? '\n\nBehind you, the horse stops. He’s in up to his knees, and he’s sinking. That’s what this swamp does: whoever gets too sad in here goes under. And he’s just so sad.' : ''}`,
	options: [
		{ t: 'Cheer him up, before he goes under', when: (g) => g.flags.horse, roll: ['charm', 15], to: 'swamp.saved', no: 'swamp.lost' },
		{ t: 'Think of something nice, and walk on', when: (g) => !g.flags.horse, to: 'town' },
	],
});
scene('swamp.saved', { title: 'The Swamp of Sadness', text: '“You’re my friend,” you say. “I love you.” You talk to him about grass. You talk about that one morning on the road, when the sun came up. You’ve never said this much to a horse, and if you think about it, you’ve never said this much to anybody.\n\nHe takes a step, and then he takes another one. When you’re both standing on dry ground again, neither of you can look at the other for a while.', options: back });
scene('swamp.lost', { title: 'The Swamp of Sadness', enter: (g) => ((g.flags.horse = false), (g.flags.artax = true)), text: 'You talk, and you pull, and it isn’t enough. He goes under very slowly, and he looks at you the whole time.\n\nYou keep holding on to the bridle for a long time after there’s nothing on the other end of it.', options: [{ t: 'Go on. You have to go on', to: 'town' }] });
scene('miri.save', {
	title: 'Miri',
	enter: (g) => {
		g.flags.miri = 'saved';
		g.flags.mushrooms = false;
		give(g, 'cloak');
		reward(g, 'miri', 150);
		finish(g, 'miri');
		goatAngry(g);
		// Until the sun is up.
		g.flags.sunrise = night(g);
		if (night(g)) pass(g, (31 - g.hour) % 24);
	},
	text: (g) => `She boils them, and she drinks it all down. It must taste horrible, because she makes a face like a little kid, and then her cheeks turn pink, and she walks over and opens the curtains.

${g.flags.sunrise ? 'It’s still dark out, so you all sit there and wait until the sun finally comes over the hill.' : 'It’s broad daylight.'} She stands there in the light with her arms out for so long that eventually you go and make the coffee.

“I have something for you,” she says. “I don’t need to hide anymore.” It’s a cloak, or else it’s nothing, because it’s really hard to look at. “Nobody can see you in it. They can hear you, though. And smell you. And you’ll leave footprints. But if it tears, it gets better all by itself.” She thinks about that. “So do I.”

Outside, up on the hill, something is standing there, and it’s red. You had no idea that a goat could be that red.`,
	options: [{ t: 'Look at the goat', to: 'miri.goat' }],
});
scene('miri.kill', {
	title: 'Miri',
	enter: (g) => {
		g.flags.miri = 'killed';
		give(g, 'cloak');
		reward(g, 'miri', 150);
		finish(g, 'miri');
		goatAngry(g);
	},
	text: (g) => `It’s quick. She says “Oh”, as if she’d just remembered something.

The village cheers. They have their festival, with a cake that has your face on it, and that night everybody finally sleeps. ${name(g)} doesn’t come to the festival.

In the wardrobe of her house you find a cloak that you can hardly see. On the easel there’s a painting that she never got to finish. It’s of a goat, asleep, on a small bed.

Then you hear something outside. It isn’t crying. It’s much worse than crying. It’s a goat, clearing its throat.`,
	options: [{ t: 'Look out of the window', to: 'miri.goat' }],
});
const goatAngry = (g) => void Object.assign(g.flags, { goat: g.flags.miri === 'killed' ? 2 : 1 });
scene('miri.goat', { title: 'The Goat', text: (g) => `He’s red all over, and there’s steam coming off of him. It’s the goat from Miri’s paintings, and he looks at you, and you understand every word, even though he isn’t using any. ${g.flags.miri === 'killed' ? 'She was his best friend.' : 'Those were HIS mushrooms.'}${g.pal ? '\n\nThen he sees who’s standing next to you. It’s another goat, YOUR Goat, chewing on something that used to be a curtain, and for a moment nobody on that hill or below it moves at all. You can feel how personally he’s taking this.' : ''}

He’s going to kill you. After that he’s going to find your parents, and your children, and the children that you haven’t even had yet, and the man who sold you your boots. He’s already started a list.${g.flags.greedy ? ' The mushrooms get their own page.' : ''}${g.pal ? ' Your Goat gets one, too. You didn’t think a goat could look hurt, but yours does, and he stops chewing.' : ''}

Then he walks away, backwards, without ever taking his eyes off you, until he’s only a small red dot.`, options: back });

// ================================================================ the wedding

scene('arrive.bodhi', {
	title: 'Bodhi Beach',
	enter: (g) => begin(g, 'wedding'),
	text: (g) => `There are a thousand white chairs standing in the sand, and next to them a thousand people who aren’t allowed to sit on them yet.

“YOU!”

He’s enormous. He has a crown, a white suit, and the face of a pig. That’s not an insult. It’s the face of a pig.

“You, with the face! I saw you, and I said, THAT one. I am Prince Mastro. You’ve heard of me. I’m getting married today, or tomorrow, whenever I’m ready, and YOU are going to sing. I had a singer. He got sick, on my shoes. And don’t make me wait. I pay a fortune, but every day that I have to wait, I pay less.” He looks you up and down. ${hair(g) ? '“You’re far too good-looking. I don’t like it. Stand somewhere dark.' : '“You’re not very good-looking. Good.'} People should be looking at ME.”`,
	options: (g) => (bard(g) ? [{ t: 'Raise one eyebrow', to: 'wedding.bard' }] : [{ t: 'Say yes', to: 'wedding.song' }, { t: 'Say no', to: 'wedding.no' }, { t: 'Say that you’ll think about it', to: 'town' }]),
});
visit('bodhi', 2, { when: (g) => g.quests.wedding === 'open' && !bard(g), t: 'Tell the prince that you’ll sing', to: 'wedding.song' });
visit('bodhi', 2, { when: (g) => g.quests.wedding === 'open' && bard(g), t: 'Go on stage', to: 'wedding.bard' });
scene('wedding.no', { title: 'Bodhi Beach', text: '“No?” says Prince Mastro, and turns to a man with a tray. “What is this word?”\n\nThe man whispers something in his ear, and the pig face goes through several different colors, all of them pink.\n\n“GUARDS!”', options: [{ t: 'Fight the guards', fight: 'guards', to: 'wedding.bag', ran: 'town' }, { t: 'Say that you meant yes', to: 'wedding.song' }] });
scene('wedding.bag', { title: 'Bodhi Beach', enter: (g) => gold(g, 60), text: 'The prince looks at his guards, who are lying in the sand in a kind of pattern. Then, for the first time, he looks at you as if you were a person, or at least a horse.\n\n“I LIKE this one!” he says, and throws you a purse. “There’s plenty more where that came from. Now sing.”', options: [{ t: 'Fine', to: 'wedding.song' }, { t: 'Not today', to: 'town' }] });
scene('wedding.song', {
	title: 'The wedding',
	enter: (g) => (stop(g, 'wedding'), pass(g, 6)),
	text: (g) => `The sun goes down into the sea exactly on time. He probably paid for that.

The bride is very small and very beautiful, and she’s looking at the nearest exit. ${name(g)} has found a tambourine somewhere.

A thousand people turn around and look at you.`,
	options: [
		{ t: 'A power ballad, with both fists', roll: ['charm', 13], to: 'wedding.ballad', no: 'wedding.flop' },
		{ t: 'An honest love song. For the bride, not for him', roll: ['charm', 15], to: 'wedding.bride', no: 'wedding.flop' },
		{ t: 'A song about what he’s really like', roll: ['charm', 11], to: 'wedding.truth', no: 'wedding.flop' },
		{ t: '“Wonderwall”', to: 'wedding.wonderwall' },
	],
});
scene('wedding.ballad', { title: 'The wedding', text: 'You close your eyes. You turn around, slowly, with your arms out, although nobody asked you to. By the second chorus there’s wind, and there are candles and doves, and nobody has the faintest idea where any of it is coming from.\n\nBy the end you’re down on your knees, and so are half of the guests, and the prince is blowing his nose into a flag.', options: [{ t: 'Take a bow', to: 'wedding.vault' }] });
scene('wedding.bride', {
	title: 'The wedding',
	enter: (g) => clue(g, 'vault', g.motive === 'hoard' ? 'The bride of Prince Mastro: his gold isn’t his. He had it carried out of a cave on Crom’s Peak while SHE was asleep. All of it.' : 'The bride of Prince Mastro: she followed his gold once. It doesn’t come out of a cave. It’s all just taxes.', g.motive),
	text: (g) => `You sing it to her, and only to her. It’s about a small house with a window, and somebody who asks you how your day was, and then listens.

For a while nobody claps. The sea does it for them.

Later on she walks past you with a glass and talks to you without moving her lips. “${g.motive === 'hoard' ? 'It isn’t his,’ she says. ‘The gold. He had it carried out of a cave on the high peak, while SHE was sleeping. Every last cup. If you’ve ever wondered what woke her up' : 'I followed the gold once,’ she says. ‘I thought it came out of a cave. It doesn’t. It’s all just taxes. Whatever woke that dragon up, it wasn’t him. For once'}.”

She takes the glass with her. By morning, they say, she’d taken a boat, too.`.replace(/’ she says\. ‘/, '” she says. “'),
	options: [{ t: 'Look at the empty chair, and smile', to: 'wedding.vault' }],
});
scene('wedding.truth', { title: 'The wedding', text: 'You sing that he’s so vain. You sing that he probably thinks this song is about him. You rhyme “greedy” with “seedy”, and “pork” with “fork”, and you’re not even sorry.\n\nIt goes very quiet, and the guards start looking at each other.\n\nThen you see that the prince is crying. “It’s about ME,” he says. “Nobody has ever written a song about ME.” He makes you sing it four more times, and by the end the entire beach knows the words, and they mean every single one of them.', options: [{ t: 'Take a bow, quickly', to: 'wedding.vault' }] });
scene('wedding.flop', { title: 'The wedding', enter: (g) => hurt(g, 15), text: 'You start too high, so you stop and start again, and now it’s too low. In the second verse you’re joined by a tomato. Somebody must have brought it from home, because there aren’t any tomatoes on the menu.\n\n“Avant-garde!” says the prince, who hasn’t heard a note of it, because he was talking. “I love it. Expensive.”', options: [{ t: 'Pick the seeds out of your hair', to: 'wedding.vault' }] });
scene('wedding.wonderwall', { title: 'The wedding', text: 'You sing the first word.\n\n“NO,” says somebody in the third row. He’s from Port Nakatomi, where the tavern band plays nothing else, and he came all this way specifically to get away from that song. He stands up, and so do the people next to him.\n\n“Today,” you sing.\n\nThey pick up their chairs.', options: [{ t: 'Defend the arts', fight: 'guests', to: 'wedding.brawl', ran: 'town' }] });
scene('wedding.brawl', { title: 'The wedding', text: 'By the time the last chair has come down, there are five people in the cake, and the band is still playing, mostly out of fear.\n\n“BEST. WEDDING. EVER,” says Prince Mastro.', options: [{ t: 'Finish the song. It’s a matter of principle', to: 'wedding.vault' }] });
const overWeapon = (g) => Object.keys(WEAPONS).find((w) => WEAPONS[w].over && WEAPONS[w].for.includes(g.hero.cls)) ?? pickOver(g);
const pickOver = (g) => pick({ ...g, seed: g.start.length }, ['scissorhands', 'windu', 'powerglove', 'buster']);
const VAULT = { scissorhands: 'a pair of gloves with blades for fingers, long and thin and shining. They’re cold, and somehow shy', windu: 'a mace that hums. It lights up when you get closer, and it’s purple, and it’s the only purple one there is', powerglove: 'a gray glove with buttons all over the arm. You try it on. It’s so bad, in the good way, that you don’t want to take it off again', buster: 'a sword as long as you are and as wide as a door. Nobody should be able to lift that thing. You lift it' };
scene('wedding.vault', {
	title: 'The vault',
	text: (g) => `He takes you down to the vault himself, and the whole way he’s telling you how thick the door is.

Then he opens it and stops talking, and so do you. It’s a hill. It’s an actual hill of gold, with a path going up it.

But the gold isn’t what you’re looking at. Hanging on the wall behind it is ${VAULT[overWeapon(g)]}.

He sees you looking, and for a second there’s something almost clever in those small eyes. “Ah,” says Prince Mastro. “One thing. The gold, as much as you can carry. Or THAT. Not both. I’m generous, I’m not an idiot.”`,
	options: [
		{ t: 'The gold', note: 'a ridiculous amount', do: (g) => (g.flags.mastroGold = true), to: 'wedding.gold' },
		{ t: (g) => WEAPONS[overWeapon(g)].name, note: 'the best weapon you’ve ever held', do: (g) => give(g, overWeapon(g)), to: 'wedding.weapon' },
	],
});
scene('wedding.gold', { title: 'The vault', enter: (g) => (reward(g, 'wedding', 2500), finish(g, 'wedding')), text: (g) => `You carry as much as you can, and then you empty out your boots and carry some more.${g.motive === 'hoard' ? '\n\nOn your way out you take a closer look at one of the cups. There are marks on it, small and even, going all the way around. They’re the marks of teeth, and those teeth have held it very gently, many, many times.' : ''}`, options: back });
scene('wedding.weapon', { title: 'The vault', enter: (g) => finish(g, 'wedding'), text: 'It fits, as if it had been waiting for you all this time. You swing it once, and at the far end of the vault a candle goes out, and then falls into two halves.\n\n“That was my grandfather’s,” says the prince, proudly. “He stole it.”', options: back });
scene('wedding.bard', {
	title: 'The wedding',
	enter: (g) => {
		// The one with the hair goes on stage.
		front(g, party(g).find((h) => h.cls === 'bard')?.seat);
		stop(g, 'wedding');
		pass(g, 6);
		reward(g, 'wedding', 2500);
		give(g, 'kazoo');
		if (g.motive === 'hoard') clue(g, 'vault', 'Prince Mastro told you himself, crying: his gold was carried out of a cave on Crom’s Peak, while SHE was asleep.');
		g.flags.mastroGold = true;
		finish(g, 'wedding');
	},
	text: (g) => `You walk out on stage. You haven’t sung a single note yet, and forty people have already fainted.

You sing one song, just the one, and when it’s over, Prince Mastro is standing in the front row with his crown in his hands.

“I’ve been a terrible person,” he says. “I see that now. It was the hair. It was the way the light came through the hair.” ${g.motive === 'hoard' ? 'He’s crying now. “And the gold isn’t even mine. I had it carried out of a cave on Crom’s Peak, while SHE was asleep.” ' : ''}He turns to the bride. “You don’t have to marry me.” “Oh, thank GOD,” says the bride, and hugs him, and they stay friends for the rest of their lives.

He gives you the gold. Then he opens a small velvet box, and inside it, in a very old light, lies a kazoo.

“Nobody,” he whispers, “has ever been worthy of the Kazoo.”`,
	options: back,
});

// ================================================================ Mikey's friends

scene('arrive.shermer', {
	title: 'Shermer',
	enter: (g) => begin(g, 'gang'),
	text: `Fields, a school, and a road with exactly one bend in it. Nothing has ever happened in Shermer, and the people who live here are proud enough of that to have put it on the sign.

There’s a boy standing in front of you, about ten years old, with a cardboard screen under one arm.

“You’re adventurers,” says Mikey, and it’s not a question. “Real ones. What level?”`,
	options: [{ t: 'Tell him', to: 'gang.ask' }],
});
scene('gang.ask', {
	title: 'Mikey',
	text: (g) => `“${g.hero.level},” you say, and you have no idea where that number just came from.

“Hm,” says Mikey, like somebody who has seen higher.

He has a game tonight. He’s had a game every night this week, and Dusty, Luke and Bill were all supposed to be there, and not one of them ever showed up. “Dusty has a girlfriend now,” he says, the way other people would tell you that somebody has the plague. “Luke went to the library, in Bayside, for ONE book. And Bill took the short way, through the forest.” He swallows. “Bill always takes the short way.”

He pulls you down by the sleeve and starts to whisper. “He sent a pigeon. There’s blood on the note, and all it says is HELP. I think he’s hurt. Can you look for him FIRST? Please?”

Behind him you can see the table, and the four chairs around it.`,
	options: [{ t: 'Say that you accept the quest', to: 'gang.yes' }],
});
scene('gang.yes', { title: 'Mikey', text: 'He nods, very seriously, and rolls a die behind the screen. Then he looks at it for a long time.\n\n“What does it say?” you ask.\n\n“That you have to hurry,” says Mikey. “Bill’s got a week. Maybe less.”', options: back });
visit('shermer', 1, { when: (g) => g.quests.gang === 'open' && !(g.flags.dusty && g.flags.luke && g.flags.bill), t: 'Tell Mikey how it’s going', to: 'gang.report' });
scene('gang.report', { title: 'Mikey', text: (g) => { const left = [!g.flags.dusty && 'Dusty is at his girlfriend’s house, two doors down. “I’m not going in there,” says Mikey.', !g.flags.luke && 'Luke is at the library in Bayside.', !g.flags.bill && late(g, 'bill') && '“And Bill...” says Mikey, and then he doesn’t say anything else. You should ask him about that.', !g.flags.bill && !late(g, 'bill') && '“And Bill’s still out there in the forest, and he’s HURT. Ask about him at the Double Deuce, or in Hemingway. Please hurry.”'].filter(Boolean); return `“Status?” says Mikey.\n\n${left.join('\n\n')}`; }, options: [{ t: 'Go on', to: 'spot' }] });
const billLost = (g) => g.quests.gang === 'open' && !g.flags.bill && late(g, 'bill');
visit('shermer', 2, { when: (g) => g.quests.gang === 'open' && !g.flags.dusty, t: 'Knock on the door', to: 'gang.door' });
visit('shermer', 2, { when: (g) => g.quests.gang === 'open' && !g.flags.dusty, t: 'Throw pebbles at the attic window', roll: ['dexterity', 11], to: 'gang.dusty', no: 'gang.window' });
scene('gang.door', { title: 'The girlfriend’s house', text: 'The door opens, and the father fills it completely. He’s sharpening a knife on a whetstone, and he doesn’t stop just because you’re here.\n\n“She’s studying,” he says. “Alone.”\n\nFrom upstairs comes a sound like somebody pulling a boot out of the mud.', options: [{ t: 'Explain that you’re here about a missing child', roll: ['charm', 14], do: (g) => (g.flags.byDoor = true), to: 'gang.dusty', no: 'gang.father' }, { t: 'Say that it must be the wrong house', to: 'spot' }] });
scene('gang.father', { title: 'The girlfriend’s house', enter: (g) => (hurt(g, 20), (g.flags.byDoor = false)), text: '“MISSING,” says the father, “is what YOU are going to be.”\n\nYou leave through the hedge.', options: [{ t: 'Try something else', to: 'spot' }] });
scene('gang.window', { title: 'The girlfriend’s house', text: 'The first pebble hits the wall, and the second one hits a cat. The third one goes right through the living room window, and inside you can hear the whetstone stop.', options: [{ t: 'Run around the block, and come back whistling', do: (g) => pass(g, 1), to: 'spot' }] });
scene('gang.dusty', {
	title: 'The attic',
	enter: (g) => {
		g.flags.dusty = true;
		give(g, 'lipstick');
	},
	text: (g) => `${g.flags.byDoor ? 'The father thinks about it. Then he yells something up the stairs, without letting go of the knife. Above your head a' : 'The'} window opens, and a boy looks out. His hair is standing straight up, and there’s lipstick on his chin, on his ear, and, for some reason, on his elbow.

“We were just talking,” says Dusty.

“Mikey has a game tonight.”

You can watch it work its way across his face. On one side there’s love, and on the other side there’s a level nine ranger.

“Oh man,” says Dusty. “Is it THURSDAY?” He’s already halfway down the drainpipe. Behind him the girl leans out and tosses you something small and golden.

“Keep it,” she says. “That stuff works on ANYBODY.”`,
	options: [{ t: 'Catch it', to: 'gang.check' }],
});
visit('bayside', 2, { when: (g) => g.quests.gang === 'open' && !g.flags.luke, t: 'Look for Luke', to: 'gang.library' });
scene('gang.library', {
	title: 'The library of Bayside',
	text: `Nine floors of books. Up on the seventh, at a long table under a green lamp, a boy is asleep with his face in a book the size of a door. He must have been here for days, because at some point somebody has dusted him.

At the far end of the room sits the librarian. She doesn’t look up. She doesn’t need to.

There’s a sign on the table that says SILENCE, and under it, smaller: THIS IS NOT ABOUT THE NOISE. THIS IS ABOUT WHAT THE NOISE WAKES UP.`,
	options: [
		{ t: 'Wake him, very gently', to: 'gang.luke' },
		{ t: 'Slide the book out from under his face', roll: ['dexterity', 15], to: 'gang.slide', no: 'gang.shh' },
	],
});
const learn = (g) => {
	// Everybody learns something.
	for (const h of party(g)) {
		const You = party(g).length > 1 ? `${h.name} has` : 'You’ve';
		const own = h.cls === 'bard' ? ['greatheal', 'ice', 'aura', 'rewind'] : [{ cleric: 'greatheal', wizard: 'ice', paladin: 'aura', thief: 'rewind' }[h.cls] ?? 'rewind'];
		h.spells = [...new Set([...h.spells, ...own])];
		const [s] = own;
		if (own.length > 1) note(g, `${You} learned all four spells of the tome.`, 'good');
		else note(g, `${You} learned: ${{ greatheal: 'the Tome of healing. Half of all health back, once a fight', ice: 'the Tome of ice: a wall, spikes, snowfall, or a frozen harbor', aura: 'the Tome of protection. Half of all damage for the rest of a fight, once a fight', rewind: 'the Tome of time. Back to the start of the fight, once a fight' }[s]}.`, 'good');
	}
	g.flags.luke = true;
};
scene('gang.luke', { title: 'The library of Bayside', enter: learn, text: (g) => '“Five more minutes,” says Luke.\n\nThen he sits up with an entire paragraph printed on his cheek and starts talking as if he’d never stopped. “It only has four spells, but each of them has an INTRODUCTION, and you can only ever learn one, it depends on who you are, look, THIS one’s yours.' + (hair(g) ? ' And this one. And this one. And... huh.”\n\nAll four of them are yours. The letters look a little embarrassed about it.\n\n' : '”\n\nAnd it is. The letters even scoot over a little to make room for you.\n\n') + '“What day is it?” says Luke. You tell him, and he goes white. “MIKEY,” he says, and he’s gone.', options: [{ t: 'Close the book. Quietly', to: 'gang.check' }] });
scene('gang.slide', { title: 'The library of Bayside', enter: (g) => (learn(g), pass(g, 10)), text: 'One finger goes under the chin, the other hand goes on the book, and you breathe out.\n\nIt slides. His head comes down on the table with a small, soft thud, and he smiles in his sleep.\n\nYou read all night long by the light of the green lamp. By morning you know something that you didn’t know before, and Luke is awake and staring at you.\n\n“That was the coolest thing I’ve ever slept through,” he says.', options: [{ t: 'Send him home', to: 'gang.check' }] });
scene('gang.shh', { title: 'The library of Bayside', text: 'The book slips. It’s a big book, and it’s a long way down to the floor.\n\nThe sound travels through all nine floors, turns around, and comes back.\n\nThe librarian stands up. She takes off her glasses, and you’ve never seen anybody take off their glasses like that.\n\n“Shhh,” she says.', options: [{ t: 'Fight the librarian', fight: 'librarian0', to: 'gang.luke', ran: 'gang.sorry' }, { t: 'Whisper that you’re sorry, and pay the fine', cost: (g) => price(g, 40), to: 'gang.sorry' }, { t: 'Get on your knees', to: 'gang.sorry' }] });
scene('gang.sorry', { title: 'The library of Bayside', text: 'She looks at you for a long time, and then she puts her glasses back on. All the lamps had gone out, you notice, because now they’re coming back on.\n\nLuke has slept through the entire thing. She walks over and taps him on the shoulder with one finger.\n\n“Closing time,” she says, almost kindly. It isn’t closing time. Nobody argues.', options: [{ t: 'Talk to Luke', to: 'gang.luke' }] });
for (const [at, spot] of [['double-deuce', 1], ['hemingway', 6]]) {
	visit(at, spot, { when: (g) => g.quests.gang === 'open' && !g.flags.bill && !late(g, 'bill'), t: 'Ask about Bill, the boy who took the short way', to: 'gang.short' });
	visit(at, spot, { when: billLost, t: 'Ask about Bill', to: 'gang.toolate' });
}
visit('shermer', 1, { when: billLost, t: 'Ask Mikey if there’s any news of Bill', to: 'gang.toolate' });
scene('gang.toolate', {
	title: 'Too late for Bill',
	enter: (g) => {
		g.flags.bill = g.flags.billLate = true;
		note(g, 'You came too late to save Bill. No reward.', 'bad');
	},
	text: (g) => `“They found him,” ${g.at === 'shermer' ? 'says Mikey, without looking up' : 'you hear'}. “The hunters from Hemingway did. He’d been lying out there for a week with burns on his leg, calling for help.”

He’s alive, but only just, and the doctor couldn’t save the leg. He’s at home now, in bed, with his face to the wall.

${g.at === 'shermer' ? '“He kept saying that somebody was coming,” says Mikey. “He was so sure of it. He said that I’d sent real adventurers.”' : '“He kept saying that somebody was coming,” they tell you. “He was so sure of it. He said that his friend had sent real adventurers.”'}

There’s nothing you can say to that, so you don’t.`,
	options: [{ t: 'Go on', to: 'gang.check' }],
});
scene('gang.short', { title: 'The short way', text: '“A kid?” The man puts down his glass. “Red jacket? Yeah, he asked me for the short way. I told him there is no short way. He said thanks, and took it.” He looks down at his hands. “I’ve heard somebody calling, out there, at night. I thought it was a trap. In that part of the forest it usually is.”\n\nHe draws the way for you on a napkin. It’s about five hours, and if that was Bill, he’s been lying out there for days.', options: [{ t: 'Go after him, now', do: (g) => (stop(g, 'bill'), pass(g, 5)), to: 'gang.bill' }, { t: 'Not today', to: 'town' }] });
scene('gang.bill', {
	title: 'The short way',
	text: `You hear him before you see him, because he’s telling himself a story, out loud, to stay awake.

Bill is sitting against a tree, white as a sheet. His ankle is the size of his head, and there are burns on his leg, round ones, that go right through the shoe. He can’t walk. “Mikey sent you,” he says. “I KNEW he would.”

“I tripped over THAT,” he says.

THAT is lying across the path, and it’s long and black and dead. It has a head like a boat and no eyes, and when you bend down, you see that behind the teeth there are more teeth. Something green has leaked out of it and eaten a hole in the ground, and you can’t see the bottom.`,
	options: [
		{ t: 'Carry him out, now', to: 'gang.carry' },
		{ t: 'Treat him here, first', note: 'uses a healing potion', off: (g) => (has(g, 'potion') ? '' : 'you don’t have a healing potion'), do: (g) => take(g, 'potion'), to: 'gang.treat' },
	],
});
const vial = (g) => {
	g.flags.bill = true;
	give(g, 'vial');
	reward(g, 'bill', 80);
};
scene('gang.carry', { title: 'The short way', enter: vial, text: 'You take him on your back. He weighs nothing at all, for the first kilometer.\n\nBefore you leave, he makes you fill a bottle with the green stuff. It’s the monster’s blood, and it eats through everything except for glass. “You can throw it at somebody,” says Bill through his teeth. “You always, ALWAYS loot the body.”\n\nAbout halfway home, the bushes on both sides of you stop making any noise.', options: (g) => [{ t: 'Put him down behind you', fight: pick(g, ['wolves', 'spider']), to: 'gang.check', ran: 'gang.check' }] });
scene('gang.treat', { title: 'The short way', enter: (g) => (vial(g), (g.flags.billAdvice = true)), text: 'You wash the burns and give him the potion in little sips, and after a while he stops shaking and starts to talk.\n\n“Something killed it,” he says. “I looked. It got caught between two rocks, and it couldn’t turn around. It’s all speed. In a narrow place it’s just a big stupid lizard.” He looks over at the thing. “There are more of them, where the dwarves are. I heard a dwarf say it: the whole mine’s full of them.”\n\nHe’s already filled a bottle with the green stuff. It’s the monster’s blood, and it eats through everything except for glass. “You can throw it at somebody,” says Bill. “You always, ALWAYS loot the body.”', options: [{ t: 'Take him home', to: 'gang.check' }] });
scene('gang.check', { title: 'On the way back', text: (g) => { const n = [g.flags.dusty, g.flags.luke, g.flags.bill].filter(Boolean).length; return n === 3 ? 'That’s all of them. Back in Shermer, there’s a lamp burning over a table with four chairs.' : `${n === 1 ? 'One' : 'Two'} of three. ${!g.flags.dusty ? 'Dusty is still in Shermer, in an attic. ' : ''}${!g.flags.luke ? 'Luke is still in the library in Bayside. ' : ''}${!g.flags.bill ? 'Bill is still somewhere out in the forest. They might know more at the Double Deuce, or in Hemingway.' : ''}`; }, options: back });
visit('shermer', 1, { when: (g) => g.quests.gang === 'open' && g.flags.dusty && g.flags.luke && g.flags.bill, t: 'Look in through the window', to: 'gang.home' });
scene('gang.home', {
	title: 'The table',
	enter: (g) => {
		if (g.flags.billLate) note(g, 'No reward: you came too late for Bill.', 'bad');
		else reward(g, 'gang', 150);
		finish(g, 'gang');
	},
	text: (g) => g.flags.billLate ? `Three of the chairs are taken, and nobody’s playing. Dusty and Luke are looking at the table. On the fourth chair there’s a red jacket.

“We’re waiting until he feels like it again,” says Mikey. “It might take a while.”

He doesn’t ask what took you so long. He only looks at you, and then he puts the dice back into the bowl, one after the other.` : `All four chairs are taken. Bill has his foot up on a cushion and is telling them all about the THING, which has already grown by two meters. Dusty has washed most of his face, and Luke is correcting everybody.

Mikey looks up over the top of the screen and sees you.

He doesn’t say thank you. He pulls up a fifth chair.`,
	options: [{ t: 'Sit down, and play one round', when: (g) => !g.flags.billLate, do: (g) => pass(g, 6), to: 'gang.play' }, { t: 'You have a dragon to see. Wave, and go', to: 'town' }],
});
scene('gang.play', { title: 'The table', enter: (g) => give(g, 'coin'), text: '“You’re in a village,” says Mikey. “It has one bar. A man falls off a horse.”\n\nYou play for six hours. You’re an elf called Kevin, and you die twice, and at one point you’re laughing so hard that you have to go outside for a minute. When was the last time that happened?\n\nAt the door he gives you a die, an old one, with the corners worn round. “It’s lucky,” says Mikey. “It rolls again if it doesn’t like what it sees. But only once, so don’t waste it on something stupid.”', options: back });

// ================================================================ Two-Eyed Willy

scene('arrive.goondock', {
	title: 'Goondock Cove',
	enter: (g) => begin(g, 'willy'),
	text: `Rain, seagulls, boxes. The whole town is packing up.

“The country club has bought the whole town,” says an old woman, holding a lamp that won’t fit into any of the boxes. “On Monday they’re tearing it down. For a golf course.”

From a window above her, four kids are looking down at you. One of them holds up a gold coin and puts a finger to his lips.`,
	options: [{ t: 'Go up and see them', do: (g) => (g.spot = 2), to: 'willy.attic' }, { t: 'Look around first', to: 'town' }],
});
visit('goondock', 2, { when: (g) => g.quests.willy !== 'done', t: 'Talk to the children in the attic', to: 'willy.attic' });
scene('willy.attic', {
	title: 'The attic on the hill',
	enter: (g) => begin(g, 'willy'),
	text: (g) => `“It’s a doubloon,” says a girl. “From Two-Eyed Willy. He was a pirate, and his ship is still down there somewhere, full of gold. If somebody found it, we could buy the town back.”

“He had TWO eyes?” says your companion. “That’s just a person.”

“He used both of them,” says the girl darkly.

The coin has three holes in it, and if you hold it up to the window, they line up exactly with the lighthouse, the rock, and the restaurant that’s closed for the season.

So that’s where the way down is: under the restaurant.

“We’d go ourselves,” says a boy, “but we have to be home for dinner.${g.flags.shuffled ? '” He looks at your belly with deep respect. “You’ve done the Ruffle Shuffle. You’re ready.”' : ' First, though.” He crosses his arms, and then they all cross their arms. “You have to do the Ruffle Shuffle.”'}`,
	options: [
		{ t: 'To the restaurant', when: (g) => g.flags.shuffled, to: 'willy.restaurant' },
		{ t: 'Do the Ruffle Shuffle. It’s a dance, with your belly out', when: (g) => !g.flags.shuffled, roll: ['charm', 12], to: 'willy.shuffle', no: 'willy.noshuffle' },
		{ t: 'Refuse. You have some dignity left', when: (g) => !g.flags.shuffled, do: (g) => (g.flags.noShuffle = true), to: 'willy.refuse' },
	],
});
scene('willy.shuffle', { title: 'The attic on the hill', enter: (g) => { give(g, 'icecream'); for (const h of party(g)) h.mp = figures(h).maxMp; g.flags.luck = (g.flags.luck ?? 0) + 1; g.flags.spirits = g.flags.shuffled = true; g.flags.noShuffle = false; note(g, 'You’re in very good spirits. Luck +1.', 'good'); }, text: 'So you climb up on a box and lift your shirt. You shake everything you’ve got, plus a few things that you didn’t know you had, and yes, you make the noise.\n\nAfterwards there’s a silence, the kind you only get after truly great music.\n\n“That,” says the boy, “was the best one EVER.” They have tears in their eyes. From a hiding place under the floorboards they bring you the holiest thing they own: a tub of magic chocolate ice cream. It hasn’t melted. It’s never going to melt.', options: [{ t: 'To the restaurant', to: 'willy.restaurant' }] });
scene('willy.noshuffle', { title: 'The attic on the hill', text: 'You climb up on a box. You lift your shirt. You move.\n\nIt’s bad. Nobody says anything, and everybody looks at the floor. Somewhere a clock is ticking. One of the kids pats you on the arm.', options: [{ t: 'To the restaurant', to: 'willy.restaurant' }] });
scene('willy.refuse', { title: 'The attic on the hill', text: '“Suit yourself,” says the boy.\n\nThe girl writes something down. “It’s just,” she says, “that it brings good luck. Everybody who went down there without doing it slipped.”\n\n“Slipped where?”\n\n“You’ll see.”', options: [{ t: 'To the restaurant', to: 'willy.restaurant' }] });
visit('goondock', 1, { when: (g) => g.flags.willyIn && g.quests.willy !== 'done', t: 'Go down again', to: 'willy.cellar' });
scene('willy.restaurant', {
	title: 'Fettuccini’s Restaurant',
	enter: (g) => (g.flags.willyIn = true),
	text: `The way to the pirate ship is under this restaurant. It’s closed for the season, but there are three people inside, and they’re printing money in the kitchen. So this is a gang of counterfeiters, Mama Fettuccini and her two sons, and you’re standing in their doorway.

“We are CLOSED,” says Mama Fettuccini. She’s wearing a beret, and an expression.`,
	options: [
		{ t: 'Order lunch, and slip down to the cellar while she curses at the stove', roll: ['charm', 13], to: 'willy.cellar', no: 'willy.caught' },
		{ t: 'Go in by the sea cave instead', to: 'willy.cave' },
	],
});
scene('willy.caught', { title: 'Fettuccini’s Restaurant', text: '“You want the TONGUE?” says Mama Fettuccini. “I give you the tongue.” You get the feeling that she isn’t talking about the menu.', options: [{ t: 'Fight the family', fight: 'fettuccini3', do: (g) => (g.flags.familyDown = true), to: 'willy.cellar', ran: 'town' }] });
scene('willy.cave', { title: 'The sea cave', text: 'You wait for the tide to go out, and then you wade in. It’s dark in there, and the ceiling is soft, and as a rule, ceilings shouldn’t be soft.\n\nThen it opens all of its eyes.', options: [{ t: 'Bats!', fight: 'bats', to: 'willy.cellar', ran: 'town' }] });
scene('willy.cellar', {
	title: 'The cellar',
	text: (g) => `Barrels, a printing press, and a chain on the wall, and at the end of the chain there’s a small Sicilian man, bald and absolutely livid.

He watches you come in, and you’re clearly not who he was going to yell at.

“INCONCEIVABLE!” he says.

${name(g)} opens the chain, and the little man rubs his wrists. “I was the brains,” he says. “The BRAINS! Have you heard of Plato? Aristotle? Morons. They chained me up because I corrected the spelling on the money.”

His eyes land on your bag, and on the bar of chocolate that’s sticking out of it.`,
	options: [
		{ t: 'Share your chocolate', do: (g) => (g.flags.sicilian = true), to: 'willy.friend' },
		{ t: 'Leave him. He’s very loud', do: (g) => (g.flags.sicilianLeft = true), to: 'willy.left' },
	],
});
scene('willy.friend', { title: 'The cellar', text: 'He takes it, and then he stops. He pushes one half over to you and one half over to himself, and then he switches them around, and then he switches them around again.\n\n“You have clearly poisoned the half in front of ME,” he says. “But you know that I would know that. So I can clearly not choose the half in front of YOU.” This goes on for six minutes, and then he eats both.\n\n“I like you,” says the Sicilian. “I’ll help you. Once. When you need brains.” He takes a look at your companion. “So: soon.”', options: [{ t: 'Go on, through the hole behind the fireplace', to: 'willy.traps' }] });
scene('willy.left', { title: 'The cellar', text: (g) => '“You’re leaving me? ME?” You can hear him for a very long time. He starts with your mother and then works his way back through the generations.\n\n' + (g.flags.familyDown ? 'Then he starts yelling for the family. Nobody comes.' : 'After that you hear other footsteps on the stairs, and his voice, suddenly very friendly. “They went THAT way,” says the Sicilian. “I can draw you a map.”'), options: (g) => (g.flags.familyDown ? [{ t: 'Good thing the family isn’t getting up anymore. Go on', to: 'willy.traps' }] : [{ t: 'Turn around, and fight', fight: 'fettuccini3', do: (h) => (h.flags.familyDown = true), to: 'willy.traps', ran: 'town' }]) });
scene('willy.traps', {
	title: 'The hall of traps',
	text: `The tunnel goes down. Somebody has painted an eye on the wall, and then, right next to it, a second one.

There’s a wire stretched across the floor at ankle height, and it’s pretty easy to spot. There’s another one at neck height, and that one isn’t.`,
	options: [
		{ t: 'Look for a third one', roll: ['intelligence', 13], to: 'willy.well', no: 'willy.trap' },
		{ t: 'Roll under it like an egg', roll: ['dexterity', 13], to: 'willy.well', no: 'willy.trap' },
	],
});
scene('willy.trap', { title: 'The hall of traps', enter: (g) => hurt(g, 35), text: 'There was a third one.\n\nA stone ball comes out of the wall, takes you along for a while, and drops you off at the bottom, right next to a skeleton with very similar posture.', options: [{ t: 'Get up. The skeleton didn’t', to: 'willy.well' }] });
/** Something valuable, but never the armor. */
const slip = (g) => {
	const h = g.hero;
	const list = [...h.gear.filter((x) => x !== 'mango').map((x) => ['gear', x]), ...['elixir', 'vial', 'growler', 'delta', 'icecream'].filter((x) => h.items[x]).map((x) => ['item', x]), ...(h.weapon.up ? [['edge', 'weapon']] : [])];
	hurt(g, 15);
	if (!list.length) return void gold(g, -Math.min(h.gold, 40));
	const [kind, x] = pick(g, list);
	if (kind === 'gear') h.gear = h.gear.filter((y) => y !== x), note(g, `Gone: ${THINGS[x] ?? x}.`, 'bad');
	else if (kind === 'item') h.items[x] -= 1, note(g, `Gone: ${THINGS[x] ?? x}.`, 'bad');
	else h.weapon.up -= 1, note(g, 'The edge of your weapon is gone (-1).', 'bad');
};
const THINGS = { cloak: 'the Cloak of No Peeking. You didn’t see it fall', lipstick: 'the lipstick', laser: 'the shoulder laser', rocketkey: 'the keys to the broken rocket', coin: 'the lucky d20', elixir: 'the Elixir of the Cockroach', vial: 'the vial of alien blood', growler: 'a boom growler', delta: 'the Delta Force whistle', icecream: 'the magic ice cream' };
scene('willy.well', {
	title: 'The wishing well',
	enter: (g, first) => {
		if (first && g.flags.noShuffle) {
			g.flags.slipped = true;
			slip(g);
		}
	},
	text: (g) => `${g.flags.slipped ? 'You slip.\n\nIt’s a stupid little slip, the kind where you still have time to think about it on the way down. You land on your back in the well, and something that you were really fond of floats off into the dark. From very far up, you could swear that you hear children laughing.\n\n' : ''}You’re standing at the bottom of a wishing well, with a small circle of sky high above you. The water is full of coins, hundreds of them, going back a hundred years.

“Those are somebody else’s wishes,” says ${name(g)}.`,
	options: [
		{ t: 'Take the coins', do: (g) => ((g.flags.wishes = true), gold(g, 130), (g.flags.luck = (g.flags.luck ?? 0) - 1), note(g, 'Luck -1. You can feel it.', 'bad')), to: 'willy.piano0' },
		{ t: 'Leave them', to: 'willy.piano0' },
		{ t: 'Throw one in', cost: 1, do: (g) => (g.flags.wish = true), to: 'willy.piano0' },
	],
});
visit('goondock', 6, { when: (g) => g.flags.wishes, t: 'Put the wishes back', cost: 130, do: (g) => ((g.flags.wishes = false), (g.flags.luck = (g.flags.luck ?? 0) + 1), note(g, 'Something lets go of the back of your neck. Luck +1.', 'good')), to: 'spot' });
const NOTES = ['do', 're', 'mi', 'fa', 'so', 'la'];
scene('willy.piano0', { title: 'The bone piano', enter: (g) => { g.tune = [0, 1, 2, 3].map(() => pick(g, NOTES)); g.played = 0; g.wrong = 0; }, text: (g) => `The tunnel ends at a door without a handle, and in front of the door there’s a piano. It’s made of bones, the whole thing, except for the keys. The keys are teeth.

You touch the lid, and it plays something all by itself, very softly:

${g.tune.join(' … ')}

Then it waits. Above you, the ceiling is waiting, too.`, options: [{ t: 'Sit down, and play it back', to: 'willy.piano' }] });
scene('willy.piano', {
	title: 'The bone piano',
	text: (g) => (g.played === 0 ? 'Your hands are hovering over the keys. They’re cold, and one of them has a filling.\n\nHow did it start again?' : `${g.tune.slice(0, g.played).join(' … ')} … and then?`),
	options: (g) => NOTES.map((n) => ({
		t: n, do: (h) => {
			if (h.tune[h.played] === n) h.played += 1;
			else {
				h.wrong += 1;
				hurt(h, 20);
				note(h, 'Wrong. A piece of the ceiling comes down, and it’s about the size of a cow.', 'bad');
			}
		}, to: () => (g.played >= 4 || g.wrong >= 4 ? 'willy.ship' : 'willy.piano'),
	})),
});
scene('willy.ship', {
	title: 'The Inferno',
	text: (g) => `${g.wrong >= 4 ? 'There isn’t much ceiling left. There isn’t much wall left either, so at least that solves the problem with the door.' : 'The last note hangs in the air, and the door swings open, slowly, like something that’s been practicing for this.'}

And there she is: a whole ship, in a lake, in a cave, in a light that comes from nowhere at all. Her sails are up. Nobody has laid eyes on her for three hundred years.

Below deck the crew is sitting around a table, and they’ve been dead for a while. Two-Eyed Willy is at the head of it, with two patches, both of them pushed up onto his forehead. Everybody has a heap of gold in front of them. In front of him there’s a pair of scales with his own share on it, weighed out to the last coin. It looks like a trap. It looks like the kind of trap that only goes off if somebody’s greedy.`,
	options: [
		{ t: 'Fill your pockets, and leave Willy his share', to: 'willy.fair' },
		{ t: 'Take everything. He’s not using it', to: 'willy.greed' },
	],
});
scene('willy.fair', {
	title: 'The Inferno',
	enter: (g) => {
		reward(g, 'willy', 1100);
		give(g, 'grenade');
		finish(g, 'willy');
	},
	text: `You take what’s on the table, and you leave what’s on the scales. You can’t be sure, but it looks to you like he nods. It might have been the tide.

In one of the chests, under all the pearls, there’s a golden ball with a cross on top, wrapped in its own instruction manual. THE HOLY HAND GRENADE OF PALESTINE, it says. FOR RABBITS, AND OTHERS.

When you come back out, the cliff opens up behind you, and the ship sails out into the morning all by herself, and the whole town is standing on the beach to see it. You put a handful of diamonds into the hands of the old woman with the lamp.

Nobody is going to mow anything.`,
	options: [{ t: 'Watch her until she’s gone', to: 'town' }],
});
scene('willy.greed', { title: 'The Inferno', enter: (g) => (g.loot = reward(g, 'willy', 1700)), text: 'You lift the last coin off the scales.\n\nThe scales go up, and somewhere under the ship something goes “click”. It’s a patient sound. It’s been waiting three hundred years for this.\n\nThen the cave starts to come in.', options: [{ t: 'Run', roll: ['speed', 12], to: 'willy.run2', no: 'willy.drop1' }] });
const drop = (g) => gold(g, -Math.round((g.loot ?? 1700) * 0.2));
scene('willy.drop1', { title: 'The Inferno', enter: drop, text: 'You trip over somebody’s leg, and it isn’t attached to anybody. One of the bags bursts.', options: [{ t: 'Leave it! Climb!', roll: ['strength', 12], to: 'willy.run3', no: 'willy.drop2' }] });
scene('willy.run2', { title: 'The Inferno', text: 'You run across the deck, over the plank, and along a beam that wasn’t there a moment ago and won’t be there a moment from now.', options: [{ t: 'Climb!', roll: ['strength', 12], to: 'willy.run3', no: 'willy.drop2' }] });
scene('willy.drop2', { title: 'The Inferno', enter: drop, text: 'You climb with one hand and hold on to the bag with the other, and that works great until you need both hands.', options: [{ t: 'Jump!', roll: ['dexterity', 12], to: 'willy.out', no: 'willy.drop3' }] });
scene('willy.run3', { title: 'The Inferno', text: 'Up the rigging you go, and onto the mast, and from the very top of it you can see a hole with daylight in it. It’s getting smaller.', options: [{ t: 'Jump!', roll: ['dexterity', 12], to: 'willy.out', no: 'willy.drop3' }] });
scene('willy.drop3', { title: 'The Inferno', enter: (g) => (drop(g), hurt(g, 30)), text: 'You hit the edge with your ribs and just hang there while the gold falls out of your pockets. It takes a long time, and you get to hear every single piece of it.', options: [{ t: 'Pull yourself out', to: 'willy.out' }] });
scene('willy.out', { title: 'The beach', enter: (g) => finish(g, 'willy'), text: 'You lie on the beach and breathe. Behind you, the cliff sits down like an old man.\n\nYou’ve got the gold, and you’ve got quite a lot of it. But the ship is gone, and Willy is gone, and when you walk back through town, people are still loading boxes onto carts.\n\nThe girl from the attic looks at you from the back of one of them. She doesn’t say anything. She doesn’t have to.', options: [{ t: 'Give the town enough to stay', cost: 300, do: (g) => (g.flags.goondock = true), to: 'town' }, { t: 'Look away', to: 'town' }] });

// ================================================================ Mango

const mangoLeft = (g) => !['done', 'lost'].includes(g.quests.mango);
const bodhisBoat = (g) => g.flags.bodhi && !g.flags.bodhiUsed;
visit('kapa', 6, { when: (g) => mangoLeft(g) && (g.flags.islandmap || bodhisBoat(g) || g.seen['mango.sailor']), t: 'Go to the island', to: 'mango.boat' });
visit('kapa', 6, { when: (g) => mangoLeft(g) && !g.flags.islandmap && !bodhisBoat(g) && !g.seen['mango.sailor'], t: 'Talk to the nervous man with the cane', to: 'mango.sailor' });
scene('mango.sailor', { title: 'Kapa harbor', text: 'He’s dressed all in white, from his hat down to his shoes. There’s a ball of amber on the end of his cane, and in the amber there’s a mosquito.\n\n“I had a park,” he says. “We spared no expense. It had a DINING ROOM.” Every time a door slams somewhere, he ducks behind the cane. “There’s one left in there who was never like the others. She’s a raptor, but she only ever wanted somebody to run with.”', options: [{ t: 'Ask what kind of park it was', to: 'mango.sailor2' }] });
scene('mango.sailor2', { title: 'Kapa harbor', text: '“Dinosaurs,” he says. “Real ones. My scientists were so busy asking whether they could that they didn’t stop to ask whether they should.”\n\nHe looks out at the sea. “I’ll take you over. It costs what it costs. But I’m not getting off the boat.”', options: back });
scene('mango.boat', {
	title: 'Kapa harbor',
	text: 'Isla Nublada is half a day to the east. It has its very own cloud.',
	options: [
		{ t: 'Use the River Squad’s map, and row', when: (g) => g.flags.islandmap, to: 'mango.over' },
		{ t: 'Call in Bodhi’s favor', when: bodhisBoat, do: (g) => (g.flags.bodhiUsed = true), to: 'mango.over' },
		{ t: 'Pay the man with the cane', when: (g) => g.seen['mango.sailor'], cost: (g) => price(g, 180), to: 'mango.over' },
		{ t: 'Another day', to: 'town' },
	],
});
scene('mango.over', {
	title: 'Isla Nublada',
	enter: (g) => {
		begin(g, 'mango');
		pass(g, 6);
		g.at = 'nublada';
	},
	text: `You climb out onto a dock, and by the time you have both feet on it, the boat is already drifting away without you.

There’s a gate, and a road, and a car without any horses, lying on its back with its lights still on. It’s raining. And from very far away, at regular intervals, comes a sound like somebody slamming a door the size of a church.

There’s a banner in the car that says WHEN DINOSAURS RULED THE EARTH. Something has taken a bite out of it.`,
	options: [{ t: 'Go to the power shed, and switch the fences back on', to: 'mango.shed' }, { t: 'Leave the lights off, and follow the tracks', to: 'mango.dark' }],
});
scene('mango.shed', { title: 'The power shed', text: 'You pump the handle, and then you push the buttons, one after the other: gate, harbor, visitor center. Somewhere a deep hum starts up, and the lights come back on.\n\nAn arm lands on your shoulder. “Oh, thank God,” you say, and turn around.\n\nIt’s just the arm.\n\nThen something very small steps out from behind the pipes and chirps, and then five more of them do.', options: [{ t: 'Fight', fight: 'compies', do: (g) => (g.flags.power = true), to: 'mango.rex', ran: 'mango.rex' }] });
scene('mango.dark', { title: 'Isla Nublada', enter: (g) => pass(g, 3), text: 'You make your way through grass that’s taller than you are. Do NOT go into the long grass, somebody once told you, and now you finally get why, because parts of it are moving, in straight lines.', options: [{ t: 'Stand completely still', roll: ['constitution', 13], to: 'mango.rex', no: 'mango.grass' }, { t: 'Move only when the wind moves', roll: ['dexterity', 14], to: 'mango.rex', no: 'mango.grass' }] });
scene('mango.grass', { title: 'The long grass', text: 'They’re tiny. They’re no bigger than chickens, and one of them tilts its head at you and chirps, and it’s honestly adorable.\n\nThen you see how many of them there are.', options: [{ t: 'Fight', fight: 'compies', to: 'mango.rex', ran: 'mango.rex' }] });
scene('mango.rex', {
	title: 'The visitor center',
	text: (g) => `You make it to the visitor center and shut the door behind you. It’s a glass door, so that’s going to help a lot.

There’s a glass of water on the table. A ring appears in it, and then another one.

${name(g)} is staring past you at the window, and has stopped breathing. You turn around, very slowly. The window is full. It’s full of one eye.`,
	options: [{ t: 'Don’t move', to: 'mango.still' }, { t: 'Run', to: 'mango.run' }],
});
scene('mango.still', { title: 'The visitor center', text: 'You don’t move. You don’t blink. Your nose itches, and it itches more than any nose has ever itched in the history of noses.\n\nThe eye looks at you, and then at the coat rack, and it can’t decide. It breathes out, and the window turns white, and by the time you can see through it again, there’s nothing out there but rain.\n\n“It can’t see us if we don’t move,” whispers your companion. “I read that.”\n\n“Is that true?”\n\n“I read it on a cereal box.”', options: [{ t: 'Go out by the back door', to: 'mango.pen' }] });
scene('mango.run', { title: 'The visitor center', enter: (g) => (hurt(g, 50), pass(g, 1)), text: 'You run, and it comes right through the wall. It didn’t have to do that, because there was a door. It just enjoys it.\n\nYou get out through a window, over a counter, and under a car. It bites into the outhouse, roof and all, and then it just stands there with the roof in its mouth, looking very pleased with itself. It’s already forgotten all about you.', options: [{ t: 'Crawl to the back of the building', to: 'mango.pen' }] });
scene('mango.pen', {
	title: 'The raptor pen',
	text: `Behind the building there’s a cage with walls as high as a house, and there’s a hole in it.

And in the hole hangs a raptor. She’s orange, like a sunset, with dark stripes, and there’s a wire around one of her legs, and the more she pulls on it, the tighter it gets. She hears you coming, and she stops.

She looks at you, and it’s not the way an animal looks at you. First she looks at your weapon, then at your hands, and only then at your face. She’s working out whether you’re here to hurt her or to help.

There’s a tag around her neck. MANGO, it says.`,
	options: [
		{ t: 'Cut her free, and step back', roll: ['charm', 12], to: 'mango.free', no: 'mango.bite' },
		{ t: 'Hold up one hand, as if you knew what you were doing', roll: ['charm', 17], to: 'mango.cool', no: 'mango.bite' },
		{ t: 'Attack while she can’t move', to: 'mango.attack' },
	],
});
scene('mango.bite', { title: 'The raptor pen', enter: (g) => hurt(g, 20), text: 'She bites you. It’s a small bite, though. It’s more of a comma than a period.\n\nThen she goes completely still again and looks at the wire, and then at you, and you get the impression that it was a question.', options: [{ t: 'Cut the wire anyway', to: 'mango.free' }, { t: 'That’s enough. Attack', to: 'mango.attack' }] });
const joined = (g) => {
	give(g, 'mango');
	finish(g, 'mango');
};
scene('mango.free', { title: 'The raptor pen', enter: joined, text: 'The wire snaps, and you step back with your hands open.\n\nShe could kill you right now, and you both know it. She walks around you once, clicking, and smells your neck.\n\nThen she lies down in front of you, looks back over her shoulder, and waits.\n\n“No,” says your companion. “No, no, no.”\n\nYou get on.', options: [{ t: 'Hold on', to: 'mango.home' }] });
scene('mango.cool', { title: 'The raptor pen', enter: joined, text: 'You hold up one hand and bend your knees. “Easy,” you say. “Eyes on me.” You’ve never done this before. You’ve never even seen anybody do this before.\n\nShe tilts her head. Then she climbs down out of the hole all by herself, slides right out of the wire, and stands there in front of you with her nose exactly one finger away from your palm.\n\n“How did you KNOW that would work?” says your companion.\n\n“Know?” you say, very quietly.', options: [{ t: 'Get on, before your knees give way', to: 'mango.home' }] });
scene('mango.home', { title: 'Isla Nublada', enter: (g) => (g.at = 'kapa'), text: 'She runs like something that’s been waiting years for this. She runs through the grass, and the grass gets out of the way. She runs past the big one, and it looks up and decides to let this one go. And then she runs right off the end of the dock.\n\nIt turns out that they can swim.\n\nOn the beach in Kapa, two hundred surfers all turn around at once. “Dude,” says one of them.', options: back });
scene('mango.attack', { title: 'The raptor pen', text: 'You raise your weapon, but she doesn’t even look at it. She looks past you, to the left, and then past you, to the right.\n\nAnd that’s when the attack comes. Not from the front, but from the side, from the other two that you didn’t even know were there.\n\nClever girl.', options: [{ t: 'Fight for your life', fight: 'raptors', to: 'mango.alone', ran: 'mango.alone' }] });
scene('mango.alone', { title: 'Isla Nublada', enter: (g) => ((g.quests.mango = 'lost'), (g.at = 'kapa')), text: 'You make it off the island, and you’re not quite sure how. It had something to do with the sea, and a lot to do with screaming.\n\nWhen you look back, she’s standing on the dock, orange, in the rain, with a piece of wire still around her leg, and she watches you until you’re out of sight. She would have run with you. You know that now. She would have run with you for as long as there was ground.', options: back });
void go, clue;
