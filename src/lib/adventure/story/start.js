// The three openings, waking up after dying, and the road itself.
import { clue, give, go, gold, health, mate, note, onward, pass, pick, scene } from '../game.js';
import { AMBUSHES, CLASSES, MATES } from '../rules.js';
import { placeById } from '../world.js';

const mateLine = (g) => (CLASSES[g.hero.cls].mate === 'all' ? 'Behind you stand Ferris, Brother Carlton, Willow and Dame Sarah. None of them is looking at the road. They are looking at your hair.' : `Next to you walks ${MATES[CLASSES[g.hero.cls].mate].full}, who ${{ thief: 'skipped guild school today and regrets nothing', cleric: 'blesses strangers by dancing at them', wizard: 'has read ahead and is already bored', paladin: 'sleeps with one eye open and does not trust anything with gears' }[CLASSES[g.hero.cls].mate]}.`);

const WHY = `A black dragon is burning the west side of the peninsula, one place every ten days, as if she kept a calendar. Armies went. Armies did not come back. The king has sent for heroes, and when none came, he sent for whoever was available.

That is you.`;

// ---------------------------------------------------------------- Hemingway

scene('start.hemingway', {
	title: 'Hemingway, in the East Forest',
	text: (g) => `${WHY}

You are in Hemingway. It is a small place in a large forest. The rain has stopped. The bar is open. It is a good bar.

${mateLine(g)}

A horse comes out of the trees. There is a man on it, and then there is a man under it. His coat is burned. He looks at you the way people look at the last ferry.

“They mostly come at night,” he says. “Mostly.”

He holds out a letter with a red seal. Then he sleeps, or does something longer than that.`,
	options: [
		{ t: 'Open the letter', do: (g) => (g.flags.letter = 'open'), to: 'start.hemingway.open' },
		{ t: 'Keep it sealed. It is addressed to the mayor of Bayside', do: (g) => (g.flags.letter = 'sealed'), to: 'start.hemingway.sealed' },
		{ t: 'Take his horse', do: (g) => ((g.flags.horse = true), (g.flags.letter = 'left')), to: 'start.hemingway.horse' },
	],
});
scene('start.hemingway.open', {
	enter: (g) => {
		clue(g, 'pattern', 'From a burned courier’s letter: “She does not burn at random. She burns what was BUILT. Find out who built what, and with whose permission.”');
		g.flags.bounty = true;
	},
	text: `The seal breaks with the small sound of a crime.

“To the mayor of Bayside,” it says. “She does not burn at random. She burns what was BUILT. Find out who built what, and with whose permission. P.S. Whoever opens this and is not the mayor: we have a man for that.”

Your companion reads it over your shoulder. “What man?”`,
	options: [{ t: 'Fold it up again, badly', to: 'town' }],
});
scene('start.hemingway.sealed', {
	text: `You put the letter in your coat. It is heavy for a letter. It is heavy the way all honest work is heavy.

The barman nods. “The mayor of Bayside pays,” he says. “That is northeast, where the river goes. You take the road north, and then the road east. There is no other road. There was, but it was eaten.”`,
	options: [{ t: 'Nod back. That is how it is done here', to: 'town' }],
});
scene('start.hemingway.horse', {
	enter: (g) => give(g, 'potion'),
	text: `You take the horse. In the saddlebag is a healing potion the courier had apparently been saving for a special occasion.

A tag on the bridle says ARTAX. He is white, and kind, and looks at you with complete trust.

“Do not ride him into the Swamp of Sadness,” says the barman.

“Why would we do that?”

“People do,” says the barman, and polishes a glass that is already clean.

He takes the letter. Somebody else will carry it.`,
	options: [{ t: 'Pat the horse', to: 'town' }],
});

// ---------------------------------------------------------------- Santa Casper

