// The seven side quests. Each one hangs on spots of the towns (VISITS) and ends
// with finish(g, id).
import { arrive, bard, begin, clue, finish, give, go, gold, has, health, is, mate, note, pass, pick, price, scene, take, VISITS } from '../game.js';
import { figures } from '../combat.js';
import { WEAPONS } from '../rules.js';

const visit = (at, spot, v) => VISITS.push({ at, spot, ...v });
const back = [{ t: 'Go on', to: 'town' }];
const name = (g) => mate(g).name;

// ================================================================ the fire

for (const s of [1, 2, 3, 4, 7]) visit('nakatomi', s, { when: (g) => g.quests.fire !== 'done', t: 'Help to put out the fire', to: 'fire', look: 'The old town is burning. You can feel it on your teeth.' });
scene('arrive.nakatomi', {
	title: 'Port Nakatomi',
	enter: (g) => begin(g, 'fire'),
	text: `You smell the city before you see it. Then you see it, and it is orange.

The old town of Port Nakatomi is burning around the foot of a very tall tower. People carry buckets, children, and in one case a piano. A guard with no shoes sits on the steps, holding a piece of glass that was in his foot until a moment ago.

“Come out to the coast,” he says. “We will get together. Have a few laughs.”

A roof falls in. It sounds like applause.`,
	options: [{ t: 'Help', to: 'fire' }, { t: 'Look around the city first. It has been burning for a week, it will wait', to: 'town' }],
});
scene('fire', {
	title: 'The fire',
	text: (g) => `Two streets are gone, and three are thinking about it. The wind comes from the sea. Everybody is doing something, and nobody is doing the same thing.

“We need ONE plan,” says the guard. “Any plan. I have been making it up as I go along since the roof.”

${name(g)} looks at you. So does everybody else. It is that face of yours.`,
	options: [
		{ t: 'Get everybody into one line, with buckets', roll: ['charm', 13], to: 'fire.line', no: 'fire.bad' },
		{ t: 'Pull down a house, so that the fire has nowhere to go', roll: ['strength', 14], to: 'fire.house', no: 'fire.bad' },
		{ t: 'Up the tower, across the roof, and burst the tank', roll: ['dexterity', 15], to: 'fire.roof', no: 'fire.fall' },
		{ t: 'Work out where the wind will be in an hour', roll: ['intelligence', 13], to: 'fire.wind', no: 'fire.bad' },
		{ t: 'Magic. Water is also a kind of fire, if you think about it', when: (g) => is(g, 'wizard'), to: 'fire.magic' },
		{ t: 'Pray for rain', when: (g) => is(g, 'cleric'), to: 'fire.pray' },
		{ t: 'Sing something slow', when: (g) => bard(g), to: 'fire.sing' },
	],
});
const burnt = [{ t: 'Into the smoke. Somebody may still be in there', to: 'fire.smoke' }];
scene('fire.line', { title: 'The fire', enter: (g) => pass(g, 5), text: 'You climb on a barrel and tell them that they are not three hundred people with buckets. They are one person with six hundred arms.\n\nThere is a pause, in which everybody imagines this. Then they form a line. It goes from the harbor to the flames, and it does not stop for five hours, and somewhere in the middle of it two people fall in love.', options: burnt });
scene('fire.house', { title: 'The fire', enter: (g) => pass(g, 4), text: 'You put your shoulder against the corner of an empty house. It is a good house. It has a little cat carved over the door. “Sorry,” you say to the cat.\n\nIt goes down like a tired man. The fire comes around the corner, looks at the gap, and has to stay where it is.', options: burnt });
scene('fire.roof', { title: 'The fire', enter: (g) => pass(g, 2), text: 'Forty floors. On the roof there is a tank as big as a house, and a fire hose. You open the first with a kick, and tie the second around your waist, because the roof is now also on fire.\n\nYou promise yourself never to even think about going up in a tall building again. Then you jump.\n\nThe water arrives in the old town a moment before you do. Through a window. Everybody saw it.', options: burnt });
scene('fire.wind', { title: 'The fire', enter: (g) => pass(g, 4), text: 'You lick a finger. You draw in the ash. “In an hour,” you say, “it turns.” They wet the west side, where nothing is burning, and look at you as if you were mad.\n\nIn an hour it turns. The fire runs into wet wood, and stands there, feeling stupid.', options: burnt });
scene('fire.magic', { title: 'The fire', enter: (g) => pass(g, 2), text: 'You explain to the fire that it is, seen in the right way, a very excited kind of water. It takes a while. It is not a bright fire, in that sense.\n\nThen, slowly, it agrees. The old town is not burning. It is, for about a minute, raining upwards.', options: burnt });
scene('fire.pray', { title: 'The fire', enter: (g) => pass(g, 3), text: 'You kneel in the street and ask for rain. Nothing happens. You ask politely. Nothing happens. You mention, in passing, how many of the people here give to the collection.\n\nIt rains so hard that the fish go up the street to have a look.', options: burnt });
scene('fire.sing', { title: 'The fire', enter: (g) => pass(g, 3), text: 'You sing something slow. The people stop running. The wind stops, to listen. The fire gets smaller, and smaller, and sways a little from side to side, like a lighter at a concert.\n\nOn the last note it goes out. Four hundred people hold up their buckets and scream your name.', options: burnt });
scene('fire.bad', { title: 'The fire', enter: (g) => (health(g, -16), pass(g, 8)), text: 'It is a good idea. It is a good idea for a different fire.\n\nAnother street goes. You go on anyway, without a plan, with a wet blanket, for eight hours, until your eyebrows are a memory. In the morning the fire has got tired before you did.', options: burnt });
scene('fire.fall', { title: 'The fire', enter: (g) => (health(g, -24), pass(g, 6)), text: 'You reach the roof. The roof does not reach you.\n\nYou come down through floors thirty-nine to thirty-six, and leave the building with some dignity, by the stairs, barefoot, over glass. The tank bursts by itself, from embarrassment. It works. Nobody will believe that this was the plan.', options: burnt });
scene('fire.smoke', {
	title: 'In the smoke',
	text: `The flames are out. The smoke is not. You are in the old town, and you cannot see your own hands.

There are three streets, or three walls. You stand still and listen.

On the left, something barks. Straight ahead, a man is yelling numbers. On the right, unbelievably, somebody is snoring.`,
	options: [{ t: 'Toward the barking', to: 'fire.pet' }, { t: 'Toward the yelling', to: 'fire.store' }, { t: 'Toward the snoring', to: 'fire.inn' }],
});
scene('fire.pet', {
	title: 'In front of the pet shop',
	enter: (g) => {
		g.flags.biscuits = true;
		if (is(g, 'paladin', 'bard')) g.flags.pink = true;
		note(g, g.flags.pink ? 'You have: special pet biscuits. One of them is pink, and smells really sweet.' : 'You have: special pet biscuits.', 'good');
		finish(g, 'fire');
	},
	text: (g) => `You carry out eleven puppies, a snake, and a parrot that is resting. The owner cries into the parrot.

“Take these,” he says. “My own recipe. No animal can say no to them. I tried one. I bit the postman.”

It is a paper bag of biscuits.${g.flags.pink ? ' One of them is pink. It smells of strawberries, and of something else: of being right all the time. He looks at you, at your ' + (bard(g) ? 'hair' : 'shining armor') + ', and nods. “That one is for somebody special,” he says. “You will know. She will tell you.”' : ''}`,
	options: back,
});
scene('fire.store', {
	title: 'In front of the general store',
	enter: (g) => {
		if (g.hero.armor.id !== 'mithril' && g.hero.armor.id !== 'xeno') give(g, 'fireproof');
		else g.flags.overalls = true;
		finish(g, 'fire');
	},
	text: `“BUCKETS!” yells the man in the doorway. The door is gone. So is most of the store. “LOVELY BUCKETS! ONE CAREFUL OWNER!”

You carry him out over your shoulder. He sells you a hat on the way.

“You saved my life,” he says outside, in a normal voice, which is strange to hear. “Here. Overalls. They were in the window for the whole fire.” He turns them around. There is not a mark on them. “FREE OF CHARGE,” he adds, and has to sit down.`,
	options: back,
});
scene('fire.inn', {
	title: 'In front of the inn',
	enter: (g) => {
		g.flags.duck = true;
		pass(g, 10);
		note(g, 'You have: a tattoo of an angry duck. It opens the River Squad Boathouse.', 'good');
		finish(g, 'fire');
	},
	text: `You follow the snoring up a staircase, into a room, to a bed. The innkeeper is in it. You lie down next to him, just for a second, because the smoke is so heavy, and the bed is so soft.

You wake up in a cellar. Your arm hurts. Eleven people in the same shirt are standing around you, beaming.

“You went into a burning house for a stranger,” says the biggest one. “You are one of us now.” You look at your arm. It is a duck. It is a very angry duck.

“I did not ask for this,” you say.

“Nobody does,” they say, all together. “Quack.”`,
	options: back,
});

// ================================================================ the River Squad

