// The five bosses, Cid and the Citadel, the three reasons for the dragon's rage,
// Crom's Gate, the dragon herself, and what became of everybody.
import { arrive, bard, clue, crowd, deeds, done, ENCOUNTERS, finish, give, go, gold, has, health, hurt, is, keys, mate, missed, names, NEEDED, note, onward, party, pass, pick, price, QUESTS, scene, several, size, sleep, take, VISITS } from '../game.js';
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
const sarah = (g) => !several(g) && is(g, 'wizard', 'ventriloquist', 'bard');

// ================================================================ the Xenomorph

scene('arrive.black-mines', {
	title: 'The Mines of the Black Dwarves',
	text: (g) => `The dwarves have moved out. Their beds are standing in the snow, in neat rows, and every one of them is made. Their king is sitting on a chest of drawers with a blanket around his shoulders.

“We dug too greedily,” he says.

“And too deep?”

“No, no, the depth was fine.” He looks over at the door. “There were eggs down there. Leathery ones, about so high. Durin leaned over one to see if it was worth anything.” He’s quiet for a while. “It hugged his face. We thought it was just being friendly.”

Eighty dwarves look at ${bard(g) ? 'your hair' : 'your weapon'}, and then at the snow.

“Whoever gets us our mine back,” says the king, “can have the key. The one for up there. My grandfather made it, so that nobody would ever go up by accident.”`,
	options: [{ t: 'Say that you’ll have a look', to: 'town' }, { t: '“Burn it all, from above. It’s the only way to be sure”', to: 'xeno.orbit' }],
});
scene('xeno.orbit', { title: 'The Mines of the Black Dwarves', text: '“From above?” says the king.\n\n“From orbit, ideally.”\n\nThey get into a circle and talk it over, and they really do give it some thought. Then the king comes back. “We LIVE here,” he says.', options: back });
const hunted = (g) => !g.bosses.xenomorph;
visit('black-mines', 2, { when: hunted, t: 'Go down the main shaft', to: (g) => (g.seen['mine.3'] ? 'xeno.shaft' : 'mine.1'), look: 'The lift still works. You were kind of hoping it wouldn’t.' });
visit('black-mines', 4, { when: hunted, t: 'Crawl through the vents', roll: ['dexterity', 14], to: 'xeno.vents', no: 'xeno.ventsbad' });
visit('black-mines', 5, { when: (g) => hunted(g) && !g.seen['xeno.eggs'], t: 'Don’t lean over them', to: 'xeno.eggs', look: 'A whole hall full of eggs, sitting in a warm fog. They’re closed, but when you look at one, it opens a little, politely, like somebody holding a door for you.' });
visit('black-mines', 6, { when: hunted, t: 'Wait for it here', to: 'xeno.shaft', look: 'The walls aren’t rock anymore. They’re ribs, or pipes, or somehow both, and something down here has been very busy building. “Game over, man,” somebody has scratched into the floor. “Game over.”' });
visit('black-mines', 5, { when: (g) => !hunted(g), look: 'The dwarves are frying up the eggs. “Waste not,” says the king. You’re suddenly not that hungry.' });
visit('black-mines', 6, { when: (g) => !hunted(g), look: 'They’re turning the nest into a ballroom. You have to admit, it already had the ceiling for it.' });
scene('xeno.eggs', { title: 'The hatchery', enter: (g) => (g.flags.eggs = true), text: 'You don’t lean over them, and it’s the hardest thing you’ve ever not done.\n\nBehind the last row you find a very small dwarf girl with a doll and the first few hairs of what’s going to be a great beard.\n\n“They mostly come at night,” she says. “Mostly.”\n\nShe’s been down here for three weeks. She takes your hand and shows you the ways that it uses. It’s fast, she says, and it always comes from above. When she finally walks out of that door, eighty dwarves make a sound that you’ll remember for the rest of your life.', options: [{ t: 'Now you know where it’ll come from. Go and find it', fight: 'xenomorph', edge: { first: true }, to: 'xeno.won' }, { t: 'Rest first', to: 'town' }] });
scene('xeno.shaft', {
	title: 'The main shaft',
	text: (g) => `It’s dark down here, and warm, and something is dripping. When you stop to listen, the dripping stops, too.

${name(g)} is holding a small box from the dwarves that goes “beep” whenever something moves nearby. It goes “beep”. Then it goes “beep beep”.

“It’s nine meters away.” “Eight.” “Six.” “That can’t be right. That’s inside the room.”

Very slowly, everybody looks up at the ceiling.`,
	options: [
		{ t: 'Fight', note: 'it heard you coming', fight: 'xenomorph', edge: { surprised: true }, to: 'xeno.won' },
		{ t: 'Close every tunnel but one, with ice', when: (g) => party(g).some((h) => h.spells.includes('ice')), to: 'xeno.sealed' },
		{ t: 'Do what Bill said: get it into a narrow place', when: (g) => g.flags.billAdvice, to: 'xeno.sealed' },
		{ t: 'Back up, very slowly', to: 'town' },
	],
});
scene('xeno.sealed', { title: 'One tunnel', text: 'You close off the first tunnel, and then the second one, and the whole time you can hear it running around behind the walls, looking for the third.\n\nThen there’s only one way left. It’s about as wide as a coffin, and you’re standing at the end of it with a lamp.\n\nHere it comes. It can’t turn, and it can’t jump. It’s still the worst thing you’ve ever seen, but now it’s the worst thing you’ve ever seen in a pipe.', options: [{ t: 'Fight', note: 'no room for the second mouth', fight: 'xenomorph', edge: { noSpecial: true }, to: 'xeno.won' }] });
scene('xeno.vents', { title: 'The vents', text: '“Come out to the mines,” you mumble. “See the dwarves. Have a few laughs.” You drag yourself along on your elbows with a lighter between your teeth.\n\nThen you see it through a grate. It’s right underneath you, curled up and fast asleep, with its tail wrapped around itself, and it almost looks sweet. It does not look sweet.', options: [{ t: 'Drop on it', fight: 'xenomorph', edge: { first: true }, to: 'xeno.won' }] });
scene('xeno.ventsbad', { title: 'The vents', text: 'You crawl for an hour, and then you come around a corner, and there’s somebody else in the vent.\n\nIt had the same idea. It’s a lot better at it than you are.', options: [{ t: 'Fight, on your stomach', fight: 'xenomorph', edge: { surprised: true }, to: 'xeno.won' }] });
scene('xeno.won', {
	title: 'It is dead',
	enter: (g) => {
		give(g, 'xeno');
		note(g, 'You have the first key: black, heavy, and slightly warm.', 'big');
	},
	text: (g) => `It takes a long time to die, and it takes a good part of the floor with it.

The dwarves come down with their lamps and walk around it twice, just to be sure. Then the smith pulls out a hammer, because he can’t help himself. “Look at that shell,” he says. “LOOK at it.”

By the evening he’s made you something out of it. It’s black, it has ribs, and nothing gets through it. “It’ll make you faster, too,” says the smith. “We don’t know why. We decided not to ask.”

The king gives you the key with both hands. ${g.flags.eggs ? 'The small girl hugs you, around the knee, since that’s as far up as she gets. ' : ''}“You’re one of us now,” he says. You’re twice as tall as he is, but everybody’s much too moved to bring it up.`,
	options: back,
});

// ================================================================ Karen

visit('bayside', 3, { when: (g) => !g.bosses.karen, look: '“It wants to speak to somebody,” says a fisherman. “So we sent the mayor. Then we sent the mayor’s deputy. Now it says it wants somebody ABOVE them.”' });
visit('bayside', 4, { when: (g) => !g.bosses.karen, t: 'Walk out to the end of the pier', to: 'karen.pier' });
visit('bayside', 4, { when: (g) => g.bosses.karen, look: 'They’ve fixed the pier, and at the very end of it they’ve put up a little box for complaints. Nobody dares to touch it.' });
visit('bayside', 7, { when: (g) => !g.bosses.karen, t: 'Go out with him', cost: (g) => price(g, 60), roll: ['constitution', 13], to: 'karen.boat', no: 'karen.sick' });
scene('karen.pier', {
	title: 'The end of the pier',
	text: (g) => `The water bulges, and first come the arms, all eight of them, and every one of them is pointing at you. Then comes the head. It’s as big as a church, it has a haircut, and right under the nose there’s a white mustache that no wave has ever managed to wash off. Nobody knows how. She lives in the ocean. She’s always wet. The mustache is dry.

“FINALLY,” says Kra(cked-out) Karen. Her eyes are looking in two different directions, and both of them are open very, very wide. “I’ve been waiting for a MONTH. Do you WORK here? I want to speak to the manager of this OCEAN. I haven’t slept since SPRING. I feel AMAZING.”

She sniffs, and somewhere out there a sandbank disappears.

${name(g)} takes one step back. “You talk to her,” says ${name(g)}.`,
	options: [
		{ t: 'Fight her from the pier', note: 'solid ground, for now', fight: 'karen', to: 'karen.won' },
		{ t: 'Roll the barrel of bait into her mouth first', when: (g) => g.flags.barrel, do: (g) => (g.flags.barrel = false), to: 'karen.barrel' },
		{ t: 'Say that you’ll go and get the manager', to: 'karen.manager' },
	],
});
scene('karen.manager', { title: 'The end of the pier', text: '“I’ll WAIT,” says Karen. She grabs the pier with four of her arms, pulls herself a little closer, and starts telling the seagulls all about you.\n\nBehind you, the harbor master is shaking his head. “Yeah, we tried that on day two,” he says.', options: back });
scene('karen.barrel', { title: 'The end of the pier', text: 'This barrel has been sitting in the sun since Kapa. The wood has gone soft, and it’s humming.\n\n“Free sample,” you say.\n\nShe’s swallowed it before you can finish the word. For a moment there’s nothing. Then something goes to work, very deep down, and her face turns from white to green and finally settles on a color that nobody has named yet, for good reason. Only the mustache stays exactly as it was.\n\n“I’m going to leave,” says Karen, holding on to a ship, “a REVIEW.”', options: [{ t: 'Now', note: 'she starts at three quarters of her health', fight: 'karen', edge: { health: 0.75 }, to: 'karen.won' }] });
scene('karen.boat', { title: 'On the water', text: '“Farewell and adieu,” sings the man with the scars. The boat goes up, and the boat comes down, and you don’t go along with any of it. You just stay there in the middle, like a plumb line.\n\nYou come at her from behind, straight out of the sun, and from here you can actually reach the haircut.\n\n“Smile,” says the man.', options: [{ t: 'Strike', note: 'you go first, and reach her head', fight: 'karen', edge: { first: true, health: 0.9 }, to: 'karen.won' }] });
scene('karen.sick', { title: 'On the water', enter: (g) => health(g, -14), text: 'You’re leaning over the side. You’ve been leaning over the side since the harbor, if we’re being precise.\n\nBetween two waves you notice an eye in the water, right underneath you, and it’s looking at what you’ve just given it.\n\n“EXCUSE me?” says the sea.', options: [{ t: 'Wipe your mouth, and fight', fight: 'karen', edge: { surprised: true }, to: 'karen.won' }] });
scene('karen.won', {
	title: 'The harbor of Bayside',
	enter: (g) => {
		give(g, 'growler', 2);
		note(g, 'You have the second key: silver, wet, with a hair on it.', 'big');
	},
	text: `“This,” says Karen on her way down, “is not OVER. I know people. I know a WHALE.”

The water closes over her. Something white floats around up there for a moment longer, still very much a mustache, and then that goes under, too.

The whole city comes running out onto the pier. A brewer rolls two jugs over to you, and they’re ticking. “We made them for her,” he says, “but nobody had the arm for it. Boom growlers. You don’t drink them. Well, one guy did.”

There’s a key stuck in one of the suckers, and it’s clearly been there for ages. She’d probably been meaning to complain about the lock.`,
	options: back,
});