scene('start.santa-casper', {
	title: 'Santa Casper, in the high desert',
	text: (g) => `${WHY}

You are in Santa Casper, a town that built a boardwalk three hundred kilometers from the nearest usable sea, because everybody agreed that it needed one.

${mateLine(g)}

The light goes out, just for a second. It is not a cloud. Clouds do not have a tail.

When you look up again, the water tower is burning. It is a water tower. You did not know that they could. People run. On the boardwalk, a man with a great many muscles and no shirt keeps playing his saxophone.`,
	options: [
		{ t: 'Climb the tower and break it open', roll: ['dexterity', 12], to: 'start.casper.tower', no: 'start.casper.fall' },
		{ t: 'Carry people out of the houses', roll: ['strength', 12], to: 'start.casper.carry', no: 'start.casper.tired' },
		{ t: 'Go and stand next to the saxophone man', to: 'start.casper.sax' },
	],
});
scene('start.casper.tower', {
	enter: (g) => (g.flags.casper = 'saved'),
	text: `You climb. The ladder is hot. At the top you do what everybody has wanted to do to that tank since it was built, and kick it.

A whole summer of water falls on the town. The fire goes out. So do most of the hats.

The mayor finds you afterwards. “Free nights at the hotel,” she says. “Forever. You can check out any time you like.” She seems to want to say something else, and does not.`,
	options: [{ t: 'Wring out your clothes', to: 'town' }],
});
scene('start.casper.fall', {
	enter: (g) => health(g, -12),
	text: `You climb eleven rungs. There are twelve. The last one is on fire.

You come down faster than you went up, through the awning of a comic book store. By the time you have your breath back, the town has put out the fire itself, with sand, of which there is plenty.

“Brave,” says one of the two brothers who own the store. “Stupid, but brave. We can use that.” They give you a discount card. It is blank.`,
	options: [{ t: 'Limp on', to: 'town' }],
});
scene('start.casper.carry', {
	enter: (g) => {
		g.hero.weapon.up += 1;
		note(g, 'Your weapon is better now (+1).', 'good');
	},
	text: `You carry out a grandmother, a grandfather, a goat (ordinary), a second grandmother, and a very heavy chest which turns out to hold a third.

The last one out is the smith. He looks at your weapon, makes a face, and takes it away. An hour later he brings it back. It hums a little.

“No charge,” he says. “That thing was embarrassing me.”`,
	options: [{ t: 'Swing it once, carefully', to: 'town' }],
});
scene('start.casper.tired', {
	enter: (g) => health(g, -8),
	text: `You lift a beam. The beam does not agree. In the end two grandmothers carry you out.

Nobody is hurt, which is good, and everybody saw it, which is less good.`,
	options: [{ t: 'Thank the grandmothers', to: 'town' }],
});
scene('start.casper.sax', {
	enter: (g) => {
		g.hero.stats.charm += 1;
		g.flags.sax = true;
		note(g, 'Charm +1. Nobody can say why.', 'good');
	},
	text: `You stand next to him. He is oiled. He does not stop playing. Behind you a town is burning, and in front of you is only this man, and his hips, and that melody.

You do not know how long it takes. When it is over, the fire is out, the sun has set, and you walk differently.

He looks at you, and nods. You still believe.`,
	options: [{ t: 'Walk away, differently', to: 'town' }],
});

// ---------------------------------------------------------------- Kapa

