// The five bosses, Cid and the Citadel, the three reasons for the dragon's rage,
// Crom's Gate, the dragon herself, and what became of everybody.
import { arrive, bard, clue, deeds, done, ENCOUNTERS, finish, give, go, gold, has, health, is, keys, mate, note, NEEDED, onward, pass, pick, price, QUESTS, scene, sleep, take, VISITS } from '../game.js';
import { figures } from '../combat.js';
import { CLASSES, WEAPONS } from '../rules.js';
import { placeById } from '../world.js';
import { startClimb } from './jobs.js';
import { found } from './echoes.js';

const visit = (at, spot, v) => VISITS.push({ at, spot, ...v });
const back = [{ t: 'Go on', to: 'town' }];
const name = (g) => mate(g).name;
/** Goes on with the journey, or into the town if there is none. */
export const onroad = [{ t: 'Go on', to: 'road.on' }];
const sarah = (g) => is(g, 'wizard', 'ventriloquist', 'bard');

// ================================================================ the Xenomorph

scene('arrive.black-mines', {
	title: 'The Mines of the Black Dwarves',
	text: (g) => `The dwarves have moved out. Their beds stand in the snow, in rows, made. Their king sits on a chest of drawers with a blanket around his shoulders.

“We dug too greedily,” he says.

“And too deep?”

“No, the depth was fine.” He looks at the door. “There were eggs. Leathery ones, about so high. Durin leaned over one, to see whether it was worth anything.” He is quiet for a while. “It hugged his face. We thought that it was being friendly.”

Eighty dwarves look at ${bard(g) ? 'your hair' : 'your weapon'}, and then at the snow.

“Whoever gets our mine back,” says the king, “can have the key. The one for up there. My grandfather made it, so that nobody would ever go up by accident.”`,
	options: [{ t: 'Say that you will have a look', to: 'town' }, { t: '“Burn it all, from above. It is the only way to be sure”', to: 'xeno.orbit' }],
});
scene('xeno.orbit', { title: 'The Mines of the Black Dwarves', text: '“From above?” says the king.\n\n“From orbit, ideally.”\n\nThey talk about it, in a circle, for some time. Then the king comes back. “We LIVE here,” he says.', options: back });
const hunted = (g) => !g.bosses.xenomorph;
visit('black-mines', 2, { when: hunted, t: 'Go down the main shaft', to: (g) => (g.seen['mine.3'] ? 'xeno.shaft' : 'mine.1'), look: 'The lift still works. You wish that it did not.' });
visit('black-mines', 4, { when: hunted, t: 'Crawl through the vents', roll: ['dexterity', 14], to: 'xeno.vents', no: 'xeno.ventsbad' });
visit('black-mines', 5, { when: hunted, t: 'Do not lean over them', to: 'xeno.eggs', look: 'A hall full of eggs, in a warm fog. They are closed. When you look at one, it opens a little, politely, like somebody holding a door.' });
visit('black-mines', 6, { when: hunted, t: 'Wait for it here', to: 'xeno.shaft', look: 'The walls are not rock any more. They are ribs, or pipes, or both. Something has been building. Game over, man, somebody has scratched into the floor. Game over.' });
visit('black-mines', 5, { when: (g) => !hunted(g), look: 'The dwarves are frying the eggs. “Waste not,” says the king. You are not hungry.' });
visit('black-mines', 6, { when: (g) => !hunted(g), look: 'They are turning the nest into a ballroom. It already had the ceiling for it.' });
scene('xeno.eggs', { title: 'The hatchery', enter: (g) => (g.flags.eggs = true), text: 'You do not lean over them. It is the hardest thing you have ever not done.\n\nBehind the last row you find a very small girl of the dwarves, with a doll, and a beard that has only just begun.\n\n“They mostly come at night,” she says. “Mostly.”\n\nShe has been here for three weeks. She takes your hand, and shows you the ways that it uses. It is fast, she says. It always comes from above. When she is out of the door, eighty dwarves make a sound that you will never forget.', options: [{ t: 'Now you know where it will come from. Go and find it', fight: 'xenomorph', edge: { first: true }, to: 'xeno.won' }, { t: 'Rest first', to: 'town' }] });
scene('xeno.shaft', {
	title: 'The main shaft',
	text: (g) => `Down here it is dark, and warm, and something is dripping. The dripping stops when you stop.

${name(g)} is holding a small box that goes “beep” when something moves. It goes “beep”. Then it goes “beep beep”.

“It is nine meters away.” “Eight.” “Six.” “That cannot be right. That is inside the room.”

You both look at the ceiling.`,
	options: [
		{ t: 'Fight', note: 'it has heard you coming', fight: 'xenomorph', edge: { surprised: true }, to: 'xeno.won' },
		{ t: 'Close every tunnel but one, with ice', when: (g) => g.hero.spells.includes('ice'), to: 'xeno.sealed' },
		{ t: 'Do what Bill said: get it into a narrow place', when: (g) => g.flags.billAdvice, to: 'xeno.sealed' },
		{ t: 'Back up, very slowly', to: 'town' },
	],
});
scene('xeno.sealed', { title: 'One tunnel', text: 'You close the first tunnel. You close the second one. You hear it run behind the walls, looking for the third.\n\nThen there is only one way left, and it is as wide as a coffin, and you are standing at the end of it with a lamp.\n\nIt comes. It cannot turn. It cannot jump. It is still the worst thing you have ever seen, but now it is the worst thing you have ever seen in a pipe.', options: [{ t: 'Fight', note: 'no room for the second mouth', fight: 'xenomorph', edge: { noSpecial: true }, to: 'xeno.won' }] });
scene('xeno.vents', { title: 'The vents', text: '“Come out to the mines,” you mumble. “See the dwarves. Have a few laughs.” You push yourself forward on your elbows, with a lighter between your teeth.\n\nThrough a grate you see it. It is right under you, curled up, asleep, with its tail around itself. It almost looks sweet. It does not look sweet.', options: [{ t: 'Drop on it', fight: 'xenomorph', edge: { first: true }, to: 'xeno.won' }] });
scene('xeno.ventsbad', { title: 'The vents', text: 'You crawl for an hour. You turn a corner, and there is somebody else in the vent.\n\nIt had the same idea. It is much better at it.', options: [{ t: 'Fight, on your stomach', fight: 'xenomorph', edge: { surprised: true }, to: 'xeno.won' }] });
scene('xeno.won', {
	title: 'It is dead',
	enter: (g) => {
		give(g, 'xeno');
		note(g, 'You have the first key: black, heavy, and slightly warm.', 'big');
	},
	text: (g) => `It takes a long time to die, and it takes part of the floor with it.

The dwarves come down with lamps. They walk around it twice. Then the smith pulls out a hammer, and cannot help himself. “Look at that shell,” he says. “LOOK at it.”

By the evening he has made you something out of it. It is black, it has ribs, and nothing goes through it. “It will also make you faster,” says the smith. “We do not know why. We did not ask.”

The king gives you the key with both hands. ${g.flags.eggs ? 'The small girl gives you a hug, around the knee. ' : ''}“You are one of us now,” he says. You are twice as tall as he is. Everybody is too moved to mention it.`,
	options: back,
});

// ================================================================ Karen