visit('boathouse', 1, { t: 'Ask nicely for a boat', to: 'squad.boat' });
visit('boathouse', 2, { t: 'Ask nicely for a boat', to: 'squad.boat' });
visit('boathouse', 1, { t: 'Say something rude about ducks', to: 'squad.rude', when: (g) => !g.flags.islandmap && !g.flags.brawled });
scene('squad.boat', {
	title: 'A boat',
	text: '“Where to?” Members travel for free. Members also row.',
	options: [
		{ t: 'Up the river, to the foot of the mountains', to: 'squad.up' },
		{ t: 'Down the river, to Bayside and the coast', do: (g) => (pass(g, 8), arrive(g, 'bayside')) },
		{ t: 'Into the forest, to a landing near Hemingway', do: (g) => (pass(g, 6), arrive(g, 'hemingway')) },
		{ t: 'Nowhere, thank you', to: 'spot' },
	],
});
scene('squad.up', { title: 'Up the river', enter: (g) => (pass(g, 14), (g.flags.gate = true)), text: 'They sing while they row. All the songs are about ducks, except for one, and that one is about a goose, and it is very sad.\n\nIn the evening the Horns stand in front of you, black, with snow on their shoulders. On the highest peak there is a light. It moves.\n\n“This is as far as we go,” says the biggest one. “Up there it is a different bird.”', options: [{ t: 'Get out at the foot of Crom’s Peak', do: (g) => arrive(g, 'crom') }] });
scene('squad.rude', { title: 'It goes quiet', text: 'You say it. Somebody drops an oar.\n\n“You are tired,” says the biggest one, slowly. “You had a long way. We did not hear that.” Everybody breathes again.', options: [{ t: 'Apologize', to: 'spot' }, { t: 'Say it again, with gestures', to: 'squad.ruder' }] });
scene('squad.ruder', {
	title: 'It goes very quiet',
	text: 'Somewhere, a real duck leaves.\n\n“Outside,” says the biggest one. In the ring of rope three of them take off their shirts. All of the ducks look angry, but these three look personally insulted.\n\n“You choose,” they say. “That is the rule. Fists only, and you alone.”',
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
	text: (g) => `Your opponent lies on his back and looks at the sky for a while. Then he laughs.${g.flags.quiet ? ' It is the first sound anybody has heard from him since spring. Two of the others start to cry.' : ''}

“Nobody ever says it twice,” he says. He reaches into his boot. “Here. I won this from a man with a cane, and I have never had the nerve. There is an island, east of Kapa. He said that they had spared no expense.” He thinks. “He was running when he said it.”

It is a map. In the middle somebody has written CLEVER, and underlined it three times.`,
	options: back,
});

// ================================================================ Donut

visit('nakatomi', 4, { when: (g) => g.quests.fire === 'done' && !g.quests.donut, t: 'Ask what is wrong', to: 'donut' });
visit('nakatomi', 4, { when: (g) => g.flags.donutbag, t: 'Put the cat on the counter', to: 'donut.home' });
scene('donut', {
	title: 'The Lazy Duck Inn',
	enter: (g) => begin(g, 'donut'),
	text: `The innkeeper is awake. That is how you know that it is serious.

“My cat,” he says. “Donut. White, fluffy, a small crown. She kept the rats away. All of them. There is a plague in this city that has not happened, and it has not happened because of her.” Something runs over his foot. “Since the fire she is gone. And they know.”

He leans closer. “She swears,” he says. “I should warn you. She swears a lot.”`,
	options: [{ t: 'Say that you will find her', to: 'donut.search' }],
});
visit('nakatomi', 4, { when: (g) => g.quests.donut === 'open' && !g.flags.donutbag, t: 'Think about where a cat would go', to: 'donut.search' });
scene('donut.search', {
	title: 'Looking for Donut',
	text: 'White, fluffy, a crown. She cannot be hard to find, in a city that has just burned black.',
	options: [
		{ t: 'Search the roofs', roll: ['dexterity', 12], to: 'donut.roofs', no: 'donut.slip', when: (g) => !g.flags.dRoofs },
		{ t: 'Ask at the fish market', roll: ['charm', 12], to: 'donut.fish', no: 'donut.nofish', when: (g) => !g.flags.dFish },
		{ t: 'Follow the rats, down into the sewers', to: 'donut.sewers' },
		{ t: 'Later', to: 'town' },
	],
});
scene('donut.roofs', { title: 'The roofs', enter: (g) => ((g.flags.dRoofs = g.flags.dHint = true), pass(g, 2)), text: 'White hair on a chimney. A small paw print, in soot, and next to it, scratched into the slate with one claw, a word that you would not say in front of your grandmother.\n\nThe prints lead to an iron grate behind city hall. They go in. None come out.', options: [{ t: 'Go on', to: 'donut.search' }] });
scene('donut.slip', { title: 'The roofs', enter: (g) => ((g.flags.dRoofs = true), health(g, -10), pass(g, 2)), text: 'Slate is slippery when it is wet. It is also slippery when it is dry. You find out about both.\n\nFrom the gutter you can see a cat. It is not the right cat. It is laughing, though.', options: [{ t: 'Climb down what is left', to: 'donut.search' }] });
scene('donut.fish', { title: 'The fish market', enter: (g) => ((g.flags.dFish = g.flags.dHint = true), pass(g, 1)), text: '“White? With a CROWN?” The man points at the four scratches on his nose. “She told me that my mackerel was a disgrace, and that so was I. Then she heard something under the street, and her tail went like THIS.” He shows you, with his whole body.\n\n“Down the grate she went. She said, and I am quoting: ‘Mommy is going to work.’”', options: [{ t: 'Go on', to: 'donut.search' }] });
scene('donut.nofish', { title: 'The fish market', enter: (g) => ((g.flags.dFish = true), pass(g, 1)), text: 'Nobody has seen a cat. Everybody has seen your purse. You leave with four kilos of mackerel and no information.', options: [{ t: 'Go on', to: 'donut.search' }] });
visit('nakatomi', 10, { when: (g) => g.quests.donut === 'open' && !g.flags.donutbag, t: 'Climb down', to: 'donut.sewers' });
scene('donut.sewers', {
	title: 'The sewers',
	enter: (g) => pass(g, 1),
	text: (g) => `You climb down. It is warm. It smells like a decision somebody else made.

You pass a big empty room with four beds and forty pizza boxes. Whoever lived here had good taste in toppings, and has moved out in a hurry: there is a note on the door that says THE RENT WAS RADICAL.

${g.flags.dHint ? 'The paw prints go on, into the dark, straight down the middle, as if she owned it.' : 'You have no idea which way to go. Then the walls start to move, and the walls are rats.'}`,
	options: (g) => (g.flags.dHint ? [{ t: 'Follow the prints', to: 'donut.court' }] : [{ t: 'Fight your way through', fight: 'rats', to: 'donut.court', ran: 'town' }]),
});
scene('donut.court', {
	title: 'The court of the Rat King',
	text: `A hall as big as a church. In the middle, on a throne of bones and lost gloves, sits something that used to be nine rats, and has not stopped arguing about it.

In front of it stands a small white cat with a crown.

“You call this a PLAGUE?” she says. “I have COUGHED UP better plagues. I had a cold in the spring that would have your whole family in the ground, you nine-assed son of a sewer pipe.”

She is bleeding from one ear. There are two hundred rats behind her. She sees you.

“I am WINNING,” says Donut.`,
	options: [
		{ t: 'Help her', fight: 'ratking', to: 'donut.helped', ran: 'town' },
		{ t: 'Tell her that of course she is, and that she is magnificent', roll: ['charm', 15], to: 'donut.magnificent', no: 'donut.notenough' },
	],
});
scene('donut.notenough', { title: 'The court of the Rat King', text: '“She is lovely,” you say. “So brave, for such a small cat.”\n\nIt goes quiet. Even the rats take a step back.\n\n“SMALL?” says Donut.\n\nShe is so angry that she forgets the Rat King. He does not forget you.', options: [{ t: 'Fight', fight: 'ratking', edge: { surprised: true }, to: 'donut.helped', ran: 'town' }] });
scene('donut.helped', { title: 'The court of the Rat King', enter: (g) => (g.flags.donutbag = true), text: 'The Rat King falls apart into nine rats, who look at each other for the first time in years, and leave in nine directions.\n\n“You are welcome,” says Donut.\n\nYou are covered in things. She is licking a paw. “I loosened him for you,” she says. “Carry me. Not like THAT. What are you, an ape?”', options: [{ t: 'Carry her up', do: (g) => (g.at = 'nakatomi'), to: 'donut.carry' }] });
scene('donut.magnificent', { title: 'The court of the Rat King', enter: (g) => (g.flags.donutbag = true), text: '“Look at her,” you say, loudly. “Look at that coat. Those eyes. I have seen queens, and they looked like THAT?” You point at a bucket. “She is the most terrifying thing I have ever seen. I almost feel sorry for him.”\n\nDonut grows. You could swear that she grows.\n\n“You hear that?” she says to the Rat King. “That is a person with TASTE.”\n\nYou do not see what happens next. It is too fast, and at one point you have to look away. When it is over, there is a throne, and she is sitting on it.\n\n“Now carry me,” says Donut.', options: [{ t: 'Carry her up', do: (g) => (g.at = 'nakatomi'), to: 'donut.carry' }] });
scene('donut.carry', { title: 'Port Nakatomi', text: 'She comments on everything the whole way: your walk, your hair, your breathing. By the time you are back in the light you know eleven new words.', options: [{ t: 'To the inn', to: 'donut.home' }] });
scene('donut.home', {
	title: 'The Lazy Duck Inn',
	enter: (g) => {
		g.flags.donutbag = false;
		give(g, 'elixir');
		finish(g, 'donut');
	},
	text: `The innkeeper cries. Donut lets him, for about four seconds.

“Enough,” she says. “You are getting it on the fur.”

He gives you a bottle, the size of a thumb, with something brown and shiny in it. “Elixir of the Cockroach,” he says. “They survive everything, you know. This is how.” You decide not to ask what is in it. A small leg floats by.

Donut sits down on the counter, and looks at your bag.`,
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
		note(g, 'Donut has joined you. More or less.', 'big');
	},
	text: (g) => `She sniffs. Her eyes get very large.

She eats it slowly, with her back to you. Then she says, to the wall: “It is acceptable.”

She walks up your arm${bard(g) ? ', sits down on your shoulder, and looks at your hair. “Finally,” says Donut. “Somebody who makes an EFFORT.” Something behind her eyes hums, and glows red for a moment. A lamp across the room explodes. “That was already broken,” she says' : ', into your bag, onto your clean shirt, and turns around three times. There is a sound. There is a smell. “That is for the ‘small’ thing,” says a voice from the bag, although you may not even have said it'}.

The innkeeper looks at you with pity. “She likes you,” he says.`,
	options: back,
});
scene('donut.normal', { title: 'The Lazy Duck Inn', text: 'She eats it. She chews for a long time. “I have licked things off this floor,” says Donut, “that I think about more fondly.”\n\nThen she goes back to work. Under the floor, something small begins to scream.', options: back });
scene('donut.soap', { title: 'The Lazy Duck Inn', enter: (g) => (g.flags.soap = true), text: 'It tastes like soap.\n\nDonut does not say anything. In all the time you know her, it is the only time that she does not say anything. She just looks at you, and somewhere, in a very small book, a very small claw writes down your name.', options: back });

