// The three openings, waking up after dying, and the road itself.
import { clue, crowd, give, go, gold, has, health, mate, note, onward, party, pass, pick, purse, scene, several, take } from '../game.js';
import { AMBUSHES, CLASSES, MATES } from '../rules.js';
import { placeById } from '../world.js';

const mateLine = (g) => (several(g) ? `${party(g).map((h) => `${h.name} the ${CLASSES[h.cls].name}`).join(', ').replace(/, ([^,]*)$/, ' and $1')} have decided to do this together, and every single one of you is pretty sure that somebody else has a plan.` : CLASSES[g.hero.cls].mate === 'all' ? 'Behind you stand Ferris, Brother Carlton, Willow and Dame Sarah, and not one of them is looking at the road. They’re all looking at your hair.' : `Next to you walks ${MATES[CLASSES[g.hero.cls].mate].full}, who ${{ thief: 'skipped guild school today and regrets absolutely nothing', cleric: 'blesses total strangers by dancing at them', wizard: 'has read ahead and is already bored', paladin: 'sleeps with one eye open and doesn’t trust anything with gears in it' }[CLASSES[g.hero.cls].mate]}.`);

const WHY = `A black dragon is burning down the west side of the peninsula, one place every ten days, as if she had it all marked on a calendar. Whole armies went up there to talk her out of it, and none of them came back. So the king sent for heroes, and when no heroes showed up, he sent for whoever was available.

That’s you.`;

// ---------------------------------------------------------------- Hemingway

scene('start.hemingway', {
	title: 'Hemingway, in the East Forest',
	text: (g) => `${WHY}

You’re in Hemingway. It is a small place in a large forest. The rain has stopped. The bar is open. It is a good bar.

${mateLine(g)}

A horse comes out of the trees with a man on top of it, and a moment later the man is underneath it. His coat is burned, and he looks up at you the way people look at the last ferry when it’s already leaving.

“She came at night,” he says. “The dragon.”

He’s a courier, and he holds out a letter with a red seal. Then he closes his eyes, and he doesn’t open them again.`,
	options: [
		{ t: 'Open the letter', do: (g) => (g.flags.letter = 'open'), to: 'start.hemingway.open' },
		{ t: 'Keep it sealed. It’s addressed to the mayor of Bayside', do: (g) => (g.flags.letter = 'sealed'), to: 'start.hemingway.sealed' },
		{ t: 'Take his horse', do: (g) => ((g.flags.horse = true), (g.flags.letter = 'left')), to: 'start.hemingway.horse' },
	],
});
scene('start.hemingway.open', {
	enter: (g) => {
		clue(g, 'pattern', 'From a burned courier’s letter: “She doesn’t burn at random. She burns what was BUILT. Find out who built what, and with whose permission.”');
		g.flags.bounty = true;
	},
	text: `The seal breaks with the small, crisp sound of somebody committing a crime.

“To the mayor of Bayside,” it says. “She doesn’t burn at random. She burns what was BUILT. Find out who built what, and with whose permission. P.S. To whoever is reading this and isn’t the mayor: we have a man for that.”

Your companion has been reading over your shoulder the whole time. “What man?”`,
	options: [{ t: 'Fold it up again, badly', to: 'town' }],
});
scene('start.hemingway.sealed', {
	text: `You put the letter in your coat. It is heavy for a letter. It is heavy the way all honest work is heavy.

The bartender nods. “The mayor of Bayside pays,” he says. “That’s northeast, where the river goes. You take the road north, and then you take the road east. There’s no other road. There was one, but it got eaten.”`,
	options: [{ t: 'Nod back. That’s how it’s done here', to: 'town' }],
});
scene('start.hemingway.horse', {
	enter: (g) => give(g, 'potion'),
	text: `You take the horse, and in the saddlebag you find a healing potion, which the courier had apparently been saving for a special occasion. You’d think this would have been it.

There’s a tag on the bridle that says ARTAX. He’s white, and kind, and he looks at you with complete and total trust.

“Don’t ride him into the Swamp of Sadness,” says the bartender.

“Why would we do that?”

“People do,” says the bartender, and goes on polishing a glass that’s been clean for a while now.

He takes the letter. Somebody else will carry it.`,
	options: [{ t: 'Pat the horse', to: 'town' }],
});