visit('bayside', 3, { when: (g) => !g.bosses.karen, look: '“It wants to speak to somebody,” says a fisherman. “We sent the mayor. We sent the mayor’s deputy. It says that it wants somebody ABOVE them.”' });
visit('bayside', 4, { when: (g) => !g.bosses.karen, t: 'Walk out to the end of the pier', to: 'karen.pier' });
visit('bayside', 4, { when: (g) => g.bosses.karen, look: 'They have mended the pier. At the end of it stands a small box for complaints. Nobody has touched it.' });
visit('bayside', 7, { when: (g) => !g.bosses.karen, t: 'Go out with him', cost: (g) => price(g, 60), roll: ['constitution', 13], to: 'karen.boat', no: 'karen.sick' });
scene('karen.pier', {
	title: 'The end of the pier',
	text: (g) => `The water bulges. First come the arms. There are eight of them, and each one is pointing at you. Then comes the head. It is as big as a church, it has a haircut, and under the nose there is a white mustache that no wave has ever washed off. Nobody knows how. It is wet. It is always wet. The mustache is dry.

“FINALLY,” says Kra(cked-out) Karen. Her eyes look in two directions, and both of them are open very wide. “I have been waiting for a MONTH. Do you WORK here? I want to speak to the manager of this OCEAN. I have not slept since SPRING. I feel AMAZING.”

She sniffs. Somewhere, a sandbank disappears.

${name(g)} takes one step back. “You talk to her,” says ${name(g)}.`,
	options: [
		{ t: 'Fight her from the pier', note: 'solid ground, for now', fight: 'karen', to: 'karen.won' },
		{ t: 'Roll the barrel of bait into her mouth first', when: (g) => g.flags.barrel, do: (g) => (g.flags.barrel = false), to: 'karen.barrel' },
		{ t: 'Say that you will go and get the manager', to: 'karen.manager' },
	],
});
scene('karen.manager', { title: 'The end of the pier', text: '“I will WAIT,” says Karen. She takes hold of the pier with four of her arms, and pulls herself a little closer, and starts to tell the seagulls about you.\n\nBehind you, the harbor master is shaking his head. “We tried that on the second day,” he says.', options: back });
scene('karen.barrel', { title: 'The end of the pier', text: 'It has been in the sun since Kapa. The wood has gone soft, and hums.\n\n“Free sample,” you say.\n\nShe has swallowed it before you have finished the word. There is a silence. Then something starts to work, very deep down. Her face goes from white to green, and stops at a color that you have no name for. Only the mustache stays as it is.\n\n“I am going to leave,” says Karen, holding on to a ship, “a REVIEW.”', options: [{ t: 'Now', note: 'she starts at three quarters of her health', fight: 'karen', edge: { health: 0.75 }, to: 'karen.won' }] });
scene('karen.boat', { title: 'On the water', text: '“Farewell and adieu,” sings the man with the scars. The boat goes up, and comes down, and you do not go with it, you stay in the middle, like a plumb line.\n\nYou come at her from behind, out of the sun. From here you can reach the haircut.\n\n“Smile,” says the man.', options: [{ t: 'Strike', note: 'you go first, and reach her head', fight: 'karen', edge: { first: true, health: 0.9 }, to: 'karen.won' }] });
scene('karen.sick', { title: 'On the water', enter: (g) => health(g, -14), text: 'You are leaning over the side. You have been leaning over the side since the harbor.\n\nBetween two waves you see an eye, in the water, right under you. It looks at what you have just given it.\n\n“EXCUSE me?” says the sea.', options: [{ t: 'Wipe your mouth, and fight', fight: 'karen', edge: { surprised: true }, to: 'karen.won' }] });
scene('karen.won', {
	title: 'The harbor of Bayside',
	enter: (g) => {
		give(g, 'growler', 2);
		note(g, 'You have the second key: silver, wet, with a hair on it.', 'big');
	},
	text: `“This,” says Karen, going down, “is not OVER. I know people. I know a WHALE.”

The water closes. Something white floats on it for a moment, and is still a mustache, and then that sinks too.

The whole city comes out onto the pier. A brewer rolls two jugs toward you. They are ticking. “We made them for her,” he says. “Nobody had the arm. Boom growlers. You do not drink them. Well, one did.”

In one of the suckers sticks a key. It has been there for a long time. She had probably wanted to complain about the lock.`,
	options: back,
});

// ================================================================ the Terminator

ENCOUNTERS.push({ scene: 'term.meet', first: true, when: (g) => g.hero.level >= 3 && !g.bosses.terminator });
ENCOUNTERS.push({ scene: 'term.again', when: (g) => g.flags.stripped && !g.bosses.terminator && g.day > g.flags.stripped + 6 });
scene('term.meet', {
	title: 'On the road',
	text: (g) => `There is thunder, and blue light, and a round piece of the road is gone. In it kneels a very large man. He stands up. He has no clothes on, and it does not bother him, and that bothers you.

He walks up to you. He looks at your feet, your shoulders, and ${g.flags.horse ? 'your horse' : 'your walking stick'}, in that order.

“I need your clothes,” he says, “your boots, and your ${g.flags.horse ? 'horse' : 'motorcycle'}.”${g.flags.horse ? '' : '\n\n“My what?”\n\nHe thinks. “Your stick,” he says.'}${sarah(g) ? '\n\nBehind you, Dame Sarah has gone white. “I KNEW it,” she says. “I told them. I told ALL of them. Nobody ever listens about the machines.” And before you can say a word, she is already in the air.' : ''}`,
	options: (g) =>
		sarah(g)
			? [{ t: 'Go after her', note: 'she has struck first', fight: 'terminator', edge: { first: true }, to: 'term.won' }]
			: [
					{ t: 'Give him everything', to: 'term.give' },
					{ t: 'Refuse', fight: 'terminator', to: 'term.won' },
					{ t: 'Run for the smelter of the Golden Dwarves', roll: ['speed', 11], to: 'term.smelter', no: 'term.caught' },
				],
});
scene('term.give', {
	title: 'On the road',
	enter: (g) => {
		g.flags.stripped = g.day;
		g.flags.horse = false;
		if (g.hero.armor.id === 'xeno') g.flags.kept = true;
		else g.hero.armor = { id: CLASSES[g.hero.cls].armor, up: Math.max(0, g.hero.armor.up - 1) };
	},
	text: (g) => `He puts everything on, there on the road. It should not fit him. It looks fantastic.${g.flags.kept ? ' Only the black armor he gives back. “It is a mimetic problem,” he says. You nod, as if you knew.' : ''}

He takes your sunglasses out of your bag. You did not know that you had sunglasses.

“I will be back,” he says.

“Please do not,” says ${name(g)}.

In the next village somebody lends you a coat. It is orange.`,
	options: onroad,
});
scene('term.again', { title: 'On the road', text: (g) => `He said that he would be back. He is.\n\nHe is wearing your clothes. He is wearing them better than you ever did. People turn around after him.\n\n“You are ${g.hero.name},” he says. There is a gun in the box of roses under his arm.`, options: [{ t: 'This time: fight', fight: 'terminator', to: 'term.won' }, { t: 'Say that you are somebody else, and point', roll: ['charm', 14], to: 'term.fooled', no: 'term.caught' }] });
scene('term.fooled', { title: 'On the road', enter: (g) => (g.flags.stripped = g.day + 400), text: '“She went that way,” you say.\n\nHe looks at you for a long time, with one eye that is a little red. He takes a notebook out of your old pocket, and crosses something out.\n\n“No problemo,” he says.', options: onroad });
scene('term.caught', { title: 'On the road', text: 'He does not run. He walks. It does not matter how fast you are: when you turn around, he is walking, and he is closer.', options: [{ t: 'Fight', fight: 'terminator', edge: { surprised: true }, to: 'term.won' }] });
scene('term.smelter', {
	title: 'The smelter of the Golden Dwarves',
	enter: (g) => {
		pass(g, 10);
		g.trip = null;
		g.at = 'golden-mines';
	},
	text: 'You run. You steal a cart. You ride through a canal, and he is behind you, on a bigger cart. You go through the gilded gate without wiping your feet.\n\nThen there is no more road, only a bridge of iron, and under the bridge a lake of gold, bubbling. Your eyebrows curl.\n\nHe walks out onto the bridge. It is quite a narrow bridge. He is quite a heavy man.',
	options: [{ t: 'Now', note: 'he starts at half of his health', fight: 'terminator', edge: { health: 0.5 }, do: (g) => (g.flags.thumb = true), to: 'term.won' }],
});
const keepOr = (id, label) => [{ t: `Take the ${label}, and leave your ${'old weapon'}`, note: (g) => `you have: ${WEAPONS[g.hero.weapon.id].name}, ${WEAPONS[g.hero.weapon.id].dice.join('d')}. This one: ${WEAPONS[id].dice.join('d')}`, do: (g) => give(g, id), to: 'road.on' }, { t: 'Keep your own, and sell it in the next village', do: (g) => gold(g, 700), to: 'road.on' }];
scene('term.won', {
	title: 'He will not be back',
	text: (g) => `${g.flags.thumb ? 'He goes down into the gold, slowly, without a sound. The last thing that you see is his hand, and the last thing that the hand does is this: thumbs up.\n\nNobody can explain why you are all crying.' : 'It takes a long time to stop. When there is almost nothing left of it, the almost nothing still crawls after you. ' + name(g) + ' drops an anvil on it. “You are terminated,” says ' + name(g) + ', and has clearly been waiting to say that.'}

On the ground lies his gun. It is warm. You look for where the bullets go in. They do not go in. There are simply always more of them.`,
	options: keepOr('shotgun', 'Boomstick'),
});

// ================================================================ Donald Trump