scene('start.kapa', {
	title: 'Kapa, on the coast',
	text: (g) => `${WHY}

You are in Kapa, where people do not say hello but ask how the waves are. The waves are the best in years.

${mateLine(g)}

A ship drifts in on one of them. It has no crew on deck. Its sails are not black, as you first thought. They are ash, and still hold the shape of sails, until the wind changes its mind.

Nobody in the water turns around.

“Dude,” says a man with sun-white hair. “Ship.” Then he paddles the other way.`,
	options: [
		{ t: 'Swim out to the ship', roll: ['constitution', 12], to: 'start.kapa.ship', no: 'start.kapa.cramp' },
		{ t: 'Borrow a board and surf in on the wave first', roll: ['dexterity', 14], to: 'start.kapa.surf', no: 'start.kapa.wipeout' },
		{ t: 'Wait on the beach and look through what washes up', to: 'start.kapa.loot' },
	],
});
scene('start.kapa.ship', {
	enter: (g) => {
		clue(g, 'pattern', 'From the log of a burned ship: “We carried iron rails for the Citadel. She let the fishing boats go by. She came for us.”');
		clue(g, 'karen', 'The same log has a drawing of tentacles coming out of Bayside harbor. One of them holds a very small mirror.');
	},
	text: `You reach her just as she starts to settle. The captain’s cabin still has a door. Inside is a table, and on the table is a log.

“We carried iron rails for the Citadel,” says the last entry. “She let the fishing boats go by. She came for us.”

Under it, somebody has drawn tentacles coming out of Bayside harbor. It is a good drawing, for somebody in a hurry. One of the tentacles is holding a very small mirror.

You are off the ship before it is under the sea, but not by much.`,
	options: [{ t: 'Swim back with the log in your teeth', to: 'town' }],
});
scene('start.kapa.cramp', {
	enter: (g) => health(g, -10),
	text: `Halfway out, your leg decides that it has done enough today.

You float. It is not swimming, but it has the same view. The ship goes down in front of you with everything it knew. The surfers bring you back in on a board, like a parcel.`,
	options: [{ t: 'Cough up some sea', to: 'town' }],
});
scene('start.kapa.surf', {
	enter: (g) => (g.flags.bodhi = true),
	text: `You paddle. You stand. For nine seconds nothing in your life has ever been wrong.

The man with the sun-white hair rides next to you. “Bodhi,” he says afterwards, with a hand on your shoulder. “You are one of us now. If you ever need a boat, no questions. One time.”

Behind him the burned ship goes under. You did not even look at it. It was a really good wave.`,
	options: [{ t: 'Say “whoa”', to: 'town' }],
});
scene('start.kapa.wipeout', {
	enter: (g) => health(g, -10),
	text: `You paddle. You stand. You see, very clearly, the bottom of the sea.

When you come up, the ship is gone and somebody is clapping. It is not mean clapping. That makes it worse.`,
	options: [{ t: 'Get the sand out of your ears', to: 'town' }],
});
scene('start.kapa.loot', {
	enter: (g) => {
		gold(g, 45);
		g.flags.barrel = g.flags.volleyball = true;
	},
	text: `The sea brings you things, one by one, like a cat.

A purse. A barrel of bait which you can smell from here, and will smell for days. And a volleyball. Somebody has pressed a bloody hand on it, and the hand looks like a face, and the face looks like it has been through a lot.

“We are not keeping that,” says your companion.

The volleyball says nothing. You can tell that it is hurt.`,
	options: [
		{ t: 'Keep the volleyball', to: 'town' },
		{ t: 'Put him back in the sea. He will be fine', do: (g) => (g.flags.volleyball = false), to: 'start.kapa.wilson' },
	],
});
scene('start.kapa.wilson', {
	text: `He drifts away, slowly, looking at you the whole time. You call his name. You did not know he had one until you called it.

You are sorry. You are so sorry.`,
	options: [{ t: 'Never speak of this', to: 'town' }],
});

// ---------------------------------------------------------------- dying

const LAST = {
	rabbit: 'It was just a rabbit. That is what they will put on the stone. JUST A RABBIT.',
	librarian: 'You were asked to be quiet. You are quiet now.',
	xenomorph: 'In a mine, as it turns out, everybody can hear you scream.',
	karen: 'You have been spoken to by the manager.',
	terminator: 'He did say that he would be back. You did not say that you would be.',
	trumpmaga: 'You have lost against Donald Trump, Karen, and a man who hit only himself. We will not tell anybody.',
	trump: 'He says he won. He says it was the biggest win anybody has ever seen. This time he is right.',
	predator: 'The last thing you see is yourself, upside down, in a mask.',
	goat: 'He does not even look back. He has a list, and you were on it.',
	thing: 'It is not a dog. You had one job.',
	worm: 'You did not walk softly.',
	quiet: 'You picked the quiet one.',
};
scene('died', {
	title: 'You died',
	text: (g) => `${LAST[g.lostTo] ?? pick(g, ['Everything goes dark, and then, for a while, there is elevator music.', 'You have died of dysentery. No, wait. You have died of being hit. It is easy to mix those up.', 'A tall man with a scythe looks at his list, looks at you, and sighs. “Not today,” he says. “Paperwork.”', 'You see a light, and walk towards it. It is the innkeeper with a candle, asking who is going to pay for the bed.'])}

You wake up in ${placeById[g.at]?.name ?? 'a bed'}. Somebody has carried you here, washed you, and gone through your pockets for the trouble.

${mate(g).name} is sitting next to the bed. “Do not do that again,” says ${mate(g).name}. A day is gone.`,
	options: [{ t: 'Get up', to: 'town' }],
});
scene('died.dragon', {
	title: 'She won',
	text: (g) => `${['She does not gloat. She watches you fall for a while, the way one watches rain, and goes back inside.', '“You were better than the last one,” says the dragon, to nobody. She sounds almost sorry.', '“Again?” says the dragon. It is the last word you hear, and she means it as advice.'][Math.min(2, g.deaths % 3)]}

The mountain has a system for this. A dwarf with a sled comes by every evening.

You wake up in ${placeById[g.at]?.name ?? 'a bed'}, three days later, a long way down. What you threw at her is gone. What you learned is not: she watches the big weapons first, she hates being on the ground, and it matters to her why you came.

Somewhere in the west, another roof is burning. That one is on you.`,
	options: [{ t: 'Start again from here. She is still up there', to: 'town' }],
});