// ================================================================ Miri

scene('arrive.stars-hollow', {
	title: 'Stars Hollow',
	enter: (g) => begin(g, 'miri'),
	text: `Everybody in Stars Hollow talks very fast, because nobody has slept for a month and they are afraid of the pauses.

“There is something in the village, it comes at night, it bites people, not badly, it bit Kirk, it said sorry to Kirk, who says sorry, we are thinking about a festival,” says a woman with coffee, all in one go. “Do you want coffee?”

There is garlic on every door. On the last house, at the edge of the village, there is none.`,
	options: [{ t: 'Say that you will look into it', to: 'town' }],
});
visit('stars-hollow', 1, { when: (g) => g.quests.miri === 'open' && !g.flags.metMiri, t: 'Stand watch here tonight', to: 'miri.night' });
visit('stars-hollow', 4, { when: (g) => g.quests.miri === 'open' && !g.flags.metMiri, t: 'Look for footprints around the church', roll: ['intelligence', 13], to: 'miri.prints', no: 'miri.noprints' });
visit('stars-hollow', 5, { when: (g) => g.quests.miri === 'open' && g.flags.metMiri, t: 'Knock', to: 'miri.cottage' });
scene('miri.night', { title: 'Stars Hollow, at night', enter: (g) => pass(g, ((23 - g.hour + 24) % 24) || 1), text: (g) => `You sit in the gazebo. The lamps go out, one after the other, and nobody is turning them off.

At midnight somebody is sitting next to you. She is small, and pale, and her teeth are very clean.

“I am so sorry,” she says. “I really am. It will only take a second.”

${name(g)} says something, but it comes from far away.`, options: [{ t: 'Fight her off', fight: 'miri', edge: { surprised: true }, do: (g) => (g.flags.miriFought = true), to: 'miri.stop', ran: 'town' }, { t: 'Ask her name', roll: ['charm', 14], to: 'miri.talk', no: 'miri.bite' }] });
scene('miri.bite', { title: 'Stars Hollow, at night', enter: (g) => health(g, -Math.round(figures(g.hero).maxHp * 0.3)), text: '“Oh, that is so nice of you to ask,” she says, and bites you.\n\nIt does take only a second. “Miri,” she says afterwards, wiping her mouth. “My name is Miri. I feel terrible about this. Do you want to sit down?”', options: [{ t: 'Sit down', to: 'miri.talk' }] });
scene('miri.stop', { title: 'Stars Hollow, at night', text: '“Stop!” she says. “Please. You are very good at this. I give up, I hate it, I hated it the whole time.”\n\nShe sits down on the steps, and pulls her sleeves over her hands.', options: [{ t: 'Finish it', to: 'miri.kill' }, { t: 'Listen', to: 'miri.talk' }] });
scene('miri.prints', { title: 'Behind the church', text: 'Small feet. No shoes. They come from the last house in the village, the one with no garlic, and they go back there. Next to them, every time, the round prints of a goat, going the other way. The goat came to visit. It has stopped coming.', options: [{ t: 'Go to the last house', to: 'miri.cottage' }] });
scene('miri.noprints', { title: 'Behind the church', enter: (g) => pass(g, 2), text: 'You find eleven footprints. After two hours you notice that they are yours.', options: back });
scene('miri.cottage', {
	title: 'Miri’s cottage',
	enter: (g) => (g.flags.metMiri = true),
	text: `The curtains are closed. There are candles, and paintings. There are forty or fifty of them, and they are all of the same goat. The goat on a hill. The goat in a hat. The goat, looking at you.

On the table is a jar, and in the jar is a beetle with very long legs.

“A stork beetle,” says a small voice from the stairs. “They cannot bite. Everybody knows that. It was sick, I think. It bit me.” She shows you her arm. “I wanted mushrooms. There is a special kind, in the swamp, they glow. For him. He loves them. And now I am THIS, and I cannot go out in the day, and at night I get so hungry.”`,
	options: [{ t: 'Listen to the rest', to: 'miri.talk' }, { t: 'Draw your weapon', fight: 'miri', to: 'miri.kill', ran: 'town' }],
});
scene('miri.talk', {
	title: 'Miri',
	enter: (g) => {
		g.flags.metMiri = true;
		if (g.motive === 'egg') clue(g, 'egg2', 'Miri flies at night. She has seen short people with lamps carry something round and warm out of a cave on Crom’s Peak, to the southwest.');
		else clue(g, 'shine', 'Miri flies at night. She says that the dragon does not sleep, but sits in front of her cave and counts something, over and over.');
	},
	text: (g) => `“I am Miri,” she says. “I used to teach painting.”

She tells you everything. It takes a while, and she apologizes for how long it takes. There is a cure. It is in one of her books. It is the same mushrooms, boiled, with nothing. “That is the stupid part,” says Miri. “I was on the way to get them.”

She looks up. “I see things, at night, from up there. ${g.motive === 'egg' ? 'There were short men with lamps, at the dragon’s cave. They carried something out. It was round, and they had wrapped it in a blanket.' : 'The dragon does not sleep. She sits in front of her cave, and counts something, over and over, and it never comes out right.'}”`,
	options: [
		{ t: 'Promise her the mushrooms', do: (g) => (g.flags.miriPromise = true), to: 'miri.promise' },
		{ t: 'Give her the mushrooms', when: (g) => has2(g), to: 'miri.save' },
		{ t: 'She has bitten half a village. End it', to: 'miri.kill' },
	],
});
const has2 = (g) => g.flags.mushrooms;
scene('miri.promise', { title: 'Miri', text: '“The Swamp of Sadness,” she says. “East, behind the forest. They have a little fence around them. That is his. The goat’s. Do not take all of them, please? He counts.”\n\nShe gives you a thermos. It is tomato soup. You check. It is really tomato soup.', options: back });
visit('stars-hollow', 5, { when: (g) => g.flags.mushrooms && g.quests.miri === 'open', t: 'Bring her the mushrooms', to: 'miri.save' });
visit('swamp', 2, { when: (g) => !g.flags.mushrooms && !g.flags.fungus, t: 'Pick just enough', do: (g) => ((g.flags.mushrooms = true), note(g, 'You have: special mushrooms, just enough.', 'good')), to: 'spot' });
visit('swamp', 2, { when: (g) => !g.flags.mushrooms && !g.flags.fungus, t: 'Pick all of them', do: (g) => ((g.flags.mushrooms = g.flags.greedy = true), give(g, 'potion', 3), note(g, 'You have: all of the special mushrooms. Somewhere, a goat looks up.', 'bad')), to: 'spot' });
scene('arrive.swamp', {
	title: 'The Swamp of Sadness',
	enter: (g) => {
		if (g.flags.horse) g.flags.artaxNow = true;
	},
	text: (g) => `The forest stops pretending, and becomes a swamp. Everything here is gray, and wet, and a little disappointed.

${name(g)} has not said anything for an hour. You think about every birthday that somebody forgot.${g.flags.horse ? '\n\nBehind you, the horse stops. He is up to his knees. He looks at you. He is not stuck. He is just so sad.' : ''}`,
	options: [
		{ t: 'Pull! Fight against the sadness!', when: (g) => g.flags.horse, roll: ['charm', 15], to: 'swamp.saved', no: 'swamp.lost' },
		{ t: 'Think of something nice, and walk on', when: (g) => !g.flags.horse, to: 'town' },
	],
});
scene('swamp.saved', { title: 'The Swamp of Sadness', text: '“You are my friend,” you say. “I love you.” You talk about grass. You talk about that morning, on the road, when the sun came up. You have never said this much to a horse. You have never said this much to anybody.\n\nHe takes a step. Then another. When you are both on dry ground, neither of you looks at the other for a while.', options: back });
scene('swamp.lost', { title: 'The Swamp of Sadness', enter: (g) => ((g.flags.horse = false), (g.flags.artax = true)), text: 'You were told. The barman told you, or somebody did, or you knew.\n\nYou hold the bridle for a long time after there is nothing on the other end of it.', options: [{ t: 'Go on. You have to go on', to: 'town' }] });
scene('miri.save', {
	title: 'Miri',
	enter: (g) => {
		g.flags.miri = 'saved';
		g.flags.mushrooms = false;
		give(g, 'cloak');
		finish(g, 'miri');
		goatAngry(g);
	},
	text: `She boils them. She drinks it. It must taste horrible, because she makes a face like a child, and then her cheeks turn pink, and she opens the curtains.

It is morning. She stands in it with her arms out for so long that you go and make the coffee.

“I have something for you,” she says. “I do not need to hide any more.” It is a cloak, or it is nothing; it is hard to look at. “Nobody can see you in it. They can hear you, though. And smell you. And you leave footprints. But if it tears, it gets better by itself.” She thinks. “So do I.”

Outside, on the hill, something is standing. It is red. You did not know that a goat could be that red.`,
	options: [{ t: 'Look at the goat', to: 'miri.goat' }],
});
scene('miri.kill', {
	title: 'Miri',
	enter: (g) => {
		g.flags.miri = 'killed';
		give(g, 'cloak');
		finish(g, 'miri');
		goatAngry(g);
	},
	text: (g) => `It is quick. She says “Oh”, as if she had just remembered something.

The village cheers. They put on the festival, and there is a cake with your face on it, and everybody sleeps, finally. ${name(g)} does not come to the festival.

In the wardrobe of her house hangs a cloak that you can hardly see. On the easel is a painting that is not finished. It is of a goat, asleep, on a small bed.

You hear something outside. It is not crying. It is much worse than crying. It is a goat, clearing its throat.`,
	options: [{ t: 'Look out of the window', to: 'miri.goat' }],
});
const goatAngry = (g) => void Object.assign(g.flags, { goat: g.flags.miri === 'killed' ? 2 : 1 });
scene('miri.goat', { title: 'The Goat', text: (g) => `He is completely red. There is steam coming off him. He looks at you, and you understand every word, although he does not use any.

He is going to kill you. Then he is going to find your parents, and your children, and the children that you have not had yet, and the man who sold you your boots. He has started a list.${g.flags.greedy ? ' There is a separate page for the mushrooms.' : ''}

Then he walks away, backwards, without looking away, until he is a small red dot.`, options: back });