// ---------------------------------------------------------------- Santa Casper

scene('start.santa-casper', {
	title: 'Santa Casper, in the high desert',
	text: (g) => `${WHY}

You’re in Santa Casper, a town that built itself a boardwalk three hundred kilometers from the nearest usable sea, because everybody agreed that it needed one, and nobody wanted to be the person who brought up the sea.

${mateLine(g)}

Then the light goes out, just for a second, as if a cloud had passed in front of the sun. Clouds don’t have tails, though.

When you look up again, the water tower is on fire. The WATER tower. You didn’t even know they could do that. People are running in every direction, except for one man on the boardwalk, who has a great many muscles and no shirt, and who just keeps on playing his saxophone.`,
	options: [
		{ t: 'Climb the tower and break it open', roll: ['dexterity', 12], to: 'start.casper.tower', no: 'start.casper.fall' },
		{ t: 'Carry people out of the houses', roll: ['strength', 12], to: 'start.casper.carry', no: 'start.casper.tired' },
		{ t: 'Go and stand next to the saxophone man', to: 'start.casper.sax' },
	],
});
scene('start.casper.tower', {
	enter: (g) => (g.flags.casper = 'saved'),
	text: `You climb, even though the ladder is hot enough to cook on, and once you’re up there, you do what everybody in town has secretly wanted to do to that tank since the day it was built. You kick it.

A whole summer’s worth of water comes down on Santa Casper. The fire goes out, and so do most of the hats.

Afterwards the mayor comes to find you. “Free nights at the hotel,” she says. “Forever. You can check out any time you like.” She looks like there’s a second half to that sentence, but she decides to keep it to herself.`,
	options: [{ t: 'Wring out your clothes', to: 'town' }],
});
scene('start.casper.fall', {
	enter: (g) => health(g, -12),
	text: `You make it up eleven rungs. There are twelve, and the last one is on fire.

You come down a lot faster than you went up, straight through the awning of a comic book store, and by the time you’ve got your breath back, the town has already put the fire out by itself, using sand. They have plenty of sand.

“Brave,” says one of the two brothers who own the store. “Stupid, but brave. We can use that.” They give you a discount card. There’s nothing written on it.`,
	options: [{ t: 'Limp on', to: 'town' }],
});
scene('start.casper.carry', {
	enter: (g) => {
		g.hero.weapon.up += 1;
		note(g, 'Your weapon is better now (+1).', 'good');
	},
	text: `You carry out a grandmother, a grandfather, a goat (just a regular one), a second grandmother, and an extremely heavy chest, which turns out to contain a third.

Last one out is the smith, who takes one look at your weapon, makes a face, and walks off with it. When he brings it back an hour later, it hums a little.

“No charge,” he says. “That thing was embarrassing me.”`,
	options: [{ t: 'Swing it once, carefully', to: 'town' }],
});
scene('start.casper.tired', {
	enter: (g) => health(g, -8),
	text: `You try to lift a beam, and the beam has other ideas, and in the end it’s two grandmothers who carry YOU out.

Nobody got hurt, so that’s good. Everybody saw it, so that’s less good.`,
	options: [{ t: 'Thank the grandmothers', to: 'town' }],
});
scene('start.casper.sax', {
	enter: (g) => {
		g.hero.stats.charm += 1;
		g.flags.sax = true;
		pass(g, 12);
		note(g, 'Charm +1. Nobody can say why.', 'good');
	},
	text: `So you go and stand next to him. He’s oiled. He doesn’t stop playing. Behind you there’s an entire town on fire, and in front of you there’s only this man, and his hips, and that melody.

You couldn’t say how long it goes on for. But when it’s over, the fire is out, the sun has gone down, and something about the way you walk is different now.

He looks at you, and nods. You still believe.`,
	options: [{ t: 'Walk away, differently', to: 'town' }],
});