ENCOUNTERS.push({ scene: 'trump.wall', first: true, again: true, where: ['plains', 'desert', 'east'], when: (g) => !g.bosses.trump && g.hero.level >= 2 && g.day >= (g.flags.wallDay ?? 0) });
/** Visitors who have sat through the Bible quotes on the site get the weak version. */
const maga = (g) => found(g, 'maga');
const wallFight = (g) => (maga(g) ? 'trumpmaga' : 'trump');
const toll = (g) => price(g, 40) * 2 ** (g.flags.tolls ?? 0);
scene('trump.wall', {
	title: 'The Wall',
	enter: (g) => (g.flags.wallDay = g.day + 5),
	text: (g) => (g.flags.tolls || g.flags.wallSeen
		? 'The wall is still there. It is higher. Somebody has written GREAT on it, in gold, and spelled it right on the second try.\n\n“They came back,” he says to the men in the red hats. “Everybody comes back. They love the wall.”'
		: `The road stops. It stops at a wall. The wall is ten meters high, and goes exactly as far as somebody can see who is not looking very hard.

In front of it stands a man the color of a carrot, in a tie that reaches to his knees. Behind him ${maga(g) ? 'stands one very small man in a red hat, with a beard that grows only on his neck. He is holding up a sign, the wrong way around. Next to him stands a woman' : 'stand four men in red hats. They have their names on their shirts, so that they can look them up: V-INCEL, STUPID RED HAT, NECKBEARD and MAXIMUS IDIOTUS. Next to them stand two ICE Agents with masks on their faces and boomsticks in their hands, and a woman'} with a clipboard and a very sharp haircut.

“It is a beautiful wall,” he says. “The dragon is going to pay for it. She called me. She was crying. She said: Sir. She said: Sir, please.” He holds out a small hand. “There is a toll. It is the best toll. People tell me that they have never paid a toll like it.”`),
	options: (g) => [
		{ t: 'Pay the toll', cost: toll(g), do: (h) => ((h.flags.tolls = (h.flags.tolls ?? 0) + 1), (h.flags.wallSeen = true)), to: 'trump.paid' },
		{ t: 'Walk around it', do: (h) => (h.flags.wallSeen = true), to: 'trump.around' },
		{ t: 'Fight', fight: wallFight, to: 'trump.won' },
		{ t: 'Walk through it', note: 'as if it were not there', when: (h) => found(h, 'idclip'), do: (h) => (h.flags.wallSeen = true), to: 'trump.clip' },
		{ t: 'Let the Sicilian talk to him', when: (h) => h.flags.sicilian === true, do: (h) => (h.flags.sicilian = 'used'), to: 'trump.wits' },
	],
});
scene('trump.clip', { title: 'In the Wall', text: 'A paperclip with eyes is standing next to you. “It looks like you are trying to walk through a wall,” says Clipford. “Would you like help?”\n\nYou walk through the wall. From the inside it is gray, and very flat, and you can see the whole country at once, through the floor. Then you are on the other side.\n\n“NOBODY can do that!” yells a voice behind you. “It is the best wall!”\n\n“Would you like to save this wall?” asks Clipford.', options: onroad });
scene('trump.paid', { title: 'The Wall', text: 'You pay. A man in a red hat opens a door in the wall. It was not locked. It is made of cardboard.\n\n“A tremendous customer,” he calls after you. “Next time it is double. It is a deal. You are getting a deal.”', options: onroad });
scene('trump.around', { title: 'The end of the Wall', text: 'You walk along the wall. After forty meters it stops. There is a small gap there, about as big as a country.\n\n“EXCUSE me,” says a voice.\n\nIt is the woman with the clipboard. She is no relation to anything in the harbor, she says, before you can ask, and she is tired of people asking. “I am going to need to see some identification. I am going to need to see EVERYBODY’S identification.”', options: [{ t: '“I am the manager”', roll: ['charm', 14], to: 'trump.manager', no: 'trump.sorry' }, { t: 'Apologize', to: 'trump.sorry' }] });
scene('trump.manager', { title: 'The end of the Wall', enter: (g) => (g.flags.noKaren = true), text: 'It goes very quiet.\n\nShe looks at you. She has been looking for you for her whole life. In every shop, in every inn, at every counter, she has asked for you, and now you are standing here, and she cannot think of a single thing to say.\n\n“Your store,” she whispers finally, “is a disgrace.” Then she turns around, throws away the clipboard, and walks off into the plains. She looks lighter.', options: [{ t: 'Go back, and see to the others', note: 'one fewer', fight: wallFight, edge: { less: ['kar'] }, to: 'trump.won' }, { t: 'Go on. The gap is right there', to: 'road.on' }] });
scene('trump.sorry', { title: 'The end of the Wall', enter: (g) => pass(g, 9), text: '“I want that in WRITING,” says Karen.\n\nYou write it. She corrects it. You write it again. You sign it in three places. When you are finished, the sun has gone down, and she has your address.', options: onroad });
scene('trump.wits', { title: 'The Wall', text: (g) => maga(g) ? '“You fell victim to one of the classic blunders!” says the Sicilian, and he has not even started yet.\n\nHe turns to the small man with the beard on his neck, and says: “Hello.”\n\nThe small man thinks about it. He sits down. He is still thinking about it when you leave.\n\n“INCONCEIVABLE,” says the Sicilian, a little hurt. “I had a whole speech.”' : '“You fell victim to one of the classic blunders!” says the Sicilian, and he has not even started yet.\n\nHe asks the four men in the red hats a question. You do not hear it. You see it arrive. V-Incel starts to count on his fingers. Stupid Red Hat starts to count on V-Incel’s fingers. Neckbeard says “Well, actually”, and then nothing. Maximus Idiotus takes off his hat, looks into it, and sits down on the ground. The two ICE Agents ask the question for its papers. It has none. They lead it away, and are not seen again.\n\n“INCONCEIVABLE,” says the Sicilian. “It worked!” He is so surprised that he has to go home and lie down.', options: [{ t: 'That leaves two', note: 'the others are busy', fight: 'trumpalone', do: (g) => (g.flags.wits = true), to: 'trump.won' }] });
scene('trump.won', {
	title: 'The Wall',
	enter: (g) => {
		g.flags.wallDown = true;
		if (!g.bosses.trump) g.bosses.trump = true;
		give(g, 'delta');
		note(g, 'The wall is gone. All roads are faster now.', 'good');
	},
	text: `The golf cart gets smaller and smaller. You can hear him for a long time. “The biggest win,” says the wind. “Nobody has ever won like that.”

The wall falls over. Nobody has touched it. It just stopped believing in itself.

Out of the bushes come four people with painted faces, who were apparently a part of the bushes. “We have been stuck behind that thing for a month,” says the first one. He gives you a small whistle. “Any time. Anywhere. We were never here.”

They go back to being bushes. You look very closely. They are just bushes.`,
	options: onroad,
});

// ================================================================ the Predator

ENCOUNTERS.push({ scene: 'pred.meet', first: true, where: ['forest', 'east', 'surf'], when: (g) => !g.bosses.predator && !g.flags.predGone && g.hero.level >= 3 });
visit('hemingway', 6, { when: (g) => g.flags.predGone && !g.bosses.predator, t: 'Take your weapons, and go looking for the three red dots', do: (g) => pass(g, 6), to: 'pred.meet' });
scene('pred.meet', {
	title: 'The East Forest',
	text: (g) => `The birds stop. All of them, in the middle of a word.

You look down. There are three red dots on your chest, in a small, neat triangle. They move up, over your chin, to between your eyes.

In the tree in front of you the air is bent, a little, in the shape of somebody very tall.

“There is something in those trees,” whispers ${name(g)}. “And it is not a man.”`,
	options: [
		{ t: 'Roll in the mud, from head to foot', to: 'pred.mud' },
		{ t: 'Put on the Cloak of No Peeking', when: (g) => has(g, 'cloak'), to: 'pred.cloak' },
		{ t: 'Drop your weapons', to: 'pred.drop' },
		{ t: '“GET TO THE CHOPPER!”', to: 'pred.chopper' },
	],
});
scene('pred.mud', { title: 'The East Forest', text: 'It is cold, and gets into everything. You lie in a ditch and are a ditch.\n\nThe air climbs down from the tree. It walks past you, so close that you could touch it. The three dots go left. They go right. You hear a clicking sound, and it sounds confused.\n\nIt turns its back to you.', options: [{ t: 'Strike', note: 'it cannot see you: you go first', fight: 'predator', edge: { first: true, health: 0.85 }, to: 'pred.won' }] });
scene('pred.cloak', { title: 'The East Forest', text: 'You put it on. You are invisible. You stand there, being invisible, and the three red dots are still on your forehead.\n\nIt can see heat. You are very warm. You are getting warmer.\n\nIt switches off its own cloak, probably out of politeness. You wish that it had not.', options: [{ t: 'Fight', fight: 'predator', to: 'pred.won' }] });
scene('pred.drop', { title: 'The East Forest', enter: (g) => (g.flags.predGone = true), text: 'You put your weapons on the ground, and step back, and show it your hands.\n\nIt clicks. It comes closer. You can see yourself in the mask: small, orange, and mostly heart.\n\nThen it makes a sound that is very much like a sigh, and is gone. The birds take a moment. Then one of them finishes its word.\n\n“That is it?” says your companion. “There is no sport in us?” You both feel a little hurt.', options: onroad });
scene('pred.chopper', { title: 'The East Forest', text: 'It echoes through the trees. CHOPPER, chopper, chopper.\n\nThere is a silence.\n\n“What is a chopper?” says your companion.\n\nYou do not know. There is no chopper. There has never been a chopper. But now it knows exactly where you are.', options: [{ t: 'Fight', fight: 'predator', edge: { surprised: true }, to: 'pred.won' }] });
scene('pred.won', {
	title: 'The East Forest',
	enter: (g) => give(g, 'laser'),
	text: (g) => `“If it bleeds,” you say, breathing hard, “we can kill it.”

It bleeds. It is green, and glows. It takes off the mask. You wish that it had not done that either.

“You are one ugly—” says ${name(g)}, and then it laughs, with your companion’s voice, and starts to press buttons on its arm. The buttons are counting down.

You run. You jump. Behind you a piece of the forest turns into a very bright morning.

When it is over, there is a small cannon lying in the grass. It climbs up your arm, sits down on your shoulder, and looks where you look. It fires at a pine cone. You were only thinking about the pine cone.`,
	options: onroad,
});

// ================================================================ the Goat, and the bounty hunter

