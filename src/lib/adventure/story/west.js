// Four side quests on the burned side of the peninsula: Santa Casper, Port
// Zissou, Endor Hollow and Bartertown. Built like the ones in quests.js.
import { bard, begin, clue, finish, give, gold, health, hurt, is, lose, mate, night, note, pass, rest, reward, scene, several, VISITS } from '../game.js';
import { late, stop } from '../clocks.js';

const visit = (at, spot, v) => VISITS.push({ at, spot, ...v });
const back = [{ t: 'Go on', to: 'town' }];
const name = (g) => mate(g).name;
/** Started, and there is still something to save. */
const live = (g, q) => g.quests[q] === 'open' && !late(g, q);
const tooLate = (q) => (g) => g.quests[q] === 'open' && late(g, q);
const nightfall = (g) => pass(g, ((22 - g.hour + 24) % 24) || 1);
const full = (g) => {
	rest(g);
};

// ================================================================ the boys of Santa Casper

visit('santa-casper', 3, { when: (g) => !g.quests.boys, t: 'Ask about the posters on the wall', to: 'boys.shop', look: 'The whole back wall is covered with posters. HAVE YOU SEEN THIS PERSON. There are so many of them by now that the older ones are mostly there to hold up the newer ones.' });
scene('boys.shop', {
	title: 'The Frog Brothers’ Comics',
	enter: (g) => begin(g, 'boys'),
	text: (g) => `“We were wondering when somebody would ask,” says the first brother. He’s fourteen, and he has the voice of a man who’s been smoking for sixty years.

“Nobody ever asks,” says the second one, in exactly the same voice.

“Eleven people so far, and it’s getting faster. They say it’s the dragon.”

“A dragon burns you. A dragon doesn’t send your shoes back.” He puts a shoe on the counter. It’s a pretty nice shoe. “This town,” he says, “has a problem. It’s the murder capital of the desert, and the tourist office is putting that on a MUG.”

They look left, they look right, and then they push a comic book across the counter. It’s called VAMPIRES EVERYWHERE!

“That’s who’s doing it,” says the first brother. “Vampires. Read it. There’s a phone number on the back. And don’t take too long. Lately somebody disappears every couple of days, and we think that they’re keeping them alive for a while.”

“What’s a phone?” asks ${name(g)}.

“We don’t know either,” says the second one. “It came like that from the printer.”`,
	options: [{ t: 'Ask who they think it is', to: 'boys.who' }, { t: 'Read the comic book. All of it', to: 'boys.comic' }],
});
scene('boys.comic', {
	title: 'VAMPIRES EVERYWHERE!',
	enter: (g) => ((g.flags.comic = true), pass(g, 2)),
	text: `It’s not really a comic book. It’s a survival guide that somebody has added speech bubbles to.

Page four: never invite one into your house, because once you do, nothing works on him anymore. Not the garlic, not the water, nothing. Page nine: they sleep upside down, like bats, or like people who’ve lost a bet. Page twelve: no two of them ever die the same way. Some yell. Some explode. Some go quietly. One of them will take the plumbing with him.

On the last page there’s just one sentence, underlined three times: KILL THE HEAD VAMPIRE, AND EVERYBODY HE EVER TURNED TURNS BACK.

And below that, in pencil, somebody has written: “It’s never the one with the hair.”`,
	options: [{ t: 'Ask who they think it is', to: 'boys.who' }],
});
scene('boys.who', {
	title: 'The Frog Brothers’ Comics',
	text: `“There’s a gang,” says the first brother. “Four of them. Black horses, long coats, big hair. They show up on the boardwalk every night when the lamps go on, and they’ve never bought a ticket for anything.”

“Nobody’s ever seen them eat, either,” says the second one. “Except once. It was rice.”

“And during the day?”

Both brothers slowly turn their heads and look at the door, where the sun is shining in.

“Exactly,” they say.`,
	options: [{ t: 'Be on the boardwalk when the lamps go on', to: 'boys.walk' }, { t: 'Later. It’s a long night', to: 'town' }],
});
visit('santa-casper', 2, { when: (g) => live(g, 'boys') && !g.flags.boysHunt, t: 'Wait here until the lamps go on', to: 'boys.walk' });
scene('boys.walk', {
	title: 'The boardwalk, at night',
	enter: nightfall,
	text: (g) => `At night the boardwalk is a completely different place. There are lamps in every color, and a big wheel, and crowds of people strolling up and down next to a sea that isn’t there. The man with the saxophone is up on a stage made of barrels, oiled from top to bottom and playing his heart out. He still believes. You have to give him that.

Then the music gets a little thinner, and you hear the horses.

There are four of them, and they ride straight through the crowd, slowly, and the crowd opens up for them without even noticing that it’s doing it. The one in front has white hair that goes straight up, and an earring, and the smile of somebody who’s already been told how this ends.

“You’re new,” says David. That’s his name, and he says it like he’s giving you a present. “You’ve been asking about us.”

“All those people on the posters,” you say.

“People leave,” says David. “It’s a boring town.” He looks at ${name(g)}, and then at you, and he does it for a little too long. “We have a place,” he says. “Out past the end of the rails. There’s food. Or are you afraid of the dark?”

One of the others laughs. It sounds like something falling down a well.`,
	options: [
		{ t: 'Ride with them. You want to see the place', to: 'boys.ride' },
		{ t: 'Follow them in secret', roll: ['dexterity', 14], to: 'boys.follow', no: 'boys.seen' },
		{ t: 'Fight them, here, in front of everybody', fight: 'boys', to: 'boys.won', ran: 'boys.ran' },
	],
});
scene('boys.ran', { title: 'The boardwalk', text: 'You run until the lamps are just little dots behind you, and nobody comes after you. You can hear them laughing back there. They have all the time in the world, and that’s exactly the problem.', options: back });
scene('boys.seen', { title: 'Past the end of the rails', enter: (g) => hurt(g, 20), text: '“Everybody tries it like that,” says a voice above you.\n\nYou look up. He’s standing on the branch of a dead tree, the wrong way around, head down, and his coat isn’t hanging the way coats are supposed to hang. That’s about as far as you get with that thought, because then something throws you off the hill.\n\nWhen you get up again, David is holding out a hand to you. “You could’ve just said yes,” he says.', options: [{ t: 'Take the hand', to: 'boys.ride' }] });
scene('boys.follow', {
	title: 'Past the end of the rails',
	enter: (g) => (g.flags.boysSecret = true),
	text: `You walk in the tracks of their horses, so that there’s nothing to hear.

The rails run out onto a bridge, and halfway across, the planks just stop, and only the rails go on. The four of them are hanging underneath it by their hands, laughing, while the night train comes in right over their heads, and then, one after the other, they let go.

You count. You wait for the sound. There is no sound.

And then you see them, way down below, strolling through the fog toward a hole in the cliff.`,
	options: [{ t: 'Climb down after them', to: 'boys.cave' }],
});
scene('boys.ride', {
	title: 'Past the end of the rails',
	text: (g) => `You ride like you’ve never ridden before. There’s fog everywhere, and the others are only voices in it, left and right of you, yelling your name. The ground turns into planks. Then the planks stop, and only the rails go on.

You stop just in time. The front feet of the horse they lent you are standing on the very last board, and beyond it there are two rails and a great deal of air.

“How far are you willing to go, ${g.hero.name}?” asks David. He climbs over the side and hangs from the beam by his hands, and the others do the same, as if this were a perfectly normal way to spend an evening. The rails start to hum. There’s a train coming.

“Now you,” he says.`,
	options: [
		{ t: 'Hang there with them', roll: ['strength', 13], to: 'boys.hang', no: 'boys.fell' },
		{ t: '“No, thank you. I have a normal amount of friends”', to: 'boys.nope' },
	],
});
scene('boys.hang', { title: 'Under the bridge', enter: (g) => (g.flags.boysRespect = true), text: 'The train goes right over your fingers, and everything shakes: the beam, the stars, your teeth. One of them lets go and disappears into the fog. Then the next one. They laugh the whole way down, and you never hear them land.\n\nIn the end it’s just you and David.\n\n“You see?” he says. “It doesn’t hurt. Nothing does, afterwards.” And he lets go.\n\nYou climb back up on your own two arms, like an idiot, like a living person. Then you take the path.', options: [{ t: 'Down to the cave', to: 'boys.cave' }] });
scene('boys.fell', { title: 'Under the bridge', enter: (g) => hurt(g, 40), text: 'You hang there for as long as you possibly can, and that turns out to be four seconds.\n\nThe fog is softer than you’d feared. The ground isn’t. When you open your eyes, there are four faces looking down at you.\n\n“That one made a SOUND,” says one of them, amazed. “Did you hear that? They make a sound.”', options: [{ t: 'Let them pull you into the cave', to: 'boys.cave' }] });
scene('boys.nope', { title: 'Under the bridge', text: 'David looks up at you from below, and for a moment something in his face gets a little bit tired, and a whole lot older.\n\n“Nobody ever says that,” he says. “I should’ve said that.” Then he lets go, and he falls into the fog without a sound.\n\nYou take the path.', options: [{ t: 'Down to the cave', to: 'boys.cave' }] });
scene('boys.cave', {
	title: 'The sunken hotel',
	text: (g) => `This used to be the finest hotel in the desert, until one day the ground opened up and the whole thing went down, lamps, fountain, guests and all. The lobby is a cave now. They’ve done it up with candles and carpets, and there’s a poster of a singer with his shirt open.

They also have food. It comes in little white boxes.

${g.flags.boysSecret ? '“You could’ve just ridden with us,” says David, without even turning around. “' : '“'}Rice?” ${g.flags.boysSecret ? 'He' : 'says David, and'} hands you one. You eat. It’s good.

“How are the maggots?” asks David.

You look down, and the rice looks back at you, and it’s moving. ${name(g)} spits across half the lobby. Everybody laughs, and when you look again, it’s rice. It was rice the whole time.

“Sorry,” says David. “No hard feelings.” He holds out a bottle. It’s old and covered with stones, and whatever’s in it is dark red and moves too slowly, and you notice that nobody’s laughing anymore. Over in the corner there’s a girl with a little boy on her knees. She looks at you and shakes her head, so slightly that it’s almost nothing.

“Drink,” says David. “Be one of us.”`,
	options: [
		{ t: 'Drink', to: 'boys.drink' },
		{ t: 'Pretend to drink', roll: ['charm', 13], to: 'boys.pretend', no: 'boys.caught' },
		{ t: 'Spill it, by accident, on purpose', to: 'boys.caught' },
		{ t: 'Play the poster’s song. You know every word', when: (g) => bard(g), to: 'boys.song' },
	],
});
scene('boys.drink', {
	title: 'The sunken hotel',
	enter: (g) => {
		g.flags.halfvamp = true;
		g.hero.stats.speed += 1;
		note(g, 'You’re half a vampire. Speed +1. The sun itches.', 'big');
	},
	text: 'It’s not wine. You know that before it’s even all the way down.\n\nThe candles get longer. All four of them are saying your name, over and over, like a song, and now the singer on the wall is saying it too. You feel wonderful. You feel like you could walk right up the wall, and then you notice that you’re already standing on it.\n\nBy the time you come back to yourself, it’s almost morning, and they’re gone. Only the girl is still there. Her name is Star, and she’d like you to know that none of this was her idea.',
	options: [{ t: 'Talk to her', to: 'boys.star' }],
});
scene('boys.pretend', { title: 'The sunken hotel', text: 'You lift the bottle, you move your throat, you wipe your mouth, and you even throw in a little shiver at the end. It’s the best acting you’ve ever done, and you can never tell anybody about it.\n\nAll four of them say your name, over and over, while you sway and then collapse, quite elegantly, onto a carpet. After a while they get bored and go hunting.\n\n“You can get up,” says the girl. “They’re gone. You were very good. I would’ve done the eyes differently.”', options: [{ t: 'Talk to her', to: 'boys.star' }] });
scene('boys.caught', { title: 'The sunken hotel', text: 'The bottle breaks on the floor, and the carpet drinks it.\n\n“That,” says David sadly, “was four hundred years old.” And then his face changes. It doesn’t change much. It just stops pretending.', options: [{ t: 'Fight', fight: 'boys', to: 'boys.won', ran: 'boys.ran' }] });
scene('boys.song', { title: 'The sunken hotel', text: 'You sing it to the poster, and the poster has never looked better. People are strange, you sing, when you’re a stranger.\n\nDavid sits down on the edge of the fountain, and the other three put their heads on each other’s shoulders, and by the last verse all four of them are fast asleep, hanging upside down from the lamp like coats.\n\n“Nobody’s ever gotten them to go to bed,” whispers the girl.', options: [{ t: 'Talk to her', to: 'boys.star' }] });
scene('boys.star', {
	title: 'Star',
	enter: (g) => (g.flags.star = true),
	text: `“I’m only half,” she says. “So is he.” The little boy is asleep, with a wooden horse in his fist. “As long as you haven’t killed anybody, you’re half. It hurts every night. You get really good at counting to a hundred.”

“And the others?”

“The others gave in, and killed somebody. Now they’re whole vampires.” She pulls the blanket up over the boy. “But David didn’t start this. He’s not old enough. He talks like he is, but he’s from Kapa. He used to sell towels.” She looks over at the way out, where it’s slowly getting gray. “There’s somebody he goes to, and when he comes back, his boots are clean. He called him FATHER once, and then he laughed about it for so long that I knew it was true.”

“Who is it?”

“I’ve never seen him. But he smells like soap,” says Star. “And little mints. Like a pillow.”`,
	options: [{ t: 'Ask her to wait here, and go back to town', to: 'boys.think' }],
});
scene('boys.won', {
	title: 'Four coats',
	text: (g) => `There were four of them, and now there are four coats. One of them yelled. One of them exploded. One went quietly.

David is lying across a broken chair, and he looks sixteen.

“You think it’s over,” he says. “He’ll just make new ones. He always wanted a big family.” He laughs, and it hurts him. “He puts a mint on your pillow, you know? Every night. He smells like soap. He even cleans our boots. He’s really very...”

And then there’s only the earring.

Somebody comes out of the dark behind you: a girl, leading a little boy by the hand. “We’re still half vampires,” she says. “If David had been the one who started all this, we’d be people again by now. So it wasn’t him. There’s another one. There’s the real one.”${!several(g) && name(g) === 'Sarah' ? '\n\n“There’s always a real one,” says Dame Sarah.' : ''}`,
	options: [{ t: 'A mint on the pillow. Think', to: 'boys.think' }],
	enter: (g) => (g.flags.boysDead = true),
});
scene('boys.think', {
	title: 'Santa Casper, in the morning',
	enter: (g) => ((g.flags.boysHunt = true), pass(g, 12)),
	text: (g) => `You come back into town with the sun behind you.${g.flags.halfvamp ? ' It itches. You go from shadow to shadow, pretending to be really interested in walls.' : ''}

The town looks the way it always does. The saxophone man is asleep on his boardwalk, and the Frog brothers are putting up a new poster. The mayor is standing in front of the town hall in an enormous hat, in the shade, waving at people. There’s the store with the seismograph, and there’s the hotel, where you can check out any time you like.

“So,” says ${name(g)}. “Soap. Mints. Likes families. And everybody lets him in.”

“No,” you say slowly. “It’s the other way around. Everybody goes in to HIM.”

Somebody in this town is the head vampire, and you’re only going to get one try before he knows that you know.`,
	options: [
		{ t: 'It’s the mayor. That hat!', to: 'boys.mayor' },
		{ t: 'It’s the owner of the hotel', to: 'boys.hotel' },
		{ t: 'It’s the man with the saxophone', to: 'boys.sax' },
		{ t: 'Prepare first, with the Frog brothers', to: 'boys.arm', when: (g) => !g.flags.boysArmed },
	],
});
visit('santa-casper', 4, { when: (g) => live(g, 'boys') && g.flags.boysHunt, t: 'Confront the owner. He’s the head vampire', to: 'boys.hotel' });
visit('santa-casper', 3, { when: (g) => live(g, 'boys') && g.flags.boysHunt && !g.flags.boysArmed, t: 'Prepare for a vampire', to: 'boys.arm' });
for (const s of [3, 4]) visit('santa-casper', s, { when: tooLate('boys'), t: 'Ask what has happened here', to: 'boys.late' });
scene('boys.late', {
	title: 'Santa Casper',
	enter: (g) => {
		g.flags.maxgone = true;
		g.flags.halfvamp = false;
		lose(g, 'boys');
	},
	text: `The Frog brothers have three broken arms between the two of them.

“It was Max,” says the first one. “The owner of the hotel. He was the head vampire. We went in by ourselves.”

“We waited for you,” says the second one. “And then we stopped waiting.”

They got him, in the end, with a bathtub full of garlic. But when they opened the rooms upstairs, there was nobody left in them to save. Only the shoes were still there, in neat pairs, in front of every door.

They’ve started to take down the posters. It’s slow, with only one good arm.`,
	options: back,
});
scene('boys.arm', { title: 'The Frog Brothers’ Comics', enter: (g) => ((g.flags.boysArmed = true), pass(g, 2)), text: '“FINALLY,” say the brothers.\n\nThey’ve been waiting for this day since they were nine. Under the counter there’s a chest, and in the chest there are two water pistols that they filled up at the church, a string of garlic as long as a grown man, and a bathtub that neither of them can lift.\n\n“We’re coming with you,” says the first brother.\n\n“You’re fourteen,” you say.\n\n“Fighting them since eleven,” says the second one. “We’ve never actually MET one. But we have the theory.”', options: (g) => (g.seen['boys.hotel'] ? [{ t: 'Back to the hotel. You know who it is now', to: 'boys.hotel' }] : [{ t: 'Think again about who it is', to: 'boys.think2' }]) });
scene('boys.think2', { title: 'Santa Casper', text: 'Soap. Mints. Clean boots. Somebody who always wanted a big family, and who never needs to be invited anywhere, because everybody comes to him.', options: [{ t: 'The mayor', to: 'boys.mayor' }, { t: 'The owner of the hotel', to: 'boys.hotel' }, { t: 'The man with the saxophone', to: 'boys.sax' }] });
scene('boys.mayor', { title: 'The town hall', enter: (g) => gold(g, -25), text: 'You throw a glass of holy water into the mayor’s face.\n\nThere’s a pause, in which absolutely nothing smokes.\n\n“I have very sensitive skin,” says the mayor, dripping. “That’s what the hat is for.” She fines you twenty-five gold. Then she looks around, leans in close, and says very quietly, without moving her lips:\n\n“You’re close, though. I gave him the license. He was so polite. I’ve wanted to tell somebody for years, but every time I open my mouth, I hear myself recommending his BREAKFAST.”', options: [{ t: 'The hotel', to: 'boys.hotel' }] });
scene('boys.sax', { title: 'The boardwalk', text: 'You hold up a cross in front of the saxophone man. He looks at it, and he looks at you, and then he takes it in both of his enormous hands and kisses it, with tears in his eyes.\n\n“I still believe,” he says.\n\nThen he plays, just for you, for forty minutes. He’s not a vampire. He may be the only person in this town who’s exactly what he looks like.\n\nWhen he finally puts the instrument down, he nods across the street, at the hotel. “He doesn’t like the high notes,” says the man. “Closes the windows. All of them. Even in summer.”', options: [{ t: 'The hotel', to: 'boys.hotel' }], enter: (g) => ((g.flags.saxhint = true), health(g, 20)) });
scene('boys.hotel', {
	title: 'Hotel Desert California',
	enter: (g) => stop(g, 'boys'),
	text: (g) => `He’s standing behind the desk, like he always is, a soft man in a soft jacket, with glasses. Next to the bell there’s a bowl of mints.

“Checking out?” asks Max. That’s what it says on his little sign, anyway. MAX. HOW CAN I MAKE YOU STAY?

“Everybody on those posters checked in here,” you say. “I’ve looked at your book. None of them ever left.”

Max takes off his glasses and cleans them, and then he doesn’t put them back on. He doesn’t need them.

“It’s such a lonely business,” he says. “They come for one night. You learn their names, and how they like their eggs, and then in the morning they GO.” He closes the book. “All I ever wanted was a family. Boys need a mother, you know? I thought of the mayor. I thought of you.” ${g.flags.halfvamp ? 'He smiles at you, and you can feel it in your teeth. “You’ve already had a glass with my David. You’re practically family.”' : 'He smiles, and there’s too much of it.'}

Behind you, all by itself, the front door locks.

“You can check out any time you like,” says Max.`,
	options: [
		{ t: 'Fight', fight: 'maxhotel', edge: (g) => ({ ...(g.flags.boysArmed && { health: 0.75 }), ...(g.flags.halfvamp && { surprised: true }) }), to: 'boys.end', ran: 'boys.window' },
		{ t: 'Open the curtains', when: (g) => !night(g), roll: ['speed', 15], to: 'boys.sun', no: 'boys.curtain' },
		{ t: 'Give him one star, out loud, in front of the other guests', roll: ['charm', 16], to: 'boys.star1', no: 'boys.badreview' },
	],
});
scene('boys.window', { title: 'Santa Casper', text: 'You leave through a window, and you take the frame with you. Behind you somebody politely turns the sign on the door to VACANCY.', options: back });
scene('boys.badreview', { title: 'Hotel Desert California', enter: (g) => hurt(g, 25), text: '“One st—” you begin, and your voice cracks.\n\n“We value your feedback,” says Max, and then you’re lying on the other side of the lobby, in what used to be the breakfast buffet.', options: [{ t: 'Get up, and fight', fight: 'maxhotel', edge: (g) => (g.flags.boysArmed ? { health: 0.75 } : {}), to: 'boys.end', ran: 'boys.window' }] });
scene('boys.curtain', { title: 'Hotel Desert California', enter: (g) => hurt(g, 25), text: '“Please don’t touch that,” says Max, and somehow he’s already standing right next to you, and then you’re lying on the other side of the lobby, in what used to be the breakfast buffet.', options: [{ t: 'Get up, and fight', fight: 'maxhotel', edge: (g) => (g.flags.boysArmed ? { health: 0.75 } : {}), to: 'boys.end', ran: 'boys.window' }] });
scene('boys.sun', { title: 'Hotel Desert California', text: 'You don’t go for him. You go for the curtain.\n\nNobody’s opened it in sixty years, and it doesn’t see why anybody should start now. You hang on to it with your whole weight, and he’s already in the air, with his mouth wide open, when the rail comes off the wall.\n\nIt’s a bright day in the desert, and all the sun there is comes into that lobby at once.\n\n“Oh,” says Max. He stands there in the middle of it and looks at his hands. “I’d forgotten what color this carpet is.”', options: [{ t: 'Wait until it’s over', to: 'boys.end' }] });
scene('boys.star1', { title: 'Hotel Desert California', text: '“ONE STAR,” you say.\n\nIt gets very quiet. A family with suitcases stops on the stairs.\n\n“The towels are thin,” you say. “The eggs were cold. The man at the desk is DEAD.”\n\n“The towels,” whispers Max, “are EGYPTIAN.”\n\n“I wouldn’t come back,” you say. “I wouldn’t recommend it to a friend.” He’s getting smaller and grayer with every word, and there’s a wind coming from somewhere, but you’re not done yet. “And there was,” you say, “a hair. In the sink.”\n\nIt’s the last thing he ever hears.', options: [{ t: 'Leave a review', to: 'boys.end' }] });
scene('boys.end', {
	title: 'Checking out',
	enter: (g) => {
		g.flags.maxgone = true;
		g.flags.halfvamp = false;
		reward(g, 'boys', 240);
		give(g, 'elixir');
		finish(g, 'boys');
	},
	text: (g) => `All that’s left of him is a jacket, a little sign, and a truly remarkable amount of dust. Upstairs the doors start to open, one after the other, and people come out in their socks, blinking. They’d like to know what day it is, and whether breakfast is still on.

Two of the people on the posters aren’t with them. That evening you read their names out loud on the boardwalk, and everybody takes off their hats.

A girl is sitting in the sun with a little boy. She has her sleeves rolled up, and she’s getting a sunburn, and nothing in the world could get her to go inside.${g.flags.boysDead ? '' : ' Next to her, in a towel, sits a boy with white hair, who used to sell them. He doesn’t say anything. He’s holding his face up to the light with his eyes closed, and he’s crying, or maybe it’s only very bright.'}

The Frog brothers shake your hand. They do it for a long time, and very hard.

“One thing about living in Santa Casper I never could stand,” says an old man who’s been sitting on his porch the entire time. “All the damn vampires.”

You look at him.

“Well,” he says, “nobody ASKED.”`,
	options: back,
});