// ---------------------------------------------------------------- Kapa

scene('start.kapa', {
	title: 'Kapa, on the coast',
	text: (g) => `${WHY}

You’re in Kapa, where nobody says hello. They ask you how the waves are, and the waves, thanks for asking, are the best they’ve been in years.

${mateLine(g)}

A ship comes drifting in on one of the waves, with nobody on deck. At first you think that its sails are black, but they’re not black, they’re ash, and they go on being sail-shaped right up until the wind changes its mind.

Nobody in the water even turns around.

“Dude,” says a man with sun-white hair. “Ship.” Then he paddles off in the other direction.`,
	options: [
		{ t: 'Swim out to the ship', roll: ['constitution', 12], to: 'start.kapa.ship', no: 'start.kapa.cramp' },
		{ t: 'Borrow a board and surf in on the wave first', roll: ['dexterity', 14], to: 'start.kapa.surf', no: 'start.kapa.wipeout' },
		{ t: 'Wait on the beach and look through what washes up', to: 'start.kapa.loot' },
	],
});
scene('start.kapa.ship', {
	enter: (g) => {
		clue(g, 'pattern', 'From the log of a burned ship: “We carried iron rails for the Citadel. She let the fishing boats go by. She came for us.”');
		clue(g, 'karen', 'The same log has a drawing of tentacles coming out of Bayside harbor. One of them is holding a very small mirror.');
	},
	text: `You get to her just as she’s starting to settle. The captain’s cabin still has its door, and behind the door there’s a table, and on the table there’s a log.

“We carried iron rails for the Citadel,” says the last entry. “She let the fishing boats go by. She came for us.”

Below that, somebody has drawn a bunch of tentacles coming up out of Bayside harbor, and it’s a pretty good drawing for a person who must have been in a terrible hurry. One of the tentacles is holding a very small mirror.

You’re off the ship before it’s under the sea, but not by much.`,
	options: [{ t: 'Swim back with the log in your teeth', to: 'town' }],
});
scene('start.kapa.cramp', {
	enter: (g) => health(g, -10),
	text: `About halfway out, your leg decides that it’s done enough for one day.

So you float. It’s not swimming, but you get the same view, and the view is of a ship going down right in front of you, along with everything it knew. The surfers bring you back in on a board, like a parcel.`,
	options: [{ t: 'Cough up some sea', to: 'town' }],
});
scene('start.kapa.surf', {
	enter: (g) => (g.flags.bodhi = true),
	text: `You paddle. You stand. And for nine whole seconds nothing in your life has ever been wrong.

The man with the sun-white hair is riding right there next to you. “Bodhi,” he says afterwards, putting a hand on your shoulder. “You’re one of us now. If you ever need a boat, no questions. One time.”

Somewhere behind him the burned ship goes under, and you realize that you never even looked at it. It was a really good wave.`,
	options: [{ t: 'Say “whoa”, and play a little air guitar', to: 'town' }],
});
scene('start.kapa.wipeout', {
	enter: (g) => health(g, -10),
	text: `You paddle. You stand. You get a very clear view of the bottom of the sea.

By the time you come back up, the ship is gone, and somebody on the beach is clapping. It’s not even mean clapping. They’re being supportive, and that’s so much worse.`,
	options: [{ t: 'Get the sand out of your ears', to: 'town' }],
});
scene('start.kapa.loot', {
	enter: (g) => {
		gold(g, 45);
		g.flags.barrel = g.flags.volleyball = true;
	},
	text: `The sea brings you things, one at a time, like a cat would.

First a purse. Then a barrel of bait, which you can smell from here, and which you’re going to be smelling for days. And then a volleyball. Somebody has pressed a bloody hand against it, and the hand looks like a face, and the face looks like it’s been through a lot.

“We’re not keeping that,” says your companion.

The volleyball doesn’t say anything, but you can tell that it’s hurt.`,
	options: [
		{ t: 'Keep the volleyball', to: 'town' },
		{ t: 'Put him back in the sea. He’ll be fine', do: (g) => (g.flags.volleyball = false), to: 'start.kapa.wilson' },
	],
});
scene('start.kapa.wilson', {
	text: `He drifts away slowly, and he looks at you the entire time. You call out his name. You didn’t know that he had one until you heard yourself calling it.

You’re sorry. You’re so sorry.`,
	options: [{ t: 'Never speak of this', to: 'town' }],
});