ENCOUNTERS.push({ scene: 'goat.back', first: true, again: true, when: (g) => g.flags.goat > 0 && g.day >= (g.flags.goatDay ?? 0) + 4 && pick(g, [1, 0]) });
scene('goat.back', {
	title: 'On the road',
	enter: (g) => (g.flags.goatDay = g.day),
	text: (g) => `He is standing in the middle of the road. He has been standing there for days, by the look of the grass.

He is redder than the last time. ${g.flags.miri === 'killed' ? 'Around his neck he is wearing a small paintbrush, on a string.' : 'On the hill behind him, far away, somebody small is running, and waving both arms, and calling: “Oh, no, please, they were NICE to me!” He cannot hear it. There is too much steam coming out of his ears.'}

He scratches the ground, once.`,
	options: [{ t: 'Fight', fight: 'goat', to: 'goat.won' }, { t: 'Throw him some mushrooms', when: (g) => g.flags.greedy, do: (g) => (g.flags.greedy = false), to: 'goat.shroom' }],
});
scene('goat.won', { title: 'On the road', enter: (g) => (g.flags.goat -= 1), text: (g) => (g.flags.goat > 0 ? 'He gets up. He is limping. He walks away, backwards.\n\nHe has got children, you hear in the next village. Fourteen of them. He is telling them about you, every night, before they go to sleep.' : 'He lies on his side, and the red goes out of him, slowly, like out of an iron. Under it he is just a goat. He is quite a small goat.\n\nHe looks at you. Then he takes the list out from under his tongue, and eats it.'), options: onroad });
scene('goat.shroom', { title: 'On the road', enter: (g) => (g.flags.goat = 0), text: 'You put them on the ground, and step back.\n\nHe looks at them. He looks at you. He counts them. He counts them again. They are all there.\n\nHe eats one. His eyes go in two directions. A small smile goes over his face. It is the most frightening thing you have seen so far.\n\nThen he lets you pass.', options: onroad });

ENCOUNTERS.push({ scene: 'bounty', when: (g) => g.flags.bounty && g.day > 5 });
scene('bounty', { title: 'On the road', text: '“Whoever opens this and is not the mayor,” the letter had said, “we have a man for that.”\n\nThis is the man. He has a helmet with a slit in it, and a rope, and a jetpack that is not quite working. He holds up a drawing of you. It is flattering.\n\n“He is no good to me dead,” he says, and thinks. “No. That was the last job. You can be dead.”', options: [{ t: 'Fight', fight: 'bounty', do: (g) => (g.flags.bounty = false), to: 'bounty.won', ran: 'road.on' }, { t: 'Say that the jetpack is on fire', roll: ['charm', 13], do: (g) => (g.flags.bounty = false), to: 'bounty.jet', no: 'bounty.fight' }] });
scene('bounty.fight', { title: 'On the road', text: '“That,” he says, “is the oldest trick there is.”', options: [{ t: 'Fight', fight: 'bounty', edge: { surprised: true }, do: (g) => (g.flags.bounty = false), to: 'bounty.won', ran: 'road.on' }] });
scene('bounty.won', { title: 'On the road', enter: (g) => gold(g, 90), text: 'He falls into a hole. It is not a big hole, but he falls into it for a surprisingly long time.', options: onroad });
scene('bounty.jet', { title: 'On the road', text: 'He looks over his shoulder. His elbow touches a button.\n\nHe leaves. He leaves upward, and then to the left, and then into a sail, and then down. It is not a dignified end, and you will hear many people say that he deserved a better one.', options: onroad });
visit('bayside', 1, { when: (g) => g.flags.letter === 'sealed', t: 'Deliver the letter. The mayor is having lunch here', do: (g) => (g.flags.letter = 'delivered'), to: 'letter.mayor' });
scene('letter.mayor', { title: 'The Max', enter: (g) => (gold(g, 150), clue(g, 'pattern', 'The mayor of Bayside read you the letter: “She does not burn at random. She burns what was BUILT. Find out who built what, and with whose permission.”')), text: 'He looks at the seal. He looks at you. “It is not open,” he says. He says it again, more quietly. He has been mayor for twenty years, and this is the first time.\n\nHe reads it out loud. “She does not burn at random. She burns what was BUILT. Find out who built what, and with whose permission.”\n\nHe pays you twice what he owes you, and then he orders another milkshake, and does not drink it.', options: back });

// ================================================================ Cid

visit('nakatomi', 5, { when: (g) => !g.flags.citadel, t: 'Sit down next to the man with his head on the table', to: 'cid' });
visit('nakatomi', 5, { when: (g) => g.flags.citadel, t: 'Ask Cid to fly you to the Citadel', do: (g) => pass(g, 5), to: 'cid.fly', look: 'Cid has a table of his own now, as far from the band as the building allows.' });
scene('cid', {
	title: 'The Champagne Supernova',
	text: `He has goggles on his forehead, a cigarette behind each ear, and cotton wool in both of them.

“Fourth time,” he says, into the table. “That is the fourth time since lunch. Today was gonna be the day, he says. It was gonna be the day YESTERDAY.”

This is Cid. He owns the only airship that lands at the Citadel. He cannot fly it with this in his head. He has tried. He flew in the rhythm.

“Get me quiet,” says Cid, “and I will take you anywhere. Well, there. I will take you there.”`,
	options: [
		{ t: 'Pay the band to stop', cost: (g) => price(g, 30), to: 'cid.paid', when: (g) => !g.flags.bandPaid },
		{ t: 'Get on the stage, and sing with them', roll: ['charm', 14], to: 'cid.sing', no: 'cid.boo' },
		{ t: 'Cut the strings of the lute', roll: ['dexterity', 13], to: 'cid.cut', no: 'cid.seen' },
		{ t: 'Listen to the whole set. It cannot be that long', roll: ['constitution', 14], to: 'cid.listen', no: 'cid.broken' },
		{ t: 'Leave', to: 'town' },
	],
});
scene('cid.paid', { title: 'The Champagne Supernova', enter: (g) => (g.flags.bandPaid = true), text: 'They take the money. They look at it. The singer is moved. “This one,” he says, “is for our new friend over there.”\n\nThey play it again. They play it slower.\n\nCid looks at you like a man looks at the captain, when the water is up to his chin.', options: [{ t: 'Try something else', to: 'cid' }] });
scene('cid.sing', { title: 'The Champagne Supernova', text: 'You take the second microphone. You sing. You sing it as if nobody had ever sung it before.\n\nBy the first chorus the front tables are standing. By the second, the whole tavern has its arms around the whole tavern, and four brothers look at each other, two of them for the first time in nine years. They finish it. They really finish it. There is a last chord, and it ends.\n\nNobody has ever heard the end before. It is beautiful.\n\n“We were only waiting,” says the singer, crying, “for somebody to save us.”\n\nCid already has his coat on.', options: [{ t: 'Fly', to: 'cid.fly' }] });
scene('cid.boo', { title: 'The Champagne Supernova', enter: (g) => health(g, -6), text: 'You come in on the wrong word. The band waits for you, politely, and starts again. From the beginning.\n\nSomebody throws a boot. It is a good boot, but there is only one of it.', options: [{ t: 'Sit down again', to: 'cid' }] });
scene('cid.cut', { title: 'The Champagne Supernova', text: 'You walk past the stage. You drop a coin. You bend down.\n\nTwang.\n\nThe silence comes over the room like clean water. An old man at the bar starts to weep. Then four brothers turn their heads, and for the first time in nine years they agree about something, and it is you.\n\n“RUN,” says Cid, happily.', options: [{ t: 'Run to the airship', to: 'cid.fly' }] });
scene('cid.seen', { title: 'The Champagne Supernova', enter: (g) => health(g, -10), text: 'It turns out that they have a second lute. It also turns out that you can hit somebody with the first one.', options: [{ t: 'Pick the wood out of your hair', to: 'cid' }] });
scene('cid.listen', { title: 'The Champagne Supernova', enter: (g) => (pass(g, 9), (g.hero.stats.constitution += 1), note(g, 'Constitution +1. Nothing can hurt you like that again.', 'good')), text: 'You listen to all of it. You listen to it thirty-one times. Somewhere around the twentieth you leave your body, and see yourself from above, tapping one foot.\n\nAt two in the morning they stop. Their fingers are bleeding. The chairs are on the tables. In the whole tavern there are only you and Cid.\n\nHe takes your hand. “Nobody,” he says, “has ever stayed with me.”', options: [{ t: 'Fly', to: 'cid.fly' }] });
scene('cid.broken', { title: 'The Champagne Supernova', enter: (g) => (pass(g, 5), health(g, -12)), text: 'You reach number nine. Then you hear somebody scream, and it is you.', options: [{ t: 'Go out for some air, and come back', to: 'cid' }] });
scene('cid.fly', {
	title: 'In the air',
	enter: (g) => {
		pass(g, 4);
		g.at = 'citadel';
	},
	text: (g) => (g.flags.citadel
		? 'Cid spits over the railing and points at the new list of things that have fallen off. You have learned not to stand on the left.'
		: `She is patched, loud, and beautiful. “She will hold together,” says Cid, and hits something with a wrench. “You hear me, baby? Hold together.”

The city falls away. The fields turn into a map, and the map is quite good. In the west there is smoke, in a long line, and at the end of the line there are mountains.

For a moment, on the highest one, something black lifts its head, and looks across the whole country, right at you.

Cid does not say anything. He goes a little faster.`),
	options: [{ t: 'Go ashore, if that is the word', do: (g) => { const first = !g.flags.citadel; g.flags.citadel = true; go(g, first ? 'citadel.first' : 'town'); } }],
});
scene('citadel.first', { title: 'The Citadel', text: (g) => `A whole city hangs in the sky on steam, brass and confidence. There are towers, trams, and streets which end. There is a railing at the end of most of them. It comes up to your knee.

“Mind the edge,” says a sign. “Mind the OTHER edge,” says the sign next to it.

Everybody here is in a hurry, and well dressed, and has never been anywhere. They call the rest of the world “downstairs”.

“You are from downstairs!” says a lady, delighted. She gives ${name(g)} a coin.`, options: back });
visit('citadel', 7, { t: 'Fly back down to Port Nakatomi', do: (g) => (pass(g, 4), (g.at = 'nakatomi')), to: 'town' });

