// Echoes: every cheat code used and every secret found elsewhere on the site
// does something silly in the adventure. g.site holds their ids (from
// cheat-log.js and achievements.js); remember() fills it when a game is opened.
//
//   road   a stranger on the way, once per game (game.js, encounter)
//   night  a line after sleeping, once     town  a line on arriving, once
//   fight  somebody joins an ambush, once (combat.js, ODD)
//   other  built into another scene; only described here
//
// They must stay small: jokes, a few coins, a scratch. The admin story page
// lists them, and scripts/adventure-test.mjs checks that none is missing.
import { ENCOUNTERS, gold, give, health, note, pass, scene } from '../game.js';
import { ODD } from '../combat.js';

/** @type {Record<string, { kind: 'road'|'night'|'town'|'fight'|'other', what: string }>} */
export const ECHOES = {};
export const found = (g, id) => Boolean(g.site?.includes(id));

const on = [{ t: 'Go on', to: 'road.on' }];
/**
 * A stranger on the road.
 * @param {string} id @param {string} what for the admin page @param {string} text
 * @param {[string, string, ((g: any) => void)?][]} choices what to pick, what happens, what it does
 */
function road(id, what, text, choices) {
	ECHOES[id] = { kind: 'road', what };
	ENCOUNTERS.push({ scene: `odd.${id}`, odd: id });
	scene(`odd.${id}`, { title: 'On the road', text, options: choices.map(([t], i) => ({ t, to: `odd.${id}.${i + 1}` })) });
	choices.forEach(([, then, enter], i) => scene(`odd.${id}.${i + 1}`, { title: 'On the road', text: then, enter, options: on }));
}
const NIGHT = {};
const TOWN = {};
const night = (id, what, text, does) => ((ECHOES[id] = { kind: 'night', what }), (NIGHT[id] = [text, does]));
const town = (id, what, text, does) => ((ECHOES[id] = { kind: 'town', what }), (TOWN[id] = [text, does]));
const other = (id, what) => (ECHOES[id] = { kind: 'other', what });

/** One odd line, now and then. roll: a number from 0 to 1. */
function oddLine(g, list, roll) {
	const open = Object.keys(list).filter((id) => found(g, id) && !g.seen[`odd.${id}`]);
	if (!open.length || roll > 0.4) return;
	const id = open[Math.floor((roll / 0.4) * open.length * 0.999)];
	g.seen[`odd.${id}`] = 1;
	note(g, list[id][0], 'big');
	list[id][1]?.(g);
}
export const oddNight = (g, roll) => oddLine(g, NIGHT, roll);
export const oddTown = (g, roll) => oddLine(g, TOWN, roll);

/** Tells a game what this visitor has done on the site. Keeps what it knew (a game can move to another browser). */
export function remember(g, ids) {
	g.site = [...new Set([...(g.site ?? []), ...ids])].filter((id) => ECHOES[id]);
	if (found(g, 'blacksheepwall') && !g.flags.fog) {
		Object.assign(g.flags, { fog: true, labyrinth: true, crescent: true });
		note(g, 'The fog on your map lifts. There are two ruins on it that nobody has told you about.', 'good');
	}
}

// ================================================================ built in elsewhere

other('maga', 'Trump’s fight: only one very weak henchman, the No-name MAGA Neckbeard Incel, who confuses himself and does no damage. No ICE Agents. Karen stays.');
other('wedontneedroads', 'A DeLorean among the ways to travel. If it starts (speed, 10), the game is saved where it is, and the visitor lands on a random Roll page.');
other('xyzzy', 'A magic word among the ways to travel. Once per game it takes you somewhere, but not where you wanted to go. After that, nothing happens.');
other('idclip', 'At the Wall: walk straight through it, for free. Clipford shows how.');
other('blacksheepwall', 'No fog of war: the Labyrinth and the Temple of the Crescent Moon are on the map from the start.');

// ================================================================ in a fight (the lines are in combat.js)

for (const [id, o] of Object.entries(ODD)) ECHOES[id] = { kind: 'fight', what: o.what };

// ================================================================ on the road