// ================================================================ the Terminator

/** Whoever lost against this one can try again after a few days. */
const rested = (g, boss) => g.day >= (g.flags.rematch?.[boss] ?? 0);
ENCOUNTERS.push({ scene: 'term.meet', first: true, again: true, when: (g) => g.hero.level >= 3 && !g.bosses.terminator && !g.flags.stripped && rested(g, 'terminator') });
ENCOUNTERS.push({ scene: 'term.again', again: true, when: (g) => rested(g, 'terminator') && g.flags.stripped && !g.bosses.terminator && g.day > g.flags.stripped + 6 });
scene('term.meet', {
	title: 'On the road',
	text: (g) => `There’s thunder, and blue light, and then a perfectly round piece of the road is just gone, and a very large man is kneeling in the hole. He stands up. He isn’t wearing any clothes, and it doesn’t bother him one bit, and that’s what bothers you.

He walks right up to you and looks at your feet, your shoulders, and ${g.flags.horse ? 'your horse' : 'your walking stick'}, in that order.

“I need your clothes,” he says, “your boots, and your ${g.flags.horse ? 'horse' : 'motorcycle'}.”${g.flags.horse ? '' : '\n\n“My what?”\n\nHe thinks about it. “Your stick,” he says.'}${sarah(g) ? '\n\nBehind you, Dame Sarah has gone white. “I KNEW it,” she says. “I told them. I told ALL of them. Nobody ever listens about the machines.” And before you can get a word in, she’s already in the air.' : ''}`,
	options: (g) =>
		sarah(g)
			? [{ t: 'Go after her', note: 'she’s already hit him once', fight: 'terminator', edge: { first: true }, to: 'term.won' }]
			: [
					{ t: 'Give him everything', to: 'term.give' },
					{ t: 'Refuse', fight: 'terminator', do: noThumb, to: 'term.won' },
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
	text: (g) => `He puts all of it on, right there in the road. There’s no way that any of it should fit him. It looks fantastic.${g.flags.kept ? ' The black armor is the only thing he gives back. “This armor is alive,” he says. “It does not like me,” and you nod, as if you’d known that the whole time.' : ''}

Then he takes your sunglasses out of your bag. You didn’t even know you owned sunglasses.

“I’ll be back,” he says.

“Please don’t,” says ${name(g)}.

In the next village somebody lends you a coat. It’s orange, and not in a good way.`,
	options: onroad,
});
/** He only sinks into the gold if this fight is the one at the smelter. */
function noThumb(g) {
	g.flags.thumb = false;
}
scene('term.again', { title: 'On the road', text: (g) => `He said he’d be back, and, well, here he is.\n\nHe’s wearing your clothes, and he’s wearing them so much better than you ever did that people are turning around to look at him.\n\n“You are ${g.hero.name},” he says. There’s a gun in the box of roses under his arm.`, options: [{ t: 'This time: fight', fight: 'terminator', do: noThumb, to: 'term.won' }, { t: 'Say that you’re somebody else, and point', roll: ['charm', 14], to: 'term.fooled', no: 'term.caught' }] });
scene('term.fooled', { title: 'On the road', enter: (g) => (g.flags.stripped = g.day + 400), text: '“That way,” you say, and you point at pretty much everything.\n\nHe looks at you for a very long time, with one eye that’s just a little bit red. Then he pulls a notebook out of what used to be your pocket and crosses something out.\n\n“No problemo,” he says.', options: onroad });
scene('term.caught', { title: 'On the road', text: 'He doesn’t run. He just walks. It doesn’t matter how fast you go, because every time you turn around, he’s still walking, and he’s closer.', options: [{ t: 'Fight', fight: 'terminator', edge: { surprised: true }, do: noThumb, to: 'term.won' }] });
scene('term.smelter', {
	title: 'The smelter of the Golden Dwarves',
	enter: (g) => {
		pass(g, 10);
		g.trip = null;
		g.at = 'golden-mines';
	},
	text: 'So you run. You steal a cart, and you take it down a canal, and he’s right behind you on a bigger cart, and you go flying through the gilded gate without even wiping your feet.\n\nThen you’re out of road. All that’s left is an iron bridge, and underneath it a whole lake of gold, bubbling away so hot that your eyebrows curl.\n\nHe walks out onto the bridge. It’s a pretty narrow bridge. He’s a pretty heavy man.',
	options: [{ t: 'Now', note: 'he starts at half of his health', fight: 'terminator', edge: { health: 0.5 }, do: (g) => (g.flags.thumb = true), to: 'term.won' }],
});
const keepOr = (id, label) => [{ t: `Take the ${label}, and leave your ${'old weapon'}`, note: (g) => `you have: ${WEAPONS[g.hero.weapon.id].name}, ${WEAPONS[g.hero.weapon.id].dice.join('d')}. This one: ${WEAPONS[id].dice.join('d')}${WEAPONS[id].spread ? `, split between up to ${WEAPONS[id].spread} enemies` : ''}`, do: (g) => give(g, id), to: 'road.on' }, { t: 'Keep your own, and sell his in the next village', do: (g) => gold(g, 700), to: 'road.on' }];
scene('term.won', {
	title: 'He won’t be back',
	text: (g) => `${g.flags.thumb ? 'He goes down into the gold, slowly, without making a sound. The last thing you see of him is his hand, and the last thing the hand does is this: thumbs up.\n\nNobody can explain why you’re all crying.' : 'It takes a long time to stop. Even when there’s almost nothing left of it, the almost nothing keeps crawling after you, until ' + name(g) + ' drops an anvil on it. “You are terminated,” says ' + name(g) + ', and you get the feeling that somebody’s been saving that one up.'}

His gun is lying on the ground, still warm. You look for the place where the bullets go in, but they don’t go in. There are simply always more of them.`,
	options: keepOr('shotgun', 'Boomstick'),
});

// ================================================================ Donald Trump

ENCOUNTERS.push({ scene: 'trump.wall', first: true, again: true, where: ['plains', 'desert', 'east'], when: (g) => !g.bosses.trump && g.hero.level >= 2 && g.day >= (g.flags.wallDay ?? 0) });
/** Visitors who have sat through the Bible quotes on the site get the weak version. */
const maga = (g) => found(g, 'maga');
const wallFight = (g) => (maga(g) ? 'trumpmaga' : 'trump');
/** Karen stays away once she has met the manager. */
const noKar = (g) => (g.flags.noKaren ? { less: ['kar'] } : {});
const toll = (g) => price(g, 40) * 2 ** (g.flags.tolls ?? 0);
scene('trump.wall', {
	title: 'The Wall',
	enter: (g) => (g.flags.wallDay = g.day + 5),
	text: (g) => (g.flags.tolls || g.flags.wallSeen
		? 'The wall is still there, and it’s gotten higher. Somebody has written GREAT on it, in gold, and only needed two tries to spell it.\n\n“They came back,” he tells the men in the red hats. “Everybody comes back. They love the wall.”'
		: `The road stops, and what it stops at is a wall. It’s ten meters high, and it goes on for exactly as far as you can see if you’re not looking very hard.

In front of it stands a man the color of a carrot, wearing a tie that goes all the way down to his knees. Behind him ${maga(g) ? 'stands one very small man in a red hat, whose beard only grows on his neck. He’s holding up a sign, the wrong way around. Next to him stands a woman' : 'stand four men in red hats, with their names on their shirts so that they can look them up: V-INCEL, STUPID RED HAT, NECKBEARD and MAXIMUS IDIOTUS. Next to them are two ICE Agents with masks on their faces and boomsticks in their hands, and a woman'} with a clipboard and a very sharp haircut.

“It’s a beautiful wall,” he says. “The dragon’s going to pay for it. She called me. She was crying. She said: Sir. She said: Sir, please.” He holds out a small hand. “There’s a toll. It’s the best toll. People tell me they’ve never paid a toll like it.”`),
	options: (g) => [
		{ t: 'Pay the toll', cost: toll(g), do: (h) => ((h.flags.tolls = (h.flags.tolls ?? 0) + 1), (h.flags.wallSeen = true)), to: 'trump.paid' },
		{ t: 'Walk around it', do: (h) => (h.flags.wallSeen = true), to: (h) => (h.flags.noKaren ? 'trump.gap' : 'trump.around') },
		{ t: 'Fight', fight: wallFight, edge: noKar, to: 'trump.won' },
		{ t: 'Walk through it', note: 'as if it weren’t there', when: (h) => found(h, 'idclip'), do: (h) => (h.flags.wallSeen = true), to: 'trump.clip' },
		{ t: 'Let the Sicilian talk to him', when: (h) => h.flags.sicilian === true, do: (h) => (h.flags.sicilian = 'used'), to: 'trump.wits' },
	],
});
scene('trump.clip', { title: 'In the Wall', text: 'There’s a paperclip with eyes standing next to you. “It looks like you’re trying to walk through a wall,” says Clipford. “Would you like help?”\n\nSo you walk through the wall. It’s gray in there, and very flat, and for some reason you can see the entire country at once, through the floor. Then you’re out on the other side.\n\n“NOBODY can do that!” yells a voice behind you. “It’s the best wall!”\n\n“Would you like to save this wall?” asks Clipford.', options: onroad });
scene('trump.paid', { title: 'The Wall', text: 'You pay up, and a man in a red hat opens a door in the wall. It wasn’t locked. It’s also made of cardboard.\n\n“A tremendous customer,” he calls after you. “Next time it’s double. It’s a deal. You’re getting a deal.”', options: onroad });
scene('trump.around', { title: 'The end of the Wall', text: 'You walk along the wall, and after about forty meters it stops. There’s a small gap there, roughly the size of a country.\n\n“EXCUSE me,” says a voice.\n\nIt’s the woman with the clipboard. Her name is Karen, and she’s no relation to anything in the harbor, she informs you before you can ask, and she’s sick and tired of people asking. “I’m going to need to see some identification. I’m going to need to see EVERYBODY’S identification.”', options: [{ t: '“I’m the manager”', roll: ['charm', 14], to: 'trump.manager', no: 'trump.sorry' }, { t: 'Apologize', to: 'trump.sorry' }] });
scene('trump.gap', { title: 'The end of the Wall', text: 'You walk along the wall to where it stops. Nobody’s there. There’s just a clipboard lying in the grass, and a bird is building a nest on it.', options: onroad });
scene('trump.manager', { title: 'The end of the Wall', enter: (g) => (g.flags.noKaren = true), text: 'It goes very quiet.\n\nShe stares at you. She’s been looking for you for her whole life. In every shop, in every inn, at every counter she’s ever stood at, she has asked for you, and now here you are, and she can’t think of a single thing to say.\n\n“Your store,” she finally whispers, “is a disgrace.” Then she turns around, throws the clipboard over her shoulder, and walks off into the plains, and you’d swear she looks lighter.', options: [{ t: 'Go back, and see to the others', note: 'one fewer', fight: wallFight, edge: { less: ['kar'] }, to: 'trump.won' }, { t: 'Go on. The gap is right there', to: 'road.on' }] });
scene('trump.sorry', { title: 'The end of the Wall', enter: (g) => pass(g, 9), text: '“I want that in WRITING,” says Karen.\n\nSo you write it down, and she corrects it, and you write it down again, and then you sign it in three places. By the time you’re finished, nine hours have gone by, and she has your address.', options: onroad });
scene('trump.wits', { title: 'The Wall', text: (g) => maga(g) ? '“You fell victim to one of the classic blunders!” says the Sicilian, and he hasn’t even started yet.\n\nHe turns to the small man with the beard on his neck and says: “Hello.”\n\nThe small man thinks about it. He has to sit down for it. He’s going to be working on it for a while.\n\n“INCONCEIVABLE,” says the Sicilian, a little hurt. “I had a whole speech.”' : '“You fell victim to one of the classic blunders!” says the Sicilian, and he hasn’t even started yet.\n\nHe asks the four men in the red hats a question. You’re too far away to hear it, but you can see it arrive. V-Incel starts counting on his fingers. Stupid Red Hat starts counting on V-Incel’s fingers. Neckbeard says “Well, actually”, and then nothing. Maximus Idiotus takes off his hat, looks into it for answers, and sits down on the ground. The two ICE Agents ask the question for its papers, and since it doesn’t have any, they lead it away, and nobody ever sees them again.\n\n“INCONCEIVABLE,” says the Sicilian. “It worked!” He’s so surprised that he has to go home and lie down.', options: (g) => [{ t: g.flags.noKaren ? 'That leaves one' : 'That leaves two', note: 'the others are busy', fight: 'trumpalone', edge: noKar, do: (g) => (g.flags.wits = true), to: 'trump.won' }] });
scene('trump.won', {
	title: 'The Wall',
	enter: (g) => {
		g.flags.wallDown = true;
		if (!g.bosses.trump) g.bosses.trump = true;
		give(g, 'delta');
		note(g, 'The wall is gone. All roads are faster now.', 'good');
	},
	text: `He’s driving off to the north. The golf cart gets smaller and smaller, but you can still hear him for a long, long time. “The biggest win,” says the wind. “Nobody’s ever won like that.”

Then the wall falls over. Nobody even touched it. It just stopped believing in itself.

Four people with painted faces step out of the bushes, or possibly they were the bushes. “We’ve been stuck behind that thing for a month,” says the first one, and gives you a small whistle. “Blow it when you’re in a fight, and we’ll come and help. Once. We were never here.”

Then they go back to being bushes. You walk over and take a really close look, and they’re just bushes.`,
	options: onroad,
});

// ================================================================ the Predator

ENCOUNTERS.push({ scene: 'pred.meet', first: true, again: true, where: ['forest'], when: (g) => rested(g, 'predator') && !g.bosses.predator && !g.flags.predGone && g.hero.level >= 3 });
visit('hemingway', 6, { when: (g) => g.flags.predGone && !g.bosses.predator, t: 'Take your weapons, and go looking for the three red dots', do: (g) => pass(g, 6), to: 'pred.meet' });
scene('pred.meet', {
	title: 'The East Forest',
	text: (g) => `The birds stop singing. All of them, in the middle of a word.

You look down. There are three red dots on your chest, in a neat little triangle, and they’re moving up, over your chin, until they’re right between your eyes.

Something’s off about the air in the tree in front of you. It’s bent, just slightly, in the shape of somebody very tall.

“There’s something in those trees,” whispers ${name(g)}. “And it ain’t no man.”`,
	options: [
		{ t: 'Roll in the mud, from head to foot', to: 'pred.mud' },
		{ t: 'Put on the Cloak of No Peeking', when: (g) => has(g, 'cloak'), to: 'pred.cloak' },
		{ t: 'Drop your weapons', to: 'pred.drop' },
		{ t: '“GET TO THE CHOPPER!”', to: 'pred.chopper' },
	],
});
scene('pred.mud', { title: 'The East Forest', text: 'It’s cold, and it gets into absolutely everything. You’re not just lying in a ditch now. You ARE the ditch.\n\nThe air climbs down from the tree and walks past you, so close that you could reach out and touch it. The three dots go left, and then they go right. You hear a clicking sound, and it sounds confused.\n\nThen it turns its back on you.', options: [{ t: 'Strike', note: 'it can’t see you: you go first', fight: 'predator', edge: { first: true, health: 0.85 }, to: 'pred.won' }] });
scene('pred.cloak', { title: 'The East Forest', text: 'You put it on, and now you’re invisible. So you stand there, being invisible, and the three red dots are still right there on your forehead.\n\nIt can see heat. You’re very warm. You’re getting warmer by the second, actually.\n\nThen it switches off its own cloak, probably just to be polite, and now that you’ve seen what’s under there, you wish it hadn’t.', options: [{ t: 'Fight', fight: 'predator', to: 'pred.won' }] });
scene('pred.drop', { title: 'The East Forest', enter: (g) => (g.flags.predGone = true), text: 'You put your weapons on the ground, take a step back, and show it your empty hands.\n\nIt clicks. It comes closer, close enough that you can see yourself in the mask: small, orange, and mostly heart.\n\nThen it makes a sound that’s an awful lot like a sigh, and it’s gone. The birds need a moment. Then one of them finishes its word.\n\nIt only hunts people who can fight back, and it’s decided that you can’t.\n\n“That’s it?” says your companion. “There’s no sport in us?” It hurts a little, to be honest.', options: onroad });
scene('pred.chopper', { title: 'The East Forest', text: 'It echoes through the whole forest. CHOPPER, chopper, chopper.\n\nNobody says anything for a bit.\n\n“What’s a chopper?” asks your companion.\n\nYou have no idea. There isn’t a chopper. There’s never been a chopper. But now it knows exactly where you are.', options: [{ t: 'Fight', fight: 'predator', edge: { surprised: true }, to: 'pred.won' }] });
scene('pred.won', {
	title: 'The East Forest',
	enter: (g) => give(g, 'laser'),
	text: (g) => `“If it bleeds,” you say, trying to catch your breath, “we can kill it.”

It bleeds, all right. It’s bleeding green, and the green glows. Then it takes off the mask, and you’d give a lot for it to put the mask back on.

“You’re one ugly—” says ${name(g)}, and then it laughs, in your companion’s voice, and starts pushing buttons on its arm. The buttons are counting down. It’s a bomb.

You run, and you jump, and behind you a whole piece of the forest turns into a very bright morning.

When it’s over, there’s a small cannon lying in the grass, and it’s the thing that the three red dots came from. It climbs up your arm, makes itself comfortable on your shoulder, and looks wherever you look. It fires at a pine cone. All you did was think about the pine cone.`,
	options: onroad,
});

// ================================================================ the Goat, and the bounty hunter

ENCOUNTERS.push({ scene: 'goat.back', first: true, again: true, when: (g) => g.flags.goat > 0 && g.day >= (g.flags.goatDay ?? 0) + 4 && pick(g, [1, 0]) });
scene('goat.back', {
	title: 'On the road',
	enter: (g) => (g.flags.goatDay = g.day),
	text: (g) => `He’s standing in the middle of the road, and judging by the grass, he’s been standing there for days.

He’s even redder than last time. ${g.flags.miri === 'killed' ? 'Around his neck, on a string, he’s wearing a small paintbrush.' : 'On a hill far behind him, somebody small is running and waving both arms and calling: “Oh, no, please, they were NICE to me!” He can’t hear it. There’s too much steam coming out of his ears.'}

He scrapes the ground with his hoof, once.${g.pal ? '\n\nNext to you, somebody else scrapes the ground, too. Your Goat hands you his can, and he’s never handed anybody his can.' : ''}`,
	options: (g) => g.pal ? [{ t: 'Let the two of them talk about it', do: (g) => ((g.flags.goat = 0), (g.flags.goatPeace = true)), to: 'goat.pal' }] : [{ t: 'Fight', fight: 'goat', to: 'goat.won' }, { t: 'Throw him some mushrooms', when: (g) => g.flags.greedy, do: (g) => (g.flags.greedy = false), to: 'goat.shroom' }],
});
scene('goat.pal', { title: 'On the road', text: (g) => `They walk toward each other until their horns touch, and then they stay like that, for about as long as it takes to eat a sandwich. You know that, because you eat a sandwich.

Then they both scream. It’s the same scream, at the same time, and a tree falls over.

${g.flags.miri === 'killed' ? 'When it’s quiet again, the red one isn’t red anymore. He’s only gray, and tired. He takes the string with the little paintbrush off his neck and puts it down on the road in front of you, and he waits until you’ve picked it up. Then he goes home.\n\nYour Goat doesn’t take his can back right away. He looks at you for a while first.' : 'When it’s quiet again, the red one is a little less red. He takes the list out from under his tongue, looks at it, tears it in half, and they each eat one half.\n\n“Oh, thank goodness,” says Miri, who’s only just made it down the hill, completely out of breath. “There are TWO of them?” She has her sketchbook out before anybody can say no.'}`, options: onroad });
scene('goat.won', { title: 'On the road', enter: (g) => (g.flags.goat -= 1), text: (g) => (g.flags.goat > 0 ? 'He gets back up. He’s limping. Then he walks away, backwards, so that he can keep looking at you.\n\nHe has kids, they tell you in the next village. Fourteen of them. Every night, before they go to sleep, he tells them about you.' : 'He’s lying on his side, and the red is slowly going out of him, like it does with a hot iron. Underneath it he’s just a goat, and a pretty small one at that.\n\nHe looks at you. Then he takes the list out from under his tongue, and he eats it.'), options: onroad });
scene('goat.shroom', { title: 'On the road', enter: (g) => (g.flags.goat = 0), text: 'You put them on the ground and take a big step back.\n\nHe looks at them, and he looks at you. He counts them. He counts them again. They’re all there.\n\nHe eats one, and his eyes wander off in two different directions, and then a small smile spreads across his face, and it’s the most frightening thing you’ve seen so far.\n\nThen he lets you pass.', options: onroad });

ENCOUNTERS.push({ scene: 'bounty', when: (g) => g.flags.bounty && g.day > 5 });
scene('bounty', { title: 'On the road', text: '“To whoever is reading this and isn’t the mayor,” the letter had said, “we have a man for that.”\n\nWell, this is the man. He has a helmet with a slit in it, and a rope, and a jetpack that doesn’t quite work. He holds up a drawing of you, and it’s flattering, at least.\n\n“You’re no good to me dead,” he says, and then he thinks about it. “No, wait. That was the last job. You can be dead.”', options: [{ t: 'Fight', fight: 'bounty', do: (g) => (g.flags.bounty = false), to: 'bounty.won', ran: 'road.on' }, { t: 'Say that the jetpack is on fire', roll: ['charm', 13], do: (g) => (g.flags.bounty = false), to: 'bounty.jet', no: 'bounty.fight' }] });
scene('bounty.fight', { title: 'On the road', text: '“That,” he says, “is the oldest trick in the book.”', options: [{ t: 'Fight', fight: 'bounty', edge: { surprised: true }, do: (g) => (g.flags.bounty = false), to: 'bounty.won', ran: 'road.on' }] });
scene('bounty.won', { title: 'On the road', enter: (g) => gold(g, 90), text: 'He falls into a hole. It’s not even a big hole, but he manages to fall into it for a surprisingly long time.', options: onroad });
scene('bounty.jet', { title: 'On the road', text: 'He looks over his shoulder, and his elbow hits a button.\n\nAnd off he goes: up, then to the left, then into a sail, and then down. It’s not a very dignified end, and for years you’ll be running into people who insist that he deserved a better one.', options: onroad });
visit('bayside', 1, { when: (g) => g.flags.letter === 'sealed', t: 'Deliver the letter. The mayor is having lunch here', do: (g) => (g.flags.letter = 'delivered'), to: 'letter.mayor' });
scene('letter.mayor', { title: 'The Max', enter: (g) => (gold(g, 150), clue(g, 'pattern', 'The mayor of Bayside read you the letter: “She doesn’t burn at random. She burns what was BUILT. Find out who built what, and with whose permission.”')), text: 'He looks at the seal, and then he looks at you. “It’s not open,” he says. Then he says it again, a little more quietly. He’s been mayor for twenty years, and this has never happened before.\n\nHe reads it out loud. “She does not burn at random. She burns what was BUILT. Find out who built what, and with whose permission.”\n\nHe pays you twice what he owes you, and then he orders himself another milkshake, and he doesn’t touch it.', options: back });

// ================================================================ Cid

visit('nakatomi', 5, { when: (g) => !g.flags.citadel, t: 'Sit down next to the man with his head on the table', to: 'cid' });
visit('nakatomi', 5, { when: (g) => g.flags.citadel, t: 'Ask Cid to fly you to the Citadel', do: (g) => pass(g, 5), to: 'cid.fly', look: 'Cid has his own table now, as far away from the band as the building will allow.' });
scene('cid', {
	title: 'The Champagne Supernova',
	text: `He’s got goggles on his forehead, a cigarette behind each ear, and a cotton ball in each ear, too.

“Fourth time,” he says into the table. “That’s the fourth time they’ve played that song since lunch. They only know the one.”

This is Cid, and he owns the only airship that’s allowed to land at the Citadel. He can’t fly it with that song stuck in his head, though. He did try. He ended up flying to the beat.

“Get me some quiet,” says Cid, “and I’ll take you anywhere. Well, there. I’ll take you there.”`,
	options: [
		{ t: 'Pay the band to stop', cost: (g) => price(g, 30), to: 'cid.paid', when: (g) => !g.flags.bandPaid },
		{ t: 'Get on the stage, and sing with them', roll: ['charm', 14], to: 'cid.sing', no: 'cid.boo' },
		{ t: 'Cut the strings of the lute', roll: ['dexterity', 13], to: 'cid.cut', no: 'cid.seen' },
		{ t: 'Listen to the whole set. It can’t be that long', roll: ['constitution', 14], to: 'cid.listen', no: 'cid.broken' },
		{ t: 'Leave', to: 'town' },
	],
});
scene('cid.paid', { title: 'The Champagne Supernova', enter: (g) => (g.flags.bandPaid = true), text: 'They take the money, and they look at it, and the singer is genuinely touched. “This one,” he says, “goes out to our new friend over there.”\n\nThey play it again. They play it slower.\n\nCid looks at you the way you’d look at the captain once the water is up to your chin.', options: [{ t: 'Try something else', to: 'cid' }] });
scene('cid.sing', { title: 'The Champagne Supernova', text: 'You grab the second microphone, and you sing it, and you sing it as if nobody had ever sung it before.\n\nBy the first chorus the front tables are on their feet. By the second, the entire tavern has its arms around the entire tavern, and up on the stage four brothers are looking at each other, two of them for the first time in nine years. And then they finish it. They really do. There’s a last chord, and it ends.\n\nNobody has ever heard the end of it before. It’s beautiful.\n\n“I said maybe,” says the singer, in tears. “Maybe somebody’s gonna be the one that saves us. And after all, it was you.”\n\nCid already has his coat on.', options: [{ t: 'Fly', to: 'cid.fly' }] });
scene('cid.boo', { title: 'The Champagne Supernova', enter: (g) => health(g, -6), text: 'You come in on the wrong word. The band is very nice about it. They wait for you, and then they start again, from the beginning.\n\nSomebody throws a boot. It’s a good boot, too, but there’s only the one.', options: [{ t: 'Sit down again', to: 'cid' }] });
scene('cid.cut', { title: 'The Champagne Supernova', text: 'You stroll past the stage, you drop a coin, and you bend down to pick it up.\n\nTwang.\n\nSilence washes over the room like clean water, and an old man at the bar starts to weep. Then four brothers turn their heads, and for the first time in nine years they all agree on something, and it’s you.\n\n“RUN,” says Cid, happily.', options: [{ t: 'Run to the airship', to: 'cid.fly' }] });
scene('cid.seen', { title: 'The Champagne Supernova', enter: (g) => health(g, -10), text: 'So it turns out that they have a second lute. It also turns out that you can hit somebody with the first one.', options: [{ t: 'Pick the wood out of your hair', to: 'cid' }] });
scene('cid.listen', { title: 'The Champagne Supernova', enter: (g) => (pass(g, 9), (g.hero.stats.constitution += 1), note(g, 'Constitution +1. Nothing can hurt you like that again.', 'good')), text: 'You listen to all of it. Thirty-one times, you listen to it. Somewhere around the twentieth you leave your body and look down at yourself from the ceiling, and you’re tapping one foot.\n\nAfter nine hours they finally stop, because their fingers are bleeding. The chairs are up on the tables, and there’s nobody left in the whole tavern but you and Cid.\n\nHe takes your hand. “Nobody,” he says, “has ever stayed with me.”', options: [{ t: 'Fly', to: 'cid.fly' }] });
scene('cid.broken', { title: 'The Champagne Supernova', enter: (g) => (pass(g, 5), health(g, -12)), text: 'You make it to number nine. Then you hear somebody screaming, and it’s you.', options: [{ t: 'Go out for some air, and come back', to: 'cid' }] });
scene('cid.fly', {
	title: 'In the air',
	enter: (g) => {
		pass(g, 4);
		g.at = 'citadel';
	},
	text: (g) => (g.flags.citadel
		? 'Cid spits over the railing and points at the updated list of things that have fallen off. By now you know better than to stand on the left.'
		: `She’s patched up, she’s loud, and she’s beautiful. “She’ll hold together,” says Cid, and hits something with a wrench. “You hear me, baby? Hold together.”

The city drops away underneath you, and the fields turn into a map, and it’s a pretty good map, too. Over in the west there’s a long line of smoke, and at the end of that line there are mountains.

And for just a moment, on the highest one, something black lifts its head and looks across the entire country, right at you.

Cid doesn’t say anything. He just goes a little faster.`),
	options: [{ t: 'Go ashore, if that’s the word', do: (g) => { const first = !g.flags.citadel; g.flags.citadel = true; go(g, first ? 'citadel.first' : 'town'); } }],
});
scene('citadel.first', { title: 'The Citadel', text: (g) => `A whole city is hanging up here in the sky, held up by steam, brass and confidence. There are towers and trams, and streets that just end. Most of them have a railing where they do. It comes up to about your knee.

“Mind the edge,” says a sign. “Mind the OTHER edge,” says the sign next to it.

Everybody here is well dressed and in a hurry, and none of them have ever been anywhere. They call the rest of the world “downstairs”.

“You’re from downstairs!” says a lady, absolutely delighted, and gives ${name(g)} a coin.`, options: back });
visit('citadel', 6, { when: (g) => !g.flags.leaned, t: 'Lean over the edge, to see how far down it goes', roll: ['dexterity', 11], do: (g) => (g.flags.leaned = true), to: 'citadel.leaned', no: 'citadel.fell' });
scene('citadel.leaned', { title: 'The edge', text: 'It goes down very far. You can see Port Nakatomi from here, about as big as a cookie, and on the cookie there’s a crumb that must be the harbor.\n\nYou hold on to the railing with both hands, and the railing comes off, and you take one big step back and lean it nicely against the wall. Nobody saw that.', options: [{ t: 'Walk away, whistling', to: 'town' }] });
scene('citadel.fell', { title: 'The edge', enter: (g) => { g.flags.leaned = true; g.at = 'nakatomi'; hurt(g, 20); pass(g, 2); }, text: (g) => `The railing comes off in your hands.\n\nIt’s a long way down from a flying city, so there’s time for a lot of thoughts, and yours is that you still have the railing. Then you land in a hay cart, right outside Port Nakatomi. The farmer looks at you, and then he looks up.\n\n“Third one this month,” he says.\n\n${crowd(g) ? 'Your friends take the airship, like normal people, and get there two hours later.' : `${mate(g).name} takes the airship, like a normal person, and gets there two hours later.`}`, options: [{ t: 'Get the hay out of your ears', to: 'town' }] });
visit('citadel', 7, { t: 'Fly back down to Port Nakatomi', do: (g) => (pass(g, 4), (g.at = 'nakatomi')), to: 'town' });

// ================================================================ why she is angry

// The tunnel through her bedroom.
visit('citadel', 1, { when: (g) => g.motive === 'tunnel' && !g.flags.tunnelTold, t: 'Ask about the red line through the mountain', do: (g) => ((g.flags.tunnelTold = true), clue(g, 'bedroom', 'An engineer of the Citadel: the railroad tunnel under the Horns goes straight through a big, warm cave with a round dent in the floor. They noted it as “vacant”.')), to: 'why.tunnel' });
visit('citadel', 1, { when: (g) => g.motive !== 'tunnel' && !g.flags.tunnelTold, t: 'Ask about the red line through the mountain', do: (g) => (g.flags.tunnelTold = true), to: 'why.nottunnel' });
visit('citadel', 1, { when: (g) => g.motive === 'tunnel' && g.flags.tunnelTold && g.flags.tunnel !== 'closed' && g.flags.tunnelDay !== g.day, t: 'Tell them to close the tunnel', roll: ['charm', 16], to: 'why.closed', no: 'why.meeting' });
scene('why.tunnel', { title: 'The Engineers’ Spire', text: '“Our masterpiece!” says the engineer. “Forty kilometers, straight through. It saves us nine minutes.”\n\nHe rolls out the plans for you. Right in the middle, exactly on the line, somebody has drawn a big cave and scribbled a note next to it. WARM, says the note. ROUND DENT IN FLOOR, 30 M. SOME SCALES. VACANT AT TIME OF SURVEY.\n\nIt’s the dragon’s bedroom. They’ve built a railroad through the dragon’s bedroom.\n\n“Vacant,” you say.\n\n“She was out,” says the engineer. “I mean, IT was.” He looks at the plan again, and you can watch it arriving in his face from a long way off, like a train.\n\n“They go every twenty minutes,” he says, very quietly. “With a whistle.”', options: [{ t: 'Say that they have to close it', roll: ['charm', 16], to: 'why.closed', no: 'why.meeting' }, { t: 'Leave it. It’s a very good tunnel', to: 'town' }] });
scene('why.nottunnel', { title: 'The Engineers’ Spire', text: '“Our masterpiece!” says the engineer. “Forty kilometers, straight through. We asked her first, of course.”\n\n“You ASKED her?”\n\n“In writing. She wanted it a little further to the left, and no whistles between ten and six. Very reasonable, really.” He shows you the contract, and it’s signed with a single claw. “Whatever she’s so angry about,” says the engineer, “we checked, and then we checked again. It isn’t us.”', options: back });
scene('why.closed', { title: 'The Engineers’ Spire', enter: (g) => ((g.flags.tunnel = 'closed'), (g.flags.tunnelDay = g.day), note(g, 'The last train has gone through the mountain.', 'big')), text: 'You ask them to picture it. You’re asleep in your own bed, where you’ve been sleeping for four hundred years. And then, every twenty minutes, through the wall, over your pillow, and out the other side:\n\n“Choo choo,” says ' + 'the youngest engineer, and claps a hand over his mouth.\n\nNobody moves. Then the oldest one walks over to the big lever on the wall, which hasn’t been touched since the grand opening, and takes off his hat.\n\nFar below, for the first time in a year, it’s quiet inside the mountain.', options: back });
scene('why.meeting', { title: 'The Engineers’ Spire', enter: (g) => ((g.flags.tunnelDay = g.day), pass(g, 5)), text: 'They take it very seriously. They form a committee, and the committee forms a working group, and after five hours the working group comes to the conclusion that nine minutes are nine minutes.\n\n“Come back tomorrow,” whispers the youngest one, once you’re outside. “They’re always softer on another day.”', options: back });

// The egg.
const knowsEgg = (g) => g.clues.some((c) => c.id === 'egg' || c.id === 'egg2');
visit('golden-mines', 5, { when: (g) => g.motive === 'egg' && !g.flags.egg && !knowsEgg(g), look: 'The deepest door in the mine. It’s as thick as a house, and it’s warm. You leave a handprint on it that dries right away. “Just gold,” says the guard, a little too quickly.' });
visit('golden-mines', 5, { when: (g) => g.motive === 'egg' && !g.flags.egg && knowsEgg(g), t: 'You know what’s in there. Go in', to: 'why.vault', look: 'The deepest door in the mine is warm. “Just gold,” says the guard. You look at him. He looks at his boots.' });
visit('golden-mines', 5, { when: (g) => g.motive !== 'egg' || g.flags.egg, look: (g) => (g.flags.egg ? 'The deepest door in the mine is wide open, and cold.' : 'The deepest door in the mine. “Just gold,” says the guard, and proudly opens it for you. And yep, it’s just gold.') });
scene('why.vault', { title: 'The deep vault', text: 'Two dwarves are sitting on stools, knitting. Between them, on top of a hill of coins, tucked into a blanket with little ducks on it, lies an egg. It’s black, it’s as big as a barrel, and when you come closer, something inside it rolls over.\n\n“We just wanted to know what it was WORTH,” says one of the dwarves, without looking up from his knitting. It’s a very small hat, with holes for horns. “And then nobody wanted to be the one to sell it. And then we were too scared to take it back.”', options: [
	{ t: 'Tell them that you’ll take it home', roll: ['charm', 14], to: 'why.egg', no: 'why.eggno' },
	{ t: 'Wait until they’re asleep, and carry it out', roll: ['dexterity', 15], to: 'why.eggquiet', no: 'why.eggalarm' },
	{ t: 'Leave it here', to: 'town' },
] });
const haveEgg = (g) => ((g.flags.egg = 'have'), note(g, 'You have: a dragon’s egg. It’s warm, and it kicks.', 'big'));
scene('why.egg', { title: 'The deep vault', enter: haveEgg, text: 'They look at each other. Then the older one gets up, wraps the blanket around it the right way, and shows you how to hold it. “Thick end down,” he says. “And talk to it. It likes it when you talk to it.”\n\nThe other one hands you the hat. It’s not quite finished.', options: back });
scene('why.eggno', { title: 'The deep vault', text: '“How do we know you won’t just sell it?” asks the dwarf.\n\nIt’s a fair question, and you hesitate for a second, and that’s one second too many. The needles stop.', options: [{ t: 'Fight your way out with it', fight: 'dwarves', to: 'why.eggquiet', ran: 'town' }, { t: 'Go, and think about what you should’ve said', do: (g) => pass(g, 24), to: 'town' }] });
scene('why.eggquiet', { title: 'The deep vault', enter: haveEgg, text: 'You carry it all the way up through the mine under your coat, past the smelter and past the counting hall, and you look like you’re about eight months along.\n\nThe small hat came along. You couldn’t leave the hat.\n\nAt the gate the guard glances at your belly and wishes you both all the best.', options: back });
scene('why.eggalarm', { title: 'The deep vault', text: 'You’ve almost made it to the door when the egg burps.\n\nIt’s just a small burp, with just a small flame, but it sets the knitting on fire.', options: [{ t: 'Fight your way out', fight: 'dwarves', edge: { surprised: true }, to: 'why.eggquiet', ran: 'town' }] });
visit('bartertown', 2, { when: (g) => g.flags.egg === 'have', t: 'Sell the egg', note: '3500 gold', to: 'why.sell' });
visit('citadel', 3, { when: (g) => g.flags.egg === 'have', t: 'Sell the egg', note: '3500 gold', to: 'why.sell' });
scene('why.sell', { title: 'A buyer', text: 'You name a price, and it’s an obscene one, and the answer comes so quickly that you clearly could’ve asked for double.\n\nUnder your coat, something kicks. Then it holds very still, as if it were listening.', options: [{ t: 'Keep it', to: 'town' }, { t: 'Take the money', do: (g) => ((g.flags.egg = 'sold'), gold(g, 3500)), to: 'why.sold' }] });
scene('why.sold', { title: 'Sold', text: (g) => `They carry it away in a box with holes in it. ${name(g)} walks next to you for the rest of the day and doesn’t say a word. That evening, from far away in the west, you hear a sound, and it goes on for a very long time. It isn’t an angry sound. That’ll come later.`, options: back });

// The hoard.
const knowsHoard = (g) => g.motive === 'hoard' && g.clues.some((c) => c.id === 'vault');
visit('bodhi', 1, { when: (g) => knowsHoard(g) && g.quests.wedding === 'done' && !g.flags.hoard && g.flags.hoardDay !== g.day, t: 'Tell the prince that his gold has to go back', roll: ['charm', 17], to: 'why.prince', no: 'why.princeno' });
scene('why.prince', { title: 'The villa', enter: (g) => ((g.flags.hoard = 'returned'), note(g, 'Forty carts of gold are on the way to Crom’s Peak.', 'big')), text: '“MY gold?” says Prince Mastro.\n\n“HER gold,” you say. “She counts it every night, and it never comes out right.”\n\nHe goes down to the vault, and you can hear him walking up and down on that hill of coins. When he comes back, he’s holding a single cup, and for the first time his big pink face looks like the face of a kid who was given everything except for one thing.\n\n“Nobody’s ever been that sad about losing ME,” he says. “Take it. Take it all. Just leave me the dog.”', options: back });
scene('why.princeno', { title: 'The villa', enter: (g) => (g.flags.hoardDay = g.day), text: '“You’re funny,” says Prince Mastro. “I like funny people. Guards! This one is FUNNY.”\n\nThey show you the garden. From above, and only briefly.', options: back });
visit('crom', 2, { when: (g) => knowsHoard(g) && g.flags.mastroGold && !g.flags.hoard, t: 'Send your share of the gold up to her, on the sled', cost: 1500, do: (g) => ((g.flags.hoard = 'returned'), (g.flags.share = true)), to: 'why.share' });
scene('why.share', { title: 'The last camp', text: '“Up?” says the dwarf with the sled. “I’ve never taken anything UP.”\n\nHe’s back before it gets dark, and he’s very pale. “She counted it,” he says. “Every single coin. Out loud. Then she took one of the cups and held it against her cheek, like this, and closed her eyes.” He thinks about that for a while. “She asked who sent it.”', options: back });

// ================================================================ Crom's Gate

visit('crom', 1, { t: 'Walk up to the woman between the fires', to: 'gate' });
const DOUBT = {
	fire: 'the old town of Port Nakatomi is burning', donut: 'an innkeeper in Port Nakatomi misses his cat', miri: 'in Stars Hollow nobody sleeps', wedding: 'Prince Mastro still needs a singer at Bodhi Beach',
	gang: 'a boy in Shermer is playing all by himself', willy: 'in Goondock Cove they’re packing boxes', mango: 'on an island east of Kapa an animal is stuck in a fence',
	boys: 'in Santa Casper people keep disappearing', shark: 'a captain in Port Zissou is looking for one fish', trees: 'in Endor Hollow the forest is hitting back', road: 'a woman with an iron arm is looking for fighters in Bartertown',
};
scene('gate', {
	title: 'Crom’s Gate',
	text: (g) => {
		if (g.flags.gateOpen) return 'The gate is still open. She’s sitting on the steps with her shoes off, and she looks about ten years younger.\n\n“Forget something?” she says.';
		const missing = [];
		if (!g.bosses.xenomorph) missing.push('“The black key is in the Mines of the Black Dwarves. Something’s sitting on it. It has two mouths.”');
		if (!g.bosses.karen) missing.push('“The silver key is in Bayside, down in the harbor. She’d like to speak to you.”');
		const left = NEEDED - done(g);
		if (left > 0) missing.push(`“And ${['', 'one more place has', 'two more places have'][left] ?? 'three places have'} to sing your name, or she won’t even bother getting up for you. I hear that ${Object.keys(QUESTS).filter((q) => g.quests[q] !== 'done' && !missed(g, q)).slice(0, 3).map((q) => DOUBT[q]).join(', and that ')}.”`);
		return `There’s a tired woman standing between the fires. Her dress is orange, and much too thin for this weather, and her hair is about as big as a hedge. Behind her is a gate, but no wall to go with it.

She looks at you, and her eyes are completely white.

“Are you the Keymaster?” she says.

${missing.length ? `“Not quite,” you say.\n\nShe sighs, and sits down on the steps, and all of a sudden she’s just somebody who’s been on her feet since this morning.\n\n${missing.join('\n\n')}\n\n“I’m here all day,” she says. “I’m here every day.”` : `You hold up both keys.\n\n“Oh, thank God,” she says, in a completely different voice, and kicks off her shoes. “Do you know how long I’ve been asking people that? Some guy last week actually said yes. He was an accountant.”\n\nThe keys turn, both at the same time. At first there’s nothing in the gate, and then there’s a path in it, leading up, with snow on the path, and in the snow there’s a footprint.\n\nYou’re standing in it. It keeps going around you for quite a while.`}`;
	},
	options: (g) => (keys(g) === 2 && done(g) >= NEEDED ? [{ t: 'Go up right now, without a rest', note: 'she won’t expect that', do: () => (g.flags.gateOpen = g.flags.surprise = true), to: startClimb }, { t: 'Stay at the last camp first', do: () => ((g.flags.gateOpen = true), sleep(g)), to: 'camp' }, { t: 'Not yet', do: () => (g.flags.gateOpen = true), to: 'town' }] : back),
});
visit('crom', 5, { when: (g) => g.flags.gateOpen, t: 'Go up to her', do: (g) => (g.flags.surprise = false), to: startClimb });
visit('crom', 5, { look: (g) => (g.flags.gateOpen ? 'The path is open. It goes up, and after that it goes up some more.' : 'You can see it from here. There’s something draped around the top of the mountain, like a scarf. The scarf is breathing.') });

const TALK = {
	thief: (g) => `“I took something,” says Ferris, and he starts laying it all out on the snow: a spoon, a doorknob, half a map, your own purse. “From everybody we met. I was gonna give it all back at the end. And then I thought, what if we don’t get to the end?”\n\nHe looks up at the peak. “Life moves pretty fast,” says Ferris. “If you don’t stop and look around once in a while, somebody burns it.”${g.flags.goondock || g.quests.willy === 'done' ? '\n\nHe does hang on to the coin with the three holes. You pretend that you didn’t see it.' : ''}`,
	cleric: () => 'Brother Carlton is praying. There’s quite a lot of arm in it.\n\nWhen he’s done, he comes and sits down next to you. “You know why I dance?” he says. “I was never any good at the sad ones. I’d be standing there with the family, and I wouldn’t have any words for them. So one day I danced instead, and an old widow laughed. She hadn’t laughed in a year.” He looks up at the mountain. “I don’t have a dance for that,” says Carlton. Then he gets back on his feet and starts working on one.',
	wizard: () => '“So I counted,” says Willow. “And in all the books, somebody has to die on the last page. And it’s usually the friend.” She’s drawing circles in the snow with one finger, and they’re glowing. “So I just wanted to say, if I go all black in the eyes, and, you know, start floating, please don’t fight me. Talk to me about the yellow crayon.”\n\n“What yellow crayon?”\n\n“On my first day of school I broke the yellow crayon,” says Willow, “and I was too scared to tell anybody, and I cried. That’s me. That’s who’s in there. Just remind me.”',
	paladin: () => 'Dame Sarah is doing pull-ups on a branch, just like she has every morning and every evening since you met her.\n\n“I had a dream once,” she says, without stopping. “A fence. Children on the other side. Then a light. I’ve been getting ready for that light my whole life.” She drops down and looks at the peak, and for a moment she smiles. “It’s only a dragon,” she says. “I’m so relieved.”',
};
scene('camp', {
	title: 'The last camp',
	text: (g) => `${several(g) ? `Nobody’s talking. You’ve been talking for weeks, all of you, and all of it was nonsense, and now that there’s finally something to say, nobody wants to be the one who says it.\n\n“If I don’t make it,” says ${name(g)}, “you can have my stuff.”\n\n“I already took your stuff,” you say.\n\nIt’s not even that funny, but you laugh until the snow comes down off the trees.` : bard(g) ? `All four of them are sitting around the fire, and for a while nobody says anything. Then Ferris tells the one about ${g.quests.wedding === 'done' ? 'the wedding, and Carlton shows everybody how the prince cried, and Willow makes the smoke look like him' : 'the substitute teacher, and Carlton acts out every single pupil, and Willow makes the smoke look like the principal'}. Even Dame Sarah laughs, and it sounds like a door that hasn’t been opened in a very long time.\n\n“Whatever happens up there,” says Willow, “your hair looks great.”` : TALK[CLASSES[g.hero.cls].mate](g)}${g.flags.volleyball ? `\n\nYou’ve put the volleyball down next to the fire, so that he can see the stars. ${g.seen.peak ? 'He hasn’t said anything since. You didn’t expect him to.' : 'He hasn’t said anything. He’s never said anything. It has helped more than you can say.'}` : ''}

${done(g) >= 5 ? 'From up here you can see lights all over the country, in places where it was dark when you first came through, and you know the names of the people who lit them.' : 'From up here you can see a few lights, far down below, and a whole lot of dark in between. You think about all the places you never went.'}

In the morning the snow is pink.`,
	options: [{ t: 'It’s time', to: startClimb }, { t: 'There’s still something you want to do', to: 'town' }],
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
	text: (g) => `There’s no wind up here. It’s as if it didn’t dare.

She’s lying around the top of the mountain, black as anything, with snow on her back that doesn’t melt. One eye opens. It’s yellow, and as tall as you are, and it finds you right away.

“${g.hero.name},” says the dragon.

Her voice is quiet. You don’t hear it so much as feel it, coming up through the stones.

“I have read about you,” she says. “${[g.flags.laughed && 'You laughed at a rabbit', g.flags.miri === 'saved' && 'You made soup for a vampire', g.flags.miri === 'killed' && 'You killed a girl who taught painting', g.quests.fire === 'done' && 'You put out a fire. I noticed. It was mine', g.bosses.trump && 'You broke a wall. I had been told that I was paying for it', g.flags.shuffled && 'You danced with your shirt up'].filter(Boolean).slice(0, 3).join('. ') || 'It was a short read'}.”

She stands up, and it takes a while. You keep thinking that must be all of her, and then there’s more.

${g.rocks ? 'Then her eye wanders down to your bag, and gets even bigger.\n\n“Oooohh,” says the dragon. “Nice rocks.”\n\nShe clears her throat. It takes her a second to find the voice again.\n\n' : ''}“The others came for the gold, or for a song. What did YOU come for?”${g.flags.lostDragon ? '\n\nShe tilts her head. “Again,” she adds.' : ''}${g.flags.volleyball && g.seen.peak === 1 ? `\n\nIt’s completely silent up here, and in that silence, from inside your bag, somebody says one word.\n\n“Serve,” says the volleyball.\n\nYou look at ${crowd(g) ? 'your friends' : name(g)}. ${crowd(g) ? 'They’re all' : `${name(g)} is`} looking at the dragon. The dragon is looking at you. Nobody else heard it, and you decide right there that you’re never going to bring it up.` : ''}`,
	options: (g) => [
		{ t: 'Speak to her about why', to: 'peak.why' },
		{ t: 'Put on the Cloak, and get close', when: () => has(g, 'cloak'), to: 'peak.cloak' },
		{ t: 'Don’t say anything. Charge', to: 'peak.charge' },
		{ t: 'Hold up a head of garlic', when: () => g.clues.some((c) => c.id === 'garlic') || g.flags.said?.includes('garlic'), to: 'peak.garlic' },
		{ t: 'Tickle her', when: () => g.flags.said?.includes('tickle'), to: 'peak.tickle' },
		{ t: 'Play her Creed', when: () => g.flags.said?.includes('creed'), to: 'peak.creed' },
		{ t: 'Aim for the missing scale', when: () => g.flags.said?.includes('scale'), to: 'peak.scale' },
	],
});
const fightNow = (more, t = 'Fight') => [{ t, ...battle(more) }];
const lost = { surprised: true, first: false };
scene('peak.why', {
	title: 'The peak',
	text: (g) => {
		if (g.motive === 'egg') return g.flags.egg === 'have'
			? 'You don’t say a word. You set the bundle down in the snow, fold open the blanket with the ducks on it, and step back.\n\nShe makes a sound that you’ve never heard before, and the whole mountain makes it with her. She bends down and breathes on it, so softly that not even the blanket moves. Then she sees the small hat, and she looks at that small hat for a very long time.\n\n“You brought him back,” she says.\n\n“Then you can stop,” you say.\n\n“No,” says the dragon, and she really is sorry about it. “They came into my house while I was asleep. All of you live down there. I will never sleep again, as long as there is a down there.” With her tail, very gently, she pushes the egg behind her. “But I will not breathe as hard,” she says. “He is watching.”'
			: g.flags.egg === 'sold'
				? '“I know where your egg is,” you begin.\n\n“So do I,” says the dragon. “I heard him, when they closed the box.” She doesn’t raise her voice. “I heard the coins.”\n\nYou probably should’ve opened with something else.'
				: '“Something was taken from you,” you say.\n\n“And you have not brought it,” says the dragon. She looks at your hands, and then at your bag. For a second there was something in her eye, and now you get to watch it go out. “Then why are you talking?”';
		if (g.motive === 'hoard') return g.flags.hoard === 'returned'
			? (g.flags.share ? '“You sent back your part of it,” she says. You can see it in the cave behind her, one small, neat pile, sorted by size. “All these years, and one of you sent something back.”\n\n“Then you can stop,” you say.\n\n“I counted it,” says the dragon. “It is a beginning. But I have looked' : '“You sent it back,” she says. You can see it in the cave behind her, a whole hill of it, sorted by size. “All these years, and one of you sent it back.”\n\n“Then you can stop,” you say.\n\n“I counted it,” says the dragon. “It is all there. But I have looked') + ' at it every night, and it is not the same. I only see the hands that were on it.” She folds her wings and comes down onto the ground in front of you, until the two of you are almost eye to eye. “I will not hide from you in the sky,” she says. “You have earned that much.”'
			: g.flags.mastroGold
				? '“Your gold was stolen,” you say. “I know who did it.”\n\n“So do I,” says the dragon. She sniffs. “I can smell it on you. It is in your boots.”\n\nThere’s a coin in your left boot. You’d completely forgotten about it. She hadn’t.'
				: '“Your gold was stolen,” you say.\n\n“Yes,” says the dragon. “And you have come to tell me that. All of you come up here to TELL me things.”';
		return g.flags.tunnel === 'closed'
			? '“Listen,” you say.\n\n“To what?” says the dragon.\n\n“Exactly.”\n\nShe holds still. It’s quiet. It’s quiet under her feet, and in the rock, and in the room with the round dent in the floor. For the first time in a year her eye starts to close, just a little.\n\n“You turned it off,” she says, and yawns, and you can see all the way down.\n\n“Then you can stop,” you say.\n\n“I have been awake for four hundred days,” says the dragon. “I have done things that one does not come back from. If I lie down now, I will have to think about them.” She shakes herself, and she’s slow about it, and she’s so very tired. “Let us get it over with,” she says.'
			: '“You can’t sleep,” you say.\n\nBefore she can answer, here it comes, from far below, through the rock, through your feet, through your teeth: a whistle, and then the train.\n\nShe waits until it’s over. She has learned to wait until it’s over.\n\n“EVERY,” says the dragon, “TWENTY. MINUTES.”';
	},
	enter: (g) => (g.flags.eggShown ||= g.flags.egg === 'have'),
	options: (g) => (knows(g) ? fightNow({ egg: { gentle: 9 }, hoard: { grounded: true }, tunnel: { tired: true } }[g.motive]) : fightNow({}, 'It was worth a try. Fight')),
});
scene('peak.cloak', { title: 'The peak', text: (g) => 'You’re nobody. You’re just a line of footprints in the snow, getting closer.\n\n“How charming,” says the dragon. She closes her eyes and breathes in through her nose. “Leather. Soup. Fear. ' + (g.flags.donut ? 'A cat. ' : '') + 'When did you last wash, hero?”\n\nBut you’re already very, very close.', options: fightNow({ first: true }, 'The first hit is yours') });
scene('peak.charge', { title: 'The peak', text: (g) => `You don’t say anything. You’ve come a long way, and you’ve said a lot of things along the way, and not one of them was as good as this.

You run. And behind you ${crowd(g) ? `${several(g) ? ['two', 'three'][size(g) - 3] : 'four'} people take a breath, and scream, and run with you` : `${name(g)} takes a breath, and screams, and runs with you`}. Somewhere, somebody has an electric guitar. There’s no electricity. It doesn’t matter.`, options: fightNow({ charge: true }, 'Charge') });
scene('peak.garlic', { title: 'The peak', text: 'You hold up the garlic.\n\nShe bends down and gives it a sniff. “That,” says the dragon, “is vampires.”\n\nShe waits, with a certain amount of patience, for you to put it away again. Then she stops waiting.', options: fightNow(lost) });
scene('peak.tickle', { title: 'The peak', text: 'You reach up under her chin and wiggle your fingers.\n\nNot a thing moves in that face.\n\n“There was a man who did that,” she says. “He had a cousin, who said that he should not.”', options: fightNow(lost) });
scene('peak.creed', { title: 'The peak', text: '“Can you take me higher,” you sing, with your eyes closed and your arms spread wide.\n\nWhen you open your eyes, she’s nodding along.\n\n“I like that one,” says the dragon. “People are so unfair about them.” Then she takes you higher.', options: fightNow(lost) });
scene('peak.scale', { title: 'The peak', text: 'There it is! On the left side, right under the wing, there’s one scale missing. You take aim, you breathe out, and it’s a perfect shot.\n\nIt goes “tink”.\n\n“That is a birthmark,” says the dragon.', options: fightNow(lost) });

// ================================================================ the ending

/** Karl's plan worked: she ate the pink biscuit. */
const tamed = (g) => `Nobody moves.

The dragon gets up, all of her, and comes across the ice toward you. She bends down until her chin is in the snow at your feet, and she looks at you with one yellow eye, and the eye is wet.

“Oh,” says the dragon. “It’s YOU.” She sniffs you from your boots all the way up to your hair. “I love you,” she says. “I love everybody. Why did nobody ever tell me about SNACKS?”

${{ egg: g.flags.egg === 'have' ? (g.flags.eggShown ? 'Something goes “crack” behind her' : 'She sniffs at your bag, and you take out the bundle and set it down in the snow, and it goes “crack”') + ', and a small voice says: “Mew?” She nudges him over to you with her nose, blanket and hat and all. “His name is Reginald,” she whispers. “You’re his family now. All of you. Even the one with the feet.”' : g.flags.egg === 'sold' ? '“You SOLD him,” she says, and thinks about it for a while. “Will you help me look?” Of course you will. You’re going to start with the buyer, and you’re bringing her along.' : '“They took my egg,” she says after a while, in a small voice, for a dragon. “Will you help me look?” Of course you will. The dwarves have the vault open before you’ve even knocked. You would, too.', hoard: '“They took my gold,” she says. “I was SO angry about it.” She thinks. “It was mostly cups.”', tunnel: g.flags.tunnel === 'closed' ? 'She puts one ear to the ground. “It’s so QUIET,” says the dragon. “I can hear my TOES.”' : 'Far below, the train goes through, and she pricks up her ears. “Is that a BIRD?” says the dragon.' }[g.motive]}

“So,” says Karl. He’s flat on his back in the snow, barefoot, with his long brown hair all over the place and a cat wearing a tiara and sunglasses sitting on his face. “That was plan C.”

“What were A and B?” you ask.

“A and B were running.”

“I did most of it,” says Donut, and straightens her tiara.

Then the sun comes up over the edge of the world, all at once, and hits you from behind, and you raise your fist. ${crowd(g) ? 'Your friends raise theirs' : `${name(g)} raises one too`}. Karl raises one, too, and in that sleeveless jacket it looks like he’s been practicing. And next to you, very carefully, so that nobody gets knocked off the mountain, a dragon raises one as well. Somewhere, a power chord.

The picture stops.`;

scene('won', {
	title: 'The Black Dragon',
	enter: (g) => {
		g.won = 1;
		g.card = 0;
		g.trip = null;
	},
	text: (g) => (g.flags.tamed ? tamed(g) : `She falls for a long time. Then there’s snow in the air, and it doesn’t come down. It just hangs there and shines.

She’s lying on her side when her eye finds you. It isn’t angry anymore. It’s just a very old eye.

${{ egg: g.flags.egg === 'have' ? (g.flags.eggShown ? '“His name is Reginald,” says the dragon. “Do not let anybody knit for him. He will be unbearable.” Something goes “crack” behind her, and a small voice says: “Mew?”' : 'Something goes “crack” in your bag, and a small voice says: “Mew?” The old eye gets very wide. You take out the bundle and lay it down next to her. “His name is Reginald,” says the dragon. “Do not let anybody knit for him. He will be unbearable.”') : '“Find him,” says the dragon, and that’s all she says. You promise her that you will. You have no idea yet how you’re going to keep that promise, but you will.', hoard: g.flags.hoard === 'returned' ? '“Leave it here,” says the dragon. “All of it. Do not count it. It was never about how much.” So you leave it there.' : '“It was my mother’s,” says the dragon. “The cup with the dent. The rest is just gold.” You’ll find that cup. It’ll take you a year, but you’ll put it back where it belongs.', tunnel: g.flags.tunnel === 'closed' ? '“Oh,” says the dragon. “It really is quiet.” She puts her head down on her front feet, like a cat would, and closes her eyes.' : 'Far below, the train goes through, and you watch her wait for it, one last time. That same evening you go up to the Citadel and pull the lever yourself.' }[g.motive]}

Then the sun comes up over the edge of the world, all at once, and hits you from behind.

You raise your fist. ${crowd(g) ? 'Your friends raise theirs' : `${name(g)} raises one too`}. Somewhere, a power chord.

The picture stops.`),
	options: [{ t: 'Whatever became of everybody?', to: 'cards' }],
});
const CARDS = [
	(g) => (g.flags.tamed ? ['The Black Dragon', 'came home with you. You’ve opened a small bar, and she sleeps behind it, in what used to be the next village over. The west was rebuilt in a single summer, since things go quickly when somebody can lift a barn. She’s paying for everything she burned, a little bit every month. She’s wonderful with children, and terrible with postmen.'] : null),
	(g) => (g.flags.karl === 'given' ? ['Karl and Donut', 'found more stairs behind the cave and went down them, arguing. There are eighteen floors, she’d heard, and somebody at the very bottom who owes her an apology. She still wears the sunglasses in the dark, and he still doesn’t own any shoes. Every year you get a card with a paw print on it. It says: ADEQUATE.'] : g.flags.karl === 'kept' ? ['Karl', 'went down some stairs that nobody else could see. He would’ve liked some company.'] : null),
	(g) => (g.flags.karl ? ['Britney', 'left the third-tier bard after two weeks. It turned out there was a twelfth verse.'] : null),
	(g) => (g.flags.miri === 'saved' ? ['Miri', 'taught painting in Stars Hollow for the rest of her life, in the daytime, right next to the window. She still goes through a lot of tomato soup. You check every time.'] : g.flags.miri === 'killed' ? ['Stars Hollow', 'sleeps well. Nobody there can tell you why the last house in the village still has a candle in the window every night. There’s nobody in it. It smells like goat.'] : ['Miri', 'was never found out. Stars Hollow gave up on nights altogether, and now they do everything in the morning. She feels terrible about it.']),
	(g) => (g.flags.miri ? ['The Goat', g.flags.miri === 'saved' ? 'went back to normal after eleven weeks. On Sundays he sits for her. He’s asked to be painted from his good side, because he’s still red on the other one.' : g.flags.goat > 0 ? 'has fourteen children, and they’re all learning to write. So far it’s only one word, and it’s your name.' : 'has fourteen children, and he tells them a different story at bedtime now. You’re still in it, but you get to live.'] : null),
	(g) => (g.giver === 'gone' ? ['MacGiver', 'read about it in the paper, and cut it out with a spoon. He still says that it was his back.'] : null),
	(g) => (g.pal ? ['Your Goat', `was offered a medal. He ate it. ${g.flags.goatPeace ? 'He gets letters from the other one now. Nobody can read them, but he always screams at the same spot, so that must be the good part.' : 'There’s a statue of him in the square, and it’s missing a boot, because he ate that, too.'} He still comes by for a can now and then, and he still doesn’t knock.`] : null),
	(g) => (missed(g, 'fire') ? ['Port Nakatomi', 'has a very big park now, right around the tower. Nobody who used to live there goes for walks in it.'] : g.quests.fire === 'done' ? ['Port Nakatomi', 'was rebuilt, in stone this time. The guard with no shoes got new shoes. They threw him a party, in a tall building. He didn’t go.'] : ['Port Nakatomi', 'is still burning a little. People come from all over to see it.']),
	(g) => (g.flags.karl === 'given' ? null : g.flags.donut ? ['Donut', 'went back to the inn as a legend and told everybody that she’d done it all by herself. ' + (g.flags.onShoulder || (!several(g) && bard(g)) ? 'Nobody had the nerve to ask about the lamp.' : 'Nobody had the nerve to ask about the clean shirt.')] : g.flags.soap ? ['Donut', 'hasn’t forgotten about the biscuit. Every year, on that exact day, you find something in your left shoe.'] : g.quests.donut === 'done' ? ['Donut', 'is Queen of the sewers, and of most of the street. The rats pay taxes. She calls them “the interns”.'] : ['The rats', 'have a mayor now, and he’s doing a pretty good job. The buses are on time.']),
	(g) => (g.quests.wedding === 'done' ? ['Prince Mastro', bard(g) ? 'became a better man, all because of your hair. He opened a home for pigs. He lives in it.' : 'got married again, and again. He still sings your song at every single one of them, although he only knows the part with his name in it.'] : null),
	(g) => (g.flags.billLate ? ['Bill', 'came back to the table after a year, on a wooden leg that Dusty had carved for him. His character has one, too. It can do things that no leg should be able to do. He never took the short way again.'] : g.quests.gang === 'done' ? ['Mikey, Dusty, Luke and Bill', 'still play every Thursday. ' + (several(g) ? `There are ${['two', 'three', 'four'][size(g) - 2]} heroes in their game called ${names(g)}. ${size(g) === 2 ? 'Both' : 'All'} of them are level ${g.hero.level}.` : `There’s a hero in their game called ${g.hero.name}. Level ${g.hero.level}.`) + ' There’s a fifth chair at the table, and nobody’s allowed to put a coat on it.'] : g.quests.gang ? ['Mikey', 'kept playing alone for a long time. Then one day he moved the screen out of the way, looked at the three empty chairs, and went out to look for them himself. That’s another story, though, and it’s longer than yours.'] : null),
	(g) => (g.flags.play || g.seen['gang.play'] ? ['Kevin the elf', 'made it to level four, and is believed to have opened a bakery.'] : null),
	(g) => (g.seen['willy.fair'] ? ['The Inferno', 'was seen off Port Zissou, and off Kapa, and once, by a very drunk man, flying past the full moon, right behind a boy on a bicycle with something in the basket. There’s always somebody at the wheel, with two good eyes. The golf course was never built.'] : g.seen['willy.out'] ? ['Goondock Cove', g.flags.goondock ? 'is still there, and they’ve put your name on a bench. If you look at it from the side, it says something else.' : 'is a golf course with eighteen holes. On the fourteenth, when the wind is just right, you can hear a bone piano.'] : ['Goondock Cove', 'is a golf course now. It was mowed on Monday.']),
	(g) => (g.quests.boys === 'done' ? ['The Hotel Desert California', 'is run by a girl named Star. You can check out any time you like, and you can also leave. The Frog brothers do the security. Nothing has happened since, and they’re ready for it.'] : missed(g, 'boys') ? ['Santa Casper', 'took down all of the posters. There’s a wall with names on it now, and the Frog brothers paint it fresh every spring.'] : null),
	(g) => (g.quests.shark === 'done' ? ['Captain Steve', g.flags.shark === 'free' ? (g.flags.ned === 'told' ? 'still goes out every Tuesday, with Ned. They never catch anything, and they’ve never been so happy about it.' : 'named the new boat after Ned. When people ask him who that was, he says: “My son.” He says it as often as he can.') : 'sold the ship and moved inland. Some nights he gets up, turns off the lamp, and waits for something.'] : null),
	(g) => (g.quests.trees === 'done' ? ['The Tallest Stump', 'has a small green thing growing right in the middle of it. The small green thing has a fence, and the fence has a guard. He’s orange, and he doesn’t take breaks.'] : missed(g, 'trees') ? ['Endor Hollow', 'has a very good view now. Somebody small and orange stands up on the biggest stump every morning and says one word: “Unless.”'] : null),
	(g) => (g.quests.road === 'done' ? ['Furiosa', 'planted the first tree on the rock herself. There’s a sign on it that says NOBODY’S. The water is always on.'] : missed(g, 'road') ? ['Furiosa', 'got them across, without you. Four of the five. She doesn’t talk about it, and when she hears your name, she doesn’t say anything either.'] : null),
	(g) => (g.flags.sicilian ? ['The Sicilian', 'is a professor now. His first lecture was called “Why I Was Right”. It’s still going on.'] : null),
	(g) => (has(g, 'mango') ? ['Mango', 'goes running along the coast road every morning. Travelers say that she always looks back once, to see if you’re coming. You’re always coming.'] : g.quests.mango === 'lost' ? ['Mango', 'still stands on the dock some evenings, orange, in the rain.'] : null),
	(g) => (g.bosses.karen ? ['Kra(cked-out) Karen', 'has filed a complaint. It’s four thousand pages long, and the last one is just a very long sniff.'] : null),
	(g) => (g.bosses.terminator ? ['The Terminator', 'said he’d be back.'] : g.flags.stripped ? ['The Terminator', 'is still wearing your clothes. He won a prize for them.'] : null),
	(g) => (g.bosses.trump ? ['Donald Trump', 'says that it was HE who killed the dragon. She was very big. Bigger than people know. She had tears in her eyes.'] : g.flags.wallSeen ? ['The Wall', 'is still there, sort of. It fell over in a light breeze, but he says that was always the plan.'] : null),
	(g) => (g.bosses.predator ? ['The three red dots', 'were last seen on a cat toy in Hemingway.'] : null),
	(g) => (g.flags.laughed ? ['The rabbit', 'is remembered. You laughed at it, and you’ve never laughed at a small animal again.'] : null),
	(g) => (g.flags.volleyball ? ['The volleyball', 'lives on your mantelpiece. He hasn’t said a word since the mountain. You’ve never had a better friend.'] : g.start === 'kapa' && g.seen['start.kapa.wilson'] ? ['The volleyball', 'is still out there.'] : null),
	(g) => (g.flags.artax ? ['The horse', 'has his own stone now. You bring the flowers yourself.'] : g.seen['swamp.saved'] ? ['The horse', 'lives in a meadow without a single drop of standing water. You tell him every day.'] : null),
	(g) => (g.flags.citadel ? ['Cid', 'fixed everything on the list, and was absolutely miserable until something fell off.'] : null),
	(g) => (several(g) ? ['The party', 'still meets once a year, on the day of the dragon. Everybody tells it a little differently, and in every version it was somebody else who screamed. They’re all right.'] : bard(g) ? ['The band', 'got together, finally: Ferris, Carlton, Willow and Sarah, with you out in front. It was always going to be you. The hair went on without you, and it has a career of its own now.'] : [mate(g).name, { Ferris: 'gave everything back, one door after the other, and got invited to stay for dinner at every single one. He’s only stolen one thing since then, and it was a red cart, and it was for a friend.', Carlton: 'finished the dance for the dragon. He only danced it once, up on the peak, alone, in the snow. The people who saw it say that they aren’t sad anymore, and they can’t explain why.', Willow: 'read all of the books again, and wrote a different last page into every one of them.', Sarah: 'still does her pull-ups. But she sleeps now, with both eyes closed, next to a fence, with children on the other side.' }[mate(g).name]]),
	(g) => [names(g), `needed ${g.day} days, ${g.deaths === 0 ? 'never died' : g.deaths === 1 ? 'died once' : `died ${g.deaths} times`}, and opened a small bar in ${placeById[g.start].name}. It’s clean and well lighted. When people ask about the dragon, you pour them something, look out of the window for a while, and say: “It was the friends we made along the way.” It’s a terrible line. It’s also true.`],
];
const cards = (g) => CARDS.map((f) => f(g)).filter(Boolean);
scene('cards', {
	title: (g) => cards(g)[g.card][0],
	text: (g) => `${cards(g)[g.card][0]} ${cards(g)[g.card][1]}`,
	options: (g) => [{ t: 'Next', when: () => g.card < cards(g).length - 1, do: () => (g.card += 1), to: 'cards' }, { t: 'The end', when: () => g.card >= cards(g).length - 1, to: 'the.end' }],
});
scene('the.end', { title: 'The end', ending: true, text: (g) => `You’ve beaten the Black Dragon. Most people never do.\n\n${g.day} ${g.day === 1 ? 'day' : 'days'}. Level ${g.hero.level}. ${done(g)} of ${Object.keys(QUESTS).length} side quests. ${deeds(g) - done(g)} of 4 bosses that nobody asked you to fight.`, options: [] });
void arrive, finish, onward, take, figures;