// ================================================================ why she is angry

// The tunnel through her bedroom.
visit('citadel', 1, { when: (g) => g.motive === 'tunnel' && !g.flags.tunnelTold, t: 'Ask about the red line through the mountain', do: (g) => ((g.flags.tunnelTold = true), clue(g, 'bedroom', 'An engineer of the Citadel: the railroad tunnel under the Horns goes straight through a big, warm cave with a round dent in the floor. They noted it as “vacant”.')), to: 'why.tunnel' });
visit('citadel', 1, { when: (g) => g.motive !== 'tunnel' && !g.flags.tunnelTold, t: 'Ask about the red line through the mountain', do: (g) => (g.flags.tunnelTold = true), to: 'why.nottunnel' });
visit('citadel', 1, { when: (g) => g.motive === 'tunnel' && g.flags.tunnelTold && g.flags.tunnel !== 'closed' && g.flags.tunnelDay !== g.day, t: 'Tell them to close the tunnel', roll: ['charm', 16], to: 'why.closed', no: 'why.meeting' });
scene('why.tunnel', { title: 'The Engineers’ Spire', text: '“Our masterpiece!” says the engineer. “Forty kilometers, straight through. We saved nine minutes.”\n\nHe rolls out the plans. In the middle, right on the line, somebody has drawn a big cave, with a note next to it. WARM, says the note. ROUND DENT IN FLOOR, 30 M. SOME SCALES. VACANT AT TIME OF SURVEY.\n\n“Vacant,” you say.\n\n“She was out,” says the engineer. “I mean: it was.” He looks at the plan. You can see it arriving in his face, from a long way off, like a train.\n\n“The trains go every twenty minutes,” he says, very quietly. “With a whistle.”', options: [{ t: 'Say that they have to close it', roll: ['charm', 16], to: 'why.closed', no: 'why.meeting' }, { t: 'Leave it. It is a very good tunnel', to: 'town' }] });
scene('why.nottunnel', { title: 'The Engineers’ Spire', text: '“Our masterpiece!” says the engineer. “Forty kilometers, straight through. We asked her first, of course.”\n\n“You ASKED her?”\n\n“In writing. She wanted it a little further to the left, and no whistles between ten and six. Very reasonable.” He shows you the contract. It is signed with one claw. “Whatever it is that she is angry about,” says the engineer, “we checked, and we checked twice. It is not us.”', options: back });
scene('why.closed', { title: 'The Engineers’ Spire', enter: (g) => ((g.flags.tunnel = 'closed'), (g.flags.tunnelDay = g.day), note(g, 'The last train has gone through the mountain.', 'big')), text: 'You ask them to imagine it. You are asleep, in your own bed, after four hundred years. And then, every twenty minutes, through the wall, over the pillow, and out on the other side:\n\n“Choo choo,” says ' + 'the youngest engineer, and puts a hand over his mouth.\n\nNobody moves. Then the oldest one walks to the big lever on the wall. It has not been moved since the opening. He takes off his hat.\n\nFar below, for the first time in a year, it is quiet inside the mountain.', options: back });
scene('why.meeting', { title: 'The Engineers’ Spire', enter: (g) => ((g.flags.tunnelDay = g.day), pass(g, 5)), text: 'They take it very seriously. They form a committee. The committee forms a working group. After five hours the working group finds that nine minutes are nine minutes.\n\n“Come back tomorrow,” says the youngest one, outside, quietly. “They are always softer on another day.”', options: back });

// The egg.
const knowsEgg = (g) => g.clues.some((c) => c.id === 'egg' || c.id === 'egg2');
visit('golden-mines', 5, { when: (g) => g.motive === 'egg' && !g.flags.egg && !knowsEgg(g), look: 'The deepest door of the mine. It is as thick as a house, and it is warm. Your hand leaves a print on it that dries at once. “Just gold,” says the guard, too quickly.' });
visit('golden-mines', 5, { when: (g) => g.motive === 'egg' && !g.flags.egg && knowsEgg(g), t: 'You know what is in there. Go in', to: 'why.vault', look: 'The deepest door of the mine is warm. “Just gold,” says the guard. You look at him. He looks at his boots.' });
visit('golden-mines', 5, { when: (g) => g.motive !== 'egg' || g.flags.egg, look: (g) => (g.flags.egg ? 'The deepest door of the mine is open, and cold.' : 'The deepest door of the mine. “Just gold,” says the guard, and opens it for you, proudly. It is just gold.') });
scene('why.vault', { title: 'The deep vault', text: 'Two dwarves are sitting on stools, knitting. Between them, on a hill of coins, in a blanket with small ducks on it, lies an egg. It is black, and as big as a barrel, and when you come closer, something inside it turns over.\n\n“We only wanted to know what it was WORTH,” says one of the dwarves. He does not look up from his knitting. It is a very small hat with holes for horns. “And then nobody wanted to be the one who sells it. And then we did not dare to bring it back.”', options: [
	{ t: 'Tell them that you will take it home', roll: ['charm', 14], to: 'why.egg', no: 'why.eggno' },
	{ t: 'Wait until they are asleep, and carry it out', roll: ['dexterity', 15], to: 'why.eggquiet', no: 'why.eggalarm' },
	{ t: 'Leave it here', to: 'town' },
] });
const haveEgg = (g) => ((g.flags.egg = 'have'), note(g, 'You have: a dragon’s egg. It is warm, and kicks.', 'big'));
scene('why.egg', { title: 'The deep vault', enter: haveEgg, text: 'They look at each other. Then the older one stands up, wraps the blanket around it properly, and shows you how to hold it. “With the thick end down,” he says. “And talk to it. It likes to be talked to.”\n\nThe other one gives you the hat. It is not quite finished.', options: back });
scene('why.eggno', { title: 'The deep vault', text: '“How do we know that you will not sell it?” says the dwarf.\n\nIt is a good question. You hesitate for a second. It is a second too long. The needles stop.', options: [{ t: 'Fight your way out with it', fight: 'dwarves', to: 'why.eggquiet', ran: 'town' }, { t: 'Go, and think about what you would have said', do: (g) => pass(g, 24), to: 'town' }] });
scene('why.eggquiet', { title: 'The deep vault', enter: haveEgg, text: 'You carry it up through the whole mine, past the smelter, past the counting hall, under your coat. It looks as if you were expecting.\n\nAt the gate the guard looks at your stomach, and wishes you all the best.', options: back });
scene('why.eggalarm', { title: 'The deep vault', text: 'You are at the door when the egg burps.\n\nIt is a small burp, with a small flame. It sets fire to the knitting.', options: [{ t: 'Fight your way out', fight: 'dwarves', edge: { surprised: true }, to: 'why.eggquiet', ran: 'town' }] });
visit('bartertown', 2, { when: (g) => g.flags.egg === 'have', t: 'Sell the egg', note: '3500 gold', to: 'why.sell' });
visit('citadel', 3, { when: (g) => g.flags.egg === 'have', t: 'Sell the egg', note: '3500 gold', to: 'why.sell' });
scene('why.sell', { title: 'A buyer', text: 'You name a price. It is obscene. The answer comes so fast that you could have asked for double.\n\nUnder your coat, something kicks, and then holds still, as if it were listening.', options: [{ t: 'Keep it', to: 'town' }, { t: 'Take the money', do: (g) => ((g.flags.egg = 'sold'), gold(g, 3500)), to: 'why.sold' }] });
scene('why.sold', { title: 'Sold', text: (g) => `It is carried away in a box with holes in it.\n\n${name(g)} walks next to you for the rest of the day and does not say a word. In the evening, far away in the west, you hear a sound. It goes on for a very long time. It is not an angry sound. That will come later.`, options: back });