// ================================================================ the wedding

scene('arrive.bodhi', {
	title: 'Bodhi Beach',
	enter: (g) => begin(g, 'wedding'),
	text: `A thousand white chairs stand in the sand. A thousand people are not allowed to sit on them yet.

“YOU!”

He is enormous. He has a crown, a white suit, and the face of a pig. That is not an insult. It is the face of a pig.

“You, with the face! I saw you, and I said, THAT one. I am Prince Mastro. You have heard of me. I am getting married today, or tomorrow, whenever I am ready, and YOU are going to sing. I had a singer. He was sick on something.” He looks at you. “You are not very good-looking. Good. People should look at ME.”`,
	options: (g) => (bard(g) ? [{ t: 'Raise one eyebrow', to: 'wedding.bard' }] : [{ t: 'Say yes', to: 'wedding.song' }, { t: 'Say no', to: 'wedding.no' }, { t: 'Say that you will think about it', to: 'town' }]),
});
visit('bodhi', 2, { when: (g) => g.quests.wedding === 'open' && !bard(g), t: 'Tell the prince that you will sing', to: 'wedding.song' });
visit('bodhi', 2, { when: (g) => g.quests.wedding === 'open' && bard(g), t: 'Go on stage', to: 'wedding.bard' });
scene('wedding.no', { title: 'Bodhi Beach', text: '“No?” says Prince Mastro. He turns to a man with a tray. “What is this word?”\n\nThe man whispers in his ear. The pig face goes through several colors. All of them are pink.\n\n“GUARDS!”', options: [{ t: 'Fight the guards', fight: 'guards', to: 'wedding.bag', ran: 'town' }, { t: 'Say that you meant yes', to: 'wedding.song' }] });
scene('wedding.bag', { title: 'Bodhi Beach', enter: (g) => gold(g, 60), text: 'The prince looks at his guards, who are lying in the sand in a pattern. Then he looks at you, for the first time, as if you were a person, or at least a horse.\n\n“I LIKE this one!” he says. He throws you a purse. “There is much more where that came from. Now sing.”', options: [{ t: 'Fine', to: 'wedding.song' }, { t: 'Not today', to: 'town' }] });
scene('wedding.song', {
	title: 'The wedding',
	enter: (g) => pass(g, 6),
	text: (g) => `The sun goes down into the sea exactly on time. He has probably paid for that.

The bride is very small, and very beautiful, and is looking at the nearest door. ${name(g)} has found a tambourine.

A thousand people turn around and look at you.`,
	options: [
		{ t: 'A power ballad, with both fists', roll: ['charm', 13], to: 'wedding.ballad', no: 'wedding.flop' },
		{ t: 'An honest love song. For the bride, not for him', roll: ['charm', 15], to: 'wedding.bride', no: 'wedding.flop' },
		{ t: 'A song about what he is really like', roll: ['charm', 11], to: 'wedding.truth', no: 'wedding.flop' },
		{ t: '“Wonderwall”', to: 'wedding.wonderwall' },
	],
});
scene('wedding.ballad', { title: 'The wedding', text: 'You close your eyes. You turn around, slowly, although nobody asked you to. Every now and then, you fall apart. By the second chorus there is wind, and candles, and doves, and nobody knows where any of it comes from.\n\nAt the end you are on your knees. So are eleven of the guests. The prince blows his nose into a flag.', options: [{ t: 'Take a bow', to: 'wedding.vault' }] });
scene('wedding.bride', {
	title: 'The wedding',
	enter: (g) => clue(g, 'vault', g.motive === 'hoard' ? 'The bride of Prince Mastro: his gold is not his. He had it carried out of a cave on Crom’s Peak while SHE was asleep. All of it.' : 'The bride of Prince Mastro: she has never seen where his gold comes from, but it is not from a cave. She looked.', g.motive),
	text: (g) => `You sing it to her. Only to her. It is about a small house, and a window, and somebody who asks how your day was, and then listens.

Nobody claps, for a while. The sea does it for them.

Later she passes you with a glass, and speaks without moving her lips. “${g.motive === 'hoard' ? 'It is not his,’ she says. ‘The gold. He had it carried out of a cave on the high peak, while SHE was sleeping. Every last cup. If you ever wondered what woke her up' : 'I followed the gold once,’ she says. ‘I thought that it came out of a cave. It does not. It is all just taxes. Whatever woke that dragon, it was not him. For once'}.”

She takes the glass with her. In the morning, they say, she took a boat too.`.replace(/’ she says\. ‘/, '” she says. “'),
	options: [{ t: 'Look at the empty chair, and smile', to: 'wedding.vault' }],
});
scene('wedding.truth', { title: 'The wedding', text: 'You sing that he is so vain. You sing that he probably thinks that this song is about him. You rhyme “greedy” with “seedy”, and “pork” with “fork”.\n\nIt goes very quiet. The guards look at each other.\n\nThen you see that the prince is crying. “It is about ME,” he says. “Nobody has ever written a song about ME.” He makes you sing it four more times. By the end, everybody knows the words, and they mean every one of them.', options: [{ t: 'Take a bow, quickly', to: 'wedding.vault' }] });
scene('wedding.flop', { title: 'The wedding', enter: (g) => health(g, -10), text: 'You start too high. Then you start again, too low. In the second verse a tomato arrives. It must have been brought from home; there are no tomatoes on the menu.\n\n“Avant-garde!” says the prince, who has not been listening, because he was talking. “I love it. Expensive.”', options: [{ t: 'Pick the seeds out of your hair', to: 'wedding.vault' }] });
scene('wedding.wonderwall', { title: 'The wedding', text: 'You sing the first word.\n\n“NO,” says somebody in the third row. He has come from Port Nakatomi. He has come a long way to get away from it. He stands up. So do the people next to him.\n\n“Today,” you sing.\n\nThey pick up their chairs.', options: [{ t: 'Defend the arts', fight: 'guests', to: 'wedding.brawl', ran: 'town' }] });
scene('wedding.brawl', { title: 'The wedding', text: 'When the last chair has come down, there are five people in the cake, and the band is still playing, out of fear.\n\n“BEST. WEDDING. EVER,” says Prince Mastro.', options: [{ t: 'Finish the song. It is a matter of principle', to: 'wedding.vault' }] });
const overWeapon = (g) => Object.keys(WEAPONS).find((w) => WEAPONS[w].over && WEAPONS[w].for.includes(g.hero.cls)) ?? pickOver(g);
const pickOver = (g) => pick({ ...g, seed: g.start.length }, ['scissorhands', 'windu', 'powerglove', 'buster']);
const VAULT = { scissorhands: 'two gloves with blades for fingers, long and thin and shining. They are cold, and somehow shy', windu: 'a mace that hums. It lights up when you come closer, and it is purple. It is the only purple one', powerglove: 'a gray glove with buttons on the arm. You put it on. It is so bad', buster: 'a sword as long as you are, and as wide as a door. It should not be possible to lift it. You lift it' };
scene('wedding.vault', {
	title: 'The vault',
	text: (g) => `He takes you down to the vault himself, talking the whole time about how thick the door is.

Then he opens it, and stops talking, and so do you. It is a hill. It is a hill of gold, with a path going up.

But you are not looking at the gold. On the wall behind it hangs ${VAULT[overWeapon(g)]}.

He sees you looking. For a second there is something almost clever in the small eyes. “Ah,” says Prince Mastro. “One thing. The gold, as much as you can carry. Or THAT. Not both. I am generous, I am not an idiot.”`,
	options: [
		{ t: 'The gold', note: 'a ridiculous amount', do: (g) => (g.flags.mastroGold = true), to: 'wedding.gold' },
		{ t: (g) => WEAPONS[overWeapon(g)].name, note: 'the best weapon you will ever hold', do: (g) => give(g, overWeapon(g)), to: 'wedding.weapon' },
	],
});
scene('wedding.gold', { title: 'The vault', enter: (g) => (gold(g, 2500), finish(g, 'wedding')), text: (g) => `You carry as much as you can. Then you empty your boots, and carry more.${g.motive === 'hoard' ? '\n\nOn the way out you look at one of the cups. There are marks on it. They are small, and even, and go all the way around. They are the marks of teeth, that have held it very gently, many times.' : ''}`, options: back });
scene('wedding.weapon', { title: 'The vault', enter: (g) => finish(g, 'wedding'), text: 'It fits. It was waiting. You swing it once, and a candle at the far end of the vault goes out, and then falls into two halves.\n\n“That was my grandfather’s,” says the prince, proudly. “He stole it.”', options: back });
scene('wedding.bard', {
	title: 'The wedding',
	enter: (g) => {
		pass(g, 6);
		gold(g, 2500);
		give(g, 'kazoo');
		if (g.motive === 'hoard') clue(g, 'vault', 'Prince Mastro told you himself, crying: his gold was carried out of a cave on Crom’s Peak, while SHE was asleep.');
		g.flags.mastroGold = true;
		finish(g, 'wedding');
	},
	text: `You walk on stage. You have not sung anything yet. Forty people have already fainted.

You sing one song. When it is over, Prince Mastro stands in the first row with his crown in his hands.

“I have been a terrible person,” he says. “I see that now. It was the hair. It was the way the light came through the hair.” He turns to the bride. “You do not have to marry me.” “Oh, thank GOD,” says the bride, and hugs him, and they are friends for the rest of their lives.

He gives you the gold. Then he opens a small velvet box. In it lies a kazoo. A very old light comes out of it.

“Nobody,” he whispers, “has ever been worthy of the Kazoo.”`,
	options: back,
});