road('thereisnocowlevel', 'A red gate in a field. There is no cow level.', 'In the middle of a field stands a gate of red light. Next to it lie a wooden leg and an old book of spells. Out of the gate comes a deep, slow, and very angry “moo”.\n\nA farmer is leaning on his fence. “There is no cow level,” he says, before you can ask.', [
	['Go in', 'It is full of cows. They are standing on their hind legs. They have halberds.\n\nYou are back out in nine seconds, with a hoof print on your chest and somebody’s purse in your hand.\n\n“So?” asks the farmer.\n\n“There is no cow level,” you say.\n\n“Good,” he says.', (g) => (health(g, -8), gold(g, 45))],
	['Believe him', '“Good,” says the farmer. He seems relieved. Behind him one of the cows slowly puts away a halberd.'],
]);
road('money', 'It rains coins. They hurt.', 'You hear a “cha-ching”. It comes from above.\n\nThen it begins to rain francs.', [
	['Stand there with open arms', 'It is the happiest moment of your life. It is also a great deal of metal from a great height.', (g) => (gold(g, 50), health(g, -10))],
	['Get under the horse blanket', 'You wait until it is over. Then you pick up what has not rolled down the hill. Safety has its price, and today it is thirty francs.', (g) => gold(g, 20)],
]);
road('boo', 'Something jumps out at you. That is all.', 'It is quiet. It is very quiet. The road goes around a corner, and there is nobody there.', [
	['Go on, carefully', '“BOO!”\n\nYou scream. Your companion screams. A very small ghost screams, too, because you have screamed, and falls into the ditch.\n\n“Sorry,” says the ghost. “It is my first day.” You tell it that it was very good, and you mean it.', (g) => health(g, -1)],
	['“I know that you are there”', 'A long silence.\n\n“No, you do not,” says a small voice from behind the tree.'],
]);
road('hesoyam', 'Health, armor, and 250,000 dollars, which nobody takes.', 'A man in a green tracksuit is standing at a crossroads. He is out of breath. He has an armored vest, a heart floating over his head, and a bag with 250,000 dollars in it.\n\n“Ah, here we go again,” he says. “You want some of this? Nobody in this country takes dollars.”', [
	['Take the heart', 'It goes “ding”. You feel wonderful. He gets onto a bicycle that is much too small for him, and is gone.', (g) => health(g, 999)],
	['Take the money', 'You carry it for a whole day. The only person who wants it is a woman with a goat, and she wants it for the goat. She gives you twenty-five gold.\n\nThe goat eats the quarter million in front of you, slowly, looking into your eyes.', (g) => gold(g, 25)],
]);
road('deus', 'Zeus is sorry. House rules: no godhood in this game.', 'Lightning hits the road in front of you. In the smoke stands a very large old man with a beard, in sandals.\n\n“MORTAL!” thunders Zeus. Then he pulls a piece of paper out of his toga. “I am not allowed to help you in here,” he reads. “House rules.” He looks embarrassed. “I have asked. Twice.”', [
	['“Not even a little?”', 'He looks left. He looks right. He looks up, out of habit, and remembers that there is nobody there.\n\n“You did not get this from me,” he whispers, and gives you a sandwich. It is a divine sandwich.', (g) => (health(g, 40), note(g, 'That was a very good sandwich.', 'dim'))],
	['“I will do it on my own”', '“HA!” says Zeus, and hits you on the shoulder. He is proud of you. You cannot feel the arm until the evening.', (g) => health(g, -3)],
]);
road('iwanttoplayagame', 'The clown on the small bike. He only wants to play.', 'You hear squeaking. Around the corner, on a bicycle for a child, comes a clown in a black suit with red spirals on his cheeks. He stops. He turns his head. Then he turns the bike.\n\n“I want to play a game,” says the clown.', [
	['“What are the rules?”', 'There is a long pause.\n\n“Nobody has ever asked,” says the clown. He gets off the bike, and gets out a box. It is a very nice game. It has little wooden sheep. You play until it is dark, and he wins by one point, and cries.', (g) => (pass(g, 5), health(g, 25))],
	['Run', 'You run. Behind you, slowly, for eleven kilometers: squeak. Squeak. Squeak.\n\nIn the evening there is a party horn next to your bed. JUST KIDDING, it says on it. YOU WIN.', (g) => gold(g, 15)],
]);
road('terminal', 'Follow the white rabbit. It is the nice one.', 'A white rabbit is sitting on the road. You reach for your weapon. You have heard about white rabbits.\n\nBut this one has a watch, and is in a hurry. On its back somebody has written, in small green letters: WAKE UP.', [
	['Follow it', 'It runs through a hedge, and past a black cat, and past the same black cat, and into a hole. At the bottom of the hole is a small green light, and it blinks.\n\n“visitor@peninsula:~$” says the wall.\n\nYou type “exit”. You are not stupid. When you climb out, it is six hours earlier. You had forgotten how good that is.', (g) => ((g.hour = Math.max(0, g.hour - 6)), health(g, 20))],
	['Let it go. You are late, too', 'A black cat goes past. Then a black cat goes past.\n\n“Hm,” says your companion.'],
]);
road('iwkym', 'Samantha rolls by, smiles, and flies away.', 'Something rolls down the hill toward you. It is the head of a doll, an old one, with long silver pigtails and pink ribbons.\n\nIt stops at your feet. It opens its blue eyes. It smiles. It has small teeth.', [
	['Say hello', '“Samantha,” says your mouth. You did not say it.\n\nShe seems pleased. Then she rises into the air, turns around once, and flies away to the north. Nobody in your group ever talks about it again.', (g) => health(g, -2)],
	['Give her a little push with the foot', 'She laughs all the way down the hill. In the evening you find a pink ribbon in your bag. You throw it into the fire. In the morning you find a pink ribbon in your bag.'],
]);
road('epsteindidntkillhimself', 'A desk drawer with a file. Every line is black.', 'A desk is standing in the road. It has one drawer, and the drawer is locked, and three men in sunglasses are standing around it and looking in three different directions.\n\n“There is no desk,” says the first one.', [
	['Open the drawer', 'In it is a file as thick as your arm. You open it. Every line has been painted over in black. On four hundred pages you find one word that you can read, and the word is “and”.\n\n“RELEASE THE DAMN FILES!” yells your companion.\n\nThe drawer closes by itself. When you look around, the road is empty, and there really is no desk.'],
	['“What desk?”', '“Good answer,” says the second man, and gives you ten gold. The third one writes something down, and then he paints over it.', (g) => gold(g, 10)],
]);
road('myprecious', 'A creature with a ring, and an eye that sees you.', 'A thin, pale thing is sitting in the river, talking to its own hand. On the hand is a ring.\n\n“It wants to put it on,” it hisses. “We will not let it. Will we? Yes. No. Only for a second.”', [
	['Put it on, only for a second', 'Everything goes gray, and there is wind. Far in the east a mountain opens one eye. It is as large as a town, and bloodshot, and it turns, and it looks at everything, and then it looks at YOU.\n\nYou take off the ring. You have aged. You give it back, and he bites you.', (g) => health(g, -15)],
	['“No, thank you. I am trying to give them up”', 'It looks at you with enormous eyes. Nobody has ever said no before. “It is wise,” it whispers. “It is a wise, fat hobbit.” It throws you a fish. The fish is raw, and wriggling. You eat it. It is not bad.', (g) => health(g, 15)],
]);
road('paint-goat-gray', 'A painter with only one color left.', 'A painter is sitting in front of the most beautiful view of the whole country. There are red trees, a golden river and a violet sky. The picture is gray. All of it.\n\n“I have only one color left,” he says. “It is called Goat Gray.”', [
	['“I like it”', '“You SEE it!” he says. He paints a picture of you. It is gray. It is the best likeness that you have ever seen, and he gives it to you, and somebody in the next inn pays for it.', (g) => gold(g, 30)],
	['Ask where he gets the color from', 'He points with his brush. On the hill stands a goat. It is completely white. It looks cold, and it looks at you as if you had been in on it.'],
]);
road('wizard-flag', 'A flag on a tower comes down, and so does a goat.', 'By the road stands a tower with a flag on it, and a rope to pull the flag down. A sign says: DO NOT PULL.', [
	['Pull', 'The flag does not come down. A goat comes down. It is hanging on the rope by its horns, and it comes past you quite slowly, and looks you in the eye the whole way, and screams.\n\nWhen it is at the bottom, it waits for you to pull it back up. That seems to be how this works.', (g) => pass(g, 1)],
	['Do not pull', 'You go on. You are a grown person. You think about the rope for the next three days.'],
]);
road('cat-saver-kaboom', 'Six cats on a fence. Do not poke them all.', 'Six cats are sitting on a fence. They are all asleep. They all have a round, soft stomach.', [
	['Poke all six', 'Meow. Meow. Meow. Meow. Meow.\n\nYou lift your finger. Somewhere in the distance, a dog begins to run.\n\nKABOOM.\n\nThe fence is gone. The cats are sitting in the air where the fence was. They have not woken up.', (g) => health(g, -12)],
	['Poke one', 'Meow.\n\nYou stop there. This is what wisdom is. All six of them begin to purr, and you sit down for an hour.', (g) => (pass(g, 1), health(g, 25))],
]);
road('cat-face', 'A white cat at a dinner table is outraged.', 'At the side of the road stands a table with a white cloth. A white cat is sitting at it, in front of a plate of salad. A woman is yelling at the cat, and points at it with her whole arm.\n\nThe cat looks at you. Its face says: THIS is an outrage.', [
	['Take the side of the cat', 'You explain the situation, point by point, from the view of the cat. The woman gets quieter and quieter. In the end she eats the salad herself.\n\nThe cat pushes a coin over the edge of the table, looking at you. Then a second one. Then a glass.', (g) => gold(g, 20)],
	['Take the side of the woman', 'The cat does not say anything. In the evening there is salad in your boots.', (g) => health(g, -1)],
]);
road('terminal-rtfm', 'The manual. Somebody should read it.', 'A thick book is lying in the mud. On the cover it says: THE MANUAL. Under that, somebody has written by hand: PLEASE. FOR ONCE.', [
	['Read it', 'Page one: “The dragon’s fire comes every third turn. Defend on the third turn.”\n\nPage two: “Garlic does nothing.”\n\nPage three: “Hardly anybody has got as far as page three. Thank you. My wife said that nobody would.” Two coins are taped to the page.', (g) => (gold(g, 20), g.clues.some((c) => c.id === 'rtfm') || g.clues.push({ id: 'rtfm', text: 'The Manual: the dragon’s fire comes every third turn. Defend on the third turn.' }))],
	['Put it under the short leg of the next table that you see', 'That evening, in an inn, forty people eat at a table that does not wobble. They never find out why. This is also a use for a manual.', (g) => health(g, 10)],
]);
road('terminal-door', 'The green glass door. Only some things can go through.', 'In a meadow stands a door of green glass. It hums. “You may bring one thing through me,” says the door. “Choose well.”', [
	['Bring a puppy', '“A puppy,” says the door, “but not a dog. Yes.” It opens.\n\nBehind it is the other side of the meadow. But there is a moose, and some coffee, and a pillow, and a little pool, and it is all very, very good.', (g) => health(g, 999)],
	['Bring your sword', '“A sword,” says the door. “No. A dagger, perhaps. A mallet, no question.” It stays closed. “You are thinking about what it IS,” it says kindly. “Think about how it is SPELLED.”'],
	['Bring gold', '“No,” says the door. “But I would have taken a penny.” You look at it for a while. Then you hit your forehead with your hand, quite hard.', (g) => health(g, -1)],
]);
road('clackers-name', 'A peasant called Dennis explains the constitution.', 'An old woman is digging in the mud. “Old woman!” you call.\n\n“MAN,” says the old woman, and turns around. “I am thirty-seven. I am not old.”\n\n“I cannot just call you ‘man’,” you say.\n\n“You could say ‘Dennis’,” says Dennis.', [
	['“I did not know that you were called Dennis”', '“Well, you did not bother to find out, did you?” says Dennis.\n\nIt takes three hours. You hear about the workers’ collective, and about supreme executive power, and about strange women lying in ponds. By the end you have voted twice, and you are the treasurer for this week.', (g) => (pass(g, 3), gold(g, 15))],
	['“Be quiet!”', '“Ah, NOW we see the violence inherent in the system!” yells Dennis. “COME AND SEE the violence inherent in the system! HELP, HELP, I AM BEING REPRESSED!”\n\nPeople come out of their houses. You leave quite quickly.', (g) => gold(g, -5)],
]);
road('almanac-egg', 'An egg with something tall and invisible sitting on it.', 'In a clearing lies an egg with green spots. The air above it is a bit wrong. It is as if somebody had drawn a tall person with water.\n\nThree red dots appear on your chest. They are quite small dots. They seem to be asking a question.', [
	['Back away, with open hands', 'The dots go out. The water makes a clicking sound. It might be “thank you”. It might be “next time”.\n\nWhen you are out of the forest, a scratched silver coin is lying on your shoulder.', (g) => gold(g, 30)],
	['Cover yourself in mud, and wait until it goes to eat', 'It takes four hours. The mud gets into places where you had not planned to have mud. But when you go past the egg, it opens a little, and something small looks out, and laughs exactly like you.', (g) => (pass(g, 4), health(g, -4))],
]);
road('clackers-flag', 'An old olive grove, and somebody with papers. Help with the harvest.', 'An old man and his granddaughter are standing between olive trees that are older than the kingdom. On the fence hangs a flag, black, white and green, with a red triangle. A stranger with a folder is explaining to them that this has never been their garden. He has got a map. The ink is still wet.\n\n“My grandfather’s grandfather planted this one,” says the old man, with his hand on the bark. He does not say it to the stranger. He says it to the tree.', [
	['Stay, and help with the harvest', 'You stand next to them, between the trees and the folder, and you pick olives. Other people come over the hill, one after the other, with baskets. Nobody makes a speech. After a while the man with the folder is a man standing alone in somebody else’s garden.\n\nIn the evening there is bread. The girl gives you a bottle of oil, for the road. “So that you come back,” she says.', (g) => (pass(g, 8), give(g, 'potion'))],
	['Ask to see the map', 'You hold it up against the sun. You can see the old lines through the paper, with all of the old names. You read them out loud, every one, and the girl says them after you, and she knows them all already.\n\n“That is only an older version,” says the stranger, and packs his things, for today.', (g) => note(g, 'You write down the names of the trees.', 'dim')],
]);
road('404-noose', 'A rope on a signpost, and somebody who knew too much.', 'A signpost with a rope on it. On the end of the rope hangs a sack, and in the sack, by the sound of it, sits somebody who is offended.\n\n“I knew too much,” says the sack.', [
	['Cut the rope', 'Out of the sack comes a small accountant. “I knew ALL the numbers,” he says. “All of them! They told me that nobody likes that.” He thanks you with twenty-two gold, forty copper, and the exact time.', (g) => gold(g, 22)],
	['“What did you know?”', 'He tells you. It takes an hour, and it is all about the taxes on fences, and you begin to understand why he is in the sack. Then you let him out anyway.', (g) => (pass(g, 1), gold(g, 12))],
]);
road('alert-ring', 'Nub wants your ring. You have no ring.', 'Something the size of a boot jumps out of the bushes, with huge ears and even larger hands.\n\n“Mine!” it yells. “MINE! MINE! MINE!”', [
	['“What is yours?”', 'It looks at you. It had not thought that far. It looks around. It takes a leaf. “Mine,” it says, a little uncertain. You say that it is a very good leaf.\n\nIt gives you a coin for that. Then it takes back the coin. Then it gives it to you again. This goes on for some time.', (g) => gold(g, 8)],
	['Hold on to your bag', 'It pulls at one end. You pull at the other. It gets five gold out through a hole that you had not known about, bites every single coin, and dances away down the road.', (g) => gold(g, -5)],
]);

