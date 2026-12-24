// Four side quests on the burned side of the peninsula: Santa Casper, Port
// Zissou, Endor Hollow and Bartertown. Built like the ones in quests.js.
import { bard, begin, clue, finish, give, gold, health, is, mate, note, pass, scene, VISITS } from '../game.js';
import { figures } from '../combat.js';

const visit = (at, spot, v) => VISITS.push({ at, spot, ...v });
const back = [{ t: 'Go on', to: 'town' }];
const name = (g) => mate(g).name;
const nightfall = (g) => pass(g, ((22 - g.hour + 24) % 24) || 1);
const full = (g) => {
	const f = figures(g.hero);
	Object.assign(g.hero, { hp: f.maxHp, mp: f.maxMp });
};

// ================================================================ the boys of Santa Casper

visit('santa-casper', 3, { when: (g) => !g.quests.boys, t: 'Ask about the posters on the wall', to: 'boys.shop', look: 'The whole back wall is covered with posters. HAVE YOU SEEN THIS PERSON. There are so many that the older ones are being used to hold up the newer ones.' });
scene('boys.shop', {
	title: 'The Frog Brothers’ Comics',
	enter: (g) => begin(g, 'boys'),
	text: (g) => `“We were wondering when somebody would ask,” says the first brother. He is fourteen, and has the voice of a man who has been smoking for sixty years.

“Nobody ever asks,” says the second one, in the same voice.

“Eleven people since spring. They say it is the dragon.”

“A dragon burns you. A dragon does not send your shoes back.” He puts a shoe on the counter. It is a nice shoe. “This town,” he says, “has a problem. It is the murder capital of the desert, and the tourist office is putting that on a MUG.”

They look left. They look right. They push a comic book across the counter. It is called VAMPIRES EVERYWHERE!

“Read it,” says the first brother. “There is a phone number on the back. Pray that you never need to call us.”

“What is a phone?” asks ${name(g)}.

“We do not know either,” says the second one. “It was already printed.”`,
	options: [{ t: 'Ask who they think it is', to: 'boys.who' }, { t: 'Read the comic book. All of it', to: 'boys.comic' }],
});
scene('boys.comic', {
	title: 'VAMPIRES EVERYWHERE!',
	enter: (g) => ((g.flags.comic = true), pass(g, 2)),
	text: `It is not a comic book. It is a survival guide with speech bubbles.

Page four: never invite one into your house. If you do, nothing works on him any more. Not the garlic, not the water, nothing. Page nine: they sleep upside down, like bats, or like people who have made a bet. Page twelve: no two of them die the same way. Some yell. Some explode. Some go quietly. One will do it through the plumbing.

On the last page there is one sentence, underlined three times: KILL THE HEAD VAMPIRE, AND ALL THE HALF VAMPIRES TURN BACK.

Below it, in pencil, somebody has written: “It is never the one with the hair.”`,
	options: [{ t: 'Ask who they think it is', to: 'boys.who' }],
});
scene('boys.who', {
	title: 'The Frog Brothers’ Comics',
	text: `“There is a gang,” says the first brother. “Four of them. Black horses, long coats, big hair. They come to the boardwalk every night, when the lamps go on. They have never bought a ticket for anything.”

“They have never been seen eating anything,” says the second one. “Except once. It was rice.”

“And in the daytime?”

Both brothers slowly turn their heads and look at the door, where the sun is shining in.

“Exactly,” they say.`,
	options: [{ t: 'Be on the boardwalk when the lamps go on', to: 'boys.walk' }, { t: 'Later. It is a long night', to: 'town' }],
});
visit('santa-casper', 2, { when: (g) => g.quests.boys === 'open' && !g.flags.boysHunt, t: 'Wait here until the lamps go on', to: 'boys.walk' });
scene('boys.walk', {
	title: 'The boardwalk, at night',
	enter: nightfall,
	text: (g) => `At night the boardwalk is a different place. There are lamps in all colors, and a wheel, and people walking up and down next to a sea that is not there. On a stage of barrels the man with the saxophone is playing, oiled from top to bottom. He still believes. You have to give him that.

Then the music gets a little thinner, and you hear the horses.

There are four of them. They ride straight through the crowd, slowly, and the crowd opens without noticing that it does. The one in front has white hair that goes up, and an earring, and a smile as if he had already heard how this ends.

“You are new,” says David. That is his name. He says it as if it were a present. “You have been asking about us.”

“Eleven people,” you say.

“People leave,” says David. “It is a boring town.” He looks at ${name(g)}, and then at you, for a little too long. “We have a place,” he says. “Out past the end of the rails. There is food. Or are you afraid of the dark?”

One of the others laughs. He sounds like something falling down a well.`,
	options: [
		{ t: 'Ride with them. You want to see the place', to: 'boys.ride' },
		{ t: 'Follow them in secret', roll: ['dexterity', 14], to: 'boys.follow', no: 'boys.seen' },
		{ t: 'Fight them, here, in front of everybody', fight: 'boys', to: 'boys.won', ran: 'boys.ran' },
	],
});
scene('boys.ran', { title: 'The boardwalk', text: 'You run until the lamps are small. They do not follow you. You hear them laughing. They have all the time in the world, and that is the problem.', options: back });
scene('boys.seen', { title: 'Past the end of the rails', enter: (g) => health(g, -10), text: '“Everybody tries it like that,” says a voice above you.\n\nYou look up. He is standing on the branch the wrong way around, with his head down, and his coat does not hang the way that coats do. Then something throws you off the hill.\n\nWhen you get up, David is holding out his hand to you. “You could just have said yes,” he says.', options: [{ t: 'Take the hand', to: 'boys.ride' }] });
scene('boys.follow', {
	title: 'Past the end of the rails',
	enter: (g) => (g.flags.boysSecret = true),
	text: `You leave the horse. You walk in the tracks of theirs, so that there is nothing to hear.

The rails go out over a bridge, and the bridge stops in the middle. The four of them are hanging underneath it, by their hands, laughing, as the night train comes in over their heads. One after the other they let go.

You count. You wait for the sound. There is no sound.

Then you see them, far below, walking through the fog to a hole in the cliff.`,
	options: [{ t: 'Climb down after them', to: 'boys.cave' }],
});
scene('boys.ride', {
	title: 'Past the end of the rails',
	text: (g) => `You ride as you have never ridden. There is fog, and in the fog the others are only voices, left and right, yelling your name. The ground turns into planks. The planks turn into nothing.

You stop. The front feet of your horse are standing on the last board of a broken bridge. Under it is a great deal of air.

“How far are you willing to go, ${g.hero.name}?” asks David. He climbs over the side, and hangs from the beam by his hands. So do the others. The rails begin to hum. A train is coming.

“Now you,” he says.`,
	options: [
		{ t: 'Hang there with them', roll: ['strength', 13], to: 'boys.hang', no: 'boys.fell' },
		{ t: '“No, thank you. I have a normal amount of friends”', to: 'boys.nope' },
	],
});
scene('boys.hang', { title: 'Under the bridge', enter: (g) => (g.flags.boysRespect = true), text: 'The train goes over your fingers. Everything shakes: the beam, the stars, your teeth. One of them lets go, and is gone in the fog. Then the next. They are laughing the whole way down, and you never hear them arrive.\n\nIn the end it is only you and David.\n\n“You see?” he says. “It does not hurt. Nothing does, afterwards.” And he lets go.\n\nYou climb back up, on your own two arms, like an idiot, like a living person. Then you take the path.', options: [{ t: 'Down to the cave', to: 'boys.cave' }] });
scene('boys.fell', { title: 'Under the bridge', enter: (g) => health(g, -22), text: 'You hang there for as long as you can. That is four seconds.\n\nThe fog is softer than you had feared, and then the ground is not. When you open your eyes, four faces are looking down at you.\n\n“He made a SOUND,” says one of them, amazed. “Did you hear it? They make a sound.”', options: [{ t: 'Let them pull you into the cave', to: 'boys.cave' }] });
scene('boys.nope', { title: 'Under the bridge', text: 'David looks up at you from below. For a moment something in his face gets a little tired, and a great deal older.\n\n“Nobody ever says that,” he says. “I should have said that.” Then he lets go, and falls into the fog without a sound.\n\nYou take the path.', options: [{ t: 'Down to the cave', to: 'boys.cave' }] });
scene('boys.cave', {
	title: 'The sunken hotel',
	text: (g) => `It used to be the finest hotel in the desert. Then one day the ground opened, and it went down, all of it, with the lamps, the fountain and the guests. The lobby is a cave now. There are candles, and carpets, and a poster of a singer with his shirt open.

They have food. It comes in small white boxes.

“Rice?” says David, and gives you one. You eat. It is good.

“How are the maggots?” asks David.

You look down. The rice looks back at you. It is moving. ${name(g)} spits across half of the lobby. Everybody laughs, and when you look again, it is rice. It has been rice the whole time.

“Sorry,” says David. “No bad feelings.” He holds out a bottle. It is old, and covered with stones, and what is in it is dark red and moves too slowly. Everybody has stopped laughing. In the corner sits a girl with a little boy on her knees. She looks at you, and shakes her head, so little that it is almost nothing.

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
		note(g, 'You are half a vampire. Speed +1. The sun itches.', 'big');
	},
	text: 'It is not wine. You know it before it is down.\n\nThe candles get longer. They are saying your name, all four of them, like a song, and the singer on the wall is saying it too. You feel wonderful. You feel as if you could walk up the wall, and then you notice that you are standing on it.\n\nWhen you come back to yourself, it is almost morning, and they are gone. Only the girl is there. She is called Star, and she would like you to know that it was not her idea.',
	options: [{ t: 'Talk to her', to: 'boys.star' }],
});
scene('boys.pretend', { title: 'The sunken hotel', text: 'You lift the bottle, you move your throat, you wipe your mouth. You even shiver a little. It is the best thing that you have ever done on a stage, and nobody may ever know.\n\nThey say your name, all four of them, over and over. You sway. You fall on a carpet. After a while they get bored, and go hunting.\n\n“You can get up,” says the girl. “They are gone. You were very good. I would have done the eyes differently.”', options: [{ t: 'Talk to her', to: 'boys.star' }] });
scene('boys.caught', { title: 'The sunken hotel', text: 'The bottle breaks on the floor. The carpet drinks it.\n\n“That,” says David sadly, “was four hundred years old.” And his face changes. It does not change much. It only stops pretending.', options: [{ t: 'Fight', fight: 'boys', to: 'boys.won', ran: 'boys.ran' }] });
scene('boys.song', { title: 'The sunken hotel', text: 'You sing it to the poster, and the poster has never looked better. People are strange, you sing, when you are a stranger.\n\nDavid sits down on the edge of the fountain. The other three put their heads on each other’s shoulders. By the last verse all four of them are asleep, upside down, from the lamp, like coats.\n\n“Nobody has ever got them to go to bed,” whispers the girl.', options: [{ t: 'Talk to her', to: 'boys.star' }] });
scene('boys.star', {
	title: 'Star',
	enter: (g) => (g.flags.star = true),
	text: `“I am only half,” she says. “So is he.” The little boy is asleep. He is holding a wooden horse. “As long as you have not killed anybody, you are half. It hurts every night. You get very good at counting to a hundred.”

“And the others?”

“The others stopped counting.” She pulls the blanket up over the boy. “But David did not start it. He is not old enough. He talks as if he were, but he is from Kapa. He used to sell towels.” She looks at the way out, where it is slowly getting gray. “There is somebody he goes to. He comes back with clean boots. He once called him FATHER, and then he laughed about it for so long that I knew it was true.”

“Who?”

“I have never seen him. But he smells of soap,” says Star. “And of small mints. Like a pillow.”`,
	options: [{ t: 'Ask her to wait here, and go back to town', to: 'boys.think' }],
});
scene('boys.won', {
	title: 'Four coats',
	text: (g) => `There were four, and now there are four coats. One of them yelled. One of them exploded. One went quietly.

David is lying across a broken chair, and he looks sixteen.

“You think that it is over,” he says. “He will just make new ones. He always wanted a big family.” He laughs, and it hurts him. “He puts a mint on your pillow, you know? Every night. He is really very...”

Then there is only the earring.

Behind you somebody comes out of the dark: a girl, with a little boy by the hand. “We are still half,” she says. “So it was not him. There is another one. There is the real one.”${name(g) === 'Sarah' ? '\n\n“There is always a real one,” says Dame Sarah.' : ''}`,
	options: [{ t: 'A mint on the pillow. Think', to: 'boys.think' }],
	enter: (g) => (g.flags.boysDead = true),
});
scene('boys.think', {
	title: 'Santa Casper, in the morning',
	enter: (g) => ((g.flags.boysHunt = true), pass(g, 6)),
	text: (g) => `You come back into town with the sun behind you.${g.flags.halfvamp ? ' It itches. You walk from shadow to shadow, and pretend to be interested in walls.' : ''}

The town looks as it always does. The saxophone man is asleep on his boardwalk. The Frog brothers are putting up a new poster. The mayor is standing in front of the town hall in a large hat, in the shade, waving. There is a store with a seismograph. There is a hotel, where you can check out any time you like.

“So,” says ${name(g)}. “Soap. Mints. Likes families. And everybody lets him in.”

“No,” you say slowly. “It is the other way around. Everybody goes in to HIM.”

Somebody in this town is the head vampire. You will only have one try before he knows.`,
	options: [
		{ t: 'It is the mayor. That hat!', to: 'boys.mayor' },
		{ t: 'It is the owner of the hotel', to: 'boys.hotel' },
		{ t: 'It is the man with the saxophone', to: 'boys.sax' },
		{ t: 'Prepare first, with the Frog brothers', to: 'boys.arm', when: (g) => !g.flags.boysArmed },
	],
});
visit('santa-casper', 4, { when: (g) => g.quests.boys === 'open' && g.flags.boysHunt, t: 'You know what kind of hotel this is', to: 'boys.hotel' });
visit('santa-casper', 3, { when: (g) => g.quests.boys === 'open' && g.flags.boysHunt && !g.flags.boysArmed, t: 'Prepare for a vampire', to: 'boys.arm' });
scene('boys.arm', { title: 'The Frog Brothers’ Comics', enter: (g) => ((g.flags.boysArmed = true), pass(g, 2)), text: '“FINALLY,” say the brothers.\n\nThey have been waiting for this day since they were nine. There is a chest under the counter. In the chest are two water pistols, filled at the church, a string of garlic as long as a man, and a bathtub, which they are not able to lift.\n\n“We come with you,” says the first brother.\n\n“You are fourteen,” you say.\n\n“Fighting them since eleven,” says the second one. “We have never actually MET one. But we have the theory.”', options: [{ t: 'Think again about who it is', to: 'boys.think2' }] });
scene('boys.think2', { title: 'Santa Casper', text: 'Soap. Mints. Clean boots. Somebody who always wanted a big family, and who never has to be invited, because everybody comes to him.', options: [{ t: 'The mayor', to: 'boys.mayor' }, { t: 'The owner of the hotel', to: 'boys.hotel' }, { t: 'The man with the saxophone', to: 'boys.sax' }] });
scene('boys.mayor', { title: 'The town hall', enter: (g) => gold(g, -25), text: 'You throw a glass of holy water into the mayor’s face.\n\nThere is a pause, in which nothing smokes.\n\n“I have very sensitive skin,” says the mayor, dripping. “That is why I wear the hat.” She gives you a fine of twenty-five gold. Then she looks around, and leans forward, and says it very quietly, without moving her lips:\n\n“You are close. I gave him the license. He was so polite. I have wanted to tell somebody for years, but every time I open my mouth, I hear myself recommending his BREAKFAST.”', options: [{ t: 'The hotel', to: 'boys.hotel' }] });
scene('boys.sax', { title: 'The boardwalk', text: 'You hold a cross in front of the saxophone man. He looks at it. He looks at you. He takes it in both of his enormous hands, and kisses it, and there are tears in his eyes.\n\n“I still believe,” he says.\n\nThen he plays, only for you, for forty minutes. He is not a vampire. He is the only person in this town who is exactly what he looks like.\n\nWhen he puts down the instrument, he nods across the street, at the hotel. “He does not like the high notes,” says the man. “He closes the windows. All of them. Also in summer.”', options: [{ t: 'The hotel', to: 'boys.hotel' }], enter: (g) => ((g.flags.saxhint = true), health(g, 20)) });
scene('boys.hotel', {
	title: 'Hotel Desert California',
	text: (g) => `He is standing behind the desk, as always, a soft man in a soft jacket, with glasses. There is a bowl of mints next to the bell.

“Checking out?” asks Max. That is what it says on his little sign. MAX. HOW CAN I MAKE YOU STAY?

“Eleven people checked in here,” you say. “I have looked at your book. None of them ever left.”

Max takes off his glasses, and cleans them, and does not put them on again. He does not need them.

“It is such a lonely business,” he says. “They come for one night. You learn their names, and how they like their eggs. And in the morning they GO.” He closes the book. “All that I ever wanted was a family. Boys need a mother, you know? I thought of the mayor. I thought of you.” ${g.flags.halfvamp ? 'He smiles at you, and you feel it in your teeth. “You have already had a glass with my David. You are practically my nephew.”' : 'He smiles, and there is too much of it.'}

Behind you, all by itself, the front door locks.

“You can check out any time you like,” says Max.`,
	options: [
		{ t: 'Fight', fight: 'maxhotel', edge: (g) => ({ ...(g.flags.boysArmed && { health: 0.75 }), ...(g.flags.halfvamp && { surprised: true }) }), to: 'boys.end', ran: 'boys.window' },
		{ t: 'Open the curtains', roll: ['speed', 15], to: 'boys.sun', no: 'boys.curtain' },
		{ t: 'Give him one star, out loud, in front of the other guests', roll: ['charm', 16], to: 'boys.star1', no: 'boys.curtain' },
	],
});
scene('boys.window', { title: 'Santa Casper', text: 'You leave through a window, with the frame. Behind you, politely, somebody turns the sign on the door to VACANCY.', options: back });
scene('boys.curtain', { title: 'Hotel Desert California', enter: (g) => health(g, -14), text: '“Please do not touch that,” says Max, and he is already standing next to you, and then you are lying on the other side of the lobby, in what used to be the breakfast buffet.', options: [{ t: 'Get up, and fight', fight: 'maxhotel', edge: (g) => (g.flags.boysArmed ? { health: 0.75 } : {}), to: 'boys.end', ran: 'boys.window' }] });
scene('boys.sun', { title: 'Hotel Desert California', text: 'You do not go for him. You go for the curtain.\n\nIt has not been opened for sixty years. It does not want to be opened now. You hang on to it with your whole weight, and he is already in the air, with his mouth wide open, and then the rail comes off the wall.\n\nIt is a quarter past ten in the desert. All of the sun that there is comes into the lobby at once.\n\n“Oh,” says Max. He stands there, in the middle of it, and looks at his hands. “I had forgotten what color this carpet is.”', options: [{ t: 'Wait until it is over', to: 'boys.end' }] });
scene('boys.star1', { title: 'Hotel Desert California', text: '“ONE STAR,” you say.\n\nIt gets very quiet. A family with suitcases stops on the stairs.\n\n“The towels are thin,” you say. “The eggs were cold. The man at the desk is DEAD.”\n\n“The towels,” whispers Max, “are EGYPTIAN.”\n\n“I would not come back,” you say. “I would not recommend it to a friend.” With every word he gets a little smaller, and grayer, and there is a wind from somewhere. “And there was,” you say, “a hair. In the sink.”\n\nIt is the last thing that he ever hears.', options: [{ t: 'Leave a review', to: 'boys.end' }] });
scene('boys.end', {
	title: 'Checking out',
	enter: (g) => {
		g.flags.maxgone = true;
		g.flags.halfvamp = false;
		gold(g, 160);
		give(g, 'elixir');
		finish(g, 'boys');
	},
	text: (g) => `Nothing is left of him but a jacket, a small sign, and a really remarkable amount of dust. Upstairs, one after the other, doors open. People come out in their socks, blinking. They would like to know what day it is, and whether breakfast is still on.

There are nine. There were eleven. You read the two names out loud, on the boardwalk, in the evening, and everybody takes off their hats.

A girl is sitting in the sun with a little boy. She has her sleeves rolled up. She is getting a sunburn, and she will not go inside for anything in the world.${g.flags.boysDead ? '' : ' Next to her, in a towel, sits a boy with white hair, who used to sell them. He does not say anything. He holds his face up into the light with his eyes closed, and he is crying, or it is only very bright.'}

The Frog brothers shake your hand. They do it for a long time, and very hard.

“One thing about living in Santa Casper I never could stand,” says an old man who has been sitting on his porch the entire time. “All the damn vampires.”

You look at him.

“Well,” he says, “nobody ASKED.”`,
	options: back,
});

// ================================================================ the captain's shark

visit('zissou', 1, { when: (g) => !g.quests.shark, t: 'Offer your help with the shark', to: 'shark.steve' });
scene('shark.steve', {
	title: 'The Belafonte',
	enter: (g) => begin(g, 'shark'),
	text: (g) => `Captain Steve shows you the ship. He does it as if somebody were painting it: here is the sauna. Here is the kitchen, which has some of the best equipment in the north. Here is the laboratory, and nobody knows what is done in it. The crew stands in a row in red hats and light blue suits, and does not smile.

“This was Esteban’s bunk,” says the captain.

It is made. There is a flower on it.

“It was eleven meters long,” he says. “With spots. It glowed. Nobody believes me. They say that there is no such fish. My wife says it. The bank says it.” He takes off his hat, and looks into it. “I am going to find it, and I am going to destroy it. I do not know yet how. Possibly with dynamite.”

“And we need somebody,” says the cook, “because the last six people have gone home.”

${name(g)} looks at the ship. A piece of it falls into the harbor.

“This is going to be a hard one,” says the captain. “Not everybody is going to come back. But there are hats.”`,
	options: [
		{ t: 'Take the hat', to: 'shark.crew', do: (g) => (g.flags.beanie = true) },
		{ t: 'Ask him what Esteban was like', to: 'shark.esteban' },
		{ t: 'Not today', to: 'town' },
	],
});
visit('zissou', 1, { when: (g) => g.quests.shark === 'open', t: 'Go to sea with the captain', to: 'shark.crew' });
scene('shark.esteban', { title: 'The Belafonte', enter: (g) => (g.flags.esteban = true), text: 'He sits down on the bunk, next to the flower.\n\n“He was the chief diver,” says the captain. “He was afraid of birds. He could hold his breath for four minutes, and he always talked for the four minutes before.” He almost smiles. “We were at sixty meters. I was looking for the good camera. He said: look at that, Steve. He sounded so happy. I said: in a minute.”\n\nHe puts the hat back on.\n\n“In a minute,” says the captain. “That is what I said.”', options: [{ t: 'Take the hat', to: 'shark.crew', do: (g) => (g.flags.beanie = true) }] });
scene('shark.crew', {
	title: 'At sea',
	enter: (g) => pass(g, 14),
	text: `The north sea is gray, and it is in a mood. The ship goes up a hill of water, thinks about it, and goes down the other side.

At night the man with the guitar sits on the lookout, and sings about changes, in Portuguese. Everybody stops what they are doing. The captain stands at the rail with a small glass in his hand. He has been standing there for two hours.

You are trying to sleep when a boy in a new uniform sits down on the end of your bunk. He is called Ned. He used to drive a mail carriage in the east.

“I think that he may be my father,” says Ned. “My mother told me before she died. I wrote to him when I was eleven. He wrote back.” He has the letter with him. He has it always with him. It says: DEAR NED. THANK YOU FOR YOUR LETTER. THE ANSWER IS: SQUID.

“Should I tell him?” asks Ned.`,
	options: [
		{ t: '“Tell him. Tonight”', to: 'shark.told', do: (g) => (g.flags.ned = 'told') },
		{ t: '“Wait until after the shark”', to: 'shark.wait', do: (g) => (g.flags.ned = 'wait') },
		{ t: '“Tell him in a letter. It worked the first time”', to: 'shark.told', do: (g) => (g.flags.ned = 'told') },
	],
});
scene('shark.told', { title: 'At sea', text: 'You see them through the window. The boy is talking. The captain is not moving. Then he turns around, and walks to the other end of the ship, as far as it is possible to go on a ship, and lights a cigarette, and stands there.\n\nAfter a long time he comes back.\n\n“I hate fathers,” says the captain, “and I never wanted to be one.” He looks at the boy’s hat. He pulls it straight. “You wear it too high,” he says. “Here. Like that.”\n\nNeither of them says anything else that night. In the morning there are two people standing at the rail.', options: [{ t: 'Somebody yells from the lookout', to: 'shark.pirates' }] });
scene('shark.wait', { title: 'At sea', text: '“After the shark,” says Ned. “Yes. That is good. There is time.” He folds the letter, very carefully, along the old lines.\n\nIt is a perfectly sensible thing to say to somebody. You will remember that you said it.', options: [{ t: 'Somebody yells from the lookout', to: 'shark.pirates' }] });
scene('shark.pirates', {
	title: 'Unprotected waters',
	text: (g) => `“Captain,” says the cook, “I have looked at the map again. This is where we said that we would not go.”

“We are saving a day,” says the captain.

Out of the fog comes a boat with no name on it, and then another one. Ropes fly over the rail. A dozen men in rags and very good boots climb on board. They tie up the crew. They tie up the guitar. They take the strongbox, the coffee machine, and the captain’s favorite chair.

“These are pirates,” says ${name(g)}.

“We do not have insurance for pirates,” says the captain. He is sitting on the floor in a blue bathrobe, with his hands on his back. He looks at the men. He looks at Ned, who has a knife at his neck. Something in his face, which has been asleep for a year, wakes up.

“Do not worry about me,” he says to you quietly. “I am about to do something stupid.”`,
	options: [
		{ t: 'Do it with him', fight: 'pirates', edge: { first: true }, to: 'shark.free', ran: 'shark.taken' },
		{ t: 'Cut the ropes first, and quietly', roll: ['dexterity', 14], to: 'shark.ropes', no: 'shark.noropes' },
		{ t: 'Explain to the pirates what is swimming under the ship', roll: ['charm', 15], to: 'shark.scare', no: 'shark.noropes' },
	],
});
scene('shark.noropes', { title: 'Unprotected waters', enter: (g) => health(g, -10), text: 'One of them sees it. One of them always sees it. You get the wooden end of a spear, and then the captain gets up, in his bathrobe, and screams.', options: [{ t: 'Fight', fight: 'pirates', to: 'shark.free', ran: 'shark.taken' }] });
scene('shark.ropes', { title: 'Unprotected waters', text: 'One knot. Two knots. The cook, the lookout, the woman with the maps. Nobody moves. The pirates are arguing about the coffee machine: none of them knows which end the coffee comes out of.\n\nThen fourteen people in red hats get up at the same time, without a word.\n\nIt is over in a minute. It is the first thing that this crew has ever done together. They look at each other, and are a little shy about it.', options: [{ t: 'Throw the pirates a rope. You are not monsters', to: 'shark.free' }] });
scene('shark.scare', { title: 'Unprotected waters', text: '“Eleven meters,” you say. “With spots. It glows. It has already eaten one man from this ship, and it has been following us since, and do you know why? It liked him.”\n\n“There is no such fish,” says the pirate captain.\n\nAt this moment something goes past under the ship. It takes quite a long time to go past. A soft yellow light moves over all their faces from below, from the left to the right.\n\nThey leave the coffee machine. They leave one of their boats.', options: [{ t: 'Wave', to: 'shark.free' }] });
scene('shark.taken', { title: 'Port Zissou', enter: (g) => gold(g, -40), text: 'They put you into a small boat with a small bag of rice, and let you go. It takes you a whole day to row back.\n\nThe Belafonte comes in the next morning. “We got them,” says the captain, in his bathrobe, and does not explain. “Are you coming, or not?”', options: back });
scene('shark.free', {
	title: 'At sea',
	enter: (g) => gold(g, 70),
	text: (g) => `“Did you see me?” asks the captain. He has a cut over one eye, and has not looked this alive since you know him. “Did anybody film that?” Nobody knows what he means.

In the strongbox, next to the money of the bank, lies a small machine with a needle. The needle is moving.

“That is the thing that Esteban made,” says the woman with the maps. “For the fish. He put a dart into it before it...” She stops. “It has been working the whole time. We had it in the box.”

The needle points straight down.

${g.flags.ned === 'wait' ? '“I will take the small balloon, and look from above,” says Ned. The balloon is as old as the ship. The rope is older. You hear it, a little later: a sound like somebody closing a book.\n\nThey pull him out of the water after ten minutes. He has the letter in his pocket, and you can still read it. The captain sits next to him on the wet planks. “He wore it too high,” he says, and he takes the red hat, and pulls it straight.\n\nNobody says that he was his son. Everybody has known it since Tuesday.' : '“I will take the small balloon, and look from above,” says Ned. The captain looks at the balloon. He looks at the rope.\n\n“No,” he says. “You come with me. I would like you to see it.”\n\nHe says it as if it were nothing. Behind him the rope of the balloon breaks, all by itself, with a sound like somebody closing a book, and the empty balloon goes up, and up, and is gone. Everybody watches it for a while.'}`,
	options: [{ t: 'Get into the diving bell', to: 'shark.down' }],
});
scene('shark.down', {
	title: 'Sixty meters down',
	text: (g) => `The bell is yellow, and made for six. There are eleven of you in it. Somebody is sitting on your foot. The captain has a stick of dynamite on his knees, and he is holding it like a flower.

It gets green outside, and then blue, and then it does not have a color any more. Small things with lights go by. A crab with stripes looks in, and is not impressed.

“Now,” says the woman with the maps, and turns off the lamp.

First there is nothing. Then the dark gets a little less dark in one place. A light comes up out of it, yellow and warm, and it has spots, and it goes on, and on. The whole bell hums, very low. You can feel it in your ribs. It is the most beautiful thing that you have ever seen, and it has about four hundred teeth.

It turns. One eye goes past the window, as large as a plate. It stops.

The captain has the match in his hand.

“I wonder,” he says, “if it remembers me.”

It is very quiet. ${g.flags.esteban ? 'You think of a man who was afraid of birds. LOOK AT THAT, STEVE.' : 'He is not crying. His face is only wet.'}`,
	options: [
		{ t: 'Put your hand on his shoulder', to: 'shark.let' },
		{ t: '“Light it, captain”', to: 'shark.fight' },
		{ t: 'Say what Esteban said', when: (g) => g.flags.esteban, to: 'shark.look' },
		{ t: 'Sing for it, very low', when: (g) => bard(g), to: 'shark.sing' },
	],
});
scene('shark.let', { title: 'Sixty meters down', text: 'You put your hand on his shoulder. Then the cook does it. Then the boy with the maps, and the man with the guitar, and in the end eleven people in a yellow ball, at the bottom of the sea, are all holding on to the same man.\n\nHe blows out the match.\n\n“It really is a beautiful fish,” says the captain. “I do not think that I could do it. And also we are out of dynamite. This is a candle. I took the wrong one.”\n\nEverybody looks at the candle. Somebody begins to laugh. It might be him.', options: [{ t: 'Watch it until the air runs out', to: 'shark.end' }], enter: (g) => (g.flags.shark = 'free') });
scene('shark.look', { title: 'Sixty meters down', text: '“Look at that, Steve,” you say.\n\nHe does not turn around. He holds quite still. The light goes over his face, and over it, and over it, all of those spots.\n\n“Yes,” says the captain at last. “I am looking.” He lets the match go out. “I am looking, Esteban. It took me a minute.”\n\nThe shark stays there for as long as you have air. It does not do anything. It lets itself be looked at.', options: [{ t: 'Go up', to: 'shark.end' }], enter: (g) => (g.flags.shark = 'free') });
scene('shark.sing', { title: 'Sixty meters down', text: 'You sing so low that it is not really a sound. It is more of a feeling in the seat.\n\nThe shark puts its nose against the glass. Eleven people stop breathing. Then it hums back, the same note, and a second one below it, and it is a harmony, and it is PERFECT, and you know that you will spend the rest of your life trying to find somebody else who can do that.\n\nThe captain puts the match away. “Did you see that?” he whispers. “It has been wanting to sing with somebody. All this time.”', options: [{ t: 'Go up', to: 'shark.end' }], enter: (g) => (g.flags.shark = 'free') });
scene('shark.fight', { title: 'Sixty meters down', text: 'He lights it.\n\nThe small flame is the brightest thing for a hundred kilometers. The eye outside gets very narrow. “I think,” says the cook, “that it remembers you.”\n\nThe first hit turns the bell upside down.', options: [{ t: 'Out of the bell, and at it', fight: 'jaguar', to: 'shark.dead', ran: 'shark.up' }] });
scene('shark.up', { title: 'At sea', text: 'You come up in a storm of bubbles, all eleven of you, hanging on to a chair. Below you the light gets smaller, and turns, and waits.\n\n“Again,” says the captain, with blue lips. “Tomorrow.” But he does not look down.', options: back });
scene('shark.dead', { title: 'Sixty meters down', enter: (g) => ((g.flags.shark = 'dead'), give(g, 'growler')), text: 'It takes a long time to go out. It does it spot by spot, from the tail to the head, like a town in which people are going to bed. Then it is just dark, and you are holding on to something very large and very still.\n\nIn the bell nobody says anything.\n\n“Well,” says the captain. He looks at his hands. “That is that.” He waits for a moment, as if there should be something else. “I thought,” he says, “that he would feel closer.”', options: [{ t: 'Go up', to: 'shark.end' }] });
scene('shark.end', {
	title: 'Port Zissou',
	enter: (g) => {
		pass(g, 14);
		gold(g, 150);
		give(g, 'soda', 2);
		if (g.flags.shark === 'free') {
			g.hero.stats.constitution += 1;
			note(g, 'You can hold your breath for four minutes. Constitution +1.', 'good');
			full(g);
		}
		finish(g, 'shark');
	},
	text: (g) => `The whole town is standing on the pier. Somebody has told them. ${g.flags.shark === 'free' ? '“Did you get it?” they yell.\n\n“There is no such fish,” says Captain Steve.\n\nHe comes down the plank with ' + (g.flags.ned === 'told' ? 'his hand on Ned’s shoulder' : 'a red hat in his hand, and it is not his') + '. A small girl is standing in the way, and she holds up a drawing. It has eleven meters, and spots, in yellow. He goes down on one knee, and looks at it for a long time.\n\n“The tail is longer,” he says to her. “But you have got the eyes.”' : 'They have hung up flags. The captain walks between them with his collar up. A small girl is standing in the way. She is holding a drawing of a fish with yellow spots.\n\n“Did you see it?” she asks.\n\n“Yes,” says Captain Steve. He steps around her. “You would have liked it.”'}

That evening the man with the guitar sits on the roof again, and plays the one about the starman. You still do not understand a word. Next to you the captain moves his lips.

“What is it about?” you ask.

“I have no idea,” he says. “I think that he makes it up.”${g.flags.shark === 'free' ? '\n\nFar out, for a second, there is a yellow light under the water.' : ''}

This was an adventure.`,
	options: back,
});

// ================================================================ the Tallest Stump

visit('endor', 3, { when: (g) => !g.quests.trees, t: 'Ask why everybody has an axe on his knees', to: 'trees.inn', look: 'Nobody is singing tonight. They all sit with their backs to the wall and their axes on their knees, and they are looking at the window. It is boarded up. From the inside.' });
scene('trees.inn', {
	title: 'The Lumberjack Inn',
	enter: (g) => begin(g, 'trees'),
	text: (g) => `“It is the forest,” says the foreman. He has shoulders like a wardrobe, and he is whispering. “It has started to hit back.”

First the axes went missing. Then the lunches. Then, last Wednesday, a log rolled down the hill that nobody had cut, and it went through the shopping.

“We are okay,” says the foreman. “We always were. One tree, one new tree, that was the rule. My grandfather planted half of this. But then the west began to burn, and everybody needs planks, and a man came, in a green suit, with a contract.” He gives you a piece of paper. It has a smiling tree on it. ONCE-LER & SONS. EVERYBODY NEEDS A THNEED.

“What is a thneed?” asks ${name(g)}.

“We have cut nine hundred trees for it,” says the foreman, “and we do not KNOW.” He looks at the window. “He has got a machine now. It does not need us any more. It is going up to the old wood tomorrow, where the Stump is. And whatever lives there...” Something outside scratches slowly along the wall. All the axes go up at once. “It thinks that it is US.”`,
	options: [{ t: 'Go out, and see what is scratching', to: 'trees.out' }, { t: 'Look for the man in the green suit', to: 'trees.suit' }],
});
visit('endor', 3, { when: (g) => g.quests.trees === 'open' && !g.flags.treesUp, t: 'Go into the forest', to: 'trees.out' });
scene('trees.suit', { title: 'The sawmill', enter: (g) => (g.flags.onceler = true), text: 'He is standing on a box in front of the mill, and he is so friendly that it takes a while before you notice that he is not listening.\n\n“Growth!” says the man in the green suit. “Do you know what grows? BUSINESS grows. A tree just stands there!” He shows you a thneed. It is pink, and has too many holes. It is a shirt, he says. It is a sock, a glove, a hat, a curtain, a cover for a bicycle. You put it on. It is none of these things, and it itches.\n\nBehind him, under a cloth as large as a house, something is breathing out steam.\n\n“And that?” you ask.\n\n“That is the Leveler,” says the man, as proud as a father. “It cuts, it saws, it packs. It does not eat, it does not sleep, and it does not ask what a thneed is.”', options: [{ t: 'Go up to the old wood before it does', to: 'trees.out' }] });
scene('trees.out', {
	title: 'In the trees',
	enter: (g) => ((g.flags.treesUp = true), pass(g, 5)),
	text: (g) => `It is a small person with fur, a hood, and a spear with a very small point. It looks at you. It looks at ${name(g)}. It says “Yub yub”, sadly, and it takes ${name(g)} by one finger, and walks into the forest.

You go behind them. The trees get thicker, and then older. In the end they are so old that they have faces, if you do not look directly at them.

There is a stump. It is as wide as a market square. This was the tallest tree of the world once, and it is still wider than all the others are high. Around it sits everybody. You had not known that there were so many. The small furry people. Elves, looking down on them. Boars as large as wagons. Little white things that rattle their heads. In the middle of the stump sits a short orange man with a mustache, and he is furious.

“I SPEAK FOR THE TREES!” he yells at you. “And do you know what they SAY? You cannot IMAGINE the LANGUAGE!”

“They have come with an axe,” says a girl with red paint on her face. She is sitting on a white wolf. She has a knife. “I say that we begin with these two.”`,
	options: [
		{ t: 'Tell them about the machine', roll: ['charm', 13], to: 'trees.heard', no: 'trees.nobody' },
		{ t: 'Put your weapon down on the stump', to: 'trees.down' },
		{ t: 'Speak to them in Elvish. You have read a book', roll: ['intelligence', 14], to: 'trees.elvish', no: 'trees.elvish2' },
		{ t: 'Point at your companion. They think that this is a god', to: 'trees.god' },
	],
});
scene('trees.heard', { title: 'The Tallest Stump', text: 'You tell them about the green suit, and the contract, and the thing under the cloth. While you talk, the rattling stops, and the boars put down their ears.\n\n“So it is not the lumberjacks,” says the girl slowly.\n\n“They sleep all night,” you say, “and they work all day. They are OKAY.”', options: [{ t: 'What now?', to: 'trees.council' }] });
scene('trees.nobody', { title: 'The Tallest Stump', enter: (g) => health(g, -12), text: '“LIES!” yells the orange man, and somebody throws a pine cone, and then everybody throws a pine cone. They have a great many pine cones.\n\nWhen it stops, you are still standing there. This seems to make an impression.\n\n“This one did not run away,” says one of the boars. “They usually run away.”', options: [{ t: 'Say it again, slowly', to: 'trees.council' }] });
scene('trees.down', { title: 'The Tallest Stump', enter: (g) => (g.flags.treesTrust = true), text: 'You put it down. It is very quiet. It makes a small click on the old wood.\n\nThe girl gets off the wolf. She goes around you once, and looks at your hands, and smells at your hair. “Afraid,” she says, “and did it anyway.” It is the friendliest thing that she has said to a human for ten years.', options: [{ t: 'Tell them about the machine', to: 'trees.council' }] });
scene('trees.elvish', { title: 'The Tallest Stump', enter: (g) => (g.flags.treesTrust = true), text: 'You say it slowly, with all of the little marks above the letters. It means: a star shines on the hour of our meeting.\n\nThe elves lean forward. “He has got an ACCENT,” says one of them, delighted. “It is awful. It is like a dog walking on its hind legs. Do say something else!”', options: [{ t: 'Tell them about the machine', to: 'trees.council' }] });
scene('trees.elvish2', { title: 'The Tallest Stump', text: 'You say it slowly, with all of the little marks above the letters.\n\nThere is a terrible silence.\n\n“You have just told my mother,” says an elf, “that she is a very good cheese.”\n\n“She IS,” says another one thoughtfully, and somehow that breaks the ice.', options: [{ t: 'Tell them about the machine', to: 'trees.council' }] });
scene('trees.god', { title: 'The Tallest Stump', text: (g) => `Two hundred small furry people see ${name(g)}, and fall on their faces.

${name(g)} clears ${{ Sarah: 'her', Willow: 'her' }[name(g)] ?? 'his'} throat. “Er,” says the god. “Listen to my friend.”

It is the shortest commandment that they have ever had. They write it down.`, options: [{ t: 'Tell them about the machine', to: 'trees.council' }] });
scene('trees.council', {
	title: 'The council',
	text: (g) => `Then they hold a council. It takes the whole night. The very old trees at the edge want to say something, too, and they are only at “good morning” when it is already getting light.

“We could wait,” say the elves. “In four hundred years there will be nothing left of him.”

“We could eat them all,” says the largest boar. There is something wrong with him. A black worm of smoke is crawling over his side, and he has not stopped looking at you.

“Yub,” say the furry people. They have a plan. They have built a model, with little logs on strings. It seems to work by hitting things from both sides at the same time.

“UNLESS,” says the orange man. Everybody turns around. He has said it very quietly, and he looks surprised himself. “Unless somebody like YOU cares a whole awful lot,” he says to you. “I have been wanting to say that to somebody for years.”

Below, in the valley, a whistle goes. Birds fly up out of a hundred trees at once. It is coming.${g.flags.onceler ? ' You know what is under the cloth.' : ''}`,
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
	text: 'He is as large as a barn, and he is dying, and it makes him angry. When you come closer, you see it: there is a piece of iron in his side. It has the picture of a smiling tree on it.\n\n“Humans,” he says. The black worms come out of the wound, and reach for your hand. “I will hate you until there is nothing left of me but the hating.”',
	options: [
		{ t: 'Pull it out', roll: ['strength', 14], to: 'trees.boarok', no: 'trees.boarbad' },
		{ t: 'Pray over him', when: (g) => is(g, 'cleric', 'paladin'), to: 'trees.boarok' },
		{ t: 'Step back. There is nothing that you can do', to: 'trees.council' },
	],
});
scene('trees.boarok', { title: 'The boar', enter: (g) => ((g.flags.boar = 'saved'), give(g, 'elixir')), text: 'You take hold of it with both hands. It burns. You do not let go. You think of a very stuck jar.\n\nThe iron comes out with a sound that you will not describe to anybody. The black worms fall down, and are ash before they touch the moss. The boar breathes in. It takes about a minute.\n\n“It is quiet,” he says. “In here.” He puts his forehead against your chest, very carefully, and you go two meters backwards. “I will carry you,” says the boar, “into the teeth of that thing, if you like.”\n\nOne of the small white rattling things puts a bottle at your feet, and runs away.', options: [{ t: 'Back to the council', to: 'trees.council' }] });
scene('trees.boarbad', { title: 'The boar', enter: (g) => ((g.flags.boar = 'lost'), health(g, -20)), text: 'It breaks off in your hand. He screams, and turns around, and for a moment there is no boar any more, there is only something black with a great many legs. Then the girl is there, on his neck, holding on to his ears, and singing, and he gets quiet, and lies down.\n\nHe does not get up again. She stays there for a while.\n\n“You tried,” she says, without looking at you. “That is more than they do.”\n\nThe black has left a mark on your arm. It itches when somebody is lying.', options: [{ t: 'Back to the council', to: 'trees.council' }] });
scene('trees.jacks', { title: 'The Lumberjack Inn', enter: (g) => ((g.flags.jacks = true), pass(g, 2)), text: 'You run down the hill, and kick in the door. Forty axes point at you.\n\n“The forest does not want to hurt you,” you say, out of breath. “It wants you to HELP.”\n\nNobody moves. The foreman looks at the plank on the wall over the bar. His grandfather’s name is in it, and a date, and under it, in small letters: AND ONE NEW TREE.\n\nHe gets up. All of them get up. Some of them are wearing suspenders, and one of them, under his work clothes, a dress, and it suits him.\n\n“I never wanted to do this job in the first place,” says the foreman. “I wanted to be...” He thinks. “No. I did want to do this. But PROPERLY.”', options: [{ t: 'Up the hill, all of you', to: 'trees.stand' }] });
scene('trees.logs', { title: 'The old wood', enter: (g) => (g.flags.logs = 'good'), text: 'You look at the model, and move one of the little logs a finger’s width to the left. Two hundred small furry people say: “Ooooh.”\n\nIt takes three hours, forty ropes, and two trees that were already dead, and had been asked. Then you lie in the ferns and wait. The ground begins to shake.', options: [{ t: 'Wait. Wait. NOW', to: 'trees.stand' }] });
scene('trees.logs2', { title: 'The old wood', enter: (g) => ((g.flags.logs = 'bad'), health(g, -14)), text: 'You look at the model, and move one of the little logs a finger’s width to the left.\n\nThat was the wrong log. You find out during the test. When they have dug you out, somebody pats your knee with a small paw.\n\nThe ground begins to shake.', options: [{ t: 'No time for a second test', to: 'trees.stand' }] });
scene('trees.stand', {
	title: 'The Leveler',
	text: (g) => `It comes through the trees as if they were wheat. It is as high as a church, and made of iron, and it has saws in the front and a chimney on the top. Behind it, where there was a forest, there is a road with nothing on it, and at the end of that road, very neatly packed, a great many boxes.

You step out in front of it. ${g.flags.jacks ? 'To the left and right of you, forty lumberjacks step out, too.' : `${name(g)} steps out, too. You had not asked.`}${g.flags.boar === 'saved' ? ' Next to you something as large as a barn paws the ground, and snorts.' : ''}

The machine stops. High up, a small window opens, and a green hat looks out.

“You are standing in front of PROGRESS!” calls the man in the green suit.

“Yes,” you say. It is not a good line. But you stay there.

The window closes. The saws begin to turn.`,
	options: [
		{ t: 'Fight', fight: 'leveler', edge: (g) => ({ ...((g.flags.logs === 'good' || g.flags.boar === 'saved') && { health: 0.75 }), ...(g.flags.logs === 'good' && { held: true }), ...(g.flags.jacks && { charge: true }) }), to: 'trees.end', ran: 'trees.ran' },
		{ t: 'Throw a thneed into the chimney', when: (g) => g.flags.onceler, roll: ['dexterity', 15], to: 'trees.thneed', no: 'trees.missed' },
	],
});
scene('trees.ran', { title: 'Endor Hollow', text: 'You run, and the forest closes behind you, as well as it can. For one night it holds. In the morning you hear the whistle again.', options: [{ t: 'Catch your breath', to: 'town' }] });
visit('endor', 3, { when: (g) => g.quests.trees === 'open' && g.flags.treesUp, t: 'Go back up. The machine is still there', to: 'trees.stand' });
scene('trees.missed', { title: 'The Leveler', enter: (g) => health(g, -12), text: 'It flies beautifully. It is not a shirt, and not a hat, but for one moment it is a bird. Then it lands on your own head, and you walk into a saw. Only a small one.', options: [{ t: 'Fight', fight: 'leveler', to: 'trees.end', ran: 'trees.ran' }] });
scene('trees.thneed', { title: 'The Leveler', text: 'You take out the thneed, the pink one, with the holes. You roll it into a ball. You throw it, in a high arc, and it opens in the air, and settles on the chimney like a hat.\n\nIt fits perfectly.\n\n“So THAT is what it is for,” says somebody next to you.\n\nThe machine breathes in. It does not breathe out. It gets rounder. A rivet goes past your ear. Then the Leveler sits down in the ferns, with a long sigh, and falls apart into its parts, one after the other, down to the smallest screw.', options: [{ t: 'Pick up your hat', to: 'trees.end' }] });
scene('trees.end', {
	title: 'The Tallest Stump',
	enter: (g) => {
		pass(g, 10);
		gold(g, 120);
		give(g, 'potion', 3);
		if (g.flags.boar === 'saved' || g.flags.treesTrust) {
			g.hero.stats.dexterity += 1;
			note(g, 'The forest shows you how to walk without a sound. Dexterity +1.', 'good');
		}
		clue(g, 'nest', { egg: 'The oldest tree in Endor Hollow, very slowly: the dragon had something round with her. Short people came with lamps. They went southwest.', hoard: 'The oldest tree in Endor Hollow, very slowly: men with the faces of pigs carried gold past here, by night, to the southeast.', tunnel: 'The oldest tree in Endor Hollow, very slowly: something runs through the mountain now, on iron. The roots can feel it. So can she.' }[g.motive]);
		finish(g, 'trees');
	},
	text: (g) => `That night there is a party. It has drums made of helmets, and lights between the trees, and everybody dances with everybody, and even the elves tap one foot, each of them hoping that the others have not seen it.

The man in the green suit is sitting on the edge of the stump, with a blanket around him. All of his boxes are open. Somebody is explaining to him what a thneed is NOT.

“I only wanted to make something that everybody needs,” he says.

The orange man looks at him for a long time. Then he puts something into his hand. It is small, and round, and it is the last one.

“It is not a tree,” says the orange man. “It is a seed. Plant it. Give it water. And I will be watching you, you green...” He says a word that he has learned from the trees.

The foreman has taken the plank off the wall of the inn. They have written new names on it. Yours is one of them, a little crooked, and under it, in small letters, it says: AND NINE HUNDRED NEW TREES.

At the edge of the light one of the old trees bends down to you. It has something to tell you. It has been working on it since yesterday morning.`,
	options: [{ t: 'Listen. It takes until breakfast', to: 'town' }],
});

// ================================================================ the five who walked out

visit('bartertown', 1, { when: (g) => !g.quests.road, t: 'A woman with one arm wants to talk to you', to: 'road5.furiosa' });
scene('road5.furiosa', {
	title: 'Behind the Thunderdome',
	enter: (g) => begin(g, 'road'),
	text: (g) => `She has black grease on her forehead, one arm made of iron, and no time.

“You fight,” she says. “I have seen you walk. Can you also keep your mouth shut?”

“Yes,” you say.

She waits. You do not say anything else. She nods.

Behind her stands a wagon. No, it is larger than a wagon. It is a house on eight wheels, with twelve horses in front and spikes all around, and a tank on it that says MILK. She knocks on the tank, twice, and then once. A lid opens. Five faces look out.

They are five young women, all in white, and they have not had shoes on for a long time.

“There is a rock in the desert, two days south,” says the woman with the iron arm. “A man sits on it. He owns the water there. He turns it on for one minute a day, so that everybody can see that it is his. He thought that he owned them, too.” On the inside of the tank somebody has written, with a finger, in the dust: WE ARE NOT THINGS.

“They walked out last night,” says Furiosa. “He will come after them with everything that has wheels. I am taking them to a green place, on the other side of the desert. I need somebody for the roof.”

${name(g)} is already climbing up.`,
	options: [
		{ t: 'Climb up after your companion', to: 'road5.start' },
		{ t: 'Ask what it pays', to: 'road5.pay' },
		{ t: 'You need a day to get ready', to: 'town' },
	],
});
visit('bartertown', 1, { when: (g) => g.quests.road === 'open', t: 'Climb onto the wagon with the milk', to: 'road5.start' });
scene('road5.pay', { title: 'Behind the Thunderdome', text: '“Pay,” says Furiosa.\n\nShe looks at you. The five of them look at you. The horses look at you. One of the women is holding her stomach with both hands, and you see that there are really six of them.\n\n“I withdraw the question,” you say.\n\n“Good,” says Furiosa. “It pays two hundred.”', options: [{ t: 'Get on the roof', to: 'road5.start' }] });
scene('road5.start', {
	title: 'The desert road',
	enter: (g) => pass(g, 6),
	text: (g) => `You are three hours out when you see the dust.

It is behind you, and it is as wide as the horizon. Then you hear it. It is drums. It is really drums. There is a wagon full of drummers, and in front of the drummers, on ropes, in red underwear, hangs a man with no eyes, and he is playing a lute with two necks. Fire comes out of it.

“Why?” you ask.

“You heard him,” says Furiosa. “Did you ask yourself WHETHER he is coming?”

They are pale, and bald, and very young, and they stand on poles that swing back and forth over the wagons. One of them sprays silver paint on his mouth. “WITNESS ME!” he screams, and jumps.

“Witnessed,” say the others, and bow their heads for half a second, and go on.

“Lizard!” calls Furiosa to you. “On the left!” It is not a lizard. It is a boy with a spear, and he is already on the roof.`,
	options: [
		{ t: 'Fight them off', fight: 'warboys', to: 'road5.nux', ran: 'road5.fell' },
		{ t: 'Cut the rope of the lute player', roll: ['dexterity', 15], to: 'road5.lute', no: 'road5.fell' },
		{ t: 'Play against him', when: (g) => bard(g), to: 'road5.duel' },
	],
});
scene('road5.lute', { title: 'The desert road', text: 'You throw a knife over sixty meters of moving air, and cut the one rope that holds the man with the lute.\n\nHe swings to the left, in a long, burning arc, without missing a note. He goes through the drummers. The drummers go through the horses. The music stops, and forty wagons, which have been driving in time for ten years, no longer know when to turn.\n\nYou hear it for quite some time.', options: [{ t: 'One of them is still on your roof', to: 'road5.nux' }] });
scene('road5.duel', { title: 'The desert road', text: 'He plays a run with fire at the end. You play it back, faster, with one string. He turns his face to you. He has no eyes, but you have never been so looked at.\n\nHe plays. You play. The boys on the poles have stopped swinging. The drummers have changed sides. For eleven minutes, at full gallop, it is not a war any more, it is the best concert that this desert has ever had, and then a rock comes, and you see it, and he does not.\n\nThey give him a minute of silence. He deserves it.', options: [{ t: 'One of them is still on your roof', to: 'road5.nux' }] });
scene('road5.fell', { title: 'The desert road', enter: (g) => health(g, -18), text: 'You fall off the roof. Somebody catches your foot. It is one of the five, the smallest one, with red hair, and she pulls you in through the lid like a sack of flour.\n\n“You are heavy,” she says, “for a hero.”', options: [{ t: 'Back up', to: 'road5.nux' }] });
scene('road5.nux', {
	title: 'The desert road',
	text: `One of the pale boys is lying on the roof with his face down. He is not hurt. He is only very sad.

“He looked at me,” says the boy. His name is Nux. “The old man. He LOOKED at me, and I tripped.” There are two little lumps on his neck, with faces drawn on them. He says that they are called Larry and Barry. “I was going to die historic. Now I do not even know what day it is.”

The girl with the red hair sits down next to him. She does not say anything. She puts one finger on Larry.

In front of you the sky has gone brown from the bottom to the top. It is a wall, and it is moving, and there is lightning in it, and inside of the lightning you can see whole trees going around.

“Oh,” says Nux, and he sits up. “What a day. What a LOVELY day.”

“Left is the canyon,” calls Furiosa. “There are people in it, with rocks. Right is the salt, and nobody has ever crossed it. Or straight on.”`,
	options: [
		{ t: 'Straight on, into the storm', roll: ['constitution', 14], to: 'road5.storm', no: 'road5.storm2' },
		{ t: 'Left, through the canyon', to: 'road5.canyon' },
		{ t: 'Throw the boy off first', to: 'road5.off', do: (g) => (g.flags.nux = 'off') },
	],
});
scene('road5.off', { title: 'The desert road', text: 'You help him off the roof, at low speed, onto something soft. He stands there in the dust with his arms hanging down, and gets smaller.\n\nThe girl with the red hair looks at you, and does not say anything for a day.', options: [{ t: 'Straight on, into the storm', roll: ['constitution', 14], to: 'road5.storm', no: 'road5.storm2' }, { t: 'Left, through the canyon', to: 'road5.canyon' }] });
scene('road5.storm', { title: 'Inside of the storm', text: 'There is no up in here. There is sand, and there is light, and it is every color that a bruise can have. A wagon flies past you, over your head, quite slowly, with all of its people. One of them waves.\n\nYou hold on to a chain. You count. You think of soup.\n\nThen, from one breath to the next, it is over, and there are stars. A great many stars. Behind you a hand comes out of the sand, and then the rest of your companion, spitting.', options: [{ t: 'Is everybody there? Count again', to: 'road5.night' }] });
scene('road5.storm2', { title: 'Inside of the storm', enter: (g) => health(g, -22), text: 'There is no up in here. You find that out when you let go.\n\nYou come to yourself in the night, under a small hill of sand that has your shape. You are chained to a door. It is not your door. In the distance somebody is calling your name, and somebody is washing her feet with a hose, and you have never seen anything as beautiful as that hose.', options: [{ t: 'Drag the door over there', to: 'road5.night' }] });
scene('road5.canyon', {
	title: 'The canyon',
	text: (g) => `A man is standing on the rocks, on a motor made of bones. He wants all of the milk. That was the deal.

“It is not milk,” says Furiosa.

“It was a DEAL,” he yells, and sees the five faces, and understands what they are worth, and to whom.

Behind you the drums come closer. In front of you the rocks begin to fall.`,
	options: [
		{ t: 'Up the wall, and take the rocks away from them', fight: 'bandits', to: 'road5.arch', ran: 'road5.arch2' },
		{ t: 'Drive. Just DRIVE', roll: ['speed', 14], to: 'road5.arch', no: 'road5.arch2' },
	],
});
scene('road5.arch', { title: 'The canyon', text: 'You go through under the last arch with a hand’s width on each side. Furiosa does not turn around. She lifts the iron arm, and pulls a chain, and behind you, very slowly, the entire canyon sits down.\n\nThe drums stop. Then, on the other side, you hear them begin again, angrily, with shovels.', options: [{ t: 'Into the night', to: 'road5.night' }] });
scene('road5.arch2', { title: 'The canyon', enter: (g) => health(g, -16), text: 'You go through under the last arch with less than nothing on each side. You leave the mirrors there, and the paint, and some skin.\n\nBut behind you the canyon sits down, and it does not get up again.', options: [{ t: 'Into the night', to: 'road5.night' }] });
scene('road5.night', {
	title: 'The blue night',
	enter: (g) => pass(g, 12),
	text: (g) => `At night the desert is blue. You drive without lamps. Everybody is awake, and nobody talks.

Toward morning there is a tower of wood, and on it a woman, calling for help. “It is a trap,” you say.

“I know,” says Furiosa. She gets down, and says a name to the empty dunes: her own, and that of her mother.

One after the other they come out, on horses, seven of them. The youngest is seventy. They have rifles, and faces like maps. One of them takes Furiosa’s head in both of her hands. “It has been so long,” she says.

“I have brought them,” says Furiosa. “To the green place. I cannot wait until they see it.”

The old women look at each other.

“But you came past it,” says one of them quietly. “The place with the crows. The mud, with the dead trees. The water went bad. That was it, child.”

Furiosa walks out into the sand. She walks quite far. She takes off the iron arm, and lets it fall, and goes down on her knees, and then you hear her. You have heard the dragon since then, and it was not as loud.

${name(g)} looks at you. It is one of those moments in which somebody has to say something.`,
	options: [
		{ t: '“There is a green place. It is where we came from. He is sitting on it”', to: 'road5.back' },
		{ t: 'Say nothing. Go out there, and sit down next to her', to: 'road5.sit' },
	],
});
scene('road5.sit', { title: 'The blue night', enter: (g) => (g.flags.sat = true), text: 'You sit there for an hour. The sun comes up. She has stopped a while ago.\n\n“You know,” says Furiosa, “hope is a mistake. If you cannot fix what is broken, you go mad.”\n\n“There is water on that rock,” you say. “There are plants up there. I have seen it from the road. And everybody who could hold it is out here in the desert, looking for us.”\n\nShe looks at you. Slowly, she begins to put the arm back on.', options: [{ t: 'Turn around', to: 'road5.back' }] });
scene('road5.back', {
	title: 'The way back',
	text: (g) => `“You want to go BACK?” says the girl with the red hair.

“He has the only water,” you say. “And there is nobody at home. He has taken all of them with him. We drive straight through the middle, and close the canyon behind us.”

It is quiet. Then the oldest of the old women laughs. She has a bag on her knees, and in the bag are seeds. She has carried it for forty years. “I have tried to plant them everywhere,” she says. “Nothing takes. The ground is sour.” She pats the bag. “I would like to try it up there.”

${g.flags.nux === 'off' ? '' : '“I can get the horses to run faster,” says a voice from under the wagon. It is Nux. Nobody had asked him to stay, and nobody has asked him to leave. “I know what they like,” he says, and goes red up to the ears.\n\n'}You turn the wagon around. In front of you, small, in the whole width of the morning, is the dust.

He is in the first wagon. You can see him now. He is old, and wears armor that somebody else has to close for him, and over his mouth a mask made of the teeth of horses.`,
	options: [
		{ t: 'Straight through the middle', fight: 'oldjoe', edge: (g) => ({ ...(g.flags.sat && { charge: true }), ...(g.flags.nux !== 'off' && { less: ['warboy'] }) }), to: 'road5.won', ran: 'road5.again' },
		{ t: 'Jump over to his wagon, and take the mask', roll: ['strength', 16], to: 'road5.mask', no: 'road5.nomask' },
	],
});
scene('road5.again', { title: 'The desert road', text: 'You turn off into the dunes with half a wheel. They lose you in the dark.\n\n“Tomorrow,” says Furiosa. She is repairing her own arm with her teeth. “I know a short cut to Bartertown. Get some sleep. Get some potions. Then we do it again, but better.”', options: [{ t: 'To Bartertown', to: 'town' }] });
visit('bartertown', 1, { when: (g) => g.quests.road === 'open' && g.seen['road5.back'], t: 'Do it again, but better', to: 'road5.back' });
scene('road5.nomask', { title: 'The way back', enter: (g) => health(g, -20), text: 'You land on his wagon. That was the good part. A very large son is standing there. He has a very small vocabulary, and says his one sentence, and throws you back over to your own roof.', options: [{ t: 'Then the other way', fight: 'oldjoe', to: 'road5.won', ran: 'road5.again' }] });
scene('road5.mask', { title: 'The way back', text: 'You land on his wagon with both feet. He turns around. His eyes are very pale, and over the teeth of the mask they are surprised.\n\n“Remember me?” calls Furiosa, from the other side.\n\nShe has a hook on a chain. She puts the hook into the mask. The other end of the chain is already on a wheel.\n\nIt goes very quickly.', options: [{ t: 'Look away', to: 'road5.won' }] });
scene('road5.won', {
	title: 'The rock',
	enter: (g) => {
		pass(g, 18);
		gold(g, 200);
		give(g, 'growler');
		if (!g.flags.horse) {
			g.flags.horse = true;
			note(g, 'One of the twelve horses is yours now, for good.', 'good');
		}
		g.hero.stats.strength += 1;
		note(g, 'You have held on to a wagon for two days. Strength +1.', 'good');
		full(g);
		finish(g, 'road');
	},
	text: (g) => `You come to the rock in the evening. Thousands of people are standing below it, gray with dust, with bowls in their hands. They see the wagon, and take a step back.

Furiosa pulls the cloth off what is lying on the front.

For a moment you hear only the wind. Then somebody says it, and then everybody says it, and it is not a battle cry, it is almost a question: “He is dead?”

${g.flags.nux === 'off' ? 'The girl with the red hair stands on the wagon, and looks along the road behind you. It is empty.' : 'Nux did not come through the canyon. Somebody had to turn the last wagon around, so that the way was closed, and he was sitting at the reins. He had looked at the girl with the red hair, and lifted one finger, and pointed at her. “Witness me,” he had said, quite softly. She did. She still does.'}

Up on the rock somebody has found the wheel for the water. They do not turn it on for a minute. They turn it on, and break off the wheel.

They let down a platform. The five go up, and the old women with their bag. Furiosa stands between them. She looks for you, in all of the faces, and finds you at the very edge, where you have been trying to leave without anybody seeing it.

You nod. She nods.

It was a good conversation. You ride back to Bartertown, and there is a green spot on the map, where there was none before.`,
	options: back,
});