// ================================================================ Mikey's friends

scene('arrive.shermer', {
	title: 'Shermer',
	enter: (g) => begin(g, 'gang'),
	text: `Fields, a school, a road with exactly one bend in it. Nothing has ever happened in Shermer. The people who live here have written that on the sign.

A boy of ten is standing in front of you. He has a cardboard screen under one arm.

“You are adventurers,” says Mikey. It is not a question. “Real ones. What level?”`,
	options: [{ t: 'Tell him', to: 'gang.ask' }],
});
scene('gang.ask', {
	title: 'Mikey',
	text: (g) => `“${g.hero.level},” you say. You have no idea where that number comes from.

“Hm,” says Mikey, in the way of somebody who has seen higher.

He has a game tonight. He has had a game every night this week. Dusty, Luke and Bill were on their way, and none of them arrived. “Dusty has a girlfriend now,” he says, like other people say that somebody has the plague. “Luke went to the library, in Bayside, for ONE book. And Bill took the short way, through the forest.” He swallows. “Bill always takes the short way.”

Behind him you can see the table. Four chairs.`,
	options: [{ t: 'Say that you accept the quest', to: 'gang.yes' }],
});
scene('gang.yes', { title: 'Mikey', text: 'He nods, very seriously, and rolls a die behind the screen. He looks at it for a long time.\n\n“What does it say?” you ask.\n\n“I cannot tell you that,” says Mikey. “I am the Dungeon Master.”', options: back });
visit('shermer', 1, { when: (g) => g.quests.gang === 'open' && !(g.flags.dusty && g.flags.luke && g.flags.bill), t: 'Tell Mikey how it is going', to: 'gang.report' });
scene('gang.report', { title: 'Mikey', text: (g) => { const left = [!g.flags.dusty && 'Dusty is at his girlfriend’s house. It is two doors down. “I am not going in there,” says Mikey.', !g.flags.luke && 'Luke is at the library in Bayside.', !g.flags.bill && 'Bill took the short way through the forest. Somebody at the Double Deuce may have seen him.'].filter(Boolean); return `“Status?” says Mikey.\n\n${left.join('\n\n')}`; }, options: [{ t: 'Go on', to: 'spot' }] });
visit('shermer', 2, { when: (g) => g.quests.gang === 'open' && !g.flags.dusty, t: 'Knock on the door', to: 'gang.door' });
visit('shermer', 2, { when: (g) => g.quests.gang === 'open' && !g.flags.dusty, t: 'Throw pebbles at the attic window', roll: ['dexterity', 11], to: 'gang.dusty', no: 'gang.window' });
scene('gang.door', { title: 'The girlfriend’s house', text: 'The door opens. The father fills it. He is holding a knife and a whetstone, and he does not stop.\n\n“She is studying,” he says. “Alone.”\n\nFrom upstairs comes a sound, like somebody unsticking a boot from mud.', options: [{ t: 'Explain that you are here about a missing child', roll: ['charm', 14], to: 'gang.dusty', no: 'gang.father' }, { t: 'Say that it must be the wrong house', to: 'spot' }] });
scene('gang.father', { title: 'The girlfriend’s house', enter: (g) => health(g, -8), text: '“MISSING,” says the father, “is what YOU are going to be.”\n\nYou leave by the hedge.', options: [{ t: 'Try something else', to: 'spot' }] });
scene('gang.window', { title: 'The girlfriend’s house', text: 'The first pebble hits the wall. The second hits a cat. The third goes through the window of the living room, and you hear the whetstone stop.', options: [{ t: 'Run around the block, and come back whistling', do: (g) => pass(g, 1), to: 'spot' }] });
scene('gang.dusty', {
	title: 'The attic',
	enter: (g) => {
		g.flags.dusty = true;
		give(g, 'lipstick');
	},
	text: `The window opens. A boy looks out. His hair stands straight up, and there is lipstick on his chin, his ear, and, for some reason, his elbow.

“We were just talking,” says Dusty.

“Mikey has a game tonight.”

You can see it work in his face. On one side is love. On the other side is a level nine ranger.

“Oh man,” says Dusty. “Is it THURSDAY?” He is already halfway down the drainpipe. Behind him the girl leans out and throws you something small and golden.

“Keep it,” she says. “That stuff works on ANYBODY.”`,
	options: [{ t: 'Catch it', to: 'gang.check' }],
});
visit('bayside', 2, { when: (g) => g.quests.gang === 'open' && !g.flags.luke, t: 'Look for Luke', to: 'gang.library' });
scene('gang.library', {
	title: 'The library of Bayside',
	text: `Nine floors of books. On the seventh, at a long table under a green lamp, a boy is asleep with his face in a book the size of a door. He has been there for days. Somebody has dusted him.

At the far end of the room sits the librarian. She does not look up. She does not need to.

A sign on the table says SILENCE. Under it, smaller: THIS IS NOT ABOUT THE NOISE. THIS IS ABOUT WHAT THE NOISE WAKES UP.`,
	options: [
		{ t: 'Wake him, very gently', to: 'gang.luke' },
		{ t: 'Slide the book out from under his face', roll: ['dexterity', 15], to: 'gang.slide', no: 'gang.shh' },
	],
});
const learn = (g) => {
	if (bard(g)) ['greatheal', 'ice', 'aura', 'rewind'].forEach((s) => give(g, s)), note(g, 'You have learned all four spells of the tome.', 'good');
	else {
		const s = { cleric: 'greatheal', wizard: 'ice', paladin: 'aura', thief: 'rewind' }[g.hero.cls] ?? 'rewind';
		give(g, s);
		note(g, `You have learned: ${{ greatheal: 'the Tome of healing. Half of all health back, once a fight', ice: 'the Tome of ice: a wall, spikes, snowfall, or a frozen harbor', aura: 'the Tome of protection. Half of all damage, for an hour', rewind: 'the Tome of time. One minute back, once a day' }[s]}.`, 'good');
	}
	g.flags.luke = true;
};
scene('gang.luke', { title: 'The library of Bayside', enter: learn, text: '“Five more minutes,” says Luke.\n\nThen he sits up, with a paragraph printed on his cheek, and starts talking as if he had never stopped. “It has only four spells, but each of them has an INTRODUCTION, and you can only ever learn one, it depends on who you are, look, THIS one is yours.”\n\nIt is. The letters move over a little, to make room for you.\n\n“What day is it?” says Luke. You tell him. He goes white. “MIKEY,” he says, and is gone.', options: [{ t: 'Close the book. Quietly', to: 'gang.check' }] });
scene('gang.slide', { title: 'The library of Bayside', enter: learn, text: 'One finger under the chin. The other hand on the book. You breathe out.\n\nIt slides. His head comes down on the table with a small, soft thud. He smiles in his sleep.\n\nYou read by the green lamp, all night. In the morning you know something that you did not know before, and Luke is awake, and looking at you.\n\n“That was the coolest thing I have ever slept through,” he says.', options: [{ t: 'Send him home', to: 'gang.check' }] });
scene('gang.shh', { title: 'The library of Bayside', text: 'The book slips. It is a big book. It is a long way to the floor.\n\nThe sound goes through all nine floors, and comes back.\n\nThe librarian stands up. She takes off her glasses. You have never seen anybody take off their glasses like that.\n\n“Shhh,” she says.', options: [{ t: 'Fight the librarian', fight: 'librarian0', to: 'gang.luke', ran: 'gang.sorry' }, { t: 'Whisper that you are sorry, and pay the fine', cost: (g) => price(g, 40), to: 'gang.sorry' }, { t: 'Get on your knees', to: 'gang.sorry' }] });
scene('gang.sorry', { title: 'The library of Bayside', text: 'She looks at you for a long time. Then she puts her glasses back on. The lamps, which had gone out, come on again.\n\nLuke has slept through all of it. She walks over, and taps him on the shoulder with one finger.\n\n“Closing time,” she says, almost kindly. It is ten in the morning. Nobody argues.', options: [{ t: 'Talk to Luke', to: 'gang.luke' }] });
visit('double-deuce', 1, { when: (g) => g.quests.gang === 'open' && !g.flags.bill, t: 'Ask about a boy who took the short way', to: 'gang.short' });
visit('hemingway', 6, { when: (g) => g.quests.gang === 'open' && !g.flags.bill, t: 'Ask about a boy who took the short way', to: 'gang.short' });
scene('gang.short', { title: 'The short way', text: '“A kid?” The man puts down his glass. “Red jacket? He asked for the short way. I told him that there is no short way. He said thanks, and took it.”\n\nHe draws it on a napkin. It goes straight through the middle of everything that people here do not talk about.', options: [{ t: 'Take the short way', do: (g) => pass(g, 5), to: 'gang.bill' }, { t: 'Not today', to: 'town' }] });
scene('gang.bill', {
	title: 'The short way',
	text: `You hear him before you see him. He is telling himself a story, out loud, to stay awake.

Bill is sitting against a tree. His ankle is the size of his head. There are burns on his foot, round ones, that go right through the shoe.

“I tripped over THAT,” he says.

THAT is lying across the path. It is black, and long, and dead. It has a head like a boat, and no eyes, and when you bend down you see that behind the teeth there are more teeth. Something green has run out of it, and has eaten a hole in the ground, and you cannot see the bottom.`,
	options: [
		{ t: 'Carry him out, now', to: 'gang.carry' },
		{ t: 'Treat him here, first', note: 'uses a healing potion', off: (g) => (has(g, 'potion') ? '' : 'you have no healing potion'), do: (g) => take(g, 'potion'), to: 'gang.treat' },
	],
});
const vial = (g) => {
	g.flags.bill = true;
	give(g, 'vial');
};
scene('gang.carry', { title: 'The short way', enter: vial, text: 'You take him on your back. He weighs nothing for the first kilometer.\n\nBefore you go, he makes you fill a bottle from the hole. Some of his own blood got into it, and since then it does not eat through glass. “It is a component,” says Bill, with his teeth together. “You always, ALWAYS loot the body.”\n\nHalfway home the bushes on both sides of you stop making noises.', options: (g) => [{ t: 'Put him down behind you', fight: pick(g, ['wolves', 'spider']), to: 'gang.check', ran: 'gang.check' }] });
scene('gang.treat', { title: 'The short way', enter: (g) => (vial(g), (g.flags.billAdvice = true)), text: 'You wash the burns, and give him the potion in small sips. After a while he stops shaking, and starts to talk.\n\n“Something killed it,” he says. “I looked. It was caught between two rocks, it could not turn around. It is all speed. In a narrow place it is just a big stupid lizard.” He looks at the thing. “There are more, where the dwarves are. I heard one of them say it: the whole mine.”\n\nHe has already filled a bottle from the hole. Some of his own blood is in it, and since then it does not eat through glass. “You always, ALWAYS loot the body,” says Bill.', options: [{ t: 'Take him home', to: 'gang.check' }] });
scene('gang.check', { title: 'On the way back', text: (g) => { const n = [g.flags.dusty, g.flags.luke, g.flags.bill].filter(Boolean).length; return n === 3 ? 'That is all of them. In Shermer, a lamp is burning over a table with four chairs.' : `${n === 1 ? 'One' : 'Two'} of three. ${!g.flags.dusty ? 'Dusty is still in Shermer, in an attic. ' : ''}${!g.flags.luke ? 'Luke is still in the library in Bayside. ' : ''}${!g.flags.bill ? 'Bill is still somewhere in the forest. They may know more at the Double Deuce, or in Hemingway.' : ''}`; }, options: back });
visit('shermer', 1, { when: (g) => g.quests.gang === 'open' && g.flags.dusty && g.flags.luke && g.flags.bill, t: 'Look in through the window', to: 'gang.home' });
scene('gang.home', {
	title: 'The table',
	enter: (g) => finish(g, 'gang'),
	text: `All four chairs are taken. Bill has his foot on a cushion, and is telling them about the THING, and it has already grown by two meters. Dusty has washed most of his face. Luke is correcting everybody.

Mikey looks up, over the top of the screen, and sees you.

He does not say thank you. He pulls up a fifth chair.`,
	options: [{ t: 'Sit down, and play one round', do: (g) => pass(g, 6), to: 'gang.play' }, { t: 'You have a dragon to see. Wave, and go', to: 'town' }],
});
scene('gang.play', { title: 'The table', enter: (g) => give(g, 'coin'), text: '“You are in a village,” says Mikey. “It has one bar. A man falls off a horse.”\n\nYou play for six hours. You are an elf called Kevin. You die twice, and you laugh so hard that you have to go outside. When was the last time?\n\nAt the door he gives you a die. It is old, and the corners are round. “It is lucky,” says Mikey. “It rolls again, if it does not like what it sees. But only once. Do not waste it on something stupid.”', options: back });