// ---------------------------------------------------------------- the road

scene('road.on', { title: 'On the road', enter: (g) => void (g.trip ? onward(g) : go(g, 'town')), text: '', options: [] });

const LOOK = {
	bandits: ['Three people step out from behind a rock. The rock has a flag on it. “Road tax,” says the one with the biggest hat.', 'A tree lies across the road. It was sawn, neatly, and somebody has swept up after. Bandits with standards.', '“Stand and deliver,” says a voice. “Your money or your life,” says another. “We talked about this, Adam,” says the first.'],
	goblins: ['You remind them of the babe. What babe? It does not matter, there are four of them and they have forks.', 'Four goblins are arguing over how to cook a traveler. They see a traveler.', 'A goblin sits on the milestone, wearing the last traveler’s boots, on his hands.'],
	gremlins: ['Something giggles in the bushes. Then something else does. It is after midnight, and somebody has fed them.', 'Five small shapes are taking a wagon apart. They see you, and hold up the wheel, proudly.', 'It has rained on something that should not have been rained on. Now there are five.'],
	wolves: ['Three wolves come out of the mist, walking upright. They are wearing letterman jackets. The one in front spins a basketball.', 'Howling. Then a rhythm. Then three wolves on the roof of a parked carriage, for some reason surfing.'],
	spider: ['The road goes on under a white curtain. It is not a curtain. Somebody the size of a van has been knitting.', 'It is quiet, and everything sticks a little. Then all the bushes with eight legs stand up, and it is one bush.'],
	camper: ['A man in a hockey mask stands at the edge of a pond. He does not run. They never run. He is simply closer, every time you look.', 'Ch-ch-ch, goes the forest. Ah-ah-ah. A large man steps onto the road with a larger knife.'],
	worm: ['The sand moves. It moves toward you, fast, and in a straight line. Somebody on a rock yells: “Get off the ground!”', 'Your boots tremble. You are not walking. The horizon has a bump in it, and the bump is coming here.'],
	mummies: ['Two mummies come over the dune in single file. They look like they have been told to walk like that.', 'There is a door in the sand that was not there yesterday. It opens. They have been asleep for three thousand years, and you were loud.'],
	robbers: ['Four people in rubber masks run out of a bank and into you. The masks are of old presidents. “Vaya con dios,” says one of the presidents.', 'A carriage with its doors open. Four masks. “This is not personal,” says Nixon.'],
	crabs: ['They come out of the surf sideways. They have the shape of people, and they taste like crab, says a sign nearby, in the past tense.', 'Three rocks on the beach get up. They look like crabs, and they talk like people, and they have opinions about you.'],
	thing: ['A dog runs toward you out of the snow. It is a good-looking dog. Two men with torches are running after it, yelling in Norwegian.', 'There is a dog sitting on the road. It has been sitting there for a while. There is no breath coming out of its mouth.'],
	rabbit: ['A small white rabbit is sitting in the entrance of a cave. Around it lie bones. “That is it?” says your companion. “Behind the rabbit?” “It IS the rabbit.”'],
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
				{ t: 'Laugh at the rabbit', fight: 'rabbit', do: (h) => (h.flags.laughed = true), to: 'road.rabbit' },
				{ t: 'Throw the Holy Hand Grenade of Palestine', when: (h) => (h.hero.items.grenade ?? 0) > 0, do: (h) => h.hero.items.grenade--, to: 'road.grenade' },
				{ t: 'Respect the rabbit, and go around. It takes half a day', do: (h) => pass(h, 12), to: 'road.on' },
			];
		return [
			{ t: 'Fight', fight: a, to: 'road.won' },
			{ t: `Talk to ${one ? 'it' : 'them'}`, roll: ['charm', one ? 17 : 14], to: 'road.talked', no: 'road.badtalk' },
			{ t: 'Sneak past', note: (h) => (h.hero.gear.includes('cloak') ? 'the Cloak helps' : ''), roll: ['dexterity', g.hero.gear.includes('cloak') ? 10 : 15], to: 'road.snuck', no: 'road.caught' },
			{ t: 'Pay them', when: () => ['bandits', 'robbers', 'goblins'].includes(a), cost: Math.max(15, Math.round(g.hero.gold * 0.15)), to: 'road.paid' },
			{ t: 'Let the Sicilian handle it', when: (h) => h.flags.sicilian === true, do: (h) => (h.flags.sicilian = 'used'), to: 'road.wits' },
			{ t: 'Outrun them', when: (h) => h.trip?.ride === 'horse', roll: ['speed', 12], to: 'road.outrun', no: 'road.caught' },
		];
	},
});
const after = [{ t: 'Go on', to: 'road.on' }];
scene('road.won', {
	title: 'On the road',
	enter: (g) => {
		if (die6(g) >= 5) give(g, pick(g, ['potion', 'soda']));
	},
	text: (g) => pick(g, ['It is over. Somewhere a bird starts to sing again, carefully.', 'You look around. You are still here, and they are not. That is the whole trick.', 'You catch your breath, and then whatever they had in their pockets.', `${mate(g).name} wants to say something clever. Nothing comes. You both nod.`, 'You wipe your weapon on the grass. The grass deserves better.', 'Nobody saw it. It was very impressive. Nobody ever sees it.']),
	options: after,
});
const die6 = (g) => pick(g, [1, 2, 3, 4, 5, 6]);
scene('road.rabbit', {
	title: 'The rabbit’s cave',
	enter: (g) => {
		g.flags.rabbit = true;
		gold(g, 160);
	},
	text: `You have beaten the rabbit. You will never be able to explain to anybody why that is the thing you are most proud of.

In the cave are the purses of everybody who laughed. There are a lot of them.`,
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

There is a small, holy sound. When the smoke is gone, there is a cave, and no rabbit, and the purses of everybody who did not have a grenade.`,
	options: after,
});
scene('road.talked', {
	title: 'On the road',
	enter: (g) => (g.roadFriends = (g.roadFriends ?? 0) + 1),
	text: (g) => ({
		bandits: 'It turns out that the one with the hat has a sick mother, and that you are a good listener. They wave as you leave. One of them is crying.',
		goblins: 'You ask what they are cooking. It is a long conversation. In the end you leave them a better recipe, without people in it.',
		gremlins: 'You explain that the wheel is much more fun on the wagon, going downhill, with all of them in it. They look at each other. They have never been so happy.',
		wolves: 'You ask about the game on Friday. An hour later you know everybody’s average, and leave.',
		mummies: 'They only wanted to know what year it is. You tell them. They sit down in the sand for a moment.',
		robbers: '“You are not cops?” You are not. Nixon takes off his mask, and he is about nineteen. You tell him to go home. He might.',
		crabs: 'They do not want to fight. They want to be asked about being crabs. Nobody ever does.',
	})[g.ambush] ?? 'You talk to it, slowly, with your hands open. To everybody’s surprise, including its own, it listens. Then it goes back to wherever things like that go.',
	options: after,
});
scene('road.badtalk', { title: 'On the road', text: 'You open with a joke. It is not the right joke. It is possible that there is no right joke.', options: (g) => [{ t: 'Fight', fight: g.ambush, to: 'road.won' }] });
scene('road.snuck', { title: 'On the road', text: (g) => (g.hero.gear.includes('cloak') ? 'Two sets of footprints walk past them, all by themselves. One of them frowns at the footprints, and decides that he has not seen that.' : 'You go from tree to tree, on your toes, for what feels like a week. Nobody steps on a twig. It is a miracle that nobody will ever hear about.'), options: after });
scene('road.caught', { title: 'On the road', text: (g) => pick(g, ['A twig. There is always a twig.', `${mate(g).name} sneezes.`, 'You are very quiet. Your bag, full of small bottles, is not.']), options: (g) => [{ t: 'Fight. They go first', fight: g.ambush, edge: { surprised: true }, to: 'road.won' }] });
scene('road.wits', { title: 'On the road', text: 'The Sicilian steps out from behind you. You had forgotten that he was there. He had not.\n\nHe puts two cups on a flat stone. He talks for four minutes, without breathing in. He mentions Australia. At the end nobody knows any more which cup is whose, who started it, or why they are robbing people for a living.\n\nThey drink. They fall over.\n\n“INCONCEIVABLE!” says the Sicilian. “It WORKED!” He is so surprised that he has to go home and lie down.', options: after });
scene('road.paid', { title: 'On the road', text: 'You pay. They give you a receipt. You are not sure whether that makes it better.', options: after });
scene('road.outrun', { title: 'On the road', text: 'You lean forward, the horse understands, and for a while there is only wind. Behind you, somebody is using words that you will have to look up.', options: after });