// ================================================================ the captain's shark

visit('zissou', 1, { when: (g) => !g.quests.shark, t: 'Offer your help with the shark', to: 'shark.steve' });
scene('shark.steve', {
	title: 'The Belafonte',
	enter: (g) => begin(g, 'shark'),
	text: (g) => `Captain Steve gives you the tour of the ship, and he does it as if somebody were painting him the whole time. Here’s the sauna. Here’s the kitchen, which has some of the best equipment in the north. Here’s the laboratory, and nobody knows what goes on in there. The crew is lined up in red hats and light blue suits, not smiling.

“This was Esteban’s bunk,” says the captain.

It’s made up. There’s a flower on it.

“It was eleven meters long,” he says. “With spots. It glowed. Nobody believes me. They say there’s no such fish. My wife says it. The bank says it.” He takes off his hat and looks into it. “I’m going to find it, and I’m going to destroy it. I don’t know how yet. Possibly with dynamite.”

“And we need somebody,” says the cook, “because the last six people went home.”

${name(g)} looks the ship over. A piece of it falls into the harbor.

“This is going to be a hard one,” says the captain. “Not everybody’s going to come back. But there are hats.”`,
	options: [
		{ t: 'Take the hat', to: 'shark.crew', do: (g) => (g.flags.beanie = true) },
		{ t: 'Ask him what Esteban was like', to: 'shark.esteban' },
		{ t: 'Not today', to: 'town' },
	],
});
visit('zissou', 1, { when: (g) => g.quests.shark === 'open', t: 'Go to sea with the captain', to: (g) => (g.seen['shark.free'] ? 'shark.down' : g.seen['shark.taken'] ? 'shark.free' : 'shark.crew') });
scene('shark.esteban', { title: 'The Belafonte', enter: (g) => (g.flags.esteban = true), text: 'He sits down on the bunk, next to the flower.\n\n“He was the chief diver,” says the captain. “He was afraid of birds. He could hold his breath for four minutes, and he always talked for the four minutes before that.” He almost smiles. “We were at sixty meters. I was looking for the good camera. He said: look at that, Steve. He sounded so happy. I said: in a minute.”\n\nHe puts the hat back on.\n\n“In a minute,” says the captain. “That’s what I said.”', options: [{ t: 'Take the hat', to: 'shark.crew', do: (g) => (g.flags.beanie = true) }] });
scene('shark.crew', {
	title: 'At sea',
	enter: (g) => (stop(g, 'shark'), pass(g, 14)),
	text: `The north sea is gray, and it’s in a mood. The ship climbs up a hill of water, thinks about it for a second, and goes down the other side.

At night the man with the guitar sits up on the lookout and sings about changes, in Portuguese, and everybody stops whatever they’re doing to listen. The captain is standing at the rail with a small glass in his hand. He’s been standing there for two hours.

You’re just trying to get some sleep when a boy in a brand-new uniform sits down on the end of your bunk. His name is Ned, and he used to drive a mail carriage in the east.

“I think he might be my father,” says Ned. “My mother told me before she died. I wrote to him when I was eleven, and he wrote back.” He has the letter with him. He always has it with him. It says: DEAR NED. THANK YOU FOR YOUR LETTER. THE ANSWER IS: SQUID.

“Should I tell him?” asks Ned.`,
	options: [
		{ t: '“Tell him. Tonight”', to: 'shark.told', do: (g) => (g.flags.ned = 'told') },
		{ t: '“Wait until after the shark”', to: 'shark.wait', do: (g) => (g.flags.ned = 'wait') },
		{ t: '“Tell him in a letter. It worked the first time”', to: 'shark.told', do: (g) => (g.flags.ned = 'told') },
	],
});
scene('shark.told', { title: 'At sea', text: 'You watch them through the window. The boy is standing there, and the captain isn’t moving. Then he turns around and walks to the other end of the ship, as far away as you can get on a ship, and he lights a cigarette and just stands there.\n\nAfter a long time he comes back.\n\n“I hate fathers,” says the captain, “and I never wanted to be one.” He looks at the boy’s hat, and then he pulls it straight. “You wear it too high,” he says. “Here. Like that.”\n\nNeither of them says anything else that night. But in the morning there are two people standing at the rail.', options: [{ t: 'Somebody yells from the lookout', to: 'shark.pirates' }] });
scene('shark.wait', { title: 'At sea', text: '“After the shark,” says Ned. “Yeah. That’s good. There’s time.” He folds up the letter, very carefully, along the old lines.\n\nIt’s a perfectly sensible thing to say to somebody. You’ll remember that you said it.', options: [{ t: 'Somebody yells from the lookout', to: 'shark.pirates' }] });
scene('shark.pirates', {
	title: 'Unprotected waters',
	text: (g) => `“Captain,” says the cook, “I’ve been looking at the map again. This is the place where we said we wouldn’t go.”

“We’re saving a day,” says the captain.

A boat with no name on it comes out of the fog, and then another one. Ropes come flying over the rail, and a dozen men in rags and very good boots climb on board. They tie up the crew. They tie up the guitar. They take the strongbox, the coffee machine, and the captain’s favorite chair.

“These are pirates,” says ${name(g)}.

“We don’t have insurance for pirates,” says the captain. He’s sitting on the floor in a blue bathrobe with his hands tied behind his back. He looks at the men, and he looks at Ned, who has a knife at his neck, and something in his face that’s been asleep for a year wakes up.

“Don’t worry about me,” he tells you quietly. “I’m about to do something stupid.”`,
	options: [
		{ t: 'Do it with him', fight: 'pirates', edge: { first: true }, to: 'shark.free', ran: 'shark.taken' },
		{ t: 'Cut the ropes first, and quietly', roll: ['dexterity', 14], to: 'shark.ropes', no: 'shark.noropes' },
		{ t: 'Explain to the pirates what is swimming under the ship', roll: ['charm', 15], to: 'shark.scare', no: 'shark.nofish' },
	],
});
scene('shark.noropes', { title: 'Unprotected waters', enter: (g) => hurt(g, 20), text: 'One of them notices. One of them always notices. You get the wooden end of a spear for your troubles, and then the captain gets up, in his bathrobe, and screams.', options: [{ t: 'Fight', fight: 'pirates', to: 'shark.free', ran: 'shark.taken' }] });
scene('shark.nofish', { title: 'Unprotected waters', enter: (g) => hurt(g, 20), text: '“A fish,” says the pirate captain. “With LIGHTS.” They laugh for quite a while.\n\nYou get the wooden end of a spear for your troubles, and then your own captain gets up, in his bathrobe, and screams.', options: [{ t: 'Fight', fight: 'pirates', to: 'shark.free', ran: 'shark.taken' }] });
scene('shark.ropes', { title: 'Unprotected waters', text: 'One knot. Two knots. The cook, the lookout, the woman with the maps. Nobody moves a muscle. The pirates are busy arguing about the coffee machine, because none of them can figure out which end the coffee comes out of.\n\nThen fourteen people in red hats stand up at the same time, without a word.\n\nIt’s over in a minute. It’s also the first thing this crew has ever done together, and afterwards they all look at each other and get a little shy about it.', options: [{ t: 'Throw the pirates a rope. You’re not monsters', to: 'shark.free' }] });
scene('shark.scare', { title: 'Unprotected waters', text: '“Eleven meters,” you say. “With spots. It glows. It’s already eaten one man from this ship, and it’s been following us around ever since, and do you know why? It liked him.”\n\n“There’s no such fish,” says the pirate captain.\n\nAnd right then something swims by under the ship. It takes quite a while to swim by. A soft yellow light moves over all of their faces from below, from left to right, and nobody says a thing.\n\nThey leave the coffee machine, the chair, and the strongbox. They also leave one of their boats.', options: [{ t: 'Wave', to: 'shark.free' }] });
scene('shark.taken', { title: 'Port Zissou', enter: (g) => (gold(g, -40), pass(g, 24)), text: 'They put you in a small boat with a small bag of rice and let you go, and it takes you a whole day to row back.\n\nThe Belafonte comes in the next morning. “We got them,” says the captain, still in his bathrobe, and that’s all the explanation you’re getting. “So are you coming, or not?”', options: back });
scene('shark.free', {
	title: 'At sea',
	enter: (g) => gold(g, 70),
	text: (g) => `${g.seen['shark.scare'] ? '“Did you SEE that?” asks the captain. He’s hanging over the rail, still in his bathrobe, and he hasn’t' : `${g.seen['shark.taken'] ? '“You should’ve seen me,” says' : '“Did you see me?” asks'} the captain. He has a cut over one eye, and he hasn’t`} looked this alive since you met him. “Did anybody film that?” Nobody knows what he’s talking about.

In the strongbox, right next to the bank’s money, there’s a little machine with a needle, and the needle is moving.

“That’s the thing Esteban made,” says the woman with the maps. “For the fish. He put a dart into it before it...” She stops. “It’s been working the whole time. We had it in the box.”

The needle is pointing straight down.

${g.flags.ned === 'wait' ? '“I’ll take the small balloon and have a look from above,” says Ned. The balloon is as old as the ship. The rope is older. You hear it a little later: a sound like somebody closing a book.\n\nIt takes them ten minutes to pull him out of the water. The letter is in his pocket, and you can still read it. The captain sits down next to him on the wet planks. “He wore it too high,” he says, and he takes the red hat, and pulls it straight.\n\nHe was his son. Nobody says it out loud, but everybody on this ship knows.' : '“I’ll take the small balloon and have a look from above,” says Ned. The captain looks at the balloon. He looks at the rope.\n\n“No,” he says. “You’re coming with me. I’d like you to see it.”\n\nHe says it as if it were nothing. Behind him the rope of the balloon breaks, all by itself, with a sound like somebody closing a book, and the empty balloon goes up, and up, and is gone. Everybody watches the spot where it was for a while.'}`,
	options: [{ t: 'Get into the diving bell', to: 'shark.down' }],
});
scene('shark.down', {
	title: 'Sixty meters down',
	text: (g) => `The bell is yellow, and it was built for six. There are eleven of you in it, and somebody is sitting on your foot. The captain has a stick of dynamite on his knees, and he’s holding it like a flower.

Outside it gets green, and then blue, and then it’s not really any color anymore. Little things with lights drift by. A crab with stripes looks in on you and isn’t impressed.

“Now,” says the woman with the maps, and she turns off the lamp.

At first there’s nothing. Then the dark gets a little less dark in one place, and a light comes up out of it, yellow and warm, and it has spots, and it goes on, and on. The whole bell hums, so low that you feel it in your ribs. It’s the most beautiful thing you’ve ever seen, and it has about four hundred teeth.

It turns. One eye, as big as a plate, goes past the window. It stops.

The captain has the match in his hand.

“I wonder,” he says, “if it remembers me.”

It’s very quiet. ${g.flags.esteban ? 'You think of a man who was afraid of birds. LOOK AT THAT, STEVE.' : 'He’s not crying. His face is just wet.'}`,
	options: [
		{ t: 'Put your hand on his shoulder', to: 'shark.let' },
		{ t: '“Light it, captain”', to: 'shark.fight' },
		{ t: 'Say what Esteban said', when: (g) => g.flags.esteban, to: 'shark.look' },
		{ t: 'Sing for it, very low', when: (g) => bard(g), to: 'shark.sing' },
	],
});
scene('shark.let', { title: 'Sixty meters down', text: 'You put your hand on his shoulder. Then the cook does it too, and the woman with the maps, and the man with the guitar, until there are eleven people in a yellow ball at the bottom of the sea, all holding on to the same man.\n\nHe blows out the match.\n\n“It really is a beautiful fish,” says the captain. “I don’t think I could do it. Also, we’re out of dynamite. This is a candle. I grabbed the wrong one.”\n\nEverybody looks at the candle. Somebody starts to laugh, and it might be him.', options: [{ t: 'Watch it until the air runs out', to: 'shark.end' }], enter: (g) => (g.flags.shark = 'free') });
scene('shark.look', { title: 'Sixty meters down', text: '“Look at that, Steve,” you say.\n\nHe doesn’t turn around. He keeps very still, and the light moves over his face, and over it, and over it, all of those spots.\n\n“Yes,” says the captain finally. “I’m looking.” He lets the match go out. “I’m looking, Esteban. It took me a minute.”\n\nThe shark stays for as long as you have air. It doesn’t do anything. It just lets itself be looked at.', options: [{ t: 'Go up', to: 'shark.end' }], enter: (g) => (g.flags.shark = 'free') });
scene('shark.sing', { title: 'Sixty meters down', text: 'You sing so low that it’s not really a sound anymore. It’s more of a feeling in the seat.\n\nThe shark puts its nose up against the glass, and eleven people stop breathing. Then it hums back, the same note, and then a second one below it, and it’s a harmony, and it’s PERFECT, and you know that you’re going to spend the rest of your life trying to find somebody else who can do that.\n\nThe captain puts the match away. “Did you see that?” he whispers. “It just wanted somebody to sing with. All this time.”', options: [{ t: 'Go up', to: 'shark.end' }], enter: (g) => (g.flags.shark = 'free') });
scene('shark.fight', { title: 'Sixty meters down', text: 'He lights it.\n\nThat tiny flame is the brightest thing for a hundred kilometers in any direction. The eye outside gets very narrow. “I think,” says the cook, “that it remembers you.”\n\nThe first hit flips the bell upside down.', options: [{ t: 'Out of the bell, and at it', fight: 'jaguar', to: 'shark.dead', ran: 'shark.up' }] });
scene('shark.up', { title: 'At sea', text: 'You come up in a storm of bubbles, all eleven of you, hanging on to one chair. Down below the light gets smaller, and turns, and waits.\n\n“Again,” says the captain through blue lips. “Tomorrow.” But he doesn’t look down.', options: back });
scene('shark.dead', { title: 'Sixty meters down', enter: (g) => ((g.flags.shark = 'dead'), give(g, 'growler')), text: 'It takes a long time to go out. It goes spot by spot, from the tail to the head, like a town where people are going to bed. Then it’s just dark, and you’re holding on to something very large and very still.\n\nNobody in the bell says anything.\n\n“Well,” says the captain. He looks at his hands. “That’s that.” He waits for a moment, as if there ought to be something else. “I thought,” he says, “that he’d feel closer.”', options: [{ t: 'Go up', to: 'shark.end' }] });
scene('shark.end', {
	title: 'Port Zissou',
	enter: (g) => {
		pass(g, 14);
		reward(g, 'shark', 200);
		give(g, 'soda', 2);
		if (g.flags.shark === 'free') {
			g.hero.stats.constitution += 1;
			note(g, 'You can hold your breath for four minutes. Constitution +1.', 'good');
			full(g);
		}
		finish(g, 'shark');
	},
	text: (g) => `The whole town is standing on the pier, because somebody must have told them. ${g.flags.shark === 'free' ? '“Did you get it?” they yell.\n\n“There’s no such fish,” says Captain Steve.\n\nHe comes down the plank with ' + (g.flags.ned === 'told' ? 'his hand on Ned’s shoulder' : 'a red hat in his hand, and it isn’t his') + '. There’s a small girl standing in the way, holding up a drawing for him. It has eleven meters, and spots, in yellow. He goes down on one knee and looks at it for a long time.\n\n“The tail’s longer,” he tells her. “But you got the eyes right.”' : 'They’ve hung up flags. The captain walks between them with his collar up. There’s a small girl standing in the way, holding a drawing of a fish with yellow spots.\n\n“Did you see it?” she asks.\n\n“Yes,” says Captain Steve. He steps around her. “You would’ve liked it.”'}

That evening the man with the guitar is back up on the lookout, playing the one about the starman, and you still don’t understand a single word of it. Next to you the captain is moving his lips.

“What’s it about?” you ask.

“I have no idea,” he says. “I think he makes it up.”${g.flags.shark === 'free' ? '\n\nFar out, just for a second, there’s a yellow light under the water.' : ''}

This was an adventure.`,
	options: back,
});