// ================================================================ Two-Eyed Willy

scene('arrive.goondock', {
	title: 'Goondock Cove',
	enter: (g) => begin(g, 'willy'),
	text: `Rain, seagulls, boxes. The whole town is packing.

“They are going to mow us,” says an old woman, holding a lamp that does not fit into anything. “On Monday. For golf.”

In a window above her, four children are looking at you. One of them holds up a gold coin, and puts a finger on his lips.`,
	options: [{ t: 'Go up and see them', do: (g) => (g.spot = 2), to: 'willy.attic' }, { t: 'Look around first', to: 'town' }],
});
visit('goondock', 2, { when: (g) => g.quests.willy !== 'done', t: 'Talk to the children in the attic', to: 'willy.attic' });
scene('willy.attic', {
	title: 'The attic on the hill',
	enter: (g) => begin(g, 'willy'),
	text: `“It is a doubloon,” says a girl. “From Two-Eyed Willy.”

“He had TWO eyes?” says your companion. “That is just a person.”

“He used both of them,” says the girl darkly.

The coin has three holes in it. If you hold it up to the window, they lie exactly on the lighthouse, the rock, and the restaurant that is closed for the season.

“We would go ourselves,” says a boy, “but we have to be home for dinner. First, though.” He crosses his arms. They all cross their arms. “You have to do the Ruffle Shuffle.”`,
	options: [
		{ t: 'Do the Ruffle Shuffle', roll: ['charm', 12], to: 'willy.shuffle', no: 'willy.noshuffle' },
		{ t: 'Refuse. You have some dignity left', do: (g) => (g.flags.noShuffle = true), to: 'willy.refuse' },
	],
});
scene('willy.shuffle', { title: 'The attic on the hill', enter: (g) => { give(g, 'icecream'); g.hero.mp = figures(g.hero).maxMp; g.flags.luck = (g.flags.luck ?? 0) + 1; g.flags.spirits = g.flags.shuffled = true; note(g, 'You are in very good spirits. Luck +1.', 'good'); }, text: 'You climb on a box. You lift your shirt. You shake everything that you have, and a few things that you did not know you had, and you make the noise.\n\nThere is a silence, as after great music.\n\n“That,” says the boy, “was the best one EVER.” They have tears in their eyes. From a hiding place under the floor they bring you the holiest thing they own: a tub of magic chocolate ice cream. It has not melted. It will not melt.', options: [{ t: 'To the restaurant', to: 'willy.restaurant' }] });
scene('willy.noshuffle', { title: 'The attic on the hill', text: 'You climb on a box. You lift your shirt. You move.\n\nNothing happens. Nobody says anything. Everybody looks at the floor. A clock ticks. One of the children pats you on the arm.', options: [{ t: 'To the restaurant', to: 'willy.restaurant' }] });
scene('willy.refuse', { title: 'The attic on the hill', text: '“Suit yourself,” says the boy.\n\nThe girl writes something down. “It is just,” she says, “that everybody who did not do it slipped.”\n\n“Slipped where?”\n\n“You will see.”', options: [{ t: 'To the restaurant', to: 'willy.restaurant' }] });
visit('goondock', 1, { when: (g) => g.flags.willyIn && g.quests.willy !== 'done', t: 'Go down again', to: 'willy.cellar' });
scene('willy.restaurant', {
	title: 'Fettuccini’s Restaurant',
	enter: (g) => (g.flags.willyIn = true),
	text: `The way in is under the restaurant. The restaurant is closed for the season. There are three people in it, and they are printing money.

“We are CLOSED,” says Mama Fettuccini. She is wearing a beret, and an expression.`,
	options: [
		{ t: 'Order lunch, and slip down to the cellar while she curses at the stove', roll: ['charm', 13], to: 'willy.cellar', no: 'willy.caught' },
		{ t: 'Go in by the sea cave instead', to: 'willy.cave' },
	],
});
scene('willy.caught', { title: 'Fettuccini’s Restaurant', text: '“You want the TONGUE?” says Mama Fettuccini. “I give you the tongue.” She is not talking about the menu.', options: [{ t: 'Fight the family', fight: 'fettuccini', do: (g) => (g.flags.familyDown = true), to: 'willy.cellar', ran: 'town' }] });
scene('willy.cave', { title: 'The sea cave', text: 'You wait for the tide, and wade in. It is dark. The ceiling is soft. Ceilings should not be soft.\n\nThen it opens all of its eyes.', options: [{ t: 'Bats!', fight: 'bats', to: 'willy.cellar', ran: 'town' }] });
scene('willy.cellar', {
	title: 'The cellar',
	text: (g) => `Barrels, a printing press, and a chain in the wall. On the chain is a small Sicilian man, bald, and very angry.

He sees you come in through a place where there is no door.

“INCONCEIVABLE!” he says.

${name(g)} opens the chain. He rubs his wrists. “I was the brains,” he says. “The BRAINS! Have you heard of Plato? Aristotle? Morons. They chained me up because I corrected the spelling on the money.”

His eyes fall on your bag. There is a bar of chocolate sticking out of it.`,
	options: [
		{ t: 'Share your chocolate', do: (g) => (g.flags.sicilian = true), to: 'willy.friend' },
		{ t: 'Leave him. He is very loud', do: (g) => (g.flags.sicilianLeft = true), to: 'willy.left' },
	],
});
scene('willy.friend', { title: 'The cellar', text: 'He takes it. Then he stops. He pushes one half over to you, and one half to himself, and turns them around, and turns them around again.\n\n“You have clearly poisoned the half in front of ME,” he says. “But you know that I would know that. So I can clearly not choose the half in front of YOU.” It takes six minutes. Then he eats both.\n\n“I like you,” says the Sicilian. “I will help you. Once. When you need brains.” He looks at your companion. “So: soon.”', options: [{ t: 'Behind the fireplace there is a hole', to: 'willy.traps' }] });
scene('willy.left', { title: 'The cellar', text: '“You leave me? ME?” You can hear him for a long time. He starts with your mother, and goes back through the generations.\n\nThen you hear other steps on the stairs, and his voice, suddenly friendly. “They went THAT way,” says the Sicilian. “I can draw you a map.”', options: (g) => (g.flags.familyDown ? [{ t: 'Good that the family is not getting up any more. Go on', to: 'willy.traps' }] : [{ t: 'Turn around, and fight', fight: 'fettuccini3', do: (h) => (h.flags.familyDown = true), to: 'willy.traps', ran: 'town' }]) });
scene('willy.traps', {
	title: 'The hall of traps',
	text: `The tunnel goes down. On the wall somebody has painted an eye, and next to it a second one.

There is a wire across the floor, at the height of your ankle. It is quite easy to see. There is another one, at the height of your neck, and that one is not.`,
	options: [
		{ t: 'Look for a third one', roll: ['intelligence', 13], to: 'willy.well', no: 'willy.trap' },
		{ t: 'Roll under it like an egg', roll: ['dexterity', 13], to: 'willy.well', no: 'willy.trap' },
	],
});
scene('willy.trap', { title: 'The hall of traps', enter: (g) => health(g, -18), text: 'There was a third one.\n\nA stone ball comes out of the wall, takes you with it for a while, and puts you down at the bottom, next to a skeleton with a very similar posture.', options: [{ t: 'Get up. The skeleton did not', to: 'willy.well' }] });
/** Something valuable, but never the armor. */
const slip = (g) => {
	const h = g.hero;
	const list = [...h.gear.filter((x) => x !== 'mango').map((x) => ['gear', x]), ...['elixir', 'vial', 'growler', 'delta', 'icecream'].filter((x) => h.items[x]).map((x) => ['item', x]), ...(h.weapon.up ? [['edge', 'weapon']] : [])];
	health(g, -8);
	if (!list.length) return void gold(g, -Math.min(h.gold, 40));
	const [kind, x] = pick(g, list);
	if (kind === 'gear') h.gear = h.gear.filter((y) => y !== x), note(g, `Gone: ${THINGS[x] ?? x}.`, 'bad');
	else if (kind === 'item') h.items[x] -= 1, note(g, `Gone: ${THINGS[x] ?? x}.`, 'bad');
	else h.weapon.up -= 1, note(g, 'The edge of your weapon is gone (-1).', 'bad');
};
const THINGS = { cloak: 'the Cloak of No Peeking. You did not see it fall', lipstick: 'the lipstick', laser: 'the shoulder laser', coin: 'the lucky d20', elixir: 'the Elixir of the Cockroach', vial: 'the vial of alien blood', growler: 'a boom growler', delta: 'the Delta Force whistle', icecream: 'the magic ice cream' };
scene('willy.well', {
	title: 'The wishing well',
	enter: (g, first) => {
		if (first && g.flags.noShuffle) {
			g.flags.slipped = true;
			slip(g);
		}
	},
	text: (g) => `${g.flags.slipped ? 'You slip.\n\nIt is a stupid, small slip, the kind where you have time to think about it. You land on your back in the well, and something that you were fond of floats away into the dark. You could swear that you hear children laughing, very far up.\n\n' : ''}You are standing at the bottom of a wishing well. High above you there is a circle of sky. The water is full of coins, hundreds of them, going back a hundred years.

“Those are somebody else’s wishes,” says ${name(g)}.`,
	options: [
		{ t: 'Take the coins', do: (g) => ((g.flags.wishes = true), gold(g, 130), (g.flags.luck = (g.flags.luck ?? 0) - 1), note(g, 'Luck -1. You can feel it.', 'bad')), to: 'willy.piano0' },
		{ t: 'Leave them', to: 'willy.piano0' },
		{ t: 'Throw one in', cost: 1, do: (g) => (g.flags.wish = true), to: 'willy.piano0' },
	],
});
visit('goondock', 6, { when: (g) => g.flags.wishes, t: 'Put the wishes back', cost: 130, do: (g) => ((g.flags.wishes = false), (g.flags.luck = (g.flags.luck ?? 0) + 1), note(g, 'Something lets go of the back of your neck. Luck +1.', 'good')), to: 'spot' });
const NOTES = ['do', 're', 'mi', 'fa', 'so', 'la'];
scene('willy.piano0', { title: 'The bone piano', enter: (g) => { g.tune = [0, 1, 2, 3].map(() => pick(g, NOTES)); g.played = 0; g.wrong = 0; }, text: (g) => `The tunnel ends at a door without a handle. In front of it stands a piano. It is made of bones, all of it, except for the keys. The keys are teeth.

You touch the lid, and it plays something, by itself, very softly:

${g.tune.join(' … ')}

Then it waits. Above you, the ceiling waits too.`, options: [{ t: 'Sit down, and play it back', to: 'willy.piano' }] });
scene('willy.piano', {
	title: 'The bone piano',
	text: (g) => (g.played === 0 ? 'Your hands are above the keys. They are cold, and one of them has a filling.\n\nHow did it begin?' : `${g.tune.slice(0, g.played).join(' … ')} … and then?`),
	options: (g) => NOTES.map((n) => ({
		t: n, do: (h) => {
			if (h.tune[h.played] === n) h.played += 1;
			else {
				h.wrong += 1;
				health(h, -14);
				note(h, 'Wrong. A piece of the ceiling comes down, about the size of a cow.', 'bad');
			}
		}, to: () => (g.played >= 4 || g.wrong >= 4 ? 'willy.ship' : 'willy.piano'),
	})),
});
scene('willy.ship', {
	title: 'The Inferno',
	text: (g) => `${g.wrong >= 4 ? 'There is not much ceiling left. There is not much wall left either, and that solves the problem of the door.' : 'The last note hangs in the air. The door opens, slowly, like something that has practiced.'}

And there she is. A whole ship, in a cave, in a lake, in a light that comes from nowhere. Her sails are up. Nobody has seen her for three hundred years.

Down below, around a table, sits the crew. They have been dead for a while. At the head sits Two-Eyed Willy, with two patches, both of them pushed up onto his forehead. In front of everybody lies gold, in heaps. In front of him stands a pair of scales, with his share on it, weighed to the last coin.

“Hey, Willy,” somebody ought to say.`,
	options: [
		{ t: 'Fill your pockets, and leave Willy his share', to: 'willy.fair' },
		{ t: 'Take everything. He is not using it', to: 'willy.greed' },
	],
});
scene('willy.fair', {
	title: 'The Inferno',
	enter: (g) => {
		gold(g, 1100);
		give(g, 'grenade');
		finish(g, 'willy');
	},
	text: `You take what is on the table, and you leave what is on the scales. You are not sure, but it seems to you that he nods. It may have been the tide.

In one of the boxes, under the pearls, lies a golden ball with a cross on top, wrapped in an instruction manual. THE HOLY HAND GRENADE OF PALESTINE, it says. FOR RABBITS, AND OTHERS.

When you come out, the cliff opens behind you, and the ship sails out, all by herself, into the morning. The whole town is standing on the beach. You put a handful of diamonds into the hands of the old woman with the lamp.

Nobody is going to mow anything.`,
	options: [{ t: 'Watch her until she is gone', to: 'town' }],
});
scene('willy.greed', { title: 'The Inferno', enter: (g) => gold(g, 1700), text: 'You lift the last coin from the scales.\n\nThe scales go up. Something under the ship goes “click”. It is a patient sound. It has waited three hundred years to be made.\n\nThen the cave starts to come in.', options: [{ t: 'Run', roll: ['speed', 12], to: 'willy.run2', no: 'willy.drop1' }] });
const drop = (g) => gold(g, -350);
scene('willy.drop1', { title: 'The Inferno', enter: drop, text: 'You trip over somebody’s leg. It is not attached to anybody. A bag bursts.', options: [{ t: 'Leave it! Climb!', roll: ['strength', 12], to: 'willy.run3', no: 'willy.drop2' }] });
scene('willy.run2', { title: 'The Inferno', text: 'You run across the deck, over the plank, and along a beam that was not there a moment ago, and is not there a moment later.', options: [{ t: 'Climb!', roll: ['strength', 12], to: 'willy.run3', no: 'willy.drop2' }] });
scene('willy.drop2', { title: 'The Inferno', enter: drop, text: 'You climb with one hand, and hold the bag with the other. Then you need both hands.', options: [{ t: 'Jump!', roll: ['dexterity', 12], to: 'willy.out', no: 'willy.drop3' }] });
scene('willy.run3', { title: 'The Inferno', text: 'Up the rigging, onto the mast, and from the top of the mast you can see a hole with daylight in it. It is getting smaller.', options: [{ t: 'Jump!', roll: ['dexterity', 12], to: 'willy.out', no: 'willy.drop3' }] });
scene('willy.drop3', { title: 'The Inferno', enter: (g) => (drop(g), health(g, -15)), text: 'You hit the edge with your ribs, and hang there. Gold falls out of your pockets, for a long time. You hear every piece of it.', options: [{ t: 'Pull yourself out', to: 'willy.out' }] });
scene('willy.out', { title: 'The beach', enter: (g) => finish(g, 'willy'), text: 'You lie on the beach, and breathe. Behind you the cliff sits down, like an old man.\n\nYou have the gold. You have quite a lot of it. The ship is gone, though, and Willy is gone, and when you walk through the town, the people are still putting boxes on carts.\n\nThe girl from the attic looks at you out of the back of one of them. She does not say anything. She does not have to.', options: [{ t: 'Give the town enough to stay', cost: 300, do: (g) => (g.flags.goondock = true), to: 'town' }, { t: 'Look away', to: 'town' }] });