// The hoard.
const knowsHoard = (g) => g.motive === 'hoard' && g.clues.some((c) => c.id === 'vault');
visit('bodhi', 1, { when: (g) => knowsHoard(g) && g.quests.wedding === 'done' && !g.flags.hoard && g.flags.hoardDay !== g.day, t: 'Tell the prince that his gold has to go back', roll: ['charm', 17], to: 'why.prince', no: 'why.princeno' });
scene('why.prince', { title: 'The villa', enter: (g) => ((g.flags.hoard = 'returned'), note(g, 'Forty carts of gold are on the way to Crom’s Peak.', 'big')), text: '“MY gold?” says Prince Mastro.\n\n“HER gold,” you say. “She counts it every night, and it does not come out right.”\n\nHe goes to the vault. You hear him walking up and down on the hill of coins. When he comes back, he is holding a single cup, and his big pink face looks, for the first time, like the face of a child who was given everything but one thing.\n\n“Nobody has ever been that sad about losing ME,” he says. “Take it. Take it all. Leave me the dog.”', options: back });
scene('why.princeno', { title: 'The villa', enter: (g) => (g.flags.hoardDay = g.day), text: '“You are funny,” says Prince Mastro. “I like funny people. Guards! This one is FUNNY.”\n\nThey show you the garden, from above, briefly.', options: back });
visit('crom', 2, { when: (g) => knowsHoard(g) && g.flags.mastroGold && !g.flags.hoard, t: 'Send your share of the gold up to her, on the sled', cost: 1500, do: (g) => (g.flags.hoard = 'returned'), to: 'why.share' });
scene('why.share', { title: 'The last camp', text: '“Up?” says the dwarf with the sled. “I have never brought anything UP.”\n\nHe comes back before it gets dark. He is very pale. “She counted it,” he says. “All of it. Out loud. Then she put one of the cups against her cheek, like this, and closed her eyes.” He thinks. “She asked who sent it.”', options: back });

// ================================================================ Crom's Gate

visit('crom', 1, { t: 'Walk up to the woman between the fires', to: 'gate' });
const DOUBT = {
	fire: 'the old town of Port Nakatomi is burning', donut: 'an innkeeper in Port Nakatomi misses his cat', miri: 'in Stars Hollow nobody sleeps', wedding: 'a pig is looking for a singer at Bodhi Beach',
	gang: 'a boy in Shermer is playing alone', willy: 'in Goondock Cove they are packing boxes', mango: 'on an island to the east somebody orange is stuck in a fence',
	boys: 'in Santa Casper they are running out of wall for the posters', shark: 'a captain in Port Zissou is looking for one fish', trees: 'in Endor Hollow the forest is hitting back', road: 'a woman in Bartertown has a wagon full of milk that is not milk',
};
scene('gate', {
	title: 'Crom’s Gate',
	text: (g) => {
		const missing = [];
		if (!g.bosses.xenomorph) missing.push('“The black key is in the Mines of the Black Dwarves. Something is sitting on it. It has two mouths.”');
		if (!g.bosses.karen) missing.push('“The silver key is in Bayside, in the harbor. She would like to speak to you.”');
		const left = NEEDED - done(g);
		if (left > 0) missing.push(`“And ${['', 'one more place has', 'two more places have'][left] ?? 'three places have'} to sing your name, or she will not even get up for you. I hear that ${Object.keys(QUESTS).filter((q) => g.quests[q] !== 'done' && g.quests[q] !== 'lost').slice(0, 3).map((q) => DOUBT[q]).join(', and that ')}.”`);
		return `A tired woman is standing between the fires. Her dress is orange, and very thin for the weather, and her hair is as big as a hedge. Behind her is a gate without a wall.

She looks at you. Her eyes are entirely white.

“Are you the Keymaster?” she says.

${missing.length ? `“Not quite,” you say.\n\nShe sighs, and sits down on the steps, and is suddenly somebody who has been standing there since morning.\n\n${missing.join('\n\n')}\n\n“I am here all day,” she says. “I am here every day.”` : `You hold up both keys.\n\n“Oh, thank God,” she says, with a completely different voice. She takes off her shoes. “Do you know how long I have been asking that? There was a man last week who said yes. He was an accountant.”\n\nThe keys turn, both at once. There is nothing in the gate, and then there is a path in it, going up, and snow on the path, and in the snow the print of a foot.\n\nYou are standing in it. It goes on around you for quite a while.`}`;
	},
	options: (g) => (keys(g) === 2 && done(g) >= NEEDED ? [{ t: 'Go up, now, in the dark, without a rest', note: 'she does not expect that', do: () => (g.flags.gateOpen = g.flags.surprise = true), to: startClimb }, { t: 'Stay at the last camp first', do: () => ((g.flags.gateOpen = true), sleep(g)), to: 'camp' }, { t: 'Not yet', do: () => (g.flags.gateOpen = true), to: 'town' }] : back),
});
visit('crom', 5, { when: (g) => g.flags.gateOpen, t: 'Go up to her', do: (g) => (g.flags.surprise = false), to: startClimb });
visit('crom', 5, { look: (g) => (g.flags.gateOpen ? 'The path is open. It goes up, and then it goes up more.' : 'You can see it from here. Something lies around the top of the mountain, like a scarf. The scarf breathes.') });

const TALK = {
	thief: (g) => `“I took something,” says Ferris. He puts it on the snow: a spoon, a doorknob, half a map, your own purse. “From everybody we met. I wanted to give it all back at the end. And then I thought, what if we do not get to the end.”\n\nHe looks up at the peak. “Life moves pretty fast,” says Ferris. “If you do not stop and look around once in a while, somebody burns it.”${g.flags.goondock || g.quests.willy === 'done' ? '\n\nHe keeps the coin with the three holes. You pretend that you have not seen it.' : ''}`,
	cleric: () => 'Brother Carlton is praying. It has quite a lot of arm in it.\n\nWhen he is finished, he sits down next to you. “You know why I dance?” he says. “I was not good at the sad ones. I would stand there with the family, and I had no words. So one day I danced. An old widow laughed. She had not laughed in a year.” He looks at the mountain. “I have not got a dance for that,” says Carlton. Then he stands up again, and starts to work on one.',
	wizard: () => '“I counted,” says Willow. “All the books say that somebody has to die on the last page. Usually it is the friend.” She is drawing circles in the snow with one finger. They glow. “So I wanted to say that if I go all black in the eyes, and start to float, you should talk about the yellow crayon.”\n\n“What yellow crayon?”\n\n“You will know,” says Willow.',
	paladin: () => 'Dame Sarah is doing pull-ups on a branch. She has done them every morning and every evening since you have known her.\n\n“I had a dream once,” she says, without stopping. “A fence. Children on the other side. Then a light. I have been getting ready for that light my whole life.” She drops down, and looks at the peak, and for a moment she smiles. “It is only a dragon,” she says. “I am so relieved.”',
};
scene('camp', {
	title: 'The last camp',
	text: (g) => `${bard(g) ? 'All four of them sit around the fire. Nobody says anything for a while. Then Ferris tells the one about the wedding, and Carlton shows how the prince cried, and Willow makes the smoke look like it. Even Dame Sarah laughs. It sounds like a door that has not been opened for a long time.\n\n“Whatever happens up there,” says Willow, “your hair looks great.”' : TALK[CLASSES[g.hero.cls].mate](g)}${g.flags.volleyball ? '\n\nYou have put the volleyball next to the fire, so that he can see the stars. He has not said anything. He has never said anything. It has helped more than you can say.' : ''}

${done(g) >= 5 ? 'From up here you can see lights, all over the country, in places where there were none when you came. You know the names of the people who lit them.' : 'From up here you can see a few lights, far down, and between them a great deal of dark. You think of the places that you did not go to.'}

In the morning the snow is pink.`,
	options: [{ t: 'It is time', to: startClimb }, { t: 'There is still something you want to do', to: 'town' }],
});

// ================================================================ the dragon