// ================================================================ the Tallest Stump

visit('endor', 3, { when: (g) => !g.quests.trees, t: 'Ask why everybody has an axe on his knees', to: 'trees.inn', look: 'Nobody’s singing tonight. They’re all sitting with their backs to the wall and their axes on their knees, staring at the window. It’s boarded up. From the inside.' });
scene('trees.inn', {
	title: 'The Lumberjack Inn',
	enter: (g) => begin(g, 'trees'),
	text: (g) => `“It’s the forest,” says the foreman. He has shoulders like a wardrobe, and he’s whispering. “It’s started hitting back.”

First the axes went missing. Then the lunches. And then, last Wednesday, a log that nobody had cut came rolling down the hill and went straight through the groceries.

“We’re okay,” says the foreman. “We always were. One tree, one new tree, that was the rule. My grandfather planted half of this. But then the west started burning, and everybody needed planks, and this man showed up in a green suit, with a contract.” He hands you a piece of paper with a smiling tree on it. ONCE-LER & SONS. EVERYBODY NEEDS A THNEED.

“What’s a thneed?” asks ${name(g)}.

“We’ve cut nine hundred trees for it,” says the foreman, “and we don’t KNOW.” He looks at the window. “He’s got a machine now. Doesn’t need us anymore. Tomorrow it’s going up to the old wood, where the Tallest Stump is. Six days, he says, and it’ll all be gone. And whatever lives up there thinks...” Something outside scratches its way slowly along the wall, and all the axes go up at once. “It thinks that it’s US.”`,
	options: [{ t: 'Go out, and see what is scratching', to: 'trees.out' }, { t: 'Look for the man in the green suit', to: 'trees.suit' }],
});
visit('endor', 3, { when: (g) => live(g, 'trees') && !g.flags.treesUp, t: 'Go into the forest', to: 'trees.out' });
visit('endor', 3, { when: tooLate('trees'), t: 'Ask what happened to the old wood', to: 'trees.late' });
scene('trees.late', { title: 'The Lumberjack Inn', enter: (g) => lose(g, 'trees'), text: 'The foreman points out of the window. The boards are gone from it, and so is everything that used to be behind it.\n\nThe machine took six days. The old wood is a brown hill now, covered with stumps, and in the middle of it lies a pile of pink things that nobody wants to buy. The man in the green suit has already moved on. There are other forests.\n\n“They fought for it, up there,” says the foreman. “We could hear them, at night. We thought about going up to help.” He looks into his mug. “We thought about it for six days.”', options: back });
scene('trees.suit', { title: 'The sawmill', enter: (g) => (g.flags.onceler = true), text: 'He’s standing on a box in front of the mill, and he’s so friendly that it takes you a while to notice that he isn’t listening to a word you say.\n\n“Growth!” says the man in the green suit. “Do you know what grows? BUSINESS grows. A tree just stands there!” He shows you a thneed. It’s pink, and it has too many holes. It’s a shirt, he says. It’s a sock, a glove, a hat, a curtain, a cover for your bicycle. You put it on, and it’s none of those things, and it itches. “Keep it,” says the man. “Everybody needs one.”\n\nBehind him, under a cloth the size of a house, something is breathing out steam.\n\n“And what’s that?” you ask.\n\n“That’s the Leveler,” says the man, as proud as any father. “It cuts, it saws, it packs. It doesn’t eat, it doesn’t sleep, and it doesn’t ask what a thneed is.”', options: [{ t: 'Go up to the old wood before it does', to: 'trees.out' }] });
scene('trees.out', {
	title: 'In the trees',
	enter: (g) => (stop(g, 'trees'), (g.flags.treesUp = true), pass(g, 5)),
	text: (g) => `It’s a small furry person in a hood, with a spear that has a very small point. It looks at you. It looks at ${name(g)}. Then it says “Yub yub”, sadly, takes ${name(g)} by one finger, and walks off into the forest.

So you follow them. The trees get thicker, and then older, and after a while they’re so old that they have faces, as long as you don’t look straight at them.

And then there’s the stump. It’s as wide as a market square. This used to be the tallest tree in the world, and what’s left of it is still wider than all the others are high. Everybody is sitting around it, and you had no idea that there were so many of them. The small furry people. Elves, looking down on them. Boars as big as wagons. Little white things that rattle their heads. And in the middle of the stump sits a short orange man with a mustache, and he’s furious.

“I SPEAK FOR THE TREES!” he yells at you. “And do you know what they SAY? You cannot IMAGINE the LANGUAGE!”

“They’ve come from the people with the axes,” says a girl with red paint on her face, from the back of a white wolf. She has a knife. “I say we start with them.”`,
	options: [
		{ t: 'Tell them about the machine', roll: ['charm', 13], to: 'trees.heard', no: 'trees.nobody' },
		{ t: 'Put your weapon down on the stump', to: 'trees.down' },
		{ t: 'Speak to them in Elvish. You’ve read a book', roll: ['intelligence', 14], to: 'trees.elvish', no: 'trees.elvish2' },
		{ t: 'Point at your companion. The small furry people seem to think that this is a god', to: 'trees.god' },
	],
});
scene('trees.heard', { title: 'The Tallest Stump', text: 'You tell them about the green suit, and the contract, and the thing under the cloth, and somewhere along the way the rattling stops, and the boars put their ears down.\n\n“So it’s not the lumberjacks,” says the girl slowly.\n\n“They sleep all night,” you say, “and they work all day. They’re OKAY.”', options: [{ t: 'What now?', to: 'trees.council' }] });
scene('trees.nobody', { title: 'The Tallest Stump', enter: (g) => hurt(g, 20), text: '“LIES!” yells the orange man, and somebody throws a pine cone, and then everybody throws a pine cone. It’s a forest. They have a lot of pine cones.\n\nWhen it stops, you’re still standing there, and that seems to make an impression.\n\n“This one didn’t run away,” says one of the boars. “They usually run away.”', options: [{ t: 'Say it again, slowly', to: 'trees.council' }] });
scene('trees.down', { title: 'The Tallest Stump', enter: (g) => (g.flags.treesTrust = true), text: 'You put it down. It’s so quiet that you can hear the small click it makes on the old wood.\n\nThe girl climbs off the wolf. She walks around you once, looks at your hands, and sniffs your hair. “Afraid,” she says, “and did it anyway.” It’s the friendliest thing she’s said to a human in ten years.', options: [{ t: 'Tell them about the machine', to: 'trees.council' }] });
scene('trees.elvish', { title: 'The Tallest Stump', enter: (g) => (g.flags.treesTrust = true), text: 'You say it slowly, with all of the little marks above the letters. It means: a star shines on the hour of our meeting.\n\nThe elves lean forward. “Oh, that ACCENT,” says one of them, absolutely delighted. “It’s awful. It’s like a dog walking on its hind legs. Do say something else!”', options: [{ t: 'Tell them about the machine', to: 'trees.council' }] });
scene('trees.elvish2', { title: 'The Tallest Stump', text: 'You say it slowly, with all of the little marks above the letters.\n\nThere’s a terrible silence.\n\n“You have just told my mother,” says an elf, “that she is a very good cheese.”\n\n“Well, she IS,” says another one thoughtfully, and somehow that breaks the ice.', options: [{ t: 'Tell them about the machine', to: 'trees.council' }] });
scene('trees.god', { title: 'The Tallest Stump', text: (g) => `Two hundred small furry people take one look at ${name(g)} and fall flat on their faces.

${name(g)} clears ${several(g) ? 'a' : ({ Sarah: 'her', Willow: 'her' }[name(g)] ?? 'his')} throat. “Er,” says the god. “Listen to my friend.”

As commandments go, it’s the shortest one they’ve ever had. They write it down.`, options: [{ t: 'Tell them about the machine', to: 'trees.council' }] });
scene('trees.council', {
	title: 'The council',
	text: (g) => `${g.seen['trees.council'] > 1 ? 'The council is still going on. You haven’t missed anything. The really old trees at the edge are still working on “good morning”.' : 'Then they hold a council, and it takes all night. The really old trees at the edge would like to say something, too, but by the time it’s getting light, they’ve only made it to “good morning”.'}

“We could wait,” say the elves. “In four hundred years there’ll be nothing left of him.”

“We could eat them all,” says ${g.flags.boar === 'saved' ? 'the biggest boar. He sounds a lot healthier, and it hasn’t changed his mind.' : g.flags.boar === 'lost' ? 'one of the smaller boars. Nobody looks at the empty place next to him.' : 'the biggest boar. There’s something wrong with him. A black worm of smoke is crawling over his side, and he hasn’t taken his eyes off you.'}

“Yub,” say the furry people. They have a plan, and they’ve even built a model, with little logs on strings. As far as you can tell, it works by hitting things from both sides at the same time.

“UNLESS,” says the orange man, and everybody turns around. He said it very quietly, and he looks a little surprised himself. “Unless somebody like YOU cares a whole awful lot,” he says to you. “I’ve been wanting to say that to somebody for years.”

Down in the valley a whistle blows, and birds fly up out of a hundred trees at once. It’s coming.${g.flags.onceler ? ' And you know what’s under the cloth.' : ''}`,
	options: [
		{ t: 'The plan with the logs', roll: ['intelligence', 13], to: 'trees.logs', no: 'trees.logs2' },
		{ t: 'Fetch the lumberjacks. They know wood', to: 'trees.jacks' },
		{ t: 'Stand in front of it yourself', to: 'trees.stand' },
		{ t: 'Look after the sick boar first', to: 'trees.boar', when: (g) => !g.flags.boar },
	],
});
scene('trees.boar', {
	title: 'The boar',
	enter: (g) => (g.flags.boar = true),
	text: 'He’s as big as a barn, and he’s dying, and it makes him angry. When you get closer, you see why: there’s a piece of iron stuck in his side, with a picture of a smiling tree on it.\n\n“Humans,” he says. The black worms come out of the wound and reach for your hand. “I will hate you until there is nothing left of me but the hating.”',
	options: [
		{ t: 'Pull it out', roll: ['strength', 14], to: 'trees.boarok', no: 'trees.boarbad' },
		{ t: 'Pray over him', when: (g) => is(g, 'cleric', 'paladin'), to: 'trees.boarok' },
		{ t: 'Step back. There’s nothing that you can do', to: 'trees.council' },
	],
});
scene('trees.boarok', { title: 'The boar', enter: (g) => ((g.flags.boar = 'saved'), give(g, 'elixir')), text: 'You grab hold of it with both hands, and it burns, and you don’t let go. You try to think of it as a very stuck jar.\n\nThe iron comes out with a sound that you’re never going to describe to anybody. The black worms drop off, and they’re ash before they even hit the moss. The boar breathes in. That alone takes about a minute.\n\n“It’s quiet,” he says. “In here.” He puts his forehead against your chest, very carefully, and you go flying two meters backwards. “I will carry you,” says the boar, “into the teeth of that thing, if you like.”\n\nOne of the little white rattling things puts a bottle down at your feet and runs away.', options: [{ t: 'Back to the council', to: 'trees.council' }] });
scene('trees.boarbad', { title: 'The boar', enter: (g) => ((g.flags.boar = 'lost'), hurt(g, 35)), text: 'It breaks off in your hand. He screams and spins around, and for a moment there’s no boar there anymore, only something black with far too many legs. Then the girl is there, up on his neck, holding on to his ears and singing, and he gets quiet, and lies down.\n\nHe doesn’t get up again. She stays with him for a while.\n\n“You tried,” she says, without looking at you. “That’s more than they do.”\n\nThe black has left a mark on your arm. It itches when somebody is lying.', options: [{ t: 'Back to the council', to: 'trees.council' }] });
scene('trees.jacks', { title: 'The Lumberjack Inn', enter: (g) => ((g.flags.jacks = true), pass(g, 2)), text: 'You run all the way down the hill and kick in the door, and forty axes point at you.\n\n“The forest doesn’t want to hurt you,” you say, completely out of breath. “It wants you to HELP.”\n\nNobody moves. The foreman is looking at the plank on the wall over the bar. It has his grandfather’s name on it, and a date, and under that, in small letters: AND ONE NEW TREE.\n\nHe gets up, and then all of them get up. Some of them are wearing suspenders, and one of them is wearing a dress under his work clothes, and it looks good on him.\n\n“I never wanted to do this job in the first place,” says the foreman. “I wanted to be...” He thinks about it. “No. I did want to do this. But PROPERLY.”', options: [{ t: 'Up the hill, all of you', to: 'trees.stand' }] });
scene('trees.logs', { title: 'The old wood', enter: (g) => (g.flags.logs = 'good'), text: 'You study the model for a moment, and then you move one of the little logs a finger’s width to the left. Two hundred small furry people say: “Ooooh.”\n\nIt takes three hours, forty ropes, and two trees that were already dead and that had been asked first. Then you’re all lying in the ferns, waiting, and the ground starts to shake.', options: [{ t: 'Wait. Wait. NOW', to: 'trees.stand' }] });
scene('trees.logs2', { title: 'The old wood', enter: (g) => ((g.flags.logs = 'bad'), hurt(g, 25)), text: 'You study the model for a moment, and then you move one of the little logs a finger’s width to the left.\n\nThat was the wrong log. You find this out during the test. After they’ve dug you out, somebody pats your knee with a small paw.\n\nThe ground starts to shake.', options: [{ t: 'No time for a second test', to: 'trees.stand' }] });
scene('trees.stand', {
	title: 'The Leveler',
	text: (g) => `It comes through the trees as if they were wheat. It’s as tall as a church and made of iron, with saws in front and a chimney on top, and behind it, where there used to be a forest, there’s a road with nothing on it. At the end of that road, very neatly packed, are a great many boxes.

You step out in front of it. ${g.flags.jacks ? 'To the left and right of you, forty lumberjacks step out, too.' : `${name(g)} steps out, too. You hadn’t even asked.`}${g.flags.boar === 'saved' ? ' Next to you something as big as a barn paws at the ground and snorts.' : ''}

The machine stops. Way up high a little window opens, and a green hat looks out.

“You’re standing in front of PROGRESS!” calls the man in the green suit.

“Yes,” you say. As lines go, it’s not a great one. But you stay there.

The window closes, and the saws start to turn.`,
	options: [
		{ t: 'Fight', fight: 'leveler', edge: levelerEdge, to: 'trees.end', ran: 'trees.ran' },
		{ t: 'Throw a thneed into the chimney', when: (g) => g.flags.onceler, roll: ['dexterity', 15], to: 'trees.thneed', no: 'trees.missed' },
	],
});
/** What everybody has prepared for the machine. */
function levelerEdge(g) {
	return { ...((g.flags.logs === 'good' || g.flags.boar === 'saved') && { health: 0.75 }), ...(g.flags.logs === 'good' && { held: true }), ...(g.flags.jacks && { charge: true }) };
}
scene('trees.ran', { title: 'Endor Hollow', text: 'You run, and the forest closes up behind you as well as it can. It holds for one night. In the morning you hear the whistle again.', options: [{ t: 'Catch your breath', to: 'town' }] });
visit('endor', 3, { when: (g) => g.quests.trees === 'open' && g.flags.treesUp, t: 'Go back up. The machine is still there', to: 'trees.stand' });
scene('trees.missed', { title: 'The Leveler', enter: (g) => hurt(g, 20), text: 'It flies beautifully. It’s not a shirt, and it’s not a hat, but for one brief moment it really is a bird. Then it lands on your own head, and you walk into a saw. Only a small one.', options: [{ t: 'Fight', fight: 'leveler', edge: levelerEdge, to: 'trees.end', ran: 'trees.ran' }] });
scene('trees.thneed', { title: 'The Leveler', text: 'You take out the thneed, the pink one with all the holes, and you roll it into a ball and throw it as high as you can. It opens up in the air and settles down onto the chimney like a hat.\n\nIt fits perfectly.\n\n“So THAT’S what it’s for,” says somebody next to you.\n\nThe machine breathes in. It doesn’t breathe out. It gets rounder. A rivet goes flying past your ear, and then the Leveler sits down in the ferns with a long sigh and falls apart, piece by piece, all the way down to the smallest screw.', options: [{ t: 'Pick up your hat', to: 'trees.end' }] });
scene('trees.end', {
	title: 'The Tallest Stump',
	enter: (g) => {
		pass(g, 10);
		reward(g, 'trees', 200);
		give(g, 'potion', 3);
		if (g.flags.boar === 'saved' || g.flags.treesTrust) {
			g.hero.stats.dexterity += 1;
			note(g, 'The forest shows you how to walk without a sound. Dexterity +1.', 'good');
		}
		clue(g, 'nest', { egg: 'The oldest tree in Endor Hollow, very slowly: the dragon had something round with her. Short people came with lamps. They went southwest.', hoard: 'The oldest tree in Endor Hollow, very slowly: men with the faces of pigs carried gold past here, by night, to the southeast.', tunnel: 'The oldest tree in Endor Hollow, very slowly: something runs through the mountain now, on iron. The roots can feel it. So can she.' }[g.motive]);
		finish(g, 'trees');
	},
	text: (g) => `That night there’s a party, with drums made out of helmets and lights strung up between the trees, and everybody dances with everybody. Even the elves are tapping one foot, each of them hoping that none of the others can see it.

The man in the green suit is sitting on the edge of the stump with a blanket around his shoulders. All of his boxes are open, and somebody is explaining to him what a thneed is NOT.

“I just wanted to make something that everybody needs,” he says.

The orange man looks at him for a long time, and then he puts something into his hand. It’s small, and round, and it’s the last one.

“It’s not a tree,” says the orange man. “It’s a seed. Plant it. Give it water. And I’ll be watching you, you green...” He finishes with a word that he learned from the trees.

The foreman has taken the plank down off the wall of the inn, and they’ve carved some new names into it. Yours is one of them, a little crooked, and under it, in small letters, it says: AND NINE HUNDRED NEW TREES.

At the edge of the light, one of the old trees bends down to you. It has something to tell you, and it’s been working on it since yesterday morning.`,
	options: [{ t: 'Listen. It takes until breakfast', to: 'town' }],
});