// ================================================================ Mango

visit('kapa', 6, { when: (g) => g.quests.mango !== 'done' && (g.flags.islandmap || g.flags.bodhi || g.seen['mango.sailor']), t: 'Go to the island', to: 'mango.boat' });
visit('kapa', 6, { when: (g) => g.quests.mango !== 'done' && !g.flags.islandmap && !g.flags.bodhi && !g.seen['mango.sailor'], t: 'Talk to the nervous man with the cane', to: 'mango.sailor' });
scene('mango.sailor', { title: 'Kapa harbor', text: 'He is dressed in white, from his hat to his shoes. On his cane is a ball of amber, and in the amber sits a mosquito.\n\n“I had a park,” he says. “We spared no expense. It had a DINING ROOM.” Every time that a door slams, he hides behind his cane. “There is one left in there who was never like the others. She only ever wanted somebody to run with.”', options: [{ t: 'Ask what the park was for', to: 'mango.sailor2' }] });
scene('mango.sailor2', { title: 'Kapa harbor', text: '“My scientists were so busy asking whether they could,” he says, “that they did not stop to ask whether they should.”\n\nHe looks at the sea. “I will take you over. It costs what it costs. I am not coming off the boat.”', options: back });
scene('mango.boat', {
	title: 'Kapa harbor',
	text: 'Isla Nublada lies half a day to the east. It has a cloud of its own.',
	options: [
		{ t: 'Use the River Squad’s map, and row', when: (g) => g.flags.islandmap, to: 'mango.over' },
		{ t: 'Call in Bodhi’s favor', when: (g) => g.flags.bodhi, do: (g) => (g.flags.bodhiUsed = true), to: 'mango.over' },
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
	text: `The boat puts you on a dock, and leaves before you have both feet on it.

There is a gate. There is a road. There is a car without horses, on its back, with its lights still on. Rain. And very far away, regularly, a sound like a door the size of a church.

In the car lies a banner, WHEN DINOSAURS RULED THE EARTH. Somebody has bitten it.`,
	options: [{ t: 'Go to the power shed, and switch the fences back on', to: 'mango.shed' }, { t: 'Leave the lights off, and follow the tracks', to: 'mango.dark' }],
});
scene('mango.shed', { title: 'The power shed', text: 'You pump the handle. You push the buttons, one after the other: gate, harbor, visitor center. Somewhere a deep hum begins. The lamps come on.\n\nAn arm falls on your shoulder. “Oh, thank God,” you say, and turn around.\n\nIt is just the arm.\n\nThen something steps out from behind the pipes, and clicks.', options: [{ t: 'Fight', fight: 'compies', do: (g) => (g.flags.power = true), to: 'mango.rex', ran: 'mango.rex' }] });
scene('mango.dark', { title: 'Isla Nublada', enter: (g) => pass(g, 3), text: 'You go through grass as high as your head. You do NOT go into the long grass, somebody once told you, and now you know why, because parts of it are moving, in straight lines.', options: [{ t: 'Stand completely still', roll: ['constitution', 13], to: 'mango.rex', no: 'mango.grass' }, { t: 'Move only when the wind moves', roll: ['dexterity', 14], to: 'mango.rex', no: 'mango.grass' }] });
scene('mango.grass', { title: 'The long grass', text: 'They are small. They are no bigger than chickens. One of them tilts its head, and chirps, and it is really very cute.\n\nThen you see how many of them there are.', options: [{ t: 'Fight', fight: 'compies', to: 'mango.rex', ran: 'mango.rex' }] });
scene('mango.rex', {
	title: 'The visitor center',
	text: (g) => `You reach the visitor center, and shut the door behind you. It is a glass door.

On the table stands a glass of water. In it, a ring. Then another one.

${name(g)} is looking past you, at the window, and has stopped breathing. You turn around, slowly. The window is full. It is full of one eye.`,
	options: [{ t: 'Do not move', to: 'mango.still' }, { t: 'Run', to: 'mango.run' }],
});
scene('mango.still', { title: 'The visitor center', text: 'You do not move. You do not blink. Your nose itches, more than any nose has ever itched.\n\nThe eye looks at you, and at the coat rack, and cannot decide. It breathes out, and the glass turns white. When it is clear again, there is only rain.\n\n“It cannot see us if we do not move,” whispers your companion. “I read that.”\n\n“Is that true?”\n\n“I read it on a cereal box.”', options: [{ t: 'Go out by the back door', to: 'mango.pen' }] });
scene('mango.run', { title: 'The visitor center', enter: (g) => (health(g, -Math.round(figures(g.hero).maxHp * 0.35)), pass(g, 1)), text: 'You run. It comes through the wall. It did not need to: there was a door. It enjoyed that.\n\nYou get out through a window, over a counter, and under a car. It bites the toilet house, roof and all, and then stands there with the roof in its mouth, looking pleased. It has already forgotten you.', options: [{ t: 'Crawl to the back of the building', to: 'mango.pen' }] });
scene('mango.pen', {
	title: 'The raptor pen',
	text: `Behind the building is a cage with walls as high as a house. It has a hole in it.

In the hole hangs a raptor. She is orange, like a sunset, with dark stripes, and has got a wire around one leg, and the more she pulls, the tighter it gets. She hears you. She stops.

She looks at you. It is not how an animal looks. She looks at your weapon, and at your hands, and at your face, in that order. She is working something out.

Around her neck hangs a tag. MANGO.`,
	options: [
		{ t: 'Cut her free, and step back', roll: ['charm', 12], to: 'mango.free', no: 'mango.bite' },
		{ t: 'Hold up one hand, as if you knew what you were doing', roll: ['charm', 17], to: 'mango.cool', no: 'mango.bite' },
		{ t: 'Attack while she cannot move', to: 'mango.attack' },
	],
});
scene('mango.bite', { title: 'The raptor pen', enter: (g) => health(g, -20), text: 'She bites you. It is a small bite. It is a comma, not a full stop.\n\nThen she holds quite still again, and looks at the wire, and at you. You have the impression that it was a question.', options: [{ t: 'Cut the wire anyway', to: 'mango.free' }, { t: 'That is enough. Attack', to: 'mango.attack' }] });
const joined = (g) => {
	give(g, 'mango');
	finish(g, 'mango');
};
scene('mango.free', { title: 'The raptor pen', enter: joined, text: 'The wire snaps. You step back, with your hands open.\n\nShe could kill you now. You both know it. She walks around you once, clicking. She smells your neck.\n\nThen she lies down in front of you, looks over her shoulder, and waits.\n\n“No,” says your companion. “No, no, no.”\n\nYou get on.', options: [{ t: 'Hold on', to: 'mango.home' }] });
scene('mango.cool', { title: 'The raptor pen', enter: joined, text: 'You hold up one hand. You bend your knees. “Easy,” you say. “Eyes on me.” You have never done this. You have never seen anybody do this.\n\nShe tilts her head. She comes down from the fence by herself, slides out of the wire, and stands in front of you, with her nose exactly one finger away from your palm.\n\n“How did you KNOW that would work?” says your companion.\n\n“Know?” you say, very quietly.', options: [{ t: 'Get on, before your knees give way', to: 'mango.home' }] });
scene('mango.home', { title: 'Isla Nublada', enter: (g) => (g.at = 'kapa'), text: 'She runs like something that has been waiting for it for years. Through the grass, which gets out of the way. Past the big one, which looks up, and lets it be. Off the end of the dock.\n\nIt turns out that they can swim.\n\nOn the beach of Kapa two hundred surfers turn around, all at once. “Dude,” says one of them.', options: back });
scene('mango.attack', { title: 'The raptor pen', text: 'You raise your weapon. She does not even look at it. She looks past you, to the left, and past you, to the right.\n\nThat is when the attack comes. Not from the front. From the side, from the other two, that you did not even know were there.\n\nClever girl.', options: [{ t: 'Fight for your life', fight: 'raptors', to: 'mango.alone', ran: 'mango.alone' }] });
scene('mango.alone', { title: 'Isla Nublada', enter: (g) => ((g.quests.mango = 'lost'), (g.at = 'kapa')), text: 'You get off the island. You are not quite sure how. It has to do with the sea, and with screaming.\n\nWhen you look back, she is standing on the dock, orange, in the rain. She watches you until you are gone. She would have run with you, you know that now, as long as there was ground.', options: back });
void go, clue;