const knows = (g) => (g.motive === 'egg' && g.flags.egg === 'have') || (g.motive === 'hoard' && g.flags.hoard === 'returned') || (g.motive === 'tunnel' && g.flags.tunnel === 'closed');
const edges = (g, more = {}) => ({
	...(g.flags.donut && { donut: true }),
	...(g.flags.karl === 'given' && { karl: true }),
	...(g.flags.miri === 'saved' && { held: true }),
	...(g.flags.surprise && { first: true }),
	...(g.flags.egg === 'sold' && { surprised: true, first: false }),
	...(g.motive === 'hoard' && g.flags.mastroGold && g.flags.hoard !== 'returned' && { grudge: true }),
	...more,
});
const battle = (more, extra = {}) => ({ fight: 'dragon', edge: (g) => edges(g, typeof more === 'function' ? more(g) : more), to: 'won', ...extra });
scene('peak', {
	title: 'The tallest peak of the Devil’s Horns',
	text: (g) => `There is no wind up here. It is as if it did not dare.

She lies around the top of the mountain, black, with snow on her back that does not melt. One eye opens. It is yellow, and as tall as you are, and it finds you at once.

“${g.hero.name},” says the dragon.

Her voice is quiet. You feel it in the stones.

“I have read about you,” she says. “${[g.flags.laughed && 'You laughed at a rabbit', g.flags.miri === 'saved' && 'You made soup for a vampire', g.flags.miri === 'killed' && 'You killed a girl who taught painting', g.quests.fire === 'done' && 'You put out a fire. I noticed. It was mine', g.bosses.trump && 'You broke a wall. I had been told that I was paying for it', g.flags.shuffled && 'You danced with your shirt up'].filter(Boolean).slice(0, 3).join('. ') || 'It was a short read'}.”

She stands up. It takes a while. There is always more of her.

“The others came for the gold, or for a song. What did YOU come for?”${g.flags.lostDragon ? '\n\nShe tilts her head. “Again,” she adds.' : ''}`,
	options: (g) => [
		{ t: 'Speak to her about why', to: 'peak.why' },
		{ t: 'Put on the Cloak, and get close', when: () => has(g, 'cloak'), to: 'peak.cloak' },
		{ t: 'Do not say anything. Charge', to: 'peak.charge' },
		{ t: 'Hold up a head of garlic', when: () => g.clues.some((c) => c.id === 'garlic') || g.flags.said?.includes(13), to: 'peak.garlic' },
		{ t: 'Tickle her', when: () => g.flags.said?.includes(12), to: 'peak.tickle' },
		{ t: 'Play her Creed', when: () => g.flags.said?.includes(14), to: 'peak.creed' },
		{ t: 'Aim for the missing scale', when: () => g.flags.said?.includes(15), to: 'peak.scale' },
	],
});
const fightNow = (more, t = 'Fight') => [{ t, ...battle(more) }];
const lost = { surprised: true, first: false };
scene('peak.why', {
	title: 'The peak',
	text: (g) => {
		if (g.motive === 'egg') return g.flags.egg === 'have'
			? 'You do not say anything. You put the bundle down in the snow, and open the blanket with the ducks on it, and step back.\n\nShe makes a sound that you have never heard before. The whole mountain makes it with her. She bends down, and breathes on it, so softly that not even the blanket moves. She sees the small hat. She looks at the small hat for a long time.\n\n“You brought him back,” she says.\n\n“Then you can stop,” you say.\n\n“No,” says the dragon, and she really is sorry about it. “They came into my house while I was asleep. All of you live down there. I will never sleep again, as long as there is a down there.” She pushes the egg behind her, very gently, with her tail. “But I will not breathe as hard,” she says. “He is watching.”'
			: g.flags.egg === 'sold'
				? '“I know where your egg is,” you begin.\n\n“I know, too,” says the dragon. “I heard him, when they closed the box.” She is not loud. “I heard the coins.”\n\nYou should have started with something else.'
				: '“Something was taken from you,” you say.\n\n“And you have not brought it,” says the dragon. She looks at your hands. She looks at your bag. For a second there was something in her eye, and now it goes out. “Then why are you talking?”';
		if (g.motive === 'hoard') return g.flags.hoard === 'returned'
			? '“You sent it back,” she says. Behind her you can see it, in the cave, a hill of it, sorted by size. “All these years, and one of you sent it back.”\n\n“Then you can stop,” you say.\n\n“I counted it,” says the dragon. “It is all there. But I have looked at it every night, and it is not the same. I only see the hands that were on it.” She folds her wings, and comes down onto the ground in front of you, so that you are almost eye to eye. “I will not hide from you in the sky,” she says. “You have earned that much.”'
			: g.flags.mastroGold
				? '“Your gold was stolen,” you say. “I know who did it.”\n\n“So do I,” says the dragon. She sniffs. “I can smell it on you. It is in your boots.”\n\nThere is a coin in your left boot. You had forgotten about it. She had not.'
				: '“Your gold was stolen,” you say.\n\n“Yes,” says the dragon. “And you have come to tell me that. All of you come up here to TELL me things.”';
		return g.flags.tunnel === 'closed'
			? '“Listen,” you say.\n\n“To what?” says the dragon.\n\n“Exactly.”\n\nShe holds still. It is quiet. It is quiet under her feet, and in the rock, and in the room with the round dent in the floor. Her eye closes, only a little, for the first time in a year.\n\n“You turned it off,” she says, and yawns. You can see all the way down.\n\n“Then you can stop,” you say.\n\n“I have been awake for four hundred days,” says the dragon. “I have done things that one does not come back from. If I lie down now, I will have to think about them.” She shakes herself. She is slow. She is so tired. “Let us get it over with,” she says.'
			: '“You cannot sleep,” you say.\n\nBefore she can answer, it comes, from far below, through the rock, through your feet, through your teeth: a whistle, and then the train.\n\nShe waits until it is over. She has learned to wait until it is over.\n\n“EVERY,” says the dragon, “TWENTY. MINUTES.”';
	},
	options: (g) => (knows(g) ? fightNow({ egg: { gentle: 9 }, hoard: { grounded: true }, tunnel: { tired: true } }[g.motive]) : fightNow({}, 'It was worth a try. Fight')),
});
scene('peak.cloak', { title: 'The peak', text: 'You are nobody. You are a line of footprints in the snow, coming closer.\n\n“How charming,” says the dragon. She closes her eyes, and breathes in through her nose. “Leather. Soup. Fear. A cat. When did you last wash, ' + 'hero?”\n\nBut you are already very close.', options: fightNow({ first: true }, 'The first hit is yours') });
scene('peak.charge', { title: 'The peak', text: (g) => `You do not say anything. You have come a long way, and you have said a lot, and none of it was as good as this.

You run. Behind you ${bard(g) ? 'four people take a breath, and scream, and run with you' : `${name(g)} takes a breath, and screams, and runs with you`}. Somewhere, somebody has got an electric guitar. There is no electricity. It does not matter.`, options: fightNow({ charge: true }, 'Charge') });
scene('peak.garlic', { title: 'The peak', text: 'You hold up the garlic.\n\nShe bends down, and smells it. “That,” says the dragon, “is vampires.”\n\nShe waits, with a certain patience, for you to put it away. Then she stops waiting.', options: fightNow(lost) });
scene('peak.tickle', { title: 'The peak', text: 'You reach under her chin, and wiggle your fingers.\n\nNothing in her face moves.\n\n“There was a man who did that,” she says. “He had a cousin, who said that he should not.”', options: fightNow(lost) });
scene('peak.creed', { title: 'The peak', text: '“Can you take me higher,” you sing, with your eyes closed, and your arms out.\n\nWhen you open them, she is nodding along.\n\n“I like that one,” says the dragon. “People are so unfair about them.” Then she takes you higher.', options: fightNow(lost) });
scene('peak.scale', { title: 'The peak', text: 'You see it! There, on the left side, under the wing: one scale is missing. You take aim. You breathe out. It is a perfect shot.\n\nIt goes “tink”.\n\n“That is a birthmark,” says the dragon.', options: fightNow(lost) });

// ================================================================ the ending

/** Karl's plan worked: she ate the pink biscuit. */
const tamed = (g) => `Nobody moves.

The dragon gets up, all of her. She comes across the ice, and bends down until her chin is in the snow in front of you, and looks at you with one yellow eye, and the eye is wet.

“Oh,” says the dragon. “It is YOU.” She sniffs you from your boots to your hair. “I love you,” she says. “I love everybody. Why did nobody ever tell me about SNACKS?”

${{ egg: g.flags.egg === 'have' ? 'Behind her something goes “crack”, and a small voice says: “Mew?” She pushes him over to you with her nose, blanket and hat and all. “His name is Reginald,” she whispers. “You are his uncle now. All of you. Even the one with the feet.”' : '“They took my egg,” she says after a while, in a small voice, for a dragon. “Will you help me to look?” You will. The dwarves open the vault before you have knocked. You would, too.', hoard: '“They took my gold,” she says. “I was so angry about it.” She thinks. “It was mostly cups.”', tunnel: 'Far below, the train goes through. She puts up her ears. “Is that a BIRD?” says the dragon.' }[g.motive]}

“So,” says Karl. He is lying on his back in the snow with a cat on his face. “That was plan C.”

“What were A and B?” you ask.

“A and B were running.”

“I did most of it,” says Donut.

Then the sun comes over the edge of the world, all at once, and hits you from behind. You raise your fist. ${bard(g) ? 'Your friends raise theirs' : `${name(g)} raises one too`}. Karl raises one. Next to you, very carefully, so that nobody falls off the mountain, a dragon raises one as well. Somewhere, a power chord.

The picture stops.`;