// ================================================================ the five who walked out

visit('bartertown', 1, { when: (g) => !g.quests.road, t: 'A woman with one arm wants to talk to you', to: 'road5.furiosa' });
scene('road5.furiosa', {
	title: 'Behind the Thunderdome',
	enter: (g) => begin(g, 'road'),
	text: (g) => `She has black grease on her forehead, one arm made of iron, and no time.

“You fight,” she says. “I’ve seen you walk. Can you also keep your mouth shut?”

“Yes,” you say.

She waits. You don’t say anything else. She nods.

Behind her there’s a wagon, except that it’s way bigger than a wagon. It’s a house on eight wheels, with twelve horses in front and spikes all around, and on the back there’s a tank that says MILK. She knocks on the tank, twice, and then once more. A lid opens, and five faces look out.

They’re five young women, all in white, and it’s been a long time since anybody gave them shoes.

“There’s a rock in the desert, two days south,” says the woman with the iron arm. “A man sits on it. He owns the water there. He turns it on for one minute a day, so that everybody can see it’s his. He thought that he owned them, too.” On the inside of the tank somebody has written in the dust with a finger: WE ARE NOT THINGS.

“They walked out last night,” says Furiosa. “He’ll come after them with everything that has wheels. I’m taking them to a green place, on the other side of the desert. I need somebody on the roof who can fight. I can wait for three days. After that he’ll have found us, and I’ll have to go without you.”

${name(g)} is already climbing up.`,
	options: [
		{ t: 'Climb up after your companion', to: 'road5.start' },
		{ t: 'Ask what it pays', to: 'road5.pay' },
		{ t: 'You need a day to get ready', to: 'town' },
	],
});
visit('bartertown', 1, { when: (g) => live(g, 'road') && !g.seen['road5.back'], t: 'Climb onto the wagon with the milk', to: 'road5.start' });
visit('bartertown', 1, { when: tooLate('road'), t: 'Look for Furiosa’s wagon', to: 'road5.late' });
scene('road5.late', { title: 'Behind the Thunderdome', enter: (g) => lose(g, 'road'), text: 'There are only wheel tracks left, eight of them, going south.\n\n“She waited three days for somebody,” says a boy who’s feeding the horses. “Then the riders came, and she had to go, with nobody on the roof.”\n\nYou ask him if they got away. He shrugs. He’d heard drums, he says, and he’d seen fire, far out in the desert. Then it was dark.', options: back });
scene('road5.pay', { title: 'Behind the Thunderdome', text: '“Pay,” says Furiosa.\n\nShe looks at you. The five of them look at you. The horses look at you. One of the women is holding her stomach with both hands, and it dawns on you that there are really six of them.\n\n“I withdraw the question,” you say.\n\n“Good,” says Furiosa. “It pays two hundred.”', options: [{ t: 'Get on the roof', to: 'road5.start' }] });
scene('road5.start', {
	title: 'The desert road',
	enter: (g) => (stop(g, 'road'), pass(g, 6)),
	text: (g) => `You’re three hours out when you see the dust.

It’s behind you, and it’s as wide as the horizon. Then you start to hear it, and what you hear is drums. Actual drums. They’ve brought an entire wagon full of drummers, and in front of the drummers, hanging on ropes, in red underwear, there’s a man with no eyes playing a lute with two necks. Fire comes out of it.

“Why?” you ask.

“So that you’ll be scared before they get here,” says Furiosa. “Is it working?”

It’s working.

They’re pale, and bald, and very young, and they’re standing on long poles that swing back and forth over the wagons. One of them sprays silver paint on his mouth. “WITNESS ME!” he screams, and jumps.

“Witnessed,” say the others, and they bow their heads for half a second and keep going.

“Lizard!” Furiosa calls up to you. “On the left!” It’s not a lizard. It’s a boy with a spear, and he’s already on the roof.`,
	options: [
		{ t: 'Fight them off', fight: 'warboys', to: 'road5.nux', ran: 'road5.fell' },
		{ t: 'Cut the rope of the lute player', roll: ['dexterity', 15], to: 'road5.lute', no: 'road5.fell' },
		{ t: 'Play against him', when: (g) => bard(g), to: 'road5.duel' },
	],
});
scene('road5.lute', { title: 'The desert road', text: 'You throw a knife across sixty meters of moving air and cut the one rope that’s holding up the man with the lute.\n\nHe swings off to the left in a long, burning arc, and he doesn’t miss a single note. He goes through the drummers. The drummers go through the horses. The music stops, and forty wagons that have been driving in time for ten years suddenly have no idea when to turn.\n\nYou can hear it for quite some time.', options: [{ t: 'One of them is still on your roof', to: 'road5.nux' }] });
scene('road5.duel', { title: 'The desert road', text: 'He plays a run with fire at the end. You play it right back at him, faster, on one string. He turns his face to you, and he has no eyes, but nobody has ever looked at you that hard.\n\nHe plays. You play. The boys on the poles have stopped swinging, and the drummers have changed sides. For eleven minutes, at full gallop, it’s not a war anymore, it’s the best concert this desert has ever had, and then there’s a rock coming, and you see it, and he doesn’t.\n\nThey give him a minute of silence. He deserves it.', options: [{ t: 'One of them is still on your roof', to: 'road5.nux' }] });
scene('road5.fell', { title: 'The desert road', enter: (g) => hurt(g, 35), text: 'You fall off the roof, and somebody catches you by the foot. It’s one of the five, the smallest one, with red hair, and she hauls you in through the lid like a sack of flour.\n\n“You’re heavy,” she says, “for a hero.”', options: [{ t: 'Back up', to: 'road5.nux' }] });
scene('road5.nux', {
	title: 'The desert road',
	text: `One of the pale boys is lying face down on your roof. He’s not hurt. He’s just very sad.

“He looked at me,” says the boy. His name is Nux. “The old man. He LOOKED at me, and I tripped.” There are two little lumps on his neck with faces drawn on them, and he says that their names are Larry and Barry. “I was going to die a hero, right in front of him. He promised us that we’d live forever if we did.”

The girl with the red hair sits down next to him. She doesn’t say anything. She just puts one finger on Larry.

Up ahead the sky has gone brown from the bottom to the top. It’s a wall, and it’s moving, and there’s lightning in it, and inside the lightning you can see whole trees going around.

“Oh,” says Nux, and he sits up. “What a day. What a LOVELY day.”

“Left is the canyon,” calls Furiosa. “There are people in it, with rocks. Right is the salt, and nobody’s ever crossed it. Or straight on.”`,
	options: [
		{ t: 'Straight on, into the storm', roll: ['constitution', 14], to: 'road5.storm', no: 'road5.storm2' },
		{ t: 'Left, through the canyon', to: 'road5.canyon' },
		{ t: 'Throw the boy off first', to: 'road5.off', do: (g) => (g.flags.nux = 'off') },
	],
});
scene('road5.off', { title: 'The desert road', text: 'You help him off the roof, at low speed, onto something soft. He stands there in the dust with his arms hanging down, getting smaller and smaller.\n\nThe girl with the red hair looks at you, and she doesn’t say a word for the rest of the day.', options: [{ t: 'Straight on, into the storm', roll: ['constitution', 14], to: 'road5.storm', no: 'road5.storm2' }, { t: 'Left, through the canyon', to: 'road5.canyon' }] });
scene('road5.storm', { title: 'Inside the storm', text: 'There’s no up in here. There’s sand, and there’s light, in every color a bruise can have. A wagon flies past, right over your head, quite slowly, with everybody still in it. One of them waves.\n\nYou hold on to a chain. You count. You think about soup.\n\nAnd then, from one breath to the next, it’s over, and there are stars, more than you knew there were. Behind you a hand comes out of the sand, followed by the rest of your companion, spitting.', options: [{ t: 'Is everybody there? Count again', to: 'road5.night' }] });
scene('road5.storm2', { title: 'Inside the storm', enter: (g) => hurt(g, 40), text: 'There’s no up in here. You find that out when you let go.\n\nYou wake up in the middle of the night, under a small hill of sand that’s exactly your shape, chained to a door. It’s not even your door. Off in the distance somebody is calling your name, and somebody else is washing her feet with a hose, and you’ve never seen anything as beautiful as that hose.', options: [{ t: 'Drag the door over there', to: 'road5.night' }] });
scene('road5.canyon', {
	title: 'The canyon',
	text: (g) => `There’s a man up on the rocks with a whole gang of riders. This is his canyon, and Furiosa had made a deal with him: he lets her through, and he gets a tank full of milk for it.

“It’s not milk,” says Furiosa.

“It was a DEAL,” he yells, and then he sees the five faces, and he understands who’s chasing her, and what he’d pay to get them back.

The drums are getting closer behind you, and in front of you the rocks are starting to fall.`,
	options: [
		{ t: 'Up the wall, and take the rocks away from them', fight: 'bandits', to: 'road5.arch', ran: 'road5.arch2' },
		{ t: 'Drive. Just DRIVE', roll: ['speed', 14], to: 'road5.arch', no: 'road5.arch2' },
	],
});
scene('road5.arch', { title: 'The canyon', text: 'You make it through under the last arch with about a hand’s width to spare on each side. Furiosa doesn’t turn around. She just lifts the iron arm and pulls a chain, and behind you, very slowly, the entire canyon sits down.\n\nThe drums stop. Then you hear them start up again on the other side, angrily, with shovels.', options: [{ t: 'Into the night', to: 'road5.night' }] });
scene('road5.arch2', { title: 'The canyon', enter: (g) => hurt(g, 30), text: 'You make it through under the last arch with less than nothing to spare on each side. The mirrors stay behind, and so does the paint, and so does some of your skin.\n\nBut the canyon sits down behind you, and it doesn’t get up again.', options: [{ t: 'Into the night', to: 'road5.night' }] });
scene('road5.night', {
	title: 'The blue night',
	enter: (g) => pass(g, 12),
	text: (g) => `At night the desert is blue. You drive without lamps, and everybody’s awake, and nobody talks.

Toward morning you come to a wooden tower, and there’s a woman up on it, calling for help. “It’s a trap,” you say.

“I know,” says Furiosa. She climbs down, and she says a name to the empty dunes: her own, and then her mother’s.

One after the other they come out, on horses, seven of them. The youngest is seventy. They have rifles, and faces like maps. One of them takes Furiosa’s head in both of her hands. “It’s been so long,” she says.

“I’ve brought them,” says Furiosa. “To the green place. I can’t wait for them to see it.”

The old women look at each other.

“But you came past it,” says one of them quietly. “The place with the crows. The mud, with the dead trees. The water went bad. That was it, child.”

Furiosa walks out into the sand. She walks quite far. She takes off the iron arm and lets it fall, and she goes down on her knees, and then you hear her. One day you’re going to hear the dragon, and it won’t be as loud.

${name(g)} looks at you. It’s one of those moments when somebody has to say something.`,
	options: [
		{ t: '“There is a green place. It’s the rock you ran away from. He’s sitting on it”', to: 'road5.back' },
		{ t: 'Say nothing. Go out there, and sit down next to her', to: 'road5.sit' },
	],
});
scene('road5.sit', { title: 'The blue night', enter: (g) => (g.flags.sat = true), text: 'You sit there for an hour. The sun comes up. She stopped a while ago.\n\n“You know,” says Furiosa, “hope is a mistake. If you can’t fix what’s broken, you go mad.”\n\n“There’s water on that rock,” you say. “There are plants up there. I’ve seen it from the road. And everybody who could hold it is out here in the desert, looking for us.”\n\nShe looks at you. Slowly, she starts to put the arm back on.', options: [{ t: 'Turn around', to: 'road5.back' }] });
scene('road5.back', {
	title: 'The way back',
	text: (g) => `${g.seen['road5.again'] ? '“Same plan?” asks the girl with the red hair.\n\n“Same plan,” you say. “But better.” Nobody asks which part is going to be better.' : `“You want to go BACK?” says the girl with the red hair.

“He has the only water,” you say. “And there’s nobody home. He brought every last one of them out here with him. We drive straight through the middle, and we close the road behind us. Then we’re on the rock, with the water, and he’s outside.”

It’s quiet for a moment, and then the oldest of the old women laughs. She has a bag on her knees, and in the bag are seeds, and she’s been carrying it around for forty years. “I’ve tried to plant them everywhere,” she says. “Nothing takes. The ground is sour.” She pats the bag. “I’d like to try it up there.”`}

${g.flags.nux === 'off' ? '' : '“I can get the horses to run faster,” says a voice from under the wagon. It’s Nux. Nobody ever asked him to stay, but then nobody asked him to leave, either. “I know what they like,” he says, and he goes red all the way up to his ears.\n\n'}You turn the wagon around. Up ahead, small, across the whole width of the morning, is the dust.

He’s in the first wagon. You can see him now. He’s old, and he’s wearing armor that somebody else has to close for him, and over his mouth there’s a mask made of horses’ teeth.`,
	options: [
		{ t: 'Straight through the middle', fight: 'oldjoe', edge: (g) => ({ ...(g.flags.sat && { charge: true }), ...(g.flags.nux !== 'off' && { less: ['warboy'] }) }), to: 'road5.won', ran: 'road5.again' },
		{ t: 'Jump over to his wagon, and take the mask', roll: ['strength', 16], to: 'road5.mask', no: 'road5.nomask' },
	],
});
scene('road5.again', { title: 'The desert road', text: 'You turn off into the dunes on half a wheel, and they lose you in the dust.\n\n“Tomorrow,” says Furiosa. She’s repairing her own arm with her teeth. “I know a shortcut to Bartertown. Get some sleep. Get some potions. Then we do it again, but better.”', options: [{ t: 'To Bartertown', to: 'town' }] });
visit('bartertown', 1, { when: (g) => g.quests.road === 'open' && g.seen['road5.back'], t: 'Climb onto the wagon again, and try once more', to: 'road5.back' });
scene('road5.nomask', { title: 'The way back', enter: (g) => hurt(g, 35), text: 'You land on his wagon, and that was the good part. There’s a very large son standing there with a very small vocabulary. He says his one sentence, and then he throws you all the way back to your own roof.', options: [{ t: 'Then the other way', fight: 'oldjoe', to: 'road5.won', ran: 'road5.again' }] });
scene('road5.mask', { title: 'The way back', text: 'You land on his wagon with both feet, and he turns around. His eyes are very pale, and above the teeth of that mask they look surprised.\n\n“Remember me?” calls Furiosa, from the other side.\n\nShe has a hook on a chain, and she puts the hook into the mask. The other end of the chain is already on a wheel.\n\nIt goes very quickly.', options: [{ t: 'Look away', to: 'road5.won' }] });
scene('road5.won', {
	title: 'The rock',
	enter: (g) => {
		pass(g, 18);
		reward(g, 'road', 200);
		give(g, 'growler');
		if (!g.flags.horse) {
			g.flags.horse = true;
			note(g, 'One of the twelve horses is yours now, for good.', 'good');
		}
		g.hero.stats.strength += 1;
		note(g, 'You’ve held on to a wagon for two days. Strength +1.', 'good');
		full(g);
		finish(g, 'road');
	},
	text: (g) => `You get to the rock in the evening. Thousands of people are standing at the bottom of it, gray with dust, with bowls in their hands. They see the wagon, and they take a step back.

Furiosa pulls the cloth off what’s lying on the front.

For a moment all you can hear is the wind. Then somebody says it, and then everybody says it, and it’s not a battle cry, it’s almost a question: “He’s dead?”

${g.flags.nux === 'off' ? 'The girl with the red hair stands on the wagon and looks back along the road behind you. It’s empty.' : 'Nux didn’t make it back. Somebody had to turn the last wagon around to block the road, and he was the one at the reins. He’d looked at the girl with the red hair, and lifted one finger, and pointed at her. “Witness me,” he’d said, quite softly. She did. She still does.'}

Up on the rock somebody has found the wheel for the water. They don’t turn it on for a minute. They turn it on and break off the wheel.

They let down a platform, and the five go up, along with the old women and their bag. Furiosa is standing in the middle. She looks for you in all of those faces, and she finds you at the very edge, where you’ve been trying to sneak off without anybody noticing.

You nod. She nods.

It was a good conversation. You ride back to Bartertown, and there’s a green spot on the map now, where there wasn’t one before.`,
	options: back,
});