// ---------------------------------------------------------------- dying

const LAST = {
	rabbit: 'It was just a rabbit. And that’s what they’re going to put on the stone, too. JUST A RABBIT.',
	librarian0: 'You were asked to be quiet. Well, you’re quiet now.',
	xenomorph: 'In a mine, as it turns out, everybody can hear you scream.',
	karen: 'You’ve been spoken to by the manager.',
	terminator: 'He did say that he’d be back. You never said that you would be.',
	trumpalone: 'You got rid of all of his friends first, and then you lost to him anyway. He’s going to tell everybody. He’s already telling everybody.',
	trumpmaga: 'You just lost to Donald Trump, Karen, and a man who only ever hit himself. We won’t tell anybody.',
	trump: 'He says he won. He says it was the biggest win anybody has ever seen, and for once in his life he’s right.',
	predator: 'The last thing you see is yourself, upside down, in a mask.',
	goat: 'He doesn’t even look back. He has a list, and you were on it.',
	thing: 'It’s not a dog. You had one job.',
	worm: 'You did not walk softly. You walked with rhythm, too, and that’s exactly what it listens for.',
	quiet: 'You picked the quiet one. It’s always the quiet one.',
};
scene('died', {
	title: 'You died',
	text: (g) => `${LAST[g.lostTo] ?? pick(g, ['Everything goes dark, and then, for quite a while, there’s elevator music.', 'You have died of dysentery. No, wait, sorry, you’ve died of being hit. It’s easy to mix those two up.', 'A tall man with a scythe looks at his list, looks at you, and sighs. “NOT TODAY,” he says. “PAPERWORK.”', 'You see a light, so you walk toward it, and it’s the innkeeper with a candle, wanting to know who’s going to pay for the bed.'])}

You wake up in ${placeById[g.at]?.name ?? 'a bed'}. Somebody carried you here, washed you, and then went through your pockets for their trouble.

${mate(g).name} is sitting next to the bed. “Don’t do that again,” says ${mate(g).name}. You’ve lost a whole day.`,
	options: [{ t: 'Get up', to: 'town' }],
});
scene('flown', {
	title: 'The red helicopter',
	text: (g) => `There’s a noise like somebody beating a very large carpet, and then there’s a red helicopter, right over your head, with a white cross and the number 1414 on its side. Helicopters haven’t been invented here. ${g.flownFrom === 'dragon' ? 'Even the dragon stops, and looks up.' : 'Everybody stops fighting, and looks up.'}

A man in a red jacket comes down on a rope. “Zurich Insurance Policy?” he shouts. You nod, because it’s the only part of you that still works. He clips you to the rope, and then he clips on ${crowd(g) ? 'the others' : mate(g).name}, and he asks all of you to fasten your seat belts. There are no seats.

Three hours later he sets you down in ${placeById[g.at]?.name ?? 'a field'}, exactly on time. You’ve still got all of your gold. He’d like a signature, though.`,
	options: [{ t: 'Sign, and wave', to: 'town' }],
});
scene('died.dragon', {
	title: 'She won',
	text: (g) => `${['She doesn’t gloat. She watches you fall for a while, the way you’d watch the rain, and then she goes back inside.', '“You were better than the last one,” says the dragon, to nobody in particular. She sounds almost sorry about it.', '“Again?” says the dragon. It’s the last word you hear, and she means it as advice.'][Math.min(2, g.deaths % 3)]}

The mountain has a system for this. Every evening a dwarf comes by with a sled.

You wake up in ${placeById[g.at]?.name ?? 'a bed'}, three days later and a very long way down. Everything that you threw at her is gone, but what you learned isn’t: she watches the big weapons first, she hates being on the ground, and it matters to her why you came.

Somewhere out west, another roof is burning. That one’s on you.`,
	options: [{ t: 'Start again from here. She’s still up there', to: 'town' }],
});