scene('won', {
	title: 'The Black Dragon',
	enter: (g) => {
		g.won = 1;
		g.card = 0;
		g.trip = null;
	},
	text: (g) => (g.flags.tamed ? tamed(g) : `She falls for a long time. Then there is snow in the air, and it does not come down, it just hangs there, and shines.

She is lying on her side. Her eye finds you. It is not angry any more. It is a very old eye.

${{ egg: g.flags.egg === 'have' ? '“His name is Reginald,” says the dragon. “Do not let anybody knit for him. He will be unbearable.” Behind her, something goes “crack”, and a small voice says: “Mew?”' : '“Find him,” says the dragon. That is all that she says. You promise it. You do not know yet how you are going to keep it, but you will.', hoard: g.flags.hoard === 'returned' ? '“Leave it here,” says the dragon. “All of it. Do not count it. It was never about how much.” You leave it there.' : '“It was my mother’s,” says the dragon. “The cup with the dent. The rest is just gold.” You will find that cup. It takes you a year, but you will put it back.', tunnel: g.flags.tunnel === 'closed' ? '“Oh,” says the dragon. “It really is quiet.” She puts her head down on her front feet, like a cat, and closes her eyes.' : 'Far below, the train goes through. You see her wait for it, one last time. That evening you go to the Citadel, and pull the lever yourself.' }[g.motive]}

Then the sun comes over the edge of the world, all at once, and hits you from behind.

You raise your fist. ${bard(g) ? 'Your friends raise theirs' : `${name(g)} raises one too`}. Somewhere, a power chord.

The picture stops.`),
	options: [{ t: 'Whatever became of everybody?', to: 'cards' }],
});
const CARDS = [
	(g) => (g.flags.tamed ? ['The Black Dragon', 'came home with you. She sleeps behind the bar, in what used to be the next village. The west was built up again in one summer, because it is quick when somebody can lift a barn. She pays for everything she burned, a little every month. She is very good with children, and terrible with postmen.'] : null),
	(g) => (g.flags.karl === 'given' ? ['Karl and Donut', 'found more stairs behind the cave, and went down them, arguing. There are eighteen floors, she had heard, and somebody at the bottom who owes her an apology. He still has no shoes. Every year you get a card with a paw on it. It says: ADEQUATE.'] : g.flags.karl === 'kept' ? ['Karl', 'went down some stairs that nobody else could see. He would have liked some company.'] : null),
	(g) => (g.flags.karl ? ['Britney', 'left the third-tier bard after two weeks. There had been a twelfth verse.'] : null),
	(g) => (g.flags.miri === 'saved' ? ['Miri', 'taught painting in Stars Hollow for the rest of her life, in the daytime, next to the window. She still drinks a lot of tomato soup. You check every time.'] : g.flags.miri === 'killed' ? ['Stars Hollow', 'sleeps well. Nobody there can say why the last house in the village still has a candle in the window every night. There is nobody in it. It smells of goat.'] : ['Miri', 'was never found out. Stars Hollow gave up on nights, and now does everything in the morning. She feels terrible about it.']),
	(g) => (g.flags.miri ? ['The Goat', g.flags.miri === 'saved' ? 'went back to normal after eleven weeks. He sits for her on Sundays. He has asked to be painted from his good side. He is red on the other one.' : 'has fourteen children. They are all learning to write. It is only one word so far, and it is your name.'] : null),
	(g) => (g.quests.fire === 'done' ? ['Port Nakatomi', 'was built up again, in stone. The guard with no shoes got new shoes. He was thrown a party, in a tall building. He did not go.'] : ['Port Nakatomi', 'is still burning a little. People come from far away to see it.']),
	(g) => (g.flags.karl === 'given' ? null : g.flags.donut ? ['Donut', 'went back to the inn as a legend, and told everybody that she had done it alone. Nobody dared to ask about the clean shirt.'] : g.flags.soap ? ['Donut', 'has not forgotten the biscuit. Every year, on that day, you find something in your left shoe.'] : g.quests.donut === 'done' ? ['Donut', 'is Queen of the sewers, and of most of the street. The rats pay taxes. She calls them “the interns”.'] : ['The rats', 'have a mayor now. He is doing quite well. The buses are on time.']),
	(g) => (g.quests.wedding === 'done' ? ['Prince Mastro', bard(g) ? 'became a better man, on account of your hair. He opened a home for pigs. He lives in it.' : 'got married again, and again. He still sings your song at every one of them. He knows only the part with his name in it.'] : null),
	(g) => (g.quests.gang === 'done' ? ['Mikey, Dusty, Luke and Bill', 'still play every Thursday. In their game there is a hero called ' + g.hero.name + '. Level ' + g.hero.level + '. There is a fifth chair, and nobody is allowed to put a coat on it.'] : g.quests.gang ? ['Mikey', 'played on alone for a long time. One day he moved the screen away, and looked at the three empty chairs, and went out to look for them himself. That is another story. It is longer than yours.'] : null),
	(g) => (g.flags.play || g.seen['gang.play'] ? ['Kevin the elf', 'reached level four, and is believed to have opened a bakery.'] : null),
	(g) => (g.seen['willy.fair'] ? ['The Inferno', 'was seen off Port Zissou, off Kapa, and once, by a very drunk man, over the moon. There is always somebody at the wheel, with two good eyes. The golf course was never built.'] : g.seen['willy.out'] ? ['Goondock Cove', g.flags.goondock ? 'is still there. They have put your name on a bench. If you look at it from the side, it says something else.' : 'is a golf course. It has eighteen holes. On the fourteenth, when the wind is right, you can hear a bone piano.'] : ['Goondock Cove', 'was mowed on Monday.']),
	(g) => (g.quests.boys === 'done' ? ['The Hotel Desert California', 'is run by a girl called Star. You can check out any time you like, and you can also leave. The Frog brothers do the security. There has been nothing to do since, and they are ready.'] : null),
	(g) => (g.quests.shark === 'done' ? ['Captain Steve', g.flags.shark === 'free' ? (g.flags.ned === 'told' ? 'still goes out every Tuesday, with Ned. They never catch anything. They have never been so happy about it.' : 'named the new boat after Ned. When people ask who that was, he says: “My son.” He says it as often as he can.') : 'sold the ship. He lives inland. On some nights he gets up, and turns off the lamp, and waits for something.'] : null),
	(g) => (g.quests.trees === 'done' ? ['The Tallest Stump', 'has a small green thing growing in the middle of it. It has a fence. The fence has a guard. He is orange, and he does not take breaks.'] : null),
	(g) => (g.quests.road === 'done' ? ['Furiosa', 'planted the first tree on the rock herself. It has a sign: NOBODY’S. The water is always on.'] : null),
	(g) => (g.flags.sicilian ? ['The Sicilian', 'is now a professor. His first lecture was called “Why I Was Right”. It is still going on.'] : null),
	(g) => (has(g, 'mango') ? ['Mango', 'runs along the coast road every morning. Travelers say that she looks back once, to see whether you are coming. You are always coming.'] : g.quests.mango === 'lost' ? ['Mango', 'still stands on the dock, some evenings, orange, in the rain.'] : null),
	(g) => (g.bosses.karen ? ['Kra(cked-out) Karen', 'has filed a complaint. It has four thousand pages. The last one is just a very long sniff.'] : null),
	(g) => (g.bosses.terminator ? ['The Terminator', 'said that he would be back.'] : g.flags.stripped ? ['The Terminator', 'is still wearing your clothes. He won a prize for them.'] : null),
	(g) => (g.bosses.trump ? ['Donald Trump', 'says that it was HE who killed the dragon. She was very big. Bigger than people know. She had tears in her eyes.'] : g.flags.wallSeen ? ['The Wall', 'is still there. It fell over in a light wind, but he says that this was the plan.'] : null),
	(g) => (g.bosses.predator ? ['The three red dots', 'were last seen on a cat toy in Hemingway.'] : null),
	(g) => (g.flags.laughed ? ['The rabbit', 'is remembered. You laughed. You have never laughed at a small animal again.'] : null),
	(g) => (g.flags.volleyball ? ['The volleyball', 'lives on your mantelpiece. He has not said a word since the mountain. You have never had a better friend.'] : g.start === 'kapa' && g.seen['start.kapa.wilson'] ? ['The volleyball', 'is still out there.'] : null),
	(g) => (g.flags.artax ? ['The horse', 'has a stone of his own now. You bring the flowers yourself.'] : g.seen['swamp.saved'] ? ['The horse', 'lives in a meadow with no water in it at all. You tell him every day.'] : null),
	(g) => (g.flags.citadel ? ['Cid', 'fixed everything on the list, and was very unhappy, until something fell off.'] : null),
	(g) => (bard(g) ? ['The band', 'got back together. It was you. It was always going to be you. The hair went on without you, and has a career of its own.'] : [mate(g).name, { Ferris: 'gave everything back, one door after the other, and was invited to dinner at every one of them. He has only stolen one thing since then, and it was a red cart, and it was for a friend.', Carlton: 'finished the dance for the dragon. He danced it once, on the peak, alone, in the snow. Those who saw it say that they are not sad any more, and cannot explain it.', Willow: 'read all the books again, and wrote a different last page into every one of them.', Sarah: 'still does pull-ups. But she sleeps now, with both eyes closed, next to a fence, with children on the other side.' }[mate(g).name]]),
	(g) => [g.hero.name, `needed ${g.day} days, died ${g.deaths === 0 ? 'not once' : g.deaths === 1 ? 'once' : `${g.deaths} times`}, and opened a small bar in ${placeById[g.start].name}. It is clean, and well lighted. When people ask about the dragon, you pour them something, and look out of the window, and say: “It was the friends we made along the way.” It is a terrible line. It is also true.`],
];
const cards = (g) => CARDS.map((f) => f(g)).filter(Boolean);
scene('cards', {
	title: (g) => cards(g)[g.card][0],
	text: (g) => `${cards(g)[g.card][0]} ${cards(g)[g.card][1]}`,
	options: (g) => [{ t: 'Next', when: () => g.card < cards(g).length - 1, do: () => (g.card += 1), to: 'cards' }, { t: 'The end', when: () => g.card >= cards(g).length - 1, to: 'the.end' }],
});
scene('the.end', { title: 'The end', ending: true, text: (g) => `You have beaten the Black Dragon. Most people never do.\n\n${g.day} ${g.day === 1 ? 'day' : 'days'}. Level ${g.hero.level}. ${done(g)} of ${Object.keys(QUESTS).length} side quests. ${deeds(g) - done(g)} of 3 bosses that nobody asked you to fight.`, options: [] });
void arrive, finish, onward, take, figures;