// ================================================================ nights and towns

night('goat', 'The Goat is in your room.', 'In the night you wake up. The Goat is standing at the end of the bed. He does not do anything. In the morning he is gone, and so is your left sock.');
night('strider-moon', 'The moon burns, for a moment.', 'In the night the sky turns red, and something with wings goes across the moon. Out in the hills a man with a sword looks up, and nods to nobody.');
night('about-eyes', 'Red eyes in the forest blink at you.', 'All night long two red eyes look at you from the edge of the forest. Shortly before the morning, one of them winks.');
night('home-arcade', 'There is an arcade machine in the inn.', 'In the cellar of the inn stands a box with lights, a lever and one button. You put in a coin at midnight. When you look up, it is morning, and you are in third place. First and second place are “AAA”.', (g) => gold(g, -1));
night('trumpet-rec', 'A red light, and dramatic music.', 'At breakfast a small red light goes on in the corner of the room. The door opens. Everybody turns around. DUN DUN DUNNNNN. It is the milk.');
town('almanac-fly', 'A fly follows you.', 'A fly has been following you since the last town. You swat it. There is the sound of a small, wet trumpet. The people around you take one step back.');
town('404-digits', 'Town not found.', 'The sign at the edge of town says: 404. TOWN NOT FOUND. You look past it. The town is right there. A man comes running, out of breath, and turns the sign around.');
town('dialup-counter', 'You are visitor number 000123.', 'A bell rings. “CONGRATULATIONS!” yells a man at the gate. “You are visitor number 000123!” You win six gold, and a dancing baby. You leave the baby.', (g) => gold(g, 6));
town('dialup-666', 'You are visitor number 666666.', 'The counter at the town gate goes “click”, and stops at 666666. All the lamps go red. Somewhere, deep below, something bleats. “It does that,” says the guard.', (g) => health(g, -1));