// ---------------------------------------------------------------- the road

scene('road.on', { title: 'On the road', enter: (g) => void (g.trip ? onward(g) : go(g, 'town')), text: '', options: [] });

const LOOK = {
	bandits: ['Three people step out from behind a rock, and the rock has its own flag. “Road tax,” says the one with the biggest hat.', 'There’s a tree lying across the road, but it’s been sawn off very neatly, and somebody has swept up the sawdust. So these are bandits with standards.', '“Stand and deliver,” says a voice. “Your money or your life,” says another. “We talked about this, Adam,” says the first.'],
	goblins: ['Four goblins jump out of the ditch, and they’re all holding forks. It’s not because they were in the middle of eating. They’re about to start.', 'Four goblins are having an argument about the right way to cook a traveler, and then they look up, and there’s a traveler.', 'Four goblins are sitting on a milestone, and one of them is wearing the last traveler’s boots. On his hands.'],
	gremlins: ['Something giggles in the bushes, and then something else giggles back. It’s after midnight, and somebody has been feeding them.', 'Five small shapes are busy taking a wagon apart. When they see you, they hold up one of the wheels, as proud as can be.', 'It rained on something that you’re really not supposed to get wet, and now there are five of it.'],
	wolves: ['Three wolves come out of the mist, walking upright and wearing letterman jackets. The one in front is spinning a basketball on one claw.', 'First you hear howling, then the howling gets a beat, and then there are three wolves on the roof of a parked carriage, surfing it, for some reason.'],
	spider: ['The road disappears under a white curtain, except that it’s not a curtain. It’s a web, and whoever made it is the size of a wagon.', 'It’s awfully quiet out here, and everything you touch is a little bit sticky. Then one of the bushes stands up, and it has eight legs.'],
	camper: ['A man in a hockey mask is standing at the edge of a pond. He doesn’t run. They never run. He’s just a little closer every time you look.', 'Ch-ch-ch, goes the forest. Ah-ah-ah. And then a very large man in a hockey mask steps out onto the road with an even larger knife.'],
	worm: ['The sand is moving, and it’s moving toward you, fast, in a perfectly straight line. Somebody on a rock yells: “Get off the ground!”', 'Your boots are trembling, and you’re standing still. There’s a bump on the horizon that wasn’t there a minute ago, and the bump is coming this way.'],
	mummies: ['Two mummies come over the dune in single file, one arm in front, one arm behind, exactly the way they walk in the old paintings.', 'There’s a door in the sand that definitely wasn’t there yesterday, and it’s opening. Two mummies come out. They’d been asleep for three thousand years, and you were loud.'],
	robbers: ['Four people in rubber masks come running out of a bank and straight into you. The masks are all of old presidents. “Vaya con dios,” says one of the presidents.', 'There’s a carriage with all of its doors open, and inside sit four bank robbers in rubber masks of old presidents. “This isn’t personal,” says Nixon.'],
	crabs: ['They come up out of the surf, sideways. Crab people! LOOK LIKE CRAB, TALK LIKE PEOPLE, says a warning sign next to the road, and you really should’ve read it a minute ago.', 'Three rocks on the beach stand up. They look like crabs, and they talk like people, and they have some opinions about you.'],
	thing: ['A dog comes running toward you out of the snow, a really good-looking dog, and behind it come two men with torches, yelling at it in Norwegian.', 'There’s a dog sitting in the road, and it’s been sitting there for a while. It’s freezing out here, and there’s no breath coming out of its mouth.'],
	rabbit: ['A small white rabbit is sitting in the entrance of a cave, and there are bones lying all around it. “So where’s the monster?” asks your companion. “Behind the rabbit?” “It IS the rabbit,” you say.'],
};
const count = (id) => AMBUSHES.find((a) => a.id === id)?.foes.length ?? 1;
scene('road.ambush', {
	title: 'On the road',
	enter: (g) => (g.ambushLook = pick(g, LOOK[g.ambush])),
	text: (g) => g.ambushLook,
	options: (g) => {
		const a = g.ambush;
		const one = count(a) === 1;
		if (a === 'rabbit')
			return [
				{ t: 'Laugh at the rabbit, and fight it. It’s a rabbit', fight: 'rabbit', do: (h) => (h.flags.laughed = true), to: 'road.rabbit' },
				{ t: 'Throw the Holy Hand Grenade of Palestine', when: (h) => has(h, 'grenade'), do: (h) => take(h, 'grenade'), to: 'road.grenade' },
				{ t: 'Respect the rabbit, and go around. It takes half a day', do: (h) => pass(h, 12), to: 'road.on' },
			];
		return [
			{ t: 'Fight', fight: a, to: 'road.won' },
			{ t: `Talk to ${a === 'camper' ? 'him' : one ? 'it' : 'them'}`, roll: ['charm', one ? 17 : 14], to: 'road.talked', no: 'road.badtalk' },
			{ t: 'Sneak past', note: (h) => (h.hero.gear.includes('cloak') ? 'the Cloak helps' : ''), roll: ['dexterity', g.hero.gear.includes('cloak') ? 10 : 15], to: 'road.snuck', no: 'road.caught' },
			{ t: 'Pay them', when: () => ['bandits', 'robbers', 'goblins'].includes(a), cost: Math.max(15, Math.round(purse(g) * 0.15)), to: 'road.paid' },
			{ t: 'Let the Sicilian handle it', when: (h) => h.flags.sicilian === true && ['bandits', 'robbers', 'goblins'].includes(a), do: (h) => (h.flags.sicilian = 'used'), to: 'road.wits' },
			{ t: `Outrun ${a === 'camper' ? 'him' : one ? 'it' : 'them'}`, when: (h) => h.trip?.ride === 'horse', roll: ['speed', 12], to: 'road.outrun', no: 'road.balked' },
		];
	},
});
const after = [{ t: 'Go on', to: 'road.on' }];
scene('road.won', {
	title: 'On the road',
	enter: (g) => {
		if (die6(g) >= 5) give(g, pick(g, ['potion', 'soda']));
	},
	text: (g) => pick(g, ['And that’s that. You’ve won. Somewhere a bird starts singing again, carefully.', 'You look around. You’re still here, and they’re not, and that’s really the whole trick.', 'First you catch your breath, and then you catch whatever they had in their pockets.', `${mate(g).name} wants to say something clever, but nothing comes, so the two of you just nod at each other.`, 'You wipe your weapon off on the grass. The grass deserved better than that.', 'That was extremely impressive, and nobody saw it. Nobody ever sees it.']),
	options: after,
});
const die6 = (g) => pick(g, [1, 2, 3, 4, 5, 6]);
scene('road.rabbit', {
	title: 'The rabbit’s cave',
	enter: (g) => {
		g.flags.rabbit = true;
		gold(g, 160);
	},
	text: `You’ve beaten the rabbit, and for the rest of your life you’ll never be able to explain to anybody why that’s the thing you’re most proud of.

Inside the cave are the purses of everybody who laughed. There are a lot of them.`,
	options: after,
});
scene('road.grenade', {
	title: 'The rabbit’s cave',
	enter: (g) => {
		g.flags.rabbit = true;
		gold(g, 160);
	},
	text: `Your companion reads the instructions out loud. “First shalt thou take out the Holy Pin. Then shalt thou count to three, no more, no less.”

“One,” you say. “Two. Five.”

“Three.”

“THREE!”

There’s a small, holy sound. When the smoke clears, there’s still a cave, but there’s no rabbit, and there are the purses of everybody who didn’t think to bring a grenade.`,
	options: after,
});
scene('road.talked', {
	title: 'On the road',
	enter: (g) => (g.roadFriends = (g.roadFriends ?? 0) + 1),
	text: (g) => ({
		bandits: 'It turns out that the one with the hat has a sick mother, and that you’re a pretty good listener. They all wave as you leave, and one of them is crying.',
		goblins: 'You ask them what they’re cooking, and that turns into a very long conversation. By the end of it you’ve given them a better recipe, one without any people in it.',
		gremlins: 'You explain to them that the wheel is a lot more fun when it’s ON the wagon, going downhill, with all of them inside. They look at each other. They’ve never been so happy.',
		wolves: 'You ask how the game went on Friday, and an hour later you know everybody’s average, and you finally get to leave.',
		mummies: 'They only wanted to know what year it is, so you tell them. They have to sit down in the sand for a moment.',
		robbers: '“You’re not cops?” You’re not. Nixon takes off his mask, and underneath it he’s maybe nineteen. You tell him to go home, and you know, he just might.',
		camper: 'He doesn’t say anything. He never does. So you do the talking, about how it must get pretty lonely out here, and how that mask looks itchy. He tilts his head. Then he puts down the machete, very slowly, and picks you a flower.',
		crabs: 'They don’t actually want to fight. They want somebody to ask them what it’s like to be a crab, and nobody ever does.',
	})[g.ambush] ?? 'You talk to it slowly, with your hands open, and to everybody’s surprise, including its own, it listens. Then it wanders off to wherever things like that go.',
	options: after,
});
scene('road.badtalk', { title: 'On the road', text: 'You open with a joke. It isn’t the right joke. It’s possible that there was no right joke.', options: (g) => [{ t: 'Fight', fight: g.ambush, to: 'road.won' }] });
scene('road.snuck', { title: 'On the road', text: (g) => (g.hero.gear.includes('cloak') ? 'A few sets of footprints walk right by, all by themselves. The footprints get a long, hard look, and then it’s decided that nobody has seen anything and nobody wants to talk about it.' : 'You sneak by on your tiptoes, for what feels like about a week, and nobody steps on a twig. Not one twig! It’s a miracle, and nobody is ever going to hear about it.'), options: after });
scene('road.balked', { title: 'On the road', text: 'You lean forward, and the horse doesn’t get the idea. It stops, and it turns around, because it would like to see what all the fuss is about.', options: (g) => [{ t: 'Fight. They go first', fight: g.ambush, edge: { surprised: true }, to: 'road.won' }] });
scene('road.caught', { title: 'On the road', text: (g) => pick(g, ['A twig. There’s always a twig.', `${mate(g).name} sneezes.`, 'You’re being very, very quiet. Your bag, which is full of little glass bottles, is not.']), options: (g) => [{ t: 'Fight. They go first', fight: g.ambush, edge: { surprised: true }, to: 'road.won' }] });
scene('road.wits', { title: 'On the road', text: 'The Sicilian steps out from behind you. You’d completely forgotten that he was there. He hadn’t.\n\nHe puts two cups on a flat stone, and says that there’s poison in one of them, and then he talks for four minutes straight without breathing in once. Australia comes up. By the end of it nobody knows anymore whose cup is whose, or who started this, or why they ever got into robbing people for a living.\n\nThey drink. They fall over. It was in both.\n\n“INCONCEIVABLE!” says the Sicilian. “It WORKED!” He’s so surprised that he has to go home and lie down.', options: after });
scene('road.paid', { title: 'On the road', text: 'You pay, and they give you a receipt, and you honestly can’t tell if that makes it better or worse.', options: after });
scene('road.outrun', { title: 'On the road', text: 'You lean forward, the horse gets the idea, and for a while there’s nothing but wind. Somewhere behind you there’s a noise, and it’s a very disappointed noise.', options: after });
